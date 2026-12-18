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

test("landing copy contains no em-dash in any locale", () => {
  for (const locale of LOCALES) {
    const messages = JSON.parse(
      readFileSync(new URL(`../messages/${locale}.json`, import.meta.url), "utf8"),
    );
    assert.ok(!JSON.stringify(messages.landing).includes("—"), `${locale}: em-dash in landing copy`);
  }
});

test("CRO landing copy is present in every locale", () => {
  for (const locale of LOCALES) {
    const messages = JSON.parse(
      readFileSync(new URL(`../messages/${locale}.json`, import.meta.url), "utf8"),
    );
    const landing = messages.landing;
    assert.ok(landing.hero.title.length > 10, `${locale}: hero title`);
    assert.ok(landing.hero.subtitle.length > 40, `${locale}: hero subtitle`);
    assert.ok(landing.hero.note.includes("·"), `${locale}: trust strip`);
    assert.ok(landing.pricing.guidance.length > 20, `${locale}: pricing guidance`);
    assert.ok(landing.templates.showAll.length > 0, `${locale}: templates link`);
    assert.ok(landing.sticky.length > 0, `${locale}: sticky CTA note`);
    assert.ok(landing.hero.flowTitleA3.length > 10, `${locale}: flow title`);
    assert.ok(landing.hero.flowSubA3.length > 20, `${locale}: flow sub`);
    assert.ok(landing.hero.flowProblemLabel.length > 0, `${locale}: problem label`);
    assert.ok(landing.hero.flowSolutionLabel.length > 0, `${locale}: employee label`);
    assert.ok(landing.hero.match3.length > 20, `${locale}: sales rep line`);
    for (const n of [6, 7, 8]) {
      assert.ok(landing.faq[`q${n}`].length > 10, `${locale}: faq q${n}`);
      assert.ok(landing.faq[`a${n}`].length > 30, `${locale}: faq a${n}`);
    }
  }
});
