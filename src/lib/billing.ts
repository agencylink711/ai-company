import "server-only";

import Stripe from "stripe";

export type PaidPlan = "pro" | "scale";

export type PlanDefinition = {
  key: string;
  name: string;
  priceId: string | null;
  monthlyAgentCredits: number;
  monthlyUsageCredits: number;
};

/**
 * Server-side pricing constants — never trust client-computed amounts.
 * Price IDs were created in Stripe test mode (products `RunKilo Pro` /
 * `RunKilo Scale`, EUR, monthly). Going live = swap to live-mode price IDs.
 */
export const PLANS: Record<string, PlanDefinition> = {
  free: {
    key: "free",
    name: "Starter",
    priceId: null,
    monthlyAgentCredits: 3,
    monthlyUsageCredits: 200,
  },
  pro: {
    key: "pro",
    name: "Pro",
    priceId: "price_1UIQKuAQrSybpArMVpKRYsjZ", // €79/month
    monthlyAgentCredits: 25,
    monthlyUsageCredits: 2500,
  },
  scale: {
    key: "scale",
    name: "Scale",
    priceId: "price_1UIQKuAQrSybpArMSbKZlUmo", // €249/month
    monthlyAgentCredits: 75,
    monthlyUsageCredits: 10000,
  },
  // Concierge (custom pricing, sold via sales) — internal plan key `business`.
  business: {
    key: "business",
    name: "Concierge",
    priceId: null,
    monthlyAgentCredits: 0,
    monthlyUsageCredits: 0,
  },
};

/** Stripe price ID → plan key, for webhook resolution. */
export const PRICE_TO_PLAN: Record<string, string> = Object.fromEntries(
  Object.values(PLANS)
    .filter((p) => p.priceId)
    .map((p) => [p.priceId as string, p.key]),
);

export const CHECKOUTABLE_PLANS: PaidPlan[] = ["pro", "scale"];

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

export function isBillingConfigured(): boolean {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}