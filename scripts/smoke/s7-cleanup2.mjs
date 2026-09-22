import { chromium } from "playwright-core";
const b = await chromium.connectOverCDP("http://localhost:9222", { timeout: 120000 });
const ctx = b.contexts()[0];
const gm = ctx.pages().find(p => p.url().includes("mail.google.com"));
await gm.bringToFront();
await gm.waitForTimeout(3000);
const drafts = gm.locator("tr:has-text('sales inbox test')");
const n = Math.min(await drafts.count(), 6);
console.log("DRAFTS:", n);
for (let i = 0; i < n; i++) {
  const row = drafts.first();
  await row.click({ force: true }).catch(() => {});
  await gm.waitForTimeout(400);
  await gm.keyboard.press("Delete").catch(() => {}); // drafts: Delete key discards
  await gm.waitForTimeout(700);
}
await gm.screenshot({ path: "screenshots/smoke/s7-cleaned.png" });
const left = await gm.locator("tr:has-text('sales inbox test')").count();
console.log("LEFT:", left);
await b.close();
