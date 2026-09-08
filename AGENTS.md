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
- Next.js App Router + Drizzle + Clerk + Vercel AI SDK (`google("gemini-3.6-flash")` — 2.5 is dead for new accounts). Server actions pattern: `actions.ts` next to page, `"use server"` at top.
- Drizzle columns are camelCase **quoted** in raw SQL (e.g. `"isSuperuser"`); the `toolConnections` unique index is partial (`WHERE status='active'`) — use `targetWhere` in upserts.
- `src/db/index.ts` imports `server-only` — scripts outside Next (seed, drizzle-kit) must build their own client. `src/db/seed.ts` already does.
- Composio: current SDK is `@composio/core` **sessions API** (`composio.create(userId)` → `session.authorize(slug)` → connect link). Composio skill docs at `.agents/skills/composio/`. Connected account IDs are AES-256-GCM encrypted via `src/lib/crypto.ts` before storage.
- Superusers: `SUPERUSER_EMAILS` set in `src/lib/user-service.ts` (currently agencylink711@gmail.com) — unlimited credits, checks bypassed in hire/create actions.
- Agent avatars: DiceBear `personas` style (human, not robots).

## Status (updated 2026-09-07)

Working end-to-end: Clerk Google login → forced redirect to `/dashboard`, onboarding interview → AI org generation → team hire, agents grid/chat/runs, ops-overview dashboard, integrations catalog with live Composio OAuth connect/disconnect, superuser unlimited credits.

Not yet built: agents actually **executing** Composio tools (needs approval-pause flow per `.opencode/skill/composio-mcp-tools`), Browserbase web research, Inngest background scheduling, Stripe billing, production deployment.
