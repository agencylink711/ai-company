import { chromium } from "playwright-core";

const b = await chromium.connectOverCDP("http://localhost:9222");
const ctx = b.contexts()[0];
const page = ctx.pages().find((p) => p.url().includes("dashboard.stripe.com"));
await page.bringToFront();
await page.goto("https://dashboard.stripe.com/acct_1UIBHGAQrSybpArM/test/settings/business_information", { waitUntil: "domcontentloaded", timeout: 60000 });
await page.waitForTimeout(8000);
console.log("URL:", page.url());
const body = await page.locator("body").innerText();
const lines = body.split("\n").map(l => l.trim()).filter(l => l.length > 2 && l.length < 70);
console.log("LINES:", [...new Set(lines)].slice(0, 60).join("\n"));
await page.screenshot({ path: "screenshots/smoke/s5-biz-info.png", fullPage: true });
await b.close();
