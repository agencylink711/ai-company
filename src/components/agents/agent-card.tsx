"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import {
  Archive,
  Bot,
  CalendarClock,
  MessageSquareText,
  MoreVertical,
  Pause,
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
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { AgentAvatar } from "@/components/agents/agent-avatar";
import { AgentEditSheet } from "@/components/agents/agent-edit-sheet";
import { ChatDrawer } from "@/components/agents/chat-drawer";
import { setAgentStatus } from "@/app/(dashboard)/agents/actions";
import type { AgentConfig } from "@/db/schema";

const STATUS_STYLE: Record<string, string> = {
  active: "bg-emerald-500/10 text-emerald-600",
  paused: "bg-amber-500/10 text-amber-600",
  archived: "bg-muted text-muted-foreground",
};

export function AgentCard({ agent }: { agent: AgentConfig }) {
  const [editOpen, setEditOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  function changeStatus(status: "active" | "paused" | "archived") {
    startTransition(async () => {
      try {
        await setAgentStatus(agent.agentId, status);
        toast.success(`Agent ${status === "active" ? "resumed" : status}.`);
      } catch (e) {
        toast.error(e instanceof Error ? e.message : "Failed to update agent");
      }
    });
  }

  return (
    <Card className="flex flex-col">
      <CardHeader className="flex-row items-start gap-3 space-y-0">
        <AgentAvatar agentId={agent.agentId} name={agent.name} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h3 className="truncate font-medium">{agent.name}</h3>
            <Badge variant="outline" className={STATUS_STYLE[agent.status]}>
              {agent.status}
            </Badge>
          </div>
          <p className="text-muted-foreground truncate text-xs">
            {agent.role ?? "Agent"}
            {agent.department ? ` · ${agent.department}` : ""}
          </p>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon-sm" disabled={pending}>
              <MoreVertical className="size-4" />
              <span className="sr-only">Agent actions</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={() => setEditOpen(true)}>
              Edit agent
            </DropdownMenuItem>
            {agent.status === "paused" ? (
              <DropdownMenuItem onSelect={() => changeStatus("active")}>
                <Play className="size-4" /> Resume
              </DropdownMenuItem>
            ) : agent.status === "active" ? (
              <DropdownMenuItem onSelect={() => changeStatus("paused")}>
                <Pause className="size-4" /> Pause
              </DropdownMenuItem>
            ) : null}
            {agent.status !== "archived" && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="destructive"
                  onSelect={() => changeStatus("archived")}
                >
                  <Archive className="size-4" /> Archive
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
            <Wrench className="size-3.5" /> {agent.tools.length} tools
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
          onClick={() => toast("Runs arrive in Phase 6 — scheduling MVP.")}
        >
          <Bot className="size-4" /> Run
        </Button>
        <Button size="sm" className="flex-1" onClick={() => setChatOpen(true)}>
          <MessageSquareText className="size-4" /> Chat
        </Button>
      </CardFooter>

      <AgentEditSheet agent={agent} open={editOpen} onOpenChange={setEditOpen} />
      <ChatDrawer agent={agent} open={chatOpen} onOpenChange={setChatOpen} />
    </Card>
  );
}
