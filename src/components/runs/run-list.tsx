"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { RunRowView } from "@/app/[locale]/(dashboard)/org/[slug]/runs/page";

const STATUS_STYLE: Record<string, string> = {
  scheduled: "bg-slate-500/10 text-slate-600",
  queued: "bg-sky-500/10 text-sky-600",
  running: "bg-blue-500/10 text-blue-600",
  completed: "bg-emerald-500/10 text-emerald-600",
  failed: "bg-destructive/10 text-destructive",
  awaiting_approval: "bg-amber-500/10 text-amber-600",
};

const STEP_ICON: Record<string, string> = {
  completed: "✓",
  running: "●",
  failed: "✕",
  pending: "○",
};

function fmt(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString();
}

function statusKey(status: string): string {
  return status.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase());
}

export function RunList({ runs }: { runs: RunRowView[] }) {
  const t = useTranslations("runs");

  if (runs.length === 0) {
    return (
      <div className="rounded-lg border border-dashed p-12 text-center">
        <h2 className="font-medium">{t("empty.title")}</h2>
        <p className="text-muted-foreground mx-auto mt-1 max-w-md text-sm">
          {t("empty.description")}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {runs.map((run) => (
        <RunCard key={run.id} run={run} />
      ))}
    </div>
  );
}

function RunCard({ run }: { run: RunRowView }) {
  const t = useTranslations("runs");
  const tStatus = useTranslations("common.status");
  const [open, setOpen] = useState(false);
  const markdown = run.output?.markdown;

  return (
    <Card>
      <CardHeader
        className="cursor-pointer flex-row items-center gap-3 space-y-0"
        onClick={() => setOpen((o) => !o)}
      >
        <CardTitle className="text-sm font-medium">{run.agentName}</CardTitle>
        <Badge variant="outline" className={STATUS_STYLE[run.status]}>
          {tStatus(statusKey(run.status))}
        </Badge>
        <span className="text-muted-foreground ml-auto text-xs">
          {t("scheduledFor", { time: fmt(run.scheduleFor) })}
          {run.timeZone ? ` (${run.timeZone})` : ""}
        </span>
      </CardHeader>

      {open && (
        <CardContent className="space-y-4">
          <div className="space-y-2 border-l-2 pl-4">
            {run.steps.map((step, i) => (
              <div key={i} className="text-sm">
                <div className="flex items-center gap-2">
                  <span
                    className={
                      step.status === "completed"
                        ? "text-emerald-600"
                        : step.status === "failed"
                          ? "text-destructive"
                          : "text-blue-600"
                    }
                  >
                    {STEP_ICON[step.status] ?? "○"}
                  </span>
                  <span className="font-medium">{step.name}</span>
                  <Badge variant="secondary" className="text-xs">
                    {step.type}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {tStatus(statusKey(step.status))}
                  </Badge>
                </div>
                <p className="text-muted-foreground text-xs">
                  {fmt(step.startedAt)} → {fmt(step.completedAt ?? null)}
                </p>
                {step.error && (
                  <p className="text-destructive text-xs">{step.error}</p>
                )}
              </div>
            ))}
          </div>

          {markdown ? (
            <Tabs defaultValue="output">
              <TabsList>
                <TabsTrigger value="output">{t("output")}</TabsTrigger>
              </TabsList>
              <TabsContent value="output">
                <div className="prose prose-sm dark:prose-invert max-w-none rounded-md border p-4">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{markdown}</ReactMarkdown>
                </div>
              </TabsContent>
            </Tabs>
          ) : (
            run.status !== "running" &&
            run.status !== "queued" &&
            run.status !== "scheduled" && (
              <p className="text-muted-foreground text-sm">{t("noOutput")}</p>
            )
          )}
        </CardContent>
      )}
    </Card>
  );
}
