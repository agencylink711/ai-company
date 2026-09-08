import Link from "next/link";
import { Plus } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";
import { AgentCard } from "@/components/agents/agent-card";
import { DepartmentSectionHeader } from "@/components/agents/department-section-header";
import { CreateDepartmentForm } from "@/components/agents/create-department-form";
import {
  listAgentsForOrg,
  listDepartments,
  orderWithPins,
  requireOrgBySlug,
} from "@/lib/org-service";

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
  const departments = await listDepartments(org.id);

  const byDepartment = new Map<string, typeof visible>();
  for (const a of visible) {
    const key = a.department || "";
    const list = byDepartment.get(key) ?? [];
    list.push(a);
    byDepartment.set(key, list);
  }
  const listed = new Set(departments.map((d) => d.name));
  const extras = [...byDepartment.keys()].filter((k) => !listed.has(k));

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

      {visible.length === 0 && departments.length === 0 ? (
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
          {departments.map((dept) => {
            const members = byDepartment.get(dept.name) ?? [];
            if (members.length === 0) return null;
            return (
              <section key={dept.id}>
                <DepartmentSectionHeader
                  orgSlug={slug}
                  name={dept.name}
                  pinnedRank={dept.pinnedRank}
                  agentCount={members.length}
                />
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {orderWithPins(members).map((agent) => (
                    <AgentCard
                      key={agent.id}
                      agent={agent}
                      orgSlug={slug}
                      canHaveSubagents
                    />
                  ))}
                </div>
              </section>
            );
          })}
          {extras.map((dept) => {
            const members = byDepartment.get(dept) ?? [];
            return (
              <section key={dept || "unassigned"}>
                <DepartmentSectionHeader
                  orgSlug={slug}
                  name={dept}
                  pinnedRank={null}
                  agentCount={members.length}
                  unassigned={!dept}
                />
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {orderWithPins(members).map((agent) => (
                    <AgentCard
                      key={agent.id}
                      agent={agent}
                      orgSlug={slug}
                      canHaveSubagents
                    />
                  ))}
                </div>
              </section>
            );
          })}

          <CreateDepartmentForm orgSlug={slug} />

          {archivedCount > 0 && (
            <p className="text-muted-foreground text-xs">
              {t("archivedCount", { count: archivedCount })}
            </p>
          )}
        </div>
      )}
    </main>
  );
}
