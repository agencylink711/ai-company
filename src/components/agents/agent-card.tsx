"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import {
  Archive,
  Bot,
  CalendarClock,
  MessageSquareText,
  MoreVertical,
  Network,
  Pause,
  Pin,
  PinOff,
  Play,
  Wrench,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AgentAvatar } from "@/components/agents/agent-avatar";
import { AgentEditSheet } from "@/components/agents/agent-edit-sheet";
import { ChatDrawer } from "@/components/agents/chat-drawer";
import { setAgentPin, setAgentStatus } from "@/app/[locale]/(dashboard)/agents/actions";
import type { AgentConfig } from "@/db/schema";

const STATUS_STYLE: Record<string, string> = {
  active: "bg-primary/10 text-primary",
  paused: "bg-amber-500/10 text-amber-600",
  archived: "bg-muted text-muted-foreground",
};

const MAX_PIN = 5;

export function AgentCard({
  agent,
  orgSlug,
  canHaveSubagents = false,
  onOpenGoals,
}: {
  agent: AgentConfig;
  orgSlug?: string;
  canHaveSubagents?: boolean;
  onOpenGoals?: () => void;
}) {
  const t = useTranslations("agents");
  const [editOpen, setEditOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  function changeStatus(status: "active" | "paused" | "archived") {
    startTransition(async () => {
      try {
        await setAgentStatus(agent.agentId, status);
        toast.success(t("statusUpdated", { status }));
      } catch (e) {
        toast.error(e instanceof Error ? e.message : t("failedToUpdate"));
      }
    });
  }

  function pin(rank: number | null) {
    startTransition(async () => {
      try {
        await setAgentPin(agent.agentId, rank);
        if (rank !== null) toast.success(t("pinnedTo", { position: rank }));
      } catch (e) {
        toast.error(e instanceof Error ? e.message : t("failedToUpdate"));
      }
    });
  }

  return (
    <Card className="flex flex-col">
      <CardHeader className="flex-row items-start gap-3 space-y-0">
        <button
          type="button"
          className="flex min-w-0 flex-1 items-start gap-3 text-left"
          aria-label={`Edit ${agent.name}`}
          onClick={() => onOpenGoals?.()}
        >
          <AgentAvatar agentId={agent.agentId} name={agent.name} />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              {agent.pinnedRank !== null && (
                <span className="inline-flex items-center gap-0.5 rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-medium text-primary">
                  <Pin className="size-3" /> {agent.pinnedRank}
                </span>
              )}
              <h3 className="truncate font-medium">{agent.name}</h3>
              <Badge variant="outline" className={STATUS_STYLE[agent.status]}>
                {agent.status}
              </Badge>
            </div>
            <p className="text-muted-foreground truncate text-xs">
              {agent.role ?? t("defaultRole")}
              {agent.department ? ` · ${agent.department}` : ""}
            </p>
          </div>
        </button>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              size="icon-sm"
              disabled={pending}
              className="bg-primary text-primary-foreground hover:bg-primary/90"
              aria-label={t("agentActions")}
            >
              <MoreVertical className="size-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={() => setEditOpen(true)}>
              {t("editAgent")}
            </DropdownMenuItem>
            {canHaveSubagents && orgSlug && (
              <DropdownMenuItem asChild>
                <Link
                  href={`/agents/create?org=${orgSlug}&parent=${agent.agentId}`}
                >
                  <Network className="size-4" /> {t("addSubagent")}
                </Link>
              </DropdownMenuItem>
            )}
            {agent.status !== "archived" && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger>
                    <Pin className="mr-2 size-4" /> {t("pinToPosition")}
                  </DropdownMenuSubTrigger>
                  <DropdownMenuSubContent>
                    {Array.from({ length: MAX_PIN }, (_, i) => i + 1).map((rank) => (
                      <DropdownMenuItem key={rank} onSelect={() => pin(rank)}>
                        {t("pinPosition", { position: rank })}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuSubContent>
                </DropdownMenuSub>
                {agent.pinnedRank !== null && (
                  <DropdownMenuItem onSelect={() => pin(null)}>
                    <PinOff className="size-4" /> {t("unpin")}
                  </DropdownMenuItem>
                )}
              </>
            )}
            {agent.status === "paused" ? (
              <DropdownMenuItem onSelect={() => changeStatus("active")}>
                <Play className="size-4" /> {t("resume")}
              </DropdownMenuItem>
            ) : agent.status === "active" ? (
              <DropdownMenuItem onSelect={() => changeStatus("paused")}>
                <Pause className="size-4" /> {t("pause")}
              </DropdownMenuItem>
            ) : null}
            {agent.status !== "archived" && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="destructive"
                  onSelect={() => changeStatus("archived")}
                >
                  <Archive className="size-4" /> {t("archive")}
                </DropdownMenuItem>
              </>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </CardHeader>

      <CardContent className="flex-1 space-y-3">
        <p className="text-muted-foreground line-clamp-2 text-sm">
          {agent.description || agent.objective}
        </p>
        <div className="flex flex-wrap gap-1.5">
          {agent.skills.slice(0, 4).map((skill) => (
            <Badge key={skill} variant="secondary" className="text-xs">
              {skill}
            </Badge>
          ))}
          {agent.skills.length > 4 && (
            <Badge variant="secondary" className="text-xs">
              +{agent.skills.length - 4}
            </Badge>
          )}
        </div>
        <div className="text-muted-foreground flex items-center gap-4 text-xs">
          <span className="inline-flex items-center gap-1">
            <Wrench className="size-3.5" /> {t("toolsCount", { count: agent.tools.length })}
          </span>
          {agent.schedule && (
            <span className="inline-flex items-center gap-1">
              <CalendarClock className="size-3.5" /> {agent.schedule.type}
            </span>
          )}
        </div>
      </CardContent>

      <CardFooter className="gap-2">
        <Button
          size="sm"
          variant="outline"
          className="flex-1"
          onClick={() => toast(t("runsPhase6"))}
        >
          <Bot className="size-4" /> {t("run")}
        </Button>
        <Button size="sm" className="flex-1" onClick={() => setChatOpen(true)}>
          <MessageSquareText className="size-4" /> {t("chat")}
        </Button>
      </CardFooter>

      <AgentEditSheet agent={agent} open={editOpen} onOpenChange={setEditOpen} />
      <ChatDrawer agent={agent} open={chatOpen} onOpenChange={setChatOpen} />
    </Card>
  );
}
