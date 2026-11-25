"use server";

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { actionT } from "@/lib/action-i18n";
import { getOrCreateStripeCustomer, getStripe } from "@/lib/billing";
import { parseTopupProduct } from "@/lib/checkout-policy";
import { ONE_TIME_PRODUCTS, STRIPE_PRODUCT_TAX_CODE } from "@/lib/pricing";
import { localePath, SITE_URL } from "@/lib/site-url";
import { requireUserRow } from "@/lib/user-service";

/**
 * POST-only one-time top-up checkout. Amounts and grants come from the
 * server-side catalog; the client supplies only a product key, which is parsed
 * against that catalog before any Stripe call happens.
 */
export async function startTopupCheckout(productKey: string): Promise<void> {
  const key = parseTopupProduct(productKey);
  if (!key) throw new Error(`Unknown top-up product: ${productKey}`);

  const userRow = await requireUserRow();
  const cookieLocale = (await cookies()).get("NEXT_LOCALE")?.value ?? "en";
  const dashboardPath = localePath(cookieLocale, "/dashboard");
  if (userRow.isSuperuser) redirect(dashboardPath);

  const product = ONE_TIME_PRODUCTS[key];
  const t = await actionT("topup");
  const customerId = await getOrCreateStripeCustomer(userRow);

  const session = await getStripe().checkout.sessions.create({
    mode: "payment",
    customer: customerId,
    line_items: [
      {
        price_data: {
          currency: "eur",
          unit_amount: Math.round(product.priceEur * 100),
          product_data: { name: t(`products.${key}`), tax_code: STRIPE_PRODUCT_TAX_CODE },
        },
        quantity: 1,
      },
    ],
    success_url: `${SITE_URL}${dashboardPath}`,
    cancel_url: `${SITE_URL}${dashboardPath}`,
    metadata: { userId: userRow.id, productKey: key },
  });

  if (!session.url) throw new Error("Stripe checkout session has no URL");
  redirect(session.url);
}
