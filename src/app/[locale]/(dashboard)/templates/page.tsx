import { getTranslations } from "next-intl/server";
import { TemplateGallery } from "@/components/onboarding/template-gallery";
import { getOrgTemplates } from "@/lib/templates-service";

export default async function TemplatesPage({
  searchParams,
}: {
  searchParams: Promise<{ org?: string | string[] }>;
}) {
  const params = await searchParams;
  const org = Array.isArray(params.org) ? params.org[0] : params.org;
  const templates = await getOrgTemplates();
  const t = await getTranslations("templates");
  return (
    <main className="flex-1 p-8">
      <h1 className="text-2xl font-semibold">{t("pickCompanyType")}</h1>
      <p className="text-muted-foreground mt-1 mb-6">
        {t("oneClickSubtitle")}
      </p>
      <TemplateGallery templates={templates} orgSlug={org} />
    </main>
  );
}
