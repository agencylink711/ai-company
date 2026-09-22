import { chromium } from "playwright-core";
const b = await chromium.connectOverCDP("http://localhost:9222", { timeout: 120000 });
const ctx = b.contexts()[0];
const gm = ctx.pages().find(p => p.url().includes("mail.google.com"));
await gm.bringToFront();
await gm.goto("https://mail.google.com/mail/u/1/#drafts", { waitUntil: "domcontentloaded", timeout: 60000 });
await gm.waitForTimeout(7000);
const drafts = gm.locator("tr:has-text('sales inbox test')");
const n = await drafts.count();
console.log("DRAFTS_TO_DELETE:", n);
for (let i = 0; i < n; i++) {
  const row = drafts.first();
  const menu = row.locator("[aria-label*='Delete']").first();
  await menu.click().catch(async () => {
    await row.hover();
    await row.locator("[gh='tm'], button[aria-label='Delete']").first().click();
  });
  await gm.waitForTimeout(800);
}
await gm.screenshot({ path: "screenshots/smoke/s7-cleaned.png" });
await b.close();
