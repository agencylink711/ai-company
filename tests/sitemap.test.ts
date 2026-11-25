import assert from "node:assert/strict";
import test from "node:test";

import sitemap from "../src/app/sitemap";
import { SITE_LOCALES } from "../src/lib/site-url";

test("sitemap covers public pages in every locale", () => {
  const entries = sitemap();
  for (const path of ["", "/templates", "/skills", "/impressum", "/datenschutz", "/widerruf"]) {
    for (const locale of SITE_LOCALES) {
      assert.ok(
        entries.some((entry) => entry.url.endsWith(`/${locale}${path}`)),
        `${locale}${path}`,
      );
    }
  }
});

test("sitemap excludes private and transactional routes", () => {
  const urls = sitemap().map((entry) => entry.url);
  for (const path of ["/checkout", "/dashboard", "/settings", "/sign-in", "/api/"]) {
    assert.ok(!urls.some((url) => url.includes(path)), path);
  }
});

test("sitemap alternates resolve to every locale", () => {
  for (const entry of sitemap()) {
    assert.ok(entry.alternates?.languages);
    for (const locale of SITE_LOCALES) {
      assert.ok(entry.alternates?.languages?.[locale], `${entry.url} ${locale}`);
    }
  }
});
