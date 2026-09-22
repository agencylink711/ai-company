import { chromium } from "playwright-core";

const b = await chromium.connectOverCDP("http://localhost:9222", { timeout: 90000 });
const ctx = b.contexts()[0];
const page = ctx.pages().find((p) => p.url().includes("dashboard.stripe.com"));
await page.bringToFront();
await page.waitForTimeout(3000);
const body = await page.locator("body").innerText();
const keyLike = body.split("\n").map(l => l.trim()).filter(l => /^r[kx]_live_/.test(l) || /^sk_live_/.test(l));
console.log("KEYS_ON_PAGE:", keyLike.map(k => `${k.slice(0,16)}…${k.slice(-8)} len=${k.length}`).join("\n") || "none visible");
const rows = await page.locator("tr").evaluateAll(els => els.map(e => (e.innerText||"").replace(/\n/g," | ").slice(0,150)).slice(0,12));
console.log("ROWS:", rows.join("\n"));
await page.screenshot({ path: "screenshots/smoke/s6-keylist.png", fullPage: true });
await b.close();
