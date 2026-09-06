"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { OrgChartView } from "@/components/onboarding/org-chart-view";
import { useUserDetail } from "@/context/user-detail-context";
import type { SeedTemplate } from "@/lib/seed-templates";
import type { InterviewQuestions, TailoredOrg } from "@/lib/org-schema";
import { generateOrg, hireTeam, startInterview } from "@/app/(dashboard)/onboarding/actions";

type Step = "interview" | "review" | "hiring";

export function OnboardingWizard({
  template,
}: {
  template: SeedTemplate;
}) {
  const router = useRouter();
  const { user } = useUserDetail();
  const [step, setStep] = useState<Step>("interview");
  const [questions, setQuestions] = useState<InterviewQuestions | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [org, setOrg] = useState<TailoredOrg | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const roleCount = org?.departments.reduce((n, d) => n + d.roles.length, 0) ?? 0;

  function beginInterview() {
    setError(null);
    startTransition(async () => {
      try {
        setQuestions(await startInterview(template.slug));
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to start interview");
      }
    });
  }

  function tailor() {
    if (!questions) return;
    setError(null);
    startTransition(async () => {
      try {
        const tailored = await generateOrg(
          template.slug,
          Object.fromEntries(questions.questions.map((q) => [q.text, answers[q.id] ?? ""])),
        );
        setOrg(tailored);
        setStep("review");
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to generate org chart");
      }
    });
  }

  function hire() {
    if (!org) return;
    setError(null);
    setStep("hiring");
    startTransition(async () => {
      try {
        await hireTeam({ templateSlug: template.slug, org });
        router.push("/agents");
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to hire team");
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

      {step === "interview" && !questions && (
        <Card>
          <CardHeader>
            <CardTitle>AI interview — {template.name}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              4 quick questions so your AI team fits your business. The CEO copilot
              conducts the interview.
            </p>
            <Button onClick={beginInterview} disabled={pending}>
              {pending ? "Preparing…" : "Start interview"}
            </Button>
          </CardContent>
        </Card>
      )}

      {step === "interview" && questions && (
        <Card>
          <CardHeader>
            <CardTitle>A few questions about your business</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5">
            {questions.questions.map((q, i) => (
              <div key={q.id} className="space-y-1.5">
                <Label htmlFor={q.id}>
                  {i + 1}. {q.text}
                </Label>
                {q.hint && <p className="text-xs text-muted-foreground">{q.hint}</p>}
                <Input
                  id={q.id}
                  value={answers[q.id] ?? ""}
                  onChange={(e) =>
                    setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                  }
                />
              </div>
            ))}
            <Button onClick={tailor} disabled={pending}>
              {pending ? "Tailoring your org…" : "Generate my org chart"}
            </Button>
          </CardContent>
        </Card>
      )}

      {org && (step === "review" || step === "hiring") && (
        <div className="space-y-4">
          <OrgChartView org={org} />
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              Cost: <span className="font-medium text-foreground">{roleCount} agent credits</span>{" "}
              (you have {user.agentCredits})
            </p>
            <Button onClick={hire} disabled={pending || step === "hiring" || roleCount > user.agentCredits}>
              {step === "hiring" ? "Hiring your team…" : "Hire Team"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
