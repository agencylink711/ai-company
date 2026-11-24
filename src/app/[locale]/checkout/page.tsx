import { useTranslations, hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { parseCheckoutPlan } from "@/lib/checkout-policy";
import { PLAN_DEFINITIONS, type PaidPlanKey } from "@/lib/pricing";
import { createCheckoutSession } from "./actions";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ plan?: string }>;
};

/**
 * GET renders only a confirmation form. Stripe session and customer creation
 * happens in the POST server action, so prefetch and crawlers are inert.
 * Protected by proxy: Clerk signs anonymous visitors in, then returns here.
 */
export default async function CheckoutPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const { plan: rawPlan } = await searchParams;

  if (!hasLocale(routing.locales, locale)) notFound();

  const plan = parseCheckoutPlan(rawPlan);
  if (!plan) throw new Error(`Unknown checkout plan: ${rawPlan ?? ""}`);

  setRequestLocale(locale);
  return <CheckoutConfirmation locale={locale} plan={plan} />;
}

function CheckoutConfirmation({ locale, plan }: { locale: string; plan: PaidPlanKey }) {
  const t = useTranslations("checkout");
  const definition = PLAN_DEFINITIONS[plan];
  const price = new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(definition.monthlyPriceEur);
  const startSession = createCheckoutSession.bind(null, plan);

  return (
    <main className="mx-auto flex max-w-md flex-1 flex-col justify-center gap-6 px-6 py-16">
      <div className="space-y-2">
        <h1 className="text-3xl font-semibold">{t("title")}</h1>
        <p className="text-lg font-medium">
          {definition.name} · {price}
          {t("perMonth")}
        </p>
        <p className="text-muted-foreground text-sm">{t("body")}</p>
      </div>
      <form action={startSession}>
        <Button type="submit" className="w-full">
          {t("submit")}
        </Button>
      </form>
      <Link
        href="/#pricing"
        className="text-primary text-sm underline underline-offset-4"
      >
        {t("back")}
      </Link>
    </main>
  );
}
