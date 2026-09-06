---
name: clerk-auth-integrator
description: ACR build-time skill for Clerk authentication — middleware, auth() helpers, webhooks, and org/user sync into the users table. Use when touching auth, protected routes, or user provisioning.
---

# Clerk Auth Integrator (ACR)

- Middleware: `clerkMiddleware()` in `src/middleware.ts`; protect `(dashboard)` routes with `auth().userId` checks; public routes: marketing pages, `/api/webhooks/clerk`.
- Server Components / Actions read identity via `await auth()` — never `currentUser()` in hot paths.
- Webhook: `clerk/user.created` upserts a `users` row (clerkId, email, name) and grants signup credits via a `creditLedger` entry (`signup_grant`).
- `users.clerkId` is the unique join key; never store Clerk internals elsewhere.
- Use `@clerk/nextjs` v6 components (`<SignedIn>`, `<UserButton>`, `<SignIn>`); keep sign-in at `/sign-in/*`, sign-up at `/sign-up/*`.
- All DB writes triggered by auth events run server-side with service DB access — no client trust.
