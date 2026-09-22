"use server";

import { and, eq, isNull, or } from "drizzle-orm";
import { cookies } from "next/headers";
import { headers } from "next/headers";
import { db } from "@/db";
import { orgs, toolConnections } from "@/db/schema";
import { requireUserRow } from "@/lib/user-service";
import { actionT } from "@/lib/action-i18n";
import {
  encryptAccountId,
  isComposioConfigured,
  orgComposioKey,
  resolveConnectedAccountId,
  startToolkitConnect,
} from "@/lib/composio";
import { isBrowserbaseConfigured } from "@/lib/web-research";

export type ConnectorState = {
  slug: string;
  status: "connected" | "not_connected";
  connectedAt: string | null;
  /** true = legacy user-level connection shared across all orgs */
  shared?: boolean;
};

const ACTIVE_ORG_COOKIE = "acr_org";

/** The org the integrations UI is working on (active-org cookie, validated). */
async function getActiveOrg(userId: string): Promise<typeof orgs.$inferSelect> {
  const cookieStore = await cookies();
  const slug = cookieStore.get(ACTIVE_ORG_COOKIE)?.value;
  const userOrgs = await db.select().from(orgs).where(eq(orgs.userId, userId));
  const active = (slug && userOrgs.find((o) => o.slug === slug)) || userOrgs[0];
  if (!active) throw new Error("No organisation found for user");
  return active;
}

export async function getConnectorStates(): Promise<ConnectorState[]> {
  try {
    const userRow = await requireUserRow();
    const activeOrg = await getActiveOrg(userRow.id);
    const rows = await db
      .select()
      .from(toolConnections)
      .where(
        and(
          eq(toolConnections.userId, userRow.id),
          eq(toolConnections.status, "active"),
          or(
            eq(toolConnections.orgId, activeOrg.id),
            isNull(toolConnections.orgId),
          ),
        ),
      );
    const dbStates = rows.map((r) => ({
      slug: r.toolSlug,
      status: "connected" as const,
      connectedAt: r.createdAt.toISOString(),
      shared: r.orgId === null,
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
  const activeOrg = await getActiveOrg(userRow.id);

  const headerList = await headers();
  const host = headerList.get("host") ?? "localhost:3000";
  const proto = host.startsWith("localhost") ? "http" : "https";
  const callbackUrl = `${proto}://${host}/integrations?connected=${encodeURIComponent(slug)}`;

  // New connections are always scoped to the active org (own Composio profile).
  const redirectUrl = await startToolkitConnect(
    orgComposioKey(activeOrg.id),
    slug,
    callbackUrl,
  );
  return { redirectUrl };
}

export async function completeConnect(slug: string): Promise<{ ok: boolean }> {
  const userRow = await requireUserRow();
  if (!isComposioConfigured()) {
    const t = await actionT("errors");
    throw new Error(t("composioNotConfigured"));
  }
  const activeOrg = await getActiveOrg(userRow.id);

  const accountId = await resolveConnectedAccountId(
    orgComposioKey(activeOrg.id),
    slug,
  );
  if (!accountId) return { ok: false };

  await db
    .insert(toolConnections)
    .values({
      userId: userRow.id,
      orgId: activeOrg.id,
      toolSlug: slug,
      composioConnectedAccountId: encryptAccountId(accountId),
      status: "active",
    })
    .onConflictDoUpdate({
      target: [toolConnections.userId, toolConnections.orgId, toolConnections.toolSlug],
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
  const activeOrg = await getActiveOrg(userRow.id);
  // Revoke the org-scoped row first; if only a legacy shared row exists,
  // revoke that (it was shared across orgs anyway).
  const orgRevoked = await db
    .update(toolConnections)
    .set({ status: "revoked" })
    .where(
      and(
        eq(toolConnections.userId, userRow.id),
        eq(toolConnections.orgId, activeOrg.id),
        eq(toolConnections.toolSlug, slug),
        eq(toolConnections.status, "active"),
      ),
    )
    .returning({ id: toolConnections.id });
  if (orgRevoked.length === 0) {
    await db
      .update(toolConnections)
      .set({ status: "revoked" })
      .where(
        and(
          eq(toolConnections.userId, userRow.id),
          isNull(toolConnections.orgId),
          eq(toolConnections.toolSlug, slug),
          eq(toolConnections.status, "active"),
        ),
      );
  }
}
