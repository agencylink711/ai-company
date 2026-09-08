import { getTranslations } from "next-intl/server";
import { OnboardingWizard } from "@/components/onboarding/onboarding-wizard";
import { getOrgTemplate } from "@/lib/templates-service";

export default async function OnboardingPage({
  searchParams,
}: {
  searchParams: Promise<{ template?: string | string[] }>;
}) {
  const params = await searchParams;
  const slug = Array.isArray(params.template) ? params.template[0] : params.template;
  const template = await getOrgTemplate(slug ?? "");
  const t = await getTranslations("onboarding");

  if (!template) {
    return (
      <main className="flex-1 p-8">
        <h1 className="text-2xl font-semibold">{t("unknownTemplate")}</h1>
        <p className="text-muted-foreground mt-2">
          {t("pickFromTemplatesFirst")}
        </p>
      </main>
    );
  }

  return (
    <main className="flex-1 p-8">
      <OnboardingWizard template={template} />
    </main>
  );
}
