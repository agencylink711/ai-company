import { useTranslations } from "next-intl";
import { CreateAgentWizard } from "@/components/agents/create-agent-wizard";

export default function CreateAgentPage() {
  const t = useTranslations("agents");
  return (
    <main className="flex-1 p-8">
      <h1 className="text-2xl font-semibold">{t("createAgent")}</h1>
      <p className="text-muted-foreground mt-1 mb-6">{t("createSubtitle")}</p>
      <CreateAgentWizard />
    </main>
  );
}
