import { redirect } from "next/navigation";
import {
  getOrCreateStripeCustomer,
  getStripe,
  PLANS,
} from "@/lib/billing";
import { parseCheckoutPlan } from "@/lib/checkout-policy";
import { localePath, SITE_URL } from "@/lib/site-url";
import { requireUserRow } from "@/lib/user-service";

type Props = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ plan?: string }>;
};

/** Protected by proxy: Clerk signs anonymous visitors in, then returns here. */
export default async function CheckoutPage({ params, searchParams }: Props) {
  const { locale } = await params;
  const { plan: rawPlan } = await searchParams;

  const plan = parseCheckoutPlan(rawPlan);
  if (!plan) throw new Error(`Unknown checkout plan: ${rawPlan ?? ""}`);

  const priceId = PLANS[plan].priceId;
  if (!priceId) throw new Error(`Stripe price is not configured for plan: ${plan}`);

  const userRow = await requireUserRow();
  const customerId = await getOrCreateStripeCustomer(userRow);

  const session = await getStripe().checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${SITE_URL}${localePath(locale, "/onboarding")}`,
    cancel_url: `${SITE_URL}${localePath(locale)}#pricing`,
    metadata: { userId: userRow.id, planKey: plan },
    subscription_data: { metadata: { userId: userRow.id, planKey: plan } },
  });

  if (!session.url) throw new Error("Stripe checkout session has no URL");
  redirect(session.url);
}
