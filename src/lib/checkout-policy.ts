/**
 * Pure checkout policy. No Stripe, no DB, no `server-only`: safe to import from
 * server components, server actions and tests. Unknown or non-paid plan values
 * are rejected before any Stripe call happens.
 */

import { isPaidPlanKey, ONE_TIME_PRODUCTS, type PaidPlanKey } from "./pricing";

const TOPUP_BANNER_THRESHOLD = 10;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Normalise a guest checkout email. Returns null for anything unusable. */
export function normalizeCheckoutEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase();
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) return null;
  return email;
}

/** Accept only the three paid plan keys. `free` and junk return null. */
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

/**
 * Accept only one-time products that grant credits. Unknown keys are rejected
 * before any Stripe session or database write happens.
 */
export function parseTopupProduct(value: string | undefined): string | null {
  if (!value || !Object.hasOwn(ONE_TIME_PRODUCTS, value)) return null;
  return ONE_TIME_PRODUCTS[value].kind === "credits" ? value : null;
}

/**
 * Low credits pause new scheduled runs. Show the top-up prompt only to real
 * non-superusers below the threshold; superusers never pause.
 */
export function shouldShowTopupBanner(
  usageCredits: number,
  isSuperuser: boolean,
): boolean {
  return !isSuperuser && usageCredits < TOPUP_BANNER_THRESHOLD;
}
