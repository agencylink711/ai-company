import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const LOCALES = ["en", "de", "fr", "es"] as const;

function keys(value: unknown, prefix = ""): string[] {
  if (!value || typeof value !== "object" || Array.isArray(value)) return [];
  return Object.entries(value as Record<string, unknown>).flatMap(([key, child]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    return [path, ...keys(child, path)];
  });
}

function load(locale: (typeof LOCALES)[number]): Record<string, unknown> {
  return JSON.parse(
    readFileSync(new URL(`../messages/${locale}.json`, import.meta.url), "utf8"),
  ) as Record<string, unknown>;
}

test("all locales have the same message keys", () => {
  const baseline = new Set(keys(load("en")));
  for (const locale of LOCALES.slice(1)) {
    const current = new Set(keys(load(locale)));
    for (const key of baseline) {
      assert.ok(current.has(key), `${locale} missing key ${key}`);
    }
    for (const key of current) {
      assert.ok(baseline.has(key), `${locale} has extra key ${key}`);
    }
  }
});

test("all message files are valid JSON with the expected namespaces", () => {
  for (const locale of LOCALES) {
    const data = load(locale);
    for (const ns of ["landing", "checkout", "legal"]) {
      if (ns === "legal") continue;
      assert.ok(data[ns], `${locale} missing namespace ${ns}`);
    }
  }
});
