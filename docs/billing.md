# ACR Billing Implementation Plan (Stripe)

**BUILT & VERIFIED 2026-09-22 (test mode)** — see "Built (2026-09-22)" below and
the deployment.md part 8 launch log. **GO-LIVE DONE same day — see "Live mode
(2026-09-22)" at the bottom.**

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

## Built (2026-09-22) — what exists now

- **Constants**: `src/lib/billing.ts` — plan map (free/pro/scale/business with
  monthly agent/usage credit grants), `PRICE_TO_PLAN` reverse map, `getStripe()`
  singleton (throws when `STRIPE_SECRET_KEY` missing), `CHECKOUTABLE_PLANS`.
  Test-mode Price IDs baked in:
  - Pro €79/mo → `price_1UIQKuAQrSybpArMVpKRYsjZ` (product `prod_VJ2PN8w6mpzZAs`)
  - Scale €249/mo → `price_1UIQKuAQrSybpArMSbKZlUmo` (product `prod_VJ2PKqBA24PAxi`)
  - Both products carry `tax_code=txcd_10103001` (SaaS business use) — **required**
    because the account has Managed Payments enabled (checkout sessions fail
    without it).
- **Schema**: `users.stripeCustomerId` + `stripe_events` table (webhook event-ID
  dedupe) — pushed 2026-09-22. `scale` added to skills-catalog limits (18 skills / 8 tools).
- **Checkout**: `settings/actions.ts` — `startCheckout(plan)` server action
  (creates/reuses Stripe customer, stores `stripeCustomerId`, Checkout Session
  with `metadata[userId,planKey]` + `subscription_data.metadata`, success
  `/settings?checkout=success`) and `startBillingPortal()` (Stripe customer
  portal). Superusers bypass checkout by design (`startCheckout` returns early).
- **UI**: `/settings` plan card — current plan + remaining credits, upgrade
  buttons (Pro/Scale), manage-subscription portal button, success/cancel
  banners, billing-not-configured fallback. Superusers see the unlimited state.
- **Webhook**: `src/app/api/webhooks/stripe/route.ts` — signature verify,
  event-ID claim in `stripe_events` (claim released on processing error so
  Stripe retries), handles `checkout.session.completed` (grant),
  `customer.subscription.updated` (grant only when plan actually changed),
  `customer.subscription.deleted` (plan → free, balances kept, ledger row),
  `invoice.payment_succeeded` (only `billing_reason=subscription_cycle` —
  monthly refills; `subscription_create` skipped to avoid double grant).
  Grants = plan switch + counter top-up + one `creditLedger` row
  (`reason: 'subscription'`, metadata carries agent/usage split + source).
- **Webhook endpoint** (test mode): `we_1UIQRuAQrSybpArMS1saBqQO` →
  `https://www.runkilo.com/api/webhooks/stripe`, 5 events enabled.
- **Env**: `STRIPE_SECRET_KEY` + `STRIPE_WEBHOOK_SECRET` in `.env.local`, Vercel
  Production (CLI) and Preview (REST API) — set 2026-09-22.
- **E2E verified on prod (test card 4242…)**: hosted checkout → redirect to
  `/settings?checkout=success` → webhook → `users.plan=pro`, +25 agent/+2,500
  usage, single `creditLedger` row (`source: checkout`); API price-swap to Scale
  → plan=scale +75/+10,000 (`source: subscription_update`); cancel → plan=free,
  balances kept, `subscription_ended` ledger row. No double grant from the
  `subscription_create` invoice. Scripts: `scripts/smoke/s4-*.mjs`.
- **Caveat**: the user account is superuser (checkout bypassed), so the hosted
  checkout was driven by an API-created session carrying the same
  `metadata[userId,planKey]` the server action sets — the webhook→DB path is
  fully verified; the settings-button → action path is code-identical but was
  not clicked with a non-superuser account. Test-mode residue on the user row:
  balances 103/12700 + test ledger rows (superuser ignores credits); plan
  reset to free by the cancel test.

## Live mode (2026-09-22) — go-live complete

- **Live account activated**: user completed Stripe activation (Einzelunternehmen,
  business details incl. tax IDs, bank, identity). Sandbox products/prices/tax/
  billing settings were copied to live via Stripe's "Choose what to copy" flow
  (all four options kept).
- **Live secret key**: dedicated restricted key `rk_live_…` ("RunKilo Vercel
  backend", template *Full access – except sensitive operations* — cannot move
  money out), created via the new API-keys flow (needs email verification, then
  reveals the key once). Stored only in Vercel + `.env.local`
  (`STRIPE_LIVE_SECRET_KEY`, git-ignored) — local dev still runs `sk_test`.
- **Live prices** (copied from sandbox; product IDs unchanged):
  Pro `price_1UIRp4AKF6tErreKfqd2DaAN` (€79/mo), Scale
  `price_1UIRp3AKF6tErreKZqNLCLAE` (€249/mo); both products kept
  `tax_code=txcd_10103001`. Wired via **env-overridable price IDs**:
  `STRIPE_PRICE_ID_PRO` / `STRIPE_PRICE_ID_SCALE` in Vercel; `src/lib/billing.ts`
  defaults to the test prices (so local dev stays test mode).
- **Live webhook endpoint** `we_1UISBKAKF6tErreK9lnG74la` →
  `https://www.runkilo.com/api/webhooks/stripe`, same 5 events; live `whsec`
  in Vercel.
- **Vercel swap** (delete+re-add, Production + Preview, via REST API):
  `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `STRIPE_PRICE_ID_PRO`,
  `STRIPE_PRICE_ID_SCALE` — all live values. Deploy `77t1oaqqt` green.
- **No-charge verification**: a live Checkout Session (`cs_live_…`) was created
  via API with the Pro price and expired immediately — proves live key scope,
  price validity, and Managed Payments/tax acceptance without any charge. The
  settings page renders on prod. **Not yet exercised in live: an actual paid
  checkout → webhook grant** — the handler is identical to the verified
  test-mode path; the first real payment is the live validation (check the
  webhook endpoint's delivery logs after it).
- Payout caveat: Stripe pays out to the user's bank after activation; first
  payout takes a few days. Refunds/deposits behave per Stripe's standard rules.

## Go-live checklist (COMPLETED 2026-09-22 — kept for reference)

1. ~~Swap `STRIPE_SECRET_KEY`/`STRIPE_WEBHOOK_SECRET` to live keys~~ ✅
2. ~~Create live products/prices + live webhook endpoint + price-ID swap~~ ✅
   (sandbox copy flow + API; price IDs now env-overridable)
3. Optionally enable Stripe Tax / VAT handling for the German market before
   wide-scale sales (Managed Payments handles calculation; revisit VAT
   registration thresholds as revenue grows — Kleinunternehmer rules apply
   initially).

## Local webhook testing (dev)

```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```
