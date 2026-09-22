import { chromium } from "playwright-core";
const b = await chromium.connectOverCDP("http://localhost:9222", { timeout: 120000 });
const ctx = b.contexts()[0];
const page = ctx.pages().find(p => p.url().includes("dash.cloudflare.com"));
await page.bringToFront();
console.log("URL:", page.url());
const btns = await page.locator("button").evaluateAll(els => els.map(e => (e.innerText||"").replace(/\n/g," ").trim()).filter(t => t && t.length < 40).slice(0, 20));
console.log("BUTTONS:", btns.join(" | "));
await b.close();
