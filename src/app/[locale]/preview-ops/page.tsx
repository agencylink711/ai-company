import "./../landing.css";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { OpsPreview, type OpsVariant } from "@/components/landing/ops-preview";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

const VARIANTS: OpsVariant[] = ["activity", "approval", "build"];

export default async function PreviewPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  return (
    <div className="landing min-h-svh">
      <nav className="lp-wrap lp-preview-nav" aria-label="Preview variants">
        <b>Ops preview</b>
        {VARIANTS.map((v, i) => (
          <a key={v} href={`#${v}`}>
            0{i + 1}: {v}
          </a>
        ))}
      </nav>
      <main>
        {VARIANTS.map((v) => (
          <div key={v} id={v}>
            <OpsPreview variant={v} showIndex />
          </div>
        ))}
      </main>
    </div>
  );
}
