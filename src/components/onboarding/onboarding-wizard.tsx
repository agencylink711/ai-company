"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { OrgChartView } from "@/components/onboarding/org-chart-view";
import { useUserDetail } from "@/context/user-detail-context";
import type { SeedTemplate } from "@/lib/seed-templates";
import type { InterviewQuestions, TailoredOrg } from "@/lib/org-schema";
import { validateContactDetails } from "@/lib/contact";
import {
  generateOrg,
  hireTeam,
  saveContactDetails,
  startInterview,
} from "@/app/[locale]/(dashboard)/onboarding/actions";

type Step = "contact" | "interview" | "review" | "hiring";

const CONTACT_ERROR_KEYS = {
  name: "contactErrorName",
  phone: "contactErrorPhone",
  consent: "contactErrorConsent",
} as const;

export function OnboardingWizard({
  template,
  orgSlug,
}: {
  template: SeedTemplate;
  orgSlug?: string;
}) {
  const router = useRouter();
  const t = useTranslations("onboarding");
  const tr = useTranslations("templates");
  const { user } = useUserDetail();
  const [step, setStep] = useState<Step>("contact");
  const [contact, setContact] = useState({
    name: user.name ?? "",
    phone: "",
    company: "",
    consent: false,
  });
  const [questions, setQuestions] = useState<InterviewQuestions | null>(null);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [org, setOrg] = useState<TailoredOrg | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const roleCount = org?.departments.reduce((n, d) => n + d.roles.length, 0) ?? 0;

  function saveContact() {
    setError(null);
    const input = {
      name: contact.name,
      phone: contact.phone,
      company: contact.company || undefined,
      consent: contact.consent,
    };
    const validation = validateContactDetails(input);
    if (!validation.ok) {
      setError(t(CONTACT_ERROR_KEYS[validation.field]));
      return;
    }
    startTransition(async () => {
      try {
        await saveContactDetails(input);
        setStep("interview");
      } catch (e) {
        setError(e instanceof Error ? e.message : t("failedToSaveContact"));
      }
    });
  }

  function beginInterview() {
    setError(null);
    startTransition(async () => {
      try {
        setQuestions(await startInterview(template.slug));
      } catch (e) {
        setError(e instanceof Error ? e.message : t("failedToStartInterview"));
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
        setError(e instanceof Error ? e.message : t("failedToGenerateOrg"));
      }
    });
  }

  function hire() {
    if (!org) return;
    setError(null);
    setStep("hiring");
    startTransition(async () => {
      try {
        await hireTeam({ templateSlug: template.slug, org, orgSlug });
        router.push(orgSlug ? `/org/${orgSlug}` : "/agents");
      } catch (e) {
        setError(e instanceof Error ? e.message : t("failedToHireTeam"));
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

      {step === "contact" && (
        <Card>
          <CardHeader>
            <CardTitle>{t("contactTitle")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">{t("contactIntro")}</p>
            <div className="space-y-1.5">
              <Label htmlFor="contact-name">{t("contactName")}</Label>
              <Input
                id="contact-name"
                value={contact.name}
                onChange={(e) => setContact((prev) => ({ ...prev, name: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="contact-phone">{t("contactPhone")}</Label>
              <Input
                id="contact-phone"
                type="tel"
                value={contact.phone}
                onChange={(e) => setContact((prev) => ({ ...prev, phone: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="contact-company">{t("contactCompany")}</Label>
              <Input
                id="contact-company"
                value={contact.company}
                onChange={(e) => setContact((prev) => ({ ...prev, company: e.target.value }))}
              />
            </div>
            <div className="flex items-start gap-2">
              <input
                id="contact-consent"
                type="checkbox"
                checked={contact.consent}
                onChange={(e) => setContact((prev) => ({ ...prev, consent: e.target.checked }))}
                className="mt-0.5 h-4 w-4 rounded border-input accent-primary"
              />
              <Label htmlFor="contact-consent" className="text-sm font-normal leading-snug">
                {t("contactConsent")}
              </Label>
            </div>
            <Button onClick={saveContact} disabled={pending}>
              {pending ? t("savingContact") : t("saveContact")}
            </Button>
          </CardContent>
        </Card>
      )}

      {step === "interview" && !questions && (
        <Card>
          <CardHeader>
            <CardTitle>
              {t("interviewTitle", {
                templateName: tr.has(`catalog.${template.slug}.name`)
                  ? tr(`catalog.${template.slug}.name`)
                  : template.name,
              })}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              {t("interviewIntro")}
            </p>
            <Button onClick={beginInterview} disabled={pending}>
              {pending ? t("preparing") : t("startInterview")}
            </Button>
          </CardContent>
        </Card>
      )}

      {step === "interview" && questions && (
        <Card>
          <CardHeader>
            <CardTitle>{t("fewQuestionsTitle")}</CardTitle>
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
              {pending ? t("tailoring") : t("generateOrgChart")}
            </Button>
          </CardContent>
        </Card>
      )}

      {org && (step === "review" || step === "hiring") && (
        <div className="space-y-4">
          <OrgChartView org={org} />
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              {user.isSuperuser ? (
                t.rich("costSuperuser", {
                  roleCount,
                  credits: (chunks) => (
                    <span className="font-medium text-foreground">{chunks}</span>
                  ),
                })
              ) : (
                t.rich("costLimited", {
                  roleCount,
                  agentCredits: user.agentCredits,
                  credits: (chunks) => (
                    <span className="font-medium text-foreground">{chunks}</span>
                  ),
                })
              )}
            </p>
            <Button
              onClick={hire}
              disabled={pending || step === "hiring" || (!user.isSuperuser && roleCount > user.agentCredits)}
            >
              {step === "hiring" ? t("hiring") : t("hireTeam")}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
