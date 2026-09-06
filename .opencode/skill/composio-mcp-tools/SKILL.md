---
name: composio-mcp-tools
description: ACR build-time skill for Composio — tool listing, OAuth connect flows, and action execution routed through per-user toolConnections. Use when integrating user tools (Gmail, Slack, Notion, etc.).
---

# Composio MCP Tools (ACR)

- Composio provides OAuth + tool routing. Tools resolve **only through the owner's `toolConnections` rows** — an agent can never use a tool its owner hasn't connected.
- **Connect flow**: Integrations page → `composio.connectedAccounts.initiate` → user authorizes → webhook/callback stores `composioConnectedAccountId` in `toolConnections` (encrypted at rest with `ENCRYPTION_KEY`).
- **Execution**: server-side only; look up the active connection by `(userId, toolSlug)`, pass the connected account ID to the Composio SDK action call.
- Actions that send email, publish, or pay MUST create an `approvals` row and pause the run (`awaiting_approval`) instead of executing.
- Handle `status: 'expired' | 'revoked'` connections gracefully — surface re-auth in the UI rather than failing the run silently.
- Server package: `composio-core`. Never expose account IDs to the client.
