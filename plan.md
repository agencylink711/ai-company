# Master Build Plan: Groovy AI Agent Platform

## 1. Project Overview

THE AI COMPANY
For my new company, my lottery analysis and simulation for customers company for which the is already code graph of the front end and the back end so one gets to see exactly how or what the product is about I want to establish a digital company.
This digital company is a company with AI employees. It is going to have a complete organizational structure. This organization will comprise of:
A board of directors
Managers
Different company departments: for example personnel department, marketing department, research department, sales department, normal workers, comprising of example, social media content produces, blog writing producers,

Below further:

Designing an organizational structure for an AI company focused on **lottery analysis and number generation** requires a highly specialized approach.

_Crucial Disclaimer:_ Mathematically, true lotteries are independent, random events. An AI cannot "predict" winning numbers with certainty. Therefore, to be a **legitimate, sustainable, and legal business**, the company must position itself around **statistical probability, historical data analysis, syndicate management, and entertainment**, rather than making fraudulent "guaranteed win" claims.

Because of the regulatory scrutiny surrounding gambling-adjacent industries, **Compliance and Ethics must be elevated to the highest levels of the organization.**

Here is a recommended organizational structure for this AI company:

---

### **1. Executive Leadership (C-Suite)**

- **Chief Executive Officer (CEO):** Sets the overall vision, manages investor relations, and ensures the company maintains a legitimate, ethical brand identity.
- **Chief Technology Officer (CTO):** Oversees all AI, data science, and software engineering efforts. Ensures the tech stack is scalable and secure.
- **Chief Compliance & Legal Officer (CCO):** _(Elevated to C-Level due to industry risk)_. Responsible for navigating global gambling/lottery regulations, ensuring marketing claims are legally sound, and protecting the company from fraud accusations.
- **Chief Product Officer (CPO):** Bridges the gap between complex AI data and the end-user, ensuring the product is intuitive, engaging, and clearly communicates its limitations.
- **Chief Marketing Officer (CMO):** Drives user acquisition while strictly adhering to responsible marketing guidelines (no "get rich quick" messaging).

---

### **2. AI & Data Science Division (Reports to CTO)**

This is the core engine of the company. The focus here is on rigorous mathematics, not magic.

- **Head of Data Science / Chief Data Scientist:** Leads the research and development of predictive models.
- **Quantitative Analysts (Quants):** Experts in probability theory, statistics, and game theory. They validate that the AI models are mathematically sound and do not overfit historical data.
- **Machine Learning Engineers:** Build and train the models (e.g., Monte Carlo simulations, time-series analysis, anomaly detection for biased physical lottery machines).
- **Data Engineers:** Build and maintain the pipelines that ingest, clean, and store massive datasets of historical lottery results, jackpot sizes, and draw frequencies from global sources.

---

### **3. Software Engineering & Infrastructure (Reports to CTO)**

- **VP of Engineering:** Manages the development lifecycle and technical roadmap.
- **Backend Developers:** Build secure APIs, handle user authentication, and manage the logic for number generation and syndicate pooling.
- **Frontend/Mobile Developers:** Create the user-facing dashboards, data visualizations, and mobile applications.
- **DevSecOps & Cloud Architects:** Ensure high availability and, most importantly, **ironclad security**. Protecting user data and preventing any possibility of the platform being hacked or manipulated is paramount.

---

### **4. Compliance, Legal & Ethics Division (Reports to CCO)**

_This department is the company's shield. It must have the authority to veto product features or marketing campaigns._

- **Regulatory Affairs Manager:** Monitors and ensures compliance with local, national, and international gambling and lottery laws (which vary wildly by jurisdiction).
- **AI Ethics & Transparency Officer:** Audits AI models to ensure they are not generating biased outputs. Ensures the "Black Box" problem is solved by making the AI's probability reasoning explainable to the user.
- **Responsible Gaming Advocate:** Implements age verification, spending limits, and integrates resources for gambling addiction. Ensures the platform is marketed strictly as an analytical/entertainment tool.
- **Legal Counsel:** Handles intellectual property (patenting unique analytical methods, not the numbers themselves), terms of service, and liability waivers.

---

### **5. Product & User Experience (Reports to CPO)**

- **Product Managers:** Define features such as "Syndicate Manager" (pooling money with friends), "Hot/Cold Number Dashboards," or "Budget Tracking."
- **UX/UI Designers:** Translate complex statistical data into beautiful, easy-to-understand visualizations (e.g., heat maps of number frequencies).
- **Technical Writers / Content Strategists:** Write clear, plain-English explanations of how the AI works, explicitly stating that past performance does not guarantee future results.

---

### **6. Marketing & Business Development (Reports to CMO)**

- **Growth Marketing Manager:** Focuses on SEO, content marketing (e.g., blogs on the mathematics of probability), and ethical user acquisition.
- **B2B Partnerships Manager:** Explores legitimate B2B revenue streams, such as licensing the analytics engine to lottery syndicate platforms, financial literacy apps, or media companies covering major jackpots.
- **Community Manager:** Manages user forums, handles customer expectations, and fosters a community focused on the _fun_ and _math_ of the game, rather than gambling addiction.

---

### **7. Operations & Finance (Reports to COO/CFO)**

- **Customer Success & Support:** Handles user inquiries. _Crucially, this team must be trained to handle frustrated users who did not win, reiterating the probabilistic nature of the service._
- **Financial Analysts:** Manage the high costs of cloud computing (AI inference is expensive) and subscription revenues.
- **HR & Talent Acquisition:** Recruits highly specialized talent (Quants, AI Ethicists) in a competitive market.

---

### **Critical Success Factors & Red Flags to Avoid**

1.  **The "Guarantee" Trap:** The moment the company claims it can "generate winning numbers," it becomes a target for class-action lawsuits and regulatory shutdowns. All messaging must use terms like _"probability optimization," "statistical analysis,"_ and _"strategic number selection."_
2.  **Transparency:** The UI should show _why_ the AI suggested a set of numbers (e.g., "These numbers have a historically lower co-occurrence rate, optimizing for unique jackpot splits").
3.  **B2B over B2C:** While a B2C app is viable, the most lucrative and legally safe path is often B2B: providing the analytics API to existing, legally licensed lottery syndicate managers or financial education platforms.
4.  **Geo-Fencing:** The software engineering team must work closely with Compliance to geo-fence the application, blocking access from jurisdictions where even _analyzing_ lottery data for commercial gain is restricted.

This will be the organizational structure for this company that is the main company. We will be building AI agents on, but there should be a general company structural format that any new user can implement that is the user and state the company type and a drop-down of employees or companies structure type can be picked by a new user purchasing this SAAS product.

I also need options whether this product should run locally or on an external server.so we will have to look into these options as well in the plan mode before we go into executing the code.

A full-stack SaaS platform where users can create personalized AI agents using natural language, connect them to real-world tools (Gmail, Slack, GitHub, etc.), schedule recurring background tasks, and chat with them in real-time.

## 2. Tech Stack

- **Framework**: Next.js (App Router)
- **UI/Styling**: Tailwind CSS, Shadcn UI, Lucide React
- **Database**: Neon (Serverless PostgreSQL)
- **ORM**: Drizzle ORM
- **Authentication**: Clerk
- **AI / LLM**:
  - Google Gemini (`@google/generative-ai`) for initial Agent Config generation.
  - OpenAI Agents SDK (`openai`) for execution and real-time chat.
- **Tool Integration**: Composio (`composio-core`) for OAuth and MCP tool routing.
- **Browser Automation**: Browserbase (`@browserbase/sdk`) for live web scraping.
- **Background Jobs**: Inngest (`inngest`) for cron scheduling and background execution.
- **Utilities**: `zod`, `axios`, `date-fns-tz`, `react-markdown`, `remark-gfm`.

## 3. Database Schema (Drizzle)

### `users`

- `id` (serial, PK)
- `name` (varchar)
- `email` (varchar, unique)
- `agentCredits` (int, default 3)
- `usageCredits` (int, default 200)
- `createdAt` (timestamp)

### `tools`

- `id` (serial, PK)
- `slug` (varchar, unique)
- `name` (varchar)
- `description` (text)
- `icon` (varchar)
- `category` (varchar)
- `requireAuth` (boolean)

### `agentConfig`

- `id` (serial, PK)
- `userEmail` (varchar, references users.email)
- `agentId` (varchar, unique)
- `name` (varchar)
- `agentImage` (varchar)
- `description` (text)
- `instructions` (text)
- `objective` (text)
- `tools` (jsonb)
- `skills` (jsonb)
- `schedule` (jsonb) -> `{ time, type, frequency, timeZone }`
- `outputFormat` (text)
- `status` (varchar, default 'active')
- `composioSessionId` (varchar)
- `createdAt` (timestamp)

### `agentRun`

- `id` (serial, PK)
- `agentId` (varchar, references agentConfig.agentId)
- `userEmail` (varchar)
- `scheduleFor` (timestamp)
- `timeZone` (varchar)
- `status` (varchar) -> 'scheduled', 'queued', 'running', 'completed', 'failed'
- `output` (jsonb)
- `startedAt` (timestamp)
- `completedAt` (timestamp)
- `createdAt` (timestamp)

## 4. Core Workflows

1. **Agent Generation**: User inputs prompt -> Gemini AI evaluates -> Asks clarification questions (if needed) -> Generates structured JSON config -> Saves to `agentConfig`.
2. **Tool Connection**: User clicks "Connect" -> Backend calls Composio to generate OAuth URL -> User authorizes -> Composio session ID saved to `agentConfig`.
3. **Real-time Chat**: User sends message -> Backend uses OpenAI Agents SDK with Composio tools & Browserbase tools -> Streams/Returns Markdown response.
4. **Background Scheduling**: Inngest Cron runs every 5 mins -> Queries `agentRun` for upcoming tasks -> Queues execution -> Inngest waits for exact time -> Executes via OpenAI Agents SDK -> Calculates next run.

## 5. Implementation Phases

- **Phase 1**: Project Setup, Clerk Auth, Neon DB, Drizzle Schema.
- **Phase 2**: Dashboard Layout, Sidebar, Routing, User Context.
- **Phase 3**: Create Agent UI, Gemini Config Generation, Clarification Questionnaire.
- **Phase 4**: Agent Management (Edit Sheet, My Agents Grid, DiceBear Avatars).
- **Phase 5**: Composio Integration (Connect/Disconnect Tools, Session Management).
- **Phase 6**: Real-time Chat Drawer, OpenAI Agents SDK Execution, Markdown UI.
- **Phase 7**: Browserbase Custom Tool (Zod schema, live web research).
- **Phase 8**: Inngest Setup, Timezone handling, Cron Jobs, Background Execution.

## 6. Progress Log

### Done as of 2026-09-07

- **Phase 1 ✅** — Next.js App Router + Neon (Postgres) + Drizzle + Clerk Google login (forced redirect to `/dashboard`). Full schema live: `users`, `orgs`, `org_templates`, `agent_configs`, `agent_runs`, `tool_connections`, `tasks`, `approvals`, `credit_ledger` (seeded 4 org templates).
- **Phase 2 ✅ (extended)** — Sidebar shell + user context, plus a real ops-overview dashboard (org card, active agents, pending approvals, recent runs, latest tasks — `src/lib/dashboard-service.ts`).
- **Phase 3 ✅** — Onboarding interview: Gemini generates 4 tailored questions → tailored org chart → hire whole team (credits checked, superuser bypass).
- **Phase 4 ✅** — Agents grid, chat, runs, single-agent creation wizard with clarifying questions. Avatars: DiceBear `personas` (human-illustrated).
- **Phase 5 ✅ (mostly)** — Integrations catalog (15 connectors) with live Composio OAuth connect/disconnect via `@composio/core` **sessions API**; account IDs AES-256-GCM encrypted (`src/lib/crypto.ts`); graceful "finish/retry" state when OAuth isn't completed.

### Done as of 2026-09-09

- **Marketing landing page ✅** — full editorial-light redesign live at `/[locale]` (`src/components/landing/` + `src/app/[locale]/landing.css`, scoped under `.landing` so the dashboard theme is untouched). Ink/paper palette, single green accent `#17604A`, Fraunces display font (`--font-fraunces` via `next/font`), component-built dashboard preview with initials avatars. All CTAs wired: "Build my AI company" = Clerk sign-in modal → `/dashboard` (signed-in), "Use template" → `/templates`, language picker works signed-out (cookie fallback). Fully translated en/fr/es/de in the `landing` i18n namespace. Design rules: no em-dashes in landing copy, one accent, no purple gradients.
- **Org templates enriched ✅** — all 10 `SEED_TEMPLATES` now sector-complete (Executive first, then sector depts, Sales/Finance/Support where the business needs them; 4–7 depts each). Reseeded via idempotent upsert (`npm run db:seed`).
- **Multi-round approval loop ✅** — `resumeRun` re-enters with tools supplied: a run can request several gated tools across multiple approval rounds; a rejected tool lets the agent finish its deliverable without it (no longer fails the run).
- **Gemini resilience ✅** — `src/lib/gemini.ts` is the single model source of truth (`GEMINI_MODEL`) with transport-level retry (429/503 etc., exponential backoff + `retry-after` honor). ALL 6 `google()` call sites route through it. Never import `@ai-sdk/google` directly in feature code.

### Done as of 2026-09-11

- **Composio toolkit starvation fix ✅ (critical)** — `listAgentRawTools` (src/lib/agent-tools.ts) fetched all toolkits in ONE `getRawComposioTools` call with `limit: 40`; Composio fills the limit toolkit-by-toolkit (Gmail 24 + Google Drive 16 = 40) and later toolkits got **zero tools** — Telegram/Slack were silently missing from chat even when connected and assigned (agent truthfully said "I don't have Telegram tools"). Fix: per-toolkit fetch with even split (`ceil(40/toolkits)`, min 3), flattened + sliced to the cap. Verified live: 5 toolkits now yield `{GMAIL:8, SLACK:8, TELEGRAM:2, GOOGLEDRIVE:8, GOOGLESHEETS:8}` incl. `TELEGRAM_SEND_MESSAGE`.
- **Telegram end-to-end verified ✅** — Clara (agent) prepared `TELEGRAM_SEND_MESSAGE` with user chat ID, approval card approved, message delivered to the Kugelpuls Assistant DM. User's Telegram chat ID: `8314667120` (from @userinfobot/idbot). Privacy mode disabled for the bot via BotFather (`/setprivacy`).
- **Chat drawer widened ✅** — `sm:max-w-lg` → `sm:max-w-xl lg:max-w-2xl` (src/components/agents/chat-drawer.tsx), matches the agent edit sheet.
- **Telegram outreach ops (in progress)** — joined "Euro Jackpot lottery EU" group (chat ID `-1002206860015`, 82 members, tolerates app promos); bot add to the group NOT yet effective (verified via `TELEGRAM_GET_CHAT` → "chat not found", `getUpdates` empty). Retry add with exact `@kugelpuls_bot` in Group Info → Members → person+; if the group restricts adding, ask an admin. Candidate groups via Telegram's in-app search only — web search (Bing/DDG/tgstat) is a dead end for this niche (site: ignored, captcha, paywall).

### Done as of 2026-09-24

- **Stripe billing live ✅** — test E2E (checkout → pro → scale → cancel, ledger correct), then GO-LIVE: user's live Einzelunternehmen account, restricted key `rk_live_…` + live whsec + live price IDs in Vercel Production/Preview, live `cs_live_` no-charge verification. First REAL payment = first live webhook validation (check delivery logs).
- **Backend org mapping fixed + per-org live ✅** — integrations moved under `/org/[slug]/integrations` (URL-driven); sidebar switcher reads live cookie; legacy partial index predicate recreated on prod; `executeTool`/`listAgentRawTools` org-exact (no cross-org identity leak); both orgs verified via real Telegram execution.
- **Company ops started ✅** — Company OS (`company/`), governance (Board = Peter + opencode → AI CEO), 13 agents on /runkilo (Alexander CEO, Vera Compliance, Nora CS), masterplan v1.1 + investor PDFs, credibility gate (socials + 2-week live testbeds before ANY outbound), lead-gen system (`sales/leads.csv`).
- **Org integration connect fix ✅ (commit 753990d)** — user-reported "Could not verify the gmail connection": `completeConnect`'s `onConflictDoUpdate` conflict target didn't imply the `tool_connections_org_tool_active_uq` index predicate → Postgres `42P10`. Fix: `targetWhere: and(eq(status,'active'), isNotNull(orgId))`. **Lesson: upsert paths must be e2e-verified live, not just resolution/execution.**
- **RunKilo Gmail + Google Drive LIVE ✅** — org-scoped ACTIVE Composio accounts persisted via the fixed upsert (no re-auth); 62 Gmail + 100+ Drive actions available: drafts-triage-send, Doc/Sheet read+write (board reports as Docs, Sheets as live lead DB). Stale telegram/slack/googlesheets org rows retired (legacy-era accounts don't resolve via `session.toolkits()`).
- **Browserbase LIVE ✅** — user registered; key + project ID verified against API (test headless session `RUNNING`), env vars in `.env.local` + Vercel Production, redeployed. Agent `web_research` tool is ON in prod for agents with `browserbase` in their tools.

### Done as of 2026-09-26

- **Apify account activated ✅** — `apify-cli` v1.10.0 global, authenticated as `agencylink711` (profile "Link711") via `apify login -m console`; **token in the OS keyring** (no secret in repo or `.env.local`). FREE plan, $0.00 of $5.00 used. Old ImmobilienScout24 artifacts purged (3 KVS stores from 2025-03-25, user-confirmed) → account is **0 datasets / 0 KV stores, RunKilo-only**. Budget discipline + CLI v1.10 gotchas recorded in AGENTS.md. Founder-side lead sourcing only, not a product feature.
- **Phase 0 credibility kit ✅** — `company/marketing/social-setup-kit.md` (new): paste-ready copy for LinkedIn company + founder, X, GitHub org, PH (upcoming), YouTube, plus 7-step order of operations and the open `[FILL]`/`[TODO]` list. `company/marketing/content-calendar.md` (rewritten): 9 ready-to-post drafts weeks 1–3, DE + EN, plus week 4+ formats and a "do not post" list. **User creates all accounts himself** — automated account creation risks permanent platform bans on handles we want to keep; the assistant supplies every asset instead.
- **Blockers surfaced:** (1) **no Impressum exists** anywhere in repo or on runkilo.com, despite the masterplan claiming "Impressum/legal done" — § 5 DDG requires one and LinkedIn page review checks it; it is step 1 of 7. (2) The **3-min demo video** blocks four surfaces at once (LinkedIn Featured, YouTube, PH gallery, leads.csv value drop). **Open founder decision answered with a recommendation:** LinkedIn personal *and* company, with different jobs (company = credibility gate, personal = outreach conversion).


- **Prod sign-in identity fix ✅** — first production Clerk login fell back to `FALLBACK_USER` (Free/200/no orgs) because the new prod Clerk ID hit the existing users row's unique email (dev/prod share one Neon DB). Fixed: `UPDATE users SET "clerkId" = '<prod clerk id>'` + Vercel `DATABASE_URL` (Production) reset to the same Neon URL + redeploy. All state restored (2 orgs, 22 agents, 5 Composio connections, superuser ∞). Full write-up in AGENTS.md Status.
- **SEO/GEO + analytics ✅** — landing statically prerendered per locale (edge-cached, `x-vercel-cache: HIT`); fonts 4→2 on landing; first-party analytics (`pageviews` table + `/admin/analytics` superuser dashboard); GSC + Bing webmaster clients (env-gated); GA4 env-gated; IndexNow key file + 10 URLs submitted. Details in AGENTS.md Status + `docs/webmaster-analytics.md`.

### Done as of 2026-09-18

- **Production launch ✅ (except Resend + smoke test)** — Vercel deploy fixes (Hobby cron removal, conditional standalone, lazy playwright-core); Inngest Cloud sync + signing-key rotation; SEO 100/100 + GEO (`llms.txt`, 16 AI crawlers allowed); custom domain **https://www.runkilo.com** live; Clerk production instance fully configured (Google OAuth custom credentials, 5/5 DNS records via Clerk↔Cloudflare Domain Connect, live keys deployed). Details in `docs/deployment.md` launch log + AGENTS.md Status.

### Done as of 2026-09-17

- **Chat approvals persisted ✅** — `buildChatTools` uses a `needsApproval` *function* that inserts a pending `approvals` row (payload carries `toolCallId`) per gated chat tool call; the chat route marks rows `approved`/`rejected` when `approval-responded` parts arrive from the client. Dashboard inbox shows chat approvals. Known limitation: deciding from the inbox records the decision but cannot resume the live chat stream (inline chat button still required).
- **Resend email ✅** — `src/lib/email.ts` (REST API, no SDK, env-gated `RESEND_API_KEY` + `EMAIL_FROM`) + `src/lib/approval-notify.ts`: owner gets an email whenever an agent (chat or scheduled run) requests approval. Never throws; silently no-ops when unconfigured.
- **Deployment prep ✅** — two paths in `docs/deployment.md`: Option A Railway (Dockerfile + `railway.json`, `output: "standalone"` verified with local `next build`) and **Option B Vercel starter (recommended, $0)**: `/api/cron/sweep` (`CRON_SECRET`-gated) + `vercel.json` for cron-driven scheduling; `decideApproval`/`triggerNextRun` fall back to in-process resume/schedule when `INNGEST_EVENT_KEY` is unset. `.env.example` documents every var.
- **Vercel deployment (in progress)** — project `ai-company` created on Vercel (Hobby), all 8 env vars set (6 manual + 2 Inngest via the Inngest↔Vercel integration), Inngest Cloud app `RunKilo` created, signing key verified matching (`signkey-prod-...204bf8bb`). **Blocker found & fixed: GitHub repo was 17 commits behind** (`8ee51ef` "Phase 3" was the latest pushed commit — the whole app was never pushed); pushed `8ee51ef..8ef2d40` on 2026-09-17 evening. Waiting for the new Vercel build; then Inngest **Sync app** with `https://ai-company-three-pi.vercel.app/api/inngest` (stable production domain — per-deployment URLs are SSO-protected and unreachable for Inngest).

### Done as of 2026-09-10

- **Browserbase web research ✅ (Phase 7)** — `src/lib/web-research.ts`: one custom AI SDK tool `web_research` (Zod: `{query, url?, extract?: text|links|structured}`) added to chat + scheduled runs when an agent's `tools` contains `browserbase`. Query-only → `bb.search.web`; url+text → `bb.fetchAPI` markdown; links/structured → playwright-core CDP session (always torn down in `finally`). Robots.txt respected, 45s timeout, 12k-char truncation; scheduled runs log `tool:web_research ×N` steps. Env-gated: `BROWSERBASE_API_KEY` (+ optional `BROWSERBASE_PROJECT_ID`); "Web Research" card in Integrations is server-managed (no OAuth) and shows active/hint accordingly.
- **Skills system ✅** — `SKILL_CATALOG` grown to 88 skills in 10 categories (`src/lib/skills-catalog.ts`). Plan limits per agent: free 6 skills / 2 tools, pro 12 / 5, business 25 / 10, superuser ∞ — enforced **server-side** in `createAgent` + `updateAgent` (agents/actions.ts). Searchable combobox pickers (cmdk Command + Popover) for skills & tools in the agent edit sheet. New browseable catalog page `/skills` with search + plan-limit display (sidebar entry "Skills", 4 locales).
- **AI assist in agent editor ✅** — `refineAgentFields` server action: short prompt → Gemini rewrites description/objective/instructions/output-format for review before save. Edit sheet widened to `max-w-2xl`, two-column layout.
- **Template-to-existing-org hardened ✅** — `hireTeam` with `orgSlug` now: upserts `departments` rows from the tailored chart (pins preserved) and, on re-apply, **archives the previous team + deletes its scheduled runs** instead of duplicating agents.
- **Org-switcher routing fix ✅** — sidebar now uses `@/i18n/navigation` (`usePathname`/`useRouter`): `next/navigation` returns locale-prefixed paths (`/en/org/runkilo`) which broke org detection, nav highlighting, and made every org nav click route to the first-created org. One-line import fix with wide blast radius.
- **Composio pagination fix ✅** — `resolveConnectedAccountId` filters `session.toolkits({ toolkits: [slug] })`; the unfiltered call is paginated and could not see Telegram (Gmail/Slack happened to be on page 1). Telegram connect now syncs.
- **Dashboard brand alignment ✅** — shadcn light theme tokens now use the landing palette: background `#FAF9F6`, ink `#14161A`, hairline `#E8E4DD`, primary green `#17604A` (Connect buttons, focus rings, sidebar active follow automatically), Fraunces for `h1`. Generic green/emerald status badges migrated to `bg-primary/10 text-primary` (agent cards, run list, org pages, onboarding chart, integrations).
- **Agent card menu UX ✅** — 3-dots menu moved into a solid green boxed button (matches Chat), same menu contents.
- **Live integrations** — Gmail, Slack (OAuth), Telegram (bot token via BotFather) connected and synced.

### Deviations from original plan

- LLM is **Gemini `gemini-3.6-flash`** everywhere (Vercel AI SDK, not OpenAI Agents SDK) — 2.5 is unavailable to new accounts.
- Identity is **Clerk userId → `users` row** (not `userEmail` columns); Composio sessions key off `users.id`.
- `COMPOSIO_API_KEY` + `ENCRYPTION_KEY` required in `.env.local`; superuser list in `src/lib/user-service.ts` (`SUPERUSER_EMAILS`).

### Remaining (next sessions)

0. **Browser automation method (added 2026-09-20)** — Playwright-driven browsers get blocked by Google sign-in; instead attach Playwright to the user's real Brave over CDP (`--remote-debugging-port=9222`, see AGENTS.md Status for the exact recipe). Reusable for any smoke testing or browser use; scripts in `scripts/smoke/`.
1. **Finish Vercel launch (nearly done)** — ① Inngest sync ✅ (3 functions, sweep healthy); ② signing-key rotation ✅; ③ Cloudflare DNS batch ✅ (www.runkilo.com live, apex 308→www); ④ Clerk production ✅ (Google OAuth custom credentials, 5/5 DNS records via Domain Connect, `pk_live_`/`sk_live_` in Vercel, redeployed green 2026-09-18 evening); ⑤ Resend ✅ (2026-09-20 — domain verified via Resend's Cloudflare auto-configure, `RESEND_API_KEY` + `EMAIL_FROM` in Vercel Production, redeployed green); ⑥ Smoke test ✅ (2026-09-20 — full §8 checklist passed on prod via CDP-attached Playwright: landing ×4 locales, sign-in, onboarding interview → hire (Launch Test org), chat approval gate → Composio Telegram execution, Resend approval email delivered from no-reply@runkilo.com, 5 Active integrations, Inngest-scheduled runs completing daily, org switcher, /skills, ops dashboard, /admin/analytics; minor: model duplicated one approval request → 2 emails/2 DMs, revisit if recurrent); ⑦ post-launch: ~~quiet Inngest signing-key rotation~~ ✅ **DONE 2026-09-21** (second rotation, quiet — CDP-attached browser, key via clipboard→temp file→Vercel API, probe verified, post-rotation sweep Completed; see deployment.md part 7; remaining: delete `INNGEST_SIGNING_KEY_FALLBACK` vars after a few healthy days), ~~Google Search Console + Bing registration~~ ✅ **BOTH DONE 2026-09-20** (GSC: domain property verified via CDP-attached browser + Cloudflare Domain Connect, sitemap submitted, service account `gsc-readonly` with JSON key + Restricted user, Search Console API enabled, `GSC_*` env vars live, card renders; Bing: site imported from GSC, API key verified, `BING_*` env vars live, card renders; see docs/deployment.md part 4 for the automation gotchas), optional `INNGEST_SIGNING_KEY_FALLBACK` cleanup in Vercel, re-add Preview env vars (`DATABASE_URL`, `RESEND_API_KEY`, `EMAIL_FROM`) via dashboard (CLI can't target Preview — no non-main branch, and piped values hit stdin parsing bugs). ~~Lighthouse perf follow-up~~ → largely done 2026-09-19 (SSG landing, fonts 4→2, TBT 1070→~100ms; remaining: unused-JS 321KiB mostly Clerk bundles).
2. ~~**Brand decision (flagged 2026-09-19)**~~ ✅ DONE 2026-09-20 — user decided: brand is **RunKilo**, "AI Company Runner" kept as subtitle. Mechanical ACR→RunKilo shipped (messages/*.json with FR elision fix, landing-jsonld.tsx, llms-content.ts, opengraph-image.tsx, layout metadata template, sidebar/landing logos); features headline now "Everything an enterprise and a one-person company needs" (new `titleCompound2` key). Verified live.
3. **Telegram group onboarding** — finish adding `@kugelpuls_bot` to Euro Jackpot lottery EU (`-1002206860015`); re-verified 2026-09-17 still `chat not found`; then extend Clara's Telegram toolset beyond `important:true` (only SEND_MESSAGE + GET_CHAT_MEMBER today — add GET_CHAT_HISTORY, SEND_PHOTO/POLL) and set a posting persona (answer questions genuinely, no broadcast ads; German market: mind §31a GlüStV advertising limits).
4. **Stripe billing** — **DEFERRED 2026-09-21 by user decision**: build when approaching the first customers. Agreed decisions recorded in `docs/billing.md` (Pro-only checkout $29/mo, 20 agent + 1,000 usage credits, test mode is free so the build costs nothing, going live later is a key swap).
5. **Browserbase live verification** — code built and env-gated; first real run needs `BROWSERBASE_API_KEY` set (placeholder in `.env.local`).
6. **Analytics follow-ups (optional)** — analytics retention/cleanup job for `pageviews`; per-tenant analytics later (today's build is instance-level, superuser-only); GA4 needs `NEXT_PUBLIC_GA_MEASUREMENT_ID` set to activate.
7. ~~**Vercel Pro upgrade**~~ — switch when revenue starts (Hobby is non-commercial; plan switch, not migration).

### GA4 decision (2026-09-20)

User accepted recommendation to **skip GA4** for now — first-party `/admin/analytics` (+ GSC/Bing cards) covers launch needs; GA4 would add cookie/consent surface (GDPR-relevant for the German market) with no launch-blocking benefit. To activate later if wanted: set `NEXT_PUBLIC_GA_MEASUREMENT_ID` in Vercel + redeploy (`GaScript` component is already env-gated and wired).

### Stripe billing build — DONE (2026-09-22)

Executed per the checklist below; every item complete and verified end-to-end on
prod in test mode. Full record: docs/billing.md "Built (2026-09-22)" +
deployment.md part 8. Go-live checklist (live keys + live products/prices +
live webhook endpoint + `src/lib/billing.ts` price-ID swap) lives in billing.md.

<details><summary>Original 2026-09-22 plan (executed)</summary>

- Preconditions: pricing rework done and live (Pro €79 / Scale €249 / Concierge packages with from-anchors, EUR); Stripe sandbox account exists (`agencylink711+stripe-runkilo@gmail.com`); docs/billing.md has the full plan + agreed decisions.
- **User first step**: add `STRIPE_SECRET_KEY=sk_test_...` to `.env.local` (they copy it from the sandbox dashboard themselves; done when they say so).
- Then (all via API, no dashboard clicking): ① `npm i stripe` + `src/lib/billing.ts` constants (Pro €79/mo → 25 agent + 2,500 usage; Scale €249/mo → 75 agent + 10,000 usage; server-side only, create Products + recurring Prices via API with the sk_test key); ② schema: `users.stripeCustomerId` + drizzle-kit push (AGENTS.md gotcha: restart dev / rm .next after push); add `scale` plan key to skills-catalog limits (suggest 18 skills / 8 tools); ③ checkout: `startCheckout(plan)` server action → Stripe Checkout Session (subscription) → success `/settings?checkout=success`; plan card UI on `/settings`; ④ webhook `/api/webhooks/stripe`: signature verify, dedupe by event ID, `checkout.session.completed` + `customer.subscription.updated/deleted`; create the webhook endpoint via API (`POST /v1/webhook_endpoints` → `https://www.runkilo.com/api/webhooks/stripe`), `whsec_` into .env.local + Vercel; ⑤ set `STRIPE_SECRET_KEY` in Vercel (Production + Preview, delete+re-add semantics, Vercel Secrets write-only); ⑥ end-to-end test checkout on prod (test card 4242 4242 4242 4242) via CDP-attached browser → verify `users.plan` flips + credits grant + ledger row; ⑦ docs + commit + push.
- Backlog if time remains: delete orphaned first GSC SA key (id 27a39f31…) via CDP browser; Browserbase activation (needs user's `BROWSERBASE_API_KEY`); Cloudflare Email Routing for hello@runkilo.com before go-live.
- CDP-attach browser method available (see AGENTS.md Status).

</details>

- Deviation from plan: the prod user account is superuser (checkout bypassed by
  design), so the hosted checkout was driven by an API-created session carrying
  the same `metadata[userId,planKey]` the server action sets — webhook→DB grant
  fully verified; upgrade and cancel handlers verified via API subscription
  update/delete. Go-live remains: key swap + live products/prices + live webhook
  endpoint (docs/billing.md checklist).

### Session close (2026-09-22, late evening): go-live DONE + company ops + per-org dashboard

- **Stripe: built, E2E-verified in test mode AND live** (see the "DONE (2026-09-22)" section above + AGENTS.md Status). The go-live checklist is complete — no pending Stripe build work remains; first real payment = first live webhook validation.
- **Company operations started** (`company/` Company OS): governance Board → AI CEO → departments; 13 agents on /runkilo; masterplan Zero→Hero + niches reference + lead-generation plan; 3 niches confirmed (agencies / e-com / consultants); `sales/leads.csv` canonical lead DB seeded with 10 DE candidates; hello@runkilo.com live via Cloudflare Email Routing.
- **Per-org dashboard shipped** (user-reported glitches): active-org cookie `acr_org`; org-scoped integrations (`tool_connections.orgId` + per-org Composio profiles, legacy rows shared with banner); profile page; per-org analytics + organisation settings. Details in AGENTS.md Status item 3.

### Next session (2026-09-23): first sales motion

1. SDR research pass on the 10 leads in `company/sales/leads.csv`: site visits → personalized hooks → contact email from Impressum → 10 first-touch drafts (DE) → founder approval → send (LinkedIn-first for agencies/consultants; email for e-com where Impressum exists). Log all in leads.csv.
2. Harvest e-com leads: Shopify listicles (onecommerce.de 100-shops, tante-e 50-shops) + **Meta Ad Library** (brands actively spending = warm signal). Target: 100+ rows in leads.csv.
3. Demo assets: 3-min Loom DE/EN + one-pager PDF (needed as Day-7 value-drop touch).
4. Alexander's first weekly board report Monday 08:00 (runs Mon) — verify it fires in Runs.
5. Founder decisions queued: LinkedIn personal vs company posting; Sales Navigator defer (recommended); send-channel confirmation.
6. Backlog when time remains: GSC SA key cleanup, INNGEST_SIGNING_KEY_FALLBACK removal, Browserbase activation.

### Session close (2026-09-24): per-org backend FIXED + credibility-gate tooling

*(2026-09-23 session: logo live, credibility gate adopted as masterplan v1.1, investor PDFs, Instagram started — see AGENTS.md. The "first sales motion" list above is SUPERSEDED by the credibility gate: sourcing only, no sends.)*

- **Backend organisation mapping FIXED, deployed, verified live (b759a8a)** — the user-reported major bugs (sidebar org jump; integrations not working per org) had three root causes: ① stale router-cached layout prop vs. cookie for the switcher → **integrations moved under `/org/[slug]/integrations`** (URL-driven org, explicit validated `orgId` in actions, old URL redirects); ② prod index `tool_connections_user_tool_active_uq` had silently lost its `orgId IS NULL` predicate (drizzle-kit never applied it) → per-org connects threw 23505 → index recreated manually; ③ `executeTool`/`listAgentRawTools` cross-org leak → both org-exact now. Verified end-to-end via `scripts/verify-org-mapping.ts` (real `TELEGRAM_GET_ME` for both orgs) + `scripts/smoke/s9-org-jump-fix.mjs` on prod.
- **Legacy shared connections RETIRED by user** — 0 active tool connections; per-org OAuth connects are next (user-interactive), then re-verify the org-scoped chain.
- **Branch workflow adopted** — feature branches + Vercel Preview → merge to main = prod; hotfixes direct.
- **Opencode global skills installed** for Phases 0–2 + governance (find-skills, react-best-practices, web-design-guidelines, content-writer, saas-metrics, apify-ultimate-scraper, producthunt, cold-email, x-twitter-growth, saas-metrics-coach, seo-content, seo-content-brief, product-hunt-launch, social-media-content, linkedin, lead-generation) — details in AGENTS.md.
- **"Running the org" skills research PARKED (user: later)** — Alexander/Vera/Nora have empty skills arrays; proposed set (board reporting, DSGVO/UWG compliance, churn/VoC, MRR/invoicing) recorded in AGENTS.md.
- **Browserbase clarified** — never registered; agents' `web_research` is OFF; activation = register → key in `.env.local` + Vercel → redeploy. Apify = optional founder-side lead sourcing, free $5/mo credit ≈ 1k Maps results, avoid LinkedIn actors (ToS).

### Session close (2026-09-26): Apify account activated + Phase 0 credibility kit written

1. **Apify LIVE (founder-side lead sourcing, not a product feature)** — found the user already had an account from 2025 (`agencylink711` / profile "Link711", FREE plan, $0.00 of $5.00 used). Installed `apify-cli` v1.10.0 globally, authenticated with `apify login -m console` → **token in the OS keyring** (not in the repo, not in `.env.local`, works across all the user's projects). Old ImmobilienScout24 leftovers purged: 3 key-value stores from 2025-03-25 (`PREVIOUSLY_STORED_ADS`, 50/41/33 KB of scraped German property ads) deleted with explicit user confirmation. **Account now holds 0 datasets / 0 KV stores — RunKilo-only.** Free-tier budget discipline recorded in AGENTS.md ($5/mo ≈ 625 compute units, 7-day retention, 5 concurrent runs): always `--json 2>/dev/null`, prefer free Actors, cap `maxItems`, delete datasets after harvesting into `company/sales/leads.csv`, never leave a run polling. CLI v1.10 gotchas: `ls`/`rm` not `list`/`delete`, delete needs `-y` not `--confirm`, `apify runs` is Actor-scoped, no `apify whoami` (use `apify info`).
2. **Phase 0 credibility kit BUILT (user creates the accounts)** — decision: the user creates all social accounts themselves because **automated account creation risks a permanent platform ban** on handles we want to keep (LinkedIn/X/GitHub anti-automation). Assistant prepares every asset instead. Two files written:
   - `company/marketing/social-setup-kit.md` (new, 408 lines) — paste-ready field-by-field copy for the LinkedIn company page + founder profile, X, GitHub org, Product Hunt (staged as *upcoming*), YouTube; a 7-step order of operations; non-negotiables; open `[FILL]`/`[TODO]` items listed with exactly what is needed to close them.
   - `company/marketing/content-calendar.md` (rewritten, 318 lines) — 9 fully-written posts weeks 1–3, DE + EN, real copy that can be posted as-is, plus the week 4+ repeating formats and an explicit "do not post" list.
3. **Two blockers found while writing the kit:**
   - **NO IMPRESSUM EXISTS.** The masterplan claims "Impressum/legal done" as a competitive advantage, but no Impressum page exists in the repo or on runkilo.com. § 5 DDG requires one for a German commercial site, and LinkedIn company-page review checks it. Flagged as **step 1 of 7** — everything on LinkedIn hangs off it.
   - **The 3-min demo video blocks four surfaces at once** — LinkedIn Featured section, YouTube, PH gallery, and the `next_touch` value drop in `leads.csv`. Highest-leverage unbuilt asset in the company.
4. **Open founder decision — recommendation made:** the "LinkedIn personal vs company" question (open since 2026-09-23) is answered in the kit as **both, with different jobs** — company page = the credibility surface the gate requires, personal profile = what makes outreach convert (people connect with people, especially in German B2B). User can overrule.
5. **Browser protocol agreed:** Brave only (never Chrome) for all remote work, Link711 profile. CDP takeover still requires a quit/relaunch with `--remote-debugging-port=9222`, so ask first. This session's Apify OAuth completed without any browser takeover.

### Next session (2026-09-27+): Phase 0 credibility gate — user executes

1. **User creates the accounts in the order given in `social-setup-kit.md` §7**: Impressum → claim `@runkiloai` on X → LinkedIn company page → GitHub org (+2 real repos) → LinkedIn personal profile → PH upcoming page → YouTube. Paste-ready copy for each is in the kit.
2. **Close the open items** — the kit lists exactly what is needed: founder full name, city, one-line pre-RunKilo background, business address + VAT status (Kleinunternehmer or registered), preferred contact route. With those, build the Impressum page, finalize both About sections, and write the demo-video script.
3. **Start the posting calendar the day the LinkedIn page goes public** — the credibility gate needs 2–3 weeks of activity, so the clock starts on publication, not on product-readiness. Week 1–3 drafts are already written.
4. **Unchanged from before, still open:** per-org OAuth for Kugelpuls (Telegram/Slack/Gmail/Drive/Sheets); Alexander's Monday 08:00 board report as a Drive Doc; demo assets (3-min Loom DE/EN + one-pager); parked "running the org" skills; backlog (lint `Date.now` in `org/[slug]/analytics/page.tsx`, GSC SA key cleanup, `INNGEST_SIGNING_KEY_FALLBACK` removal).

*Uncommitted: `AGENTS.md` (Apify conventions + this session's status), `company/README.md`, `company/marketing/content-calendar.md`, new `company/marketing/social-setup-kit.md`. User deferred the commit.*

### Session close (2026-11-20): superuser restored, DB moved to Prisma Postgres Free

1. **Incident**: the superuser "became a new user" (Free / 200 credits / 0 orgs / no superuser). Root cause: Neon Free project `ai-company` exhausted its 100 CU-hr monthly allowance (110.31 used), so every DB query returned HTTP 402 and `getOrCreateDashboardUser` silently returned `FALLBACK_USER`. Data was intact, not deleted. The burn came from the Inngest sweep cron `*/5 * * * *` keeping Neon compute warm 24/7.
2. **Durable fixes shipped**: sweep cron is now `*/15 * * * *`; the dashboard shows an amber "Database temporarily unavailable" banner on DB failure; user identity reconciliation is case-insensitive and reuses a row by email when the Clerk ID changes. Commits `6ad3762` + `76f382e`.
3. **DB migration (all-free constraint respected)**: Prisma Postgres Free (Frankfurt), claimed with `agencylink711@gmail.com`; 2 GB / 200k queries per month, no compute-hour cliff, no pauses. Drizzle driver swapped `neon-http` → `postgres.js` (`DATABASE_URL` pooled, `DIRECT_URL` direct for DDL). Vercel Production `DATABASE_URL` updated through the dashboard (write-only secret) and redeployed after Vercel identity verification. Clerk, Resend, Stripe, GSC/Bing, Cloudflare DNS, Inngest, SEO assets all unchanged. Commit `9789c91`.
4. **Pilot data rebuilt** from `AGENTS.md` + `SEED_TEMPLATES` (`scripts/rebuild-pilot-data.ts`): superuser row, `/runkilo` (10 template agents + Alexander CEO / Vera Compliance / Nora CS = 13), `/kugelpuls` (11 agents). Live prod verified: Superuser badge, ∞ agents/credits, both orgs, no outage banner. Lost: old runs/approvals, tool connections (already retired), analytics/ledger history; no customers existed. Old Neon data readable again Dec 1 2026 — `pg_dump` it then only if needed.
5. **Graph + memory**: `graphify update .` run after the code change (1543 nodes / 3373 edges / 161 communities). Status and conventions recorded in `AGENTS.md`.

### Next session: make the RunKilo employees actually work

- The agents exist as `agent_configs` rows with schedules, but a config is not a working employee: each needs a scheduled `agent_runs` row, tools/connections, approvals handling, and a real output destination.
- Verify Inngest Cloud Sync picked up the new 15-min sweep cron; confirm `scheduled-run-sweep` creates `agent_runs` for Alexander/Vera/Nora and that runs complete.
- Re-do per-org Composio OAuth (RunKilo: Gmail + Google Drive at minimum for Alexander's Monday board report as a Doc), then wire `googledrive` into Alexander's tools.
- Decide the work contract per agent: what triggers a run, what it reads, what it writes, who approves, where the output lands. No outbound email while the credibility gate is open — drafts only.
- See the dedicated answer in the session transcript for the concrete activation sequence.

### Session close (2026-11-20, later): goals hierarchy + Employee UI built

- **Decision**: an organisation without written goals is meaningless. Built a three-level goal hierarchy (Company → Department → Employee) before starting scheduled runs or tool connections.
- **Schema/seed**: `longTermGoal` + `standingObjectives` added to `orgs`, `departments`, `agentConfigs`; new `shortTermGoals` table (text + nullable due date + done state, scoped by company/department/employee). `scripts/seed-goals.ts` parsed `company/org-design/goals-draft.md` and seeded 71 goals across 1 company, 9 departments and 13 employees. Due dates from the draft are preserved; "on trigger" goals have a null date.
- **UI**: clicking an employee card or a department header opens a wide editable panel (65% desktop, full-screen sheet on mobile, with a Wide/Full screen toggle). Every field is click-to-edit: goals, role, skills, tools, schedule, objective, instructions, output format, status. Run/Chat stay on the card. New top-level **Company** page in the org navigation for company-level goals. Light/dark theme toggle added to dashboard and landing headers, class-based via next-themes with dark landing CSS overrides.
- **Terminology**: every user-facing "Agent" became "Employee" across all four locales, hardcoded UI labels, template descriptions and notification comments. Internal identifiers and URL paths stay `/agents` by deliberate choice.
- **Design record**: `docs/superpowers/specs/2026-11-20-employee-goals-and-ui-design.md` plus the goals draft. OCR review: 29 files, 0 findings. Commit `cf735b4`. Typecheck, lint (changed files), and `npm run build` all pass. Live prod verified: Company page renders goals, Employees page shows Goals links and Employee wording with no "agent" text, Alexander's panel opens with all goal and field sections, theme toggle flips `light` → `dark` on `<html>`.
- **Audio listening aids** (local, uncommitted): `company/org-design/goals-draft.mp3` (~15 min) and `company/masterplan/masterplan-en.mp3` (~29 min, masterplan v1.1 English source, predates this migration).

### Next session: employee activation, resuming

1. Seed the first scheduled `agent_runs` rows for the 13 scheduled employees (`ensureNextRun` equivalent) so the 15-min Inngest sweep has work to queue.
2. Verify Inngest Cloud Sync picked up `*/15 * * * *`; watch `/en/runs` for completed/failed/awaiting_approval.
3. Re-connect RunKilo Gmail + Google Drive per-org, then add `googledrive` to Alexander's tools for the Monday 08:00 board report as a Doc.
4. Keep all output draft-only while the Phase 0 credibility gate is open.

### Continuation prompt — 2026-11-23

> Resume RunKilo from the 2026-11-22 close. Read AGENTS.md status + this plan's first sections first. State: DB is Prisma Postgres Free; superuser restored; `/runkilo` (13 employees) and `/kugelpuls` (11, untouched) exist; 71 goals seeded; Employee terminology everywhere user-facing; `/dashboard` is the operations home and follows the active org; goals can be activated into runs; RunKilo employees have connected Google tools; Inngest synced to `*/15 * * * *`; runs complete; approval flow fixed and verified; two old approvals are approved and no new ones pending. Do NOT re-run migrations, re-seed goals, or touch Kugelpuls unless asked. No paid resources. Next actions in order: (1) watch `/en/runs` for failures, stuck `running` and invented facts — model is `gemini-3.1-flash-lite`, read-only tool detection fixed; (2) confirm Alexander's Monday 08:00 board report produces a Google Doc now that `googledrive` is assigned; (3) Kugelpuls per-org OAuth connects — browser step is the user's; (4) close Impressum — need legal name, business address, VAT status from the user, then build `/impressum`; (5) 3-minute demo video DE+EN plus one-pager; (6) after Impressum, execute `social-setup-kit.md` §7 in order — user creates accounts personally, 2–3 week clock starts when LinkedIn page goes public; (7) parked backlog: running-the-org skills, GSC key cleanup, `INNGEST_SIGNING_KEY_FALLBACK` removal. Brave CDP is open on port 9222. Close each session by updating AGENTS.md, plan.md, graphify and memory.

### Session (2026-11-22, approvals): approval flow audited and fixed

- User approved both pending Google Sheets requests. DB confirmed `approved:2`, no pending.
- Audit found the approvals had been decided **after** their run already completed — the approval had no effect. Root cause: `requiresApproval` used `\bSEARCH\b` on `GOOGLESHEETS_SEARCH_SPREADSHEETS`; underscores are word characters, so the read-only token never matched and a read-only search was wrongly gated. Fixed by splitting the slug on non-letters and checking whole tokens (`8f4d783`).
- Also hardened `executeRun`: after generation it checks for pending approval rows tied to the run and sets status `awaiting_approval` (keeping partial output) instead of `completed`, so a later decision can resume it via `resumeRun` (`0c53e5c`).
- Verified live after deploy: activated Runway Analyst goal "Build the monthly report template", queued a goal run, sweep executed it. Output is a real template, goal flipped done, and **no new approval was created** — read-only tools now execute without gating.

### Session (2026-11-22, design pass): dashboard is the landing screen

- Ran `ui-ux-pro-max` with design-system generation for a dense SaaS operations console; persisted to `design-system/runkilo-console/MASTER.md` + `pages/dashboard.md`. Chosen direction: enterprise navy/slate text, restrained green brand accent, dense spacing, clear focus rings, no purple gradients, tabular numerals.
- `/dashboard` is now the operations home after sign-in: org-aware heading, 4 KPI cards, prominent approvals panel, recent runs, quick-action cards. The old company list moved to `/companies`; sidebar now has Dashboard + Companies, and the route is protected. The org dashboard remains at `/org/{slug}/dashboard`.
- Ran `web-design-guidelines` review on the new screens and fixed: decorative icons `aria-hidden`, focus-visible rings on custom Link cards, `transition-all` → explicit properties, `Intl.RelativeTimeFormat` instead of handmade relative strings, tabular numerals on KPI values, `text-balance` on headings. Typecheck and full build pass.
- Browser verification DONE via Brave CDP. Found and fixed two live bugs: (1) dashboard showed Kugelpuls because `getDashboardData` picked the newest org — now follows the active org cookie/sidebar switcher (`2512826`); (2) "Runs tracked" showed 10 because it counted the truncated recent list — now a real `totalRuns` count (`8a74e5f`, live value 21). Dark-mode contrast was poor in the new dashboard; added explicit dark variants (`3c00e67`). Verified light and dark screenshots; theme restored to light. Commits `8e9506d` + three fixes.

### Session (2026-11-22, dashboard UX): found the missing link

- User could not find the approvals inbox: the sidebar had no Dashboard link, and the pending approvals were on the org dashboard, not on `/org/runkilo`. Added a **Dashboard** nav item under Organisation pointing to `/org/{slug}/dashboard` (`a78045a`).
- Replaced developer tool IDs in approval summaries with plain language. `src/lib/approval-labels.ts` turns `GOOGLESHEETS_SEARCH_SPREADSHEETS` into "search spreadsheets in Google Sheets"; new approvals read "Runway Analyst wants to search spreadsheets in Google Sheets". Migrated the two existing pending rows.
- Redesigned the Pending approvals card: amber gradient panel, icon, count badge, individual white cards with "Action needed" badges and clearer typography, while keeping Approve/Reject.
- Browser verification not possible (CDP closed); typecheck, lint, full build pass.

### Session (2026-11-22, goal queue): one active goal → one run

- Added `active` to `shortTermGoals` with a partial unique index `short_term_goals_one_active_per_employee_uq` (`active = true AND "employeeId" IS NOT NULL`), and `goalId` to `agentRuns`. Schema pushed and index verified.
- `activateShortTermGoal` / `deactivateShortTermGoal` in goals actions: deactivates other goals first (index safe), sets one active, and queues a run with `goalId` and `scheduleFor = now()` when none is live. `updateShortTermGoal` clears active when marking done.
- `executeRun` now reads `run.goalId`, puts the goal text (and due date) in the prompt, and marks the goal `done=true, active=false` on completion.
- UI: each employee short-term goal row has an ACTIVE badge and a Start work / Stop button (only for employees, not company/department goals).
- Verified end-to-end via DB simulation: activated Chief of Staff goal "Define the briefing format", queued a goal run, next 15-min sweep executed it. Output defined the briefing format; goal flipped to `done=true, active=false`. Commit `fcc5e45`.

### Session (2026-11-22, RunKilo only): employee tools assigned

- `scripts/assign-runkilo-tools.ts` assigned the connected tools to `/runkilo` employees by role. Alexander: Drive + Gmail + Calendar + Sheets. Chief of Staff: Gmail + Calendar + Drive. Vera/Nora/Growth/Deal Desk: Drive + Gmail. Docs & Release Notes: Drive. SDR kept Gmail + Sheets, Support kept Gmail, Runway kept Sheets, dev/QA kept GitHub. Existing tools preserved; Kugelpuls was explicitly NOT touched (its 11 employees unchanged).
- Verified with a live Chief of Staff run: briefing used real `internal_stats` numbers (13 employees, 71 open goals, 2 pending approvals) and the agent requested Google Sheets access through the approval gate. That proves both tool wiring and the approval flow. Two approvals are now pending in the dashboard inbox for the owner to decide.
- Run health after: 9 scheduled, 8 completed, 1 old failed, 0 stuck.

### Session (2026-11-22, solo): internal data for employees

- **Run health check**: 9 scheduled, 6 completed, 1 old failed. No stuck `running` rows. New outputs say "No data available" instead of inventing facts, except Product Manager Copilot still invented a backlog.
- **Built `internal_stats`** (`src/lib/internal-stats.ts`, commit `3ef9009`): server-managed read-only tool with sections `overview`, `runs`, `approvals`, `credits`, `orgs`, `goals`. Every query is scoped to the employee's own `userId`/`orgId`. Wired into both scheduled runs and chat in `agent-tools.ts`. System prompt now requires calling it before any numeric report.
- **Verified end-to-end**: made Product Manager Copilot's run due, waited for the 15-min sweep, and its new briefing ranked real short-term goals read from the DB (Impressum, leads, migration stability) instead of invented features. Next run chained automatically.
- Cleared the parked lint error in `org/[slug]/analytics/page.tsx` (`Date.now` purity) by using a mutable `Date`.
- All checks pass: typecheck, lint on changed files, full build. CDP was closed this session; run verification used direct DB reads plus the Inngest cron.

### Session (2026-11-21, runs live): first real run completed

- First scheduled run was queued at 09:00Z but got stuck `running` — Gemini 3.6 flash stalled for 5m33s and Vercel ended the function mid-generation; Inngest retried the step and saw `queued: 0`. Fixed in `262b427`: every LLM call has a 120s timeout, and the sweep marks `running` rows older than 15 min as failed and chains the next run. Verified: stuck row became `failed`, next daily run was queued.
- Model benchmarks on the free API key: `gemini-3.6-flash` 21s for "OK" (and 114s on retry); `gemini-3.8-flash` failed after 319s with high demand; `gemini-3.1-flash-lite` answered in 3.6s. Switched `GEMINI_MODEL` to `gemini-3.1-flash-lite` (`1213765`).
- User connected **Gmail, Google Calendar, Google Sheets and Google Drive** in `/runkilo` (verified in DB). Added `googledrive` to Alexander's tools via the new wide panel (picker works, save persisted).
- End-to-end proof: made Chief of Staff's run due, reran the sweep, and the run completed with real markdown output; a fresh next run was chained automatically (`scheduled:9 failed:1 completed:1`).
- The first output invented facts ("Ticket #402", invented progress) because no real data tool feeds the briefing. Added a hard rule to the system prompt: never invent facts/numbers/ticket IDs; write "No data available" when no source exists (`7f7bd44`).

### Session (2026-11-21, CDP): Inngest synced

- With Brave attached over CDP, logged into Inngest Cloud and found the Production app still advertising `*/5 * * * *`.
- Used Apps → Sync new app → Sync manually with `https://www.runkilo.com/api/inngest`. Sync succeeded at 21/11/2026 09:44 local (08:44 UTC); Functions now show `scheduled-run-sweep` with `*/15 * * * *`. First sweep under the new cron completed.
- First scheduled run (Chief of Staff) is due 2026-11-21T09:00Z (10:00 local). DB still shows 9 `scheduled` runs — correct, it is not due yet. A background check is queued for ~09:06Z to confirm it executes and chains the next run.

### Session (2026-11-21, later): single employee editor

User feedback from screenshots: menu still said "subagent", card hover gave no click affordance, and "Edit employee" opened the OLD narrow sheet while clicking the name opened the NEW wide panel — two editors. Fixed in commit `cb09b1c`:
- Deleted `src/components/agents/agent-edit-sheet.tsx`. The wide `GoalPanel` is now the only editor; both card-header click and the menu's Edit employee open it.
- Ported all useful old functionality into the wide panel: AI assist, name, description, role, status, skill combobox with catalog groups + custom skill entry, tool combobox from connected integrations with disconnected-chips warning, schedule (type/day/time/frequency), objective, instructions, output format. Goals (long-term, standing objectives, short-term with due date/done) stay at the top.
- Added `cursor-pointer` and hover highlight to the card header button.
- "Add subagent" renamed to "Add sub-employee" in all four locales.
- `updateAgent` now accepts `name`, `description`, `role` and `status`.
- Typecheck, lint (changed files), and full build pass. **Live browser verification DONE via Brave CDP**: card click opens the single unified panel; menu "Edit employee" opens the same panel (no old sheet, no `company-alexander-ceo` header); sections present (goals, standing objectives, short-term goals, AI assist, identity, tools & skills, objective/instructions/output); Full screen button flips to Wide view; card cursor is `pointer`; "Add sub-employee" present and "subagent" absent in the menu.

### Session (2026-11-21, early): first runs seeded

- Verified the goals/wide-panel/full-screen UI from `cf735b4` is present in code and deployed; no rebuild was needed.
- `scripts/seed-scheduled-runs.ts` mirrors `ensureNextRun()` with its own Drizzle client and created the first `agent_runs` row for all 9 active employees that actually have a schedule. 4 employees (Full-Stack Developer, QA Engineer, SDR, Support Lead) are "as needed" with no schedule, so nothing was queued for them. The "13 scheduled" phrasing in the earlier prompt was wrong — 13 is the employee count, 9 is the scheduled count.
- First due run: Chief of Staff, daily 08:00 UTC → 2026-11-21T09:00Z. Others follow 2026-11-22/23/25/27. All 9 rows are `scheduled`.
- `/api/inngest` responds 401 to unsigned requests (endpoint live); deployed code has the 15-minute sweep cron. **Inngest Cloud Sync itself not verified** — needs the dashboard, which needs a browser session at the user's PC.
- Blocked on browser/user: Inngest dashboard check, per-org Gmail + Drive OAuth, adding `googledrive` to Alexander's tools.

### Session (2026-11-24): direct-to-checkout acquisition

- Founder rejected calls and cold outreach. Adopted the Alister Shirazi model: clear card checkout, automated work, no refunds, capture contact details at payment, assist paying clients afterwards.
- Built in an isolated worktree on branch `direct-checkout-client-acquisition`; PR #1 open at `https://github.com/agencylink711/ai-company/pull/1`. Twelve commits, final whole-branch review clean after one fix wave.
- Design + plan: `docs/superpowers/specs/2026-11-24-direct-checkout-client-acquisition-design.md`, `docs/superpowers/plans/2026-11-24-direct-checkout-client-acquisition.md`.
- Product: Start €49 / Pro €99 / Scale €249 from one server-side `src/lib/pricing.ts`; POST-only Stripe checkout from the landing page; one-time €19 employee / €9 usage top-ups; €49 paid assistance booking with owner email; verified Clerk email + required phone/consent + optional company; 10 usage credits per run with pause at zero, visible top-up banner; four-locale `Accept-Language` detection.
- CTA wording de-AI'd in all four locales; `tests/landing-copy.test.ts` guards it. Metadata and FAQ still mention AI deliberately for honesty and search.
- Verification: 25/25 tests pass, filtered `tsc` clean, lint only 5 pre-existing `company/get_clients` errors. Graphify updated in both checkouts.
- Launch blockers: set `STRIPE_PRICE_ID_START` / `_PRO` in Vercel, `drizzle-kit push` with `DIRECT_URL` plus `pg_indexes` check, live Stripe replay test, `npm run build`, Brave E2E walkthrough, owner legal facts for Impressum / Widerrufsbelehrung / Datenschutz, and the 3-min demo video.

> Resume RunKilo from the 2026-11-24 close. Read AGENTS.md status + this plan's last three sections first. State: direct-to-checkout code is in PR #1 (`direct-checkout-client-acquisition`), 25/25 tests pass locally, final review clean; graphs updated in both checkouts. Nothing is deployed or merged yet. Next actions in order: (1) set `STRIPE_PRICE_ID_START` and `STRIPE_PRICE_ID_PRO` in Vercel and the local env; (2) run `drizzle-kit push` with `DIRECT_URL` and verify the new indexes with `SELECT indexdef FROM pg_indexes WHERE tablename = '...'`; (3) run `npm run build` and walk the full journey in Brave with a test card: pay → short interview → verified contact details → team hired → first run and 10-credit debit → zero-credit banner and top-up → assistance booking; (4) collect the owner's legal name, address, VAT status and contact route, then build Impressum / Widerrufsbelehrung / Datenschutz and the 3-min demo video; (5) merge PR #1 and redeploy; (6) only then start cheap acquisition (community posts, no calls) and keep the Phase 0 credibility gate: no outbound until Impressum, demo and 2+ weeks of active socials exist. Still open: per-org OAuth for Kugelpuls, Alexander's Monday board report as a Drive Doc, parked "running the org" skills. Confirm before any paid resource. Close each session by updating AGENTS.md, plan.md, graphify and memory.

### Session (2026-11-26): PageSpeed re-run, no field data, sales steps deferred

- Owner ran PageSpeed Insights in Brave on `https://www.runkilo.com/en`, screenshots in the main checkout's `screenshots/Screenshot 2026-11-26 at 13.2*.jpg`. The field-data panel says **No Data** for both mobile and desktop. Correction to the record: the earlier "96 mobile / 100 desktop" were **lab scores**, not CrUX field data. No field baseline exists yet.
- Lab mobile owner run 13:24: performance 95, accessibility 96, best practices 100, SEO 100; FCP 1.1 s, LCP 1.1 s, TBT 220 ms, CLS 0. Local full Lighthouse 13.6 run through Brave the same day: performance 97, accessibility 100, best practices 100, SEO 100. Lab desktop: 100 on 2026-11-25; 77 in a cold-cache local run. Run-to-run variance is normal.
- PSI API cannot be queried here (HTTP 429 quota exhausted). Local Lighthouse used `CHROME_PATH` pointed at Brave, so no Chrome and no CDP takeover.
- Audit opportunities recorded, not applied: ~277 KiB unused JavaScript (mostly Clerk scripts on the marketing landing), a 31 KiB brand mark served at 1024 px for a 60 px display, ~750 ms render-blocking CSS. These need a separate scoped change with its own verification.
- Owner decisions: DE/EN demo and poster stay draft — none of the four `[FILL]` inputs in `company/marketing/demo-video-script.md` are available. Live-mode Stripe payment and webhook replay deferred until the first real customer. Social account setup and the 2–3 week clock deferred ("we do later").
- 42/42 tests pass; live `/en`, `/en/impressum`, `/en/datenschutz`, `/en/widerruf`, `/sitemap.xml` (24 URLs) and `/llms.txt` all return 200.
- Owner then approved the three performance items. Shipped in commit `7397a51`, pushed to `origin/main`, deploy `ai-company-gmffd4ak8` Ready: `ClerkProvider` moved from the locale root layout to the dashboard layout and the sign-in/sign-up pages; Clerk `Show`/`SignInButton` removed from the marketing header and CTA; `BuildCta` is now a server component; a 128 px / 5.8 KiB brand mark replaces the 1024 px / 31 KiB one; `experimental.inlineCss` enabled.
- Verification: 42/42 tests, `npx tsc --noEmit` clean, `npm run build` green, eslint 0 errors (3 pre-existing `<img>` warnings), OCR review 0 findings. Local server checked landing with zero Clerk refs, inline style and no stylesheet links; sign-in still has Clerk; dashboard redirects as expected.
- Live four-locale check: zero Clerk refs, zero stylesheet links, one inline `<style>`, new logo asset referenced and served 200. Fresh local Lighthouse via Brave: mobile 99 (SI 1.3 s, TBT 120 ms, CLS 0), desktop 94. Unused JS fell from ~277 KiB to ~24 KiB. Signed-in dashboard flow not browser-verified.
- Founder directive unchanged: register only after 3–5 payments are pending; legal pages stay public with the founding-and-testing notice and `{{TOKEN}}` placeholders; no invented legal facts, no paid ads, no outbound.

- Owner rejected option 03 after seeing it live ("does not look good"). Reverted in commit `026ec25`, deploy `ai-company-5tpqdyahw` Ready. Removed `OpsPreview`, the cropped image asset, the hidden preview route and all `landing.opsPreview` keys. Live verification: zero section markup in en/de/fr/es; asset and preview route 404; landing, legal pages, sitemap and llms.txt all 200. Earlier performance work stays. Do not re-add the animation without a new design decision.

### Session (2026-12-18): AI employee assistants + human stays in charge

- Owner asked: hero headline "Get a full AI team without hiring a single employee" → "Get a full AI team"; wherever possible rename "employee" / "AI employee" to "AI employee assistant" (localised DE `KI-Mitarbeiter-Assistent`, FR `assistant-employé IA`, ES `asistente empleado de IA`, short UI labels "Assistant(s)"); and state clearly this is an assistant, not a tool that works all alone — a human is still needed. Owner confirmed term and scope (also app UI labels) via question.
- 102 message keys updated per locale in `messages/{en,de,fr,es}.json`; hero titles: "Get a full AI team" / "Ein komplettes KI-Team" / "Une équipe IA complète" / "Un equipo de IA completo". Human-in-charge statements added in hero subtitle, trust strip ("Assistant, not autopilot · You approve every action ..."), how-it-works step 3, FAQ a1/a2/a6/a7, final CTA, footer desc, `llms.txt` / `llms-full.txt`, and both assistant system prompts (chat + scheduled run).
- Hardcoded UI updated: dashboard, analytics, org-settings, company page, profile, settings, goal-panel headings, employees-view fallback, approval email, run-executor errors, agents/onboarding prompts, goals action errors, legal "scheduled assistant runs" (4 locales).
- `tests/landing-copy.test.ts` hero-title length threshold 20 → 10 because the requested EN title is 18 chars.
- Verification: 42/42 tests, `tsc --noEmit` clean, `npm run build` green, eslint clean, OCR 0 findings; local render and screenshots EN/DE checked; live en/de/fr/es show new hero and assistant copy; `/llms.txt`, `/llms-full.txt`, sitemap, legal pages, checkout all 200. Commit `5efaf05`, deploy `ai-company-gyvnuzfgl` Ready.
- Note: main checkout is stale (behind `origin/main`, uncommitted doc edits); authoritative code is the `direct-checkout` worktree.

> Resume RunKilo from the 2026-12-18 close. State: production live on `https://www.runkilo.com`; "AI employee assistant" wording and human-in-charge framing shipped in four locales (hero: "Get a full AI team"); 42/42 tests and build green. Earlier performance work (Clerk off landing, inline CSS, small brand mark) stays live; conversion animation was reverted at owner request. Founder directive unchanged: register only after 3–5 payments pending; legal pages stay public with founding-and-testing notice and `{{TOKEN}}` placeholders; no ads, no outbound. Next: (1) organic discovery, no ads; (2) collect four demo `[FILL]` inputs before recording DE/EN cuts + poster; (3) validate live webhook on first real payment; (4) after 3–5 payments collect legal facts, replace tokens, legal review, then register; (5) unchanged open items: Kugelpuls per-org OAuth, Alexander's Monday board report as a Drive Doc, parked "running the org" skills, GSC key cleanup, `INNGEST_SIGNING_KEY_FALLBACK` removal. Close each session by updating AGENTS.md, plan.md, graphify in both checkouts and memory.
