"use server";

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { auth } from "@clerk/nextjs/server";
import {
  getOrCreateStripeCustomer,
  getStripe,
  PLANS,
} from "@/lib/billing";
import { normalizeCheckoutEmail, parseCheckoutPlan } from "@/lib/checkout-policy";
import { localePath, SITE_URL } from "@/lib/site-url";
import {
  getOrCreateGuestUser,
  isSuperuserEmail,
  requireUserRow,
} from "@/lib/user-service";

/**
 * POST-only. Next.js server actions run on POST, so prefetching the checkout
 * GET route or a crawler visiting it cannot create a Stripe session or
 * customer. Signed-in buyers use their Clerk identity; guests pay with an
 * email address and claim the same user row when they sign in afterwards.
 */
export async function createCheckoutSession(
  plan: string,
  formData: FormData,
): Promise<void> {
  const planKey = parseCheckoutPlan(plan);
  if (!planKey) throw new Error(`Unknown checkout plan: ${plan}`);

  const priceId = PLANS[planKey].priceId;
  if (!priceId) throw new Error(`Stripe price is not configured for plan: ${planKey}`);

  const cookieLocale = (await cookies()).get("NEXT_LOCALE")?.value ?? "en";
  const checkoutPath = `${localePath(cookieLocale, "/checkout")}?plan=${planKey}`;
  const signedIn = Boolean((await auth()).userId);

  let userRow;
  if (signedIn) {
    userRow = await requireUserRow();
    // Founders already have unlimited credits. Never create a chargeable session.
    if (userRow.isSuperuser) redirect(localePath(cookieLocale, "/settings"));
  } else {
    const email = normalizeCheckoutEmail(formData.get("email"));
    if (!email || isSuperuserEmail(email)) redirect(`${checkoutPath}&error=email`);
    userRow = await getOrCreateGuestUser(email);
  }

  const customerId = await getOrCreateStripeCustomer(userRow);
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
