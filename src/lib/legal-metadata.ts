import type { Metadata } from "next";
import type { LegalDocument } from "@/lib/legal-content";
import { SITE_LOCALES, SITE_URL, localePath } from "@/lib/site-url";

/**
 * Legal pages are public during founding and testing by owner decision.
 * They carry a visible status notice instead of being hidden from search.
 */
export function legalMetadata(
  document: LegalDocument,
  locale: string,
  path: string,
): Metadata {
  return {
    title: document.title,
    description: `RunKilo ${document.title}. RunKilo befindet sich in Gründung und im Testbetrieb.`,
    alternates: {
      canonical: SITE_URL + localePath(locale, path),
      languages: Object.fromEntries(
        SITE_LOCALES.map((item) => [item, SITE_URL + localePath(item, path)]),
      ),
    },
  };
}
