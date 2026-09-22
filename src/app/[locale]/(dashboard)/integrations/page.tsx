import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { IntegrationsCatalog } from "@/components/integrations/integrations-catalog";
import { isComposioConfigured } from "@/lib/composio";
import { getActiveOrg } from "@/lib/org-context";

export default async function IntegrationsPage() {
  const t = await getTranslations("integrations");
  const configured = isComposioConfigured();
  const activeOrg = await getActiveOrg();

  return (
    <main className="flex-1 space-y-6 p-8">
      <div>
        <h1 className="text-2xl font-semibold">
          {t("title")}
          {activeOrg && (
            <span className="text-muted-foreground text-lg font-normal"> — {activeOrg.name}</span>
          )}
        </h1>
        <p className="text-muted-foreground mt-2">
          {activeOrg
            ? `Connections below belong to ${activeOrg.name}. Switch the organisation in the sidebar to manage its own tools.`
            : t("subtitle")}
        </p>
      </div>
      <SharedLegacyBanner />
      <Suspense>
        <IntegrationsCatalog configured={configured} />
      </Suspense>
    </main>
  );
}

async function SharedLegacyBanner() {
  const { db } = await import("@/db");
  const { toolConnections } = await import("@/db/schema");
  const { and, eq, isNull } = await import("drizzle-orm");
  const { requireUserRow } = await import("@/lib/user-service");
  try {
    const userRow = await requireUserRow();
    const legacy = await db
      .select({ id: toolConnections.id })
      .from(toolConnections)
      .where(
        and(
          eq(toolConnections.userId, userRow.id),
          eq(toolConnections.status, "active"),
          isNull(toolConnections.orgId),
        ),
      );
    if (legacy.length === 0) return null;
    return (
      <div className="rounded-md border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
        <p className="font-medium">Legacy shared connections ({legacy.length})</p>
        <p className="mt-1">
          Connections marked &ldquo;shared&rdquo; were created before
          per-organisation scoping and stay usable in every organisation. To
          scope a tool to this organisation only, connect it again here, then
          disconnect the shared one.
        </p>
      </div>
    );
  } catch {
    return null;
  }
}