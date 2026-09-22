import { chromium } from "playwright-core";
const b = await chromium.connectOverCDP("http://localhost:9222", { timeout: 120000 });
const ctx = b.contexts()[0];
const page = ctx.pages().find(p => p.url().includes("dash.cloudflare.com"));
await page.bringToFront();
await page.waitForTimeout(3000);
const els = await page.locator("button, a, [role='button']").evaluateAll(els =>
  els.filter(e => /create routing rule/i.test(e.innerText || "")).map(e => `${e.tagName}::${e.className.slice(0,60)}`));
console.log("EL:", els.join("\n"));
const btn = page.getByRole("button", { name: /Create routing rule/ }).first();
console.log("ROLE_COUNT:", await btn.count());
await btn.click({ timeout: 10000 });
await page.waitForTimeout(6000);
const body = await page.locator("body").innerText();
const lines = body.split("\n").map(l => l.trim()).filter(l => l.length > 2 && l.length < 100);
console.log("LINES:", [...new Set(lines)].filter(l => /rule|address|action|save|hello|custom/i.test(l)).slice(0, 25).join("\n"));
await page.screenshot({ path: "screenshots/smoke/s7-cf-create.png", fullPage: true });
await b.close();
