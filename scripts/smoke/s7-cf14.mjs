import { chromium } from "playwright-core";
const b = await chromium.connectOverCDP("http://localhost:9222", { timeout: 120000 });
const ctx = b.contexts()[0];
const page = ctx.pages().find(p => p.url().includes("dash.cloudflare.com"));
await page.bringToFront();
await page.reload({ waitUntil: "domcontentloaded", timeout: 60000 });
await page.waitForTimeout(10000);
console.log("URL:", page.url());
const btns = await page.locator("button").evaluateAll(els => els.map(e => (e.innerText||"").replace(/\n/g," ").trim()).filter(t => /routing rule|create/i.test(t)).slice(0, 6));
console.log("MATCHING_BUTTONS:", btns.join(" | "));
const create = page.locator("button:has-text('Create routing rule')").first();
if (await create.count()) {
  await create.click();
  await page.waitForTimeout(5000);
  const body = await page.locator("body").innerText();
  const lines = body.split("\n").map(l => l.trim()).filter(l => l.length > 2 && l.length < 100);
  console.log("LINES:", [...new Set(lines)].slice(0, 45).join("\n"));
  await page.screenshot({ path: "screenshots/smoke/s7-cf-create.png", fullPage: true });
}
await b.close();
