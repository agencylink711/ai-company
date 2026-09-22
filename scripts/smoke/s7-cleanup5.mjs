import { chromium } from "playwright-core";
const b = await chromium.connectOverCDP("http://localhost:9222", { timeout: 120000 });
const ctx = b.contexts()[0];
const gm = ctx.pages().find(p => p.url().includes("mail.google.com"));
await gm.bringToFront();
// how many selected? toolbar delete aria-label may differ ("Delete", "Move to Trash")
const btns = await gm.evaluate(() => {
  const out = [];
  for (const e of document.querySelectorAll("div[role='button'], button")) {
    const l = e.getAttribute("aria-label") ?? "";
    if (/delete|trash|löschen/i.test(l)) out.push(l + " :: " + (e.className||"").toString().slice(0,40));
  }
  return out;
});
console.log("DELETE_BTNS:", JSON.stringify(btns));
const del = gm.locator("[aria-label='Delete']").first();
await del.click({ timeout: 10000 });
await gm.waitForTimeout(2500);
console.log("LEFT:", await gm.locator("tr:has-text('Phase 0: sales inbox test')").count());
await gm.screenshot({ path: "screenshots/smoke/s7-cleaned3.png" });
await b.close();
