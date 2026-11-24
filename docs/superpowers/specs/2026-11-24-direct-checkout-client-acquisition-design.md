# Direct-to-checkout client acquisition — design

Date: 2026-11-24
Repo: RunKilo (Next.js App Router + Drizzle + Clerk + Stripe + next-intl)

## Intent and why

The founder will not do calls before payment. Calls after payment are welcome — a paying
client with a known name, email and phone can be assisted, and extra paid assistance can be
sold. A pre-payment call is the wrong game: it adds friction, costs time, and lets
non-buyers consume attention before any money arrives.

The target behaviour follows the Alister Shirazi model: a stranger sees a clear offer,
pays by card, and gets the product without speaking to anyone. Delivery and ongoing work are
handled by AI employees. The founder enters only after the payment.

The offer stays flexible. The buyer does not pick "marketing" or "website" from a menu.
The promise is: **we give you the employees and the system that solve your problem.** The
buyer's pain decides which team gets built. This is deliberate — flexibility is the
product's strength — so the page must make the promise concrete with real pain → real
employees examples rather than an abstract "AI company runner" label.

## Goals

1. A stranger in any supported locale sees the offer in their own language and pays by
   card without a call.
2. Payment produces a known customer record: email, and phone number with explicit
   consent, so the founder can assist afterwards.
3. Credits are real: employee work consumes usage credits, and more credits can be bought.
4. The existing interview → org generation → team hire flow is reused as the post-payment
   onboarding. No second onboarding system.
5. Optional paid assistance can be booked from the dashboard after sign-in.

## Non-goals

- No pre-payment calls, no cold calling, no chasing prospects.
- No self-serve refund button and no "risk reversal" as the headline.
- No sales team, no booking optimization, no show-rate work.
- No paid infrastructure. The all-free stack rule stands; confirm before any paid action.

## Anti-goals

- A vague headline that needs a call to explain.
- A signup that gives no contact details.
- Runs that consume nothing and never stop.
- An offer page that ignores browser/geo language.

## Constraints and facts from the current backend

- `src/lib/billing.ts` `PLANS`: free 3 employee + 200 usage credits; pro €79 25 + 2,500;
  scale €249 75 + 10,000; business = Concierge, custom, no price ID. `CHECKOUTABLE_PLANS`
  is `["pro", "scale"]`. Price IDs are env-overridable; live prices already exist in Stripe.
- `users` has `plan`, `agentCredits` (default 3), `usageCredits` (default 200),
  `stripeCustomerId`, `locale`. `credit_ledger` records every movement.
- `hireTeam` (`src/app/[locale]/(dashboard)/onboarding/actions.ts:124`) throws when
  `roles.length > userRow.agentCredits`. Generated teams are 7–13 roles, so a default
  free user cannot complete onboarding.
- Hiring debits one employee credit per role (`agents/actions.ts:243`,
  `onboarding/actions.ts:236`). Usage credits are granted monthly by the Stripe webhook
  (`src/app/api/webhooks/stripe/route.ts:25`) but every run writes `delta: 0`
  (`run-executor.ts:265,544`, chat route `:125`). Nothing is debited today.
- Checkout exists only in the signed-in settings page (`settings/actions.ts:12`,
  subscription mode). Landing `BuildCta` sends to sign-up, not to Stripe.
- next-intl already handles `en`, `fr`, `es`, `de` with a locale cookie and middleware.
- Browser automation: Brave only, never Chrome. CDP takeover needs explicit user OK.

## Decisions made in conversation

1. **Promise** — employees plus system for the buyer's pain; flexible, not narrowed to one
   pain.
2. **Offer page** — trustworthy design, language from browser setting first, then geo
   location, then English; user can switch. This is carried into the new page.
3. **Tiers** — Start €49/mo (15 employee + 1,500 usage credits, 1 org); Pro €99/mo
   (30 + 5,000, unlimited orgs, all tools); Scale €249/mo (75 + 10,000, unchanged).
   The €0 Starter is removed from the public funnel: it gives no service and no customer
   details. €49 is the cheapest entry, so every public signup is a paying client.
4. **Top-ups** — employee pack €19 once (+10 employee credits); usage pack €9 once
   (+1,000 usage credits).
5. **Refunds** — no self-serve refund flow and no refund marketing. Important legal fact:
   in Germany/EU a consumer has a statutory 14-day withdrawal right (`Widerrufsrecht`)
   that a blanket "no refunds" statement cannot remove. The mandatory
   `Widerrufsbelehrung` belongs on the legal pages. Page copy emphasizes the value and
   the work delivered; no refund button is added.
6. **Post-payment relationship** — capture email and phone (with consent) at payment or
   in the interview. The founder can then call or email to assist. A paying client is
   never a cold lead.
7. **Paid assistance** — a "Book assistance" action in the dashboard: one-time payment,
   then a record the founder sees, followed by a scheduled call. Price €49 per session
   is a builder default, changeable without redesign.

## The system

### Offer page (public, one per locale)

- Above the fold: the promise, one clear price, one "Start now — pay by card" button,
  proof elements (real employee roles, real work examples, live org demo).
- Language auto-detected: browser `Accept-Language` / `NEXT_LOCALE`, then geo hint, then
  English. Visible switcher for all four locales. Build on next-intl; no new i18n stack.
- Trust elements: real company identity, Impressum and Datenschutz links (legal pages are
  a separate known blocker), secure Stripe payment, no call required. No refund claim.
- Three cards (Start / Pro / Scale) plus the existing Concierge contact card. A short
  "what happens after payment" strip: pay → interview → team hired → first work done.

### Direct checkout (public)

- A server action creates the Stripe Checkout Session in subscription mode from the
  landing page, carrying `userId`/`planKey` metadata and the locale for return URLs.
- Anonymous visitors are handled by Clerk sign-in first, then checkout, then onboarding.
  The exact ordering is a builder decision; the requirement is that payment is reachable
  without talking to anyone.
- Capture phone and consent either as a Stripe collection field or in the first interview
  step. Consent text must state use for service delivery and support, not marketing blast.

### Post-payment onboarding

- Reuse the existing interview and `hireTeam`. Start tier grants enough employee credits
  to hire the largest generated team (15 covers 13).
- After the team is hired, queue the first run so value arrives without founder action.

### Customer identity — required for every public signup

Every person who starts a service must leave contact details before work begins. These
are the asset the founder uses to assist a paying client afterwards; there is no anonymous
or free path in the public funnel.

- **Email** — from Clerk, verified. Clerk's verified email is the primary identity.
- **Phone** — required, captured in the first interview step with an explicit consent
  checkbox. The founder calls or messages this number to assist.
- **Name** — required.
- **Company** — optional. Sole traders and people without a company can still sign up.
- **Payment method** — held by Stripe, never stored in the app. A successful payment is
  what unlocks the service.
- Store `phone`, `phoneConsentAt`, `name` and `company` on `users`; never invent them.
- Consent covers service delivery and support. Marketing contact needs its own consent.

### Credits and top-ups

- Turn on real usage debit per run: a flat, documented cost per run (builder default 10
  usage credits) is enough for v1; token-based pricing can come later.
- At zero usage credits, new runs pause with a clear top-up prompt, not a silent failure.
- Top-ups are one-time Stripe payment sessions; the webhook adds credits and writes a
  `creditLedger` row, deduped by event ID as today.
- Monthly plan grants keep topping up as they do now via `invoice.payment_succeeded`.

### Paid assistance

- Dashboard action: choose a session, pay once, and write a row the founder can see.
- The founder then contacts the client using the details captured at payment. No
  automated external booking tool is required for v1.

## Backend changes expected

- `src/lib/billing.ts` — new Start tier, updated Pro amounts, top-up product definitions.
- Stripe — create test Prices for the new entry tier and the two top-ups; live Prices
  mirror them via env vars. No paid infrastructure; Stripe fees are transactional.
- Landing pricing copy in `messages/{en,fr,es,de}.json`, plus the offer page component.
- New direct-checkout server action, next to or beside `settings/actions.ts`.
- Webhook handling for one-time top-up and assistance payments.
- Run execution — usage debit and pause-at-zero in `run-executor.ts` and chat route.
- Interview — phone field plus consent; store on `users`.
- Legal pages — Impressum, `Widerrufsbelehrung`, Datenschutz. Legal facts must come from
  the owner (legal name, address, VAT status, contact route).

## Builder-check resolutions (2026-11-24)

A reviewer flagged seven places where a wrong guess would change the plan. Resolved:

- **Offer page route (my call):** rewrite the existing `/[locale]` landing page, not a new
  route. It already has four locales, pricing copy and the build CTA.
- **Proof element (my call):** no public read-only org page in v1. Proof = the 3-minute
  demo video (separate known blocker), real role lists, and static screenshots.
- **Entitlements (my call, following the approved offer):** one source of truth in
  `billing.ts` — Start 1 org / 3 tools / 6 skills; Pro unlimited orgs / all tools /
  12 skills; Scale unlimited orgs / all tools / 25 skills. Align `PLAN_TOOL_LIMIT`,
  `PLAN_SKILL_LIMIT` and `createOrg` with it.
- **Usage debit (my call):** flat 10 usage credits on run completion, success or failure.
  At zero, block new runs and stop queueing the next one. A top-up resumes the schedule.
- **€79 Pro price (my call):** create a new €99 Price, point `STRIPE_PRICE_ID_PRO` at it,
  keep the old Price active so any existing subscription keeps working. No grandfathering
  logic needed for a new product.
- **Phone and consent (my call):** capture in the first interview step with an explicit
  consent checkbox; add `phone` and `phoneConsentAt` to `users`. Consent covers service
  delivery and support, not marketing blasts.
- **€0 Starter — founder decision:** removed from the public funnel. It gives no service
  and no customer details, so €49 is the cheapest entry and every public signup is a
  paying client who leaves email, phone, name and optional company.

## What is left to the builder

- Exact checkout ordering for anonymous visitors (sign-in before or after payment).
- Flat usage cost per run and the pause behaviour wording.
- Assistance session price and how the founder sees new bookings.
- Legal page copy needs owner-supplied facts; it cannot be invented.
- All UI copy in four languages, with no em-dashes in landing copy (project convention).
