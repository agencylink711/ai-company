import "server-only";

import { randomUUID } from "node:crypto";
import { auth, currentUser } from "@clerk/nextjs/server";
import { eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { users, type User } from "@/db/schema";

export type DashboardUser = {
  id: string;
  clerkId: string;
  email: string;
  name: string | null;
  plan: string;
  isSuperuser: boolean;
  agentCredits: number;
  usageCredits: number;
  stripeCustomerId: string | null;
  /** Set when the database is unreachable and this is a synthetic shell user. */
  dbUnavailable?: boolean;
};

const SUPERUSER_EMAILS = new Set(["agencylink711@gmail.com"]);

/** Emails are case-insensitive at every provider (Gmail, Clerk). Never compare raw. */
function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

export function isSuperuserEmail(email: string): boolean {
  return SUPERUSER_EMAILS.has(normalizeEmail(email));
}

/**
 * Resolve the users row for the signed-in Clerk identity.
 *
 * Clerk user IDs are not stable across Clerk account/instance changes. When a
 * new ID signs in with a known email, reuse that email's row instead of
 * inserting a second one — otherwise orgs, agents and connections get orphaned
 * on the old row. Compare emails case-insensitively; Postgres' plain unique
 * index on email is case-sensitive, so "A@mail" and "a@mail" are different rows.
 */
async function resolveUserRow(
  clerkId: string,
  email: string,
  name: string | null,
): Promise<User> {
  const normalized = normalizeEmail(email);
  const superuser = isSuperuserEmail(email);

  const byClerk = await db.select().from(users).where(eq(users.clerkId, clerkId)).limit(1);
  if (byClerk.length > 0) {
    const row = byClerk[0];
    if (superuser && !row.isSuperuser) {
      const [updated] = await db
        .update(users)
        .set({ isSuperuser: true })
        .where(eq(users.id, row.id))
        .returning();
      return updated ?? row;
    }
    return row;
  }

  // New Clerk ID for an existing email: claim the existing row.
  const byEmail = await db
    .select()
    .from(users)
    .where(sql`lower(${users.email}) = ${normalized}`)
    .limit(1);
  if (byEmail.length > 0) {
    const row = byEmail[0];
    const [updated] = await db
      .update(users)
      .set({ clerkId, isSuperuser: row.isSuperuser || superuser })
      .where(eq(users.id, row.id))
      .returning();
    return updated ?? row;
  }

  const [inserted] = await db
    .insert(users)
    .values({ clerkId, email: normalized, name, isSuperuser: superuser })
    .onConflictDoNothing()
    .returning();
  if (inserted) return inserted;

  const [raced] = await db.select().from(users).where(eq(users.clerkId, clerkId)).limit(1);
  if (raced) return raced;
  throw new Error("Failed to provision user row");
}

const FALLBACK_USER: DashboardUser = {
  id: "00000000-0000-0000-0000-000000000000",
  clerkId: "fallback",
  email: "unknown@example.com",
  name: null,
  plan: "free",
  isSuperuser: false,
  agentCredits: 3,
  usageCredits: 200,
  stripeCustomerId: null,
};

/** Like getOrCreateDashboardUser but throws when signed out / no email — for server actions that must persist. */
export async function requireUserRow(): Promise<User> {
  const clerkId = (await auth()).userId;
  if (!clerkId) throw new Error("Not signed in");
  const clerkUser = await currentUser();
  const email = clerkUser?.primaryEmailAddress?.emailAddress;
  if (!email) throw new Error("Clerk account has no email");

  const name =
    [clerkUser?.firstName, clerkUser?.lastName].filter(Boolean).join(" ") || null;

  return resolveUserRow(clerkId, email, name);
}

/**
 * Provision the users row for a guest who pays before signing in.
 * The placeholder Clerk ID is claimed by resolveUserRow when the buyer later
 * signs in with the same email, so credits, orgs and runs stay on one row.
 */
export async function getOrCreateGuestUser(email: string): Promise<User> {
  const normalized = normalizeEmail(email);
  const [existing] = await db
    .select()
    .from(users)
    .where(sql`lower(${users.email}) = ${normalized}`)
    .limit(1);
  if (existing) return existing;

  const [inserted] = await db
    .insert(users)
    .values({
      clerkId: `guest_${randomUUID()}`,
      email: normalized,
      name: null,
      isSuperuser: isSuperuserEmail(normalized),
    })
    .onConflictDoNothing()
    .returning();
  if (inserted) return inserted;

  const [raced] = await db
    .select()
    .from(users)
    .where(sql`lower(${users.email}) = ${normalized}`)
    .limit(1);
  if (!raced) throw new Error("Failed to provision guest user row");
  return raced;
}

export async function getOrCreateDashboardUser(): Promise<DashboardUser> {
  const clerkId = (await auth()).userId;
  if (!clerkId) return FALLBACK_USER;

  const clerkUser = await currentUser();
  const email = clerkUser?.primaryEmailAddress?.emailAddress ?? FALLBACK_USER.email;
  const name = clerkUser ? [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") || null : null;

  try {
    const row = await resolveUserRow(clerkId, email, name);
    return { ...row, name: row.name ?? name };
  } catch {
    // DB unreachable (e.g. missing real DATABASE_URL) — render shell with defaults
    return { ...FALLBACK_USER, clerkId, email, name, dbUnavailable: true };
  }
}
