import "server-only";

import { eq } from "drizzle-orm";
import { generateText } from "ai";
import { google } from "@ai-sdk/google";
import { db } from "@/db";
import { agentConfigs, agentRuns, creditLedger, type RunStep } from "@/db/schema";
import { ensureNextRun, nextOccurrence } from "@/lib/run-scheduler";

function buildSystemPrompt(agent: typeof agentConfigs.$inferSelect): string {
  return [
    `You are ${agent.name}, an AI employee at a one-person company.`,
    agent.description ? `Description: ${agent.description}` : null,
    agent.objective ? `Your objective: ${agent.objective}` : null,
    agent.instructions ? `Operating instructions:\n${agent.instructions}` : null,
    agent.skills.length > 0 ? `Skills: ${agent.skills.join(", ")}` : null,
    agent.outputFormat ? `Produce your output in this format:\n${agent.outputFormat}` : null,
    "This is a scheduled autonomous run — the owner is not watching live. Produce the complete deliverable; do not ask questions.",
    "You have no external tools connected yet — work from your own knowledge. Never claim to have read email, browsed the web, or used any tool.",
  ]
    .filter(Boolean)
    .join("\n\n");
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
  try {
    const result = await generateText({
      model: google("gemini-2.5-flash"),
      system: buildSystemPrompt(agent),
      prompt: [
        `Execute your scheduled task now (${genStartedAt.toISOString()}, timezone ${run.timeZone ?? "UTC"}).`,
        "Produce the deliverable in the agreed output format.",
      ].join(" "),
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

    return { status: "completed" };
  } catch (e) {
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
