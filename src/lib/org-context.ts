import "server-only";

import { cookies } from "next/headers";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { orgs } from "@/db/schema";
import { requireUserRow } from "@/lib/user-service";

export const ACTIVE_ORG_COOKIE = "acr_org";

export type ActiveOrg = {
  id: string;
  slug: string;
  name: string;
};

/**
 * The org the dashboard is currently working on. Source of truth is the
 * `acr_org` cookie (written by the sidebar org switcher and synced by
 * ActiveOrgCookieSync on /org/[slug] pages); falls back to the first org.
 * Returns null only for signed-out/anonymous rendering paths.
 */
export async function getActiveOrg(): Promise<ActiveOrg | null> {
  let userOrgs: (typeof orgs.$inferSelect)[] = [];
  let cookieSlug: string | undefined;
  try {
    const userRow = await requireUserRow();
    userOrgs = await db
      .select()
      .from(orgs)
      .where(eq(orgs.userId, userRow.id))
      .orderBy(asc(orgs.createdAt));
    cookieSlug = (await cookies()).get(ACTIVE_ORG_COOKIE)?.value;
  } catch {
    return null;
  }
  const active =
    (cookieSlug && userOrgs.find((o) => o.slug === cookieSlug)) || userOrgs[0];
  if (!active) return null;
  return { id: active.id, slug: active.slug, name: active.name };
}
