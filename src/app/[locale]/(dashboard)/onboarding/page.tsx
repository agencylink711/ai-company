import { getTranslations } from "next-intl/server";
import { OnboardingWizard } from "@/components/onboarding/onboarding-wizard";
import { getOrgTemplates } from "@/lib/templates-service";

export default async function OnboardingPage({
  searchParams,
}: {
  searchParams: Promise<{ template?: string | string[]; org?: string | string[] }>;
}) {
  const params = await searchParams;
  const slug = Array.isArray(params.template) ? params.template[0] : params.template;
  const org = Array.isArray(params.org) ? params.org[0] : params.org;
  const templates = await getOrgTemplates();
  // A paying buyer arrives here with no template in the checkout success URL.
  // Fall back to the first template so payment always leads to a hired team.
  const template = (slug && templates.find((item) => item.slug === slug)) || templates[0] || null;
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
      <OnboardingWizard template={template} orgSlug={org} />
    </main>
  );
}
