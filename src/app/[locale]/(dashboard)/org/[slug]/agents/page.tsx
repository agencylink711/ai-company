import Link from "next/link";
import { Plus } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { eq } from "drizzle-orm";
import { Button } from "@/components/ui/button";
import { EmployeesView } from "@/components/goals/employees-view";
import type { GoalRow } from "@/components/goals/goal-panel";
import { db } from "@/db";
import { shortTermGoals } from "@/db/schema";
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
  const departments = await listDepartments(org.id);
  const goalRows = await db
    .select()
    .from(shortTermGoals)
    .where(eq(shortTermGoals.orgId, org.id));

  const goalsByEmployee: Record<string, GoalRow[]> = {};
  const goalsByDepartment: Record<string, GoalRow[]> = {};
  for (const g of goalRows) {
    const row: GoalRow = {
      id: g.id,
      text: g.text,
      dueDate: g.dueDate,
      done: g.done,
      active: g.active,
    };
    if (g.employeeId) (goalsByEmployee[g.employeeId] ??= []).push(row);
    else if (g.departmentId) (goalsByDepartment[g.departmentId] ??= []).push(row);
  }

  const byDepartment = new Map<string, typeof visible>();
  for (const a of visible) {
    const key = a.department || "";
    const list = byDepartment.get(key) ?? [];
    list.push(a);
    byDepartment.set(key, list);
  }
  const listed = new Set(departments.map((d) => d.name));
  const extras = [...byDepartment.keys()].filter((k) => !listed.has(k));

  const sections = departments
    .map((department) => ({
      department,
      members: orderWithPins(byDepartment.get(department.name) ?? []),
    }))
    .filter((s) => s.members.length > 0);

  const extraSections = extras.map((name) => {
    const department = departments.find((d) => d.name === name);
    return { name, department, members: orderWithPins(byDepartment.get(name) ?? []) };
  });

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
        <EmployeesView
          orgSlug={slug}
          sections={sections}
          extras={extraSections}
          goalsByEmployee={goalsByEmployee}
          goalsByDepartment={goalsByDepartment}
        />
      )}
    </main>
  );
}
