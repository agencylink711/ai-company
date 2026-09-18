import type { MetadataRoute } from "next";
import { SITE_LOCALES, SITE_URL, localePath } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/skills"];
  const entries: MetadataRoute.Sitemap = [];

  for (const page of pages) {
    for (const locale of SITE_LOCALES) {
      entries.push({
        url: `${SITE_URL}${localePath(locale, page)}`,
        lastModified: new Date(),
        changeFrequency: page === "" ? "weekly" : "monthly",
        priority: page === "" ? 1 : 0.7,
        alternates: {
          languages: Object.fromEntries([
            ...SITE_LOCALES.map((l) => [l, `${SITE_URL}${localePath(l, page)}`]),
            ["x-default", `${SITE_URL}${localePath("en", page)}`],
          ]),
        },
      });
    }
  }

  return entries;
}
