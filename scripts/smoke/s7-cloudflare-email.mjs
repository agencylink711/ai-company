import { chromium } from "playwright-core";

const b = await chromium.connectOverCDP("http://localhost:9222", { timeout: 180000 });
const ctx = b.contexts()[0];
console.log("TABS:", ctx.pages().map(p => p.url().slice(0, 60)));
let page = ctx.pages().find(p => p.url().includes("dash.cloudflare.com"));
if (!page) {
  page = await ctx.newPage();
  await page.goto("https://dash.cloudflare.com/", { waitUntil: "domcontentloaded", timeout: 60000 });
} else {
  await page.bringToFront();
}
await page.waitForTimeout(5000);
console.log("CF_URL:", page.url().slice(0, 110));
const body = await page.locator("body").innerText();
console.log("MARKERS:", ["Email", "runkilo", "Overview", "DNS", "Sign in", "Log in"].filter(m => body.includes(m)).join(", ") || "NONE");
await page.screenshot({ path: "screenshots/smoke/s7-cf.png" });
await b.close();
