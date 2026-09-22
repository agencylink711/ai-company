import { neon } from "@neondatabase/serverless";
import { readFileSync } from "node:fs";

const env = readFileSync(new URL("../../.env.local", import.meta.url), "utf8");
const key = env.match(/^STRIPE_SECRET_KEY=(.*)$/m)[1].trim();
const sql = neon(env.match(/^DATABASE_URL=(.*)$/m)[1].trim().replace(/^["']|["']$/g, ""));

const [user] = await sql`SELECT plan, "agentCredits" AS ac, "usageCredits" AS uc FROM users WHERE email = 'agencylink711@gmail.com'`;
console.log("USER:", `plan=${user.plan} ac=${user.ac} uc=${user.uc}`);

const ledger = await sql`SELECT delta, reason, metadata, "createdAt" FROM credit_ledger WHERE "userId" = 'ce957d67-4a6b-4d28-8964-222d0234617d' AND reason IN ('subscription','subscription_ended') ORDER BY "createdAt" DESC LIMIT 5`;
for (const l of ledger) console.log("LEDGER:", l.delta, l.reason, JSON.stringify(l.metadata).slice(0, 140));

const events = await sql`SELECT id, "createdAt" FROM stripe_events ORDER BY "createdAt" DESC LIMIT 5`;
for (const e of events) console.log("EVENT:", e.id, e.createdAt?.toISOString?.());

const res = await fetch("https://api.stripe.com/v1/events?limit=8", { headers: { Authorization: `Bearer ${key}` } });
const j = await res.json();
for (const e of j.data) {
  const ok = e.type.startsWith("invoice") ? e.data.object.billing_reason : undefined;
  console.log("STRIPE_EVENT:", e.type, e.data.object.status ?? "", ok ?? "");
}
