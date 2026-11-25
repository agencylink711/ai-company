import type { Metadata } from "next";
import { isDraft, type LegalDocument } from "@/lib/legal-content";
import { SITE_LOCALES, SITE_URL, localePath } from "@/lib/site-url";

/** Draft legal pages must never be indexed by search engines. */
export function legalMetadata(
  document: LegalDocument,
  locale: string,
  path: string,
): Metadata {
  const draft = isDraft(document);
  return {
    title: document.title,
    description: `RunKilo ${document.title}`,
    robots: draft ? { index: false, follow: false } : undefined,
    alternates: {
      canonical: SITE_URL + localePath(locale, path),
      languages: Object.fromEntries(
        SITE_LOCALES.map((item) => [item, SITE_URL + localePath(item, path)]),
      ),
    },
  };
}
