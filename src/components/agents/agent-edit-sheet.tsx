"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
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
import { updateAgent } from "@/app/(dashboard)/agents/actions";
import type { AgentConfig, AgentSchedule } from "@/db/schema";

function EditForm({
  agent,
  onClose,
}: {
  agent: AgentConfig;
  onClose: () => void;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [name, setName] = useState(agent.name);
  const [description, setDescription] = useState(agent.description ?? "");
  const [objective, setObjective] = useState(agent.objective ?? "");
  const [instructions, setInstructions] = useState(agent.instructions ?? "");
  const [skills, setSkills] = useState(agent.skills.join(", "));
  const [outputFormat, setOutputFormat] = useState(agent.outputFormat ?? "");
  const [scheduleType, setScheduleType] = useState<AgentSchedule["type"] | "none">(
    agent.schedule?.type ?? "none",
  );
  const [scheduleTime, setScheduleTime] = useState(agent.schedule?.time ?? "09:00");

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
          skills: skills
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          schedule,
          outputFormat,
        });
        toast.success("Agent updated.");
        onClose();
        router.refresh();
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Failed to update agent");
      }
    });
  }

  return (
    <Sheet open onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="gap-0 overflow-y-auto sm:max-w-md">
        <SheetHeader>
          <SheetTitle>Edit agent</SheetTitle>
          <SheetDescription>{agent.agentId}</SheetDescription>
        </SheetHeader>
        <div className="flex-1 space-y-4 p-4">
          <div className="space-y-1.5">
            <Label htmlFor="edit-name">Name</Label>
            <Input id="edit-name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="edit-description">Description</Label>
            <Textarea
              id="edit-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="edit-objective">Objective</Label>
            <Textarea
              id="edit-objective"
              value={objective}
              onChange={(e) => setObjective(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="edit-instructions">Instructions</Label>
            <Textarea
              id="edit-instructions"
              rows={5}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="edit-skills">Skills (comma-separated tags)</Label>
            <Input id="edit-skills" value={skills} onChange={(e) => setSkills(e.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Schedule</Label>
              <Select
                value={scheduleType}
                onValueChange={(v) => setScheduleType(v as AgentSchedule["type"] | "none")}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No schedule</SelectItem>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="custom">Custom</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {scheduleType !== "none" && (
              <div className="space-y-1.5">
                <Label htmlFor="edit-time">Time (UTC)</Label>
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
            <Label htmlFor="edit-output">Output format</Label>
            <Textarea
              id="edit-output"
              value={outputFormat}
              onChange={(e) => setOutputFormat(e.target.value)}
            />
          </div>
        </div>
        <SheetFooter className="flex-row">
          <Button variant="outline" onClick={onClose} disabled={pending}>
            Cancel
          </Button>
          <Button onClick={save} disabled={pending}>
            {pending ? "Saving…" : "Save changes"}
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
