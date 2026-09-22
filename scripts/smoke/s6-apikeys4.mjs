import { chromium } from "playwright-core";

const b = await chromium.connectOverCDP("http://localhost:9222");
const ctx = b.contexts()[0];
const page = ctx.pages().find((p) => p.url().includes("dashboard.stripe.com"));
await page.bringToFront();
await page.waitForTimeout(2000);
const els = page.locator("[aria-label*='ecret' i], [title*='ecret' i], button:has-text('Secret'), a:has-text('Secret')");
const n = await els.count();
for (let i = 0; i < n; i++) {
  const e = els.nth(i);
  console.log(i, (await e.evaluate(el => `${el.tagName} label=${el.getAttribute("aria-label") ?? el.title ?? ""} text=${(el.innerText||"").trim().slice(0,40)}`)));
}
await b.close();
