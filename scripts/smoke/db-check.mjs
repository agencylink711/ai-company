import { neon } from "@neondatabase/serverless";
import { readFileSync } from "node:fs";

const env = readFileSync(new URL("../../.env.local", import.meta.url), "utf8");
const url = env.match(/^DATABASE_URL=(.*)$/m)[1].trim().replace(/^["']|["']$/g, "");
const sql = neon(url);

const orgs = await sql`SELECT id, name, slug FROM orgs ORDER BY "createdAt"`;
console.log("ORGS:", orgs.map((o) => `${o.name}(${o.slug})`).join(", "));

const agents = await sql`SELECT "agentId", name, "orgId", schedule, tools FROM agent_configs WHERE status = 'active' ORDER BY name`;
for (const a of agents) {
  const org = orgs.find((o) => o.id === a.orgId);
  const sched = a.schedule ? JSON.stringify(a.schedule).slice(0, 100) : "-";
  console.log(`AGENT ${a.name} [${org?.name ?? org?.slug ?? "?"}] sched=${sched} tools=${(a.tools || []).join(",") || "-"}`);
}

const runs = await sql`SELECT status, "scheduleFor" FROM agent_runs ORDER BY "createdAt" DESC LIMIT 5`;
console.log("RECENT_RUNS:", runs.map((r) => `${r.status} ${r.scheduleFor?.toISOString?.() ?? r.scheduleFor}`).join(" | ") || "none");

const approvals = await sql`SELECT status, summary FROM approvals ORDER BY "createdAt" DESC LIMIT 5`;
console.log("RECENT_APPROVALS:", approvals.map((x) => `${x.status}:${x.summary.slice(0, 40)}`).join(" | ") || "none");

const conns = await sql`SELECT "toolSlug", status FROM tool_connections`;
console.log("TOOL_CONNECTIONS:", conns.map((c) => `${c.toolSlug}:${c.status}`).join(", "));

const nextRuns = await sql`SELECT r.status, r."scheduleFor", a.name FROM agent_runs r JOIN agent_configs a ON a."agentId" = r."agentId" WHERE r.status = 'scheduled' ORDER BY r."scheduleFor" LIMIT 5`;
console.log("SCHEDULED_PENDING:", nextRuns.map((r) => `${a => r.name} @ ${r.scheduleFor?.toISOString?.()}`) || "");
for (const r of nextRuns) console.log(`  PENDING ${r.name} @ ${r.scheduleFor?.toISOString?.()}`);

process.exit(0);
