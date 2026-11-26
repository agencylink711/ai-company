import "./landing.css";
import { SiteHeader } from "@/components/landing/site-header";
import { Hero } from "@/components/landing/hero";
import { Features, HowItWorks, StatsBand } from "@/components/landing/sections";
import { AfterPayment, Pricing, TemplateShowcase } from "@/components/landing/showcase";
import { Faq } from "@/components/landing/faq";
import { FinalCta, SiteFooter } from "@/components/landing/cta-footer";
import { OpsPreview } from "@/components/landing/ops-preview";
import { MobileCta } from "@/components/landing/mobile-cta";
import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { LandingJsonLd } from "@/components/landing/landing-jsonld";

const NAV_ITEMS = (t: (key: string) => string) => [
  { href: "#how-it-works", label: t("howItWorks") },
  { href: "#features", label: t("features") },
  { href: "#templates", label: t("templates") },
  { href: "#pricing", label: t("pricing") },
  { href: "#faq", label: t("faq") },
];

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  return <HomeContent locale={locale} />;
}

function HomeContent({ locale }: { locale: string }) {
  const t = useTranslations("landing.nav");

  return (
    <div className="landing min-h-svh">
      <a className="lp-skip" href="#main-content">
        {t("skip")}
      </a>
      <SiteHeader items={NAV_ITEMS(t)} />
      <main id="main-content">
        <Hero />
        <StatsBand />
        <HowItWorks />
        <OpsPreview variant="build" />
        <Features />
        <TemplateShowcase />
        <Pricing />
        <AfterPayment />
        <Faq />
        <FinalCta />
      </main>
      <MobileCta />
      <SiteFooter />
      <LandingJsonLd locale={locale} />
    </div>
  );
}
