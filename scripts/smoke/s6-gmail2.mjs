import { chromium } from "playwright-core";

const b = await chromium.connectOverCDP("http://localhost:9222");
const ctx = b.contexts()[0];
const gm = ctx.pages().find((p) => p.url().includes("mail.google.com"));
await gm.bringToFront();
await gm.reload({ waitUntil: "domcontentloaded" });
await gm.waitForTimeout(10000);
// refresh inbox + look for verification email (may be in spam or arriving late)
const count = await gm.locator("tr:has-text('Stripe'), tr:has-text('verification')").count();
console.log("STRIPE_ROWS:", count);
await gm.screenshot({ path: "screenshots/smoke/s6-gmail2.png" });
const body = await gm.locator("body").innerText();
console.log("FIRST_LINES:", body.split("\n").map(l=>l.trim()).filter(l=>l).slice(0,25).join(" | "));
await b.close();
