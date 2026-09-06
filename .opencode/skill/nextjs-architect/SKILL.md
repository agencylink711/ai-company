---
name: nextjs-architect
description: ACR build-time skill for Next.js App Router structure, RSC boundaries, route groups, and Server Actions. Use when creating pages, layouts, or data mutations in the ACR app.
---

# Next.js Architect (ACR)

ACR is a Next.js App Router + TypeScript SaaS. Follow these rules:

- **Server Components by default.** Only add `"use client"` when the component needs state, effects, or event handlers.
- **Route groups** for layouts: `(dashboard)` for the logged-in shell (sidebar), `(marketing)` for public pages, `(onboarding)` for the 3-step wizard.
- **Server Actions** for mutations (agent create/update, approvals, credits). Never call DB mutations from client components directly.
- **Data fetching**: query Drizzle directly in Server Components; no API routes for internal reads.
- **Env validation**: all secrets pass through a Zod-validated env module (`src/lib/env.ts`) — fail fast at boot.
- **Tenancy**: every query is scoped by `userId`/`orgId` from Clerk `auth()`. Never trust client-supplied IDs alone.
- File conventions: `page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx` per segment; co-locate components in `_components/`.
