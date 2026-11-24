"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { db } from "@/db";
import { approvals, orgs, users } from "@/db/schema";
import { requireUserRow } from "@/lib/user-service";
import { inngest } from "@/lib/inngest";
import { resumeRun } from "@/lib/run-executor";
import { actionT } from "@/lib/action-i18n";
import { locales } from "@/i18n/routing";
import { slugifyOrgName } from "@/lib/org-service";
import { orgLimitFor } from "@/lib/pricing";

export async function createOrg(
  name: string,
  type?: string,
): Promise<{ slug: string }> {
  const trimmed = name.trim();
  if (!trimmed) {
    const t = await actionT("errors");
    throw new Error(t("orgNameRequired"));
  }
  const user = await requireUserRow();

  const orgLimit = orgLimitFor(user.plan, user.isSuperuser);
  if (Number.isFinite(orgLimit)) {
    const owned = await db
      .select({ id: orgs.id })
      .from(orgs)
      .where(eq(orgs.userId, user.id));
    if (owned.length >= orgLimit) {
      const t = await actionT("errors");
      throw new Error(t("orgLimitReached", { limit: orgLimit, plan: user.plan }));
    }
  }

  const base = slugifyOrgName(trimmed);
  const existing = await db
    .select({ slug: orgs.slug })
    .from(orgs)
    .where(eq(orgs.slug, base));
  const slug = existing.length > 0 ? `${base}-${Date.now().toString(36)}` : base;

  const [org] = await db
    .insert(orgs)
    .values({
      userId: user.id,
      name: trimmed,
      type: type ?? null,
      slug,
      chart: { departments: [], reportingLines: [] },
    })
    .returning();

  revalidatePath("/dashboard");
  return { slug: org.slug };
}

export async function setLocale(locale: string): Promise<void> {
  if (!locales.includes(locale as (typeof locales)[number])) {
    throw new Error("Unsupported locale");
  }
  const user = await requireUserRow();
  await db.update(users).set({ locale }).where(eq(users.id, user.id));
}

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
    const t = await actionT("errors");
    throw new Error(t("approvalNotFound"));
  }

  await db
    .update(approvals)
    .set({ status: decision, decidedAt: new Date() })
    .where(eq(approvals.id, approvalId));

  if (row.approval.runId) {
    if (!process.env.INNGEST_EVENT_KEY) {
      // No Inngest configured (e.g. Vercel Cron path) — resume in-process.
      await resumeRun(row.approval.runId).catch(() => undefined);
    } else {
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
  }

  revalidatePath("/dashboard");
}
