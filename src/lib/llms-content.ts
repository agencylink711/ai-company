import { PLAN_DEFINITIONS } from "@/lib/pricing";
import { SKILL_CATEGORIES, SKILL_CATALOG } from "@/lib/skills-catalog";
import { SITE_LOCALES, SITE_URL, localePath } from "@/lib/site-url";

type T = (key: string) => string;

const eur = new Intl.NumberFormat("en", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});
const planLine = (plan: "start" | "pro" | "scale") =>
  `- ${PLAN_DEFINITIONS[plan].name}: ${eur.format(PLAN_DEFINITIONS[plan].monthlyPriceEur)}/month`;

/** Markdown index for LLMs (llmstxt.org convention) — served at /llms.txt */
export function buildLlmsTxt(t: T): string {
  const skills = SKILL_CATALOG.length;
  const categories = SKILL_CATEGORIES.length;
  const otherLocales = SITE_LOCALES.filter((l) => l !== "en")
    .map((l) => `${SITE_URL}${localePath(l)}`)
    .join(" | ");

  return `# RunKilo (AI Company Runner)

> ${t("landing.hero.title")}. ${t("meta.description")}

Product site: ${SITE_URL}${localePath("en")} (also in French, Spanish, German: ${otherLocales})

RunKilo interviews a business owner about their company, then generates and staffs a complete team of AI employee assistants: an org chart with a board, managers, and specialists who chat, use business tools (Gmail, Slack, Telegram, Notion and more), and run scheduled background jobs. They are assistants, not autonomous tools: a human owner stays in charge and approves every external action.

## Pages

- [Landing page](${SITE_URL}${localePath("en")})
- [Skills catalog](${SITE_URL}${localePath("en", "skills")}) - ${skills} ready-made skills across ${categories} categories
- [Company templates](${SITE_URL}${localePath("en", "templates")})
- [Impressum](${SITE_URL}${localePath("en", "impressum")})
- [Datenschutz](${SITE_URL}${localePath("en", "datenschutz")})
- [Widerruf](${SITE_URL}${localePath("en", "widerruf")})
- [Full site content for LLMs](${SITE_URL}/llms-full.txt)
- [Sitemap](${SITE_URL}/sitemap.xml)

RunKilo is in founding and testing state. Company registration details are placeholder values until the first customers pay.

## Pricing

${planLine("start")}
${planLine("pro")}
${planLine("scale")}

## FAQ

- ${t("landing.faq.q1")}
- ${t("landing.faq.q2")}
- ${t("landing.faq.q3")}
- ${t("landing.faq.q4")}
- ${t("landing.faq.q5")}

Full answers: ${SITE_URL}/llms-full.txt
`;
}

/** Complete markdown content for LLMs — served at /llms-full.txt */
export function buildLlmsFullTxt(t: T): string {
  const skills = SKILL_CATALOG.length;
  const categories = SKILL_CATEGORIES.join(", ");
  const how = (n: number) => `${t(`landing.howItWorks.s${n}t`)}: ${t(`landing.howItWorks.s${n}d`)}`;
  const feat = (n: number) => `- ${t(`landing.features.f${n}t`)}: ${t(`landing.features.f${n}d`)}`;

  return `# RunKilo (AI Company Runner) — full content

## What it is

${t("landing.hero.title")}. ${t("landing.hero.subtitle")}

${t("meta.description")}

AI employee assistants work with you, not instead of you. A human stays in charge and approves every external action.

Product site: ${SITE_URL}${localePath("en")} (also available in /fr, /es, /de)

## How it works

1. ${how(1)}
2. ${how(2)}
3. ${how(3)}

## Features

${feat(1)}
${feat(2)}
${feat(3)}
${feat(4)}
${feat(5)}
${feat(6)}

## Templates

${t("landing.templates.title")}. ${t("landing.templates.subtitle")}

## Pricing

${planLine("start")}
${planLine("pro")}
${planLine("scale")}

## Skills catalog

${skills} ready-made skills in ${SKILL_CATEGORIES.length} categories (${categories}). Skills are injected into an assistant's system prompt and give it specialized expertise. Browse: ${SITE_URL}${localePath("en", "skills")}

## FAQ

${Array.from({ length: 5 }, (_, i) => `### ${t(`landing.faq.q${i + 1}`)}\n\n${t(`landing.faq.a${i + 1}`)}`).join("\n\n")}
`;
}
