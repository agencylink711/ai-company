"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { usePathname } from "@/i18n/navigation";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Check, ChevronsUpDown, Sparkles, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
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
import {
  refineAgentFields,
  updateAgent,
} from "@/app/[locale]/(dashboard)/agents/actions";
import { getConnectorStates } from "@/app/[locale]/(dashboard)/org/[slug]/integrations/actions";
import { CONNECTOR_CATALOG } from "@/lib/connectors";
import {
  SKILL_CATALOG,
  SKILL_CATEGORIES,
  skillLimitFor,
  toolLimitFor,
} from "@/lib/skills-catalog";
import { useUserDetail } from "@/context/user-detail-context";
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

/** Searchable combobox: trigger + Popover + Command with grouped options. */
function ComboboxPicker({
  placeholder,
  searchPlaceholder,
  emptyLabel,
  disabled = false,
  onSelect,
  groups,
}: {
  placeholder: string;
  searchPlaceholder: string;
  emptyLabel: string;
  disabled?: boolean;
  onSelect: (value: string) => void;
  groups: { heading?: string; items: { value: string; label: string }[] }[];
}) {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          disabled={disabled}
          className="w-full justify-between font-normal"
        >
          <span className="truncate text-muted-foreground">{placeholder}</span>
          <ChevronsUpDown className="ml-2 size-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-(--radix-popover-trigger-width) p-0" align="start">
        <Command>
          <CommandInput placeholder={searchPlaceholder} />
          <CommandList>
            <CommandEmpty>{emptyLabel}</CommandEmpty>
            {groups.map((group, i) => (
              <CommandGroup key={group.heading ?? i} heading={group.heading}>
                {group.items.map((item) => (
                  <CommandItem
                    key={item.value}
                    value={item.label}
                    onSelect={() => {
                      onSelect(item.value);
                      setOpen(false);
                    }}
                  >
                    <Check className="opacity-0" />
                    {item.label}
                  </CommandItem>
                ))}
              </CommandGroup>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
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
  const pathname = usePathname();
  const t = useTranslations("agents");
  const { user } = useUserDetail();
  const orgSlug = pathname.match(/^\/org\/([^/]+)/)?.[1];
  const integrationsPath = orgSlug
    ? `/org/${orgSlug}/integrations`
    : "/dashboard";
  const [pending, startTransition] = useTransition();
  const [aiPending, startAiTransition] = useTransition();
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
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiError, setAiError] = useState<string | null>(null);

  const skillLimit = skillLimitFor(user.plan, user.isSuperuser);
  const toolLimit = toolLimitFor(user.plan, user.isSuperuser);
  const skillsFull = skills.length >= skillLimit;
  const toolsFull = tools.length >= toolLimit;

  useEffect(() => {
    let cancelled = false;
    getConnectorStates(agent.orgId)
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

  const skillGroups = useMemo(
    () =>
      SKILL_CATEGORIES.map((category) => ({
        heading: category,
        items: SKILL_CATALOG.filter(
          (s) => s.category === category && !skills.includes(s.name),
        ).map((s) => ({ value: s.name, label: s.name })),
      })).filter((g) => g.items.length > 0),
    [skills],
  );

  const toolGroups = useMemo(
    () => [
      {
        items: connected
          .filter((c) => !tools.includes(c))
          .map((slug) => ({ value: slug, label: TOOL_LABELS.get(slug) ?? slug })),
      },
    ],
    [connected, tools],
  );

  function addSkill(value: string) {
    if (skillsFull || skills.includes(value)) return;
    setSkills([...skills, value]);
  }

  function aiImprove() {
    if (!aiPrompt.trim()) return;
    setAiError(null);
    startAiTransition(async () => {
      try {
        const refined = await refineAgentFields({
          name,
          role: agent.role,
          current: { description, objective, instructions, outputFormat },
          userPrompt: aiPrompt,
        });
        setDescription(refined.description);
        setObjective(refined.objective);
        setInstructions(refined.instructions);
        setOutputFormat(refined.outputFormat);
      } catch (e) {
        setAiError(
          e instanceof Error && e.message ? e.message : t("failedAiAssist"),
        );
      }
    });
  }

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
      <SheetContent className="w-full gap-0 overflow-y-auto sm:max-w-xl lg:max-w-2xl">
        <SheetHeader>
          <SheetTitle>{t("editTitle")}</SheetTitle>
          <SheetDescription>{agent.agentId}</SheetDescription>
        </SheetHeader>
        <div className="flex-1 space-y-4 p-4">
          <div className="space-y-2 rounded-md border bg-muted/50 p-3">
            <div className="flex items-center gap-1.5 text-sm font-medium">
              <Sparkles className="text-primary size-4" /> {t("aiAssistTitle")}
            </div>
            <p className="text-muted-foreground text-xs">{t("aiAssistHint")}</p>
            <Textarea
              rows={2}
              value={aiPrompt}
              placeholder={t("aiAssistPlaceholder")}
              onChange={(e) => setAiPrompt(e.target.value)}
            />
            {aiError && <p className="text-destructive text-xs">{aiError}</p>}
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={aiImprove}
              disabled={aiPending || !aiPrompt.trim()}
            >
              {aiPending ? t("aiAssistApplying") : t("aiAssistButton")}
            </Button>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="edit-name">{t("fieldName")}</Label>
            <Input id="edit-name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="edit-description">{t("fieldDescription")}</Label>
            <Textarea
              id="edit-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="edit-objective">{t("fieldObjective")}</Label>
              <Textarea
                id="edit-objective"
                rows={4}
                value={objective}
                onChange={(e) => setObjective(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-instructions">{t("fieldInstructions")}</Label>
              <Textarea
                id="edit-instructions"
                rows={4}
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
              />
            </div>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-1.5">
              <Label>{t("toolsLabel")}</Label>
              <p className="text-muted-foreground text-xs">
                {t("toolsUsage", {
                  used: tools.length,
                  limit: user.isSuperuser ? "∞" : toolLimit,
                })}
              </p>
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
              {connected.length > 0 ? (
                toolsFull ? (
                  <p className="text-xs text-amber-600">{t("toolsLimitReached")}</p>
                ) : (
                  <ComboboxPicker
                    placeholder={t("addToolPlaceholder")}
                    searchPlaceholder={t("searchTools")}
                    emptyLabel={t("noToolsFound")}
                    onSelect={(slug) => setTools([...tools, slug])}
                    groups={toolGroups}
                  />
                )
              ) : (
                <p className="text-muted-foreground text-xs">
                  {t("connectMoreTools")}{" "}
                  <Link href={integrationsPath} className="underline">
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
              <p className="text-muted-foreground text-xs">
                {t("skillsUsage", {
                  used: skills.length,
                  limit: user.isSuperuser ? "∞" : skillLimit,
                })}
              </p>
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
              {skillsFull ? (
                <p className="text-xs text-amber-600">{t("skillsLimitReached")}</p>
              ) : (
                <ComboboxPicker
                  placeholder={t("addSkillPlaceholder")}
                  searchPlaceholder={t("searchSkills")}
                  emptyLabel={t("noSkillsFound")}
                  onSelect={addSkill}
                  groups={skillGroups}
                />
              )}
              <div className="flex gap-2">
                <Input
                  value={customSkill}
                  placeholder={t("customSkillPlaceholder")}
                  className="h-8"
                  onChange={(e) => setCustomSkill(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && customSkill.trim()) {
                      e.preventDefault();
                      addSkill(customSkill.trim());
                      setCustomSkill("");
                    }
                  }}
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={
                    !customSkill.trim() ||
                    skills.includes(customSkill.trim()) ||
                    skillsFull
                  }
                  onClick={() => {
                    addSkill(customSkill.trim());
                    setCustomSkill("");
                  }}
                >
                  {t("addSkill")}
                </Button>
              </div>
              <p className="text-muted-foreground text-xs">
                <Link href="/skills" className="underline">
                  {t("browseSkillsCatalog")}
                </Link>
              </p>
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
              rows={3}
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
