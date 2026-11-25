import type { MetadataRoute } from "next";
import { SITE_LOCALES, SITE_URL, localePath } from "@/lib/site-url";

/**
 * Public, indexable surfaces only. Sign-in, checkout, dashboard and API routes
 * stay out. Legal pages are included during founding and testing because the
 * owner wants RunKilo discoverable; they carry a visible status notice.
 */
const PAGES: Array<{
  path: string;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
  priority: number;
}> = [
  { path: "", changeFrequency: "weekly", priority: 1 },
  { path: "/templates", changeFrequency: "monthly", priority: 0.8 },
  { path: "/skills", changeFrequency: "monthly", priority: 0.7 },
  { path: "/impressum", changeFrequency: "monthly", priority: 0.4 },
  { path: "/datenschutz", changeFrequency: "monthly", priority: 0.4 },
  { path: "/widerruf", changeFrequency: "monthly", priority: 0.4 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];

  for (const page of PAGES) {
    for (const locale of SITE_LOCALES) {
      entries.push({
        url: `${SITE_URL}${localePath(locale, page.path)}`,
        lastModified: new Date(),
        changeFrequency: page.changeFrequency,
        priority: page.priority,
        alternates: {
          languages: Object.fromEntries([
            ...SITE_LOCALES.map((l) => [l, `${SITE_URL}${localePath(l, page.path)}`]),
            ["x-default", `${SITE_URL}${localePath("en", page.path)}`],
          ]),
        },
      });
    }
  }

  return entries;
}
