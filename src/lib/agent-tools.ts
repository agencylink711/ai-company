import "server-only";

import { and, eq, isNull, or } from "drizzle-orm";
import { jsonSchema, tool, type ToolSet } from "ai";
import { z } from "zod";
import { db } from "@/db";
import { agentConfigs, agentRuns, approvals, toolConnections } from "@/db/schema";
import { executeTool, getComposio } from "@/lib/composio";
import { getInternalStats, INTERNAL_STATS_SLUG } from "@/lib/internal-stats";
import { approvalSummary } from "@/lib/approval-labels";
import { notifyOwnerApproval } from "@/lib/approval-notify";
import {
  executeWebResearch,
  isBrowserbaseConfigured,
} from "@/lib/web-research";

const WEB_RESEARCH_SLUG = "browserbase";

const READ_ONLY_ACTIONS = new Set(["GET", "LIST", "FETCH", "SEARCH", "FIND", "RETRIEVE"]);
const MAX_TOOLS_PER_RUN = 40;

async function listAgentRawTools(
  agent: typeof agentConfigs.$inferSelect,
) {
  // Only this org's connections (plus legacy shared rows) count: a toolkit
  // connected in another organisation must not leak tools into this agent.
  const connected = await db
    .select({ slug: toolConnections.toolSlug })
    .from(toolConnections)
    .where(
      and(
        eq(toolConnections.userId, agent.userId),
        eq(toolConnections.status, "active"),
        or(
          eq(toolConnections.orgId, agent.orgId),
          isNull(toolConnections.orgId),
        ),
      ),
    );
  const connectedSlugs = new Set(connected.map((c) => c.slug));
  const toolkits = agent.tools.filter((t) => connectedSlugs.has(t));
  if (toolkits.length === 0) return [];

  const composio = getComposio();
  // Fetch per toolkit: a single combined getRawComposioTools call fills its
  // limit with the first (alphabetically favored) toolkits and can starve
  // later ones (e.g. Telegram) down to zero tools.
  const perToolkit = Math.max(3, Math.ceil(MAX_TOOLS_PER_RUN / toolkits.length));
  const results = await Promise.all(
    toolkits.map((toolkit) =>
      composio.tools.getRawComposioTools({
        toolkits: [toolkit],
        important: true,
        limit: perToolkit,
      }),
    ),
  );
  return results.flat().slice(0, MAX_TOOLS_PER_RUN);
}

export function requiresApproval(toolSlug: string): boolean {
  // Composio slugs are UPPER_SNAKE_CASE. Word boundaries do not match around
  // underscores, so \bSEARCH\b never matched GOOGLESHEETS_SEARCH_SPREADSHEETS.
  const actions = toolSlug.toUpperCase().split(/[^A-Z]+/).filter(Boolean);
  return !actions.some((a) => READ_ONLY_ACTIONS.has(a));
}

/** Web research is org-level (one server API key), always read-only. */
function webResearchTool(): ToolSet[string] {
  return tool({
    description:
      "Research the web. Pass a `query` alone to get structured search results; pass a `url` to read a specific page (`extract: 'text'` returns the page as clean markdown text, 'links' returns its links, 'structured' returns title/meta/headings/paragraphs).",
    inputSchema: z.object({
      query: z
        .string()
        .describe("Search query or the research goal (used with search; also used to guide extraction when reading a url)"),
      url: z.string().url().optional().describe("A specific page to read. Omit to run a web search instead."),
      extract: z.enum(["text", "links", "structured"]).optional().describe("How to extract the page content (only used with url). Defaults to text."),
    }),
    execute: async ({ url, query, extract }) =>
      executeWebResearch({ url, query, extract }),
  });
}

export class ApprovalRequiredError extends Error {
  constructor(
    public readonly approvalId: string,
    public readonly toolSlug: string,
  ) {
    super(`Owner approval required for ${toolSlug}`);
  }
}

/** Walks the `cause` chain AI SDK wraps tool-execute errors in. */
export function unwrapError(e: unknown): unknown {
  let current = e;
  const seen = new Set<unknown>();
  while (
    current instanceof Error &&
    current.cause instanceof Error &&
    !seen.has(current)
  ) {
    seen.add(current);
    current = current.cause;
  }
  return current;
}

/** Server-managed read-only facts. No OAuth; scoped to the employee's org. */
function internalStatsTool(agent: typeof agentConfigs.$inferSelect) {
  return tool({
    description:
      "Read real RunKilo data for this organisation: overview counts, recent runs, approvals, credit ledger, orgs and short-term goals. Use this before writing any report with numbers. Never guess figures.",
    inputSchema: z.object({
      section: z.enum(["overview", "runs", "approvals", "credits", "orgs", "goals"]),
    }),
    execute: ({ section }) => getInternalStats(agent.userId, agent.orgId, section),
  });
}

export async function buildAgentTools(
  agent: typeof agentConfigs.$inferSelect,
  runId: string,
): Promise<ToolSet> {
  const rawTools = await listAgentRawTools(agent);

  const tools: ToolSet = {
    [INTERNAL_STATS_SLUG]: internalStatsTool(agent),
  };
  if (agent.tools.includes(WEB_RESEARCH_SLUG) && isBrowserbaseConfigured()) {
    tools.web_research = webResearchTool();
  }
  for (const raw of rawTools) {
    if (!raw.slug || tools[raw.slug]) continue;
    const toolSlug = raw.slug;
    tools[toolSlug] = tool({
      description:
        requiresApproval(toolSlug) && raw.description
          ? `${raw.description} (requires owner approval before execution)`
          : (raw.description ?? raw.name),
      inputSchema: jsonSchema<Record<string, unknown>>(
        (raw.inputParameters ?? { type: "object", properties: {} }) as never,
      ),
      execute: async (args) => {
        if (requiresApproval(toolSlug)) {
          const [row] = await db
            .insert(approvals)
            .values({
              orgId: agent.orgId,
              runId,
              agentId: agent.agentId,
              summary: approvalSummary(agent.name, toolSlug),
              payload: { toolSlug, args },
              status: "pending",
            })
            .returning({ id: approvals.id });
          await db
            .update(agentRuns)
            .set({ status: "awaiting_approval" })
            .where(eq(agentRuns.id, runId));
          await notifyOwnerApproval({
            orgId: agent.orgId,
            summary: approvalSummary(agent.name, toolSlug),
          }).catch(() => undefined);
          throw new ApprovalRequiredError(row.id, toolSlug);
        }
        return executeTool(agent.userId, agent.orgId, toolSlug, args);
      },
    });
  }
  return tools;
}

/**
 * Tools for interactive chat. Approval-gated tools use the AI SDK's native
 * `needsApproval` mechanism — the stream pauses and the owner decides inline;
 * `execute` only runs after an explicit approval. Every approval request is
 * also persisted to the `approvals` table (best-effort) so it shows up in the
 * dashboard inbox; the chat route marks the row decided when the owner answers.
 */
export async function buildChatTools(
  agent: typeof agentConfigs.$inferSelect,
): Promise<ToolSet> {
  const rawTools = await listAgentRawTools(agent);

  const tools: ToolSet = {
    [INTERNAL_STATS_SLUG]: internalStatsTool(agent),
  };
  for (const raw of rawTools) {
    if (!raw.slug || tools[raw.slug]) continue;
    const toolSlug = raw.slug;
    tools[toolSlug] = tool({
      description:
        requiresApproval(toolSlug) && raw.description
          ? `${raw.description} (requires owner approval before execution)`
          : (raw.description ?? raw.name),
      inputSchema: jsonSchema<Record<string, unknown>>(
        (raw.inputParameters ?? { type: "object", properties: {} }) as never,
      ),
      needsApproval: requiresApproval(toolSlug)
        ? async (input, { toolCallId }) => {
            try {
              await db.insert(approvals).values({
                orgId: agent.orgId,
                agentId: agent.agentId,
                summary: `Chat: ${approvalSummary(agent.name, toolSlug)}`,
                payload: { toolSlug, toolCallId, args: input },
                status: "pending",
              });
              await notifyOwnerApproval({
                orgId: agent.orgId,
                summary: approvalSummary(agent.name, toolSlug),
              }).catch(() => undefined);
            } catch {
              // Persistence is best-effort; the inline flow must not break.
            }
            return true;
          }
        : false,
      execute: async (args) =>
        executeTool(agent.userId, agent.orgId, toolSlug, args),
    });
  }
  return tools;
}
