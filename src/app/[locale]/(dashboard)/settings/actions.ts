"use server";

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { requireUserRow } from "@/lib/user-service";
import {
  getOrCreateStripeCustomer,
  getStripe,
  isCheckoutablePlan,
  PLANS,
} from "@/lib/billing";
import { localePath, SITE_URL } from "@/lib/site-url";

export async function startCheckout(plan: string): Promise<void> {
  if (!isCheckoutablePlan(plan)) throw new Error(`Unknown plan: ${plan}`);

  const userRow = await requireUserRow();
  if (userRow.isSuperuser) return; // superusers bypass checkout entirely

  const stripe = getStripe();
  const customerId = await getOrCreateStripeCustomer(userRow);

  const cookieLocale = (await cookies()).get("NEXT_LOCALE")?.value ?? "en";
  const settingsPath = localePath(cookieLocale, "/settings");

  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: customerId,
    line_items: [{ price: PLANS[plan].priceId!, quantity: 1 }],
    success_url: `${SITE_URL}${settingsPath}?checkout=success`,
    cancel_url: `${SITE_URL}${settingsPath}?checkout=cancel`,
    metadata: { userId: userRow.id, planKey: plan },
    subscription_data: {
      metadata: { userId: userRow.id, planKey: plan },
    },
  });

  if (!session.url) throw new Error("Stripe checkout session has no URL");
  redirect(session.url);
}

export async function startBillingPortal(): Promise<void> {
  const userRow = await requireUserRow();
  if (!userRow.stripeCustomerId) return;

  const cookieLocale = (await cookies()).get("NEXT_LOCALE")?.value ?? "en";
  const settingsPath = localePath(cookieLocale, "/settings");

  const session = await getStripe().billingPortal.sessions.create({
    customer: userRow.stripeCustomerId,
    return_url: `${SITE_URL}${settingsPath}`,
  });

  if (!session.url) throw new Error("Stripe portal session has no URL");
  redirect(session.url);
}