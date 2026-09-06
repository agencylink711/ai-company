---
name: stripe-billing
description: ACR build-time skill for Stripe — checkout, webhooks, and metered usage credits via creditLedger. Use when implementing plans, payments, or credit consumption.
---

# Stripe Billing (ACR)

- Subscriptions (free/pro/business) + usage credits. **Every credit movement writes a `creditLedger` row** — never mutate `users.agentCredits`/`usageCredits` without a ledger entry.
- **Checkout**: Stripe Checkout Session per plan; success URL back to dashboard.
- **Webhook** `/api/webhooks/stripe`: `checkout.session.completed` and `customer.subscription.updated` grant credits (`reason: 'subscription'`); verify signature, respond 2xx fast, process async.
- **Metered consumption**: agent runs/tool calls debit the ledger (`reason: 'agent_run' | 'tool_call'`) with metadata (runId, model, token counts).
- **Free-tier enforcement**: check credits *before* dispatching a run; block with a clear UI state, not a silent failure.
- Never trust client-computed amounts; all pricing is server-side constants.
- Env: `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`. Idempotency: dedupe webhook events by event ID.
