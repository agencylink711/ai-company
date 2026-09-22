import { neon } from "@neondatabase/serverless";
import { readFileSync } from "node:fs";
const env = readFileSync(new URL("../../.env.local", import.meta.url), "utf8");
const sql = neon(env.match(/^DATABASE_URL=(.*)$/m)[1].trim().replace(/^["']|["']$/g, ""));
const rows = await sql`
  SELECT name, schedule, status FROM agent_configs
  WHERE "orgId" = '274946c9-6d2d-4752-abd4-d9cc6f0a55ca'
  AND name IN ('Chief of Staff','Alexander','Vera','Nora')
  ORDER BY name`;
for (const r of rows) console.log(r.name, "| status:", r.status, "| schedule:", JSON.stringify(r.schedule));
