import { chromium } from "playwright-core";
const b = await chromium.connectOverCDP("http://localhost:9222", { timeout: 120000 });
const ctx = b.contexts()[0];
const gm = ctx.pages().find(p => p.url().includes("mail.google.com"));
await gm.bringToFront();
// close the accidentally opened compose (discard)
const closeBtn = gm.locator("div[role='dialog'] [aria-label='Save & close'], div[role='dialog'] [aria-label='Discard draft']").first();
if (await closeBtn.count()) { await closeBtn.click({ force: true }); await gm.waitForTimeout(1500); }
else { await gm.keyboard.press("Escape"); await gm.waitForTimeout(1000); }
// delete the 4 test drafts via row trash icon
const rows = gm.locator("tr:has-text('Phase 0: sales inbox test')");
const n = Math.min(await rows.count(), 4);
console.log("TARGETS:", n);
for (let i = 0; i < n; i++) {
  const row = rows.first();
  await row.hover();
  const trash = row.locator("[aria-label='Delete'], div[role='button'][aria-label='Delete']").first();
  await trash.click({ force: true, timeout: 8000 }).catch(() => console.log("miss row", i));
  await gm.waitForTimeout(900);
}
console.log("LEFT:", await gm.locator("tr:has-text('Phase 0: sales inbox test')").count());
await gm.screenshot({ path: "screenshots/smoke/s7-cleaned2.png" });
await b.close();
