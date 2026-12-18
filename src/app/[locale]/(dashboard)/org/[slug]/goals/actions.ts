"use server";

import { revalidatePath } from "next/cache";
import { and, asc, eq, isNull, ne, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  agentConfigs,
  agentRuns,
  departments,
  orgs,
  shortTermGoals,
} from "@/db/schema";
import { requireUserRow } from "@/lib/user-service";

async function ownedOrg(slug: string) {
  const userRow = await requireUserRow();
  const [org] = await db
    .select()
    .from(orgs)
    .where(and(eq(orgs.slug, slug), eq(orgs.userId, userRow.id)))
    .limit(1);
  if (!org) throw new Error("Organisation not found");
  return { userRow, org };
}

function tidyList(values: string[] | undefined): string[] {
  return (values ?? [])
    .map((v) => v.trim())
    .filter(Boolean)
    .slice(0, 12)
    .map((v) => v.slice(0, 300));
}

export async function updateCompanyGoals(
  slug: string,
  patch: { longTermGoal?: string | null; standingObjectives?: string[] },
): Promise<void> {
  const { org } = await ownedOrg(slug);
  await db
    .update(orgs)
    .set({
      longTermGoal: patch.longTermGoal?.trim() || null,
      standingObjectives: tidyList(patch.standingObjectives),
    })
    .where(eq(orgs.id, org.id));
  revalidatePath(`/org/${slug}/company`);
}

export async function updateDepartmentGoals(
  slug: string,
  departmentId: string,
  patch: { longTermGoal?: string | null; standingObjectives?: string[] },
): Promise<void> {
  const { org } = await ownedOrg(slug);
  const [dept] = await db
    .select()
    .from(departments)
    .where(and(eq(departments.id, departmentId), eq(departments.orgId, org.id)))
    .limit(1);
  if (!dept) throw new Error("Department not found");
  await db
    .update(departments)
    .set({
      longTermGoal: patch.longTermGoal?.trim() || null,
      standingObjectives: tidyList(patch.standingObjectives),
    })
    .where(eq(departments.id, departmentId));
  revalidatePath(`/org/${slug}/agents`);
}

export type GoalScope =
  | { level: "company" }
  | { level: "department"; departmentId: string }
  | { level: "employee"; employeeId: string };

export async function addShortTermGoal(
  slug: string,
  scope: GoalScope,
  input: { text: string; dueDate?: string | null },
): Promise<void> {
  const { org } = await ownedOrg(slug);
  const text = input.text.trim().slice(0, 500);
  if (!text) throw new Error("Goal text required");

  let departmentId: string | null = null;
  let employeeId: string | null = null;

  if (scope.level === "department") {
    const [dept] = await db
      .select({ id: departments.id })
      .from(departments)
      .where(and(eq(departments.id, scope.departmentId), eq(departments.orgId, org.id)))
      .limit(1);
    if (!dept) throw new Error("Department not found");
    departmentId = dept.id;
  }
  if (scope.level === "employee") {
    const [employee] = await db
      .select({ id: agentConfigs.id })
      .from(agentConfigs)
      .where(and(eq(agentConfigs.id, scope.employeeId), eq(agentConfigs.orgId, org.id)))
      .limit(1);
    if (!employee) throw new Error("Assistant not found");
    employeeId = employee.id;
  }

  const [{ n }] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(shortTermGoals)
    .where(eq(shortTermGoals.orgId, org.id));

  await db.insert(shortTermGoals).values({
    orgId: org.id,
    departmentId,
    employeeId,
    text,
    dueDate: input.dueDate || null,
    position: n ?? 0,
  });
  revalidateGoalPaths(slug);
}

/**
 * Make one employee goal the active work item and queue a run for it.
 * Only one goal per employee can be active (DB partial unique index).
 */
export async function activateShortTermGoal(
  slug: string,
  goalId: string,
): Promise<void> {
  const { org } = await ownedOrg(slug);
  const [goal] = await db
    .select()
    .from(shortTermGoals)
    .where(and(eq(shortTermGoals.id, goalId), eq(shortTermGoals.orgId, org.id)))
    .limit(1);
  if (!goal || !goal.employeeId) throw new Error("Only assistant goals can be activated");

  const [employee] = await db
    .select()
    .from(agentConfigs)
    .where(and(eq(agentConfigs.id, goal.employeeId), eq(agentConfigs.orgId, org.id)))
    .limit(1);
  if (!employee || employee.status !== "active") throw new Error("Assistant is not active");

  // Deactivate first so the partial unique index never sees two active rows.
  await db
    .update(shortTermGoals)
    .set({ active: false })
    .where(
      and(
        eq(shortTermGoals.orgId, org.id),
        eq(shortTermGoals.employeeId, goal.employeeId),
        eq(shortTermGoals.active, true),
        ne(shortTermGoals.id, goalId),
      ),
    );
  await db
    .update(shortTermGoals)
    .set({ active: true, done: false })
    .where(eq(shortTermGoals.id, goalId));

  const live = await db
    .select({ id: agentRuns.id })
    .from(agentRuns)
    .where(
      and(
        eq(agentRuns.goalId, goalId),
        sql`${agentRuns.status} in ('queued','running','scheduled','awaiting_approval')`,
      ),
    )
    .limit(1);
  if (live.length === 0) {
    await db.insert(agentRuns).values({
      agentId: employee.agentId,
      userId: employee.userId,
      goalId,
      scheduleFor: new Date(),
      timeZone: employee.schedule?.timeZone ?? "UTC",
      status: "scheduled",
    });
  }
  revalidateGoalPaths(slug);
}

export async function deactivateShortTermGoal(
  slug: string,
  goalId: string,
): Promise<void> {
  const { org } = await ownedOrg(slug);
  await db
    .update(shortTermGoals)
    .set({ active: false })
    .where(and(eq(shortTermGoals.id, goalId), eq(shortTermGoals.orgId, org.id)));
  revalidateGoalPaths(slug);
}

export async function updateShortTermGoal(
  slug: string,
  goalId: string,
  patch: { text?: string; dueDate?: string | null; done?: boolean },
): Promise<void> {
  const { org } = await ownedOrg(slug);
  await db
    .update(shortTermGoals)
    .set({
      ...(patch.text !== undefined ? { text: patch.text.trim().slice(0, 500) } : {}),
      ...(patch.dueDate !== undefined ? { dueDate: patch.dueDate || null } : {}),
      ...(patch.done !== undefined ? { done: patch.done, active: patch.done ? false : undefined } : {}),
    })
    .where(and(eq(shortTermGoals.id, goalId), eq(shortTermGoals.orgId, org.id)));
  revalidateGoalPaths(slug);
}

export async function deleteShortTermGoal(slug: string, goalId: string): Promise<void> {
  const { org } = await ownedOrg(slug);
  await db
    .delete(shortTermGoals)
    .where(and(eq(shortTermGoals.id, goalId), eq(shortTermGoals.orgId, org.id)));
  revalidateGoalPaths(slug);
}

function revalidateGoalPaths(slug: string) {
  revalidatePath(`/org/${slug}/company`);
  revalidatePath(`/org/${slug}/agents`);
}

export async function listShortTermGoals(
  slug: string,
  scope: GoalScope,
) {
  const { org } = await ownedOrg(slug);
  const conditions = [eq(shortTermGoals.orgId, org.id)];
  if (scope.level === "company") {
    conditions.push(isNull(shortTermGoals.departmentId), isNull(shortTermGoals.employeeId));
  } else if (scope.level === "department") {
    conditions.push(eq(shortTermGoals.departmentId, scope.departmentId));
  } else {
    conditions.push(eq(shortTermGoals.employeeId, scope.employeeId));
  }
  return db
    .select()
    .from(shortTermGoals)
    .where(and(...conditions))
    .orderBy(asc(shortTermGoals.position), asc(shortTermGoals.createdAt));
}
