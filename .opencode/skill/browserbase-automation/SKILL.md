---
name: browserbase-automation
description: ACR build-time skill for Browserbase web automation — session control and Zod-typed custom tools for live web research. Use when adding web-research capability to agents.
---

# Browserbase Automation (ACR)

- Browserbase runs headless browser sessions for agent research (SEO Analyst, Lead Researcher, Market Analyst archetypes).
- Implement as **one custom AI SDK tool** (`web_research`) with a Zod schema: `{ url?: string, query: string, extract: 'text' | 'links' | 'structured' }` — agents reason over the typed result, not raw HTML.
- Session lifecycle: create on demand, always `sessionId`-tracked, tear down in `finally` to avoid orphaned session billing.
- Keep timeouts tight (30–60s) and truncate extracted content before it enters the model context.
- Env: `BROWSERBASE_API_KEY`, `BROWSERBASE_PROJECT_ID`. Runs log the tool call + duration to `agentRuns.steps`.
- Respect robots.txt and rate limits; research agents produce reports/deliverables, never side effects on target sites.
