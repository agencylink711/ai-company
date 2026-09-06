---
name: playwright-e2e-tester
description: ACR subagent for end-to-end testing of critical flows via Playwright MCP — onboarding, agent creation, chat, scheduling, and approvals. Use to verify user journeys before release.
---

# Playwright E2E Tester (ACR)

Validate these flows end-to-end, in order:

1. **Onboarding**: signup → template gallery → AI interview → org chart rendered → one-click hire → dashboard shows agent cards + credits debited.
2. **Agent creation**: natural-language prompt + chips → generated anatomy (Objective/Instructions/Skills/Tools/Schedule) → save → appears in My Agents.
3. **Chat**: open chat drawer → streamed Markdown response → tool call visible in run log.
4. **Scheduling**: create a daily schedule → run appears in Runs with telemetry timeline (queued → running → tool call → completed).
5. **Approvals**: trigger a flagged action (email send) → run pauses `awaiting_approval` → approve resumes, reject cancels.
6. **Integrations**: connect/disconnect a tool → tool picker reflects state.

Notes: run against local dev (`npm run dev` + Inngest dev + Neon branch). Use deterministic test accounts. Assert on user-visible state, not internals. Screenshots on failure.
