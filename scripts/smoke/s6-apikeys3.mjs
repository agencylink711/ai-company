import { chromium } from "playwright-core";

const b = await chromium.connectOverCDP("http://localhost:9222");
const ctx = b.contexts()[0];
const page = ctx.pages().find((p) => p.url().includes("dashboard.stripe.com"));
await page.bringToFront();
await page.keyboard.press("End");
await page.waitForTimeout(3000);
const body = await page.locator("body").innerText();
const lines = body.split("\n").map(l => l.trim()).filter(l => l.length > 1 && l.length < 90);
console.log("LINES:", [...new Set(lines)].slice(-40).join("\n"));
await page.screenshot({ path: "screenshots/smoke/s6-apikeys-bottom.png", fullPage: true });
// any element mentioning secret key
const secretEls = await page.locator("[aria-label*='ecret' i], [title*='ecret' i], button:has-text('Secret'), a:has-text('Secret')").count();
console.log("SECRET_EL_COUNT:", secretEls);
await b.close();
