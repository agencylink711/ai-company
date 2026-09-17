import { getTranslations } from "next-intl/server";
import { SkillsCatalogView } from "@/components/skills/skills-catalog-view";

export default function SkillsPage() {
  return <SkillsCatalogView />;
}

export async function generateMetadata() {
  const t = await getTranslations("skills");
  return { title: t("title") };
}
