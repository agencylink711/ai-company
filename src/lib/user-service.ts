import "server-only";

import { auth, currentUser } from "@clerk/nextjs/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users, type User } from "@/db/schema";

export type DashboardUser = {
  id: string;
  clerkId: string;
  email: string;
  name: string | null;
  plan: string;
  agentCredits: number;
  usageCredits: number;
};

const FALLBACK_USER: DashboardUser = {
  id: "00000000-0000-0000-0000-000000000000",
  clerkId: "fallback",
  email: "unknown@example.com",
  name: null,
  plan: "free",
  agentCredits: 3,
  usageCredits: 200,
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

  const existing = await db.select().from(users).where(eq(users.clerkId, clerkId)).limit(1);
  if (existing.length > 0) return existing[0];

  const inserted = await db
    .insert(users)
    .values({ clerkId, email, name })
    .onConflictDoNothing()
    .returning();
  if (inserted.length > 0) return inserted[0];

  const raced = await db.select().from(users).where(eq(users.clerkId, clerkId)).limit(1);
  if (raced.length === 0) throw new Error("Failed to provision user row");
  return raced[0];
}

export async function getOrCreateDashboardUser(): Promise<DashboardUser> {
  const clerkId = (await auth()).userId;
  if (!clerkId) return FALLBACK_USER;

  const clerkUser = await currentUser();
  const email = clerkUser?.primaryEmailAddress?.emailAddress ?? FALLBACK_USER.email;
  const name = clerkUser ? [clerkUser.firstName, clerkUser.lastName].filter(Boolean).join(" ") || null : null;

  try {
    const existing = await db.select().from(users).where(eq(users.clerkId, clerkId)).limit(1);
    if (existing.length > 0) {
      const row = existing[0];
      return { ...row, name: row.name ?? name };
    }

    const inserted = await db
      .insert(users)
      .values({ clerkId, email, name })
      .onConflictDoNothing()
      .returning();
    if (inserted.length > 0) return inserted[0];

    const raced = await db.select().from(users).where(eq(users.clerkId, clerkId)).limit(1);
    return raced[0] ?? { ...FALLBACK_USER, clerkId };
  } catch {
    // DB unreachable (e.g. missing real DATABASE_URL) — render shell with defaults
    return { ...FALLBACK_USER, clerkId, email, name };
  }
}
