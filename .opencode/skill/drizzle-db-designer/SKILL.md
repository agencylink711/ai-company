---
name: drizzle-db-designer
description: ACR build-time skill for Drizzle ORM schema design, migrations, drizzle-kit push, and indexing. Use when creating or modifying tables, relations, or queries.
---

# Drizzle DB Designer (ACR)

- Schema lives in `src/db/schema.ts` (Neon serverless PostgreSQL, `drizzle-orm/neon-http`).
- All PKs: `uuid().defaultRandom()`. All FKs use `.references(() => x.id, { onDelete: "cascade" })` where ownership applies.
- Add indexes for every lookup column (`userId`, `orgId`, `status+scheduleFor` composite, etc.). Multi-tenant scoping depends on it.
- JSONB columns (`chart`, `definition`, `tools`, `steps`, `payload`) use `$type<T>()` with explicit TypeScript types.
- Apply schema with `npx drizzle-kit push` (no migration files for v1); keep `drizzle.config.ts` pointed at `src/db/schema.ts`.
- Core tables: `users, orgs, orgTemplates, agentConfigs, agentRuns, toolConnections, tasks, approvals, creditLedger` — see plan.md §4 for exact columns.
- `toolConnections.composioConnectedAccountId` is server-only: never select it into client components.
