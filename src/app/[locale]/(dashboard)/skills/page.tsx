import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { SkillsCatalogView } from "@/components/skills/skills-catalog-view";
import { SITE_LOCALES, SITE_URL, localePath } from "@/lib/site-url";

export default function SkillsPage() {
  return <SkillsCatalogView />;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "skills" });
  const d = await getTranslations({ locale, namespace: "skills.meta" });
  return {
    title: t("title"),
    description: d("description"),
    robots: { index: true, follow: true },
    alternates: {
      canonical: SITE_URL + localePath(locale, "skills"),
      languages: Object.fromEntries([
        ...SITE_LOCALES.map((l) => [l, SITE_URL + localePath(l, "skills")]),
        ["x-default", SITE_URL + localePath("en", "skills")],
      ]),
    },
  };
}
