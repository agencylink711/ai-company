# runkilo_outreach

Internal, local-first client-acquisition system for RunKilo UG. Admin-only, separate from the runkilo SaaS app. Target region: Frankfurt + ~50 km RheinMain.

It sources businesses with treg, enriches and scores them, writes custom German outreach with an LLM, runs an approval-gated, capped email ramp, tracks replies and bookings, and generates sample sites for calls. The command center has two looks (Hybrid default, Screenshot clone) and an independent dark/light toggle. A presentation view redacts prospect PII so the system can be shown to a prospect.

## Run

```bash
cd company/get_clients
npm install
npm run dev          # API on 127.0.0.1:8787, dashboard on http://localhost:5173
npm test             # 50 tests
npm run build        # typecheck + production build
npx tsx scripts/scout.ts --category Dachdecker --city Frankfurt --radius 50 --limit 10
npx tsx scripts/scout.ts --category Dachdecker --city Frankfurt --limit 10 --enrich
npm run enrich       # enrich every stored lead from its own website
npm run batch        # 10 leads per winter branch, then free email enrichment
```

Sourcing path: treg supplies Google Maps / Google Business fields only. Emails are fetched for free by `LocalEmailFinder` (HTTP fetch of Impressum/Kontakt/contact/homepage, mailto and text parsing, DNS MX check). treg is a fallback only for sites that block a plain fetch.

The manager chat, theme toggles and internal info sit at the top of the right sidebar. The chat composer is directly under them; the conversation log sits below.

State lives in `data/outreach.db` (SQLite, `node:sqlite`). Sample sites go to `data/demos/`. Both are git-ignored.

The Leads sheet mirrors the reference pipeline: Lead ID, Date Found, Business Name, Niche, City, State, Phone, Email, Website URL, Website Status, Google Rating, Review Count, Google Maps URL, Notes for Copywriter, Offer Angle, Email Subject, Email Body, SMS Text, Follow-up Email, Follow-up SMS, Score, Group, Status. Google Business extras (address info, rating distribution, review snippet, image, photo count, opening hours, categories) are stored on each lead and shown in the row detail. The first three columns stay pinned while scrolling sideways.

Emails come from each business's own Impressum/Kontakt/Contact page or homepage via our free `LocalEmailFinder`, with on-domain addresses preferred, then checked by DNS MX. treg's web extract is a fallback only for sites that block a plain fetch. `findEmail` (people finder) is a last resort and usually misses for company names.

Scoring rewards proven sellable gaps, not just a missing website: busy signals (reviews/rating), after-hours gaps, missing online booking and a reachable published email all raise the score. `rescoreLead` recalculates after enrichment.

Status chain: `new → validated → copy-ready → sent`. Only approved, copy-ready, MX-verified leads with a saved source URL can be sent. Sends are hard-blocked until `legal:footerComplete=true` is set via `POST /api/config` with `{"key":"legal:footerComplete","value":"true"}` after the address, phone and Impressum are supplied. The ramp week can be set the same way with `rampWeek`.

## Environment (optional)

The API reads `.env.local` from this folder, then the repo root. Nothing is required for sourcing or the dashboard. Sending and copy generation need:

- `GOOGLE_GENERATIVE_AI_API_KEY` — Gemini copy generation. Without it, a mock writer is used (no sends).
- `GMAIL_ADDRESS=runkilo22@gmail.com` and `GMAIL_ACCESS_TOKEN` — Gmail send + reply/bounce read. Without them, the Outreach worker stops with a clear error; it never silently mocks a send.
- `OUTREACH_DB` — override the SQLite path.

treg is the sourcing tool. The CLI is already signed in as team `runkilo`. Every routed call carries `X-Treg-Route-Max-Cost: 0.05`. Spend is tracked in `docs/treg-spend-log.md`.

## Daily workflow

1. Manager chat: "find Dachdecker in Frankfurt" (or use the scout CLI). Leads land in the sheet with source URLs.
2. Check `Health & Issues` — leads without a verified published email are `incomplete` and cannot be sent.
3. In `Leads (sheet)`, tick the leads to contact, press **Approve**. Approval is stored with an id.
4. In `Email`, press **Send approved batch**. Sends are capped (20/day week 1, then 40/60/80/100) and blocked when bounce ≥2% or spam warnings appear.
5. `Calls` shows stored phone numbers for the secretary. Calls happen only after email contact.
6. `Presentation` shows a redacted view safe to share on a sales call.

## Blockers before the first real send

1. Link `runkilo22@gmail.com` with Gmail scopes (send, read, bounce/spam) and set the two env vars.
2. Supply RunKilo UG postal address, phone number and Impressum details. The footer currently uses the legal name plus `hello@runkilo.com`.
3. Confirm the external LLM account if the free Gemini provider is insufficient.

## Architecture

`src/lib/` holds pure domain logic — scoring, dedupe, MX validation, normalization, copy, approval, ramp, mail adapters, workers, redaction. External systems sit behind provider interfaces (`SourcingProvider`, `LlmProvider`, `MailProvider`) so every rule is tested offline. `server/index.ts` is a thin Express API bound to loopback. `src/ui/` is React with CSS-token theming.

Design contract: `docs/superpowers/specs/2026-11-23-runkilo-outreach-design.md`
Implementation plan: `docs/superpowers/plans/2026-11-23-runkilo-outreach.md`
