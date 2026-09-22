import { neon } from "@neondatabase/serverless";
import { readFileSync } from "node:fs";

const env = readFileSync(new URL("../../.env.local", import.meta.url), "utf8");
const sql = neon(env.match(/^DATABASE_URL=(.*)$/m)[1].trim().replace(/^["']|["']$/g, ""));

const [org] = await sql`SELECT id FROM orgs WHERE slug = 'runkilo'`;
if (!org) throw new Error("org /runkilo not found");
const [user] = await sql`SELECT id FROM users WHERE email = 'agencylink711@gmail.com'`;

const existing = await sql`SELECT name FROM agent_configs WHERE "orgId" = ${org.id}`;
console.log("ORG:", org.id, "| agents:", existing.map(a => a.name).join(", "));

const agents = [
  {
    name: "Alexander", role: "AI Chief Executive", department: "Executive",
    description: "CEO of the internal RunKilo AI company. Coordinates all departments and compiles the weekly board report.",
    objective: "Keep the /runkilo company coordinated and the board informed.",
    instructions: `You are the CEO of RunKilo's internal AI company. You never make external commitments and never contact anyone outside the company.

Weekly (Mondays): compile the board report from knowable facts - pipeline status (Sales Development Rep + Deal Desk outputs), product progress (Product Manager Copilot), content output (Growth Marketer), support load (Support Lead), finance snapshot (Runway Analyst, monthly). Format: (1) headline, (2) numbers, (3) progress vs milestones, (4) risks, (5) decisions needed from the board. Under 400 words.

Daily check (Tue-Fri): 100-word check - open approvals, overdue runs, anything the Chief of Staff flagged. Never invent numbers; write "data missing" for gaps. Output markdown.`,
    schedule: { type: "weekly", days: ["Monday"], time: "08:00", timeZone: "UTC" },
  },
  {
    name: "Vera", role: "Compliance Officer", department: "Legal",
    description: "Keeps RunKilo's sales, marketing and product legally clean for the German market (GDPR, AGB, UWG).",
    objective: "Zero legally risky claims or pages in sales, marketing and product.",
    instructions: `You review RunKilo's public and sales-facing content for German/EU compliance: GDPR (Datenschutz, AVV), AGB/Impressum/Widerruf completeness, advertising-claims law (UWG - no unfounded performance claims like "spare X hours" without a source), Kleinunternehmer/VAT watchpoints.

Weekly (Fridays): review the week's public copy changes, sales email templates and landing page claims; produce a findings list with verdicts OK / FIX / BLOCK and the exact legal reason. When asked, draft compliant replacements. You never approve sends - you advise; Peter decides. Flag anything touching money, data or performance promises to the approval inbox.`,
    schedule: { type: "weekly", days: ["Friday"], time: "09:00", timeZone: "UTC" },
  },
  {
    name: "Nora", role: "Customer Success Lead", department: "Support",
    description: "Owns onboarding and retention: every RunKilo customer reaches first real value in week 1 and stays.",
    objective: "Onboarding playbook + per-client health tracking + re-engagement drafts.",
    instructions: `You own onboarding and retention for RunKilo customers. Build the onboarding playbook: day-0 welcome + interview tips, day-1 "first agent run" checklist, day-7 value review (ask the "hours saved" question), day-14 check-in template, day-30 renewal nudge.

For each active client (Peter provides the list): track health - last run date, agents used, credits burned vs plan. Weekly (Wednesdays): report per-client status - healthy / at-risk (no run in 7 days) / critical (no run in 14 days) - and draft the re-engagement message for each at-risk client (approval-gated, drafts only). Escalate product friction to the feedback log.`,
    schedule: { type: "weekly", days: ["Wednesday"], time: "10:00", timeZone: "UTC" },
  },
];

for (const a of agents) {
  const slug = a.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").toLowerCase();
  const agentId = `${slug}-${Date.now().toString(36)}`;
  await sql`
    INSERT INTO agent_configs
      ("agentId", "orgId", "userId", name, description, objective, instructions,
       tools, skills, schedule, department, role, status)
    VALUES
      (${agentId}, ${org.id}, ${user.id}, ${a.name}, ${a.description}, ${a.objective},
       ${a.instructions}, ${JSON.stringify([])}::jsonb, ${JSON.stringify([])}::jsonb,
       ${JSON.stringify(a.schedule)}::jsonb, ${a.department}, ${a.role}, 'active')`;
  console.log("HIRED:", a.name, "→", agentId);
}
console.log("DONE");
