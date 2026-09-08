"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createOrg } from "@/app/[locale]/(dashboard)/actions";
import { useTranslations } from "next-intl";

export function AddCompanyForm() {
  const t = useTranslations("companies");
  const router = useRouter();
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function submit() {
    const trimmed = name.trim();
    if (!trimmed || pending) return;
    setError(null);
    startTransition(async () => {
      try {
        const { slug } = await createOrg(trimmed);
        setName("");
        router.push(`/org/${slug}`);
      } catch (e) {
        setError(e instanceof Error ? e.message : t("createFailed"));
      }
    });
  }

  return (
    <div className="rounded-lg border bg-card p-4">
      <p className="text-sm font-medium">{t("addCompany")}</p>
      <p className="text-muted-foreground mt-1 text-xs">{t("addCompanyHint")}</p>
      <div className="mt-3 flex gap-2">
        <Input
          value={name}
          placeholder={t("companyNamePlaceholder")}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
        />
        <Button onClick={submit} disabled={pending || !name.trim()}>
          {pending ? t("creating") : t("create")}
        </Button>
      </div>
      {error && (
        <p className="mt-2 text-xs text-destructive">{error}</p>
      )}
    </div>
  );
}
