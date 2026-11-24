# Direct-to-checkout client acquisition Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let a stranger in any supported language buy RunKilo by card without a call, leave verified contact details, get an AI team built around their pain, and buy more credits or paid assistance afterwards.

**Architecture:** Pure pricing and policy modules are separated from Stripe and Drizzle so they can be tested without a DB. Checkout is a protected route that creates Stripe sessions; the webhook grants credits and dedupes by event ID. The existing interview and `hireTeam` are reused as post-payment onboarding. The landing page is rewritten, not replaced by a new route.

**Tech Stack:** Next.js 16.3.4 App Router, React 19.2.8, Drizzle + Postgres, Clerk, Stripe, next-intl, node:test via `tsx --test`.

**Spec:** `docs/superpowers/specs/2026-11-24-direct-checkout-client-acquisition-design.md`

## Global Constraints

- All-free stack. Confirm with the founder before any paid resource or paid infrastructure action.
- Browser automation: Brave only, never Chrome. CDP takeover needs explicit founder OK first.
- Landing copy has no em-dashes. All user-facing copy in `en`, `fr`, `es`, `de`.
- Every credit movement writes a `creditLedger` row. Never mutate `agentCredits` or `usageCredits` without one.
- Never trust client-computed amounts. All prices and grants are server-side constants.
- Stripe webhook events dedupe by event ID via `stripe_events`.
- No self-serve refund flow and no refund marketing. Mandatory `Widerrufsbelehrung` stays on the legal pages (owner-supplied facts).
- After editing `src/db/schema.ts` or running `drizzle-kit push`, restart `next dev` and `rm -rf .next` if the drizzle module graph corrupts.
- `drizzle-kit push` needs `DIRECT_URL`; verify partial indexes with `SELECT indexdef FROM pg_indexes` after any index change.
- Every Gemini call goes through `src/lib/gemini.ts`. Never import `@ai-sdk/google` directly in feature code.

## Review Focus

- Replayed Stripe event → no double credit grant. Test: task 4 asserts the dedupe key is claimed before any grant.
- Zero usage credits → no new run queued. Test: task 5 asserts `canStartRun(0, 10) === false` and scheduler skips.
- Phone number without consent → rejected. Test: task 2 asserts validation fails without `consent === true`.
- Unknown plan or top-up key from a client → rejected. Tests: tasks 1 and 3 assert unknown keys throw before any Stripe call.
- Browser locale that is unsupported → English, not a crash. Test: task 6 asserts `resolveLocale(["xx"], "en") === "en"`.

---

### Task 1: Pure pricing and entitlement catalog

**Files:**
- Create: `src/lib/pricing.ts`
- Create: `tests/pricing.test.ts`
- Modify: `src/lib/billing.ts`
- Modify: `src/lib/skills-catalog.ts:133-156`
- Modify: `src/app/[locale]/(dashboard)/actions.ts:14-45`
- Modify: `package.json` (add `test` script)

**Interfaces:**
- Consumes: nothing new.
- Produces: `PaidPlanKey = "start" | "pro" | "scale"`; `PLAN_DEFINITIONS: Record<string, {key, name, monthlyPriceEur, monthlyAgentCredits, monthlyUsageCredits, maxOrgs, toolLimit, skillLimit}>`; `ONE_TIME_PRODUCTS: Record<string, {key, priceEur, agentCredits, usageCredits, kind: "credits"|"assistance"}>` with keys `employee_pack`, `usage_pack`, `assistance`; `isPaidPlanKey(k: string): k is PaidPlanKey`; `orgLimitFor(plan: string, isSuperuser: boolean): number`; `creditDeltaForProduct(key: string): {agentCredits: number; usageCredits: number}`.

- [ ] **Step 1: Write failing tests in `tests/pricing.test.ts`**

Assert: `PLAN_DEFINITIONS.start` has `monthlyPriceEur === 49`, `monthlyAgentCredits === 15`, `monthlyUsageCredits === 1500`, `maxOrgs === 1`; `pro` is 99/30/5000 and unlimited orgs; `scale` is 249/75/10000; `isPaidPlanKey("bogus") === false`; `ONE_TIME_PRODUCTS.employee_pack` grants 10/0, `usage_pack` 0/1000, `assistance` 0/0; `creditDeltaForProduct("bogus")` throws; `orgLimitFor("start", false) === 1` and `orgLimitFor("start", true) === Infinity`.

- [ ] **Step 2: Run `npx tsx --test tests/pricing.test.ts` and confirm it fails**

- [ ] **Step 3: Implement `src/lib/pricing.ts`**

Pure module, no `server-only`, no Stripe import. Put all plan and product values here. `billing.ts` imports `PLAN_DEFINITIONS` to build `PLANS` with env-overridable `priceId` (`STRIPE_PRICE_ID_START`, `STRIPE_PRICE_ID_PRO`, `STRIPE_PRICE_ID_SCALE`) and keeps `getStripe`, `PRICE_TO_PLAN`, `CHECKOUTABLE_PLANS`. Add `start` to `CHECKOUTABLE_PLANS` and to `PaidPlan`. `skills-catalog.ts` derives its limit tables from `PLAN_DEFINITIONS`. `createOrg` counts existing orgs for the user and throws via `actionT("errors")` when the limit is reached (superuser bypass).

- [ ] **Step 4: Run the test again and confirm it passes**

- [ ] **Step 5: Run `npx tsc --noEmit` and `npm run lint`**

- [ ] **Step 6: Commit** with `feat: add direct-checkout pricing and entitlement catalog`

### Task 2: Customer identity and consent

**Files:**
- Create: `src/lib/contact.ts`
- Create: `tests/contact.test.ts`
- Modify: `src/db/schema.ts:59-71`
- Modify: `src/app/[locale]/(dashboard)/onboarding/actions.ts`
- Modify: `src/components/onboarding/onboarding-wizard.tsx`
- Modify: `messages/{en,fr,es,de}.json`

**Interfaces:**
- Consumes: `requireUserRow()` from `src/lib/user-service.ts:105`.
- Produces: `ContactDetails = {name: string; phone: string; company?: string; consent: boolean}`; `validateContactDetails(input: ContactDetails): {ok: true} | {ok: false; field: "name"|"phone"|"consent"}`; server action `saveContactDetails(input: ContactDetails): Promise<void>`.

- [ ] **Step 1: Write failing tests in `tests/contact.test.ts`**

Assert: empty name fails with `field === "name"`; phone shorter than 6 digits fails with `field === "phone"`; `consent === false` fails with `field === "consent"`; a valid name, phone and `consent === true` passes; missing company passes.

- [ ] **Step 2: Run `npx tsx --test tests/contact.test.ts` and confirm it fails**

- [ ] **Step 3: Implement `src/lib/contact.ts`**

Pure validation. Phone check: strip spaces, dashes, parentheses and a leading `+`, then require 6–15 digits. No external dependency.

- [ ] **Step 4: Add `phone`, `phoneConsentAt`, `company` to `users` in `src/db/schema.ts`**

`phone varchar(50)` nullable, `phoneConsentAt timestamp` nullable, `company varchar(255)` nullable.

- [ ] **Step 5: Implement `saveContactDetails` in the onboarding actions**

Validate first, then update `users` setting `phone`, `company`, `phoneConsentAt = consent ? new Date() : null`. Do not proceed with an unverified Clerk email — prompt verification first. Add one onboarding step with name, phone, optional company and an unchecked consent checkbox. Consent text states use for service delivery and support only. Add the four i18n keys in each locale; no em-dashes.

- [ ] **Step 6: Push schema and verify**

Run with `DIRECT_URL` exported: `npx drizzle-kit push --force`. Then `npx tsx --test tests/contact.test.ts`, `npx tsc --noEmit`, `npm run lint`.

- [ ] **Step 7: Restart `next dev` and confirm the new onboarding step renders**

- [ ] **Step 8: Commit** with `feat: capture verified customer contact details`

### Task 3: Direct checkout from the landing page

**Files:**
- Create: `src/lib/checkout-policy.ts`
- Create: `tests/checkout-policy.test.ts`
- Create: `src/app/[locale]/checkout/page.tsx`
- Modify: `src/proxy.ts:7-9`
- Modify: `src/components/landing/build-cta.tsx`
- Modify: `src/components/landing/showcase.tsx:56-119`
- Modify: `src/app/[locale]/(dashboard)/settings/actions.ts`

**Interfaces:**
- Consumes: `isPaidPlanKey`, `PLAN_DEFINITIONS`, `PLANS` from tasks 1.
- Produces: `parseCheckoutPlan(value: string | undefined): PaidPlanKey | null`; `CheckoutPage` route at `/{locale}/checkout?plan=<key>`.

- [ ] **Step 1: Write failing tests in `tests/checkout-policy.test.ts`**

Assert `parseCheckoutPlan("start") === "start"`, `parseCheckoutPlan("pro") === "pro"`, `parseCheckoutPlan("free") === null`, `parseCheckoutPlan(undefined) === null`, `parseCheckoutPlan("bogus") === null`.

- [ ] **Step 2: Run the test and confirm it fails**

- [ ] **Step 3: Implement `src/lib/checkout-policy.ts`**

Pure, no imports from `billing.ts` so it stays testable.

- [ ] **Step 4: Create `src/app/[locale]/checkout/page.tsx`**

Server component. Read `plan` from `searchParams`, validate with `parseCheckoutPlan`, throw on invalid. Call `requireUserRow()`; signed-out users are protected by adding `checkout` to `isProtectedRoute` in `src/proxy.ts`, so Clerk handles sign-in with a redirect back to the plan URL. Create a Stripe subscription session using `PLANS[key].priceId`, metadata `{userId, planKey}`, success URL `/{locale}/onboarding`, cancel URL `/{locale}#pricing`, then `redirect(session.url)`. Reuse the customer-creation logic from `settings/actions.ts:20-32` by extracting it to a shared helper; do not duplicate it.

- [ ] **Step 5: Wire the landing CTAs**

`BuildCta` and all three pricing cards link to `/{locale}/checkout?plan=<key>` using next-intl `Link`. Keep the signed-in case pointing at the same route. Remove the `mailto:` only for paid cards; Concierge keeps it.

- [ ] **Step 6: Verify**

Run the test, `npx tsc --noEmit`, `npm run build`. In Brave, confirm `/en/checkout?plan=bogus` does not reach Stripe and `/en/checkout?plan=start` redirects to Stripe when signed in.

- [ ] **Step 7: Commit** with `feat: direct checkout from landing pricing`

### Task 4: One-time top-ups and assistance webhook handling

**Files:**
- Modify: `src/app/api/webhooks/stripe/route.ts`
- Modify: `src/lib/checkout-policy.ts`
- Modify: `src/lib/billing.ts`
- Modify: `src/db/schema.ts` (add `assistanceBookings` here — the webhook needs it)
- Modify: `tests/pricing.test.ts`

**Interfaces:**
- Consumes: `creditDeltaForProduct` and `ONE_TIME_PRODUCTS` from task 1; `stripe_events` dedupe already present.
- Produces: `resolveProductKey(metadata: Record<string, unknown>): string | null`.

- [ ] **Step 1: Extend `tests/pricing.test.ts`**

Assert `resolveProductKey({ productKey: "employee_pack" }) === "employee_pack"`, and that a non-string or unknown value returns `null`.

- [ ] **Step 2: Run the test and confirm it fails**

- [ ] **Step 3: Implement `resolveProductKey` in `src/lib/checkout-policy.ts`**

- [ ] **Step 4: Extend the webhook**

Add the `assistanceBookings` table to `src/db/schema.ts` first: `id`, `userId`, `stripeEventId`, `createdAt`, `status`, with a unique index on `stripeEventId`.

In `checkout.session.completed`, branch on session mode. For `subscription`, keep the existing `applyPlanGrant`. For `payment`, claim the event ID in `stripe_events` first, resolve the product key from metadata, and for credit products update `users` with `agentCredits`/`usageCredits` deltas plus one `creditLedger` row with `reason: "one_time_topup"`. For `assistance`, insert an `assistance_bookings` row (task 7) without changing credits. Always `revalidatePath("/settings")`.

- [ ] **Step 5: Verify**

Run `npx tsx --test tests/*.test.ts`, `npx tsc --noEmit`, `npm run lint`. Add a Stripe CLI test: `stripe trigger checkout.session.completed` with a one-time product metadata payload and confirm exactly one ledger row.

- [ ] **Step 6: Commit** with `feat: handle one-time top-up payments`

### Task 5: Real usage debit and pause at zero

**Files:**
- Create: `src/lib/usage-credits.ts`
- Create: `tests/usage-credits.test.ts`
- Modify: `src/lib/run-executor.ts:249-277,538-556`
- Modify: `src/app/api/agents/[agentId]/chat/route.ts:112-136`
- Modify: `src/lib/run-scheduler.ts`

**Interfaces:**
- Consumes: `users.usageCredits`, `creditLedger` from schema.
- Produces: `RUN_USAGE_COST = 10`; `canStartRun(usageCredits: number, isSuperuser: boolean): boolean`; `debitRun(userId: string, runId: string): Promise<void>` writing `delta: -10`, `reason: "agent_run_usage"`.

- [ ] **Step 1: Write failing tests in `tests/usage-credits.test.ts`**

Assert `canStartRun(10, false) === true`, `canStartRun(9, false) === false`, `canStartRun(0, false) === false`, `canStartRun(0, true) === true`.

- [ ] **Step 2: Run the test and confirm it fails**

- [ ] **Step 3: Implement `src/lib/usage-credits.ts`**

Pure policy plus one DB helper. Keep the existing `delta: 0` token-observation ledger row as-is; add the new debit row alongside it.

- [ ] **Step 4: Wire debit into run completion and chat**

Call `debitRun` once on terminal completion in `run-executor.ts` (both the normal and post-approval paths) and in the chat route. Debit on completion, not on start, so a failed generation does not burn a credit twice.

- [ ] **Step 5: Gate scheduling**

In `run-scheduler.ts`, before inserting the next `agentRuns` row, read `users.usageCredits` and skip queuing when `canStartRun` is false. Do not delete the agent's schedule; a top-up resumes it on the next sweep.

- [ ] **Step 6: Verify**

Run the test, `npx tsc --noEmit`, `npm run lint`. Against the real DB with a non-superuser test row, confirm one run reduces `usageCredits` by 10 and writes exactly one `agent_run_usage` ledger row, and that a second run is not queued at zero.

- [ ] **Step 7: Commit** with `feat: debit usage credits and pause runs at zero`

### Task 6: Landing offer page and language detection

**Files:**
- Modify: `src/app/[locale]/page.tsx`
- Modify: `src/components/landing/hero.tsx`
- Modify: `src/components/landing/showcase.tsx`
- Create: `src/lib/locale-detection.ts`
- Create: `tests/locale-detection.test.ts`
- Modify: `src/proxy.ts`
- Modify: `messages/{en,fr,es,de}.json`

**Interfaces:**
- Consumes: `PLAN_DEFINITIONS` and `locales` from `src/i18n/routing.ts`.
- Produces: `resolveLocale(headerValues: string[] | undefined, fallback: Locale): Locale`.

- [ ] **Step 1: Write failing tests in `tests/locale-detection.test.ts`**

Assert `resolveLocale(["de-DE,de;q=0.9,fr;q=0.8"], "en") === "de"`; `resolveLocale(["fr"], "en") === "fr"`; `resolveLocale(["xx"], "en") === "en"`; `resolveLocale(undefined, "en") === "en"`.

- [ ] **Step 2: Run the test and confirm it fails**

- [ ] **Step 3: Implement `src/lib/locale-detection.ts`**

Pure parser for `Accept-Language`. Parse `q` values, skip unsupported tags, return the highest-supported locale or the fallback. Browser language is first; geo hint is deferred to a later enhancement, not built in this plan.

- [ ] **Step 4: Wire detection into `src/proxy.ts`**

When no `NEXT_LOCALE` cookie is present, call `resolveLocale(req.headers.get("accept-language")?.split(","), defaultLocale)` and set the cookie before `intlMiddleware(req)` so first visit renders in the visitor's language.

- [ ] **Step 5: Rewrite the offer copy**

Hero promise: employees plus the system that solve the buyer's problem, with concrete pain → employee examples. Pricing cards read display prices from `PLAN_DEFINITIONS`; no €0 card. Add a "what happens after payment" strip: pay → interview → team hired → first work. Add Impressum/Datenschutz links in the footer pointing at `/{locale}/impressum` and `/{locale}/datenschutz` (those legal pages remain a separate owner-gated task). No em-dashes in any locale.

- [ ] **Step 6: Verify**

Run the test, `npx tsc --noEmit`, `npm run lint`, `npm run build`. In Brave, check each of `/en`, `/fr`, `/es`, `/de` renders its own copy, and that a fresh profile with `Accept-Language: de` lands on `/de`.

- [ ] **Step 7: Commit** with `feat: direct-checkout offer page with language detection`

### Task 7: Paid assistance booking

**Files:**
- Modify: `src/db/schema.ts` (use the `assistanceBookings` table created in task 4; do not recreate)
- Create: `src/app/[locale]/(dashboard)/assistance/actions.ts`
- Modify: `src/app/[locale]/(dashboard)/dashboard/page.tsx`
- Modify: `src/lib/email.ts`
- Modify: `messages/{en,fr,es,de}.json`

**Interfaces:**
- Consumes: `ONE_TIME_PRODUCTS.assistance` from task 1; the webhook branch from task 4.
- Produces: `startAssistanceCheckout(): Promise<void>`; `assistanceBookings` columns `id`, `userId`, `stripeEventId`, `createdAt`, `status`.

- [ ] **Step 1: Confirm the `assistanceBookings` table exists**

It was added in task 4 with a unique index on `stripeEventId` so a replayed webhook cannot create two bookings. If missing, add it before continuing.

- [ ] **Step 2: Implement `startAssistanceCheckout`**

One-time Stripe session for `ONE_TIME_PRODUCTS.assistance.priceEur`, metadata `{userId, productKey: "assistance"}`, success URL `/{locale}/dashboard?assistance=success`.

- [ ] **Step 3: Add the dashboard action and notification**

A "Book assistance" button in the dashboard quick actions. In the webhook assistance branch, insert the booking row and send the owner a notification through the existing `src/lib/email.ts` if `RESEND_API_KEY` is set. Never invent a meeting time; the founder contacts the client using the stored phone and email.

- [ ] **Step 4: Verify**

Push schema with `DIRECT_URL`, restart `next dev`, run `npx tsc --noEmit`, `npm run lint`, `npm run build`. Trigger a test one-time payment and confirm one booking row and one owner email.

- [ ] **Step 5: Commit** with `feat: paid assistance booking after signup`

### Task 8: End-to-end verification

- [ ] **Step 1: Run `npm run lint`, `npx tsc --noEmit`, `npm run build`, `npx tsx --test tests/*.test.ts`**

- [ ] **Step 2: In Brave, walk the full journey in test mode**

Fresh browser profile with `Accept-Language: de` → `/de` offer page → `checkout?plan=start` → Stripe test card → onboarding with name, phone, consent → team hired → first run completes and debits 10 usage credits → run not queued at zero → top-up restores scheduling → assistance booking creates a row.

- [ ] **Step 3: Check the owner's legal facts are still the only blocker**

Impressum, `Widerrufsbelehrung`, Datenschutz and the 3-minute demo video need owner-supplied facts and footage. Do not invent them.

- [ ] **Step 4: Commit any verification fixes** with a conventional commit message.
