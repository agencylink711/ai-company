import { eq, sql } from "drizzle-orm";
import { creditLedger, users } from "@/db/schema";

/** Flat per-run usage cost. Token-based pricing can replace this later. */
export const RUN_USAGE_COST = 10;

/** A run needs a full credit block, unless the owner has unlimited credits. */
export function canStartRun(usageCredits: number, isSuperuser: boolean): boolean {
  return isSuperuser || usageCredits >= RUN_USAGE_COST;
}

/**
 * Debit one completed run. The decrement and its ledger row share one
 * transaction: a ledger failure rolls back the decrement, so credits are never
 * moved without a matching ledger entry.
 *
 * `@/db` is imported lazily so this module's pure policy stays importable from
 * unit tests, which run without a DATABASE_URL.
 */
export async function debitRun(userId: string, runId: string): Promise<void> {
  const { db } = await import("@/db");

  await db.transaction(async (tx) => {
    const [updated] = await tx
      .update(users)
      .set({ usageCredits: sql`${users.usageCredits} - ${RUN_USAGE_COST}` })
      .where(eq(users.id, userId))
      .returning({ id: users.id });
    if (!updated) throw new Error(`Usage debit: user ${userId} not found`);

    await tx.insert(creditLedger).values({
      userId,
      delta: -RUN_USAGE_COST,
      reason: "agent_run_usage",
      metadata: { runId },
    });
  });
}
