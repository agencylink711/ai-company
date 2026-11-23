# runkilo_outreach Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a standalone, local-first client-acquisition system for Frankfurt + 50 km RheinMain: treg sourcing, enrichment, scoring, LLM agents, approved email outreach, and an admin dashboard with two theme families plus dark/light mode.

**Architecture:** A Vite + React frontend talks to a small Node API over HTTP. All state lives in a local SQLite file via Node 22's `node:sqlite` — no external DB. Domain logic (scoring, dedupe, ramp, approval) is pure TypeScript with injected adapters, so every rule is testable offline. External systems (treg CLI, Gmail, LLM) sit behind provider interfaces with mock implementations for tests; real adapters are config-gated and never send without founder approval.

**Tech Stack:** Node 22.23, TypeScript, Vite, React 19, plain CSS design tokens, `node:sqlite`, Express, `node:test` + `tsx`, treg CLI 1.0.0-beta.4.

**Spec:** `docs/superpowers/specs/2026-11-23-runkilo-outreach-design.md`

## Global Constraints

- Region: Frankfurt + ~50 km RheinMain ring. No city beyond it without founder approval.
- Two pitch lanes: Lane A = no/broken/social-only site → sample site; Lane B = site exists → Google ranking/review insight → RunKilo AI employees.
- Email outreach first. No cold SMS. Phone numbers stored, calls only by secretary after email contact.
- Never guess or pattern-build an email. Every contact needs an email source URL and MX verification.
- No email is sent before founder approval of the batch.
- Ramp caps 20/40/60/80/100 per day; step-up gate bounce <2% and no spam warnings.
- Working address `runkilo22@gmail.com` (dedicated outreach account, full Gmail scopes).
- Footer: RunKilo UG + `hello@runkilo.com`; postal address, phone and Impressum filled before first send.
- treg is the sourcing tool. Measured test only: stop after data + spend for first two clients are known.
- No paid resources beyond that measured treg test. Free provider first where available.
- LLM pluggable, free provider first; founder's external account linkable later.
- German copy first. Dashboard is admin-only, separate from the runkilo app, with read-only presentation view.
- Appearance: default C · Hybrid, toggle to A · Screenshot clone, independent dark/light toggle.
- Before any `git commit`: invoke the `ocr-review` skill on the staged diff, fix high/critical findings, then commit. Never bypass the hook.

## Review Focus

- **Lead with no source URL or guessed address** → rejected. Pinned by `tests/enrich.test.ts` (`validateContact` rejects `sourceUrl === undefined`).
- **Same business sourced twice (phone or name+address)** → deduped, not double-emailed. Pinned by `tests/enrich.test.ts` (`dedupeLeads`).
- **Missing founder approval** → no send. Pinned by `tests/outreach.test.ts` (`buildSendPlan` returns empty without `approved: true`).
- **Bounce ≥2% or any spam warning** → ramp step-up blocked. Pinned by `tests/outreach.test.ts` (`canStepUp`).
- **Presentation view leaking real prospect PII** → redacted by default. Pinned by `tests/redact.test.ts`.

---

### Task 1: Scaffold, domain types and local lead store

**Files:**
- Create: `company/get_clients/package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`
- Create: `company/get_clients/src/lib/types.ts`, `company/get_clients/src/lib/store.ts`
- Test: `company/get_clients/tests/store.test.ts`

**Interfaces:**
- Produces: `Lead` (all fields from spec § Lead schema), `Campaign`, `WorkerStatus`, `AppEvent`, `StoreStats`.
- Produces: `openStore(path?: string): Store`; `Store.upsertLeads(leads: Lead[]): { inserted: number; updated: number }`, `listLeads(filter?: Partial<Lead>): Lead[]`, `getLead(id: string): Lead | undefined`, `updateLead(id: string, patch: Partial<Lead>): void`, `setConfig(key: string, value: string): void`, `getConfig(key: string): string | undefined`, `appendEvent(event: AppEvent): void`, `listEvents(): AppEvent[]`, `getStats(): StoreStats`, `close(): void`.

- [ ] **Step 1: Write the failing store test**

```ts
import { openStore } from '../src/lib/store.js';
test('upsert dedupes by leadId and stats count rows', () => {
  const s = openStore(':memory:');
  const lead = { leadId: 'RM-001', businessName: 'A', status: 'new' } as Lead;
  expect(s.upsertLeads([lead, lead]).inserted).toBe(1);
  expect(s.getStats().leadsFound).toBe(1);
  s.close();
});
```

- [ ] **Step 2: Run test to verify it fails**
Run: `npx tsx --test tests/store.test.ts`
Expected: FAIL, module `store.js` not found.

- [ ] **Step 3: Implement types and store**
Create `types.ts` with the full lead schema as a single interface, plus the other exported types. Implement `store.ts` with `node:sqlite` `DatabaseSync`, one `leads` table (columns = lead schema, `leadId` PRIMARY KEY), a `config` table and an `events` table. `upsertLeads` uses `INSERT ... ON CONFLICT(leadId) DO UPDATE`. Serialize `Lead` fields as `TEXT`/`INTEGER`/`REAL` matching their TS types.

- [ ] **Step 4: Run test to verify it passes**
Run: `npx tsx --test tests/store.test.ts`
Expected: PASS.

- [ ] **Step 5: Scaffold Vite/React shell**
`package.json` scripts: `dev` (API + Vite via `concurrently` or two scripts), `build` (`tsc --noEmit && vite build`), `test` (`tsx --test tests/*.test.ts`), `serve` (`tsx server/index.ts`). `vite.config.ts` proxies `/api` → `http://localhost:8787`. `index.html` mounts `src/main.tsx`.

- [ ] **Step 6: Run ocr-review skill on staged diff, then commit**
Stage the scaffold files, invoke `ocr-review`, fix any high/critical finding, then `git commit -m "feat: scaffold runkilo_outreach with local lead store"`.

### Task 2: Scoring, validation and dedupe

**Files:**
- Create: `company/get_clients/src/lib/scoring.ts`, `company/get_clients/src/lib/enrich.ts`
- Test: `company/get_clients/tests/scoring.test.ts`, `company/get_clients/tests/enrich.test.ts`

**Interfaces:**
- Consumes: `Lead` from Task 1.
- Produces: `ScoreInput = { reviewCount: number; googleRating: number; websiteStatus: WebsiteStatus; hours: string; niche: string }`; `scoreLead(input: ScoreInput): number`; `bucketForScore(score: number): 'work' | 'convert' | 'drop'`; `offerAngleFor(status: WebsiteStatus): 'Website' | 'Employees'`.
- Produces: `validateContact(lead: Lead): { ok: boolean; reasons: string[] }` with injectable `mxCheck?: (domain: string) => Promise<boolean>` via `validateContactAsync`; `dedupeLeads(leads: Lead[]): { unique: Lead[]; duplicates: number }`.

- [ ] **Step 1: Write failing scoring tests**

```ts
test('score buckets', () => {
  expect(bucketForScore(10)).toBe('work');
  expect(bucketForScore(8)).toBe('work');
  expect(bucketForScore(5)).toBe('convert');
  expect(bucketForScore(4)).toBe('drop');
});
test('existing site maps to Employees offer', () => {
  expect(offerAngleFor('has-site')).toBe('Employees');
});
```

- [ ] **Step 2: Run tests, expect FAIL** — `npx tsx --test tests/scoring.test.ts`

- [ ] **Step 3: Implement scoring**
`scoreLead`: +3 if `reviewCount >= 100`, +2 if `>= 40`, +1 if `>= 15`; +2 if `googleRating >= 4.5`, +1 if `>= 4.0`; +2 for `none`/`broken`/`social-only`, +1 for `outdated`/`weak`, 0 for `has-site`; +1 if hours note early close or no weekend; clamp 1–10. Keep constants named so the founder can tune them.

- [ ] **Step 4: Run scoring tests, expect PASS**

- [ ] **Step 5: Write failing enrichment tests**

```ts
test('rejects email without source URL', () => {
  const r = validateContact({ email: 'a@b.de', emailSourceUrl: '' } as Lead);
  expect(r.ok).toBe(false);
  expect(r.reasons).toContain('missing source URL');
});
test('dedupes by phone and by name+address', () => {
  const rows = [lead({ leadId:'1', phone:'069123' }), lead({ leadId:'2', phone:'069123' }), lead({ leadId:'3', businessName:'X', address:'A' }), lead({ leadId:'4', businessName:'X', address:'A' })];
  expect(dedupeLeads(rows)).toMatchObject({ duplicates: 2, unique: [expect.objectContaining({leadId:'1'}), expect.objectContaining({leadId:'3'})] });
});
```

- [ ] **Step 6: Run tests, expect FAIL** — `npx tsx --test tests/enrich.test.ts`

- [ ] **Step 7: Implement enrichment**
`validateContact` checks: email syntax, `emailSourceUrl` non-empty, phone present, address present, `emailVerified` flag set by MX check. `validateContactAsync` calls injected `mxCheck(domain)` and sets `emailVerified`. `dedupeLeads` keeps first row by phone when phone present, else by lowercased `businessName + address`.

- [ ] **Step 8: Run tests, expect PASS**

- [ ] **Step 9: Run ocr-review skill on staged diff, then commit**
`git commit -m "feat: lead scoring, validation and dedupe"`

### Task 3: treg sourcing provider and normalization

**Files:**
- Create: `company/get_clients/src/lib/sourcing.ts`, `company/get_clients/scripts/scout.ts`
- Test: `company/get_clients/tests/sourcing.test.ts`

**Interfaces:**
- Consumes: `scoreLead`, `bucketForScore`, `offerAngleFor` (Task 2), `Store` (Task 1).
- Produces: `RawPlace = { name?: string; address?: string; lat?: number; lon?: number; review_count?: number; rating?: number; place_type?: string; google_maps_url?: string; phone?: string; website?: string; id?: string }`; `SourcingProvider { searchPlaces(q: SearchParams): Promise<RawPlace[]>; verifyEmail(email: string): Promise<boolean> }`; `TregSourcing(opts?: { runner?: (args: string[]) => Promise<string> })`; `MockSourcing(places: RawPlace[])`; `normalizePlace(raw: RawPlace, q: SearchParams): Lead`.

- [ ] **Step 1: Write failing normalization test**

```ts
test('normalizePlace maps has-site to Employees angle and writes source URL', () => {
  const lead = normalizePlace({ name: 'X', address: 'Frankfurt', website: 'https://x.de', review_count: 50, rating: 4.6 }, { category: 'Dachdecker', city: 'Frankfurt', radiusKm: 50 });
  expect(lead.offerAngle).toBe('Employees');
  expect(lead.emailSourceUrl).toContain('maps.google.com');
  expect(lead.city).toBe('Frankfurt');
});
```

- [ ] **Step 2: Run test, expect FAIL** — `npx tsx --test tests/sourcing.test.ts`

- [ ] **Step 3: Implement sourcing**
`TregSourcing.searchPlaces` shells out `treg --json call treg.google.serp.maps --data @body.json` with `{ query: "<category> <city>", location: city, radius_km: q.radiusKm, limit: 25 }`; parse `result.output.places` (or equivalent from `catalog_get` at implementation time) into `RawPlace`. `verifyEmail` calls `treg --json call treg.people.email.verify --data '{"email":"..."}'`. Inject `runner` for tests; default runner uses `execFile`. `MockSourcing` returns fixed places and `true`. `normalizePlace` builds `leadId` as `RM-<index>` (caller reassigns if needed), `dateFound` today, `websiteStatus` from `website` presence, `sourceUrl` from Google Maps link, `scoreLead`/`bucketForScore`/`offerAngleFor` applied. Never fabricates email, phone, rating or review count.

- [ ] **Step 4: Run test, expect PASS**

- [ ] **Step 5: Add `scripts/scout.ts` CLI**
`npx tsx scripts/scout.ts --category Dachdecker --city Frankfurt --radius 50 --limit 25 [--mock]` → sources, validates, dedupes, upserts to store, prints a table of `{name, city, score, group, email?, sourceUrl}`. Refuse to create a row with missing source URL.

- [ ] **Step 6: Run a real measured treg smoke (after CLI works)**
`npx tsx scripts/scout.ts --category Dachdecker --city Frankfurt --radius 50 --limit 10` then `treg balance`. Record charged micro-USD and call id in `company/get_clients/docs/treg-spend-log.md`. Stop when data for two client pitches is enough; report spend to founder.

- [ ] **Step 7: Run ocr-review skill on staged diff, then commit**
`git commit -m "feat: treg sourcing and lead normalization"`

### Task 4: Copywriter LLM adapter and approval gate

**Files:**
- Create: `company/get_clients/src/lib/copywriter.ts`, `company/get_clients/src/lib/llm.ts`
- Test: `company/get_clients/tests/copywriter.test.ts`

**Interfaces:**
- Consumes: `Lead` (Task 1), `Store` (Task 1).
- Produces: `LlmProvider { complete(prompt: string): Promise<string> }`; `MockLlm(replies: string[])`; `GeminiLlm(apiKey: string, model?: string)` using the free Gemini endpoint. `buildCopyPrompt(lead: Lead): string`; `writeCopy(lead: Lead, llm: LlmProvider): Promise<{ emailBody: string; smsText: string; followUpEmail: string; followUpSms: string }>`; `createApproval(leadIds: string[], store: Store): string`; `isApproved(id: string, store: Store): boolean`.

- [ ] **Step 1: Write failing tests**

```ts
test('prompt uses real rating and review count, never invents', () => {
  const p = buildCopyPrompt({ businessName:'X', googleRating:4.7, reviewCount:141, websiteStatus:'none' } as Lead);
  expect(p).toContain('4.7'); expect(p).toContain('141'); expect(p).toMatch(/no website|none/i);
});
test('approval is required before send', () => {
  const s = openStore(':memory:');
  const id = createApproval(['RM-001'], s);
  expect(isApproved(id, s)).toBe(true);
  expect(isApproved('nope', s)).toBe(false);
  s.close();
});
```

- [ ] **Step 2: Run tests, expect FAIL** — `npx tsx --test tests/copywriter.test.ts`

- [ ] **Step 3: Implement copywriter and LLM adapters**
`GeminiLlm` calls `https://generativelanguage.googleapis.com/v1beta/models/<model>:generateContent` with `GOOGLE_GENERATIVE_AI_API_KEY` from env; default model `gemini-3.1-flash-lite` (free tier). No direct SDK dependency. `writeCopy` parses four labelled sections from the LLM reply; if a section is missing, leave that field empty — never invent. Prompt asks for German, no em-dashes, explicit opt-out line, RunKilo UG footer + `hello@runkilo.com`, and "if no data, say no data available". Approvals stored in `config`/`events` with a generated id.

- [ ] **Step 4: Run tests, expect PASS**

- [ ] **Step 5: Run ocr-review skill on staged diff, then commit**
`git commit -m "feat: copywriter with approval gate"`

### Task 5: Outreach adapter, ramp gate and reply/booking capture

**Files:**
- Create: `company/get_clients/src/lib/outreach.ts`, `company/get_clients/src/lib/mail.ts`
- Test: `company/get_clients/tests/outreach.test.ts`

**Interfaces:**
- Consumes: `Lead`, `Store`, `isApproved` (Task 4).
- Produces: `MailProvider { send(to: string, subject: string, body: string): Promise<{ id: string }>; listReplies(since: string): Promise<Reply[]>; listBounces(): Promise<Bounce[]>; spamWarnings(): Promise<number> }`; `MockMail` with injectable replies/bounces/warnings; `GmailMail(credentials: GmailConfig)` using Gmail API via `fetch` and OAuth tokens from config (no send while tokens absent). `RampState = { week: 1|2|3|4|5; sentToday: number; bounceRate: number; spamWarnings: number }`; `canStepUp(state: RampState): boolean`; `dailyCap(week: RampState['week']): 20|40|60|80|100`; `buildSendPlan(leads: Lead[], approvalId: string, store: Store, state: RampState): Lead[]`; `captureReplies(mail: MailProvider, store: Store): Promise<void>`; `logBooking(leadId: string, store: Store): void`.

- [ ] **Step 1: Write failing tests**

```ts
test('gate blocks step-up at 2% bounce', () => expect(canStepUp({week:1,sentToday:0,bounceRate:0.02,spamWarnings:0})).toBe(false));
test('no approval means no sends', () => {
  const s = openStore(':memory:');
  expect(buildSendPlan([{leadId:'RM-001'} as Lead], 'missing', s, {week:1,sentToday:0,bounceRate:0,spamWarnings:0})).toEqual([]);
  s.close();
});
test('daily cap by week', () => expect([1,2,3,4,5].map(dailyCap)).toEqual([20,40,60,80,100]));
```

- [ ] **Step 2: Run tests, expect FAIL** — `npx tsx --test tests/outreach.test.ts`

- [ ] **Step 3: Implement outreach**
`canStepUp` requires `bounceRate < 0.02 && spamWarnings === 0`. `dailyCap` is a constant map. `buildSendPlan` returns `[]` unless `isApproved(approvalId, store)`, then slices eligible leads (`status === 'ready'`, `emailVerified`, `sourceUrl`, `group !== 'drop'`) to `dailyCap - sentToday`. `captureReplies` writes reply sentiment and status into the store via `updateLead`. `logBooking` sets `callsBooked`. `GmailMail` throws a clear "Gmail not linked" error until config exists — never silently mocks in production.

- [ ] **Step 4: Run tests, expect PASS**

- [ ] **Step 5: Run ocr-review skill on staged diff, then commit**
`git commit -m "feat: outreach ramp gate and mail adapters"`

### Task 6: Agent runtime, manager chat, demo site and presentation redaction

**Files:**
- Create: `company/get_clients/src/lib/agents.ts`, `company/get_clients/src/lib/demoSite.ts`, `company/get_clients/src/lib/redact.ts`
- Test: `company/get_clients/tests/agents.test.ts`, `company/get_clients/tests/redact.test.ts`

**Interfaces:**
- Consumes: all Task 1–5 exports.
- Produces: `WorkerName = 'scout'|'enricher'|'copywriter'|'outreach'|'setter'|'builder'`; `runWorker(worker: WorkerName, store: Store, deps: WorkerDeps): Promise<WorkerResult>`; `managerChat(message: string, store: Store, deps: WorkerDeps): Promise<{ reply: string; actions: string[] }>`; `buildDemoSite(lead: Lead): string`; `redactLead(lead: Lead): Lead`; `redactLeads(leads: Lead[]): Lead[]`.

- [ ] **Step 1: Write failing redaction test**

```ts
test('presentation view hides phone and email by default', () => {
  const r = redactLead({leadId:'1', businessName:'X', phone:'069123', email:'x@b.de', googleRating:4.7} as Lead);
  expect(r.phone).toBe('[redacted]'); expect(r.email).toBe('[redacted]');
  expect(r.businessName).toBe('X'); expect(r.googleRating).toBe(4.7);
});
```

- [ ] **Step 2: Run test, expect FAIL** — `npx tsx --test tests/redact.test.ts`

- [ ] **Step 3: Implement redaction and demo site**
`redactLead` replaces `phone`, `email`, `ownerName`, `address` with `[redacted]`; keeps business name, industry, city, rating, review count, score, angle. `buildDemoSite` returns a single static HTML string using only lead-safe fields, with a clear `SAMPLE — NOT A REAL BUSINESS SITE` banner and zero external network calls.

- [ ] **Step 4: Run tests, expect PASS**

- [ ] **Step 5: Write failing agent tests**

```ts
test('manager chat dispatches scout then reports status', async () => {
  const calls: string[] = [];
  const deps = { sourcing: mockSourcing, llm: mockLlm, mail: mockMail, runner: async (a:string[]) => { calls.push(a.join(' ')); return ''; } };
  const r = await managerChat('find roofers in Frankfurt', openStore(':memory:'), deps);
  expect(calls.some(c => c.includes('treg'))).toBe(true);
  expect(r.actions).toContain('scout');
});
```

- [ ] **Step 6: Run tests, expect FAIL** — `npx tsx --test tests/agents.test.ts`

- [ ] **Step 7: Implement agents**
`runWorker` calls the matching module and records `WorkerStatus` + `AppEvent` in the store. `managerChat` classifies the message into a worker sequence (scout / copy / outreach status / builder / report), executes them in order through `runWorker`, and returns a plain-language reply plus action names. No autonomous Gmail send: outreach worker always goes through `buildSendPlan` + founder approval. Each worker is independently invocable so the dashboard Bots page can show last run.

- [ ] **Step 8: Run tests, expect PASS**

- [ ] **Step 9: Run ocr-review skill on staged diff, then commit**
`git commit -m "feat: agent runtime, manager chat, demo site, PII redaction"`

### Task 7: API server, dashboard UI, themes and smoke verification

**Files:**
- Create: `company/get_clients/server/index.ts`
- Create: `company/get_clients/src/main.tsx`, `src/App.tsx`, `src/styles.css`
- Create: `company/get_clients/src/ui/Dashboard.tsx`, `ManagerChat.tsx`, `LeadTable.tsx`, `ThemeSwitcher.tsx`, `KpiCard.tsx`, `RampChart.tsx`, `theme.ts`
- Test: `company/get_clients/tests/theme.test.ts`

**Interfaces:**
- Consumes: all Task 1–6 exports.
- Produces: `themeReducer(state: ThemeState, action: ThemeAction): ThemeState`; `ThemeState = { family: 'hybrid'|'screenshot'; mode: 'dark'|'light' }`; default `{ family:'hybrid', mode:'dark' }`; actions `TOGGLE_FAMILY`, `TOGGLE_MODE`. API routes: `GET /api/leads`, `GET /api/stats`, `GET /api/events`, `GET /api/workers`, `POST /api/chat`, `POST /api/approve`, `POST /api/copy`, `POST /api/send`, `GET /api/presentation` (redacted).

- [ ] **Step 1: Write failing theme test**

```ts
test('theme defaults to hybrid dark and toggles independently', () => {
  let s = themeReducer(undefined as any, { type: 'INIT' });
  expect(s).toEqual({ family:'hybrid', mode:'dark' });
  s = themeReducer(s, { type:'TOGGLE_FAMILY' });
  expect(s).toEqual({ family:'screenshot', mode:'dark' });
  s = themeReducer(s, { type:'TOGGLE_MODE' });
  expect(s).toEqual({ family:'screenshot', mode:'light' });
});
```

- [ ] **Step 2: Run test, expect FAIL** — `npx tsx --test tests/theme.test.ts`

- [ ] **Step 3: Implement theme tokens and reducer**
`src/styles.css` defines `:root[data-family="hybrid"]` and `:root[data-family="screenshot"]` token sets, with `[data-mode="light"]` overrides. Hybrid: slate `#12161b` surfaces, coloured status strips, softer contrast. Screenshot: near-black `#0d0d10`, gradient KPI tiles, dense tables. Both use CSS variables only — no per-component theme branches.

- [ ] **Step 4: Run tests, expect PASS**

- [ ] **Step 5: Implement API server**
Express app on port 8787. Routes above call store/agents directly. `POST /api/send` refuses unless an approval id is present and `buildSendPlan` returns rows. `GET /api/presentation` returns `redactLeads(...)`. Keep request/response types in `src/lib/types.ts`.

- [ ] **Step 6: Implement dashboard UI**
`App.tsx` renders `<ManagerChat>` and `<Dashboard>` side by side (manager chat primary on small screens). `Dashboard` sidebar: Overview, Email, Calls, Pipeline, Leads (sheet), Markets, Health & Issues, Bots. KPI cards from `getStats()`; ramp chart with caps 20→100 and gate text; leads table with search + filters (niche, status, website, angle, verified) and row detail showing email/SMS/follow-ups; Markets, Health, Bots pages from store events/status. `ThemeSwitcher` drives `themeReducer` and sets `data-family`/`data-mode` on `document.documentElement`. Respect focus rings and contrast in both modes.

- [ ] **Step 7: Verify build and smoke**
Run `npm run build` (must pass), `npm test` (all tests pass). Start `npm run dev`, open the app via browser MCP, click both theme toggles and all sidebar sections, confirm KPIs render from the store and presentation mode shows `[redacted]`.

- [ ] **Step 8: Run ocr-review skill on staged diff, then commit**
`git commit -m "feat: outreach API, dashboard, themes, presentation mode"`

### Task 8: Docs and handover

**Files:**
- Create/Modify: `company/get_clients/README.md`, `company/get_clients/docs/treg-spend-log.md`
- No tests.

- [ ] **Step 1: Write README**
Document how to run (`npm install`, `npm run dev`), where the SQLite file lives, how to link `runkilo22@gmail.com`, how to set the LLM key, how to run `scripts/scout.ts`, how to approve and send, and the three pre-send blockers (Gmail link, address/phone/Impressum, LLM provider).

- [ ] **Step 2: Run ocr-review skill on staged diff, then commit**
`git commit -m "docs: runkilo_outreach runbook and spend log"`

## Self-review checklist (done while writing)

- Spec sections mapped: sourcing → T3; enrichment/schema → T1/T2; two lanes → T2/T3; email-first/calls-after → T5; command center → T7; themes → T7/T3; manager chat + agents → T6; presentation → T6/T7; approval → T4/T5; ramp → T5; treg measured test → T3/T8; blockers → README T8.
- Types consistent across tasks: `Lead`, `Store`, `LlmProvider`, `MailProvider`, `SourcingProvider`, `ThemeState` defined once and consumed by name.
- Review Focus items each pinned in a task test listed above.
- No full program bodies written into the plan; only signatures, algorithms where non-obvious, and assertions.
