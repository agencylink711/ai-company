import assert from "node:assert/strict";
import test from "node:test";

import {
  getLegalDocument,
  isDraft,
  LEGAL_DOCUMENTS,
  LEGAL_LOCALES,
  LEGAL_UI,
  LEGAL_TOKENS,
  tokensIn,
  type LegalKey,
  type LegalDocument,
} from "../src/lib/legal-content";

const known = new Set<string>(Object.values(LEGAL_TOKENS));
const keys: LegalKey[] = ["impressum", "datenschutz", "widerruf"];

test("every legal document has usable structure in all locales", () => {
  for (const locale of LEGAL_LOCALES) {
    for (const key of keys) {
      const document = getLegalDocument(locale, key);
      assert.ok(document.title.length > 0, `${locale}/${key} title`);
      assert.ok(document.intro.length > 0, `${locale}/${key} intro`);
      assert.ok(document.sections.length >= 4, `${locale}/${key} sections`);
      for (const section of document.sections) {
        assert.ok(section.heading.length > 0, `${locale}/${key} heading`);
        assert.ok(section.paragraphs.length > 0, `${locale}/${key} paragraphs`);
        for (const paragraph of section.paragraphs) {
          assert.ok(paragraph.trim().length > 0, `${locale}/${key} empty paragraph`);
        }
      }
    }
  }
});

test("documents are translated, not German copies", () => {
  for (const key of keys) {
    const german = getLegalDocument("de", key);
    for (const locale of ["en", "fr", "es"]) {
      const translated = getLegalDocument(locale, key);
      assert.notEqual(translated.title, german.title, `${locale}/${key} title`);
      assert.notEqual(translated.sections[0].heading, german.sections[0].heading, `${locale}/${key} heading`);
      assert.notEqual(translated.intro, german.intro, `${locale}/${key} intro`);
    }
  }
});

test("all locale documents share the statutory structure", () => {
  for (const key of keys) {
    const expected = getLegalDocument("de", key).sections.length;
    for (const locale of LEGAL_LOCALES) {
      assert.equal(getLegalDocument(locale, key).sections.length, expected, `${locale}/${key}`);
    }
  }
});

test("documents only use tokens defined in the owner checklist", () => {
  const used = new Set<string>();
  for (const document of LEGAL_DOCUMENTS) {
    for (const token of tokensIn(document)) {
      assert.ok(known.has(token), `unknown token ${token}`);
      used.add(token);
    }
  }
  for (const token of known) {
    assert.ok(used.has(token), `owner checklist token ${token} is unused`);
  }
});

test("old [FILL] markers are gone", () => {
  for (const locale of LEGAL_LOCALES) {
    for (const key of keys) {
      const document = getLegalDocument(locale, key);
      const text = [
        document.intro,
        ...document.sections.flatMap((section) => section.paragraphs),
      ].join("\n");
      assert.ok(!text.includes("[FILL"), `${locale}/${key}`);
    }
  }
});

test("draft detection follows unresolved tokens", () => {
  const complete: LegalDocument = {
    title: "Test",
    intro: "No placeholders here.",
    sections: [{ heading: "A", paragraphs: ["A complete sentence."] }],
  };
  assert.equal(isDraft(complete), false);
  assert.deepEqual(tokensIn(complete), []);

  const pending: LegalDocument = {
    ...complete,
    sections: [{ heading: "A", paragraphs: [`Owner: ${LEGAL_TOKENS.legalName}`] }],
  };
  assert.equal(isDraft(pending), true);
  assert.deepEqual(tokensIn(pending), [LEGAL_TOKENS.legalName]);
});

test("founding notice and navigation labels exist in all locales", () => {
  for (const locale of LEGAL_LOCALES) {
    const ui = LEGAL_UI[locale];
    assert.ok(ui.notice.length > 40, `${locale} notice`);
    assert.ok(ui.home.length > 0, `${locale} home`);
    assert.ok(ui.impressum.length > 0, `${locale} impressum`);
    assert.ok(ui.privacy.length > 0, `${locale} privacy`);
    assert.ok(ui.withdrawal.length > 0, `${locale} withdrawal`);
    for (const target of LEGAL_LOCALES) {
      assert.ok(ui.languages[target], `${locale}/${target}`);
    }
  }
});
