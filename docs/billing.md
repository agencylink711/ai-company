# ACR Billing Implementation Plan (Stripe)

Deferred 2026-09-21 by user decision: build billing when approaching the first
customers. Agreed decisions so far (test mode is free — Stripe only charges per
transaction, so the whole build can be done in test mode, going live later is a
key swap only):

- **Pricing rework 2026-09-21 (user decision after competitor research)** — EUR,
  competitor anchor points: Sintra $49–97/mo, Lindy $29.99/$99.99/$199.99 tiers,
  Relevance AI/Artisan/11x custom-only. New lineup (landing copy updated in all
  4 locales, keys `scaleName/Price/BetaPrice/F1-4` added):
  - **Starter €0**: 1 org, 5 agents, 3 agent + 200 usage credits/mo (unchanged).
  - **Pro €79/mo** (checkout): unlimited orgs/agents, 25 agent + 2,500 usage
    credits/mo, all integrations.
  - **Scale €249/mo** (checkout): everything in Pro, 75 agent + 10,000 usage
    credits/mo, priority support, early access. New plan key `scale` needs
    entries in `src/lib/skills-catalog.ts` limits (suggest 18 skills / 8 tools,
  between pro 12/5 and business 25/10).
  - **Concierge** (custom, from ~€500/mo, "Contact sales" → mailto:hello@runkilo.com —
    inbox not yet configured; set up Cloudflare Email Routing before go-live):
    done-for-you setup, adaptation to existing systems, dedicated account
    manager, custom templates. `business` plan stays its internal name.
  - **Kickstart one-time packages** (€490 basic / €1,490 premium) — done-for-you
    onboarding services, sold manually for now; checkout-ready later. Not a DB plan.
  - Beta: everything €0 (beta pill unchanged); test-mode checkout grants real plans.
- Stripe account: `agencylink711+stripe-runkilo@gmail.com` (sandbox created);
  KugelPuls will get `agencylink711+stripe-kugelpuls@gmail.com` — one Gmail login,
  two separate Stripe accounts (per legal entity).

Blocked on: nothing for test mode — the test-mode secret key goes into
`.env.local` as `STRIPE_SECRET_KEY` (user copies it themselves; also set in
Vercel Production + Preview when going live or for prod test checkout). The
`credit_ledger` schema and free-tier plan limits (skills-catalog) are already live.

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
