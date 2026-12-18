import { eq } from "drizzle-orm";
import { CompanyView } from "@/components/goals/company-view";
import { db } from "@/db";
import { shortTermGoals } from "@/db/schema";
import { requireOrgBySlug } from "@/lib/org-service";

export default async function OrgCompanyPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const org = await requireOrgBySlug(slug);
  const goals = await db
    .select()
    .from(shortTermGoals)
    .where(eq(shortTermGoals.orgId, org.id));

  return (
    <main className="flex-1 p-8">
      <h1 className="text-2xl font-semibold">{org.name} · Company</h1>
      <p className="text-muted-foreground mt-1">
        The company-level mission and short-term goals. Department and assistant goals live on the Assistants page.
      </p>
      <div className="mt-6 max-w-3xl">
        <CompanyView
          orgSlug={slug}
          name={org.name}
          longTermGoal={org.longTermGoal ?? ""}
          standingObjectives={org.standingObjectives ?? []}
          goals={goals
            .filter((g) => !g.departmentId && !g.employeeId)
            .map((g) => ({ id: g.id, text: g.text, dueDate: g.dueDate, done: g.done, active: g.active }))}
        />
      </div>
    </main>
  );
}
