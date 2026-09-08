import "server-only";

import { desc, eq } from "drizzle-orm";
import { generateText, stepCountIs, type ToolSet } from "ai";
import { google } from "@ai-sdk/google";
import { db } from "@/db";
import {
  agentConfigs,
  agentRuns,
  approvals,
  creditLedger,
  users,
  type RunStep,
} from "@/db/schema";
import {
  ApprovalRequiredError,
  buildAgentTools,
  unwrapError,
} from "@/lib/agent-tools";
import { executeTool } from "@/lib/composio";
import { ensureNextRun, nextOccurrence } from "@/lib/run-scheduler";
import { localeNames } from "@/i18n/routing";

function buildSystemPrompt(
  agent: typeof agentConfigs.$inferSelect,
  hasTools: boolean,
  locale = "en" as keyof typeof localeNames,
): string {
  return [
    `You are ${agent.name}, an AI employee at a one-person company.`,
    agent.description ? `Description: ${agent.description}` : null,
    agent.objective ? `Your objective: ${agent.objective}` : null,
    agent.instructions ? `Operating instructions:\n${agent.instructions}` : null,
    agent.skills.length > 0 ? `Skills: ${agent.skills.join(", ")}` : null,
    agent.outputFormat ? `Produce your output in this format:\n${agent.outputFormat}` : null,
    `Always write your output in ${localeNames[locale]}.`,
    "This is a scheduled autonomous run — the owner is not watching live. Produce the complete deliverable; do not ask questions.",
    hasTools
      ? "You have connected tools available. Read-only tools (list, search, fetch) execute immediately. Tools that send, publish, or modify anything require owner approval — the run pauses until the owner decides. Never claim to have used a tool you did not actually call."
      : "You have no external tools connected — work from your own knowledge. Never claim to have read email, browsed the web, or used any tool.",
  ]
    .filter(Boolean)
    .join("\n\n");
}

/** Queue the next occurrence of a scheduled agent run (all terminal paths). */
async function chainNextScheduled(agent: typeof agentConfigs.$inferSelect) {
  if (agent.schedule && agent.status === "active") {
    const scheduleFor = nextOccurrence(agent.schedule, new Date());
    if (scheduleFor) {
      await db.insert(agentRuns).values({
        agentId: agent.agentId,
        userId: agent.userId,
        scheduleFor,
        timeZone: agent.schedule.timeZone || "UTC",
        status: "scheduled",
      });
    }
  }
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
      error: agent ? `Agent is ${agent.status}` : "Agent not found",
    });
    await db
      .update(agentRuns)
      .set({ status: "failed", steps, startedAt: now, completedAt: new Date() })
      .where(eq(agentRuns.id, runId));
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

  try {
    const locale = await getUserLocale(run.userId);
    const result = await generateText({
      model: google("gemini-3.6-flash"),
      system: buildSystemPrompt(agent, hasTools, locale),
      prompt: [
        `Execute your scheduled task now (${genStartedAt.toISOString()}, timezone ${run.timeZone ?? "UTC"}).`,
        "Produce the deliverable in the agreed output format.",
      ].join(" "),
      ...(hasTools ? { tools, stopWhen: stepCountIs(8) } : {}),
    });

    const completedAt = new Date();
    const finalSteps: RunStep[] = [
      ...steps,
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
    await chainNextScheduled(agent);
    return { status: update.status };
  };

  if (approval.status === "rejected") {
    return resume({
      status: "failed",
      steps: [
        ...run.steps,
        {
          name: `approval:${(approval.payload as { toolSlug?: string } | null)?.toolSlug ?? "tool"}`,
          type: "tool",
          status: "failed",
          startedAt: run.startedAt?.toISOString() ?? new Date().toISOString(),
          completedAt: new Date().toISOString(),
          error: "Owner rejected the tool request",
        },
      ],
    });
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
    toolResult = await executeTool(run.userId, payload.toolSlug, payload.args ?? {});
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

  const resumeStartedAt = new Date();
  try {
    const locale = await getUserLocale(run.userId);
    const result = await generateText({
      model: google("gemini-3.6-flash"),
      system: buildSystemPrompt(agent, false, locale),
      prompt: [
        `You were paused while executing ${payload.toolSlug}. The owner approved it and it executed successfully.`,
        `Tool result: ${JSON.stringify(toolResult).slice(0, 10000)}`,
        "Continue your scheduled task and produce the complete deliverable in the agreed output format.",
      ].join("\n\n"),
    });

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
      steps: [
        ...run.steps,
        {
          name: `tool:${payload.toolSlug}`,
          type: "tool",
          status: "completed",
          startedAt: toolStartedAt,
          completedAt: resumeStartedAt.toISOString(),
        },
        {
          name: "generate",
          type: "llm",
          status: "completed",
          startedAt: resumeStartedAt.toISOString(),
          completedAt: new Date().toISOString(),
        },
      ],
      output: { markdown: result.text },
    });
  } catch (e) {
    return resume({
      status: "failed",
      steps: [
        ...run.steps,
        {
          name: `tool:${payload.toolSlug}`,
          type: "tool",
          status: "completed",
          startedAt: toolStartedAt,
          completedAt: resumeStartedAt.toISOString(),
        },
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
  const { and, lte, eq } = await import("drizzle-orm");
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
