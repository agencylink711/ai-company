import { getTranslations } from "next-intl/server";
import { PLAN_DEFINITIONS } from "@/lib/pricing";
import { SITE_URL, localePath } from "@/lib/site-url";

const FAQ_COUNT = 5;
const OFFER_PLAN_KEYS = ["start", "pro", "scale"] as const;

/**
 * Server-rendered JSON-LD: WebApplication (with plan offers) + FAQPage
 * from the localized landing copy. Consumed by search engines; invisible.
 */
export async function LandingJsonLd({ locale }: { locale: string }) {
  const faq = await getTranslations({ locale, namespace: "landing.faq" });
  const meta = await getTranslations({ locale, namespace: "meta" });

  const faqEntries = Array.from({ length: FAQ_COUNT }, (_, i) => ({
    "@type": "Question",
    name: faq(`q${i + 1}`),
    acceptedAnswer: { "@type": "Answer", text: faq(`a${i + 1}`) },
  }));

  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: SITE_URL + localePath(locale),
        name: "RunKilo",
        inLanguage: locale,
      },
      {
        "@type": "WebApplication",
        "@id": `${SITE_URL}/#app`,
        name: "RunKilo",
        applicationCategory: "BusinessApplication",
        operatingSystem: "Web",
        url: SITE_URL + localePath(locale),
        description: meta("description"),
        inLanguage: locale,
        offers: OFFER_PLAN_KEYS.map((key) => {
          const plan = PLAN_DEFINITIONS[key];
          return {
            "@type": "Offer",
            name: plan.name,
            price: String(plan.monthlyPriceEur),
            priceCurrency: "EUR",
            url: SITE_URL + localePath(locale),
          };
        }),
      },
      {
        "@type": "FAQPage",
        "@id": `${SITE_URL}${localePath(locale)}#faq`,
        inLanguage: locale,
        mainEntity: faqEntries,
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(graph) }}
    />
  );
}
