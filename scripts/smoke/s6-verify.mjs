import { chromium } from "playwright-core";

const b = await chromium.connectOverCDP("http://localhost:9222");
const ctx = b.contexts()[0];
const page = ctx.pages().find((p) => p.url().includes("dashboard.stripe.com"));
await page.bringToFront();
await page.getByRole("button", { name: "Send verification" }).click();
await page.waitForTimeout(6000);
const body = await page.locator("body").innerText();
console.log("SNIP:", body.slice(0, 400).replace(/\n/g, " | "));
await page.screenshot({ path: "screenshots/smoke/s6-verify-sent.png" });
await b.close();
