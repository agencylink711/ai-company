import { chromium } from "playwright-core";
const b = await chromium.connectOverCDP("http://localhost:9222", { timeout: 120000 });
const ctx = b.contexts()[0];
const gm = ctx.pages().find(p => p.url().includes("mail.google.com"));
await gm.bringToFront();
await gm.evaluate(() => {
  const btn = [...document.querySelectorAll("div[role='button'], button")].find(e => (e.getAttribute("aria-label") ?? "") === "Delete");
  if (btn) btn.click();
});
await gm.waitForTimeout(3000);
console.log("LEFT:", await gm.locator("tr:has-text('Phase 0: sales inbox test')").count());
await gm.screenshot({ path: "screenshots/smoke/s7-cleaned3.png" });
await b.close();
