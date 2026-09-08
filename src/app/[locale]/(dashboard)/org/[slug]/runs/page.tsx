import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { agentConfigs, agentRuns, type RunStep } from "@/db/schema";
import { getTranslations } from "next-intl/server";
import { getOrCreateDashboardUser } from "@/lib/user-service";
import { RunList } from "@/components/runs/run-list";
import type { RunOutput } from "@/db/schema";

export type RunRowView = {
  id: string;
  agentName: string;
  agentId: string;
  status: string;
  scheduleFor: string;
  timeZone: string | null;
  startedAt: string | null;
  completedAt: string | null;
  steps: RunStep[];
  output: RunOutput | null;
};

export default async function RunsPage() {
  const t = await getTranslations("runs");
  const user = await getOrCreateDashboardUser();
  let runs: RunRowView[] = [];
  if (user.clerkId !== "fallback") {
    try {
      const rows = await db
        .select({
          id: agentRuns.id,
          agentId: agentRuns.agentId,
          agentName: agentConfigs.name,
          status: agentRuns.status,
          scheduleFor: agentRuns.scheduleFor,
          timeZone: agentRuns.timeZone,
          startedAt: agentRuns.startedAt,
          completedAt: agentRuns.completedAt,
          steps: agentRuns.steps,
          output: agentRuns.output,
        })
        .from(agentRuns)
        .leftJoin(agentConfigs, eq(agentConfigs.agentId, agentRuns.agentId))
        .where(eq(agentRuns.userId, user.id))
        .orderBy(desc(agentRuns.createdAt))
        .limit(50);

      runs = rows.map((r) => ({
        id: r.id,
        agentId: r.agentId,
        agentName: r.agentName ?? r.agentId,
        status: r.status,
        scheduleFor: r.scheduleFor.toISOString(),
        timeZone: r.timeZone,
        startedAt: r.startedAt?.toISOString() ?? null,
        completedAt: r.completedAt?.toISOString() ?? null,
        steps: r.steps ?? [],
        output: r.output ?? null,
      }));
    } catch {
      runs = [];
    }
  }

  return (
    <main className="flex-1 p-8">
      <h1 className="text-2xl font-semibold">{t("title")}</h1>
      <p className="text-muted-foreground mt-1 mb-6">{t("subtitle")}</p>
      <RunList runs={runs} />
    </main>
  );
}
