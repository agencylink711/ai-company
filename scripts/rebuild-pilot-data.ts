import { config } from "dotenv";
config({ path: ".env.local" });

import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import {
  users,
  orgs,
  departments,
  agentConfigs,
  creditLedger,
  type AgentSchedule,
} from "../src/db/schema";
import { SEED_TEMPLATES } from "../src/lib/seed-templates";

/**
 * One-time reconstruction of the two pilot orgs after the Neon project hit its
 * free compute quota. Sources: AGENTS.md status notes + SEED_TEMPLATES.
 * Safe to re-run: rows are inserted only when absent.
 */
const db = drizzle(postgres(process.env.DATABASE_URL!, { max: 1, prepare: false }));

const SUPERUSER_EMAIL = "agencylink711@gmail.com";
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const weekly = (day: number, time: string): AgentSchedule => ({
  type: "weekly",
  frequency: "weekly",
  dayOfWeek: day,
  time,
  timeZone: "UTC",
});

async function main() {
  let [user] = await db.select().from(users).where(sqlEmail()).limit(1);
  if (!user) {
    [user] = await db
      .insert(users)
      .values({
        // Claimed by getOrCreateDashboardUser on the next sign-in via email.
        clerkId: `rebuild-${Date.now().toString(36)}`,
        email: SUPERUSER_EMAIL,
        name: "Link711",
        isSuperuser: true,
        plan: "free",
        agentCredits: 3,
        usageCredits: 200,
      })
      .returning();
  } else if (!user.isSuperuser) {
    [user] = await db.update(users).set({ isSuperuser: true }).where(eqId(user.id)).returning();
  }
  console.log("user", user.email, "superuser:", user.isSuperuser);

  const plans = [
    { slug: "runkilo", name: "RunKilo", template: "software-startup" },
    { slug: "kugelpuls", name: "Kugelpuls", template: "lottery-analytics" },
  ];

  for (const plan of plans) {
    const tpl = SEED_TEMPLATES.find((t) => t.slug === plan.template);
    if (!tpl) throw new Error(`template missing: ${plan.template}`);

    let [org] = await db.select().from(orgs).where(eqOrgSlug(plan.slug)).limit(1);
    if (!org) {
      [org] = await db
        .insert(orgs)
        .values({
          userId: user.id,
          name: plan.name,
          slug: plan.slug,
          type: tpl.slug,
          orgTemplateId: null,
          chart: {
            departments: tpl.definition.departments.map((d) => ({
              name: d.name,
              roles: d.roles.map((r) => r.title),
            })),
            reportingLines: [],
          },
        })
        .returning();
    }

    const deptNames = tpl.definition.departments.map((d) => d.name);
    await db
      .insert(departments)
      .values(deptNames.map((name) => ({ orgId: org.id, name })))
      .onConflictDoNothing();

    const roles = tpl.definition.departments.flatMap((d) =>
      d.roles.map((r) => ({ ...r, department: d.name })),
    );
    let hired = 0;
    for (const r of roles) {
      const agentId = `${tpl.slug}-${slug(r.title)}`;
      const exists = await db.select({ id: agentConfigs.id }).from(agentConfigs).where(eqAgentId(agentId)).limit(1);
      if (exists.length > 0) continue;
      await db.insert(agentConfigs).values({
        agentId,
        orgId: org.id,
        userId: user.id,
        name: r.title,
        objective: r.objective,
        instructions: r.instructions,
        tools: r.tools,
        skills: r.skills,
        department: r.department,
        role: r.title,
        schedule: r.schedule
          ? { ...r.schedule, timeZone: "UTC" } as AgentSchedule
          : null,
      });
      hired++;
    }
    console.log("org", org.slug, "template:", tpl.slug, "hired:", hired);
  }

  // Company OS agents from the 2026-09-22 status notes.
  const [runkilo] = await db.select().from(orgs).where(eqOrgSlug("runkilo")).limit(1);
  const companyAgents = [
    {
      agentId: "company-alexander-ceo",
      name: "Alexander",
      role: "CEO",
      department: "Executive",
      objective: "Run the company: weekly board report, KPI review and OKR tracking.",
      instructions:
        "You are the AI CEO of RunKilo. Every Monday 08:00 UTC produce a board report covering MRR, active orgs, agent runs, failures, approvals and next-week priorities. Write the report as a Google Doc when the Drive connection is available. Never claim revenue that is not in the ledger.",
      schedule: weekly(1, "08:00"),
    },
    {
      agentId: "company-vera-compliance",
      name: "Vera",
      role: "Compliance Officer",
      department: "Compliance",
      objective: "Weekly compliance review: GDPR/DSGVO, UWG marketing law, Impressum.",
      instructions:
        "You are the AI Compliance Officer. Every Friday 09:00 UTC review marketing drafts and landing copy for GDPR/DSGVO, UWG and §7 UWG cold-outreach compliance. Flag anything that needs an Impressum link or a legal review. Never approve outbound outreach while the credibility gate is open.",
      schedule: weekly(5, "09:00"),
    },
    {
      agentId: "company-nora-cs",
      name: "Nora",
      role: "Customer Success",
      department: "Customer Success",
      objective: "Weekly customer-success review: churn risk, VoC and escalations.",
      instructions:
        "You are the AI Customer Success lead. Every Wednesday 10:00 UTC summarize churn signals, voice-of-customer themes and open escalations. Propose concrete retention actions. Do not contact customers directly.",
      schedule: weekly(3, "10:00"),
    },
  ];
  let added = 0;
  for (const a of companyAgents) {
    const exists = await db.select({ id: agentConfigs.id }).from(agentConfigs).where(eqAgentId(a.agentId)).limit(1);
    if (exists.length > 0) continue;
    await db.insert(agentConfigs).values({
      agentId: a.agentId,
      orgId: runkilo.id,
      userId: user.id,
      name: a.name,
      role: a.role,
      department: a.department,
      objective: a.objective,
      instructions: a.instructions,
      tools: [],
      skills: [],
      schedule: a.schedule,
    });
    added++;
  }
  console.log("company agents added:", added);

  await db.insert(creditLedger).values({
    userId: user.id,
    delta: 0,
    reason: "signup_bonus",
    metadata: { note: "rebuilt pilot data" },
  });

  const allAgents = await db.select().from(agentConfigs);
  const allOrgs = await db.select().from(orgs);
  console.log("TOTAL orgs:", allOrgs.length, "agents:", allAgents.length);
}

// small helpers keep drizzle imports readable above
import { eq, sql } from "drizzle-orm";
function sqlEmail() {
  return sql`lower(${users.email}) = ${SUPERUSER_EMAIL}`;
}
function eqId(id: string) {
  return eq(users.id, id);
}
function eqOrgSlug(s: string) {
  return eq(orgs.slug, s);
}
function eqAgentId(id: string) {
  return eq(agentConfigs.agentId, id);
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
