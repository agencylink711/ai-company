import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { LegalPage } from "@/components/landing/legal-page";
import { routing } from "@/i18n/routing";
import { DATENSCHUTZ } from "@/lib/legal-content";
import "../landing.css";

export default async function DatenschutzPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  return <LegalPage document={DATENSCHUTZ} />;
}
