"use server";

import { and, eq, isNotNull, isNull, or } from "drizzle-orm";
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

/** Org owned by the caller, by id. Throws when missing or foreign. */
async function requireOwnedOrg(orgId: string): Promise<typeof orgs.$inferSelect> {
  const userRow = await requireUserRow();
  const [org] = await db
    .select()
    .from(orgs)
    .where(and(eq(orgs.id, orgId), eq(orgs.userId, userRow.id)))
    .limit(1);
  if (!org) throw new Error("Organisation not found");
  return org;
}

export async function getConnectorStates(orgId: string): Promise<ConnectorState[]> {
  try {
    const userRow = await requireUserRow();
    const [org] = await db
      .select()
      .from(orgs)
      .where(and(eq(orgs.id, orgId), eq(orgs.userId, userRow.id)))
      .limit(1);
    if (!org) throw new Error("Organisation not found");
    const rows = await db
      .select()
      .from(toolConnections)
      .where(
        and(
          eq(toolConnections.userId, userRow.id),
          eq(toolConnections.status, "active"),
          or(
            eq(toolConnections.orgId, org.id),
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

export async function startConnect(
  orgId: string,
  slug: string,
): Promise<{ redirectUrl: string }> {
  if (slug === "browserbase") {
    const t = await actionT("errors");
    throw new Error(isBrowserbaseConfigured() ? t("browserbaseActive") : t("browserbaseNeedsKey"));
  }
  if (!isComposioConfigured()) {
    const t = await actionT("errors");
    throw new Error(t("composioNotConfigured"));
  }
  const activeOrg = await requireOwnedOrg(orgId);

  const headerList = await headers();
  const host = headerList.get("host") ?? "localhost:3000";
  const proto = host.startsWith("localhost") ? "http" : "https";
  const callbackUrl = `${proto}://${host}/org/${activeOrg.slug}/integrations?connected=${encodeURIComponent(slug)}`;

  // New connections are always scoped to this org (own Composio profile).
  const redirectUrl = await startToolkitConnect(
    orgComposioKey(activeOrg.id),
    slug,
    callbackUrl,
  );
  return { redirectUrl };
}

export async function completeConnect(
  orgId: string,
  slug: string,
): Promise<{ ok: boolean }> {
  const userRow = await requireUserRow();
  const [org] = await db
    .select()
    .from(orgs)
    .where(and(eq(orgs.id, orgId), eq(orgs.userId, userRow.id)))
    .limit(1);
  if (!org) throw new Error("Organisation not found");
  if (!isComposioConfigured()) {
    const t = await actionT("errors");
    throw new Error(t("composioNotConfigured"));
  }

  const accountId = await resolveConnectedAccountId(
    orgComposioKey(org.id),
    slug,
  );
  if (!accountId) return { ok: false };

  await db
    .insert(toolConnections)
    .values({
      userId: userRow.id,
      orgId: org.id,
      toolSlug: slug,
      composioConnectedAccountId: encryptAccountId(accountId),
      status: "active",
    })
    .onConflictDoUpdate({
      target: [toolConnections.userId, toolConnections.orgId, toolConnections.toolSlug],
      // Must imply the index predicates: org rows = status active AND orgId NOT NULL.
      targetWhere: and(
        eq(toolConnections.status, "active"),
        isNotNull(toolConnections.orgId),
      ),
      set: {
        composioConnectedAccountId: encryptAccountId(accountId),
        status: "active",
      },
    });

  return { ok: true };
}

export async function disconnect(orgId: string, slug: string): Promise<void> {
  const userRow = await requireUserRow();
  const [org] = await db
    .select()
    .from(orgs)
    .where(and(eq(orgs.id, orgId), eq(orgs.userId, userRow.id)))
    .limit(1);
  if (!org) throw new Error("Organisation not found");
  // Revoke the org-scoped row first; if only a legacy shared row exists,
  // revoke that (it was shared across orgs anyway).
  const orgRevoked = await db
    .update(toolConnections)
    .set({ status: "revoked" })
    .where(
      and(
        eq(toolConnections.userId, userRow.id),
        eq(toolConnections.orgId, org.id),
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
