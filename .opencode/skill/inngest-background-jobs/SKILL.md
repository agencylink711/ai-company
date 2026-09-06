---
name: inngest-background-jobs
description: ACR build-time skill for Inngest — step functions, cron sweeps, retries, and event schemas for scheduled agent runs. Use when implementing or debugging background execution.
---

# Inngest Background Jobs (ACR)

- Inngest handles all scheduled/recurring agent runs, chained schedules, and approval resumption.
- **Cron sweep**: every 5 minutes, query `agentRuns` where `(status='scheduled' AND scheduleFor <= now + 5min)` → mark `queued` → dispatch.
- **Execution as step functions**: each tool call is an `inngest.createFunction` step (`ctx.step.run`) so retries are granular and telemetry per-step lands in `agentRuns.steps`.
- **Timezones**: store `timeZone` on the run; compute `scheduleFor` with `date-fns-tz`. Never assume UTC.
- **Retries**: exponential backoff, max 3 attempts; final failure writes status `failed` + error into `steps`.
- **Approval pause**: a flagged action sets status `awaiting_approval`; approval decision sends a fresh Inngest event to resume or cancel.
- **Chains**: Agent A's deliverable triggers Agent B via `inngest.send()` events (e.g., Gmail fetch → Summarizer → Slack post).
- Local dev: `npx inngest-cli@latest dev` alongside `npm run dev`; endpoint at `/api/inngest`.
