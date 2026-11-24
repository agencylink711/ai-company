import "server-only";

import Stripe from "stripe";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { ONE_TIME_PRODUCTS, PLAN_DEFINITIONS } from "@/lib/pricing";

export type PaidPlan = "start" | "pro" | "scale";

export type PlanDefinition = {
  key: string;
  name: string;
  priceId: string | null;
  monthlyAgentCredits: number;
  monthlyUsageCredits: number;
};

/**
 * Server-side pricing constants — never trust client-computed amounts.
 * Display prices and grants live in `src/lib/pricing.ts`. Stripe price IDs are
 * env-overridable so test mode (local dev) and live mode (Vercel env vars)
 * share one codebase. Only the unchanged Scale tier has a baked-in test price;
 * the new Start and €99 Pro prices must be created in Stripe and supplied via
 * STRIPE_PRICE_ID_START / STRIPE_PRICE_ID_PRO. A wrong fallback would silently
 * charge the old €79 Pro price, so those two default to null instead.
 */
const TEST_PRICE_SCALE = "price_1UIQKuAQrSybpArMSbKZlUmo"; // €249/month

const PRICE_ID_ENV: Record<string, string | undefined> = {
  start: process.env.STRIPE_PRICE_ID_START,
  pro: process.env.STRIPE_PRICE_ID_PRO,
  scale: process.env.STRIPE_PRICE_ID_SCALE,
};

export const PLANS: Record<string, PlanDefinition> = Object.fromEntries(
  Object.values(PLAN_DEFINITIONS).map((definition) => [
    definition.key,
    {
      key: definition.key,
      name: definition.name,
      priceId:
        PRICE_ID_ENV[definition.key] ??
        (definition.key === "scale" ? TEST_PRICE_SCALE : null),
      monthlyAgentCredits: definition.monthlyAgentCredits,
      monthlyUsageCredits: definition.monthlyUsageCredits,
    },
  ]),
);

/** Stripe price ID → plan key, for webhook resolution. */
export const PRICE_TO_PLAN: Record<string, string> = Object.fromEntries(
  Object.values(PLANS)
    .filter((p) => p.priceId)
    .map((p) => [p.priceId as string, p.key]),
);

/**
 * Optional Stripe Price IDs for one-time products. Sessions created with
 * `price_data` carry the product key in metadata, so these are a fallback only;
 * grants always come from the server-side ONE_TIME_PRODUCTS catalog.
 */
const ONE_TIME_PRICE_ID_ENV: Record<string, string | undefined> = {
  employee_pack: process.env.STRIPE_PRICE_ID_EMPLOYEE_PACK,
  usage_pack: process.env.STRIPE_PRICE_ID_USAGE_PACK,
  assistance: process.env.STRIPE_PRICE_ID_ASSISTANCE,
};

/** Stripe price ID → one-time product key, for webhook resolution. */
export const PRICE_TO_PRODUCT: Record<string, string> = Object.fromEntries(
  Object.values(ONE_TIME_PRODUCTS).flatMap((product) => {
    const priceId = ONE_TIME_PRICE_ID_ENV[product.key];
    return priceId ? ([[priceId, product.key]] as [string, string][]) : [];
  }),
);

export const CHECKOUTABLE_PLANS: PaidPlan[] = ["start", "pro", "scale"];

export function isCheckoutablePlan(plan: string): plan is PaidPlan {
  return (CHECKOUTABLE_PLANS as string[]).includes(plan);
}

let stripeSingleton: Stripe | null = null;

export function getStripe(): Stripe {
  if (!process.env.STRIPE_SECRET_KEY) {
    throw new Error("STRIPE_SECRET_KEY is not configured");
  }
  if (!stripeSingleton) {
    stripeSingleton = new Stripe(process.env.STRIPE_SECRET_KEY);
  }
  return stripeSingleton;
}

type CheckoutUser = {
  id: string;
  email: string;
  name: string | null;
  stripeCustomerId: string | null;
};

/**
 * Resolve the Stripe customer for a user, creating and persisting one on first
 * checkout. Shared by the settings checkout action and the landing checkout
 * route so customer creation is written once.
 */
export async function getOrCreateStripeCustomer(user: CheckoutUser): Promise<string> {
  if (user.stripeCustomerId) return user.stripeCustomerId;

  const customer = await getStripe().customers.create({
    email: user.email,
    name: user.name ?? undefined,
    metadata: { userId: user.id },
  });
  await db
    .update(users)
    .set({ stripeCustomerId: customer.id })
    .where(eq(users.id, user.id));
  return customer.id;
}

export function isBillingConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}
