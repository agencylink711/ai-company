import { chromium } from "playwright-core";

const b = await chromium.connectOverCDP("http://localhost:9222");
const ctx = b.contexts()[0];
const page = ctx.pages().find((p) => p.url().includes("dashboard.stripe.com"));
await page.bringToFront();
await page.locator("div, section").filter({ hasText: "Full access – except sensitive operations" }).first().click();
await page.waitForTimeout(2000);
await page.getByRole("button", { name: "Continue" }).click();
await page.waitForTimeout(5000);
const body = await page.locator("body").innerText();
const lines = body.split("\n").map(l => l.trim()).filter(l => l.length > 1 && l.length < 90);
console.log("LINES:", [...new Set(lines)].slice(0, 40).join("\n"));
await page.screenshot({ path: "screenshots/smoke/s6-createkey3.png", fullPage: true });
await b.close();
