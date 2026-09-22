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
 * Price IDs are env-overridable so test mode (local dev, .env.local defaults)
 * and live mode (Vercel env vars) share one codebase. Live-mode prices were
 * created via the sandbox "copy to live account" flow (2026-09-22).
 */
const TEST_PRICE_PRO = "price_1UIQKuAQrSybpArMVpKRYsjZ"; // €79/month
const TEST_PRICE_SCALE = "price_1UIQKuAQrSybpArMSbKZlUmo"; // €249/month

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
    priceId: process.env.STRIPE_PRICE_ID_PRO ?? TEST_PRICE_PRO,
    monthlyAgentCredits: 25,
    monthlyUsageCredits: 2500,
  },
  scale: {
    key: "scale",
    name: "Scale",
    priceId: process.env.STRIPE_PRICE_ID_SCALE ?? TEST_PRICE_SCALE,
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