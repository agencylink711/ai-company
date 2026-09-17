"use server";

import { and, eq } from "drizzle-orm";
import { headers } from "next/headers";
import { db } from "@/db";
import { toolConnections } from "@/db/schema";
import { requireUserRow } from "@/lib/user-service";
import { actionT } from "@/lib/action-i18n";
import {
  encryptAccountId,
  isComposioConfigured,
  resolveConnectedAccountId,
  startToolkitConnect,
} from "@/lib/composio";
import { isBrowserbaseConfigured } from "@/lib/web-research";

export type ConnectorState = {
  slug: string;
  status: "connected" | "not_connected";
  connectedAt: string | null;
};

export async function getConnectorStates(): Promise<ConnectorState[]> {
  try {
    const userRow = await requireUserRow();
    const rows = await db
      .select()
      .from(toolConnections)
      .where(and(eq(toolConnections.userId, userRow.id), eq(toolConnections.status, "active")));
    const dbStates = rows.map((r) => ({
      slug: r.toolSlug,
      status: "connected" as const,
      connectedAt: r.createdAt.toISOString(),
    }));
    // Browserbase is server-managed (one API key in env), not per-user OAuth:
    // it counts as connected whenever the server is configured.
    return [
      ...dbStates,
      {
        slug: "browserbase",
        status: isBrowserbaseConfigured() ? ("connected" as const) : ("not_connected" as const),
        connectedAt: null,
      },
    ];
  } catch (e) {
    console.error("GET_CONNECTOR_STATES_FAIL\n", e instanceof Error ? e.stack : e);
    throw e;
  }
}

export async function startConnect(slug: string): Promise<{ redirectUrl: string }> {
  if (slug === "browserbase") {
    const t = await actionT("errors");
    throw new Error(isBrowserbaseConfigured() ? t("browserbaseActive") : t("browserbaseNeedsKey"));
  }
  const userRow = await requireUserRow();
  if (!isComposioConfigured()) {
    const t = await actionT("errors");
    throw new Error(t("composioNotConfigured"));
  }

  const headerList = await headers();
  const host = headerList.get("host") ?? "localhost:3000";
  const proto = host.startsWith("localhost") ? "http" : "https";
  const callbackUrl = `${proto}://${host}/integrations?connected=${encodeURIComponent(slug)}`;

  const redirectUrl = await startToolkitConnect(userRow.id, slug, callbackUrl);
  return { redirectUrl };
}

export async function completeConnect(slug: string): Promise<{ ok: boolean }> {
  const userRow = await requireUserRow();
  if (!isComposioConfigured()) {
    const t = await actionT("errors");
    throw new Error(t("composioNotConfigured"));
  }

  const accountId = await resolveConnectedAccountId(userRow.id, slug);
  if (!accountId) return { ok: false };

  await db
    .insert(toolConnections)
    .values({
      userId: userRow.id,
      toolSlug: slug,
      composioConnectedAccountId: encryptAccountId(accountId),
      status: "active",
    })
    .onConflictDoUpdate({
      target: [toolConnections.userId, toolConnections.toolSlug],
      targetWhere: eq(toolConnections.status, "active"),
      set: {
        composioConnectedAccountId: encryptAccountId(accountId),
        status: "active",
      },
    });

  return { ok: true };
}

export async function disconnect(slug: string): Promise<void> {
  const userRow = await requireUserRow();
  await db
    .update(toolConnections)
    .set({ status: "revoked" })
    .where(
      and(
        eq(toolConnections.userId, userRow.id),
        eq(toolConnections.toolSlug, slug),
        eq(toolConnections.status, "active"),
      ),
    );
}
