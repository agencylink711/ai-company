import Link from "next/link";
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  CircleDot,
  GitPullRequest,
  LifeBuoy,
  ListChecks,
  PlayCircle,
  Users,
  Wallet,
  XCircle,
} from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ApprovalActions } from "@/components/dashboard/approval-actions";
import { shouldShowTopupBanner } from "@/lib/checkout-policy";
import { getDashboardData } from "@/lib/dashboard-service";
import { ONE_TIME_PRODUCTS } from "@/lib/pricing";
import { getOrCreateDashboardUser } from "@/lib/user-service";
import { startAssistanceCheckout } from "../assistance/actions";
import { startTopupCheckout } from "./actions";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ assistance?: string }>;
};

const STATUS_STYLES: Record<string, string> = {
  completed: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-200",
  failed: "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-200",
  running: "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-200",
  scheduled: "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-200",
  awaiting_approval: "bg-violet-50 text-violet-700 dark:bg-violet-950 dark:text-violet-200",
};

function relTime(iso: string | null): string {
  if (!iso) return "—";
  const diff = new Date(iso).getTime() - Date.now();
  const mins = Math.round(diff / 60000);
  if (Math.abs(mins) < 1) return "just now";
  const rtf = new Intl.RelativeTimeFormat("en", { numeric: "auto" });
  if (Math.abs(mins) < 60) return rtf.format(mins, "minute");
  if (Math.abs(mins) < 1440) return rtf.format(Math.round(mins / 60), "hour");
  return rtf.format(Math.round(mins / 1440), "day");
}

export default async function DashboardPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const { assistance } = await searchParams;
  const data = await getDashboardData();
  const user = await getOrCreateDashboardUser();
  const t = await getTranslations("dashboard");
  const tc = await getTranslations("companies");
  const ta = await getTranslations("assistance");
  const org = data.org;

  const showTopup =
    !user.dbUnavailable &&
    user.clerkId !== "fallback" &&
    shouldShowTopupBanner(user.usageCredits, user.isSuperuser);
  const topupProduct = ONE_TIME_PRODUCTS.usage_pack;
  const topupPrice = new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(topupProduct.priceEur);

  const kpis = [
    {
      label: "Active employees",
      value: String(data.agentSummary.active),
      hint: org?.name ?? "No organisation",
      icon: Users,
      tone: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-200",
    },
    {
      label: "Runs tracked",
      value: String(data.totalRuns),
      hint: "latest activity",
      icon: PlayCircle,
      tone: "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-200",
    },
    {
      label: "Awaiting approval",
      value: String(data.pendingApprovals.length),
      hint: data.pendingApprovals.length ? "needs your decision" : "all clear",
      icon: GitPullRequest,
      tone: "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-200",
    },
    {
      label: "Open tasks",
      value: String(data.recentTasks.length),
      hint: "in progress",
      icon: ListChecks,
      tone: "bg-violet-50 text-violet-700 dark:bg-violet-950 dark:text-violet-200",
    },
  ];

  return (
    <main className="flex-1 space-y-6 bg-slate-50/40 p-6 lg:p-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Operations overview
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-50 text-balance">
            {org ? `${org.name} command center` : "Your AI company"}
          </h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {org ? `/${org.slug} · a quick read on what your team is doing` : "Hire your first team to get started."}
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline">
            <Link href="/companies">
              <Building2 className="size-4" aria-hidden="true" /> Companies
            </Link>
          </Button>
          {org && (
            <Button asChild>
              <Link href={`/org/${org.slug}/agents`}>
                <Users className="size-4" aria-hidden="true" /> Employees <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          )}
        </div>
      </header>

      {assistance === "success" && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          <p className="font-semibold">{ta("successTitle")}</p>
          <p className="mt-1">{ta("successBody")}</p>
        </div>
      )}

      {showTopup && (
        <section className="flex flex-wrap items-center gap-4 rounded-xl border border-amber-300 bg-amber-50 p-4 dark:border-amber-900 dark:bg-amber-950/40">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-200">
            <Wallet className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="text-sm font-semibold text-amber-900 dark:text-amber-100">
              {t("topup.title")}
            </h2>
            <p className="mt-1 text-sm text-amber-800 dark:text-amber-200">
              {t("topup.body", { count: user.usageCredits })}
            </p>
          </div>
          <form action={startTopupCheckout.bind(null, topupProduct.key)}>
            <Button type="submit" variant="outline" className="border-amber-400 bg-white dark:bg-slate-900">
              {t("topup.cta")} · {topupPrice}
            </Button>
          </form>
        </section>
      )}

      {!org ? (
        <div className="rounded-2xl border border-dashed bg-card p-12 text-center">
          <h2 className="text-lg font-medium">No organisation yet</h2>
          <p className="text-muted-foreground mx-auto mt-1 max-w-md text-sm">
            {tc("emptyDescription")}
          </p>
          <div className="mt-4">
            <Button asChild><Link href="/templates">{tc("browseTemplates")}</Link></Button>
          </div>
        </div>
      ) : (
        <>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {kpis.map((kpi) => (
              <div
                key={kpi.label}
                className="rounded-xl border bg-card p-4 shadow-sm transition-shadow hover:shadow-md focus-visible:ring-2 focus-visible:ring-primary"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{kpi.label}</span>
                  <span className={`flex size-8 items-center justify-center rounded-lg ${kpi.tone}`}>
                    <kpi.icon className="size-4" aria-hidden="true" />
                  </span>
                </div>
                <p className="mt-3 text-3xl font-semibold tracking-tight tabular-nums text-slate-900 dark:text-slate-50">{kpi.value}</p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{kpi.hint}</p>
              </div>
            ))}
          </section>

          <div className="grid gap-5 lg:grid-cols-2">
            <section className="rounded-xl border border-amber-200/80 dark:border-amber-900/60 bg-gradient-to-br from-amber-50/80 dark:from-amber-950/40 to-card shadow-sm">
              <header className="flex items-center justify-between border-b border-amber-200/70 dark:border-amber-900/50 px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-9 items-center justify-center rounded-full bg-amber-100 text-amber-700">
                    <GitPullRequest className="size-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="text-sm font-semibold">{t("sections.pendingApprovals")}</h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Decisions your team is waiting on</p>
                  </div>
                </div>
                <Badge variant="outline" className="border-amber-300 bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-200">
                  {data.pendingApprovals.length} waiting
                </Badge>
              </header>
              <div className="space-y-2 p-3">
                {data.pendingApprovals.length === 0 && (
                  <div className="flex items-center gap-2 rounded-lg bg-card px-4 py-6 text-sm text-slate-500 dark:text-slate-400">
                    <CheckCircle2 className="size-4 text-emerald-600" /> {t("noApprovals")}
                  </div>
                )}
                {data.pendingApprovals.map((a) => (
                  <div key={a.id} className="rounded-lg border bg-card p-3 shadow-sm">
                    <p className="text-sm font-medium leading-snug">{a.summary}</p>
                    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{a.agentId} · {relTime(a.createdAt)}</p>
                    <ApprovalActions approvalId={a.id} />
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-xl border bg-card shadow-sm">
              <header className="flex items-center justify-between border-b px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <span className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <PlayCircle className="size-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="text-sm font-semibold">{t("sections.recentRuns")}</h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400">What your employees have been doing</p>
                  </div>
                </div>
                <Button asChild variant="ghost" size="sm">
                  <Link href={`/org/${org.slug}/runs`}>View all <ArrowRight className="size-3" /></Link>
                </Button>
              </header>
              <div className="divide-y">
                {data.recentRuns.length === 0 && (
                  <p className="px-4 py-6 text-sm text-slate-500 dark:text-slate-400">No runs yet.</p>
                )}
                {data.recentRuns.map((run) => (
                  <div key={run.id} className="flex items-center gap-3 px-4 py-3">
                    <span className="flex size-8 items-center justify-center rounded-lg bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400 dark:text-slate-400">
                      <CircleDot className="size-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{run.agentName}</p>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {run.completedAt ? relTime(run.completedAt) : relTime(run.startedAt)}
                      </p>
                    </div>
                    <Badge variant="secondary" className={STATUS_STYLES[run.status] ?? ""}>
                      {run.status.replace("_", " ")}
                    </Badge>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[
              { label: "Employees", href: `/org/${org.slug}/agents`, icon: Users },
              { label: "Company goals", href: `/org/${org.slug}/company`, icon: Building2 },
              { label: "Runs & history", href: `/org/${org.slug}/runs`, icon: XCircle },
            ].map((action) => (
              <Link
                key={action.label}
                href={action.href}
                className="group flex items-center gap-3 rounded-xl border bg-card p-4 text-sm font-medium shadow-sm focus-visible:ring-2 focus-visible:ring-primary transition-[transform,box-shadow,border-color] hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
              >
                <action.icon className="size-4 text-primary" />
                {action.label}
                <ArrowRight className="ml-auto size-4 text-slate-400 dark:text-slate-500 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </Link>
            ))}
          </section>
        </>
      )}

      <section className="rounded-xl border bg-card p-4 shadow-sm">
        <form action={startAssistanceCheckout}>
          <button
            type="submit"
            className="group flex w-full items-center gap-3 rounded-lg text-left text-sm font-medium focus-visible:ring-2 focus-visible:ring-primary"
          >
            <LifeBuoy className="size-4 text-primary" aria-hidden="true" />
            {ta("book")}
            <ArrowRight className="ml-auto size-4 text-slate-400 dark:text-slate-500 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </button>
        </form>
      </section>
    </main>
  );
}
