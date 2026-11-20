import { auth, currentUser } from "@clerk/nextjs/server";
import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  users,
  orgs,
  agentConfigs,
  agentRuns,
  toolConnections,
  creditLedger,
} from "@/db/schema";

/**
 * TEMPORARY one-shot repair: collapse duplicate users rows created before
 * identity reconciliation was case-insensitive. Delete after verification.
 */
const TARGET = "agencylink711@gmail.com";

async function guard(): Promise<{ clerkId: string } | Response> {
  const clerkId = (await auth()).userId;
  if (!clerkId) return new Response("Unauthorized", { status: 401 });
  const email = (await currentUser())?.primaryEmailAddress?.emailAddress;
  if (!email || email.trim().toLowerCase() !== TARGET) {
    return new Response("Forbidden", { status: 403 });
  }
  return { clerkId };
}

async function matchingUsers() {
  return db.select().from(users).where(sql`lower(${users.email}) = ${TARGET}`);
}

async function childCounts(userId: string) {
  const [org] = await db.select({ n: sql<number>`count(*)::int` }).from(orgs).where(eq(orgs.userId, userId));
  const [agents] = await db.select({ n: sql<number>`count(*)::int` }).from(agentConfigs).where(eq(agentConfigs.userId, userId));
  const [conns] = await db.select({ n: sql<number>`count(*)::int` }).from(toolConnections).where(eq(toolConnections.userId, userId));
  return { orgs: org?.n ?? 0, agents: agents?.n ?? 0, connections: conns?.n ?? 0 };
}

export async function GET() {
  const g = await guard();
  if (g instanceof Response) return g;
  try {
    const rows = await matchingUsers();
    const detail = [];
    for (const r of rows) detail.push({ ...r, children: await childCounts(r.id) });
    return Response.json({ clerkId: g.clerkId, rows: detail }, { headers: { "cache-control": "no-store" } });
  } catch (e) {
    const err = e as Error & { cause?: Error };
    return Response.json({ error: err.message, cause: err.cause?.message }, { status: 500 });
  }
}

export async function POST() {
  const g = await guard();
  if (g instanceof Response) return g;
  try {
    const rows = await matchingUsers();
    if (rows.length === 0) return Response.json({ error: "No matching user rows" }, { status: 404 });

    // Keep the row owned by the current Clerk identity so no clerkId swap is needed.
    const canonical = rows.find((r) => r.clerkId === g.clerkId) ?? rows[0];
    const duplicates = rows.filter((r) => r.id !== canonical.id);
    const moved: Record<string, unknown>[] = [];

    for (const dup of duplicates) {
      const before = await childCounts(dup.id);

      await db.update(orgs).set({ userId: canonical.id }).where(eq(orgs.userId, dup.id));
      await db.update(agentConfigs).set({ userId: canonical.id }).where(eq(agentConfigs.userId, dup.id));
      await db.update(agentRuns).set({ userId: canonical.id }).where(eq(agentRuns.userId, dup.id));
      await db.update(creditLedger).set({ userId: canonical.id }).where(eq(creditLedger.userId, dup.id));

      const conns = await db.select().from(toolConnections).where(eq(toolConnections.userId, dup.id));
      let connectionsMoved = 0;
      for (const c of conns) {
        try {
          await db.update(toolConnections).set({ userId: canonical.id }).where(eq(toolConnections.id, c.id));
          connectionsMoved++;
        } catch {
          // Conflicts with an existing canonical connection: drop the redundant row.
          await db.delete(toolConnections).where(eq(toolConnections.id, c.id));
        }
      }
      await db.delete(users).where(eq(users.id, dup.id));
      moved.push({ from: dup.id, email: dup.email, before, connectionsMoved });
    }

    const [final] = await db
      .update(users)
      .set({ clerkId: g.clerkId, email: TARGET, isSuperuser: true })
      .where(eq(users.id, canonical.id))
      .returning();

    // DB-level guard against future case-variant duplicates.
    let uniqueIndex = "ok";
    try {
      await db.execute(sql`CREATE UNIQUE INDEX IF NOT EXISTS users_email_lower_uq ON users (lower(email))`);
    } catch (e) {
      uniqueIndex = (e as Error).message;
    }

    return Response.json(
      { canonical: final, moved, uniqueIndex, children: await childCounts(canonical.id) },
      { headers: { "cache-control": "no-store" } },
    );
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 500 });
  }
}
