"use server";

import { generateObject } from "ai";
import { currentUser } from "@clerk/nextjs/server";
import { google, GEMINI_MODEL } from "@/lib/gemini";
import { and, eq, inArray, ne, sql } from "drizzle-orm";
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
import { getOrgTemplate } from "@/lib/templates-service";
import { requireUserRow } from "@/lib/user-service";
import { actionT } from "@/lib/action-i18n";
import { slugifyOrgName } from "@/lib/org-service";
import { validateContactDetails, type ContactDetails } from "@/lib/contact";
import { localeNames, type Locale } from "@/i18n/routing";
import {
  interviewQuestionsSchema,
  tailoredOrgSchema,
  type InterviewQuestions,
  type TailoredOrg,
} from "@/lib/org-schema";

async function requireUserLocale(): Promise<Locale> {
  const userRow = await requireUserRow();
  const locale = userRow.locale as Locale;
  return locale in localeNames ? locale : "en";
}

const CONTACT_ERROR_KEYS = {
  name: "contactInvalidName",
  phone: "contactInvalidPhone",
  consent: "contactInvalidConsent",
} as const;

/**
 * Persist customer identity captured at signup. Clerk's verified email is the
 * primary identity; a phone number is stored only with explicit consent for
 * service delivery and support. No credit rows are touched here.
 */
export async function saveContactDetails(input: ContactDetails): Promise<void> {
  const validation = validateContactDetails(input);
  if (!validation.ok) {
    const t = await actionT("errors");
    throw new Error(t(CONTACT_ERROR_KEYS[validation.field]));
  }

  // Never attribute contact details to an unverified Clerk identity.
  const clerkUser = await currentUser();
  if (clerkUser?.primaryEmailAddress?.verification?.status !== "verified") {
    const t = await actionT("errors");
    throw new Error(t("emailNotVerified"));
  }

  const userRow = await requireUserRow();
  await db
    .update(users)
    .set({
      name: input.name.trim().slice(0, 255),
      phone: input.phone.trim().slice(0, 50),
      company: typeof input.company === "string" ? input.company.trim().slice(0, 255) || null : null,
      phoneConsentAt: input.consent ? new Date() : null,
    })
    .where(eq(users.id, userRow.id));
}

export async function startInterview(templateSlug: string): Promise<InterviewQuestions> {
  const template = await getOrgTemplate(templateSlug);
  if (!template) {
    const t = await actionT("errors");
    throw new Error(t("unknownTemplate"));
  }
  const locale = await requireUserLocale();
  const language = localeNames[locale];

  const { object } = await generateObject({
    model: google(GEMINI_MODEL),
    schema: interviewQuestionsSchema,
    prompt: [
      `A one-person company is hiring an AI organization based on the "${template.name}" template.`,
      `Template description: ${template.description}`,
      `Departments in the default org: ${template.definition.departments.map((d) => d.name).join(", ")}.`,
      "Write 4 short interview questions (max 5) for the owner so the AI employee assistants can be tailored to their business.",
      "Each question: id (kebab-case key), text, optional hint. Focus on: business specifics, audience, goals for the next 90 days, tone/brand, tools they already use.",
      `Write the question text and hints in ${language}.`,
    ].join("\n"),
  });
  return object;
}

export async function generateOrg(
  templateSlug: string,
  answers: Record<string, string>,
): Promise<TailoredOrg> {
  const template = await getOrgTemplate(templateSlug);
  if (!template) {
    const t = await actionT("errors");
    throw new Error(t("unknownTemplate"));
  }
  const locale = await requireUserLocale();
  const language = localeNames[locale];

  const answerText = Object.entries(answers)
    .map(([q, a]) => `Q: ${q}\nA: ${a}`)
    .join("\n\n");

  const { object } = await generateObject({
    model: google(GEMINI_MODEL),
    schema: tailoredOrgSchema,
    prompt: [
      `Tailor the "${template.name}" AI organization for this owner.`,
      `Default org: ${JSON.stringify(template.definition)}`,
      `Owner interview answers:\n${answerText}`,
      template.complianceLevel === "elevated"
        ? "This template is compliance-elevated: keep the Compliance department intact, use only 'probability optimization'/'statistical analysis' language, and never suggest guaranteed-win claims."
        : "Keep the department structure but tailor role objectives, instructions, skills and tools to the answers.",
      "Preserve roughly the same number of roles as the default org.",
      `Write all human-readable content (org name, department names, role titles, objectives, instructions, skills) in ${language}.`,
    ].join("\n"),
  });
  return object;
}

/** Upsert departments from a tailored org chart (existing rows are kept). */
async function syncDepartments(
  orgId: string,
  names: string[],
): Promise<void> {
  if (names.length === 0) return;
  await db
    .insert(departments)
    .values(
      names.map((name, position) => ({
        orgId,
        name: name.slice(0, 100),
        position,
      })),
    )
    .onConflictDoNothing({ target: [departments.orgId, departments.name] });
}

export async function hireTeam(input: {
  templateSlug: string;
  org: TailoredOrg;
  orgSlug?: string;
}): Promise<{ orgId: string }> {
  const userRow = await requireUserRow();
  const template = await getOrgTemplate(input.templateSlug);
  if (!template) {
    const t = await actionT("errors");
    throw new Error(t("unknownTemplate"));
  }

  const roles = input.org.departments.flatMap((d) =>
    d.roles.map((r) => ({ ...r, department: d.name })),
  );
  if (!userRow.isSuperuser && roles.length > userRow.agentCredits) {
    const t = await actionT("errors");
    throw new Error(
      t("notEnoughAgentCredits", { need: roles.length, have: userRow.agentCredits }),
    );
  }

  let org: typeof orgs.$inferSelect;
  if (input.orgSlug) {
    const [existing] = await db
      .select()
      .from(orgs)
      .where(and(eq(orgs.slug, input.orgSlug), eq(orgs.userId, userRow.id)))
      .limit(1);
    if (!existing) {
      const t = await actionT("errors");
      throw new Error(t("orgNotFound"));
    }
    org = existing;
    await db
      .update(orgs)
      .set({
        type: template.slug,
        chart: {
          departments: input.org.departments.map((d) => ({
            name: d.name,
            roles: d.roles.map((r) => r.title),
          })),
          reportingLines: [],
        },
      })
      .where(eq(orgs.id, existing.id));

    // Re-applying a template replaces the team: archive the current one
    // and drop its pending scheduled runs before hiring the new members.
    const previous = await db
      .select({ agentId: agentConfigs.agentId })
      .from(agentConfigs)
      .where(
        and(
          eq(agentConfigs.orgId, existing.id),
          ne(agentConfigs.status, "archived"),
        ),
      );
    if (previous.length > 0) {
      await db
        .update(agentConfigs)
        .set({ status: "archived", updatedAt: new Date() })
        .where(
          and(
            eq(agentConfigs.orgId, existing.id),
            ne(agentConfigs.status, "archived"),
          ),
        );
      await db.delete(agentRuns).where(
        and(
          eq(agentRuns.status, "scheduled"),
          inArray(
            agentRuns.agentId,
            previous.map((a) => a.agentId),
          ),
        ),
      );
    }
  } else {
    org = (
      await db
        .insert(orgs)
        .values({
          userId: userRow.id,
          name: input.org.orgName,
          type: template.slug,
          slug: `${slugifyOrgName(input.org.orgName)}-${Date.now().toString(36)}`,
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
  }

  await syncDepartments(
    org.id,
    input.org.departments.map((d) => d.name),
  );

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

  if (!userRow.isSuperuser) {
    await db
      .update(users)
      .set({ agentCredits: sql`${users.agentCredits} - ${roles.length}` })
      .where(eq(users.id, userRow.id));
  }

  await db.insert(creditLedger).values({
    userId: userRow.id,
    delta: userRow.isSuperuser ? 0 : -roles.length,
    reason: "agent_hire",
    metadata: { orgId: org.id, agents: roles.length },
  });

  return { orgId: org.id };
}
