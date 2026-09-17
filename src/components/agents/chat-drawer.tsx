"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { useChat } from "@ai-sdk/react";
import {
  DefaultChatTransport,
  getToolName,
  lastAssistantMessageIsCompleteWithApprovalResponses,
  type ToolUIPart,
  type UIMessage,
} from "ai";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { ArrowUp, Square, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { AgentAvatar } from "@/components/agents/agent-avatar";
import type { AgentConfig } from "@/db/schema";

function Markdown({ text }: { text: string }) {
  return (
    <div className="prose prose-sm dark:prose-invert max-w-none [&>*:first-child]:mt-0 [&>*:last-child]:mb-0">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{text}</ReactMarkdown>
    </div>
  );
}

function textOf(message: UIMessage): string {
  return message.parts
    .filter((p) => p.type === "text")
    .map((p) => p.text)
    .join("");
}

function isToolPart(part: UIMessage["parts"][number]): part is ToolUIPart {
  return part.type.startsWith("tool-");
}

function ToolPartView({
  part,
  onApproval,
}: {
  part: ToolUIPart;
  onApproval: (id: string, approve: boolean) => void;
}) {
  const t = useTranslations("agents");
  const toolName = getToolName(part);
  if (part.state === "approval-requested") {
    return (
      <div className="my-1 rounded-md border border-purple-300/60 bg-purple-50 p-2 text-xs dark:border-purple-500/40 dark:bg-purple-500/10">
        <p className="flex items-center gap-1.5 font-medium">
          <Wrench className="size-3.5" />
          {toolName}
        </p>
        {part.input != null && (
          <pre className="mt-1 max-h-32 overflow-auto whitespace-pre-wrap break-all text-[10px] opacity-80">
            {JSON.stringify(part.input, null, 2)}
          </pre>
        )}
        <p className="mt-1 opacity-80">
          {t("approvalNotice")}
        </p>
        <div className="mt-2 flex gap-2">
          <Button size="sm" onClick={() => onApproval(part.approval.id, true)}>
            {t("approve")}
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => onApproval(part.approval.id, false)}
          >
            {t("deny")}
          </Button>
        </div>
      </div>
    );
  }

  const summary =
    part.state === "output-available" || part.state === "output-error"
      ? `${toolName} — ${part.state === "output-error" ? t("failed") : t("done")}`
      : toolName;
  return (
    <div className="text-muted-foreground my-1 flex items-center gap-1.5 text-[10px]">
      <Wrench className="size-3" />
      {summary}
    </div>
  );
}

function ChatBody({ agent, onClose }: { agent: AgentConfig; onClose: () => void }) {
  const t = useTranslations("agents");
  const [transport] = useState(
    () =>
      new DefaultChatTransport<UIMessage>({
        api: `/api/agents/${agent.agentId}/chat`,
      }),
  );

  const { messages, sendMessage, status, stop, error, clearError, addToolApprovalResponse } =
    useChat({
      id: agent.agentId,
      transport,
      sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithApprovalResponses,
    });
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const streaming = status === "submitted" || status === "streaming";

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  function send() {
    const text = input.trim();
    if (!text || streaming) return;
    clearError();
    void sendMessage({ text });
    setInput("");
  }

  function handleApproval(id: string, approve: boolean) {
    addToolApprovalResponse({ id, approved: approve });
  }

  return (
    <Sheet open onOpenChange={(o) => !o && onClose()} >
      <SheetContent className="flex w-full flex-col gap-0 sm:max-w-xl lg:max-w-2xl">
        <SheetHeader className="flex-row items-center gap-3 border-b">
          <AgentAvatar agentId={agent.agentId} name={agent.name} className="size-9" />
          <div className="min-w-0">
            <SheetTitle>{t("chatWith", { name: agent.name })}</SheetTitle>
            <SheetDescription className="truncate">
              {t("chatDescription", { role: agent.role ?? t("aiEmployee") })}
            </SheetDescription>
          </div>
        </SheetHeader>

        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          {messages.length === 0 && (
            <div className="text-muted-foreground mt-8 text-center text-sm">
              <p>{t("emptyGreeting", { role: agent.role ?? t("aiEmployee") })}</p>
              <p className="mt-1 text-xs">
                {t("emptySuggestion")}
              </p>
            </div>
          )}
          {messages.map((m) => (
            <div
              key={m.id}
              className={
                "flex " + (m.role === "user" ? "justify-end" : "justify-start")
              }
            >
              <div
                className={
                  "max-w-[85%] rounded-lg px-3 py-2 text-sm " +
                  (m.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted")
                }
              >
                {m.role === "assistant" ? (
                  <>
                    {m.parts.filter(isToolPart).map((part, i) => (
                      <ToolPartView
                        key={`${m.id}-tool-${i}`}
                        part={part}
                        onApproval={handleApproval}
                      />
                    ))}
                    <Markdown text={textOf(m)} />
                  </>
                ) : (
                  <p className="whitespace-pre-wrap">{textOf(m)}</p>
                )}
              </div>
            </div>
          ))}
          {streaming && (
            <div className="text-muted-foreground text-xs">{t("chatThinking")}</div>
          )}
          {error && (
            <div className="rounded-md border border-destructive/40 bg-destructive/5 p-2 text-xs text-destructive">
              {error.message}{" "}
              <button className="underline" onClick={() => clearError()}>
                {t("dismiss")}
              </button>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <div className="border-t p-3">
          <div className="flex items-end gap-2">
            <textarea
              rows={1}
              value={input}
              placeholder={t("messagePlaceholder", { name: agent.name })}
              className="max-h-32 flex-1 resize-none rounded-md border bg-transparent px-3 py-2 text-sm outline-none focus-visible:ring-1 focus-visible:ring-ring"
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
            />
            {streaming ? (
              <Button size="icon" variant="outline" onClick={stop}>
                <Square className="size-4" />
                <span className="sr-only">{t("stop")}</span>
              </Button>
            ) : (
              <Button size="icon" onClick={send} disabled={!input.trim()}>
                <ArrowUp className="size-4" />
                <span className="sr-only">{t("send")}</span>
              </Button>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

export function ChatDrawer({
  agent,
  open,
  onOpenChange,
}: {
  agent: AgentConfig;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  if (!open) return null;
  return <ChatBody agent={agent} onClose={() => onOpenChange(false)} />;
}
