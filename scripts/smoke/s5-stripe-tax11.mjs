import { chromium } from "playwright-core";

const b = await chromium.connectOverCDP("http://localhost:9222");
const ctx = b.contexts()[0];
const page = ctx.pages().find((p) => p.url().includes("dashboard.stripe.com"));
await page.bringToFront();
await page.locator("select#business_type_index").selectOption({ value: "0" });
await page.waitForTimeout(2500);
await page.getByRole("button", { name: "Continue" }).click();
await page.waitForTimeout(9000);
console.log("URL:", page.url());
const body = await page.locator("body").innerText();
const lines = body.split("\n").map(l => l.trim()).filter(l => l.length > 2 && l.length < 90);
console.log("LINES:", [...new Set(lines)].slice(0, 100).join("\n"));
await page.screenshot({ path: "screenshots/smoke/s5-biz-details.png", fullPage: true });
await b.close();
