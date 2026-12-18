import { convertToModelMessages, streamText, stepCountIs, type ToolSet, type UIMessage } from "ai";
import { google, GEMINI_MODEL } from "@/lib/gemini";
import { and, eq, sql } from "drizzle-orm";
import { cookies } from "next/headers";
import { db } from "@/db";
import { approvals, agentConfigs, agentRuns, creditLedger, type RunStep } from "@/db/schema";
import { requireUserRow } from "@/lib/user-service";
import { buildChatTools } from "@/lib/agent-tools";
import { debitRun } from "@/lib/usage-credits";
import { localeNames, type Locale } from "@/i18n/routing";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ agentId: string }> },
) {
  const { agentId } = await params;
  const user = await requireUserRow().catch(() => null);
  if (!user) return new Response("Unauthorized", { status: 401 });
  const { messages } = (await req.json()) as { messages: UIMessage[] };

  const rows = await db
    .select()
    .from(agentConfigs)
    .where(and(eq(agentConfigs.agentId, agentId), eq(agentConfigs.userId, user.id)))
    .limit(1);
  const agent = rows[0];
  if (!agent) return new Response("Agent not found", { status: 404 });

  // Owner answered an inline approval in a previous turn — mark the persisted
  // approval rows (created by buildChatTools) decided. Best-effort: the inline
  // flow works even if persistence fails.
  const decisions = messages.flatMap((m) =>
    m.parts.flatMap((p) => {
      if (!("state" in p) || p.state !== "approval-responded") return [];
      const toolCallId = "toolCallId" in p ? p.toolCallId : undefined;
      const approved = (p as { approval?: { approved?: unknown } }).approval
        ?.approved;
      if (typeof toolCallId !== "string" || typeof approved !== "boolean")
        return [];
      return [{ toolCallId, approved }];
    }),
  );
  await Promise.all(
    decisions.map((d) =>
      db
        .update(approvals)
        .set({
          status: d.approved ? "approved" : "rejected",
          decidedAt: new Date(),
        })
        .where(
          and(
            eq(approvals.agentId, agent.agentId),
            eq(approvals.status, "pending"),
            sql`${approvals.payload} ->> 'toolCallId' = ${d.toolCallId}`,
          ),
        )
        .catch(() => undefined),
    ),
  );

  // Tool listing is best-effort; chat proceeds without tools on failure.
  const tools = await buildChatTools(agent).catch(() => ({}) as ToolSet);
  const hasTools = Object.keys(tools).length > 0;

  const localeCookie = (await cookies()).get("NEXT_LOCALE")?.value as Locale | undefined;
  const locale = localeCookie && localeCookie in localeNames ? localeCookie : "en";
  const languageName = localeNames[locale];

  const system = [
    `You are ${agent.name}, an AI employee assistant at a one-person company. You assist the human owner, who stays in charge and approves every external action.`,
    agent.description ? `Description: ${agent.description}` : null,
    agent.objective ? `Your objective: ${agent.objective}` : null,
    agent.instructions ? `Operating instructions:\n${agent.instructions}` : null,
    agent.skills.length > 0 ? `Skills: ${agent.skills.join(", ")}` : null,
    agent.outputFormat ? `Preferred output format: ${agent.outputFormat}` : null,
    `Always respond in ${languageName}.`,
    "You are chatting directly with the company owner. Be concise, professional, and proactive.",
    hasTools
      ? "You have connected tools available. Read-only tools (list, search, fetch, web_research) execute immediately. Tools that send, publish, or modify anything require the owner's approval — the owner will be asked to approve before the tool runs. Never claim to have used a tool you did not actually call."
      : "You have no external tools connected yet — never claim to have read email, browsed the web, or used any tool. If asked to do something requiring a tool, explain you will be able to once your integrations are connected.",
  ]
    .filter(Boolean)
    .join("\n\n");

  const startedAt = new Date();

  const result = streamText({
    model: google(GEMINI_MODEL),
    system,
    messages: await convertToModelMessages(messages),
    ...(hasTools ? { tools, stopWhen: stepCountIs(8) } : {}),
    onEnd: async (event) => {
      const completedAt = new Date();
      const steps: RunStep[] = [
        {
          name: "chat",
          type: "chat",
          status: "completed",
          startedAt: startedAt.toISOString(),
          completedAt: completedAt.toISOString(),
        },
      ];
      const markdown =
        typeof event.text === "string" && event.text.length > 0 ? event.text : undefined;
      const modelId =
        typeof event.model === "object" && "modelId" in event.model
          ? String(event.model.modelId)
          : "gemini-3.6-flash";

      await db
        .insert(agentRuns)
        .values({
          agentId: agent.agentId,
          userId: user.id,
          scheduleFor: startedAt,
          timeZone: "UTC",
          status: "completed",
          steps,
          output: markdown ? { markdown } : undefined,
          startedAt,
          completedAt,
        })
        .returning()
        .then((run) => {
          const runId = run[0]?.id;
          const logTokenUsage = db.insert(creditLedger).values({
            userId: user.id,
            delta: 0,
            reason: "agent_run",
            metadata: {
              runId,
              agentId: agent.agentId,
              model: modelId,
              inputTokens: event.usage?.inputTokens,
              outputTokens: event.usage?.outputTokens,
              source: "chat",
            },
          });
          if (!runId) return logTokenUsage;
          return Promise.all([
            logTokenUsage,
            debitRun(user.id, runId).catch((error) =>
              console.error(`[usage-credits] chat debit failed for run ${runId}`, error),
            ),
          ]);
        })
        .catch(() => {
          // Logging is best-effort; the chat itself must not fail on DB errors.
        });
    },
  });

  return result.toUIMessageStreamResponse();
}
