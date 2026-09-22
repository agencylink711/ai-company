import { chromium } from "playwright-core";

const b = await chromium.connectOverCDP("http://localhost:9222");
const ctx = b.contexts()[0];
const page = ctx.pages().find((p) => p.url().includes("dashboard.stripe.com"));
await page.bringToFront();
console.log("URL:", page.url());
const body = await page.locator("body").innerText();
console.log("HAS_COPY_DIALOG:", body.includes("Choose what to copy"));
console.log("LIVE:", page.url().includes("test/") ? "TEST VIEW" : "LIVE VIEW");
await page.screenshot({ path: "screenshots/smoke/s6-live.png" });
await b.close();
