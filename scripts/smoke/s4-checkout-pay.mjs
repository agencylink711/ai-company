import { chromium } from "playwright-core";

const url = process.argv[2];
const browser = await chromium.connectOverCDP("http://localhost:9222");
const ctx = browser.contexts()[0];
const page = await ctx.newPage();
await page.bringToFront();
await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
await page.waitForTimeout(8000);

await page.locator("#cardNumber").fill("4242 4242 4242 4242");
await page.locator("#cardExpiry").fill("12 / 34");
await page.locator("#cardCvc").fill("123");
const name = page.locator("#billingName");
if (await page.locator("#billingName").count()) await page.locator("#billingName").fill("Peter Test");

await page.screenshot({ path: "screenshots/smoke/s4-filled.png", fullPage: true });
await page.locator("button[type='submit']").click();
console.log("SUBMITTED");
await page.waitForURL(/runkilo\.com\/.*settings\?checkout=success/, { timeout: 90000 }).catch(async () => {
  console.log("NO_REDIRECT:", page.url().slice(0, 140));
  await page.screenshot({ path: "screenshots/smoke/s4-pay-fail.png", fullPage: true });
});
await page.waitForTimeout(7000);
console.log("FINAL_URL:", page.url().slice(0, 100));
const body = await page.locator("body").innerText();
console.log("MARKERS:", ["Plan & Billing", "Pro plan", "Superuser", "Subscription activated", "Current plan", "agent credits"].filter((m) => body.includes(m)).join(", ") || "NONE");
await page.screenshot({ path: "screenshots/smoke/s4-after-pay.png" });
await browser.close();
