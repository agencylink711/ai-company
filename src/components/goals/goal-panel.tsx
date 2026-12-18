"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Maximize2,
  Minimize2,
  Plus,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ThemeToggle } from "@/components/theme-toggle";
import { AgentAvatar } from "@/components/agents/agent-avatar";
import { Chip, ComboboxPicker } from "@/components/agents/employee-pickers";
import {
  activateShortTermGoal,
  addShortTermGoal,
  deactivateShortTermGoal,
  deleteShortTermGoal,
  updateCompanyGoals,
  updateDepartmentGoals,
  updateShortTermGoal,
  type GoalScope,
} from "@/app/[locale]/(dashboard)/org/[slug]/goals/actions";
import {
  refineAgentFields,
  updateAgent,
} from "@/app/[locale]/(dashboard)/agents/actions";
import { getConnectorStates } from "@/app/[locale]/(dashboard)/org/[slug]/integrations/actions";
import { CONNECTOR_CATALOG } from "@/lib/connectors";
import {
  SKILL_CATALOG,
  SKILL_CATEGORIES,
} from "@/lib/skills-catalog";
import { useUserDetail } from "@/context/user-detail-context";
import type { AgentSchedule } from "@/db/schema";

export type GoalRow = {
  id: string;
  text: string;
  dueDate: string | null;
  done: boolean;
  active: boolean;
};

export type EmployeeFields = {
  agentId: string;
  orgId: string;
  name: string;
  description: string;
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

const TOOL_LABELS = new Map(CONNECTOR_CATALOG.map((c) => [c.slug, c.name]));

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
  const { user } = useUserDetail();
  const [pending, startTransition] = useTransition();
  const [aiPending, startAiTransition] = useTransition();
  const [full, setFull] = useState(false);
  const [longTerm, setLongTerm] = useState(longTermGoal ?? "");
  const [objectives, setObjectives] = useState((standingObjectives ?? []).join("\n"));
  const [rows, setRows] = useState<DraftGoal[]>(goals.map((g) => ({ ...g })));
  const [removed, setRemoved] = useState<string[]>([]);
  const [aiPrompt, setAiPrompt] = useState("");
  const [customSkill, setCustomSkill] = useState("");
  const [connected, setConnected] = useState<string[]>([]);
  const [fields, setFields] = useState({
    name: employee?.name ?? "",
    description: employee?.description ?? "",
    role: employee?.role ?? "",
    status: employee?.status ?? "active",
    skills: employee?.skills ?? [],
    tools: employee?.tools ?? [],
    objective: employee?.objective ?? "",
    instructions: employee?.instructions ?? "",
    outputFormat: employee?.outputFormat ?? "",
    scheduleType: (employee?.schedule?.type ?? "none") as AgentSchedule["type"] | "none",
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

  useEffect(() => {
    if (!employee) return;
    let cancelled = false;
    getConnectorStates(employee.orgId)
      .then((list) => {
        if (!cancelled) {
          setConnected(list.filter((r) => r.status === "connected").map((r) => r.slug));
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [employee]);

  const skillGroups = useMemo(
    () =>
      SKILL_CATEGORIES.map((category) => ({
        heading: category,
        items: SKILL_CATALOG.filter(
          (s) => s.category === category && !fields.skills.includes(s.name),
        ).map((s) => ({ value: s.name, label: s.name })),
      })).filter((g) => g.items.length > 0),
    [fields.skills],
  );
  const toolGroups = useMemo(
    () => [
      {
        heading: "Connected tools",
        items: connected
          .filter((c) => !fields.tools.includes(c))
          .map((slug) => ({ value: slug, label: TOOL_LABELS.get(slug) ?? slug })),
      },
    ],
    [connected, fields.tools],
  );

  function updateRow(id: string, patch: Partial<DraftGoal>) {
    setRows((current) => current.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  }

  function addSkill(value: string) {
    const trimmed = value.trim();
    if (!trimmed || fields.skills.includes(trimmed)) return;
    setFields({ ...fields, skills: [...fields.skills, trimmed] });
  }

  function aiImprove() {
    if (!aiPrompt.trim() || !employee) return;
    startAiTransition(async () => {
      try {
        const refined = await refineAgentFields({
          name: fields.name,
          role: fields.role || null,
          current: {
            description: fields.description,
            objective: fields.objective,
            instructions: fields.instructions,
            outputFormat: fields.outputFormat,
          },
          userPrompt: aiPrompt,
        });
        setFields({
          ...fields,
          description: refined.description,
          objective: refined.objective,
          instructions: refined.instructions,
          outputFormat: refined.outputFormat,
        });
        toast.success("AI suggestions applied — review before saving");
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "AI assist failed");
      }
    });
  }

  function activate(goalId: string, current: boolean) {
    startTransition(async () => {
      try {
        if (current) await deactivateShortTermGoal(orgSlug, goalId);
        else await activateShortTermGoal(orgSlug, goalId);
        setRows((list) =>
          list.map((r) =>
            r.id === goalId
              ? { ...r, active: !current, done: current ? r.done : false }
              : { ...r, active: current ? r.active : false },
          ),
        );
        toast.success(current ? "Goal deactivated" : "Goal activated — run queued");
        router.refresh();
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Could not change active goal");
      }
    });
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
                  type: fields.scheduleType,
                  frequency: fields.frequency,
                  time: fields.time,
                  timeZone: employee.schedule?.timeZone ?? "UTC",
                  ...(fields.scheduleType === "weekly" ? { dayOfWeek: fields.dayOfWeek } : {}),
                };
          const scheduleChanged =
            JSON.stringify(schedule) !== JSON.stringify(employee.schedule ?? null);
          await updateAgent(employee.agentId, {
            name: fields.name.trim() || employee.name,
            description: fields.description,
            role: fields.role.trim() || null,
            objective: fields.objective,
            instructions: fields.instructions,
            outputFormat: fields.outputFormat,
            skills: fields.skills,
            tools: fields.tools,
            status: fields.status as "active" | "paused" | "archived",
            longTermGoal: longTermValue,
            standingObjectives: objectivesList,
            ...(scheduleChanged ? { schedule } : {}),
          });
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

  const section = "rounded-xl border bg-card p-4 shadow-sm";
  const heading = "mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground";
  const inputClass =
    "w-full rounded-md border border-transparent bg-transparent px-2 py-1.5 text-sm outline-none hover:border-border focus:border-primary focus:bg-background";

  return (
    <div className="fixed inset-0 z-50 flex" role="dialog" aria-modal="true" aria-label={title}>
      <button
        type="button"
        aria-label="Close editor"
        className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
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

        <div className="flex-1 space-y-5 px-5 py-6">
          <section className={section}>
            <h3 className={heading}>Goals · long term</h3>
            <Textarea
              rows={3}
              value={longTerm}
              onChange={(e) => setLongTerm(e.target.value)}
              placeholder="What is this level ultimately for?"
            />
            <h3 className={`${heading} mt-4`}>Standing objectives</h3>
            <Textarea
              rows={3}
              value={objectives}
              onChange={(e) => setObjectives(e.target.value)}
              placeholder="One standing objective per line"
            />
            <p className="mt-1 text-xs text-muted-foreground">One objective per line. These stay true across quarters.</p>
          </section>

          <section className={section}>
            <div className="mb-3 flex items-center justify-between">
              <h3 className={heading}>Short-term goals</h3>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  setRows((current) => [
                    ...current,
                    { id: `new-${Date.now()}`, text: "", dueDate: null, done: false, active: false, isNew: true },
                  ])
                }
              >
                <Plus className="mr-1 size-3" /> Add goal
              </Button>
            </div>
            <div className="space-y-2">
              {rows.length === 0 && <p className="text-sm text-muted-foreground">No short-term goals yet.</p>}
              {rows.map((row) => (
                <div
                  key={row.id}
                  className={`flex flex-wrap items-center gap-2 rounded-md border p-2 ${row.active ? "border-primary bg-primary/5" : ""}`}
                >
                  {row.active && (
                    <span className="rounded bg-primary px-1.5 py-0.5 text-[10px] font-medium text-primary-foreground">
                      ACTIVE
                    </span>
                  )}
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
                  {employee && !row.isNew && !row.done && (
                    <Button
                      type="button"
                      size="sm"
                      variant={row.active ? "outline" : "default"}
                      disabled={pending}
                      onClick={() => activate(row.id, row.active)}
                    >
                      {row.active ? "Stop" : "Start work"}
                    </Button>
                  )}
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
            <>
              <section className={`${section} border-primary/30 bg-primary/5`}>
                <div className="flex items-center gap-1.5 text-sm font-medium">
                  <Sparkles className="text-primary size-4" /> AI assist
                </div>
                <p className="text-muted-foreground mt-1 text-xs">
                  Describe what to improve. AI rewrites description, objective, instructions and output format. Review before saving.
                </p>
                <Textarea
                  className="mt-2"
                  rows={2}
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  placeholder="e.g. Make it focus on weekly inventory updates in a formal tone"
                />
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="mt-2"
                  onClick={aiImprove}
                  disabled={aiPending || !aiPrompt.trim()}
                >
                  {aiPending ? "Applying…" : "Improve with AI"}
                </Button>
              </section>

              <section className={section}>
                <h3 className={heading}>Assistant · identity</h3>
                <div className="grid gap-3 md:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label>Name</Label>
                    <Input value={fields.name} onChange={(e) => setFields({ ...fields, name: e.target.value })} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Role</Label>
                    <Input value={fields.role} onChange={(e) => setFields({ ...fields, role: e.target.value })} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Status</Label>
                    <Select value={fields.status} onValueChange={(v) => setFields({ ...fields, status: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">active</SelectItem>
                        <SelectItem value="paused">paused</SelectItem>
                        <SelectItem value="archived">archived</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Schedule</Label>
                    <Select
                      value={fields.scheduleType}
                      onValueChange={(v) => setFields({ ...fields, scheduleType: v as AgentSchedule["type"] | "none" })}
                    >
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">none</SelectItem>
                        <SelectItem value="daily">daily</SelectItem>
                        <SelectItem value="weekly">weekly</SelectItem>
                        <SelectItem value="custom">custom</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  {fields.scheduleType !== "none" && (
                    <>
                      <div className="space-y-1.5">
                        <Label>Time (UTC)</Label>
                        <Input type="time" value={fields.time} onChange={(e) => setFields({ ...fields, time: e.target.value })} />
                      </div>
                      {fields.scheduleType === "weekly" && (
                        <div className="space-y-1.5">
                          <Label>Day of week (0=Sun)</Label>
                          <Input
                            type="number"
                            min={0}
                            max={6}
                            value={fields.dayOfWeek}
                            onChange={(e) => setFields({ ...fields, dayOfWeek: Number(e.target.value) })}
                          />
                        </div>
                      )}
                    </>
                  )}
                </div>
                <div className="mt-3 space-y-1.5">
                  <Label>Description</Label>
                  <Textarea rows={2} value={fields.description} onChange={(e) => setFields({ ...fields, description: e.target.value })} />
                </div>
              </section>

              <section className={section}>
                <h3 className={heading}>Assistant · instructions</h3>
                <div className="grid gap-3 md:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label>Objective</Label>
                    <Textarea rows={4} value={fields.objective} onChange={(e) => setFields({ ...fields, objective: e.target.value })} />
                  </div>
                  <div className="space-y-1.5">
                    <Label>Instructions</Label>
                    <Textarea rows={4} value={fields.instructions} onChange={(e) => setFields({ ...fields, instructions: e.target.value })} />
                  </div>
                </div>
                <div className="mt-3 space-y-1.5">
                  <Label>Output format</Label>
                  <Textarea rows={2} value={fields.outputFormat} onChange={(e) => setFields({ ...fields, outputFormat: e.target.value })} />
                </div>
              </section>

              <section className={section}>
                <h3 className={heading}>Assistant · tools & skills</h3>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label>Tools (integrations)</Label>
                      <span className="text-xs text-muted-foreground">
                        {fields.tools.length}/{user.isSuperuser ? "∞" : "limit"}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {fields.tools.length === 0 && <p className="text-xs text-muted-foreground">No tools yet.</p>}
                      {fields.tools.map((slug) => (
                        <Chip
                          key={slug}
                          label={TOOL_LABELS.get(slug) ?? slug}
                          muted={!connected.includes(slug)}
                          onRemove={() => setFields({ ...fields, tools: fields.tools.filter((s) => s !== slug) })}
                        />
                      ))}
                    </div>
                    {connected.length > 0 ? (
                      <ComboboxPicker
                        placeholder="Add a connected tool…"
                        searchPlaceholder="Search tools…"
                        emptyLabel="No tools found"
                        onSelect={(slug) => setFields({ ...fields, tools: [...fields.tools, slug] })}
                        groups={toolGroups}
                      />
                    ) : (
                      <p className="text-xs text-muted-foreground">
                        No connected tools yet.{" "}
                        <Link href={`/org/${orgSlug}/integrations`} className="underline">Connect integrations</Link>
                      </p>
                    )}
                    {fields.tools.some((t) => !connected.includes(t)) && (
                      <p className="text-xs text-amber-600">Some tools are not connected in this organisation.</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label>Skills</Label>
                      <span className="text-xs text-muted-foreground">
                        {fields.skills.length}/{user.isSuperuser ? "∞" : "limit"}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {fields.skills.length === 0 && <p className="text-xs text-muted-foreground">No skills yet.</p>}
                      {fields.skills.map((skill) => (
                        <Chip
                          key={skill}
                          label={skill}
                          onRemove={() => setFields({ ...fields, skills: fields.skills.filter((s) => s !== skill) })}
                        />
                      ))}
                    </div>
                    <ComboboxPicker
                      placeholder="Add a skill from the catalog…"
                      searchPlaceholder="Search skills…"
                      emptyLabel="No skills found"
                      onSelect={addSkill}
                      groups={skillGroups}
                    />
                    <div className="flex gap-2">
                      <Input
                        value={customSkill}
                        placeholder="Or type a custom skill"
                        className="h-8"
                        onChange={(e) => setCustomSkill(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && customSkill.trim()) {
                            e.preventDefault();
                            addSkill(customSkill);
                            setCustomSkill("");
                          }
                        }}
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={!customSkill.trim() || fields.skills.includes(customSkill.trim())}
                        onClick={() => {
                          addSkill(customSkill);
                          setCustomSkill("");
                        }}
                      >
                        Add
                      </Button>
                    </div>
                    <Link href="/skills" className="text-xs underline">Browse the full skills catalog</Link>
                  </div>
                </div>
              </section>
            </>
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
