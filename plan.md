# Master Build Plan: ACR (AI-Company-Runner) — AI Employees for One-Man Companies

> **Naming note:** the working name is **ACR (AI-Company-Runner)**. *Groovi AI* is the product we took inspiration from; older references to "Groovi" in docs mean ACR.

## 0. Dev Environment (build-time tooling)

The dev-environment skills/tooling used to build ACR are cataloged and installed per `AGENTS.md` Part A0/A — see that file for locations and status. Summary: Graphify (global), claude-mem (global), Superpowers (global plugin), Karpathy guidelines (global), 13 ACR project skills (`.opencode/skill/`), OpenDesign (configured in project `opencode.json`). Build-time MCP servers (composio, browserbase, playwright) are added to `opencode.json` when their phases begin (5, 7, E2E).

## 1. Product Definition

**ACR** is a hosted SaaS platform where one-person companies hire a team of AI employees.

### 1.0 Product Positioning (B2B, dogfood-first)

- **ACR itself is a B2B product**: we sell it to businesses — solo companies first, larger company types later.
- **The first customer is our own lottery analytics & simulation company** — a B2C-facing business. We dogfood the platform on it before offering templates to other solo/bigger companies.
- This makes the `lottery-analytics` template a **first-class, permanent use case** (the founding customer), not merely a demo.

Each user gets a complete digital organization — a board of directors, managers, and department staff (marketing, research, sales, content, compliance, finance, support) — all powered by AI agents that can:

- Be created from natural language or hired from a pre-built org template
- Be connected to real-world tools (Gmail, Slack, GitHub, Google Docs, Reddit, etc.)
- Run scheduled/recurring background jobs with live run telemetry
- Chat in real time and produce deliverables (drafts, reports, briefings)
- Escalate decisions to the human owner via an approval inbox

### 1.1 Product vs. First Use Case (critical distinction)

- **The product is the platform**: any user selects a company type and gets a tailored AI organization.
- **The lottery-analysis company** (statistical probability, historical data analysis, syndicate management, entertainment — never "guaranteed wins") is shipped as the first **org template**: `lottery-analytics`. It is a *demonstration of the platform*, not the product itself.
- Because lottery is gambling-adjacent, the `lottery-analytics` template hard-codes elevated Compliance/Ethics roles (Compliance Officer with veto authority, Responsible Gaming Advocate, AI Transparency Officer) and strictly uses language like "probability optimization" and "statistical analysis."

### 1.2 Org Template Anatomy

Every template defines: org chart (roles, reporting lines), per-role agent defaults (objective, instructions, suggested skills/tools, schedule suggestions), department groupings, and a compliance level (`standard` | `elevated`).

Seed templates for v1:
1. `lottery-analytics` — compliance-elevated, the flagship example
2. `agency` — marketing/content agency
3. `e-commerce` — store ops, support, product research
4. `consulting` — solo consultant back-office

## 2. Ease of Use (UX Philosophy)

A non-technical user must go from signup to a working AI team in **3 steps**:

### Step 1 — Pick your company type
- Onboarding wizard: pick a template from a gallery (cards with org-chart preview) or start blank.
- One click — no configuration required to proceed.

### Step 2 — AI interview
- A short conversational interview (the "CEO copilot") asks 3–5 questions about the user's business.
- AI tailors the generated org chart, agent objectives, and instructions to the answers.

### Step 3 — One-click hire
- User reviews the generated org chart and clicks "Hire Team."
- All agents are created at once with a credits meter showing cost; templates offer a free-tier discount.
- User lands on the dashboard with a populated "My Agents" card grid.

### Ongoing UX requirements (from reference UI)
- **Dashboard**: sidebar nav — Dashboard, Agents, Runs, Integrations, Templates, Settings, Profile; usage indicators (Agents 2/5, Credits 90); AI briefing widget.
- **My Agents**: card grid with DiceBear avatars; each card has **Run**, **Chat**, and edit actions.
- **Create Agent**: natural-language prompt + suggestion chips; generated agent anatomy displayed as Objective / Instructions / Skills / Tools / Schedule; skills shown as tags; connected tools as icons.
- **Run telemetry**: per-run timeline — queued → running → tool call (named, with status) → completed; output rendered as Markdown.
- **Schedules**: recurring picker (daily/weekly/custom + timezone); chain support (e.g., Gmail fetch → AI Summarizer → Slack post).
- **Approval inbox**: agents pause on flagged actions; user approves/rejects in one click.
- **Integrations page**: connect/disconnect OAuth tools per user (not per agent).

## 3. Tech Stack

| Layer | Choice | Notes |
|---|---|---|
| Framework | Next.js (App Router, TypeScript) | Server Components by default |
| UI / Styling | Tailwind CSS, Shadcn UI, Lucide React | No custom CSS files |
| Database | Neon (Serverless PostgreSQL) | Hosted-first |
| ORM | Drizzle ORM + drizzle-kit | `npx drizzle-kit push` for schema changes |
| Auth | Clerk | `clerkMiddleware` + route protection |
| **AI / LLM** | **Vercel AI SDK (`ai`)** | Single abstraction. Provider plugins: `@ai-sdk/google` (Gemini, free tier at launch), `@openrouter/ai-sdk-provider` (OpenRouter, added later per §3.1). Structured output via `generateObject` / `streamObject` with Zod schemas. Do **NOT** use deprecated `@google/generative-ai`. |
| Tool Integration | Composio (`composio-core`) | OAuth + MCP tool routing; per-user connections |
| Browser Automation | Browserbase | Custom tool with Zod schema for live web research |
| Background Jobs | Inngest | Cron scheduling, timezone-aware runs, step functions |
| Payments | Stripe | Subscriptions + usage credits (metered via `creditLedger`) |
| Utilities | `zod`, `axios`, `date-fns-tz`, `react-markdown`, `remark-gfm`, `dicebear` | |

> Language note: the stack is **TypeScript end-to-end — no Python services**. The AI SDK calls LLM providers directly, so no separate backend language is needed.

### 3.1 LLM Strategy (single abstraction, free-tier-first)
- **Provider access**: everything goes through the Vercel AI SDK, so the provider/model is a one-line swap.
- **Start (dev + early production): Google Gemini free tier** via a Google AI Studio API key and `@ai-sdk/google` — $0, rate-limited; used for both agent config generation and execution/chat.
- **Later: OpenRouter** via `@openrouter/ai-sdk-provider` for cheaper/advanced models as usage grows; added behind the same abstraction with per-model pricing visible in the UI.
- **Agent config generation**: `generateObject` with a Zod schema for the agent config.
- **Execution & chat**: `streamText` for chat; `streamObject` where progressive config generation is useful. Composio/Browserbase tools attach at Phases 7–8.
- **Cost tracking**: every LLM call records model + token counts into `creditLedger.metadata` so free-tier usage and later per-model spend are measurable from day one.

## 4. Database Schema (Drizzle)

Multi-tenant from day one. All FKs are real references; indexes on lookup columns.

### `users`
- `id` (uuid, PK, default gen_random_uuid())
- `clerkId` (varchar, unique, not null) — Clerk user ID
- `email` (varchar, unique, not null)
- `name` (varchar)
- `plan` (varchar, default 'free') — 'free' | 'pro' | 'business'
- `agentCredits` (int, default 3)
- `usageCredits` (int, default 200)
- `createdAt` (timestamp, default now)

### `orgs`
- `id` (uuid, PK)
- `userId` (uuid, FK → users.id, cascade) — owner; one-man companies are single-owner orgs
- `name` (varchar)
- `type` (varchar) — mirrors template slug
- `orgTemplateId` (uuid, FK → orgTemplates.id, nullable)
- `chart` (jsonb) — generated org chart: departments, roles, reporting lines
- `createdAt` (timestamp)
- Index: `userId`

### `orgTemplates`
- `id` (uuid, PK)
- `slug` (varchar, unique) — 'lottery-analytics', 'agency', 'e-commerce', 'consulting'
- `name`, `description`, `icon`
- `complianceLevel` (varchar, default 'standard') — 'standard' | 'elevated'
- `definition` (jsonb) — org chart skeleton + per-role agent defaults
- `isFeatured` (boolean, default false)
- `createdAt` (timestamp)

### `agentConfigs`
- `id` (uuid, PK)
- `agentId` (varchar, unique) — public slug used in URLs/Inngest
- `orgId` (uuid, FK → orgs.id, cascade)
- `userId` (uuid, FK → users.id, cascade) — denormalized for fast per-user queries
- `name`, `description`, `agentImage`
- `objective` (text), `instructions` (text)
- `tools` (jsonb) — tool slugs (resolved at runtime via `toolConnections`)
- `skills` (jsonb) — string tags
- `schedule` (jsonb, nullable) — `{ type, frequency, time, dayOfWeek?, timeZone }`
- `outputFormat` (text)
- `role` (varchar) — role title in org chart (e.g., "CMO")
- `department` (varchar, nullable)
- `status` (varchar, default 'active') — 'active' | 'paused' | 'archived'
- `createdAt`, `updatedAt` (timestamps)
- Indexes: `orgId`, `userId`, `agentId`

### `agentRuns`
- `id` (uuid, PK)
- `agentId` (varchar, FK → agentConfigs.agentId, cascade)
- `userId` (uuid, FK → users.id, cascade)
- `scheduleFor` (timestamp) — when this run is meant to execute
- `timeZone` (varchar)
- `status` (varchar) — 'scheduled' | 'queued' | 'running' | 'completed' | 'failed' | 'awaiting_approval'
- `steps` (jsonb) — telemetry: tool calls, durations, errors
- `output` (jsonb) — final Markdown/structured result
- `startedAt`, `completedAt`, `createdAt` (timestamps)
- Indexes: `agentId`, `userId`, `(status, scheduleFor)` for the Inngest cron query

### `toolConnections`
- `id` (uuid, PK)
- `userId` (uuid, FK → users.id, cascade)
- `toolSlug` (varchar) — e.g., 'gmail', 'slack'
- `composioConnectedAccountId` (varchar) — server-side only; never expose to client
- `status` (varchar, default 'active') — 'active' | 'expired' | 'revoked'
- `createdAt` (timestamp)
- Index: `(userId, toolSlug)` unique where active

### `tasks` / `deliverables`
- `id` (uuid, PK)
- `orgId` (uuid, FK → orgs.id)
- `agentId` (varchar, FK → agentConfigs.agentId, nullable)
- `runId` (uuid, FK → agentRuns.id, nullable)
- `type` (varchar) — 'draft' | 'report' | 'briefing' | 'social_post' | ...
- `title`, `content` (text, Markdown)
- `status` (varchar, default 'pending') — 'pending' | 'in_review' | 'approved' | 'rejected' | 'published'
- `createdAt` (timestamp)
- Indexes: `orgId`, `status`

### `approvals`
- `id` (uuid, PK)
- `orgId` (uuid, FK → orgs.id)
- `taskId` (uuid, FK → tasks.id, nullable)
- `runId` (uuid, FK → agentRuns.id, nullable)
- `agentId` (varchar, FK → agentConfigs.agentId)
- `summary` (text) — human-readable description of the decision requested
- `payload` (jsonb) — action details (e.g., email draft to send)
- `status` (varchar, default 'pending') — 'pending' | 'approved' | 'rejected' | 'expired'
- `decidedAt` (timestamp, nullable)
- `createdAt` (timestamp)
- Index: `(orgId, status)`

### `creditLedger`
- `id` (uuid, PK)
- `userId` (uuid, FK → users.id, cascade)
- `delta` (int) — negative for consumption, positive for grants/purchases
- `reason` (varchar) — 'signup_grant' | 'agent_hire' | 'agent_run' | 'tool_call' | 'subscription' | 'topup'
- `metadata` (jsonb, nullable) — e.g., runId, model, token counts
- `createdAt` (timestamp)
- Index: `(userId, createdAt)`

> Migration note: previous `userEmail` FK-by-string and inline OAuth (`composioSessionId` on agentConfig) are replaced by `users.id` references and the `toolConnections` table.

## 5. Core Workflows

1. **Onboarding**: Template pick → AI interview (Gemini via AI SDK, structured JSON) → org chart generation → one-click hire → agents inserted + credits deducted (ledger entries) → dashboard.
2. **Agent generation (standalone)**: User prompt + clarification questions → `generateObject` with Zod schema → agent config saved → suggested tools/skills shown as tags.
3. **Tool connection**: Integrations page → Composio OAuth URL → user authorizes → row in `toolConnections` (per user, reusable across agents).
4. **Real-time chat**: Chat drawer → `streamText` (AI SDK) with Composio tools + Browserbase tool → streamed Markdown response; tool calls logged.
5. **Background scheduling**: Agent save with schedule → Inngest event → cron sweep every 5 min queries `agentRuns` where `(status='scheduled' AND scheduleFor <= now+5min)` → queue → step function executes via AI SDK + tools → telemetry written to `steps` → next run scheduled → deliverable created + optional approval row.
6. **Chained schedules**: Agent A's output posted to Agent B's trigger (e.g., Gmail fetch → Summarizer → Slack post) via Inngest step functions.
7. **Approvals**: Agent flags action → run pauses (`awaiting_approval`) → approval row → user decision → Inngest resumes/rejects.
8. **Billing**: Stripe checkout → webhook grants credits (ledger) → metered consumption debits ledger; UI shows credits meter.

## 6. Deployment (Hosted-First)

- **Primary**: Vercel (app) + Neon (DB) + Inngest Cloud + Clerk + Stripe + Composio Cloud.
- **Local dev mode**: `npm run dev` + `npx inngest-cli@latest dev` + local `.env.local`; Neon branch or local Postgres.
- Fully-local/self-hosted option (Docker Compose for Postgres/Inngest) is **deferred to post-v1** — document, don't build.
- Secrets in Vercel env vars; `ENCRYPTION_KEY` used to encrypt Composio account IDs at rest.

## 7. Implementation Phases (vertical-slice-first)

**MVP goal: a usable vertical slice early** — the owner (first B2C customer) tests the core loop and gives feedback before the integration-heavy phases are built.

- **Phase 1 — Setup**: Next.js + TypeScript + Tailwind + Shadcn; Clerk auth; Neon + Drizzle; all migrations from §4; env validation with Zod; Gemini free-tier key wired via `@ai-sdk/google`.
- **Phase 2 — Dashboard shell**: Sidebar layout, protected routes, `UserDetailContext`, credits meter components.
- **Phase 3 — Onboarding & Org Builder**: Template gallery, AI interview flow, org chart generation + rendering, one-click hire, seeded `orgTemplates` (lottery-analytics first).
- **Phase 4 — Agent creation & management**: Create Agent page (prompt + chips + clarification), agent anatomy display, My Agents grid (DiceBear), edit sheet, pause/archive.
- **Phase 5 — Chat (tool-free)**: Real-time chat drawer, AI SDK `streamText` on Gemini free tier, Markdown rendering, run logging. No external tools yet — pure LLM conversation.
- **Phase 6 — Scheduling MVP**: Inngest cron sweep, one scheduled run per agent, tool-free generation runs, run telemetry timeline UI. Timezone handling included; chaining and approvals deferred.
- **★ MVP Feedback Checkpoint**: owner tests signup → pick template → interview → hire team → chat → scheduled run fires with visible telemetry. Feedback steers Phases 7–10.
- **Phase 7 — Composio integration**: Integrations page, connect/disconnect, `toolConnections` CRUD, per-agent tool picker reading user connections; tools become available in chat and scheduled runs.
- **Phase 8 — Browserbase**: Custom tool with Zod schema; enable live web research agents.
- **Phase 9 — Tasks & Approvals**: Deliverables list, approval inbox, approve/reject resume flow.
- **Phase 10 — Stripe billing**: Plans, checkout, webhooks, credit ledger, usage limits, free-tier enforcement; OpenRouter provider added here (or when usage demands) per §3.1.
