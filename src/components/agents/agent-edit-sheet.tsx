"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { updateAgent } from "@/app/[locale]/(dashboard)/agents/actions";
import { getConnectorStates } from "@/app/[locale]/(dashboard)/integrations/actions";
import { CONNECTOR_CATALOG } from "@/lib/connectors";
import { SKILL_CATALOG } from "@/lib/skills-catalog";
import type { AgentConfig, AgentSchedule } from "@/db/schema";

const TOOL_LABELS = new Map(CONNECTOR_CATALOG.map((c) => [c.slug, c.name]));

function Chip({
  label,
  onRemove,
  muted = false,
}: {
  label: string;
  onRemove: () => void;
  muted?: boolean;
}) {
  return (
    <Badge
      variant="secondary"
      className={"gap-1 pr-1 " + (muted ? "opacity-60" : "")}
    >
      {label}
      <button
        type="button"
        onClick={onRemove}
        className="rounded-full p-0.5 hover:bg-muted-foreground/20"
        aria-label={`Remove ${label}`}
      >
        <X className="size-3" />
      </button>
    </Badge>
  );
}

function EditForm({
  agent,
  onClose,
}: {
  agent: AgentConfig;
  onClose: () => void;
}) {
  const router = useRouter();
  const t = useTranslations("agents");
  const [pending, startTransition] = useTransition();
  const [name, setName] = useState(agent.name);
  const [description, setDescription] = useState(agent.description ?? "");
  const [objective, setObjective] = useState(agent.objective ?? "");
  const [instructions, setInstructions] = useState(agent.instructions ?? "");
  const [skills, setSkills] = useState<string[]>(agent.skills);
  const [customSkill, setCustomSkill] = useState("");
  const [tools, setTools] = useState<string[]>(agent.tools);
  const [connected, setConnected] = useState<string[]>([]);
  const [outputFormat, setOutputFormat] = useState(agent.outputFormat ?? "");
  const [scheduleType, setScheduleType] = useState<AgentSchedule["type"] | "none">(
    agent.schedule?.type ?? "none",
  );
  const [scheduleTime, setScheduleTime] = useState(agent.schedule?.time ?? "09:00");

  useEffect(() => {
    let cancelled = false;
    getConnectorStates()
      .then((rows) => {
        if (!cancelled) {
          setConnected(
            rows.filter((r) => r.status === "connected").map((r) => r.slug),
          );
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  function save() {
    startTransition(async () => {
      try {
        const schedule: AgentSchedule | null =
          scheduleType === "none"
            ? null
            : {
                type: scheduleType,
                frequency:
                  agent.schedule?.frequency ??
                  (scheduleType === "daily" ? "every day" : "every week"),
                time: scheduleTime,
                dayOfWeek: agent.schedule?.dayOfWeek,
                timeZone: agent.schedule?.timeZone ?? "UTC",
              };
        await updateAgent(agent.agentId, {
          name: name.trim() || agent.name,
          description,
          objective,
          instructions,
          skills,
          tools,
          schedule,
          outputFormat,
        });
        toast.success(t("updated"));
        onClose();
        router.refresh();
      } catch (e) {
        toast.error(e instanceof Error ? e.message : t("failedToUpdate"));
      }
    });
  }

  return (
    <Sheet open onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="gap-0 overflow-y-auto sm:max-w-md">
        <SheetHeader>
          <SheetTitle>{t("editTitle")}</SheetTitle>
          <SheetDescription>{agent.agentId}</SheetDescription>
        </SheetHeader>
        <div className="flex-1 space-y-4 p-4">
          <div className="space-y-1.5">
            <Label htmlFor="edit-name">{t("fieldName")}</Label>
            <Input id="edit-name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="edit-description">{t("fieldDescription")}</Label>
            <Textarea
              id="edit-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="edit-objective">{t("fieldObjective")}</Label>
            <Textarea
              id="edit-objective"
              value={objective}
              onChange={(e) => setObjective(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="edit-instructions">{t("fieldInstructions")}</Label>
            <Textarea
              id="edit-instructions"
              rows={5}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label>{t("toolsLabel")}</Label>
            <div className="flex flex-wrap gap-1.5">
              {tools.length === 0 && (
                <p className="text-muted-foreground text-xs">{t("noTools")}</p>
              )}
              {tools.map((slug) => {
                const connectedTool = connected.includes(slug);
                return (
                  <Chip
                    key={slug}
                    label={TOOL_LABELS.get(slug) ?? slug}
                    muted={!connectedTool}
                    onRemove={() => setTools(tools.filter((s) => s !== slug))}
                  />
                );
              })}
            </div>
            {connected.filter((c) => !tools.includes(c)).length > 0 ? (
              <Select
                value=""
                onValueChange={(slug) => setTools([...tools, slug])}
              >
                <SelectTrigger className="w-full" size="sm">
                  <SelectValue placeholder={t("addToolPlaceholder")} />
                </SelectTrigger>
                <SelectContent>
                  {connected
                    .filter((c) => !tools.includes(c))
                    .map((slug) => (
                      <SelectItem key={slug} value={slug}>
                        {TOOL_LABELS.get(slug) ?? slug}
                      </SelectItem>
                    ))}
                </SelectContent>
              </Select>
            ) : (
              <p className="text-muted-foreground text-xs">
                {t("connectMoreTools")}{" "}
                <Link href="/integrations" className="underline">
                  {t("integrationsLink")}
                </Link>
              </p>
            )}
            {tools.some((tool) => !connected.includes(tool)) && (
              <p className="text-xs text-amber-600">{t("toolNotConnectedHint")}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label>{t("skillsTagsLabel")}</Label>
            <div className="flex flex-wrap gap-1.5">
              {skills.length === 0 && (
                <p className="text-muted-foreground text-xs">{t("noSkills")}</p>
              )}
              {skills.map((skill) => (
                <Chip
                  key={skill}
                  label={skill}
                  onRemove={() => setSkills(skills.filter((s) => s !== skill))}
                />
              ))}
            </div>
            <Select value="" onValueChange={(skill) => setSkills([...skills, skill])}>
              <SelectTrigger className="w-full" size="sm">
                <SelectValue placeholder={t("addSkillPlaceholder")} />
              </SelectTrigger>
              <SelectContent>
                {SKILL_CATALOG.filter((s) => !skills.includes(s.name)).map((s) => (
                  <SelectItem key={s.name} value={s.name}>
                    {s.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="flex gap-2">
              <Input
                value={customSkill}
                placeholder={t("customSkillPlaceholder")}
                className="h-8"
                onChange={(e) => setCustomSkill(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && customSkill.trim()) {
                    e.preventDefault();
                    const v = customSkill.trim();
                    if (!skills.includes(v)) setSkills([...skills, v]);
                    setCustomSkill("");
                  }
                }}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={!customSkill.trim() || skills.includes(customSkill.trim())}
                onClick={() => {
                  const v = customSkill.trim();
                  setSkills([...skills, v]);
                  setCustomSkill("");
                }}
              >
                {t("addSkill")}
              </Button>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>{t("fieldSchedule")}</Label>
              <Select
                value={scheduleType}
                onValueChange={(v) => setScheduleType(v as AgentSchedule["type"] | "none")}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">{t("scheduleNone")}</SelectItem>
                  <SelectItem value="daily">{t("scheduleDaily")}</SelectItem>
                  <SelectItem value="weekly">{t("scheduleWeekly")}</SelectItem>
                  <SelectItem value="custom">{t("scheduleCustom")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {scheduleType !== "none" && (
              <div className="space-y-1.5">
                <Label htmlFor="edit-time">{t("timeUtcLabel")}</Label>
                <Input
                  id="edit-time"
                  type="time"
                  value={scheduleTime}
                  onChange={(e) => setScheduleTime(e.target.value)}
                />
              </div>
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="edit-output">{t("fieldOutputFormat")}</Label>
            <Textarea
              id="edit-output"
              value={outputFormat}
              onChange={(e) => setOutputFormat(e.target.value)}
            />
          </div>
        </div>
        <SheetFooter className="flex-row">
          <Button variant="outline" onClick={onClose} disabled={pending}>
            {t("cancel")}
          </Button>
          <Button onClick={save} disabled={pending}>
            {pending ? t("saving") : t("saveChanges")}
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  );
}

export function AgentEditSheet({
  agent,
  open,
  onOpenChange,
}: {
  agent: AgentConfig;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  // Conditionally mount so form state re-initializes from the agent on every open.
  if (!open) return null;
  return <EditForm agent={agent} onClose={() => onOpenChange(false)} />;
}
