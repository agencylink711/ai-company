"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Maximize2, Minimize2, Plus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { AgentAvatar } from "@/components/agents/agent-avatar";
import {
  addShortTermGoal,
  deleteShortTermGoal,
  updateCompanyGoals,
  updateDepartmentGoals,
  updateShortTermGoal,
  type GoalScope,
} from "@/app/[locale]/(dashboard)/org/[slug]/goals/actions";
import { updateAgent, setAgentStatus } from "@/app/[locale]/(dashboard)/agents/actions";
import type { AgentSchedule } from "@/db/schema";

export type GoalRow = {
  id: string;
  text: string;
  dueDate: string | null;
  done: boolean;
};

export type EmployeeFields = {
  agentId: string;
  name: string;
  role: string;
  skills: string[];
  tools: string[];
  schedule: AgentSchedule | null;
  objective: string;
  instructions: string;
  outputFormat: string;
  status: string;
};

type Props = {
  orgSlug: string;
  title: string;
  subtitle: string;
  scope: GoalScope;
  longTermGoal: string;
  standingObjectives: string[];
  goals: GoalRow[];
  employee?: EmployeeFields;
  onClose: () => void;
};

type DraftGoal = GoalRow & { isNew?: boolean };

export function GoalPanel({
  orgSlug,
  title,
  subtitle,
  scope,
  longTermGoal,
  standingObjectives,
  goals,
  employee,
  onClose,
}: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [full, setFull] = useState(false);
  const [longTerm, setLongTerm] = useState(longTermGoal ?? "");
  const [objectives, setObjectives] = useState((standingObjectives ?? []).join("\n"));
  const [rows, setRows] = useState<DraftGoal[]>(
    goals.map((g) => ({ ...g })),
  );
  const [removed, setRemoved] = useState<string[]>([]);
  const [fields, setFields] = useState({
    role: employee?.role ?? "",
    skills: (employee?.skills ?? []).join(", "),
    tools: (employee?.tools ?? []).join(", "),
    objective: employee?.objective ?? "",
    instructions: employee?.instructions ?? "",
    outputFormat: employee?.outputFormat ?? "",
    status: employee?.status ?? "active",
    scheduleType: employee?.schedule?.type ?? "none",
    frequency: employee?.schedule?.frequency ?? "weekly",
    dayOfWeek: employee?.schedule?.dayOfWeek ?? 1,
    time: employee?.schedule?.time ?? "08:00",
  });

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  function updateRow(id: string, patch: Partial<DraftGoal>) {
    setRows((current) => current.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  }

  function save() {
    startTransition(async () => {
      try {
        const objectivesList = objectives
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean);
        const longTermValue = longTerm.trim() || null;

        if (scope.level === "company") {
          await updateCompanyGoals(orgSlug, {
            longTermGoal: longTermValue,
            standingObjectives: objectivesList,
          });
        } else if (scope.level === "department") {
          await updateDepartmentGoals(orgSlug, scope.departmentId, {
            longTermGoal: longTermValue,
            standingObjectives: objectivesList,
          });
        } else if (employee) {
          const schedule: AgentSchedule | null =
            fields.scheduleType === "none"
              ? null
              : {
                  type: fields.scheduleType as AgentSchedule["type"],
                  frequency: fields.frequency,
                  time: fields.time,
                  timeZone: "UTC",
                  ...(fields.scheduleType === "weekly" ? { dayOfWeek: fields.dayOfWeek } : {}),
                };
          const scheduleChanged =
            JSON.stringify(schedule) !== JSON.stringify(employee.schedule ?? null);
          await updateAgent(employee.agentId, {
            role: fields.role.trim() || null,
            skills: fields.skills.split(",").map((s) => s.trim()).filter(Boolean),
            tools: fields.tools.split(",").map((s) => s.trim()).filter(Boolean),
            objective: fields.objective,
            instructions: fields.instructions,
            outputFormat: fields.outputFormat,
            longTermGoal: longTermValue,
            standingObjectives: objectivesList,
            ...(scheduleChanged ? { schedule } : {}),
          });
          if (fields.status !== employee.status) {
            await setAgentStatus(
              employee.agentId,
              fields.status as "active" | "paused" | "archived",
            );
          }
        }

        for (const id of removed) await deleteShortTermGoal(orgSlug, id);
        for (const row of rows) {
          const text = row.text.trim();
          if (!text) continue;
          if (row.isNew) {
            await addShortTermGoal(orgSlug, scope, { text, dueDate: row.dueDate });
          } else {
            await updateShortTermGoal(orgSlug, row.id, {
              text,
              dueDate: row.dueDate,
              done: row.done,
            });
          }
        }

        toast.success("Saved");
        router.refresh();
        onClose();
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Could not save");
      }
    });
  }

  const inputClass =
    "w-full rounded-md border border-transparent bg-transparent px-2 py-1.5 text-sm outline-none hover:border-border focus:border-primary focus:bg-background";

  return (
    <div className="fixed inset-0 z-50 flex" role="dialog" aria-modal="true" aria-label={title}>
      <button
        type="button"
        aria-label="Close editor"
        className="absolute inset-0 bg-black/40"
        onClick={onClose}
      />
      <div
        className={`relative ml-auto flex h-full w-full flex-col overflow-y-auto border-l bg-background shadow-2xl sm:max-w-[65vw] ${full ? "sm:max-w-none" : ""}`}
      >
        <div className="sticky top-0 z-10 flex items-center gap-3 border-b bg-background/95 px-5 py-3 backdrop-blur">
          {employee && <AgentAvatar agentId={employee.agentId} name={employee.name} />}
          <div className="min-w-0 flex-1">
            <h2 className="truncate text-lg font-semibold">{title}</h2>
            <p className="truncate text-xs text-muted-foreground">{subtitle}</p>
          </div>
          <button
            type="button"
            className="rounded-md p-2 hover:bg-muted"
            aria-label={full ? "Wide view" : "Full screen"}
            title={full ? "Wide view" : "Full screen"}
            onClick={() => setFull((v) => !v)}
          >
            {full ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
          </button>
          <ThemeToggle />
          <button type="button" className="rounded-md p-2 hover:bg-muted" aria-label="Close" onClick={onClose}>
            <X className="size-4" />
          </button>
        </div>

        <div className="flex-1 space-y-6 px-5 py-6">
          <section className="rounded-lg border p-4">
            <h3 className="mb-3 text-sm font-semibold">Long-term goal</h3>
            <textarea
              className="min-h-20 w-full rounded-md border bg-background p-2 text-sm"
              value={longTerm}
              onChange={(e) => setLongTerm(e.target.value)}
              placeholder="What is this level ultimately for?"
            />
            <h3 className="mb-2 mt-4 text-sm font-semibold">Standing objectives</h3>
            <textarea
              className="min-h-20 w-full rounded-md border bg-background p-2 text-sm"
              value={objectives}
              onChange={(e) => setObjectives(e.target.value)}
              placeholder="One standing objective per line"
            />
            <p className="mt-1 text-xs text-muted-foreground">One objective per line. These stay true across quarters.</p>
          </section>

          <section className="rounded-lg border p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold">Short-term goals</h3>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setRows((current) => [
                    ...current,
                    { id: `new-${Date.now()}`, text: "", dueDate: null, done: false, isNew: true },
                  ])
                }
              >
                <Plus className="mr-1 size-3" /> Add goal
              </Button>
            </div>
            <div className="space-y-2">
              {rows.length === 0 && (
                <p className="text-sm text-muted-foreground">No short-term goals yet.</p>
              )}
              {rows.map((row) => (
                <div key={row.id} className="flex flex-wrap items-center gap-2 rounded-md border p-2">
                  <input
                    type="checkbox"
                    checked={row.done}
                    onChange={(e) => updateRow(row.id, { done: e.target.checked })}
                    aria-label="Done"
                  />
                  <input
                    className={`${inputClass} min-w-[200px] flex-1`}
                    value={row.text}
                    onChange={(e) => updateRow(row.id, { text: e.target.value })}
                    placeholder="Goal text"
                  />
                  <input
                    type="date"
                    className="rounded-md border bg-background px-2 py-1.5 text-sm"
                    value={row.dueDate ?? ""}
                    onChange={(e) => updateRow(row.id, { dueDate: e.target.value || null })}
                    aria-label="Due date"
                  />
                  <button
                    type="button"
                    className="rounded-md p-2 text-destructive hover:bg-destructive/10"
                    aria-label="Delete goal"
                    onClick={() => {
                      if (!row.isNew) setRemoved((r) => [...r, row.id]);
                      setRows((current) => current.filter((r) => r.id !== row.id));
                    }}
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              ))}
            </div>
          </section>

          {employee && (
            <section className="rounded-lg border p-4">
              <h3 className="mb-3 text-sm font-semibold">Employee fields</h3>
              <div className="grid gap-2 sm:grid-cols-2">
                <label className="text-xs text-muted-foreground">
                  Role
                  <input className={inputClass} value={fields.role} onChange={(e) => setFields({ ...fields, role: e.target.value })} />
                </label>
                <label className="text-xs text-muted-foreground">
                  Status
                  <select className={`${inputClass} border`} value={fields.status} onChange={(e) => setFields({ ...fields, status: e.target.value })}>
                    <option value="active">active</option>
                    <option value="paused">paused</option>
                    <option value="archived">archived</option>
                  </select>
                </label>
                <label className="text-xs text-muted-foreground">
                  Skills (comma separated)
                  <input className={inputClass} value={fields.skills} onChange={(e) => setFields({ ...fields, skills: e.target.value })} />
                </label>
                <label className="text-xs text-muted-foreground">
                  Tools (comma separated)
                  <input className={inputClass} value={fields.tools} onChange={(e) => setFields({ ...fields, tools: e.target.value })} />
                </label>
                <label className="text-xs text-muted-foreground">
                  Schedule
                  <select className={`${inputClass} border`} value={fields.scheduleType} onChange={(e) => setFields({ ...fields, scheduleType: e.target.value })}>
                    <option value="none">none</option>
                    <option value="daily">daily</option>
                    <option value="weekly">weekly</option>
                  </select>
                </label>
                {fields.scheduleType === "weekly" && (
                  <label className="text-xs text-muted-foreground">
                    Day of week (0=Sun)
                    <input type="number" min={0} max={6} className={inputClass} value={fields.dayOfWeek} onChange={(e) => setFields({ ...fields, dayOfWeek: Number(e.target.value) })} />
                  </label>
                )}
                {fields.scheduleType !== "none" && (
                  <label className="text-xs text-muted-foreground">
                    Time (UTC)
                    <input type="time" className={inputClass} value={fields.time} onChange={(e) => setFields({ ...fields, time: e.target.value })} />
                  </label>
                )}
              </div>
              <label className="mt-3 block text-xs text-muted-foreground">
                Objective
                <textarea className={`${inputClass} min-h-16`} value={fields.objective} onChange={(e) => setFields({ ...fields, objective: e.target.value })} />
              </label>
              <label className="mt-3 block text-xs text-muted-foreground">
                Instructions
                <textarea className={`${inputClass} min-h-24`} value={fields.instructions} onChange={(e) => setFields({ ...fields, instructions: e.target.value })} />
              </label>
              <label className="mt-3 block text-xs text-muted-foreground">
                Output format
                <textarea className={`${inputClass} min-h-16`} value={fields.outputFormat} onChange={(e) => setFields({ ...fields, outputFormat: e.target.value })} />
              </label>
            </section>
          )}
        </div>

        <div className="sticky bottom-0 flex justify-end gap-2 border-t bg-background/95 px-5 py-3 backdrop-blur">
          <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="button" onClick={save} disabled={pending}>{pending ? "Saving…" : "Save changes"}</Button>
        </div>
      </div>
    </div>
  );
}
