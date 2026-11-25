import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { LegalPage } from "@/components/landing/legal-page";
import { routing } from "@/i18n/routing";
import { WIDERRUF } from "@/lib/legal-content";
import { legalMetadata } from "@/lib/legal-metadata";
import "../landing.css";

export function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  return params.then(({ locale }) => legalMetadata(WIDERRUF, locale, "/widerruf"));
}

export default async function WiderrufPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  return <LegalPage document={WIDERRUF} />;
}
