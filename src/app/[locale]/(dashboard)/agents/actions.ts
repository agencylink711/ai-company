"use server";

import { generateObject } from "ai";
import { google, GEMINI_MODEL } from "@/lib/gemini";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  agentConfigs,
  agentRuns,
  creditLedger,
  departments,
  orgs,
  users,
} from "@/db/schema";
import type { AgentSchedule } from "@/db/schema";
import { requireUserRow } from "@/lib/user-service";
import { actionT } from "@/lib/action-i18n";
import { skillLimitFor, toolLimitFor } from "@/lib/skills-catalog";
import { inngest } from "@/lib/inngest";
import { ensureNextRun } from "@/lib/run-executor";
import {
  createDepartment,
  listDepartments,
  slugifyOrgName,
} from "@/lib/org-service";
import {
  agentClarificationsSchema,
  agentConfigDraftSchema,
  refineAgentFieldsSchema,
  type AgentClarifications,
  type AgentConfigDraft,
  type RefinedAgentFields,
} from "@/lib/agent-schema";
import { localeNames, type Locale } from "@/i18n/routing";

const SUGGESTION_CHIPS = [
  "A daily market-research analyst who summarizes competitor news",
  "A social-media manager who drafts 3 posts per week",
  "A compliance officer who reviews my weekly reports",
  "A customer-support agent who drafts email replies",
];

async function enforceToolSkillLimits(
  userRow: { plan: string; isSuperuser: boolean },
  toolCount: number,
  skillCount: number,
): Promise<void> {
  const t = await actionT("errors");
  const toolLimit = toolLimitFor(userRow.plan, userRow.isSuperuser);
  const skillLimit = skillLimitFor(userRow.plan, userRow.isSuperuser);
  if (toolCount > toolLimit) {
    throw new Error(
      `${t("toolLimitReached", { limit: toolLimit, plan: userRow.plan })}`,
    );
  }
  if (skillCount > skillLimit) {
    throw new Error(
      `${t("skillLimitReached", { limit: skillLimit, plan: userRow.plan })}`,
    );
  }
}

export async function getSuggestionChips(): Promise<string[]> {
  return SUGGESTION_CHIPS;
}

/** AI assist in the agent editor: short prompt in, polished fields out. */
export async function refineAgentFields(input: {
  name: string;
  role: string | null;
  current: {
    description: string;
    objective: string;
    instructions: string;
    outputFormat: string;
  };
  userPrompt: string;
}): Promise<RefinedAgentFields> {
  const userRow = await requireUserRow();
  const locale = userRow.locale as Locale;
  const language = localeNames[locale] ?? "English";
  const { object } = await generateObject({
    model: google(GEMINI_MODEL),
    schema: refineAgentFieldsSchema,
    prompt: [
      `Improve the configuration of an AI employee assistant named "${input.name}" (role: ${input.role ?? "unspecified"}).`,
      `The owner's direction: ${input.userPrompt}`,
      `Current description: ${input.current.description || "(empty)"}`,
      `Current objective: ${input.current.objective || "(empty)"}`,
      `Current instructions: ${input.current.instructions || "(empty)"}`,
      `Current output format: ${input.current.outputFormat || "(empty)"}`,
      "Rewrite description, objective, instructions and output format so they are concrete, specific and actionable for a one-person company.",
      "Keep any existing requirements the direction does not change.",
      `Write all fields in ${language}.`,
    ].join("\n"),
  });
  return object;
}

export async function suggestAgentClarifications(
  prompt: string,
): Promise<AgentClarifications> {
  const { object } = await generateObject({
    model: google(GEMINI_MODEL),
    schema: agentClarificationsSchema,
    prompt: [
      `A one-person company owner wants to create a single AI employee assistant. Their request:`,
      prompt,
      "Write 2-4 short clarifying questions that would most improve the agent's objective and instructions.",
      "Each question: id (kebab-case key), text, optional hint. Ask only what the request leaves unclear — do not repeat information already given.",
    ].join("\n"),
  });
  return object;
}

export async function generateAgentConfig(
  prompt: string,
  answers: Record<string, string>,
): Promise<AgentConfigDraft> {
  const answerText = Object.entries(answers)
    .map(([q, a]) => `Q: ${q}\nA: ${a}`)
    .join("\n\n");

  const { object } = await generateObject({
    model: google(GEMINI_MODEL),
    schema: agentConfigDraftSchema,
    prompt: [
      "Design a single AI employee assistant (agent config) for a one-person company from the request and answers below.",
      `Request: ${prompt}`,
      `Clarification answers:\n${answerText}`,
      "Fields: name (short, human-like), description, objective (one sentence), instructions (detailed operating instructions, second person),",
      "skills (3-6 short tags), tools (0-4 tool slugs like 'gmail', 'slack', 'reddit', 'google-docs'; only suggest, connection comes later),",
      "schedule (null or { type: 'daily'|'weekly'|'custom', frequency, time 'HH:MM', dayOfWeek 0-6 for weekly }),",
      "outputFormat (how the deliverable should be formatted), role (job title), department (nullable).",
    ].join("\n"),
  });
  return object;
}

/** Standalone agents live in a per-user default org so agentConfigs.orgId (NOT NULL FK) stays intact. */
async function getOrCreateDefaultOrg(userId: string, ownerName: string | null) {
  const existing = await db.select().from(orgs).where(eq(orgs.userId, userId)).limit(1);
  if (existing.length > 0) return existing[0];

  const name = ownerName ? `${ownerName}'s Company` : "My Company";
  const inserted = await db
    .insert(orgs)
    .values({
      userId,
      name,
      type: "custom",
      slug: `${slugifyOrgName(name)}-${Date.now().toString(36)}`,
      chart: { departments: [], reportingLines: [] },
    })
    .returning();
  return inserted[0];
}

/** Ask Inngest to create the next scheduled run; falls back to a direct insert without Inngest. */
async function triggerNextRun(agentId: string) {
  if (!process.env.INNGEST_EVENT_KEY) {
    await ensureNextRun(agentId).catch(() => undefined);
    return;
  }
  try {
    await inngest.send({ name: "agent/schedule.updated", data: { agentId } });
  } catch {
    await ensureNextRun(agentId).catch(() => undefined);
  }
}

export async function createAgent(
  draft: AgentConfigDraft,
  opts: { orgSlug?: string; parentAgentId?: string } = {},
): Promise<{ agentId: string }> {
  const userRow = await requireUserRow();
  if (!userRow.isSuperuser && userRow.agentCredits < 1) {
    const t = await actionT("errors");
    throw new Error(t("notEnoughAgentCredits", { need: 1, have: userRow.agentCredits }));
  }

  let parent: typeof agentConfigs.$inferSelect | undefined;
  if (opts.parentAgentId) {
    const [row] = await db
      .select()
      .from(agentConfigs)
      .where(eq(agentConfigs.agentId, opts.parentAgentId))
      .limit(1);
    if (!row || row.userId !== userRow.id) {
      const t = await actionT("errors");
      throw new Error(t("parentAgentNotFound"));
    }
    parent = row;
  }

  await enforceToolSkillLimits(userRow, draft.tools.length, draft.skills.length);

  let org: typeof orgs.$inferSelect | undefined;
  if (opts.orgSlug) {
    [org] = await db
      .select()
      .from(orgs)
      .where(and(eq(orgs.slug, opts.orgSlug), eq(orgs.userId, userRow.id)))
      .limit(1);
  } else if (parent) {
    [org] = await db.select().from(orgs).where(eq(orgs.id, parent.orgId)).limit(1);
  }
  if (!org) {
    org = await getOrCreateDefaultOrg(userRow.id, userRow.name);
  }
  if (parent && parent.orgId !== org.id) {
    const t = await actionT("errors");
    throw new Error(t("parentAgentNotFound"));
  }

  const slug = draft.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const agentId = `${slug || "agent"}-${Date.now().toString(36)}`;

  await db.insert(agentConfigs).values({
    agentId,
    orgId: org.id,
    userId: userRow.id,
    name: draft.name,
    description: draft.description,
    objective: draft.objective,
    instructions: draft.instructions,
    tools: draft.tools,
    skills: draft.skills,
    schedule: (draft.schedule
      ? { ...draft.schedule, timeZone: "UTC" }
      : null) as AgentSchedule | null,
    outputFormat: draft.outputFormat,
    role: draft.role,
    department: draft.department ?? parent?.department ?? null,
    parentAgentId: parent?.agentId ?? null,
  });

  if (draft.schedule) await triggerNextRun(agentId);

  if (!userRow.isSuperuser) {
    await db
      .update(users)
      .set({ agentCredits: sql`${users.agentCredits} - 1` })
      .where(eq(users.id, userRow.id));
  }

  await db.insert(creditLedger).values({
    userId: userRow.id,
    delta: -1,
    reason: "agent_hire",
    metadata: { agentId },
  });

  return { agentId };
}

export async function updateAgent(
  agentId: string,
  patch: {
    name?: string;
    description?: string;
    role?: string | null;
    status?: "active" | "paused" | "archived";
    objective?: string;
    instructions?: string;
    skills?: string[];
    tools?: string[];
    schedule?: AgentSchedule | null;
    outputFormat?: string;
    longTermGoal?: string | null;
    standingObjectives?: string[];
  },
): Promise<void> {
  const userRow = await requireUserRow();
  if (patch.tools || patch.skills) {
    const [current] = await db
      .select({ tools: agentConfigs.tools, skills: agentConfigs.skills })
      .from(agentConfigs)
      .where(and(eq(agentConfigs.agentId, agentId), eq(agentConfigs.userId, userRow.id)))
      .limit(1);
    if (current) {
      await enforceToolSkillLimits(
        userRow,
        patch.tools?.length ?? current.tools.length,
        patch.skills?.length ?? current.skills.length,
      );
    }
  }
  const updated = await db
    .update(agentConfigs)
    .set({ ...patch, updatedAt: new Date() })
    .where(and(eq(agentConfigs.agentId, agentId), eq(agentConfigs.userId, userRow.id)))
    .returning({ schedule: agentConfigs.schedule, status: agentConfigs.status });

  if (patch.status !== undefined) {
    await setAgentStatus(agentId, patch.status);
  }

  if (patch.schedule !== undefined) {
    // Schedule changed — drop stale pending runs so the next one is recomputed.
    await db
      .delete(agentRuns)
      .where(and(eq(agentRuns.agentId, agentId), eq(agentRuns.status, "scheduled")));
    if (patch.schedule && updated[0]?.status === "active") {
      await triggerNextRun(agentId);
    }
  }
}

export async function setAgentStatus(agentId: string, status: "active" | "paused" | "archived"): Promise<void> {
  const userRow = await requireUserRow();
  await db
    .update(agentConfigs)
    .set({ status, updatedAt: new Date() })
    .where(and(eq(agentConfigs.agentId, agentId), eq(agentConfigs.userId, userRow.id)));
}

export async function addDepartment(
  orgSlug: string,
  name: string,
): Promise<void> {
  const trimmed = name.trim();
  if (!trimmed) {
    const t = await actionT("errors");
    throw new Error(t("departmentNameRequired"));
  }
  const userRow = await requireUserRow();
  const [org] = await db
    .select()
    .from(orgs)
    .where(and(eq(orgs.slug, orgSlug), eq(orgs.userId, userRow.id)))
    .limit(1);
  if (!org) {
    const t = await actionT("errors");
    throw new Error(t("orgNotFound"));
  }
  await createDepartment(org.id, trimmed.slice(0, 100));
}

export async function setAgentPin(
  agentId: string,
  rank: number | null,
): Promise<void> {
  const userRow = await requireUserRow();
  await db
    .update(agentConfigs)
    .set({ pinnedRank: rank, updatedAt: new Date() })
    .where(and(eq(agentConfigs.agentId, agentId), eq(agentConfigs.userId, userRow.id)));
}

export async function setDepartmentPin(
  orgSlug: string,
  name: string,
  rank: number | null,
): Promise<void> {
  const userRow = await requireUserRow();
  const [org] = await db
    .select()
    .from(orgs)
    .where(and(eq(orgs.slug, orgSlug), eq(orgs.userId, userRow.id)))
    .limit(1);
  if (!org) return;
  await db
    .update(departments)
    .set({ pinnedRank: rank })
    .where(and(eq(departments.orgId, org.id), eq(departments.name, name)));
}

export async function getDepartmentNames(orgSlug: string): Promise<string[]> {
  const userRow = await requireUserRow();
  const [org] = await db
    .select()
    .from(orgs)
    .where(and(eq(orgs.slug, orgSlug), eq(orgs.userId, userRow.id)))
    .limit(1);
  if (!org) return [];
  const rows = await listDepartments(org.id);
  return rows.map((d) => d.name);
}
