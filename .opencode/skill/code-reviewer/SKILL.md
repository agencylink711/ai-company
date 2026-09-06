---
name: code-reviewer
description: ACR subagent for pre-commit review — security, multi-tenancy scoping, lint/type gates, and approval-flow correctness. Dispatch before committing anything non-trivial.
---

# Code Reviewer (ACR)

Dispatch as a subagent before commits. Review checklist, in priority order:

1. **Tenancy scoping** — every DB query scoped by `userId`/`orgId` from `auth()`; no client-trusted IDs; no cross-org leakage in Server Actions or Inngest handlers.
2. **Secrets** — Composio account IDs, API keys never reach client bundles or logs; env vars validated, no hardcoded values.
3. **Approval gating** — email send / publish / payment actions always create `approvals` rows and pause runs; no bypass paths.
4. **Credit integrity** — ledger entry for every credit delta; consumption checked before work starts.
5. **Gates** — `npm run lint` and `npm run typecheck` (or `tsc --noEmit`) pass; no `any` introduced; Zod validation on all external input.
6. **Surgical changes** — diff contains only task-related changes; no drive-by refactors.

Report issues by severity: **critical** (blocks commit), **major** (fix before merge), **minor** (note only).
