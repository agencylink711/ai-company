# ACR Billing Implementation Plan (Stripe)

Deferred 2026-09-21 by user decision: build billing when approaching the first
customers. Agreed decisions so far (test mode is free — Stripe only charges per
transaction, so the whole build can be done in test mode, going live later is a
key swap only):

- Checkout **only for Pro** at **$29/month** (matches landing copy Starter/Pro/Agency).
  `business` (= Agency on landing) stays a manual/sales upgrade.
- Pro grant: **20 agent credits + 1,000 usage credits** per month (free: 3 + 200).
- User uses one Stripe login (agencylink711@gmail.com) for multiple websites via
  multiple Stripe accounts (Gmail `+` aliases for the per-account email).

Blocked on: nothing for test mode — a Stripe account + test-mode keys
(`STRIPE_SECRET_KEY` with `sk_test_...`, `STRIPE_WEBHOOK_SECRET`). Everything below
can start the moment they exist. The `credit_ledger` schema and free-tier plan
limits (skills-catalog) are already live.

Rules (from `.opencode/skill/stripe-billing/SKILL.md`):

- Every credit movement writes a `creditLedger` row — never mutate
  `users.agentCredits`/`usageCredits` without one.
- Never trust client-computed amounts; all pricing is server-side constants.
- Free-tier enforcement checks credits *before* dispatching a run; block with a
  clear UI state, not a silent failure.
- Dedupe webhook events by event ID (idempotency).

## Build order

1. **Pricing constants** — `src/lib/billing.ts`: plan definitions (free/pro/business),
   monthly agent/usage credit grants, Stripe Price IDs (created in test mode first).
2. **Checkout** — server action `startCheckout(plan)` → Stripe Checkout Session
   (mode: subscription) → success URL `/settings?checkout=success`; store
   `stripeCustomerId` on `users` (schema addition + `drizzle-kit push`).
3. **Webhook** — `src/app/api/webhooks/stripe/route.ts`: verify signature,
   handle `checkout.session.completed` (grant plan + credits, `reason: 'subscription'`)
   and `customer.subscription.updated`/`deleted` (downgrade → free plan, keep ledger
   history). Respond 2xx immediately, process async, dedupe by event ID.
4. **Metered consumption** — agent runs already log `agent_run` ledger entries with
   delta 0; switch to real debit (tokens/price constant) once live. Same for
   `tool_call` entries.
5. **UI** — `/settings` plan card: current plan, credits remaining (from ledger
   sums), upgrade buttons → checkout; blocked-state banner when credits run out.
6. **Go live** — test-mode end-to-end (checkout, webhook via Stripe CLI, run debit),
   then swap to live keys, create live Prices, set the webhook endpoint in Railway
   (`https://yourdomain.com/api/webhooks/stripe`).

## Local webhook testing

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```
