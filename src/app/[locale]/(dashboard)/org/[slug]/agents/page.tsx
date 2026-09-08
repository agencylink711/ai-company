import Link from "next/link";
import { Plus } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { AgentCard } from "@/components/agents/agent-card";
import { buildAgentTree, listAgentsForOrg, requireOrgBySlug } from "@/lib/org-service";

export default async function OrgAgentsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const org = await requireOrgBySlug(slug);
  const t = await getTranslations("agents");
  const agents = await listAgentsForOrg(org.id);
  const visible = agents.filter((a) => a.status !== "archived");
  const archivedCount = agents.length - visible.length;

  const byDepartment = new Map<string, typeof visible>();
  for (const a of visible) {
    const key = a.department || "—";
    const list = byDepartment.get(key) ?? [];
    list.push(a);
    byDepartment.set(key, list);
  }
  const departments = [...byDepartment.keys()].sort();
  const tree = buildAgentTree(visible);
  const withSubordinates = new Set(
    visible.filter((a) => a.parentAgentId).map((a) => a.parentAgentId as string),
  );

  return (
    <main className="flex-1 p-8">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{org.name} · {t("title")}</h1>
          <p className="text-muted-foreground mt-1">
            {visible.length > 0
              ? t("teamCount", { count: visible.length })
              : t("emptyIntro")}
          </p>
        </div>
        <Button asChild>
          <Link href={`/agents/create?org=${slug}`}>
            <Plus className="size-4" /> {t("createAgent")}
          </Link>
        </Button>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-lg border border-dashed p-12 text-center">
          <h2 className="font-medium">{t("noAgentsYet")}</h2>
          <p className="text-muted-foreground mx-auto mt-1 max-w-md text-sm">
            {t("noAgentsDescription")}
          </p>
          <div className="mt-4 flex justify-center gap-2">
            <Button asChild variant="outline">
              <Link href="/templates">{t("browseTemplates")}</Link>
            </Button>
            <Button asChild>
              <Link href={`/agents/create?org=${slug}`}>{t("createAgent")}</Link>
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-8">
          {departments.map((dept) => (
            <section key={dept}>
              <h2 className="text-muted-foreground mb-3 text-xs font-medium uppercase tracking-wide">
                {dept}
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {byDepartment.get(dept)!.map((agent) => (
                  <AgentCard
                    key={agent.id}
                    agent={agent}
                    orgSlug={slug}
                    canHaveSubagents
                  />
                ))}
              </div>
            </section>
          ))}
          {archivedCount > 0 && (
            <p className="text-muted-foreground text-xs">
              {t("archivedCount", { count: archivedCount })}
            </p>
          )}
          <p className="text-muted-foreground text-xs">
            {t("teamTreeHint", { count: tree.length, extra: withSubordinates.size })}
          </p>
        </div>
      )}
    </main>
  );
}
