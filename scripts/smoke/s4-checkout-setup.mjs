import { neon } from "@neondatabase/serverless";
import { readFileSync } from "node:fs";

const env = readFileSync(new URL("../../.env.local", import.meta.url), "utf8");
const url = env.match(/^DATABASE_URL=(.*)$/m)[1].trim().replace(/^["']|["']$/g, "");
const key = env.match(/^STRIPE_SECRET_KEY=(.*)$/m)[1].trim();
const sql = neon(url);

const [user] = await sql`SELECT id, email, plan, "agentCredits" AS ac, "usageCredits" AS uc, "stripeCustomerId" AS cid FROM users WHERE email = 'agencylink711@gmail.com'`;
console.log("USER:", user.id, user.plan, `ac=${user.ac} uc=${user.uc}`, `cid=${user.stripeCustomerId ?? "-"}`);

async function api(path, params) {
  const res = await fetch(`https://api.stripe.com/v1/${path}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(params),
  });
  const j = await res.json();
  if (!res.ok) throw new Error(`${path}: ${JSON.stringify(j)}`);
  return j;
}

let customerId = user.stripeCustomerId;
if (!customerId) {
  const cust = await api("customers", { email: user.email, name: "Peter (RunKilo E2E)", "metadata[userId]": user.id });
  customerId = cust.id;
  await sql`UPDATE users SET "stripeCustomerId" = ${customerId} WHERE id = ${user.id}`;
  console.log("CUSTOMER_CREATED:", customerId);
} else {
  console.log("CUSTOMER_REUSED:", customerId);
}

const session = await api("checkout/sessions", {
  mode: "subscription",
  customer: customerId,
  "line_items[0][price]": "price_1UIQKuAQrSybpArMVpKRYsjZ",
  "line_items[0][quantity]": 1,
  success_url: "https://www.runkilo.com/en/settings?checkout=success",
  cancel_url: "https://www.runkilo.com/en/settings?checkout=cancel",
  "metadata[userId]": user.id,
  "metadata[planKey]": "pro",
  "subscription_data[metadata][userId]": user.id,
  "subscription_data[metadata][planKey]": "pro",
});
console.log("CHECKOUT_URL:", session.url);
