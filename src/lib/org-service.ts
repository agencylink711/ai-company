import "server-only";

import { and, asc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  agentConfigs,
  departments,
  orgs,
  type AgentConfig,
  type Department,
  type Org,
} from "@/db/schema";
import { getOrCreateDashboardUser } from "@/lib/user-service";

export type OrgSummary = Org & { agentCount: number };

export async function listOrgsForUser(): Promise<OrgSummary[]> {
  const user = await getOrCreateDashboardUser();
  if (user.clerkId === "fallback") return [];
  try {
    const rows = await db
      .select()
      .from(orgs)
      .where(eq(orgs.userId, user.id))
      .orderBy(asc(orgs.createdAt));
    const counts = await db
      .select({ orgId: agentConfigs.orgId })
      .from(agentConfigs)
      .where(eq(agentConfigs.userId, user.id));
    const countByOrg = new Map<string, number>();
    for (const c of counts) {
      countByOrg.set(c.orgId, (countByOrg.get(c.orgId) ?? 0) + 1);
    }
    return rows.map((o) => ({ ...o, agentCount: countByOrg.get(o.id) ?? 0 }));
  } catch {
    return [];
  }
}

/** Org owned by the current user, by slug. Throws when missing → 404-ish. */
export async function requireOrgBySlug(slug: string): Promise<Org> {
  const user = await getOrCreateDashboardUser();
  if (user.clerkId === "fallback") throw new Error("Not signed in");
  const [org] = await db
    .select()
    .from(orgs)
    .where(and(eq(orgs.slug, slug), eq(orgs.userId, user.id)))
    .limit(1);
  if (!org) throw new Error("Organisation not found");
  return org;
}

export async function listAgentsForOrg(orgId: string): Promise<AgentConfig[]> {
  return db
    .select()
    .from(agentConfigs)
    .where(eq(agentConfigs.orgId, orgId))
    .orderBy(asc(agentConfigs.createdAt));
}

export type AgentNode = AgentConfig & { children: AgentNode[] };

/** Roots = agents without parent (or whose parent lives outside this org). */
export function buildAgentTree(agents: AgentConfig[]): AgentNode[] {
  const byId = new Map<string, AgentNode>();
  for (const a of agents) byId.set(a.agentId, { ...a, children: [] });
  const roots: AgentNode[] = [];
  for (const node of byId.values()) {
    const parent = node.parentAgentId ? byId.get(node.parentAgentId) : undefined;
    if (parent) parent.children.push(node);
    else roots.push(node);
  }
  return roots;
}

export function slugifyOrgName(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return base || "org";
}

/** Departments of an org: pinned first (by rank), then creation order. */
export async function listDepartments(orgId: string): Promise<Department[]> {
  return db
    .select()
    .from(departments)
    .where(eq(departments.orgId, orgId))
    .orderBy(
      sql`${departments.pinnedRank} asc nulls last`,
      asc(departments.position),
      asc(departments.createdAt),
    );
}

export async function createDepartment(
  orgId: string,
  name: string,
): Promise<Department> {
  const [{ count }] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(departments)
    .where(eq(departments.orgId, orgId));
  const [row] = await db
    .insert(departments)
    .values({ orgId, name, position: count })
    .returning();
  return row;
}

/**
 * Flatten a hierarchy depth-first (bosses on top, workers beneath their
 * leads) so flat card grids still read top-down.
 */
export function flattenTree(nodes: AgentNode[]): AgentConfig[] {
  const out: AgentConfig[] = [];
  for (const node of nodes) {
    out.push(node);
    out.push(...flattenTree(node.children));
  }
  return out;
}

/** Pinned agents (rank asc) first, then hierarchy order. */
export function orderWithPins(agents: AgentConfig[]): AgentConfig[] {
  const pinned = agents
    .filter((a) => a.pinnedRank !== null)
    .sort((a, b) => (a.pinnedRank ?? 0) - (b.pinnedRank ?? 0));
  const rest = buildAgentTree(agents.filter((a) => a.pinnedRank === null));
  return [...pinned, ...flattenTree(rest)];
}
