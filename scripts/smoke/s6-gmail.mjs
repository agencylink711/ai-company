import { chromium } from "playwright-core";

const b = await chromium.connectOverCDP("http://localhost:9222");
const ctx = b.contexts()[0];
let gm = ctx.pages().find((p) => p.url().includes("mail.google.com"));
if (!gm) {
  gm = await ctx.newPage();
  await gm.goto("https://mail.google.com/mail/u/0/", { waitUntil: "domcontentloaded", timeout: 60000 });
}
await gm.bringToFront();
await gm.waitForTimeout(8000);
console.log("GM URL:", gm.url().slice(0, 80));
const body = await gm.locator("body").innerText();
console.log("HAS_INBOX:", body.includes("Inbox") || body.includes("Posteingang"));
// find stripe verification email
const stripeMail = gm.locator("tr:has-text('Stripe')").first();
console.log("STRIPE_ROWS:", await gm.locator("tr:has-text('Stripe')").count());
await gm.screenshot({ path: "screenshots/smoke/s6-gmail.png" });
await b.close();
