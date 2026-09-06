import "server-only";

import { and, desc, eq, ne } from "drizzle-orm";
import { db } from "@/db";
import { agentConfigs, type AgentConfig } from "@/db/schema";
import { getOrCreateDashboardUser } from "@/lib/user-service";

export async function listAgentsForUser(): Promise<AgentConfig[]> {
  const user = await getOrCreateDashboardUser();
  if (user.clerkId === "fallback") return [];
  try {
    return await db
      .select()
      .from(agentConfigs)
      .where(eq(agentConfigs.userId, user.id))
      .orderBy(desc(agentConfigs.createdAt));
  } catch {
    return [];
  }
}

export async function countActiveAgents(): Promise<number> {
  const user = await getOrCreateDashboardUser();
  if (user.clerkId === "fallback") return 0;
  try {
    const rows = await db
      .select({ id: agentConfigs.id })
      .from(agentConfigs)
      .where(and(eq(agentConfigs.userId, user.id), ne(agentConfigs.status, "archived")));
    return rows.length;
  } catch {
    return 0;
  }
}
