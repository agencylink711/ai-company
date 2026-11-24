import "server-only";

import { and, eq, sql } from "drizzle-orm";
import { fromZonedTime, toZonedTime } from "date-fns-tz";
import { db } from "@/db";
import { agentConfigs, agentRuns, users, type AgentSchedule } from "@/db/schema";
import { canStartRun } from "@/lib/usage-credits";

/** Interpret wall-clock components in a timezone as a UTC instant. */
function wallToUtc(tz: string, y: number, mo: number, d: number, h: number, mi: number) {
  return fromZonedTime(new Date(Date.UTC(y, mo, d, h, mi)), tz);
}

/** Next occurrence of a schedule strictly after `after`, in the agent's timezone. */
export function nextOccurrence(schedule: AgentSchedule, after: Date): Date | null {
  const tz = schedule.timeZone || "UTC";
  const [h, mi] = (schedule.time ?? "09:00").split(":").map(Number);

  if (schedule.type === "custom") {
    const hours = Number(schedule.frequency.match(/(\d+)\s*hour/i)?.[1]);
    return Number.isFinite(hours) && hours > 0
      ? new Date(after.getTime() + hours * 60 * 60 * 1000)
      : null;
  }

  // Wall-clock date of `after` in the agent's timezone
  const wall = toZonedTime(after, tz);
  const y = wall.getUTCFullYear();
  const mo = wall.getUTCMonth();
  const d = wall.getUTCDate();

  if (schedule.type === "daily") {
    let next = wallToUtc(tz, y, mo, d, h, mi);
    if (next.getTime() <= after.getTime()) {
      next = wallToUtc(tz, y, mo, d + 1, h, mi);
    }
    return next;
  }

  if (schedule.type === "weekly") {
    const targetDow = schedule.dayOfWeek ?? 0;
    const currentDow = wall.getUTCDay();
    let dayOffset = (targetDow - currentDow + 7) % 7;
    let next = wallToUtc(tz, y, mo, d + dayOffset, h, mi);
    if (next.getTime() <= after.getTime()) {
      dayOffset += 7;
      next = wallToUtc(tz, y, mo, d + dayOffset, h, mi);
    }
    return next;
  }

  return null;
}

/** Insert the next scheduled run for an agent if none is pending. */
export async function ensureNextRun(agentId: string): Promise<string | null> {
  const rows = await db
    .select()
    .from(agentConfigs)
    .where(eq(agentConfigs.agentId, agentId))
    .limit(1);
  const agent = rows[0];
  if (!agent || !agent.schedule || agent.status !== "active") return null;

  const pending = await db
    .select({ id: agentRuns.id })
    .from(agentRuns)
    .where(and(eq(agentRuns.agentId, agentId), eq(agentRuns.status, "scheduled")))
    .limit(1);
  if (pending.length > 0) return null;

  const scheduleFor = nextOccurrence(agent.schedule, new Date());
  if (!scheduleFor) return null;

  // Pause new runs at zero credits. The agent's schedule stays intact; a
  // top-up lets the next scheduling pass create the run again.
  const [owner] = await db
    .select({ usageCredits: users.usageCredits, isSuperuser: users.isSuperuser })
    .from(users)
    .where(eq(users.id, agent.userId))
    .limit(1);
  if (!owner) return null;
  if (!canStartRun(owner.usageCredits, owner.isSuperuser)) {
    console.warn(
      `[run-scheduler] agent ${agent.agentId} paused: top up usage credits to resume`,
    );
    return null;
  }

  const inserted = await db
    .insert(agentRuns)
    .values({
      agentId: agent.agentId,
      userId: agent.userId,
      scheduleFor,
      timeZone: agent.schedule.timeZone || "UTC",
      status: "scheduled",
    })
    .returning({ id: agentRuns.id });
  return inserted[0]?.id ?? null;
}

/** Count of scheduled runs pending (for the dashboard). */
export async function countScheduledRuns(userId: string): Promise<number> {
  const rows = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(agentRuns)
    .where(and(eq(agentRuns.userId, userId), eq(agentRuns.status, "scheduled")));
  return rows[0]?.n ?? 0;
}
