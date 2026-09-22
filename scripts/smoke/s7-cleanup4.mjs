import { chromium } from "playwright-core";
const b = await chromium.connectOverCDP("http://localhost:9222", { timeout: 120000 });
const ctx = b.contexts()[0];
const gm = ctx.pages().find(p => p.url().includes("mail.google.com"));
await gm.bringToFront();
const rows = gm.locator("tr:has-text('Phase 0: sales inbox test')");
const n = Math.min(await rows.count(), 4);
for (let i = 0; i < n; i++) {
  const cb = rows.nth(i).locator("input[type='checkbox'], [role='checkbox']").first();
  await cb.check({ force: true }).catch(async () => { await rows.nth(i).locator("div[role='checkbox']").first().click({ force: true }); });
  await gm.waitForTimeout(400);
}
// toolbar delete
const del = gm.locator("div[gh='tm'] div[role='button'][aria-label='Delete'], div[role='button'][aria-label='Delete']").first();
await del.click({ timeout: 10000 });
await gm.waitForTimeout(2500);
console.log("LEFT:", await gm.locator("tr:has-text('Phase 0: sales inbox test')").count());
await gm.screenshot({ path: "screenshots/smoke/s7-cleaned3.png" });
await b.close();
