import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const LOCALES = ["en", "de", "fr", "es"] as const;

function ctaBuild(locale: (typeof LOCALES)[number]): string {
  const messages = JSON.parse(
    readFileSync(new URL(`../messages/${locale}.json`, import.meta.url), "utf8"),
  );
  return messages.landing.ctaBuild as string;
}

test("landing CTA avoids AI wording in every locale", () => {
  for (const locale of LOCALES) {
    const label = ctaBuild(locale);
    assert.ok(label.length > 0, `${locale}: ctaBuild is empty`);
    assert.doesNotMatch(
      label,
      /\b(ai|ia|ki)\b/i,
      `${locale}: ctaBuild still leads with an AI term: ${label}`,
    );
  }
});

test("landing CTA contains no em-dash", () => {
  for (const locale of LOCALES) {
    assert.ok(!ctaBuild(locale).includes("—"), `${locale}: em-dash in ctaBuild`);
  }
});
