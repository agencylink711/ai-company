import "./landing.css";
import { SiteHeader } from "@/components/landing/site-header";
import { Hero } from "@/components/landing/hero";
import { Features, HowItWorks, StatsBand } from "@/components/landing/sections";
import { Pricing, TemplateShowcase } from "@/components/landing/showcase";
import { Faq } from "@/components/landing/faq";
import { FinalCta, SiteFooter } from "@/components/landing/cta-footer";
import { useLocale, useTranslations } from "next-intl";
import { LandingJsonLd } from "@/components/landing/landing-jsonld";

const NAV_ITEMS = (t: (key: string) => string) => [
  { href: "#how-it-works", label: t("howItWorks") },
  { href: "#features", label: t("features") },
  { href: "#templates", label: t("templates") },
  { href: "#pricing", label: t("pricing") },
  { href: "#faq", label: t("faq") },
];

export default function Home() {
  const t = useTranslations("landing.nav");
  const locale = useLocale();

  return (
    <div className="landing min-h-svh">
      <SiteHeader items={NAV_ITEMS(t)} />
      <main>
        <Hero />
        <StatsBand />
        <HowItWorks />
        <Features />
        <TemplateShowcase />
        <Pricing />
        <Faq />
        <FinalCta />
      </main>
      <SiteFooter />
      <LandingJsonLd locale={locale} />
    </div>
  );
}
