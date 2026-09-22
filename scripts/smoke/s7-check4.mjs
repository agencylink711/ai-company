import { chromium } from "playwright-core";
const b = await chromium.connectOverCDP("http://localhost:9222", { timeout: 120000 });
const ctx = b.contexts()[0];
const gm = ctx.pages().find(p => p.url().includes("mail.google.com"));
await gm.bringToFront();
// search everywhere incl spam & trash
await gm.goto("https://mail.google.com/mail/u/1/#search/from%3Ahello%40runkilo.com+OR+Subject%3A%22sales+inbox+test%22", { waitUntil: "domcontentloaded", timeout: 60000 });
await gm.waitForTimeout(8000);
const rows = await gm.locator("tr").evaluateAll(els => els.filter(e => /sales inbox test/i.test(e.innerText||"")).map(e => e.innerText.replace(/\n/g, " | ").slice(0, 120)).slice(0, 8));
console.log("ROWS:", JSON.stringify(rows, null, 1));
await gm.screenshot({ path: "screenshots/smoke/s7-arrival4.png" });
await b.close();
