"use client";

import { useTranslations } from "next-intl";
import { BuildCta } from "./build-cta";

/** Sticky primary action for small screens, where the hero CTA can fall below the fold. */
export function MobileCta() {
  const t = useTranslations("landing");

  return (
    <div className="lp-sticky-cta">
      <div>
        <BuildCta className="lp-btn lp-btn-primary lp-btn-sm" />
        <p className="lp-sticky-note">{t("sticky")}</p>
      </div>
    </div>
  );
}
