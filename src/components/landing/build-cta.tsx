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
  // next-intl Link adds the active locale prefix itself.
  return (
    <Link href={`/checkout?plan=${plan}`} className={className}>
      {t("ctaBuild")}
    </Link>
  );
}
