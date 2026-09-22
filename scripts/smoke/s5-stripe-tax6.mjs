import { chromium } from "playwright-core";

const b = await chromium.connectOverCDP("http://localhost:9222");
const ctx = b.contexts()[0];
const page = ctx.pages().find((p) => p.url().includes("dashboard.stripe.com"));
await page.bringToFront();
const sw = page.getByText("Switch to live account");
if (await sw.count()) {
  const href = await sw.first().evaluate((e) => e.closest("a")?.href ?? "nohref");
  console.log("SWITCH_HREF:", href);
  if (href !== "nohref") {
    await page.goto(href, { waitUntil: "domcontentloaded", timeout: 60000 });
  } else {
    await sw.first().click();
  }
  await page.waitForTimeout(8000);
}
console.log("URL:", page.url());
const body = await page.locator("body").innerText();
console.log("HAS_LIVE:", body.includes("Live mode") || body.includes("live account"));
await page.screenshot({ path: "screenshots/smoke/s5-switched.png" });
await b.close();
