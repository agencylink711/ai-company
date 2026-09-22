import { chromium } from "playwright-core";

const b = await chromium.connectOverCDP("http://localhost:9222");
const ctx = b.contexts()[0];
const page = ctx.pages().find((p) => p.url().includes("dashboard.stripe.com"));
await page.bringToFront();
await page.locator("input[type='radio']").nth(2).check({ force: true });
await page.waitForTimeout(1200);
await page.getByRole("button", { name: "Continue" }).click();
await page.waitForTimeout(6000);
const body = await page.locator("body").innerText();
const lines = body.split("\n").map(l => l.trim()).filter(l => l.length > 1 && l.length < 90);
console.log("LINES:", [...new Set(lines)].slice(0, 45).join("\n"));
await page.screenshot({ path: "screenshots/smoke/s6-createkey4.png", fullPage: true });
await b.close();
