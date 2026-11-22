import "server-only";

import { and, desc, eq, gte, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  agentConfigs,
  agentRuns,
  approvals,
  creditLedger,
  orgs,
  shortTermGoals,
} from "@/db/schema";

export const INTERNAL_STATS_SLUG = "internal_stats";

export type StatsSection =
  | "overview"
  | "runs"
  | "approvals"
  | "credits"
  | "orgs"
  | "goals";

/**
 * Read-only, org-scoped facts for scheduled employees. Server-managed: it
 * needs no OAuth and is always available. Every query is filtered by the
 * employee's own userId/orgId so one org can never see another org's data.
 */
export async function getInternalStats(
  userId: string,
  orgId: string,
  section: StatsSection,
): Promise<Record<string, unknown>> {
  const since24h = new Date(Date.now() - 24 * 60 * 60 * 1000);

  if (section === "overview") {
    const [employees] = await db
      .select({ n: sql<number>`count(*)::int` })
      .from(agentConfigs)
      .where(and(eq(agentConfigs.userId, userId), eq(agentConfigs.orgId, orgId)));
    const runs = await db
      .select({ status: agentRuns.status, n: sql<number>`count(*)::int` })
      .from(agentRuns)
      .where(and(eq(agentRuns.userId, userId), gte(agentRuns.createdAt, since24h)))
      .groupBy(agentRuns.status);
    const [pending] = await db
      .select({ n: sql<number>`count(*)::int` })
      .from(approvals)
      .where(and(eq(approvals.orgId, orgId), eq(approvals.status, "pending")));
    const [goals] = await db
      .select({ n: sql<number>`count(*)::int` })
      .from(shortTermGoals)
      .where(and(eq(shortTermGoals.orgId, orgId), eq(shortTermGoals.done, false)));
    return {
      scope: { orgId, userId },
      activeEmployees: employees?.n ?? 0,
      runsLast24h: Object.fromEntries(runs.map((r) => [r.status, r.n])),
      pendingApprovals: pending?.n ?? 0,
      openShortTermGoals: goals?.n ?? 0,
      generatedAt: new Date().toISOString(),
    };
  }

  if (section === "runs") {
    const rows = await db
      .select({
        employee: agentConfigs.name,
        status: agentRuns.status,
        scheduleFor: agentRuns.scheduleFor,
        startedAt: agentRuns.startedAt,
        completedAt: agentRuns.completedAt,
        preview: sql<string>`left(coalesce(${agentRuns.output}->>'markdown',''), 160)`,
      })
      .from(agentRuns)
      .innerJoin(agentConfigs, eq(agentRuns.agentId, agentConfigs.agentId))
      .where(and(eq(agentRuns.userId, userId), eq(agentConfigs.orgId, orgId)))
      .orderBy(desc(agentRuns.createdAt))
      .limit(10);
    return { runs: rows };
  }

  if (section === "approvals") {
    const rows = await db
      .select({
        summary: approvals.summary,
        status: approvals.status,
        createdAt: approvals.createdAt,
        decidedAt: approvals.decidedAt,
      })
      .from(approvals)
      .where(eq(approvals.orgId, orgId))
      .orderBy(desc(approvals.createdAt))
      .limit(10);
    return { approvals: rows };
  }

  if (section === "credits") {
    const rows = await db
      .select({
        reason: creditLedger.reason,
        delta: creditLedger.delta,
        createdAt: creditLedger.createdAt,
      })
      .from(creditLedger)
      .where(eq(creditLedger.userId, userId))
      .orderBy(desc(creditLedger.createdAt))
      .limit(10);
    const [sum] = await db
      .select({ total: sql<number>`coalesce(sum(${creditLedger.delta}),0)::int` })
      .from(creditLedger)
      .where(eq(creditLedger.userId, userId));
    return { ledgerEntries: rows, lifetimeDelta: sum?.total ?? 0 };
  }

  if (section === "orgs") {
    const rows = await db
      .select({
        slug: orgs.slug,
        name: orgs.name,
        employees: sql<number>`(select count(*)::int from ${agentConfigs} where ${agentConfigs.orgId} = ${orgs.id})`,
      })
      .from(orgs)
      .where(eq(orgs.userId, userId));
    return { orgs: rows };
  }

  const rows = await db
    .select({
      text: shortTermGoals.text,
      dueDate: shortTermGoals.dueDate,
      done: shortTermGoals.done,
    })
    .from(shortTermGoals)
    .where(eq(shortTermGoals.orgId, orgId))
    .orderBy(shortTermGoals.position)
    .limit(20);
  return { shortTermGoals: rows };
}
