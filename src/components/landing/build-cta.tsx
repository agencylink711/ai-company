"use client";

import { Show, SignInButton } from "@clerk/nextjs";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export function BuildCta({ className = "lp-btn lp-btn-primary" }: { className?: string }) {
  const t = useTranslations("landing");
  const label = t("ctaBuild");

  return (
    <>
      <Show when="signed-out">
        <SignInButton mode="modal" forceRedirectUrl="/dashboard">
          <button type="button" className={className}>
            {label}
          </button>
        </SignInButton>
      </Show>
      <Show when="signed-in">
        <Link href="/dashboard" className={className}>
          {label}
        </Link>
      </Show>
    </>
  );
}
