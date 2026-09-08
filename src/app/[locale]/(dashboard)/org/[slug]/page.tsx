import Link from "next/link";
import { Building2, CalendarClock, Network, Plus, Users } from "lucide-react";
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  buildAgentTree,
  listAgentsForOrg,
  requireOrgBySlug,
  type AgentNode,
} from "@/lib/org-service";

const STATUS_STYLE: Record<string, string> = {
  active: "bg-emerald-500/10 text-emerald-600",
  paused: "bg-amber-500/10 text-amber-600",
  archived: "bg-muted text-muted-foreground",
};

function AgentTreeNode({ node, slug }: { node: AgentNode; slug: string }) {
  const t = useTranslations("organisation");
  return (
    <li className="relative pl-4 before:absolute before:left-0 before:top-4 before:h-px before:w-3 before:bg-border">
      <div className="flex flex-wrap items-center gap-2 py-1.5">
        <span className="text-sm font-medium">{node.name}</span>
        <Badge variant="outline" className={STATUS_STYLE[node.status] ?? ""}>
          {node.status}
        </Badge>
        {node.role && (
          <span className="text-muted-foreground text-xs">{node.role}</span>
        )}
        {node.schedule && (
          <span className="text-muted-foreground inline-flex items-center gap-1 text-xs">
            <CalendarClock className="size-3" /> {node.schedule.type}
          </span>
        )}
        {node.status !== "archived" && (
          <Link
            href={`/agents/create?org=${slug}&parent=${node.agentId}`}
            className="text-primary inline-flex items-center gap-1 text-xs hover:underline"
          >
            <Plus className="size-3" /> {t("addSubagent")}
          </Link>
        )}
      </div>
      {node.children.length > 0 && (
        <ul className="border-l border-border">
          {node.children.map((child) => (
            <AgentTreeNode key={child.id} node={child} slug={slug} />
          ))}
        </ul>
      )}
    </li>
  );
}

export default async function OrganisationPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const org = await requireOrgBySlug(slug);
  const t = await getTranslations("organisation");
  const agents = await listAgentsForOrg(org.id);
  const visible = agents.filter((a) => a.status !== "archived");
  const tree = buildAgentTree(visible);
  tree.sort((a, b) => (a.pinnedRank ?? 999) - (b.pinnedRank ?? 999));

  const chart = org.chart ?? { departments: [], reportingLines: [] };

  return (
    <main className="flex-1 space-y-6 p-8">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-semibold">
            <Building2 className="size-6 text-primary" />
            {org.name}
          </h1>
          <p className="text-muted-foreground mt-1 text-sm">
            /{org.slug}
            {org.type ? ` · ${org.type}` : ""}
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline">
            <Link href={`/org/${slug}/agents`}>
              <Users className="size-4" /> {t("viewAgents")}
            </Link>
          </Button>
          {tree.length === 0 ? (
            <Button asChild>
              <Link href={`/templates?org=${slug}`}>
                <Plus className="size-4" /> {t("applyCompanyTemplate")}
              </Link>
            </Button>
          ) : (
            <Button asChild>
              <Link href={`/agents/create?org=${slug}`}>
                <Plus className="size-4" /> {t("hireAgent")}
              </Link>
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{t("departments")}</CardTitle>
          </CardHeader>
          <CardContent>
            {chart.departments.length === 0 ? (
              <p className="text-muted-foreground text-sm">{t("noDepartments")}</p>
            ) : (
              <div className="space-y-3">
                {chart.departments.map((dept) => (
                  <div key={dept.name}>
                    <p className="text-sm font-medium">{dept.name}</p>
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      {dept.roles.map((role) => (
                        <Badge key={role} variant="secondary" className="text-xs">
                          {role}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Network className="size-4 text-primary" />
              {t("teamTree")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {tree.length === 0 ? (
              <div className="space-y-3">
                <p className="text-muted-foreground text-sm">{t("emptyOrgHint")}</p>
                <Button asChild variant="outline" size="sm">
                  <Link href={`/templates?org=${slug}`}>{t("applyCompanyTemplate")}</Link>
                </Button>
              </div>
            ) : (
              <ul>
                {tree.map((node) => (
                  <AgentTreeNode key={node.id} node={node} slug={slug} />
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
