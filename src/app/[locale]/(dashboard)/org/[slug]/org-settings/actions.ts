"use server";

import { revalidatePath } from "next/cache";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { orgs } from "@/db/schema";
import { requireUserRow } from "@/lib/user-service";

export async function updateOrgSettings(
  slug: string,
  patch: { name?: string },
): Promise<{ ok: boolean }> {
  const userRow = await requireUserRow();
  const name = patch.name?.trim();
  if (!name || name.length > 255) return { ok: false };

  await db
    .update(orgs)
    .set({ name })
    .where(and(eq(orgs.slug, slug), eq(orgs.userId, userRow.id)));

  revalidatePath(`/org/${slug}/org-settings`);
  return { ok: true };
}