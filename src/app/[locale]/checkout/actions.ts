"use server";

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import {
  getOrCreateStripeCustomer,
  getStripe,
  PLANS,
} from "@/lib/billing";
import { parseCheckoutPlan } from "@/lib/checkout-policy";
import { localePath, SITE_URL } from "@/lib/site-url";
import { requireUserRow } from "@/lib/user-service";

/**
 * POST-only. Next.js server actions run on POST, so prefetching the checkout
 * GET route or a crawler visiting it cannot create a Stripe session or
 * customer. The plan key is bound on the server by the form; all prices and
 * grants still come from the server-side `PLANS` catalog.
 */
export async function createCheckoutSession(plan: string): Promise<void> {
  const planKey = parseCheckoutPlan(plan);
  if (!planKey) throw new Error(`Unknown checkout plan: ${plan}`);

  const priceId = PLANS[planKey].priceId;
  if (!priceId) throw new Error(`Stripe price is not configured for plan: ${planKey}`);

  const userRow = await requireUserRow();
  const customerId = await getOrCreateStripeCustomer(userRow);

  const cookieLocale = (await cookies()).get("NEXT_LOCALE")?.value ?? "en";
  const returnPath = localePath(cookieLocale);

  const session = await getStripe().checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${SITE_URL}${localePath(cookieLocale, "/onboarding")}`,
    cancel_url: `${SITE_URL}${returnPath}#pricing`,
    metadata: { userId: userRow.id, planKey },
    subscription_data: { metadata: { userId: userRow.id, planKey } },
  });

  if (!session.url) throw new Error("Stripe checkout session has no URL");
  redirect(session.url);
}
