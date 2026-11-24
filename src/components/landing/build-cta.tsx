"use client";

import { Show, SignInButton } from "@clerk/nextjs";
import { useLocale, useTranslations } from "next-intl";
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
  const locale = useLocale();
  const label = t("ctaBuild");
  const checkoutPath = `/${locale}/checkout?plan=${plan}`;

  return (
    <>
      <Show when="signed-out">
        <SignInButton mode="modal" forceRedirectUrl={checkoutPath}>
          <button type="button" className={className}>
            {label}
          </button>
        </SignInButton>
      </Show>
      <Show when="signed-in">
        <Link href={`/checkout?plan=${plan}`} className={className}>
          {label}
        </Link>
      </Show>
    </>
  );
}
