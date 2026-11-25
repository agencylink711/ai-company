import assert from "node:assert/strict";
import test from "node:test";

import de from "../messages/de.json";
import en from "../messages/en.json";
import es from "../messages/es.json";
import fr from "../messages/fr.json";
import {
  normalizeCheckoutEmail,
  parseCheckoutPlan,
  parseTopupProduct,
  shouldShowTopupBanner,
} from "../src/lib/checkout-policy";
import { PLAN_DEFINITIONS } from "../src/lib/pricing";

test("parseCheckoutPlan accepts only paid plan keys", () => {
  assert.equal(parseCheckoutPlan("start"), "start");
  assert.equal(parseCheckoutPlan("pro"), "pro");
  assert.equal(parseCheckoutPlan("scale"), "scale");

  assert.equal(parseCheckoutPlan("free"), null);
  assert.equal(parseCheckoutPlan(undefined), null);
  assert.equal(parseCheckoutPlan("bogus"), null);
  assert.equal(parseCheckoutPlan(""), null);
});

test("parseTopupProduct accepts only one-time credit products", () => {
  assert.equal(parseTopupProduct("usage_pack"), "usage_pack");
  assert.equal(parseTopupProduct("employee_pack"), "employee_pack");
  assert.equal(parseTopupProduct("assistance"), null);
  assert.equal(parseTopupProduct("bogus"), null);
  assert.equal(parseTopupProduct(""), null);
  assert.equal(parseTopupProduct(undefined), null);
});

test("guest checkout email is normalised and validated", () => {
  assert.equal(normalizeCheckoutEmail("  Buyer@Example.COM "), "buyer@example.com");
  assert.equal(normalizeCheckoutEmail("buyer@example.com"), "buyer@example.com");
  assert.equal(normalizeCheckoutEmail("not-an-email"), null);
  assert.equal(normalizeCheckoutEmail("buyer@example"), null);
  assert.equal(normalizeCheckoutEmail(""), null);
  assert.equal(normalizeCheckoutEmail(undefined), null);
  assert.equal(normalizeCheckoutEmail(42), null);
});

test("top-up banner shows only for low-credit non-superusers", () => {
  assert.equal(shouldShowTopupBanner(0, false), true);
  assert.equal(shouldShowTopupBanner(9, false), true);
  assert.equal(shouldShowTopupBanner(10, false), false);
  assert.equal(shouldShowTopupBanner(200, false), false);
  assert.equal(shouldShowTopupBanner(0, true), false);
  assert.equal(shouldShowTopupBanner(9, true), false);
});

test("guest checkout copy exists in every locale", () => {
  const messages = { en, fr, es, de };
  for (const [locale, catalog] of Object.entries(messages)) {
    for (const key of ["emailLabel", "emailPlaceholder", "emailError", "guestNote"]) {
      assert.ok((catalog.checkout as Record<string, string>)[key], `${locale}: checkout.${key}`);
    }
  }
});

test("plan prices exist only in the charged catalog, never in locale copy", () => {
  const charged = [
    PLAN_DEFINITIONS.start.monthlyPriceEur,
    PLAN_DEFINITIONS.pro.monthlyPriceEur,
    PLAN_DEFINITIONS.scale.monthlyPriceEur,
  ];
  assert.deepEqual(charged, [49, 99, 249]);

  const messages = { en, fr, es, de };
  for (const [locale, catalog] of Object.entries(messages)) {
    const pricing = catalog.landing.pricing as Record<string, unknown>;
    for (const key of ["starterPrice", "proPrice", "scalePrice"]) {
      assert.equal(
        pricing[key],
        undefined,
        `${locale} still hardcodes a plan price in ${key}`,
      );
    }

    const number = new Intl.NumberFormat(locale);
    for (const amount of charged) {
      assert.equal(
        Number(number.format(amount).replace(/[^\d]/g, "")),
        amount,
      );
    }
  }
});
