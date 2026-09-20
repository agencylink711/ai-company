import { chromium } from "playwright-core";

export async function attach() {
  const browser = await chromium.connectOverCDP("http://localhost:9222");
  const ctx = browser.contexts()[0];
  let page = ctx.pages().find((p) => p.url().includes("runkilo.com"));
  if (!page) {
    page = await ctx.newPage();
    await page.goto("https://www.runkilo.com/en/dashboard", { waitUntil: "domcontentloaded", timeout: 45000 });
  }
  await page.bringToFront();
  return { browser, ctx, page };
}

export function shot(page, name) {
  return page.screenshot({ path: `screenshots/smoke/${name}.png`, fullPage: false }).catch(() => {});
}

export async function waitForOr(page, selectorOrText, opts = {}) {
  const timeout = opts.timeout ?? 60000;
  try {
    if (selectorOrText.startsWith("text=")) {
      await page.locator(selectorOrText).first().waitFor({ state: "visible", timeout });
    } else {
      await page.locator(selectorOrText).first().waitFor({ state: "visible", timeout });
    }
    return true;
  } catch {
    return false;
  }
}
