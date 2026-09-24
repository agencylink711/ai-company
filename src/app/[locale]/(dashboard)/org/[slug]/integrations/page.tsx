import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import { IntegrationsCatalog } from "@/components/integrations/integrations-catalog";
import { isComposioConfigured } from "@/lib/composio";
import { requireOrgBySlug } from "@/lib/org-service";

export default async function OrgIntegrationsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const t = await getTranslations("integrations");
  const configured = isComposioConfigured();
  const org = await requireOrgBySlug(slug);

  return (
    <main className="flex-1 space-y-6 p-8">
      <div>
        <h1 className="text-2xl font-semibold">
          {t("title")}
          <span className="text-muted-foreground text-lg font-normal"> — {org.name}</span>
        </h1>
        <p className="text-muted-foreground mt-2">
          Connections below belong to {org.name}. Switch the organisation in the
          sidebar to manage its own tools.
        </p>
      </div>
      <Suspense>
        <SharedLegacyBanner />
      </Suspense>
      <Suspense>
        <IntegrationsCatalog
          configured={configured}
          orgId={org.id}
          orgPath={`/org/${org.slug}/integrations`}
        />
      </Suspense>
    </main>
  );
}

async function SharedLegacyBanner() {
  const { db } = await import("@/db");
  const { toolConnections } = await import("@/db/schema");
  const { and, eq, isNull } = await import("drizzle-orm");
  const { requireUserRow } = await import("@/lib/user-service");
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
}
