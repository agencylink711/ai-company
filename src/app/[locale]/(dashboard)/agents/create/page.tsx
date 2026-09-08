"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { CreateAgentWizard } from "@/components/agents/create-agent-wizard";

function CreateAgentBody() {
  const t = useTranslations("agents");
  const searchParams = useSearchParams();
  const org = searchParams.get("org") ?? undefined;
  const parent = searchParams.get("parent") ?? undefined;
  const department = searchParams.get("department") ?? undefined;

  return (
    <main className="flex-1 p-8">
      <h1 className="text-2xl font-semibold">{t("createAgent")}</h1>
      <p className="text-muted-foreground mt-1 mb-6">{t("createSubtitle")}</p>
      <CreateAgentWizard
        orgSlug={org}
        parentAgentId={parent}
        initialDepartment={department}
      />
    </main>
  );
}

export default function CreateAgentPage() {
  return (
    <Suspense>
      <CreateAgentBody />
    </Suspense>
  );
}
