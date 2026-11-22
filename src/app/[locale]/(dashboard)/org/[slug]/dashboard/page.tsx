import Link from "next/link";
import { Building2, ClipboardList, GitPullRequest, ListChecks, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ApprovalActions } from "@/components/dashboard/approval-actions";
import { getTranslations } from "next-intl/server";
import { getOrgDashboardData } from "@/lib/dashboard-service";
import { requireOrgBySlug } from "@/lib/org-service";

const STATUS_STYLES: Record<string, string> = {
  completed: "bg-primary/10 text-primary",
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

export default async function OrgDashboardPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const org = await requireOrgBySlug(slug);
  const data = await getOrgDashboardData(org);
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
    { label: t("stats.organization"), value: org.name, icon: Building2 },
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
            {t("orgAtAGlance", { orgName: org.name })}
          </p>
        </div>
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
              <Link href={`/org/${slug}/runs`}>{t("viewAll")}</Link>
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

        <section className="rounded-xl border border-amber-200/80 bg-gradient-to-br from-amber-50/80 to-background shadow-sm">
          <header className="flex items-center justify-between gap-3 border-b border-amber-200/70 px-4 py-3">
            <div className="flex items-center gap-2.5">
              <span className="flex size-9 items-center justify-center rounded-full bg-amber-100 text-amber-700">
                <GitPullRequest className="size-4" />
              </span>
              <div>
                <h2 className="text-sm font-semibold">{t("sections.pendingApprovals")}</h2>
                <p className="text-xs text-muted-foreground">Decisions your team is waiting on</p>
              </div>
            </div>
            <Badge variant="outline" className="border-amber-300 bg-amber-50 text-amber-800">
              {data.pendingApprovals.length} waiting
            </Badge>
          </header>
          <div className="space-y-2 p-3">
            {data.pendingApprovals.length === 0 && (
              <div className="flex items-center gap-2 rounded-lg bg-card px-4 py-6 text-sm text-muted-foreground">
                <span className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-primary">✓</span>
                {t("noApprovals")}
              </div>
            )}
            {data.pendingApprovals.map((a) => (
              <div key={a.id} className="rounded-lg border bg-card p-3 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-medium leading-snug">{a.summary}</p>
                  <Badge className="shrink-0 bg-amber-100 text-amber-800 hover:bg-amber-100">
                    Action needed
                  </Badge>
                </div>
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
