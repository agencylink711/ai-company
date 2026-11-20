import type { Metadata } from "next";
import { Geist, Fraunces } from "next/font/google";
import { notFound } from "next/navigation";
import { ClerkProvider } from "@clerk/nextjs";
import { ThemeProvider } from "next-themes";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { ReactNode } from "react";
import { routing } from "@/i18n/routing";
import { SITE_LOCALES, SITE_URL, localePath } from "@/lib/site-url";
import { PageTracker } from "@/components/analytics/page-tracker";
import { GaScript } from "@/components/analytics/ga-script";
import { cn } from "@/lib/utils";
import "../globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  const languages = Object.fromEntries([
    ...SITE_LOCALES.map((l) => [l, SITE_URL + localePath(l)]),
    ["x-default", `${SITE_URL}/en`],
  ]);
  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: t("title"),
      template: "%s | RunKilo",
    },
    description: t("description"),
    alternates: {
      canonical: SITE_URL + localePath(locale),
      languages,
    },
    openGraph: {
      type: "website",
      siteName: "RunKilo",
      url: SITE_URL + localePath(locale),
      locale,
      title: t("title"),
      description: t("description"),
    },
    twitter: {
      card: "summary_large_image",
      title: t("title"),
      description: t("description"),
    },
  };
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  return (
    <ClerkProvider>
      <html
        lang={locale}
        suppressHydrationWarning
        className={cn("h-full", "antialiased", geistSans.variable, fraunces.variable, "font-mono")}
      >
        <body className="min-h-full flex flex-col">
          <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
            <NextIntlClientProvider>{children}</NextIntlClientProvider>
          </ThemeProvider>
          <PageTracker locale={locale} />
          <GaScript />
        </body>
      </html>
    </ClerkProvider>
  );
}
