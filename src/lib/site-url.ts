export const SITE_URL =
  process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ??
  "https://ai-company-three-pi.vercel.app";

export const SITE_LOCALES = ["en", "fr", "es", "de"] as const;

export type SiteLocale = (typeof SITE_LOCALES)[number];

export function localePath(locale: string, path = ""): string {
  return `/${locale}${path ? `/${path.replace(/^\//, "")}` : ""}`;
}
