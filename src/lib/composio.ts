import "server-only";

import { and, eq, isNull, or, sql } from "drizzle-orm";
import { Composio } from "@composio/core";
import { decrypt, encrypt } from "@/lib/crypto";
import { db } from "@/db";
import { toolConnections } from "@/db/schema";

export type IntegrationStatus = "connected" | "pending" | "not_connected";

export type IntegrationState = {
  slug: string;
  status: IntegrationStatus;
  connectedAccountRef: string | null;
};

let client: Composio | null = null;

export function getComposio(): Composio {
  if (!process.env.COMPOSIO_API_KEY) {
    throw new Error("COMPOSIO_API_KEY is not set");
  }
  client ??= new Composio();
  return client;
}

export function isComposioConfigured(): boolean {
  return Boolean(process.env.COMPOSIO_API_KEY);
}

export function encryptAccountId(accountId: string): string {
  return encrypt(accountId);
}

export function decryptAccountRef(ref: string): string {
  return decrypt(ref);
}

/**
 * Composio identity keys. Connections are scoped per organisation: each org
 * gets its own Composio user profile (`org:{orgId}`), so OAuth accounts,
 * tool availability and execution stay fully separate between orgs.
 * Legacy rows (created before org scoping) keep the raw user id as key and
 * are shared across orgs until reconnected inside an org.
 */
export function orgComposioKey(orgId: string): string {
  return `org:${orgId}`;
}

export async function startToolkitConnect(
  composioKey: string,
  toolkitSlug: string,
  callbackUrl: string,
): Promise<string> {
  const composio = getComposio();
  const session = await composio.create(composioKey, { manageConnections: false });
  const connectionRequest = await session.authorize(toolkitSlug, { callbackUrl });
  if (!connectionRequest.redirectUrl) {
    throw new Error("Composio did not return a connect link");
  }
  return connectionRequest.redirectUrl;
}

export async function resolveConnectedAccountId(
  composioKey: string,
  toolkitSlug: string,
): Promise<string | null> {
  const composio = getComposio();
  const session = await composio.create(composioKey, { manageConnections: false });
  // Filter to the requested toolkit — toolkits() is paginated and the default
  // first page may not contain the slug we need.
  const toolkits = await session.toolkits({ toolkits: [toolkitSlug] });
  const match = toolkits.items.find((t) => t.slug === toolkitSlug);
  return match?.connection?.connectedAccount?.id ?? null;
}

export async function waitForConnection(
  userId: string,
  toolkitSlug: string,
  timeoutMs = 60000,
): Promise<string | null> {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const accountId = await resolveConnectedAccountId(userId, toolkitSlug);
    if (accountId) return accountId;
    await new Promise((resolve) => setTimeout(resolve, 3000));
  }
  return null;
}

export async function executeTool(
  userId: string,
  orgId: string | null,
  toolSlug: string,
  args: Record<string, unknown>,
): Promise<unknown> {
  const composio = getComposio();
  // Resolve the identity from THIS org's connection only; fall back to the
  // legacy user-level row (shared across orgs) when no org row exists.
  // Never pick up another org's row — that would execute with a foreign
  // identity and leak cross-org data.
  let composioKey = userId;
  if (orgId) {
    const [row] = await db
      .select({ orgId: toolConnections.orgId })
      .from(toolConnections)
      .where(
        and(
          eq(toolConnections.userId, userId),
          eq(toolConnections.toolSlug, toolSlug),
          eq(toolConnections.status, "active"),
          or(eq(toolConnections.orgId, orgId), isNull(toolConnections.orgId)),
        ),
      )
      // org-scoped row first (NULL/legacy last)
      .orderBy(sql`${toolConnections.orgId} nulls last`)
      .limit(1);
    if (row?.orgId) composioKey = orgComposioKey(row.orgId);
  }
  const session = await composio.create(composioKey, { manageConnections: false });
  return session.execute(toolSlug, args);
}
