import { chromium } from "playwright-core";

const b = await chromium.connectOverCDP("http://localhost:9222");
const ctx = b.contexts()[0];
const page = ctx.pages().find((p) => p.url().includes("dashboard.stripe.com"));
await page.bringToFront();
await page.waitForTimeout(4000);
const body = await page.locator("body").innerText();
const lines = body.split("\n").map(l => l.trim()).filter(l => l.length > 2 && l.length < 80);
console.log("LINES:", [...new Set(lines)].slice(0, 80).join("\n"));
await page.screenshot({ path: "screenshots/smoke/s5-onboarding.png", fullPage: true });
await b.close();
