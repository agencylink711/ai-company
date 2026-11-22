import { config } from "dotenv";
config({ path: ".env.local" });

import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { eq, sql } from "drizzle-orm";
import { agentConfigs, orgs } from "../src/db/schema";

/**
 * One-time: give each /runkilo employee the connected tools its job needs.
 * Kugelpuls is intentionally untouched. Existing tools are preserved.
 */
const db = drizzle(postgres(process.env.DATABASE_URL!, { max: 1, prepare: false }));

const ASSIGNMENTS: Record<string, string[]> = {
  "company-alexander-ceo": ["googledrive", "gmail", "googlecalendar", "googlesheets"],
  "software-startup-chief-of-staff": ["gmail", "googlecalendar", "googledrive"],
  "company-vera-compliance": ["googledrive", "gmail"],
  "company-nora-cs": ["googledrive", "gmail"],
  "software-startup-growth-marketer": ["googledrive", "gmail"],
  "software-startup-deal-desk-assistant": ["gmail", "googledrive"],
  "software-startup-docs-release-notes": ["googledrive"],
  "software-startup-runway-analyst": ["googlesheets"],
  "software-startup-sales-development-rep": ["gmail", "googlesheets"],
  "software-startup-support-lead": ["gmail"],
};

async function main() {
  const [org] = await db.select().from(orgs).where(eq(orgs.slug, "runkilo")).limit(1);
  if (!org) throw new Error("runkilo org not found");

  const connectedRows = await db.execute<{ toolslug: string }>(sql`
    select distinct "toolSlug" as toolslug from tool_connections
    where "orgId" = ${org.id} and status = 'active'
  `);
  const connected = new Set(connectedRows.map((r) => r.toolslug));

  for (const [agentId, wanted] of Object.entries(ASSIGNMENTS)) {
    const [employee] = await db
      .select()
      .from(agentConfigs)
      .where(eq(agentConfigs.agentId, agentId))
      .limit(1);
    if (!employee) throw new Error(`employee missing: ${agentId}`);

    const merged = Array.from(new Set([...employee.tools, ...wanted.filter((t) => connected.has(t))]));
    if (JSON.stringify(merged) === JSON.stringify(employee.tools)) continue;
    await db.update(agentConfigs).set({ tools: merged }).where(eq(agentConfigs.agentId, agentId));
    console.log(employee.name.padEnd(26), JSON.stringify(merged));
  }

  const all = await db
    .select({ name: agentConfigs.name, tools: agentConfigs.tools })
    .from(agentConfigs);
  console.log("updated employees:", all.length);
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
