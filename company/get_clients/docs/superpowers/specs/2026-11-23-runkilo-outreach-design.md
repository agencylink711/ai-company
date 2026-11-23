# runkilo_outreach — design

Date: 2026-11-23
Owner: Peter (founder, admin)
Location: `company/get_clients/` — standalone internal tool, NOT part of the runkilo SaaS app

## Intent and why

Win first clients in the DACH region, starting in Frankfurt and the RheinMain area (~50 km radius around Frankfurt). The YouTube system, transcript and 45 screenshots define the target shape. Adapt it to RunKilo's two offers instead of the video's US website package.

Second intent: the tool itself is a sales asset. When a prospect sees the command center used to acquire them, they believe the system works and may ask for the same setup in auto or semi-auto mode. The dashboard must be presentable, not just functional.

## Goals

1. Source 100+ qualified businesses in the target region with verified, published contact data and phone numbers.
2. Capture every field specified in the video, screenshots and transcript (schema below).
3. Run two pitch lanes from one lead pool:
   - Lane A — no / broken / social-only website: build a sample site, pitch "want to see it?".
   - Lane B — website exists: use Google ranking + review insight to sell RunKilo AI employees that automate workflows and production.
4. Email outreach first. Calls only after email contact, made by the founder's secretary in selected cases.
5. Internal command center matching the screenshot layout, with KPIs, ramp chart, lead sheet, markets, health and bot status.
6. Visual quality is a first-class requirement: default "Hybrid" theme, toggle to "Screenshot clone", plus dark/light mode.
7. Nothing is sent before the founder approves the batch.

## Non-goals and anti-goals

- No cold SMS, no cold calling before email contact, no guessed or pattern-built emails, no mass blasting.
- Not a rebuild of GoHighLevel. Replicate its roles with tools already owned. Only revisit GHL integration if a gap appears that cannot be filled otherwise.
- No paid resources. Keep the stack free / existing-subscription only.
- Not integrated into the runkilo app database. Runkilo employees may later get read-only links to view progress; no shared writes.
- Anti-goal: a lead list full of invented data. Every contact must carry a source URL.

## Constraints

- `treg` is installed and is the sourcing tool of choice (replaces Apify). Use MCP tools where available; fall back to web access only when treg cannot cover a source.
- `treg` usage is a measured test first: source enough data to judge the first two client pitches and record money spent. Reassess budget after that review. No open-ended spend.
- Working address: `runkilo22@gmail.com`, linked with full Gmail access (send, read replies, bounce/spam signals). Treated as the dedicated outreach account.
- Legal entity: RunKilo UG. A dedicated postal address and phone number are to be arranged for the email footer; `hello@runkilo.com` is the existing contact route. Impressum details are still missing and must be in place before the first send.
- German cold-contact rules (UWG §7): email only at first, published business address, clear opt-out, no SMS. Keep records of source and opt-outs.
- Target geography: Frankfurt + ~50 km ring in RheinMain. No city beyond that ring unless the founder says so.
- Existing repo is Next.js App Router + shadcn + Tailwind; this tool lives under `company/get_clients/` and may use its own stack.

## The system (decided)

### Worker roles (from the video, adapted)

One **Outreach Manager** the founder talks to in chat. Six workers write to one shared Lead Pipeline store; the dashboard reads it. Workers are real LLM agents when a free LLM is available; the founder's existing LLM account may be linked as an alternative provider. Daily interfaces: manager chat AND dashboard, both first-class.

1. **Scout** — finds businesses in the region from Google Maps, Yelp, Chamber of Commerce, and other directories. Both lanes: no/broken/social-only site AND sites that exist. Scores and tags website status.
2. **Data Enricher** — contact name and phone if published; email only from the business's own listing (website, Facebook, Yellow Pages, etc.), source URL saved; MX check; dedupe by phone and by name + address. Never guess.
3. **Copywriter** — one custom email and follow-up per lead, plus SMS text as a stored field (not sent). Learns from replies and updates its patterns. Uses the lead's Google rating, review count and gap to write a specific hook.
4. **Outreach** — sends in batches through `runkilo22@gmail.com` only after founder approval. Ramp: week 1 20/day → week 2 40 → week 3 60 → week 4 80 → week 5 100. Step-up gate: bounce <2% and no spam warnings.
5. **Appointment Setter** — watches replies, logs sentiment, books a call on a link/calendar. No automated calling.
6. **Builder** — Lane A: throwaway sample site shown on the call. Lane B: a short audit plus RunKilo-employee demo brief for the call.

### Lead schema (union of video + screenshots + transcript)

`Lead ID`, `Date Found`, `Business Name`, `Owner/Contact Name` (only if published), `Industry`, `City`, `State/Region`, `Address`, `Phone`, `Email`, `Email Source URL`, `Email Verified (MX)`, `Website URL` (or `none`), `Website Status` (none / broken / social-only / outdated / weak / has-site), `Google Rating`, `Review Count`, `Hours` (note early close / no weekend), `Offer Angle` (Website / Employees), `Score` (1–10), `Group` (Work with 8–10 / Convert 5–7 / drop <5), `One-line reason`, `Tags`, `Email Body`, `SMS Text` (stored, not sent), `Follow-up Email`, `Follow-up SMS` (stored, not sent), `Status`, `Reply Sentiment`, `Calls Booked`, `Demo Built`.

### Dashboard (admin only, separate from runkilo app)

Sections: Overview, Email, Calls, Pipeline, Leads (sheet), Markets, Health & Issues, Bots.

- Overview KPIs: leads found, verified emails, day-1 batch ready, emails sent, calls sent, reply rate, positive rate, calls booked, demo sites built.
- Charts: daily emails vs ramp cap; reply sentiment; verified-email coverage by niche; ramp plan table with caps and gates.
- Leads sheet: search + filters (niche, status, website, angle, verified, today's batch), sortable columns, row detail showing email/SMS/follow-ups.
- Markets: per-city/industry counts and scores.
- Health & Issues: bounce rate, spam warnings, missing integrations, opt-outs.
- Bots: status and last run of each of the six workers.
- Read-only presentation view for showing a prospect; hides real PII by default.
- Appearance: default C · Hybrid (slate surfaces, coloured status strips); toggle to A · Screenshot clone (near-black, gradient KPI tiles, dense tables); independent dark/light toggle.

## Calls made by the designer (not founder decisions)

- German language primary for outreach copy; English variant optional later.
- Lane B demonstrable output = audit + employee demo brief, not a generated website.
- Local-first storage; no third-party upload of lead data except treg sourcing and Gmail sending.
- treg is run as a measured test: stop after enough data to judge the first two client pitches, report spend, then decide next budget with the founder.
- Treat `runkilo22@gmail.com` as dedicated outreach account. Founder links it with full Gmail scopes.
- LLM provider is pluggable: use an available free provider first, allow the founder's existing account to be linked later. "open go" in the founder's answer is read as an existing external LLM account; exact provider is a builder detail unless it needs a paid key.
- Email footer uses RunKilo UG + `hello@runkilo.com` now; postal address, phone and Impressum are filled before the first send.
- Stack, file layout, storage engine, exact treg invocation, Gmail API mechanism, calendar choice and sample-site generation method are left to the builder.

## Left to the builder

- Choose stack and scaffold under `company/get_clients/`.
- Implement treg sourcing, enrichment/validation, scoring, dedupe.
- Implement the lead store and the dashboard UI with both themes and dark/light toggle.
- Implement copy generation, approval gate, batch/ramp sending via Gmail, reply capture, booking log, demo-site generation.
- Tests for dedupe, MX check, scoring buckets, ramp gating, and PII redaction in presentation mode.

## Founder answers (2026-11-23)

1. Manager chat AND dashboard are both daily interfaces. Real LLM agents yes, if a free LLM is available; the founder's existing LLM account can also be linked.
2. `runkilo22@gmail.com` — yes, full Gmail access.
3. Legal name is RunKilo UG. Founder will get a dedicated address and phone number. Contact route is `hello@runkilo.com`. No Impressum exists yet.
4. treg is used for a measured test until the data shape and spend for the first two clients are known, then budget is planned further.

## Blockers before first send (not design questions)

- Link `runkilo22@gmail.com` with send + read + bounce/spam access.
- Supply RunKilo UG postal address, phone number and Impressum details.
- Confirm which external LLM account the founder means by "open go" if the free provider is insufficient.
