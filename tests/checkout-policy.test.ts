import assert from "node:assert/strict";
import test from "node:test";

import de from "../messages/de.json";
import en from "../messages/en.json";
import es from "../messages/es.json";
import fr from "../messages/fr.json";
import { parseCheckoutPlan } from "../src/lib/checkout-policy";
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

test("displayed plan prices match the charged catalog prices in every locale", () => {
  const displayed = [
    [en.landing.pricing.starterPrice, en.landing.pricing.proPrice, en.landing.pricing.scalePrice],
    [fr.landing.pricing.starterPrice, fr.landing.pricing.proPrice, fr.landing.pricing.scalePrice],
    [es.landing.pricing.starterPrice, es.landing.pricing.proPrice, es.landing.pricing.scalePrice],
    [de.landing.pricing.starterPrice, de.landing.pricing.proPrice, de.landing.pricing.scalePrice],
  ];
  const charged = [
    PLAN_DEFINITIONS.start.monthlyPriceEur,
    PLAN_DEFINITIONS.pro.monthlyPriceEur,
    PLAN_DEFINITIONS.scale.monthlyPriceEur,
  ];

  for (const prices of displayed) {
    for (const [index, price] of prices.entries()) {
      assert.equal(
        Number(price.replace(/[^\d]/g, "")),
        charged[index],
        `Displayed price "${price}" does not match charged amount ${charged[index]}`,
      );
    }
  }
});
