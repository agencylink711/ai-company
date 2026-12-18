import "server-only";

import { and, desc, eq, isNotNull } from "drizzle-orm";
import { generateText, stepCountIs, type ToolSet } from "ai";
import { google, GEMINI_MODEL } from "@/lib/gemini";
import { db } from "@/db";
import {
  agentConfigs,
  agentRuns,
  approvals,
  creditLedger,
  shortTermGoals,
  users,
  type RunStep,
} from "@/db/schema";
import {
  ApprovalRequiredError,
  buildAgentTools,
  unwrapError,
} from "@/lib/agent-tools";
import { executeTool } from "@/lib/composio";
import { ensureNextRun } from "@/lib/run-scheduler";
import { debitRun } from "@/lib/usage-credits";
import { localeNames } from "@/i18n/routing";

function buildSystemPrompt(
  agent: typeof agentConfigs.$inferSelect,
  hasTools: boolean,
  locale = "en" as keyof typeof localeNames,
): string {
  return [
    `You are ${agent.name}, an AI employee assistant at a one-person company. You assist the human owner, who stays in charge and approves every external action. Never act as if you were alone: prepare work for the owner to review.`,
    agent.description ? `Description: ${agent.description}` : null,
    agent.objective ? `Your objective: ${agent.objective}` : null,
    agent.instructions ? `Operating instructions:\n${agent.instructions}` : null,
    agent.skills.length > 0 ? `Skills: ${agent.skills.join(", ")}` : null,
    agent.outputFormat ? `Produce your output in this format:\n${agent.outputFormat}` : null,
    `Always write your output in ${localeNames[locale]}.`,
    "This is a scheduled autonomous run — the owner is not watching live. Produce the complete deliverable; do not ask questions.",
    "Call internal_stats for real numbers before writing any report. Never invent facts, numbers, ticket IDs, feature names, project status, dates or events. If the tool has no data for a section, write 'No data available' instead of filling it with plausible examples. Clearly label any example or template content as an example.",
    hasTools
      ? "You have connected tools available. Read-only tools (list, search, fetch, web_research) execute immediately. Tools that send, publish, or modify anything require owner approval — the run pauses until the owner decides. Never claim to have used a tool you did not actually call."
      : "You have no external tools connected — work from your own knowledge. Never claim to have read email, browsed the web, or used any tool.",
  ]
    .filter(Boolean)
    .join("\n\n");
}

/**
 * Keep one LLM call from hanging a sweep step. Vercel kills the function after
 * a few minutes, which leaves the run row stuck in `running` forever.
 */
function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms);
  });
  return Promise.race([promise, timeout]).finally(() => {
    if (timer) clearTimeout(timer);
  });
}

const LLM_TIMEOUT_MS = 120_000;

/** Charge a terminal run once; a logging failure must not corrupt run state. */
async function chargeRun(userId: string, runId: string): Promise<void> {
  await debitRun(userId, runId).catch((error) => {
    console.error(`[usage-credits] debit failed for run ${runId}`, error);
  });
}

/**
 * Queue the next occurrence through the scheduler so its credit gate applies
 * to chained runs as well as to runs created on hire/activation.
 */
async function chainNextScheduled(agent: typeof agentConfigs.$inferSelect) {
  await ensureNextRun(agent.agentId);
}

async function getUserLocale(userId: string): Promise<keyof typeof localeNames> {
  const [row] = await db
    .select({ locale: users.locale })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  const locale = row?.locale as keyof typeof localeNames | undefined;
  return locale && locale in localeNames ? locale : "en";
}

/**
 * Execute one queued run end-to-end with telemetry. Idempotent: only runs whose
 * status is still 'queued' are executed, so Inngest retries are safe.
 */
export async function executeRun(runId: string): Promise<{ status: string }> {
  const runRows = await db.select().from(agentRuns).where(eq(agentRuns.id, runId)).limit(1);
  const run = runRows[0];
  if (!run) return { status: "not_found" };
  if (run.status !== "queued") return { status: run.status };

  const agentRows = await db
    .select()
    .from(agentConfigs)
    .where(eq(agentConfigs.agentId, run.agentId))
    .limit(1);
  const agent = agentRows[0];

  const now = new Date();
  const steps: RunStep[] = [
    {
      name: "queue",
      type: "system",
      status: "completed",
      startedAt: run.createdAt.toISOString(),
      completedAt: now.toISOString(),
    },
  ];

  if (!agent || agent.status !== "active") {
    steps.push({
      name: "generate",
      type: "llm",
      status: "failed",
      startedAt: now.toISOString(),
      completedAt: new Date().toISOString(),
      error: agent ? `Assistant is ${agent.status}` : "Assistant not found",
    });
    await db
      .update(agentRuns)
      .set({ status: "failed", steps, startedAt: now, completedAt: new Date() })
      .where(eq(agentRuns.id, runId));
    await chargeRun(run.userId, runId);
    return { status: "failed" };
  }

  await db
    .update(agentRuns)
    .set({
      status: "running",
      startedAt: now,
      steps: [
        ...steps,
        { name: "generate", type: "llm", status: "running", startedAt: now.toISOString() },
      ],
    })
    .where(eq(agentRuns.id, runId));

  const genStartedAt = new Date();
  let tools: ToolSet = {};
  try {
    tools = await buildAgentTools(agent, runId);
  } catch {
    // Tool listing is best-effort; the run still proceeds without tools.
    tools = {};
  }
  const hasTools = Object.keys(tools).length > 0;

  let goal: typeof shortTermGoals.$inferSelect | undefined;
  if (run.goalId) {
    const [goalRow] = await db
      .select()
      .from(shortTermGoals)
      .where(eq(shortTermGoals.id, run.goalId))
      .limit(1);
    goal = goalRow;
  }

  try {
    const locale = await getUserLocale(run.userId);
    const result = await withTimeout(
      generateText({
        model: google(GEMINI_MODEL),
        system: buildSystemPrompt(agent, hasTools, locale),
        prompt: [
          goal
            ? `Execute this active short-term goal now: ${goal.text}${goal.dueDate ? ` (due ${goal.dueDate})` : ""}.`
            : `Execute your scheduled task now (${genStartedAt.toISOString()}, timezone ${run.timeZone ?? "UTC"}).`,
          "Produce the deliverable in the agreed output format.",
        ].join(" "),
        ...(hasTools ? { tools, stopWhen: stepCountIs(8) } : {}),
      }),
      LLM_TIMEOUT_MS,
      "Scheduled generation",
    );

    const completedAt = new Date();
    // Log web_research usage as explicit tool steps with the generation window.
    const researchCount = result.steps.reduce(
      (n, s) => n + s.toolCalls.filter((c) => c.toolName === "web_research").length,
      0,
    );
    const researchSteps: RunStep[] =
      researchCount > 0
        ? [
            {
              name: `tool:web_research ×${researchCount}`,
              type: "tool",
              status: "completed",
              startedAt: genStartedAt.toISOString(),
              completedAt: completedAt.toISOString(),
            },
          ]
        : [];
    const [pendingApproval] = await db
      .select({ payload: approvals.payload })
      .from(approvals)
      .where(and(eq(approvals.runId, runId), eq(approvals.status, "pending")))
      .limit(1);
    if (pendingApproval) {
      const toolSlug =
        (pendingApproval.payload as { toolSlug?: string } | null)?.toolSlug ?? "tool";
      await db
        .update(agentRuns)
        .set({
          status: "awaiting_approval",
          output: { markdown: result.text },
          steps: [
            ...steps,
            {
              name: "generate",
              type: "llm",
              status: "completed",
              startedAt: genStartedAt.toISOString(),
              completedAt: completedAt.toISOString(),
            },
            {
              name: `approval:${toolSlug}`,
              type: "tool",
              status: "pending",
              startedAt: completedAt.toISOString(),
            },
          ],
        })
        .where(eq(agentRuns.id, runId));
      return { status: "awaiting_approval" };
    }

    const finalSteps: RunStep[] = [
      ...steps,
      ...researchSteps,
      {
        name: "generate",
        type: "llm",
        status: "completed",
        startedAt: genStartedAt.toISOString(),
        completedAt: completedAt.toISOString(),
      },
    ];

    await db
      .update(agentRuns)
      .set({
        status: "completed",
        steps: finalSteps,
        output: { markdown: result.text },
        completedAt,
      })
      .where(eq(agentRuns.id, runId));

    if (goal) {
      await db
        .update(shortTermGoals)
        .set({ done: true, active: false })
        .where(eq(shortTermGoals.id, goal.id));
    }

    await db.insert(creditLedger).values({
      userId: run.userId,
      delta: 0,
      reason: "agent_run",
      metadata: {
        runId,
        agentId: agent.agentId,
        model: result.response.modelId,
        inputTokens: result.usage?.inputTokens,
        outputTokens: result.usage?.outputTokens,
        source: "schedule",
      },
    }).catch(() => undefined);

    await chargeRun(run.userId, runId);
    await chainNextScheduled(agent);

    return { status: "completed" };
  } catch (e) {
    const unwrapped = unwrapError(e);
    if (unwrapped instanceof ApprovalRequiredError) {
      await db
        .update(agentRuns)
        .set({
          status: "awaiting_approval",
          steps: [
            ...steps,
            { name: "generate", type: "llm", status: "completed", startedAt: genStartedAt.toISOString(), completedAt: new Date().toISOString() },
            {
              name: `approval:${unwrapped.toolSlug}`,
              type: "tool",
              status: "pending",
              startedAt: new Date().toISOString(),
            },
          ],
        })
        .where(eq(agentRuns.id, runId));
      return { status: "awaiting_approval" };
    }

    const failedAt = new Date();
    await db
      .update(agentRuns)
      .set({
        status: "failed",
        steps: [
          ...steps,
          {
            name: "generate",
            type: "llm",
            status: "failed",
            startedAt: genStartedAt.toISOString(),
            completedAt: failedAt.toISOString(),
            error: e instanceof Error ? e.message : "Unknown error",
          },
        ],
        completedAt: failedAt,
      })
      .where(eq(agentRuns.id, runId));
    await chargeRun(run.userId, runId);
    return { status: "failed" };
  }
}

/**
 * Resume a run paused on `awaiting_approval` after the owner decided its
 * approval. Approved → execute the pending tool, fold the result into a final
 * deliverable pass. Rejected → fail the run. Chains the next scheduled run on
 * every terminal path so recurring agents keep their schedule.
 */
export async function resumeRun(runId: string): Promise<{ status: string }> {
  const [run] = await db.select().from(agentRuns).where(eq(agentRuns.id, runId)).limit(1);
  if (!run) return { status: "not_found" };
  if (run.status !== "awaiting_approval") return { status: run.status };

  const approvalRows = await db
    .select()
    .from(approvals)
    .where(eq(approvals.runId, runId))
    .orderBy(desc(approvals.createdAt));
  if (approvalRows.some((a) => a.status === "pending")) {
    return { status: "awaiting_approval" };
  }
  const approval = approvalRows[0];
  if (!approval) return { status: "not_found" };

  const [agent] = await db
    .select()
    .from(agentConfigs)
    .where(eq(agentConfigs.agentId, run.agentId))
    .limit(1);
  if (!agent) return { status: "not_found" };

  const resume = async (update: {
    status: "completed" | "failed";
    steps: RunStep[];
    output?: { markdown: string };
    error?: string;
  }) => {
    const completedAt = new Date();
    await db
      .update(agentRuns)
      .set({
        status: update.status,
        steps: update.steps,
        output: update.output,
        completedAt,
      })
      .where(eq(agentRuns.id, runId));
    await chargeRun(run.userId, runId);
    await chainNextScheduled(agent);
    return { status: update.status };
  };

  if (approval.status === "rejected") {
    // A rejection is not fatal when the run already accomplished work: let the
    // agent finish its deliverable without the denied tool instead of failing.
    const deniedSlug =
      (approval.payload as { toolSlug?: string } | null)?.toolSlug ?? "tool";
    const denialStartedAt = new Date();
    try {
      const locale = await getUserLocale(run.userId);
      const result = await withTimeout(
        generateText({
          model: google(GEMINI_MODEL),
          system: buildSystemPrompt(agent, false, locale),
          prompt: [
            `You were paused because executing ${deniedSlug} required owner approval, and the owner REJECTED it.`,
            run.output?.markdown
              ? `Progress recorded before the pause:\n${run.output.markdown}`
              : "",
            "Do not attempt that action again and do not ask again. Produce the best complete deliverable you can without it, noting clearly where information or an action is missing because approval was denied.",
          ]
            .filter(Boolean)
            .join("\n\n"),
        }),
        LLM_TIMEOUT_MS,
        "Post-rejection generation",
      );
      return resume({
        status: "completed",
        steps: [
          ...run.steps,
          {
            name: `approval:${deniedSlug}`,
            type: "tool",
            status: "failed",
            startedAt: denialStartedAt.toISOString(),
            completedAt: new Date().toISOString(),
            error: "Owner rejected the tool request",
          },
          {
            name: "generate",
            type: "llm",
            status: "completed",
            startedAt: denialStartedAt.toISOString(),
            completedAt: new Date().toISOString(),
          },
        ],
        output: { markdown: result.text },
      });
    } catch {
      return resume({
        status: "failed",
        steps: [
          ...run.steps,
          {
            name: `approval:${deniedSlug}`,
            type: "tool",
            status: "failed",
            startedAt: denialStartedAt.toISOString(),
            completedAt: new Date().toISOString(),
            error: "Owner rejected the tool request",
          },
        ],
      });
    }
  }

  const payload = approval.payload as
    | { toolSlug?: string; args?: Record<string, unknown> }
    | null;
  if (!payload?.toolSlug) {
    return resume({
      status: "failed",
      steps: [
        ...run.steps,
        {
          name: "resume",
          type: "system",
          status: "failed",
          startedAt: new Date().toISOString(),
          completedAt: new Date().toISOString(),
          error: "Corrupt approval payload",
        },
      ],
    });
  }

  const toolStartedAt = new Date().toISOString();
  let toolResult: unknown;
  try {
    toolResult = await executeTool(
      run.userId,
      agent?.orgId ?? null,
      payload.toolSlug,
      payload.args ?? {},
    );
  } catch (e) {
    return resume({
      status: "failed",
      steps: [
        ...run.steps,
        {
          name: `tool:${payload.toolSlug}`,
          type: "tool",
          status: "failed",
          startedAt: toolStartedAt,
          completedAt: new Date().toISOString(),
          error:
            e instanceof Error
              ? e.message
              : "Tool execution failed — check the integration connection",
        },
      ],
    });
  }

  // Re-supply tools so the agent can continue its task: read-only tools run
  // immediately, and further gated tools pause the run again (each new approval
  // re-enters resumeRun). Without this, a run needing a second gated tool
  // (e.g. check email, then send the reply) could never finish its job.
  const executedTools: { toolSlug: string; result: unknown }[] = [
    { toolSlug: payload.toolSlug, result: toolResult },
  ];
  const toolSteps: RunStep[] = [
    {
      name: `tool:${payload.toolSlug}`,
      type: "tool",
      status: "completed",
      startedAt: toolStartedAt,
      completedAt: new Date().toISOString(),
    },
  ];

  const resumeStartedAt = new Date();
  try {
    const locale = await getUserLocale(run.userId);
    let tools: ToolSet = {};
    try {
      tools = await buildAgentTools(agent, runId);
    } catch {
      tools = {};
    }
    const hasTools = Object.keys(tools).length > 0;
    const executedSummary = [
      ...run.steps
        .filter((s) => s.type === "tool" && s.status === "completed" && s.name.startsWith("tool:"))
        .map((s) => `- ${s.name.slice(5)}: succeeded`),
      ...executedTools.map((t) => `- ${t.toolSlug}: succeeded`),
    ].join("\n");
    const result = await withTimeout(
      generateText({
        model: google(GEMINI_MODEL),
        system: buildSystemPrompt(agent, hasTools, locale),
        prompt: [
          `You were paused while executing ${payload.toolSlug}. The owner approved it and it executed successfully.`,
          `Tools executed so far this run:\n${executedSummary}`,
          `Result of ${payload.toolSlug}: ${JSON.stringify(toolResult).slice(0, 10000)}`,
          "Continue your scheduled task and produce the complete deliverable in the agreed output format.",
          hasTools
            ? "Read-only tools execute immediately. If you need another owner-gated tool, call it — the run will pause for approval again and you will be resumed afterwards."
            : "",
        ]
          .filter(Boolean)
          .join("\n\n"),
        ...(hasTools ? { tools, stopWhen: stepCountIs(8) } : {}),
      }),
      LLM_TIMEOUT_MS,
      "Post-approval generation",
    );

    await db.insert(creditLedger).values({
      userId: run.userId,
      delta: 0,
      reason: "agent_run",
      metadata: {
        runId,
        agentId: agent.agentId,
        model: result.response.modelId,
        inputTokens: result.usage?.inputTokens,
        outputTokens: result.usage?.outputTokens,
        source: "approval_resume",
      },
    }).catch(() => undefined);

    return resume({
      status: "completed",
      steps: [...run.steps, ...toolSteps, {
        name: "generate",
        type: "llm",
        status: "completed",
        startedAt: resumeStartedAt.toISOString(),
        completedAt: new Date().toISOString(),
      }],
      output: { markdown: result.text },
    });
  } catch (e) {
    const unwrapped = unwrapError(e);
    if (unwrapped instanceof ApprovalRequiredError) {
      // The agent requested a further gated tool: pause again. The next owner
      // decision re-enters resumeRun, which will execute the newly approved
      // tool and continue the loop. This is not a terminal state, so the
      // schedule is not chained here.
      const pausedAt = new Date();
      await db
        .update(agentRuns)
        .set({
          status: "awaiting_approval",
          steps: [
            ...run.steps,
            ...toolSteps,
            {
              name: `approval:${unwrapped.toolSlug}`,
              type: "tool",
              status: "pending",
              startedAt: pausedAt.toISOString(),
            },
          ],
          output: {
            markdown: `Paused pending owner approval of ${unwrapped.toolSlug}. Tools executed so far: ${executedTools.map((t) => t.toolSlug).join(", ")}.`,
          },
        })
        .where(eq(agentRuns.id, runId));
      return { status: "awaiting_approval" };
    }

    return resume({
      status: "failed",
      steps: [
        ...run.steps,
        ...toolSteps,
        {
          name: "generate",
          type: "llm",
          status: "failed",
          startedAt: resumeStartedAt.toISOString(),
          completedAt: new Date().toISOString(),
          error: e instanceof Error ? e.message : "Unknown error",
        },
      ],
    });
  }
}

/** Cron sweep body: mark due scheduled runs as queued, then execute each. */
export async function sweepAndExecute(): Promise<{ queued: number }> {
  const { and, lte, eq, lt } = await import("drizzle-orm");

  // Recover runs left `running` by a killed/timeout function. Without this the
  // row is stuck forever and its recurring schedule never chains forward.
  const staleCutoff = new Date(Date.now() - 15 * 60 * 1000);
  const stale = await db
    .update(agentRuns)
    .set({
      status: "failed",
      completedAt: new Date(),
      steps: [
        {
          name: "generate",
          type: "llm",
          status: "failed",
          startedAt: staleCutoff.toISOString(),
          completedAt: new Date().toISOString(),
          error: "Run timed out or the host function was terminated",
        },
      ],
    })
    .where(and(eq(agentRuns.status, "running"), lt(agentRuns.startedAt, staleCutoff)))
    .returning({ agentId: agentRuns.agentId });
  for (const row of stale) {
    const [agent] = await db
      .select()
      .from(agentConfigs)
      .where(eq(agentConfigs.agentId, row.agentId))
      .limit(1);
    if (agent) await chainNextScheduled(agent);
  }

  // A top-up resumes schedules that paused at zero credits. ensureNextRun is
  // the single gate: it skips agents with a pending row, no schedule, or too
  // few credits, so this pass never queues a run the credit policy blocks.
  const scheduledAgents = await db
    .select({ agentId: agentConfigs.agentId })
    .from(agentConfigs)
    .where(and(eq(agentConfigs.status, "active"), isNotNull(agentConfigs.schedule)));
  for (const agent of scheduledAgents) {
    await ensureNextRun(agent.agentId);
  }

  const soon = new Date(Date.now() + 5 * 60 * 1000);
  const due = await db
    .update(agentRuns)
    .set({ status: "queued" })
    .where(
      and(eq(agentRuns.status, "scheduled"), lte(agentRuns.scheduleFor, soon)),
    )
    .returning({ id: agentRuns.id });

  for (const run of due) {
    await executeRun(run.id);
  }
  return { queued: due.length };
}

export { ensureNextRun };
