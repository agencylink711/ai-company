import { neon } from "@neondatabase/serverless";
import { readFileSync } from "node:fs";

const env = readFileSync(new URL("../../.env.local", import.meta.url), "utf8");
const url = env.match(/^DATABASE_URL=(.*)$/m)[1].trim().replace(/^["']|["']$/g, "");
const sql = neon(url);

const org = await sql`SELECT id, name, slug FROM orgs WHERE slug = ${"launch-test"}`;
if (!org.length) {
  console.log("NOT_FOUND");
  process.exit(0);
}
const id = org[0].id;
console.log("DELETING:", org[0].name, id);

const agentIds = await sql`SELECT "agentId" FROM agent_configs WHERE "orgId" = ${id}`;
console.log("agents:", agentIds.length);
if (agentIds.length) {
  const ids = agentIds.map((a) => a.agentId);
  const r = await sql`DELETE FROM agent_runs WHERE "agentId" = ANY(${ids}) RETURNING id`;
  console.log("runs deleted:", r.length);
}
await sql`DELETE FROM approvals WHERE "orgId" = ${id}`;
await sql`DELETE FROM tasks WHERE "orgId" = ${id}`;
const del = await sql`DELETE FROM orgs WHERE id = ${id} RETURNING id`;
console.log("org deleted:", del.length, "(agents, departments cascade)");
const left = await sql`SELECT name FROM orgs ORDER BY "createdAt"`;
console.log("REMAINING ORGS:", left.map((o) => o.name).join(", "));
process.exit(0);
