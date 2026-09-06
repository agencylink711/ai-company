"use server";

import { auth, currentUser } from "@clerk/nextjs/server";
import { generateObject } from "ai";
import { google } from "@ai-sdk/google";
import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { agentConfigs, creditLedger, orgs, users } from "@/db/schema";
import type { AgentSchedule } from "@/db/schema";
import { getOrgTemplate } from "@/lib/templates-service";
import {
  interviewQuestionsSchema,
  tailoredOrgSchema,
  type InterviewQuestions,
  type TailoredOrg,
} from "@/lib/org-schema";

async function requireUserRow() {
  const clerkId = (await auth()).userId;
  if (!clerkId) throw new Error("Not signed in");
  const clerkUser = await currentUser();
  const email = clerkUser?.primaryEmailAddress?.emailAddress;
  if (!email) throw new Error("Clerk account has no email");

  const name =
    [clerkUser?.firstName, clerkUser?.lastName].filter(Boolean).join(" ") || null;

  const existing = await db.select().from(users).where(eq(users.clerkId, clerkId)).limit(1);
  if (existing.length > 0) return existing[0];

  const inserted = await db
    .insert(users)
    .values({ clerkId, email, name })
    .onConflictDoNothing()
    .returning();
  if (inserted.length > 0) return inserted[0];

  const raced = await db.select().from(users).where(eq(users.clerkId, clerkId)).limit(1);
  if (raced.length === 0) throw new Error("Failed to provision user row");
  return raced[0];
}

export async function startInterview(templateSlug: string): Promise<InterviewQuestions> {
  const template = await getOrgTemplate(templateSlug);
  if (!template) throw new Error("Unknown template");

  const { object } = await generateObject({
    model: google("gemini-2.5-flash"),
    schema: interviewQuestionsSchema,
    prompt: [
      `A one-person company is hiring an AI organization based on the "${template.name}" template.`,
      `Template description: ${template.description}`,
      `Departments in the default org: ${template.definition.departments.map((d) => d.name).join(", ")}.`,
      "Write 4 short interview questions (max 5) for the owner so the AI team can be tailored to their business.",
      "Each question: id (kebab-case key), text, optional hint. Focus on: business specifics, audience, goals for the next 90 days, tone/brand, tools they already use.",
    ].join("\n"),
  });
  return object;
}

export async function generateOrg(
  templateSlug: string,
  answers: Record<string, string>,
): Promise<TailoredOrg> {
  const template = await getOrgTemplate(templateSlug);
  if (!template) throw new Error("Unknown template");

  const answerText = Object.entries(answers)
    .map(([q, a]) => `Q: ${q}\nA: ${a}`)
    .join("\n\n");

  const { object } = await generateObject({
    model: google("gemini-2.5-flash"),
    schema: tailoredOrgSchema,
    prompt: [
      `Tailor the "${template.name}" AI organization for this owner.`,
      `Default org: ${JSON.stringify(template.definition)}`,
      `Owner interview answers:\n${answerText}`,
      template.complianceLevel === "elevated"
        ? "This template is compliance-elevated: keep the Compliance department intact, use only 'probability optimization'/'statistical analysis' language, and never suggest guaranteed-win claims."
        : "Keep the department structure but tailor role objectives, instructions, skills and tools to the answers.",
      "Preserve roughly the same number of roles as the default org.",
    ].join("\n"),
  });
  return object;
}

export async function hireTeam(input: {
  templateSlug: string;
  org: TailoredOrg;
}): Promise<{ orgId: string }> {
  const userRow = await requireUserRow();
  const template = await getOrgTemplate(input.templateSlug);
  if (!template) throw new Error("Unknown template");

  const roles = input.org.departments.flatMap((d) =>
    d.roles.map((r) => ({ ...r, department: d.name })),
  );
  if (roles.length > userRow.agentCredits) {
    throw new Error(
      `Not enough agent credits: need ${roles.length}, have ${userRow.agentCredits}.`,
    );
  }

  const org = (
    await db
      .insert(orgs)
      .values({
        userId: userRow.id,
        name: input.org.orgName,
        type: template.slug,
        orgTemplateId: null,
        chart: {
          departments: input.org.departments.map((d) => ({
            name: d.name,
            roles: d.roles.map((r) => r.title),
          })),
          reportingLines: [],
        },
      })
      .returning()
  )[0];

  await db.insert(agentConfigs).values(
    roles.map((r) => ({
      agentId: `${template.slug}-${r.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-${Date.now().toString(36)}`,
      orgId: org.id,
      userId: userRow.id,
      name: r.title,
      objective: r.objective,
      instructions: r.instructions,
      tools: r.tools,
      skills: r.skills,
      schedule: (r.schedule
        ? { ...r.schedule, timeZone: "UTC" }
        : null) as AgentSchedule | null,
      department: r.department,
      role: r.title,
    })),
  );

  await db
    .update(users)
    .set({ agentCredits: sql`${users.agentCredits} - ${roles.length}` })
    .where(eq(users.id, userRow.id));

  await db.insert(creditLedger).values({
    userId: userRow.id,
    delta: -roles.length,
    reason: "agent_hire",
    metadata: { orgId: org.id, agents: roles.length },
  });

  return { orgId: org.id };
}
