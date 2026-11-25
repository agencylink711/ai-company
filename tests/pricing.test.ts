import assert from "node:assert/strict";
import test from "node:test";

import {
  PLAN_DEFINITIONS,
  ONE_TIME_PRODUCTS,
  creditDeltaForProduct,
  isPaidPlanKey,
  orgLimitFor,
} from "../src/lib/pricing";
import { resolveProductKey } from "../src/lib/checkout-policy";

test("paid plan prices and monthly grants", () => {
  assert.equal(PLAN_DEFINITIONS.start.monthlyPriceEur, 49);
  assert.equal(PLAN_DEFINITIONS.start.monthlyAgentCredits, 15);
  assert.equal(PLAN_DEFINITIONS.start.monthlyUsageCredits, 1500);
  assert.equal(PLAN_DEFINITIONS.start.maxOrgs, 1);

  assert.equal(PLAN_DEFINITIONS.pro.monthlyPriceEur, 99);
  assert.equal(PLAN_DEFINITIONS.pro.monthlyAgentCredits, 30);
  assert.equal(PLAN_DEFINITIONS.pro.monthlyUsageCredits, 5000);
  assert.equal(PLAN_DEFINITIONS.pro.maxOrgs, Number.POSITIVE_INFINITY);

  assert.equal(PLAN_DEFINITIONS.scale.monthlyPriceEur, 249);
  assert.equal(PLAN_DEFINITIONS.scale.monthlyAgentCredits, 75);
  assert.equal(PLAN_DEFINITIONS.scale.monthlyUsageCredits, 10000);
});

test("paid plan keys are recognised, unknown keys are not", () => {
  assert.equal(isPaidPlanKey("start"), true);
  assert.equal(isPaidPlanKey("pro"), true);
  assert.equal(isPaidPlanKey("scale"), true);
  assert.equal(isPaidPlanKey("bogus"), false);
  assert.equal(isPaidPlanKey("free"), false);
});

test("one-time products grant fixed credits", () => {
  assert.deepEqual(creditDeltaForProduct("employee_pack"), {
    agentCredits: 10,
    usageCredits: 0,
  });
  assert.deepEqual(creditDeltaForProduct("usage_pack"), {
    agentCredits: 0,
    usageCredits: 1000,
  });
  assert.equal(ONE_TIME_PRODUCTS.employee_pack.priceEur, 19);
  assert.equal(ONE_TIME_PRODUCTS.usage_pack.priceEur, 9);
  assert.equal(ONE_TIME_PRODUCTS.employee_pack.kind, "credits");
  assert.equal(ONE_TIME_PRODUCTS.usage_pack.kind, "credits");
});

test("no concierge or sales-assistance product exists", () => {
  assert.equal("business" in PLAN_DEFINITIONS, false);
  assert.equal("assistance" in ONE_TIME_PRODUCTS, false);
});

test("unknown product keys throw before any credit movement", () => {
  assert.throws(() => creditDeltaForProduct("bogus"), /Unknown product/);
});

test("webhook product key resolution rejects non-strings and unknown values", () => {
  assert.equal(resolveProductKey({ productKey: "employee_pack" }), "employee_pack");
  assert.equal(resolveProductKey({ productKey: "usage_pack" }), "usage_pack");
  assert.equal(resolveProductKey({ productKey: "assistance" }), null);
  assert.equal(resolveProductKey({ productKey: 42 }), null);
  assert.equal(resolveProductKey({ productKey: null }), null);
  assert.equal(resolveProductKey({ productKey: "bogus" }), null);
  assert.equal(resolveProductKey({ productKey: "__proto__" }), null);
  assert.equal(resolveProductKey({}), null);
});

test("organisation limits respect plan and superuser status", () => {
  assert.equal(orgLimitFor("start", false), 1);
  assert.equal(orgLimitFor("start", true), Number.POSITIVE_INFINITY);
  assert.equal(orgLimitFor("pro", false), Number.POSITIVE_INFINITY);
  assert.equal(orgLimitFor("scale", false), Number.POSITIVE_INFINITY);
});

test("entitlements come from the same catalog", () => {
  assert.equal(PLAN_DEFINITIONS.start.toolLimit, 3);
  assert.equal(PLAN_DEFINITIONS.start.skillLimit, 6);
  assert.equal(PLAN_DEFINITIONS.pro.skillLimit, 12);
  assert.equal(PLAN_DEFINITIONS.scale.skillLimit, 25);
});
