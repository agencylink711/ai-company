<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# ACR — AI Company Runner (project context)

Full-stack SaaS: users hire a tailored team of AI employees (org chart of agents) from templates, chat with them, and connect business tools. Master build plan lives in `plan.md`; knowledge graph in `graphify-out/`.

## Run locally

```bash
npm run dev        # http://localhost:3000 (needs .env.local)
npm run lint       # eslint
npx tsc --noEmit   # typecheck (no npm script)
npm run db:seed    # seed org_templates (tsx src/db/seed.ts)
npx drizzle-kit push --force   # push schema changes; needs DATABASE_URL exported manually:
#   export DATABASE_URL="$(grep '^DATABASE_URL=' .env.local | cut -d= -f2-)"
```

Required env in `.env.local`: `DATABASE_URL` (Neon), `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` + `CLERK_SECRET_KEY` (Clerk), `GOOGLE_GENERATIVE_AI_API_KEY` (Gemini), `COMPOSIO_API_KEY`, `ENCRYPTION_KEY` (32+ chars).

## Conventions & gotchas

- **After editing `src/db/schema.ts` or running `drizzle-kit push`, RESTART `next dev` (and `rm -rf .next` if it persists).** Turbopack HMR corrupts the drizzle module graph on schema changes → runtime `TypeError: Cannot read properties of undefined (reading 'replace')` from `escapeName` inside `SQL.buildQueryFromSourceParams` (digest `2242405448`). Queries verified via `npx tsx` against the real DB work fine — it's the dev bundle, not your code.
- Next.js App Router + Drizzle + Clerk + Vercel AI SDK. **All Gemini calls go through `src/lib/gemini.ts`** (`google(GEMINI_MODEL)` with transport-level 429/503 retry) — never import `@ai-sdk/google` directly in feature code. Model swap = one line there. Server actions pattern: `actions.ts` next to page, `"use server"` at top.
- Drizzle columns are camelCase **quoted** in raw SQL (e.g. `"isSuperuser"`); the `toolConnections` unique index is partial (`WHERE status='active'`) — use `targetWhere` in upserts.
- `src/db/index.ts` imports `server-only` — scripts outside Next (seed, drizzle-kit) must build their own client. `src/db/seed.ts` already does.
- Composio: current SDK is `@composio/core` **sessions API** (`composio.create(userId)` → `session.authorize(slug)` → connect link). Composio skill docs at `.agents/skills/composio/`. Connected account IDs are AES-256-GCM encrypted via `src/lib/crypto.ts` before storage. **Tool listing is per-toolkit** (see Status/2026-09-11 starvation note) and `session.toolkits()`/`resolveConnectedAccountId` is paginated — always filter to the toolkit you need.
- Superusers: `SUPERUSER_EMAILS` set in `src/lib/user-service.ts` (currently agencylink711@gmail.com) — unlimited credits, checks bypassed in hire/create actions.
- Dashboard agent avatars: DiceBear `personas` style (human, not robots). Landing preview uses initials avatars instead.
- Landing page design system (editorial light): `src/components/landing/` + `src/app/[locale]/landing.css`, everything scoped under `.landing` class so the dashboard shadcn theme is untouched. Palette: ink `#14161A` / paper `#FAF9F6` / hairline `#E8E4DD` / single accent green `#17604A`. Display font Fraunces (`--font-fraunces`), body Geist. All landing copy lives in the `landing` i18n namespace (en/fr/es/de) and must contain no em-dashes.

## Status (updated 2026-09-18)

Working end-to-end: Clerk Google login → forced redirect to `/dashboard`, onboarding interview → AI org generation → team hire, agents grid/chat/runs, ops-overview dashboard, integrations catalog with live Composio OAuth connect/disconnect, superuser unlimited credits, editorial-light marketing landing page at `/[locale]` with 4-locale picker (works signed-out via cookie fallback), 10 sector-complete org templates (Executive + Sales/Finance/Support per sector, 4–7 depts).

**Deployed to production (2026-09-18)**: https://ai-company-three-pi.vercel.app runs current code. Root cause of the `/api/inngest` 404: the Vercel project had **no GitHub integration** — pushes never triggered builds and production served an ancient CLI-deployed build. Fixed by deploying via CLI (`vercel link` + `vercel --prod`; CLI installed globally, logged in). **Still missing: connect the GitHub repo in Vercel (Project → Settings → Git) so pushes auto-deploy.** Two deploy fixes shipped: (1) `vercel.json` cron emptied — Hobby rejects `*/5` schedules (Inngest drives the sweep; `/api/cron/sweep` remains the Pro/CRON_SECRET fallback and returns 503 without `CRON_SECRET` by design); (2) `output: "standalone"` now conditional on `NEXT_OUTPUT=standalone` env (Vercel build broke on `.next/next-server.js.nft.json` tracing with standalone; Dockerfile sets the env so the Railway path is unchanged), and `playwright-core` became a lazy dynamic import + `outputFileTracingIncludes` entry — its missing `browsers.json` previously 500'd every serverless route that transitively imported web-research. Pre-validated Inngest handshake by simulating a signed GET (`t=<ts>&s=<hmac(body+ts)>` with prefix stripped): 200, `authentication_succeeded: true`, `function_count: 3`, `mode: cloud` — the user only needs to click Sync in Inngest Cloud. Remaining steps: Inngest sync → connect GitHub in Vercel → Clerk prod keys → Resend verify + keys → Cloudflare DNS batch → rotate the Inngest signing key (was revealed in a screenshot; rotate TODAY 2026-09-18) → smoke test §8. Vercel CLI deploys from this checkout require `.env.local` intact (`vercel link` appends a harmless `VERCEL_OIDC_TOKEN`). Smoke notes: Clerk `auth.protect()` returns 404 to curl (non-browser) on protected routes — browsers get the sign-in redirect, expected. **SEO shipped (2026-09-18, commit 70b8168 + f9a069c)**: robots.txt + localized sitemap.xml with hreflang alternates (exclude `xml|txt` from the i18n proxy matcher or they redirect!), canonical + hreflang + OG/Twitter meta in `[locale]/layout.tsx`, per-locale OG images (`[locale]/opengraph-image.tsx`, ImageResponse), JSON-LD (WebSite + WebApplication + FAQPage from i18n, `src/components/landing/landing-jsonld.tsx`), `src/app/icon.svg` favicon, noindex on sign-in/sign-up + (dashboard) layout (skills page re-enables index since it lives in that group). Lighthouse SEO **100/100**, a11y 100; performance 55 (LCP 6.7s: 4 Google font families, unused JS ~1.4s) — perf follow-up recommended. Site URL is `NEXT_PUBLIC_APP_URL` or falls back to the vercel domain (`src/lib/site-url.ts`) — update it when the real domain is connected.

Chat approvals: **persisted**. `buildChatTools` uses a `needsApproval` function that inserts a pending `approvals` row (payload carries `toolCallId`); the chat route marks rows `approved`/`rejected` when `approval-responded` parts arrive from the client. Deciding a chat approval from the dashboard inbox only records the decision — it cannot resume the live chat stream (known limitation). Owner approval-request emails via Resend (`src/lib/email.ts` + `src/lib/approval-notify.ts`, env-gated `RESEND_API_KEY` + `EMAIL_FROM`) fire for both chat and scheduled-run approvals.

Browserbase web research: **built** (`src/lib/web-research.ts`, env-gated via `BROWSERBASE_API_KEY`). One custom AI SDK tool `web_research` added to chat + scheduled runs when the agent's `tools` array contains `browserbase` (shown as "Web Research" in Integrations + agent editor; server-managed, no OAuth). Query-only → `bb.search.web`; url+text → `bb.fetchAPI` markdown; links/structured → playwright-core CDP session (always torn down). Robots.txt respected, content truncated at 12k chars; usage logged as `tool:web_research` steps on scheduled runs.

Agent skills & tools: SKILL_CATALOG (88 skills, 10 categories) in `src/lib/skills-catalog.ts` with plan limits (free 6 skills/2 tools, pro 12/5, business 25/10, superuser ∞) enforced server-side in agents/actions.ts; searchable pickers in the agent editor; browseable catalog page at `/skills`. AI assist in the agent editor (`refineAgentFields`).

Composio tool execution + approval-pause: **built**. Chat tools execute via Composio with AI SDK `needsApproval` (inline approve/deny in the chat drawer); approvals persist to the `approvals` table (see Chat approvals above). Scheduled runs pause on `awaiting_approval`, log an `approvals` row, and `resumeRun` (run-executor.ts) re-enters with tools supplied, so runs can request multiple gated tools across several approval rounds; a rejected tool lets the agent finish without it.

Fixes & UX (2026-09-11 session): **Composio toolkit starvation** — a combined `getRawComposioTools({ toolkits: [...] })` fills its `limit` toolkit-by-toolkit, so Gmail+Drive consumed all 40 and Telegram/Slack silently got zero tools (agents truthfully claimed "no Telegram tools" while connected + assigned). `listAgentRawTools` (src/lib/agent-tools.ts) now fetches per-toolkit with an even split, flattened into the cap — do not revert to a single combined call. Telegram verified end-to-end: chat-approval → `TELEGRAM_SEND_MESSAGE` → delivery to the user's DM (user chat ID `8314667120`); bot `@kugelpuls_bot` (privacy mode disabled via BotFather) — group add to Euro Jackpot lottery EU (`-1002206860015`) still pending: `TELEGRAM_GET_CHAT` returns `chat not found` (re-checked 2026-09-17), the bot must be added to the group manually in the Telegram app. Chat drawer widened to `sm:max-w-xl lg:max-w-2xl`.

Fixes & UX (2026-09-10 session): sidebar org switcher must use `@/i18n/navigation` (locale-stripped `usePathname`) — `next/navigation` returns `/en/...` paths and broke org routing/highlighting. `resolveConnectedAccountId` filters `session.toolkits({ toolkits: [slug] })` — the unfiltered call is paginated and hid Telegram. `hireTeam` syncs the `departments` table (upsert) and re-applying a template archives the old team + deletes its scheduled runs instead of duplicating. Dashboard theme brand-aligned (paper `#FAF9F6`, primary green `#17604A`, hairline `#E8E4DD`, Fraunces h1). Agent card menu is a green boxed button; agent edit sheet widened to `max-w-2xl` with AI assist box. Live connections as of today: Gmail, Slack, Telegram (bot token via BotFather).
