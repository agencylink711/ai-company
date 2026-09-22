import { chromium } from "playwright-core";

const b = await chromium.connectOverCDP("http://localhost:9222");
const ctx = b.contexts()[0];
const page = ctx.pages().find((p) => p.url().includes("dashboard.stripe.com"));
await page.bringToFront();
await page.waitForTimeout(3000);
// dump all selectable options on the page
const opts = await page.locator("label, [role='radio'], [role='option'], li[class*='Option'] div").evaluateAll(els =>
  els.map(e => (e.innerText || "").trim().split("\n")[0]).filter(t => t && t.length < 60 && t.length > 2));
console.log("OPTIONS:", [...new Set(opts)].slice(0, 40).join(" | "));
// check if a select element exists
const sels = await page.locator("select").evaluateAll(els => els.map(e => e.id || e.name));
console.log("SELECTS:", sels.join(", ") || "none");
await b.close();
