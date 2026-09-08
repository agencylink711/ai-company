"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import { useTranslations } from "next-intl";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { AgentAnatomy } from "@/components/agents/agent-anatomy";
import { useUserDetail } from "@/context/user-detail-context";
import type { AgentClarifications, AgentConfigDraft } from "@/lib/agent-schema";
import {
  createAgent,
  generateAgentConfig,
  getDepartmentNames,
  suggestAgentClarifications,
} from "@/app/[locale]/(dashboard)/agents/actions";

const CHIPS = [
  "chipMarketResearch",
  "chipSocialMedia",
  "chipCompliance",
  "chipSupport",
];

type Step = "describe" | "clarify" | "review" | "creating";

export function CreateAgentWizard({
  orgSlug,
  parentAgentId,
  initialDepartment,
}: {
  orgSlug?: string;
  parentAgentId?: string;
  initialDepartment?: string;
}) {
  const t = useTranslations("agents");
  const router = useRouter();
  const { user, refresh } = useUserDetail();
  const [step, setStep] = useState<Step>("describe");
  const [prompt, setPrompt] = useState("");
  const [questions, setQuestions] = useState<AgentClarifications | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [draft, setDraft] = useState<AgentConfigDraft | null>(null);
  const [department, setDepartment] = useState<string | null>(
    initialDepartment ?? null,
  );
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [departments, setDepartments] = useState<string[]>([]);

  useEffect(() => {
    if (!orgSlug) return;
    let cancelled = false;
    getDepartmentNames(orgSlug)
      .then((names) => {
        if (!cancelled) setDepartments(names);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [orgSlug]);

  function clarify() {
    if (prompt.trim().length < 10) {
      setError(t("minPromptError"));
      return;
    }
    setError(null);
    startTransition(async () => {
      try {
        setQuestions(await suggestAgentClarifications(prompt));
        setStep("clarify");
      } catch (e) {
        setError(e instanceof Error ? e.message : t("failedToStart"));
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
        setError(e instanceof Error ? e.message : t("failedToGenerate"));
      }
    });
  }

  function hire() {
    if (!draft) return;
    setError(null);
    setStep("creating");
    startTransition(async () => {
      try {
        await createAgent(
          { ...draft, department: department ?? draft.department },
          { orgSlug, parentAgentId },
        );
        toast.success(t("hired", { name: draft.name }));
        refresh();
        router.push(orgSlug ? `/org/${orgSlug}/agents` : "/agents");
      } catch (e) {
        setError(e instanceof Error ? e.message : t("failedToCreate"));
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
            <CardTitle>{t("describeTitle")}</CardTitle>
            <p className="text-muted-foreground text-sm">
              {t("describeHint", {
                credits: user.isSuperuser ? "∞" : user.agentCredits,
              })}
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              rows={4}
              placeholder={t("promptPlaceholder")}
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
                  {t(chip)}
                </button>
              ))}
            </div>
            <Button onClick={clarify} disabled={pending}>
              {pending ? t("thinking") : t("continue")}
            </Button>
          </CardContent>
        </Card>
      )}

      {step === "clarify" && questions && (
        <Card>
          <CardHeader>
            <CardTitle>{t("clarifyTitle")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            {questions.questions.map((q, i) => (
              <div key={q.id} className="space-y-1.5">
                <Label htmlFor={q.id}>
                  {t("questionLabel", { number: i + 1, text: q.text })}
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
              {pending ? t("designing") : t("generateAgent")}
            </Button>
          </CardContent>
        </Card>
      )}

      {draft && (step === "review" || step === "creating") && (
        <div className="space-y-4">
          <h2 className="font-medium">{t("reviewTitle")}</h2>
          <AgentAnatomy draft={draft} />
          {orgSlug && !parentAgentId && (
            <div className="space-y-1.5">
              <Label htmlFor="department-select">{t("assignDepartment")}</Label>
              <Select
                value={department ?? draft.department ?? ""}
                onValueChange={(v) => setDepartment(v || null)}
              >
                <SelectTrigger id="department-select" size="sm" className="max-w-xs">
                  <SelectValue placeholder={t("assignDepartmentPlaceholder")} />
                </SelectTrigger>
                <SelectContent>
                  {departments.map((d) => (
                    <SelectItem key={d} value={d}>
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-muted-foreground text-xs">{t("assignDepartmentHint")}</p>
            </div>
          )}
          {parentAgentId && (
            <p className="text-muted-foreground text-sm">
              {t("inheritsParentDepartment")}
            </p>
          )}
          <div className="flex items-center justify-between">
            <p className="text-muted-foreground text-sm">
              {t("costPrefix")}{" "}
              <span className="text-foreground font-medium">
                {t("creditsUnit")}
              </span>{" "}
              {t("costSuffix", {
                credits: user.isSuperuser ? "∞" : user.agentCredits,
              })}
            </p>
            <Button
              onClick={hire}
              disabled={pending || step === "creating" || (!user.isSuperuser && user.agentCredits < 1)}
            >
              {step === "creating" ? t("hiring") : t("hireAgent")}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
