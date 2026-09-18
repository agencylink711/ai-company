import "server-only";

import Browserbase from "@browserbasehq/sdk";

/**
 * Browserbase-backed web research for agents.
 *
 * One custom AI SDK tool (`web_research`) with three strategies:
 * - query only  → Browserbase Web Search (structured, token-efficient)
 * - url + text  → Fetch API (markdown, no browser session)
 * - url + links/structured (or fetch failure) → live browser session via CDP
 *
 * Robots.txt is respected, sessions are always torn down, timeouts are tight,
 * and extracted content is truncated before it reaches the model context.
 */

const PAGE_TIMEOUT_MS = 45_000;
const ROBOTS_TIMEOUT_MS = 5_000;
const MAX_TEXT_LENGTH = 12_000;
const MAX_LINKS = 100;
const MAX_SEARCH_RESULTS = 10;

let bb: Browserbase | null = null;

export function isBrowserbaseConfigured(): boolean {
  return Boolean(process.env.BROWSERBASE_API_KEY);
}

function getBrowserbase(): Browserbase {
  if (!process.env.BROWSERBASE_API_KEY) {
    throw new Error("BROWSERBASE_API_KEY is not set");
  }
  bb ??= new Browserbase({ apiKey: process.env.BROWSERBASE_API_KEY });
  return bb;
}

function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  return `${text.slice(0, max)}\n\n[Content truncated at ${max} characters]`;
}

/** Parse robots.txt for `User-agent: *` and test a URL path against Disallow rules. */
async function isAllowedByRobots(target: URL): Promise<boolean> {
  const robotsUrl = new URL("/robots.txt", target.origin);
  let body: string;
  try {
    const res = await fetch(robotsUrl, {
      signal: AbortSignal.timeout(ROBOTS_TIMEOUT_MS),
      redirect: "follow",
    });
    if (!res.ok) return true; // no reachable robots.txt → crawling is allowed
    body = await res.text();
  } catch {
    return true; // unreachable robots.txt → do not block research
  }

  let appliesToUs = false;
  const disallow: string[] = [];
  for (const rawLine of body.split(/\r?\n/)) {
    const line = rawLine.replace(/#.*$/, "").trim();
    if (!line) continue;
    const [key] = line.split(":");
    const field = key.trim().toLowerCase();
    const value = line.slice(line.indexOf(":") + 1).trim();
    if (field === "user-agent") {
      appliesToUs = value === "*";
    } else if (field === "disallow" && appliesToUs && value) {
      disallow.push(value);
    }
  }
  const path = target.pathname || "/";
  return !disallow.some((rule) => path.startsWith(rule));
}

async function searchWeb(query: string) {
  const client = getBrowserbase();
  const { results } = await client.search.web({ query, numResults: MAX_SEARCH_RESULTS });
  return results.map((r) => ({
    title: r.title,
    url: r.url,
    ...(r.author ? { author: r.author } : {}),
    ...(r.publishedDate ? { publishedDate: r.publishedDate } : {}),
  }));
}

async function fetchPageText(url: string): Promise<string> {
  const client = getBrowserbase();
  const res = await client.fetchAPI.create({ url, format: "markdown" });
  if (res.statusCode >= 400) {
    throw new Error(`Fetch returned HTTP ${res.statusCode} for ${url}`);
  }
  return typeof res.content === "string" ? res.content : JSON.stringify(res.content);
}

/** Browser-session extraction for links / structured data / fetch fallback. */
async function browseExtract(
  url: string,
  extract: "text" | "links" | "structured",
): Promise<string> {
  const client = getBrowserbase();
  const session = await client.sessions.create({ projectId: process.env.BROWSERBASE_PROJECT_ID });
  const { chromium } = await import("playwright-core");
  let browser: import("playwright-core").Browser | null = null;
  let pageRef: import("playwright-core").Page | null = null;
  try {
    browser = await chromium.connectOverCDP(session.connectUrl);
    const context = browser.contexts()[0];
    const page = context?.pages()[0] ?? (await context?.newPage());
    if (!page) throw new Error("No page available in the browser session");
    pageRef = page;
    await page.goto(url, { waitUntil: "domcontentloaded", timeout: PAGE_TIMEOUT_MS });

    if (extract === "links") {
      const links = await page.evaluate(() =>
        Array.from(document.querySelectorAll("a[href]"))
          .map((a) => ({ text: (a as HTMLAnchorElement).innerText.trim(), href: (a as HTMLAnchorElement).href }))
          .filter((l) => l.href.startsWith("http"))
          .slice(0, MAX_LINKS),
      );
      return JSON.stringify(links, null, 1);
    }
    if (extract === "structured") {
      const structured = await page.evaluate(() => {
        const headings = Array.from(document.querySelectorAll("h1, h2, h3"))
          .map((h) => h.textContent?.trim())
          .filter(Boolean)
          .slice(0, 50);
        const paragraphs = Array.from(document.querySelectorAll("p"))
          .map((p) => p.textContent?.trim())
          .filter((t): t is string => Boolean(t && t.length > 40))
          .slice(0, 60);
        return { title: document.title, metaDescription: document.querySelector("meta[name='description']")?.getAttribute("content") ?? null, ogTitle: document.querySelector("meta[property='og:title']")?.getAttribute("content") ?? null, headings, paragraphs };
      });
      return truncate(JSON.stringify(structured, null, 1), MAX_TEXT_LENGTH);
    }
    const text = await page.evaluate(() => document.body?.innerText ?? "");
    return truncate(text, MAX_TEXT_LENGTH);
  } finally {
    await pageRef?.close().catch(() => undefined);
    await browser?.close().catch(() => undefined);
    await client.sessions
      .update(session.id, { status: "REQUEST_RELEASE" })
      .catch(() => undefined);
  }
}

export type WebResearchInput = {
  url?: string;
  query: string;
  extract?: "text" | "links" | "structured";
};

export type WebResearchResult = {
  source: "search" | "fetch" | "browser";
  url?: string;
  query?: string;
  content: string;
  truncated?: boolean;
  note?: string;
};

export async function executeWebResearch(
  input: WebResearchInput,
): Promise<WebResearchResult> {
  const extract = input.extract ?? "text";

  if (!input.url) {
    const results = await searchWeb(input.query);
    return {
      source: "search",
      query: input.query,
      content: JSON.stringify(results, null, 1),
      ...(results.length === 0 ? { note: "No results found for this query." } : {}),
    };
  }

  const target = new URL(input.url);
  if (!["http:", "https:"].includes(target.protocol)) {
    throw new Error("Only http(s) URLs are supported");
  }
  if (!(await isAllowedByRobots(target))) {
    return {
      source: "fetch",
      url: target.toString(),
      content: "",
      note: "Blocked by the site's robots.txt — this page may not be scraped. Use search results or another source instead.",
    };
  }

  if (extract === "text") {
    try {
      const content = await fetchPageText(target.toString());
      return {
        source: "fetch",
        url: target.toString(),
        content: truncate(content, MAX_TEXT_LENGTH),
      };
    } catch {
      // JS-heavy pages can fail static fetch — fall through to a real browser.
    }
  }

  const content = await browseExtract(target.toString(), extract);
  return { source: "browser", url: target.toString(), content };
}
