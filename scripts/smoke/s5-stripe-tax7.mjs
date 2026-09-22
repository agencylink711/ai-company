import { chromium } from "playwright-core";

const b = await chromium.connectOverCDP("http://localhost:9222");
const ctx = b.contexts()[0];
const page = ctx.pages().find((p) => p.url().includes("dashboard.stripe.com"));
await page.bringToFront();
const sw = page.locator("a:has-text('Switch to live'), button:has-text('Switch to live')").first();
console.log("COUNT:", await page.locator("a:has-text('Switch to live'), button:has-text('Switch to live')").count());
await sw.click({ timeout: 10000 });
await page.waitForTimeout(9000);
console.log("URL:", page.url());
const body = await page.locator("body").innerText();
console.log("SNIP:", body.slice(0, 300).replace(/\n/g, " | "));
await page.screenshot({ path: "screenshots/smoke/s5-switched.png" });
await b.close();
