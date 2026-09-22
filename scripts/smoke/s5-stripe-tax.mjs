import { chromium } from "playwright-core";

const b = await chromium.connectOverCDP("http://localhost:9222");
const ctx = b.contexts()[0];
let page = ctx.pages().find((p) => p.url().includes("dashboard.stripe.com"));
if (!page) {
  page = await ctx.newPage();
  await page.goto("https://dashboard.stripe.com/acct_1UIBHGAQrSybpArM/test/settings/tax", { waitUntil: "domcontentloaded", timeout: 60000 });
}
await page.bringToFront();
await page.goto("https://dashboard.stripe.com/acct_1UIBHGAQrSybpArM/test/settings/tax", { waitUntil: "domcontentloaded", timeout: 60000 });
await page.waitForTimeout(8000);
console.log("URL:", page.url());
await page.screenshot({ path: "screenshots/smoke/s5-tax.png", fullPage: false });
const body = await page.locator("body").innerText();
console.log("MARKERS:", ["Tax", "Tax ID", "Business", "VAT", "Steuer"].filter((m) => body.includes(m)).join(", ") || "NONE");
console.log("HEADINGS:", await page.locator("h1, h2").evaluateAll(els => els.map(e => e.innerText.trim()).filter(Boolean).slice(0, 10).join(" | ")));
await b.close();
