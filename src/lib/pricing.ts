/**
 * Pure pricing and entitlement catalog.
 *
 * Single source of truth for plan prices, monthly grants, limits and one-time
 * products. No `server-only`, no Stripe, no DB: safe to import from server
 * actions, webhooks, UI and tests. Amounts are EUR constants — never accept
 * client-computed prices or grants.
 */

export type PaidPlanKey = "start" | "pro" | "scale";

export type PlanDefinition = {
  key: string;
  name: string;
  monthlyPriceEur: number;
  monthlyAgentCredits: number;
  monthlyUsageCredits: number;
  maxOrgs: number;
  toolLimit: number;
  skillLimit: number;
};

export type OneTimeProduct = {
  key: string;
  priceEur: number;
  agentCredits: number;
  usageCredits: number;
  kind: "credits" | "assistance";
};

const UNLIMITED = Number.POSITIVE_INFINITY;

/**
 * Managed Payments requires a product tax code on every product, including
 * inline `price_data` products created at checkout time. Software services.
 */
export const STRIPE_PRODUCT_TAX_CODE = "txcd_10103001";

/**
 * `free` and `business` stay in the catalog for existing users. Only the three
 * paid keys are offered in the public checkout funnel.
 */
export const PLAN_DEFINITIONS: Record<string, PlanDefinition> = {
  free: {
    key: "free",
    name: "Starter",
    monthlyPriceEur: 0,
    monthlyAgentCredits: 3,
    monthlyUsageCredits: 200,
    maxOrgs: UNLIMITED,
    toolLimit: 2,
    skillLimit: 6,
  },
  start: {
    key: "start",
    name: "Start",
    monthlyPriceEur: 49,
    monthlyAgentCredits: 15,
    monthlyUsageCredits: 1500,
    maxOrgs: 1,
    toolLimit: 3,
    skillLimit: 6,
  },
  pro: {
    key: "pro",
    name: "Pro",
    monthlyPriceEur: 99,
    monthlyAgentCredits: 30,
    monthlyUsageCredits: 5000,
    maxOrgs: UNLIMITED,
    toolLimit: UNLIMITED,
    skillLimit: 12,
  },
  scale: {
    key: "scale",
    name: "Scale",
    monthlyPriceEur: 249,
    monthlyAgentCredits: 75,
    monthlyUsageCredits: 10000,
    maxOrgs: UNLIMITED,
    toolLimit: UNLIMITED,
    skillLimit: 25,
  },
  business: {
    key: "business",
    name: "Concierge",
    monthlyPriceEur: 0,
    monthlyAgentCredits: 0,
    monthlyUsageCredits: 0,
    maxOrgs: UNLIMITED,
    toolLimit: 10,
    skillLimit: 25,
  },
};

export const ONE_TIME_PRODUCTS: Record<string, OneTimeProduct> = {
  employee_pack: {
    key: "employee_pack",
    priceEur: 19,
    agentCredits: 10,
    usageCredits: 0,
    kind: "credits",
  },
  usage_pack: {
    key: "usage_pack",
    priceEur: 9,
    agentCredits: 0,
    usageCredits: 1000,
    kind: "credits",
  },
  assistance: {
    key: "assistance",
    priceEur: 49,
    agentCredits: 0,
    usageCredits: 0,
    kind: "assistance",
  },
};

const PAID_PLAN_KEYS = new Set<PaidPlanKey>(["start", "pro", "scale"]);

export function isPaidPlanKey(k: string): k is PaidPlanKey {
  return PAID_PLAN_KEYS.has(k as PaidPlanKey);
}

/** Superusers bypass every plan limit. Unknown plans fall back to Starter. */
export function orgLimitFor(plan: string, isSuperuser: boolean): number {
  if (isSuperuser) return UNLIMITED;
  return PLAN_DEFINITIONS[plan]?.maxOrgs ?? PLAN_DEFINITIONS.free.maxOrgs;
}

/**
 * Credit deltas for a one-time product. Callers must reject unknown keys
 * before touching Stripe or the database.
 */
export function creditDeltaForProduct(key: string): {
  agentCredits: number;
  usageCredits: number;
} {
  const product = ONE_TIME_PRODUCTS[key];
  if (!product) throw new Error(`Unknown product: ${key}`);
  return {
    agentCredits: product.agentCredits,
    usageCredits: product.usageCredits,
  };
}
