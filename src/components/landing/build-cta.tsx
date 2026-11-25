"use client";

import { Show } from "@clerk/nextjs";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { PaidPlanKey } from "@/lib/pricing";

export function BuildCta({
  className = "lp-btn lp-btn-primary",
  plan = "start",
}: {
  className?: string;
  plan?: PaidPlanKey;
}) {
  const t = useTranslations("landing");
  const label = t("ctaBuild");
  // next-intl Link adds the active locale prefix itself.
  const checkoutPath = `/checkout?plan=${plan}`;

  return (
    <>
      <Show when="signed-out">
        <Link href={checkoutPath} className={className}>
          {label}
        </Link>
      </Show>
      <Show when="signed-in">
        <Link href={`/checkout?plan=${plan}`} className={className}>
          {label}
        </Link>
      </Show>
    </>
  );
}
