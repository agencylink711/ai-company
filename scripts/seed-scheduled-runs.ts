import { config } from "dotenv";
config({ path: ".env.local" });

import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { and, eq } from "drizzle-orm";
import { fromZonedTime, toZonedTime } from "date-fns-tz";
import { agentConfigs, agentRuns, orgs, type AgentSchedule } from "../src/db/schema";

/**
 * One-time activation: create the first scheduled run for every active
 * employee that has a schedule, in the /runkilo org. Mirrors ensureNextRun()
 * from src/lib/run-scheduler.ts. Safe to re-run: employees with a pending
 * scheduled run are skipped.
 */
const db = drizzle(postgres(process.env.DATABASE_URL!, { max: 1, prepare: false }));

function nextOccurrence(schedule: AgentSchedule, after: Date): Date | null {
  const tz = schedule.timeZone || "UTC";
  const [h, mi] = (schedule.time ?? "09:00").split(":").map(Number);

  if (schedule.type === "custom") {
    const hours = Number(schedule.frequency.match(/(\d+)\s*hour/i)?.[1]);
    return Number.isFinite(hours) && hours > 0
      ? new Date(after.getTime() + hours * 60 * 60 * 1000)
      : null;
  }

  const wallToUtc = (y: number, mo: number, d: number) =>
    fromZonedTime(new Date(Date.UTC(y, mo, d, h, mi)), tz);

  const wall = toZonedTime(after, tz);
  const y = wall.getUTCFullYear();
  const mo = wall.getUTCMonth();
  const d = wall.getUTCDate();

  if (schedule.type === "daily") {
    let next = wallToUtc(y, mo, d);
    if (next.getTime() <= after.getTime()) next = wallToUtc(y, mo, d + 1);
    return next;
  }

  if (schedule.type === "weekly") {
    const targetDow = schedule.dayOfWeek ?? 0;
    const currentDow = wall.getUTCDay();
    let offset = (targetDow - currentDow + 7) % 7;
    let next = wallToUtc(y, mo, d + offset);
    if (next.getTime() <= after.getTime()) {
      offset += 7;
      next = wallToUtc(y, mo, d + offset);
    }
    return next;
  }

  return null;
}

async function main() {
  const [org] = await db.select().from(orgs).where(eq(orgs.slug, "runkilo")).limit(1);
  if (!org) throw new Error("runkilo org not found");

  const employees = await db
    .select()
    .from(agentConfigs)
    .where(eq(agentConfigs.orgId, org.id));

  let seeded = 0;
  let skipped = 0;
  const now = new Date();

  for (const employee of employees) {
    if (!employee.schedule || employee.status !== "active") continue;

    const pending = await db
      .select({ id: agentRuns.id })
      .from(agentRuns)
      .where(and(eq(agentRuns.agentId, employee.agentId), eq(agentRuns.status, "scheduled")))
      .limit(1);
    if (pending.length > 0) {
      skipped++;
      continue;
    }

    const scheduleFor = nextOccurrence(employee.schedule, now);
    if (!scheduleFor) continue;

    await db.insert(agentRuns).values({
      agentId: employee.agentId,
      userId: employee.userId,
      scheduleFor,
      timeZone: employee.schedule.timeZone || "UTC",
      status: "scheduled",
    });
    seeded++;
    console.log(
      employee.name.padEnd(26),
      employee.schedule.type.padEnd(7),
      employee.schedule.time ?? "-",
      "→",
      scheduleFor.toISOString(),
    );
  }

  const total = await db.select({ n: agentRuns.id }).from(agentRuns);
  console.log(`seeded=${seeded} skipped=${skipped} totalRuns=${total.length}`);
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
