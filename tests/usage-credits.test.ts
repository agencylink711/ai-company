import assert from "node:assert/strict";
import test from "node:test";

import { RUN_USAGE_COST, canStartRun } from "../src/lib/usage-credits";

test("run usage costs exactly ten credits", () => {
  assert.equal(RUN_USAGE_COST, 10);
});

test("canStartRun requires one full run cost unless superuser", () => {
  assert.equal(canStartRun(10, false), true);
  assert.equal(canStartRun(9, false), false);
  assert.equal(canStartRun(0, false), false);
  assert.equal(canStartRun(0, true), true);
});
