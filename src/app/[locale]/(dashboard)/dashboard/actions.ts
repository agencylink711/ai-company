"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { approvals, orgs } from "@/db/schema";
import { requireUserRow } from "@/lib/user-service";
import { inngest } from "@/lib/inngest";
import { resumeRun } from "@/lib/run-executor";

export async function decideApproval(
  approvalId: string,
  decision: "approved" | "rejected",
): Promise<void> {
  const user = await requireUserRow();

  const rows = await db
    .select({ approval: approvals, ownerId: orgs.userId })
    .from(approvals)
    .innerJoin(orgs, eq(approvals.orgId, orgs.id))
    .where(eq(approvals.id, approvalId))
    .limit(1);
  const row = rows[0];
  if (!row || row.ownerId !== user.id) {
    throw new Error("Approval not found");
  }

  await db
    .update(approvals)
    .set({ status: decision, decidedAt: new Date() })
    .where(eq(approvals.id, approvalId));

  if (row.approval.runId) {
    try {
      await inngest.send({
        name: "approval/decided",
        data: { runId: row.approval.runId },
      });
    } catch {
      // Local dev without the Inngest dev server: resume directly.
      await resumeRun(row.approval.runId).catch(() => undefined);
    }
  }

  revalidatePath("/dashboard");
}
