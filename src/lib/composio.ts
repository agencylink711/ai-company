import "server-only";

import { Composio } from "@composio/core";
import { decrypt, encrypt } from "@/lib/crypto";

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

export async function startToolkitConnect(
  userId: string,
  toolkitSlug: string,
  callbackUrl: string,
): Promise<string> {
  const composio = getComposio();
  const session = await composio.create(userId, { manageConnections: false });
  const connectionRequest = await session.authorize(toolkitSlug, { callbackUrl });
  if (!connectionRequest.redirectUrl) {
    throw new Error("Composio did not return a connect link");
  }
  return connectionRequest.redirectUrl;
}

export async function resolveConnectedAccountId(
  userId: string,
  toolkitSlug: string,
): Promise<string | null> {
  const composio = getComposio();
  const session = await composio.create(userId, { manageConnections: false });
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
  toolSlug: string,
  args: Record<string, unknown>,
): Promise<unknown> {
  const composio = getComposio();
  const session = await composio.create(userId, { manageConnections: false });
  return session.execute(toolSlug, args);
}
