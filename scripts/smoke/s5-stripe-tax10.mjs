import { chromium } from "playwright-core";

const b = await chromium.connectOverCDP("http://localhost:9222");
const ctx = b.contexts()[0];
const page = ctx.pages().find((p) => p.url().includes("dashboard.stripe.com"));
await page.bringToFront();
const options = await page.locator("select#business_type_index option").evaluateAll(els => els.map(e => `${e.value}: ${e.innerText.trim()}`));
console.log("BUSINESS_TYPES:", options.join(" | "));
await b.close();
