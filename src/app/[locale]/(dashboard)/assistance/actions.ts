"use server";

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { getOrCreateStripeCustomer, getStripe } from "@/lib/billing";
import { actionT } from "@/lib/action-i18n";
import { ONE_TIME_PRODUCTS, STRIPE_PRODUCT_TAX_CODE } from "@/lib/pricing";
import { localePath, SITE_URL } from "@/lib/site-url";
import { requireUserRow } from "@/lib/user-service";

/**
 * One-time assistance checkout. The amount and product key come from the
 * server-side catalog only; no client-supplied price is ever accepted.
 */
export async function startAssistanceCheckout(): Promise<void> {
  const product = ONE_TIME_PRODUCTS.assistance;
  if (!product || product.kind !== "assistance") {
    throw new Error("Assistance product is not configured");
  }

  const userRow = await requireUserRow();
  const customerId = await getOrCreateStripeCustomer(userRow);
  const cookieLocale = (await cookies()).get("NEXT_LOCALE")?.value ?? "en";
  const dashboardPath = localePath(cookieLocale, "/dashboard");
  const t = await actionT("assistance");

  const session = await getStripe().checkout.sessions.create({
    mode: "payment",
    customer: customerId,
    line_items: [
      {
        price_data: {
          currency: "eur",
          unit_amount: Math.round(product.priceEur * 100),
          product_data: { name: t("productName"), tax_code: STRIPE_PRODUCT_TAX_CODE },
        },
        quantity: 1,
      },
    ],
    success_url: `${SITE_URL}${dashboardPath}?assistance=success`,
    cancel_url: `${SITE_URL}${dashboardPath}`,
    metadata: { userId: userRow.id, productKey: "assistance" },
  });

  if (!session.url) throw new Error("Stripe checkout session has no URL");
  redirect(session.url);
}
