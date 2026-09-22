import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { agentConfigs, orgTemplates, orgs } from "@/db/schema";
import { requireUserRow } from "@/lib/user-service";
import { OrgSettingsForm } from "./org-settings-form";

export default async function OrgSettingsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const userRow = await requireUserRow();
  const [org] = await db
    .select()
    .from(orgs)
    .where(and(eq(orgs.slug, slug), eq(orgs.userId, userRow.id)))
    .limit(1);

  if (!org) {
    return (
      <main className="flex-1 p-8">
        <p className="text-muted-foreground">Organisation not found.</p>
      </main>
    );
  }

  const [agentCountRow] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(agentConfigs)
    .where(and(eq(agentConfigs.orgId, org.id), eq(agentConfigs.status, "active")));

  let templateName: string | null = null;
  if (org.orgTemplateId) {
    const [tpl] = await db
      .select({ name: orgTemplates.name })
      .from(orgTemplates)
      .where(eq(orgTemplates.id, org.orgTemplateId))
      .limit(1);
    templateName = tpl?.name ?? null;
  }

  return (
    <main className="flex-1 space-y-6 p-8">
      <div>
        <h1 className="text-2xl font-semibold">Organisation settings</h1>
        <p className="text-muted-foreground mt-2 text-sm">
          Settings for {org.name} — plan and billing live in account Settings.
        </p>
      </div>

      <OrgSettingsForm
        slug={org.slug}
        initialName={org.name}
        type={org.type ?? null}
        agentCount={agentCountRow?.n ?? 0}
        templateName={templateName}
        createdAt={org.createdAt.toISOString()}
      />
    </main>
  );
}