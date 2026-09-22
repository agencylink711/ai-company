import { chromium } from "playwright-core";

const b = await chromium.connectOverCDP("http://localhost:9222");
const ctx = b.contexts()[0];
const gm = ctx.pages().find((p) => p.url().includes("mail.google.com"));
await gm.bringToFront();
await gm.waitForTimeout(5000);
const count = await gm.locator("tr:has-text('Stripe'), tr:has-text('verification'), tr:has-text('Verification')").count();
console.log("STRIPE_ROWS:", count);
const body = await gm.locator("body").innerText();
console.log("FIRST_LINES:", body.split("\n").map(l=>l.trim()).filter(l=>l).slice(0,30).join(" | "));
await gm.screenshot({ path: "screenshots/smoke/s6-gmail3.png" });
await b.close();
