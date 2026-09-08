import Link from "next/link";
import { Building2, ClipboardList, GitPullRequest, ListChecks, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ApprovalActions } from "@/components/dashboard/approval-actions";
import { getTranslations } from "next-intl/server";
import { getDashboardData } from "@/lib/dashboard-service";

const STATUS_STYLES: Record<string, string> = {
  completed: "bg-green-100 text-green-700",
  failed: "bg-red-100 text-red-700",
  running: "bg-blue-100 text-blue-700",
  scheduled: "bg-amber-100 text-amber-700",
  awaiting_approval: "bg-purple-100 text-purple-700",
};

const STATUS_KEYS: Record<string, string> = {
  completed: "completed",
  failed: "failed",
  running: "running",
  scheduled: "scheduled",
  awaiting_approval: "awaitingApproval",
};

function relTimeParts(iso: string | null): { key: string; count?: number } | null {
  if (!iso) return null;
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.round(diff / 60000);
  if (mins < 1) return { key: "time.justNow" };
  if (mins < 60) return { key: "time.minutesAgo", count: mins };
  const hours = Math.round(mins / 60);
  if (hours < 24) return { key: "time.hoursAgo", count: hours };
  return { key: "time.daysAgo", count: Math.round(hours / 24) };
}

export default async function DashboardPage() {
  const data = await getDashboardData();
  const t = await getTranslations("dashboard");
  const tc = await getTranslations("common");

  const relTime = (iso: string | null) => {
    const parts = relTimeParts(iso);
    if (!parts) return "—";
    return tc(parts.key, parts.count !== undefined ? { count: parts.count } : undefined);
  };

  const statusLabel = (status: string) => {
    const key = STATUS_KEYS[status];
    return key && tc.has(`status.${key}`)
      ? tc(`status.${key}`)
      : status.replace("_", " ");
  };

  const stats = [
    { label: t("stats.organization"), value: data.org?.name ?? t("stats.organizationNone"), icon: Building2 },
    { label: t("stats.activeAgents"), value: String(data.agentSummary.active), icon: Users },
    { label: t("stats.pendingApprovals"), value: String(data.pendingApprovals.length), icon: GitPullRequest },
    { label: t("stats.runsTracked"), value: String(data.recentRuns.length), icon: ListChecks },
  ];

  return (
    <main className="flex-1 space-y-6 p-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{t("title")}</h1>
          <p className="text-muted-foreground mt-2">
            {data.org
              ? t("orgAtAGlance", { orgName: data.org.name })
              : t("noOrgCta")}
          </p>
        </div>
        {!data.org && (
          <Button asChild>
            <Link href="/templates">{t("hireTeam")}</Link>
          </Button>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-lg border bg-card p-4">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Icon className="size-4" />
              <span className="text-xs">{label}</span>
            </div>
            <p className="mt-2 truncate text-xl font-semibold capitalize">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-lg border bg-card">
          <header className="flex items-center justify-between border-b px-4 py-3">
            <h2 className="text-sm font-medium">{t("sections.recentRuns")}</h2>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/runs">{t("viewAll")}</Link>
            </Button>
          </header>
          <div className="divide-y">
            {data.recentRuns.length === 0 && (
              <p className="px-4 py-6 text-sm text-muted-foreground">
                {t("noRuns")}
              </p>
            )}
            {data.recentRuns.map((run) => (
              <div key={run.id} className="flex items-center justify-between px-4 py-3 text-sm">
                <span className="truncate font-medium">{run.agentName}</span>
                <span className="flex items-center gap-3">
                  <Badge className={STATUS_STYLES[run.status] ?? "bg-muted text-muted-foreground"}>
                    {statusLabel(run.status)}
                  </Badge>
                  <span className="w-16 text-right text-xs text-muted-foreground">
                    {relTime(run.startedAt ?? run.completedAt)}
                  </span>
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-lg border bg-card">
          <header className="border-b px-4 py-3">
            <h2 className="text-sm font-medium">{t("sections.pendingApprovals")}</h2>
          </header>
          <div className="divide-y">
            {data.pendingApprovals.length === 0 && (
              <p className="px-4 py-6 text-sm text-muted-foreground">
                {t("noApprovals")}
              </p>
            )}
            {data.pendingApprovals.map((a) => (
              <div key={a.id} className="px-4 py-3 text-sm">
                <p className="line-clamp-2">{a.summary}</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {a.agentId} · {relTime(a.createdAt)}
                </p>
                <ApprovalActions approvalId={a.id} />
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-lg border bg-card lg:col-span-2">
          <header className="flex items-center gap-2 border-b px-4 py-3">
            <ClipboardList className="size-4 text-muted-foreground" />
            <h2 className="text-sm font-medium">{t("sections.latestTasks")}</h2>
          </header>
          <div className="divide-y">
            {data.recentTasks.length === 0 && (
              <p className="px-4 py-6 text-sm text-muted-foreground">
                {t("noTasks")}
              </p>
            )}
            {data.recentTasks.map((task) => (
              <div key={task.id} className="flex items-center justify-between px-4 py-3 text-sm">
                <span className="truncate">{task.title}</span>
                <span className="flex items-center gap-3">
                  <Badge variant="outline">{statusLabel(task.status)}</Badge>
                  <span className="w-16 text-right text-xs text-muted-foreground">
                    {relTime(task.createdAt)}
                  </span>
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
