import { chromium } from "playwright-core";
const b = await chromium.connectOverCDP("http://localhost:9222", { timeout: 120000 });
const ctx = b.contexts()[0];
const page = ctx.pages().find(p => p.url().includes("dash.cloudflare.com"));
await page.bringToFront();
console.log("URL:", page.url());
// The Next-Steps item may be a <button>/<a> hidden in a collapsed panel; click "Next Steps" expander if needed
const next = page.locator("text=Next Steps").first();
if (await next.isVisible().catch(() => false)) { await next.click().catch(() => {}); await page.waitForTimeout(1500); }
const add = page.locator("a:has-text('Add a destination address'), button:has-text('Add a destination address'), [role='button']:has-text('Add a destination address')").first();
console.log("ADD_COUNT:", await add.count());
await add.click({ timeout: 10000 }).catch(async () => { await page.locator("text=Add a destination address").first().click({ force: true }); });
await page.waitForTimeout(4000);
const body = await page.locator("body").innerText();
const lines = body.split("\n").map(l => l.trim()).filter(l => l.length > 2 && l.length < 90);
console.log("LINES:", [...new Set(lines)].slice(0, 30).join("\n"));
await page.screenshot({ path: "screenshots/smoke/s7-cf-dest.png" });
await b.close();
