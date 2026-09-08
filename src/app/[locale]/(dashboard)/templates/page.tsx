import { getTranslations } from "next-intl/server";
import { TemplateGallery } from "@/components/onboarding/template-gallery";
import { getOrgTemplates } from "@/lib/templates-service";

export default async function TemplatesPage() {
  const templates = await getOrgTemplates();
  const t = await getTranslations("templates");
  return (
    <main className="flex-1 p-8">
      <h1 className="text-2xl font-semibold">{t("pickCompanyType")}</h1>
      <p className="text-muted-foreground mt-1 mb-6">
        {t("oneClickSubtitle")}
      </p>
      <TemplateGallery templates={templates} />
    </main>
  );
}
