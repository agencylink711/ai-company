import "server-only";

import { and, desc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  agentConfigs,
  agentRuns,
  approvals,
  orgs,
  tasks,
  type Org,
} from "@/db/schema";
import { getOrCreateDashboardUser } from "@/lib/user-service";
import { getActiveOrg } from "@/lib/org-context";

export type AgentSummary = {
  total: number;
  active: number;
  archived: number;
};

export type RunSummary = {
  id: string;
  agentName: string;
  status: string;
  startedAt: string | null;
  completedAt: string | null;
};

export type ApprovalSummary = {
  id: string;
  agentId: string;
  summary: string;
  createdAt: string;
};

export type TaskSummary = {
  id: string;
  title: string;
  status: string;
  createdAt: string;
};

export type DashboardData = {
  org: Org | null;
  agentSummary: AgentSummary;
  totalRuns: number;
  recentRuns: RunSummary[];
  pendingApprovals: ApprovalSummary[];
  recentTasks: TaskSummary[];
};

const EMPTY: DashboardData = {
  org: null,
  agentSummary: { total: 0, active: 0, archived: 0 },
  totalRuns: 0,
  recentRuns: [],
  pendingApprovals: [],
  recentTasks: [],
};

export async function getDashboardData(): Promise<DashboardData> {
  const user = await getOrCreateDashboardUser();
  if (user.clerkId === "fallback") return EMPTY;

  try {
    // Follow the org switcher (cookie), not the newest org. The first screen
    // after login must match the organisation the user is actually working in.
    const active = await getActiveOrg();
    if (!active) return EMPTY;
    const [orgRow] = await db
      .select()
      .from(orgs)
      .where(and(eq(orgs.id, active.id), eq(orgs.userId, user.id)))
      .limit(1);
    if (!orgRow) return EMPTY;
    return await getOrgDashboardData(orgRow);
  } catch {
    return EMPTY;
  }
}

/** Org-scoped ops overview: agents, runs and approvals for one organisation. */
export async function getOrgDashboardData(org: Org): Promise<DashboardData> {
  const user = await getOrCreateDashboardUser();
  if (user.clerkId === "fallback") return EMPTY;

  try {
    const agentRows = await db
      .select({ status: agentConfigs.status, count: sql<number>`count(*)::int` })
      .from(agentConfigs)
      .where(eq(agentConfigs.orgId, org.id))
      .groupBy(agentConfigs.status);

    const agentSummary = agentRows.reduce<AgentSummary>(
      (acc, r) => {
        acc.total += r.count;
        if (r.status === "archived") acc.archived += r.count;
        else acc.active += r.count;
        return acc;
      },
      { total: 0, active: 0, archived: 0 },
    );

    const [{ n: totalRuns }] = await db
      .select({ n: sql<number>`count(*)::int` })
      .from(agentRuns)
      .innerJoin(agentConfigs, eq(agentRuns.agentId, agentConfigs.agentId))
      .where(eq(agentConfigs.orgId, org.id));

    const runRows = await db
      .select({
        id: agentRuns.id,
        status: agentRuns.status,
        startedAt: agentRuns.startedAt,
        completedAt: agentRuns.completedAt,
        agentName: agentConfigs.name,
      })
      .from(agentRuns)
      .innerJoin(agentConfigs, eq(agentRuns.agentId, agentConfigs.agentId))
      .where(eq(agentConfigs.orgId, org.id))
      .orderBy(desc(agentRuns.createdAt))
      .limit(10);

    const approvalRows = await db
      .select({
        id: approvals.id,
        agentId: approvals.agentId,
        summary: approvals.summary,
        createdAt: approvals.createdAt,
      })
      .from(approvals)
      .where(and(eq(approvals.orgId, org.id), eq(approvals.status, "pending")))
      .orderBy(desc(approvals.createdAt))
      .limit(5);

    const taskRows = await db
      .select({
        id: tasks.id,
        title: tasks.title,
        status: tasks.status,
        createdAt: tasks.createdAt,
      })
      .from(tasks)
      .where(eq(tasks.orgId, org.id))
      .orderBy(desc(tasks.createdAt))
      .limit(5);

    return {
      org,
      agentSummary,
      totalRuns,
      recentRuns: runRows.map((r) => ({
        id: r.id,
        agentName: r.agentName,
        status: r.status,
        startedAt: r.startedAt?.toISOString() ?? null,
        completedAt: r.completedAt?.toISOString() ?? null,
      })),
      pendingApprovals: approvalRows.map((a) => ({
        id: a.id,
        agentId: a.agentId,
        summary: a.summary,
        createdAt: a.createdAt.toISOString(),
      })),
      recentTasks: taskRows.map((t) => ({
        id: t.id,
        title: t.title,
        status: t.status,
        createdAt: t.createdAt.toISOString(),
      })),
    };
  } catch {
    return { org, agentSummary: { total: 0, active: 0, archived: 0 }, totalRuns: 0, recentRuns: [], pendingApprovals: [], recentTasks: [] };
  }
}
