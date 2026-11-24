import assert from "node:assert/strict";
import test from "node:test";

import { parseCheckoutPlan } from "../src/lib/checkout-policy";

test("parseCheckoutPlan accepts only paid plan keys", () => {
  assert.equal(parseCheckoutPlan("start"), "start");
  assert.equal(parseCheckoutPlan("pro"), "pro");
  assert.equal(parseCheckoutPlan("scale"), "scale");

  assert.equal(parseCheckoutPlan("free"), null);
  assert.equal(parseCheckoutPlan(undefined), null);
  assert.equal(parseCheckoutPlan("bogus"), null);
  assert.equal(parseCheckoutPlan(""), null);
});
