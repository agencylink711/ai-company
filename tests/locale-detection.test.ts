import assert from "node:assert/strict";
import test from "node:test";

import { resolveLocale } from "../src/lib/locale-detection";

test("picks the highest-quality supported locale from an Accept-Language list", () => {
  assert.equal(resolveLocale(["de-DE,de;q=0.9,fr;q=0.8"], "en"), "de");
});

test("accepts a bare supported language tag", () => {
  assert.equal(resolveLocale(["fr"], "en"), "fr");
});

test("falls back when no tag is supported", () => {
  assert.equal(resolveLocale(["xx"], "en"), "en");
});

test("falls back when the header is absent", () => {
  assert.equal(resolveLocale(undefined, "en"), "en");
});
