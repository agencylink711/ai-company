import { chromium } from "playwright-core";

const b = await chromium.connectOverCDP("http://localhost:9222");
const ctx = b.contexts()[0];
const page = ctx.pages().find((p) => p.url().includes("dashboard.stripe.com"));
await page.bringToFront();

// scroll to bottom of tax settings
await page.keyboard.press("End");
await page.waitForTimeout(2500);
await page.screenshot({ path: "screenshots/smoke/s5-tax-bottom.png" });
const body = await page.locator("body").innerText();
console.log("SECTIONS:", [...new Set(body.split("\n").filter(l => l.length > 3 && l.length < 60))].slice(-30).join(" | "));
await b.close();
