import { chromium } from "playwright-core";

const b = await chromium.connectOverCDP("http://localhost:9222");
const ctx = b.contexts()[0];
const page = ctx.pages().find((p) => p.url().includes("dashboard.stripe.com"));
await page.bringToFront();
await page.goto("https://dashboard.stripe.com/settings/business_information", { waitUntil: "domcontentloaded", timeout: 60000 });
await page.waitForTimeout(6000);
// sandbox may force a redirect; click "Switch to live account" if present
const sw = page.getByText("Switch to live account");
if (await sw.count()) {
  await sw.first().click();
  await page.waitForTimeout(6000);
  console.log("AFTER_SWITCH:", page.url());
}
await page.waitForTimeout(3000);
console.log("URL:", page.url());
const body = await page.locator("body").innerText();
const lines = body.split("\n").map(l => l.trim()).filter(l => l.length > 2 && l.length < 80);
console.log("LINES:", [...new Set(lines)].slice(0, 70).join("\n"));
await page.screenshot({ path: "screenshots/smoke/s5-live-biz.png", fullPage: true });
await b.close();
