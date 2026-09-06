"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { AgentAnatomy } from "@/components/agents/agent-anatomy";
import { useUserDetail } from "@/context/user-detail-context";
import type { AgentClarifications, AgentConfigDraft } from "@/lib/agent-schema";
import {
  createAgent,
  generateAgentConfig,
  suggestAgentClarifications,
} from "@/app/(dashboard)/agents/actions";

const CHIPS = [
  "A daily market-research analyst who summarizes competitor news",
  "A social-media manager who drafts 3 posts per week",
  "A compliance officer who reviews my weekly reports",
  "A customer-support agent who drafts email replies",
];

type Step = "describe" | "clarify" | "review" | "creating";

export function CreateAgentWizard() {
  const router = useRouter();
  const { user, refresh } = useUserDetail();
  const [step, setStep] = useState<Step>("describe");
  const [prompt, setPrompt] = useState("");
  const [questions, setQuestions] = useState<AgentClarifications | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [draft, setDraft] = useState<AgentConfigDraft | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function clarify() {
    if (prompt.trim().length < 10) {
      setError("Describe the agent in at least a few words.");
      return;
    }
    setError(null);
    startTransition(async () => {
      try {
        setQuestions(await suggestAgentClarifications(prompt));
        setStep("clarify");
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to start");
      }
    });
  }

  function generate() {
    if (!questions) return;
    setError(null);
    startTransition(async () => {
      try {
        const config = await generateAgentConfig(
          prompt,
          Object.fromEntries(questions.questions.map((q) => [q.text, answers[q.id] ?? ""])),
        );
        setDraft(config);
        setStep("review");
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to generate agent");
      }
    });
  }

  function hire() {
    if (!draft) return;
    setError(null);
    setStep("creating");
    startTransition(async () => {
      try {
        await createAgent(draft);
        toast.success(`${draft.name} is hired!`);
        refresh();
        router.push("/agents");
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to create agent");
        setStep("review");
      }
    });
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {error && (
        <div className="rounded-md border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {step === "describe" && (
        <Card>
          <CardHeader>
            <CardTitle>Create an agent</CardTitle>
            <p className="text-muted-foreground text-sm">
              Describe the AI employee you need in plain language. Cost: 1 agent credit
              (you have {user.agentCredits}).
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              rows={4}
              placeholder="e.g. An analyst who checks lottery statistics every morning and writes a short probability briefing…"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
            />
            <div className="flex flex-wrap gap-2">
              {CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  className="rounded-full border bg-muted/50 px-3 py-1 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                  onClick={() => setPrompt(chip)}
                >
                  {chip}
                </button>
              ))}
            </div>
            <Button onClick={clarify} disabled={pending}>
              {pending ? "Thinking…" : "Continue"}
            </Button>
          </CardContent>
        </Card>
      )}

      {step === "clarify" && questions && (
        <Card>
          <CardHeader>
            <CardTitle>A few questions first</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            {questions.questions.map((q, i) => (
              <div key={q.id} className="space-y-1.5">
                <Label htmlFor={q.id}>
                  {i + 1}. {q.text}
                </Label>
                {q.hint && <p className="text-muted-foreground text-xs">{q.hint}</p>}
                <Input
                  id={q.id}
                  value={answers[q.id] ?? ""}
                  onChange={(e) =>
                    setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                  }
                />
              </div>
            ))}
            <Button onClick={generate} disabled={pending}>
              {pending ? "Designing your agent…" : "Generate agent"}
            </Button>
          </CardContent>
        </Card>
      )}

      {draft && (step === "review" || step === "creating") && (
        <div className="space-y-4">
          <h2 className="font-medium">Agent anatomy — review before hiring</h2>
          <AgentAnatomy draft={draft} />
          <div className="flex items-center justify-between">
            <p className="text-muted-foreground text-sm">
              Cost: <span className="text-foreground font-medium">1 agent credit</span>{" "}
              (you have {user.agentCredits})
            </p>
            <Button
              onClick={hire}
              disabled={pending || step === "creating" || user.agentCredits < 1}
            >
              {step === "creating" ? "Hiring…" : "Hire Agent"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
