import assert from "node:assert/strict";
import test from "node:test";

import {
  DATENSCHUTZ,
  FOUNDING_NOTICE,
  IMPRESSUM,
  LEGAL_DOCUMENTS,
  LEGAL_TOKENS,
  WIDERRUF,
  isDraft,
  tokensIn,
  type LegalDocument,
} from "../src/lib/legal-content";

const known = new Set<string>(Object.values(LEGAL_TOKENS));

test("every legal document has usable structure", () => {
  for (const document of LEGAL_DOCUMENTS) {
    assert.ok(document.title.length > 0);
    assert.ok(document.intro.length > 0);
    assert.ok(document.sections.length >= 4, document.title);
    for (const section of document.sections) {
      assert.ok(section.heading.length > 0);
      assert.ok(section.paragraphs.length > 0, section.heading);
      for (const paragraph of section.paragraphs) {
        assert.ok(paragraph.trim().length > 0, section.heading);
      }
    }
  }
});

test("documents only use tokens defined in the owner checklist", () => {
  const used = new Set<string>();
  for (const document of LEGAL_DOCUMENTS) {
    for (const token of tokensIn(document)) {
      assert.ok(known.has(token), `${document.title} uses unknown token ${token}`);
      used.add(token);
    }
  }
  for (const token of known) {
    assert.ok(used.has(token), `owner checklist token ${token} is unused`);
  }
});

test("old [FILL] markers are gone", () => {
  for (const document of LEGAL_DOCUMENTS) {
    const text = [
      document.intro,
      ...document.sections.flatMap((section) => section.paragraphs),
    ].join("\n");
    assert.ok(!text.includes("[FILL"), document.title);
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

test("founding and testing disclosure is present", () => {
  assert.ok(FOUNDING_NOTICE.includes("Gründung"));
  assert.ok(FOUNDING_NOTICE.includes("Testbetrieb"));
  for (const document of LEGAL_DOCUMENTS) {
    assert.ok(
      document.intro.includes("Gründung") && document.intro.includes("Testbetrieb"),
      document.title,
    );
  }
});

test("statutory sections are present", () => {
  const headings = (document: LegalDocument) =>
    document.sections.map((section) => section.heading);

  for (const required of ["Anbieter", "Kontakt", "Umsatzsteuer", "Register"]) {
    assert.ok(headings(IMPRESSUM).includes(required), required);
  }
  for (const required of ["Verantwortlicher", "Zwecke und Rechtsgrundlagen", "Empfänger und Auftragsverarbeiter", "Ihre Rechte", "Speicherdauer"]) {
    assert.ok(headings(DATENSCHUTZ).includes(required), required);
  }
  for (const required of ["Widerrufsrecht", "Ausübung des Widerrufs", "Folgen des Widerrufs", "Muster-Widerrufsformular"]) {
    assert.ok(headings(WIDERRUF).includes(required), required);
  }
});
