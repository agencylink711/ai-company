import { Suspense } from "react";
import { useTranslations } from "next-intl";
import { IntegrationsCatalog } from "@/components/integrations/integrations-catalog";
import { isComposioConfigured } from "@/lib/composio";

export default function IntegrationsPage() {
  const t = useTranslations("integrations");
  const configured = isComposioConfigured();

  return (
    <main className="flex-1 space-y-6 p-8">
      <div>
        <h1 className="text-2xl font-semibold">{t("title")}</h1>
        <p className="text-muted-foreground mt-2">{t("subtitle")}</p>
      </div>
      <Suspense>
        <IntegrationsCatalog configured={configured} />
      </Suspense>
    </main>
  );
}
