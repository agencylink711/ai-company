import assert from "node:assert/strict";
import test from "node:test";

import { validateContactDetails } from "../src/lib/contact";

const valid = {
  name: "Ada Lovelace",
  phone: "+49 171 1234567",
  consent: true,
};

test("empty name fails with field name", () => {
  assert.deepEqual(validateContactDetails({ ...valid, name: "   " }), {
    ok: false,
    field: "name",
  });
});

test("phone shorter than six digits fails with field phone", () => {
  assert.deepEqual(validateContactDetails({ ...valid, phone: "12345" }), {
    ok: false,
    field: "phone",
  });
});

test("missing consent fails with field consent", () => {
  assert.deepEqual(validateContactDetails({ ...valid, consent: false }), {
    ok: false,
    field: "consent",
  });
});

test("valid name, phone and consent pass", () => {
  assert.deepEqual(validateContactDetails(valid), { ok: true });
});

test("company is optional", () => {
  assert.deepEqual(validateContactDetails({ ...valid, company: undefined }), {
    ok: true,
  });
  assert.deepEqual(validateContactDetails({ ...valid, company: "Analytical Engines Ltd" }), {
    ok: true,
  });
});

test("phone formatting is ignored, digit count is enforced", () => {
  assert.deepEqual(
    validateContactDetails({ ...valid, phone: "+49 (171) 123-45-67" }),
    { ok: true },
  );
  assert.deepEqual(
    validateContactDetails({ ...valid, phone: "+49 (1) 23" }),
    { ok: false, field: "phone" },
  );
  assert.deepEqual(
    validateContactDetails({ ...valid, phone: "1234567890123456" }),
    { ok: false, field: "phone" },
  );
});
