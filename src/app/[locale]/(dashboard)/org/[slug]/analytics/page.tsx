import { and, desc, eq, gte, sql } from "drizzle-orm";
import { db } from "@/db";
import { agentConfigs, agentRuns, approvals, orgs } from "@/db/schema";
import { requireUserRow } from "@/lib/user-service";

export default async function OrgAnalyticsPage({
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

  const weekAgo = new Date();
  weekAgo.setUTCDate(weekAgo.getUTCDate() - 7);

  const [agentCount] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(agentConfigs)
    .where(and(eq(agentConfigs.orgId, org.id), eq(agentConfigs.status, "active")));

  const runStats = await db
    .select({ status: agentRuns.status, n: sql<number>`count(*)::int` })
    .from(agentRuns)
    .innerJoin(agentConfigs, eq(agentConfigs.agentId, agentRuns.agentId))
    .where(eq(agentConfigs.orgId, org.id))
    .groupBy(agentRuns.status);

  const runs7d = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(agentRuns)
    .innerJoin(agentConfigs, eq(agentConfigs.agentId, agentRuns.agentId))
    .where(and(eq(agentConfigs.orgId, org.id), gte(agentRuns.createdAt, weekAgo)));

  const approvalStats = await db
    .select({ status: approvals.status, n: sql<number>`count(*)::int` })
    .from(approvals)
    .where(eq(approvals.orgId, org.id))
    .groupBy(approvals.status);

  const topAgents = await db
    .select({ name: agentConfigs.name, n: sql<number>`count(*)::int` })
    .from(agentRuns)
    .innerJoin(agentConfigs, eq(agentConfigs.agentId, agentRuns.agentId))
    .where(eq(agentConfigs.orgId, org.id))
    .groupBy(agentConfigs.name)
    .orderBy(desc(sql`count(*)`))
    .limit(5);

  const stat = (s: string) => runStats.find((r) => r.status === s)?.n ?? 0;
  const total = runStats.reduce((a, r) => a + r.n, 0);
  const approval = (s: string) => approvalStats.find((r) => r.status === s)?.n ?? 0;

  return (
    <main className="flex-1 space-y-6 p-8">
      <div>
        <h1 className="text-2xl font-semibold">Analytics — {org.name}</h1>
        <p className="text-muted-foreground mt-2 text-sm">
          Assistant work inside this organisation.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Active assistants" value={agentCount?.n ?? 0} />
        <StatCard label="Total runs" value={total} />
        <StatCard label="Runs (7 days)" value={runs7d[0]?.n ?? 0} />
        <StatCard
          label="Success rate"
          value={total ? `${Math.round((stat("completed") / total) * 100)}%` : "—"}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-lg border p-5">
          <p className="mb-3 text-sm font-medium">Runs by status</p>
          <ul className="space-y-1 text-sm">
            <li>Completed: <b>{stat("completed")}</b></li>
            <li>Failed: <b>{stat("failed")}</b></li>
            <li>Awaiting approval: <b>{stat("awaiting_approval")}</b></li>
            <li>Scheduled: <b>{stat("scheduled")}</b></li>
          </ul>
        </div>
        <div className="rounded-lg border p-5">
          <p className="mb-3 text-sm font-medium">Approvals</p>
          <ul className="space-y-1 text-sm">
            <li>Pending: <b>{approval("pending")}</b></li>
            <li>Approved: <b>{approval("approved")}</b></li>
            <li>Rejected: <b>{approval("rejected")}</b></li>
          </ul>
        </div>
      </div>

      {topAgents.length > 0 && (
        <div className="rounded-lg border p-5">
          <p className="mb-3 text-sm font-medium">Most active assistants</p>
          <ul className="space-y-1 text-sm">
            {topAgents.map((a) => (
              <li key={a.name} className="flex justify-between">
                <span>{a.name}</span>
                <span className="text-muted-foreground">{a.n} runs</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </main>
  );
}

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-lg border p-5">
      <p className="text-muted-foreground text-xs">{label}</p>
      <p className="mt-1 text-2xl font-semibold">{value}</p>
    </div>
  );
}