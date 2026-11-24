/**
 * Pure checkout policy. No Stripe, no DB, no `server-only`: safe to import from
 * server components, server actions and tests. Unknown or non-paid plan values
 * are rejected before any Stripe call happens.
 */

import { isPaidPlanKey, ONE_TIME_PRODUCTS, type PaidPlanKey } from "./pricing";

/** Accept only the three paid plan keys. `free`, `business` and junk return null. */
export function parseCheckoutPlan(value: string | undefined): PaidPlanKey | null {
  if (!value || !isPaidPlanKey(value)) return null;
  return value;
}

/**
 * Accept only a known one-time product key from Stripe session metadata.
 * Non-string and unknown values are ignored by the webhook — grants never come
 * from client-supplied amounts.
 */
export function resolveProductKey(metadata: Record<string, unknown>): string | null {
  const key = metadata.productKey;
  if (typeof key !== "string") return null;
  return Object.hasOwn(ONE_TIME_PRODUCTS, key) ? key : null;
}
