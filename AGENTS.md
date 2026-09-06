# AGENTS.md — Agents & Skills Needed to Build ACR (AI-Company-Runner)

**ACR** (AI-Company-Runner) is the working name of this project. *Groovi AI* is the product we took inspiration from — treat references to "Groovi" in older docs as ACR.

This file catalogs the **build-time** agents/skills used while developing ACR, and the **runtime** AI-employee archetypes the product ships with. Runtime archetypes are implemented as agent configs, not dev tools.

---

## Part A0 — Installed Dev-Environment Tooling (status: Sep 2026)

| Tool | Type | Scope | Location / Config | Status |
|---|---|---|---|---|
| **Graphify** | skill + CLI | global | `~/.config/opencode/skills/graphify/`; CLI `graphify` (PyPI `graphifyy`); graph data per-project in `graphify-out/` | ✅ installed. **Note:** a stale `graph.html` from another project sits in this repo root — delete it; build a fresh graph with `graphify .` once code exists |
| **claude-mem** | opencode plugin + worker | global | plugin `~/.config/opencode/plugins/claude-mem.js` (registered in `~/.config/opencode/opencode.json`); data in `~/.claude-mem/` (SQLite + Chroma, provider: claude/subscription) | ✅ installed & active |
| **Superpowers** | opencode plugin | global | registered in `~/.config/opencode/opencode.json` as `superpowers@git+https://github.com/obra/superpowers.git` | ✅ registered — loads on next opencode restart |
| **Karpathy guidelines** | skill | global | `~/.config/opencode/skills/karpathy-guidelines/SKILL.md` | ✅ installed |
| **13 ACR build-time skills** | skills | project | `.opencode/skill/<name>/SKILL.md` (see Part A) | ✅ installed |
| **OpenDesign** | desktop app + MCP | global app, project MCP | app at `/Applications/Open Design.app`; MCP registered in project `opencode.json` (`open-design`, launches daemon via Open Design Helper + `daemon-cli.mjs`) | ✅ configured — keep the app running; restart opencode to load |

Deliberately **not** installed: ECC (overlaps Superpowers' workflow layer), Ruflo (swarm meta-harness, overkill).

---

## Part A — Build-Time Skills (dev environment)

Install locations:
- **opencode**: `.opencode/skill/<name>/SKILL.md` (project) or `~/.config/opencode/skills/` (global)
- **Claude Code**: `.claude/skills/<name>/SKILL.md`
- **MCP servers**: configured in `opencode.json` under `"mcp"` (or `.mcp.json` for Claude Code)

| # | Skill | Purpose | Source | Install |
|---|-------|---------|--------|---------|
| 1 | **nextjs-architect** | App Router structure, RSC boundaries, route groups, Server Actions | authored for ACR | skill (installed) |
| 2 | **drizzle-db-designer** | Schema design, migrations, `drizzle-kit push`, indexing | authored for ACR | skill (installed) |
| 3 | **shadcn-ui-builder** | Component composition, `npx shadcn add`, Tailwind patterns | authored for ACR | skill (installed) |
| 4 | **clerk-auth-integrator** | Middleware, `auth()` helpers, webhooks, org/user sync | authored for ACR | skill (installed) |
| 5 | **vercel-ai-sdk** | `generateObject`/`streamText`, provider plugins, tool definitions | authored for ACR | skill (installed) |
| 6 | **gemini-integration** | `@ai-sdk/google` specifics, model selection, cost tuning | authored for ACR | skill (installed) |
| 7 | **composio-mcp-tools** | Tool listing, OAuth connect flows, action execution | authored for ACR | skill (installed) |
| 8 | **browserbase-automation** | Session control, Zod tool schemas for web research | authored for ACR | skill (installed) |
| 9 | **inngest-background-jobs** | Step functions, cron, retries, event schemas | authored for ACR | skill (installed) |
| 10 | **stripe-billing** | Checkout, webhooks, metered credits | authored for ACR | skill (installed) |
| 11 | **code-reviewer** | Pre-commit review: security, tenancy scoping, lint/type gates | authored for ACR | agent/subagent (installed) |
| 12 | **playwright-e2e-tester** | E2E flows: onboarding, agent creation, chat, approvals | authored for ACR | agent/subagent (installed) |
| 13 | **tech-writer** | README, env docs, deployment runbook | authored for ACR | agent/subagent (installed) |

### Installation quickstart (opencode)
```bash
mkdir -p .opencode/skills
# Copy each skill's SKILL.md from its source into .opencode/skills/<name>/SKILL.md
# MCP servers (composio, browserbase, playwright, stripe) go into opencode.json "mcp"
```

### MCP server config sketch (`opencode.json`)
```jsonc
{
  "mcp": {
    "composio":    { "type": "remote", "url": "https://mcp.composio.dev", "headers": { "Authorization": "Bearer <COMPOSIO_API_KEY>" } },
    "browserbase": { "type": "local",  "command": ["npx", "-y", "@browserbasehq/mcp"] },
    "playwright":  { "type": "local",  "command": ["npx", "-y", "@playwright/mcp@latest"] }
  }
}
```

---

## Part B — Runtime AI-Employee Archetypes (product feature)

Implemented via `orgTemplates.definition` (agent configs), organized by department. Each archetype ships with default objective, instructions, suggested skills/tools, and schedule suggestions.

### CEO Copilot (always present)
- Business briefing each morning; triages priorities; routes tasks to departments; conducts the onboarding interview; manages the approval queue.

### Marketing Dept
- **Content Producer**: blog posts, newsletters → Docs/Notion tools, scheduled daily.
- **Social Media Manager**: posts, engagement digests → Reddit/X/Slack tools, scheduled per calendar.
- **SEO Analyst**: keyword research via Browserbase, weekly report deliverables.

### Sales Dept
- **Lead Researcher**: prospect scraping via Browserbase + CRM tools.
- **Outreach Specialist**: drafts emails via Gmail tool — **always requires approval before send**.

### Research Dept
- **Market Analyst**: competitor/product research, structured reports.
- **Data Analyst**: scheduled data pulls, chart-ready summaries.

### Compliance Dept (`complianceLevel: 'elevated'` templates only, e.g., lottery-analytics)
- **Compliance Officer**: reviews outbound claims; can veto publishes (forced approval step).
- **Responsible Gaming Advocate**: audits messaging for responsible-use language.

### Finance Dept
- **Bookkeeper Assistant**: expense digests, invoice reminders → Gmail/Sheets.
- **Credit/Usage Monitor**: internal agent watching the `creditLedger`, alerts when low.

### Support Dept
- **Customer Success**: drafts replies to inbound email; FAQ upkeep.

> Rules baked into all runtime archetypes: tools resolve only through the owner's `toolConnections`; risky actions (email send, publish, payment) create `approvals` rows; every run writes telemetry to `agentRuns.steps`.
