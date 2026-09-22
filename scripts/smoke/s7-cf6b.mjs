import { chromium } from "playwright-core";
const b = await chromium.connectOverCDP("http://localhost:9222", { timeout: 120000 });
const ctx = b.contexts()[0];
const page = ctx.pages().find(p => p.url().includes("dash.cloudflare.com"));
await page.bringToFront();
await page.waitForTimeout(3000);
// expand Next Steps if collapsed, then force-click
const next = page.locator("text=Next Steps").first();
if (await next.isVisible().catch(() => false)) { await next.click().catch(() => {}); await page.waitForTimeout(1200); }
const btn = page.locator("button:has-text('Fix DNS records'), a:has-text('Fix DNS records'), [role='button']:has-text('Fix DNS records'), span:has-text('Fix DNS records')").first();
await btn.click({ force: true, timeout: 10000 });
await page.waitForTimeout(5000);
const body = await page.locator("body").innerText();
const lines = body.split("\n").map(l => l.trim()).filter(l => l.length > 2 && l.length < 100);
console.log("LINES:", [...new Set(lines)].slice(0, 32).join("\n"));
await page.screenshot({ path: "screenshots/smoke/s7-cf-dns.png" });
await b.close();
