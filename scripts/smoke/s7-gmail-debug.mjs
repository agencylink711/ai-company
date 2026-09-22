import { chromium } from "playwright-core";
const b = await chromium.connectOverCDP("http://localhost:9222", { timeout: 120000 });
const ctx = b.contexts()[0];
const gm = ctx.pages().find(p => p.url().includes("mail.google.com"));
await gm.bringToFront();
console.log("GM_URL:", gm.url().slice(0, 60));
await gm.screenshot({ path: "screenshots/smoke/s7-gmail-state.png" });
const dialogs = await gm.locator("div[role='dialog']").count();
console.log("DIALOGS:", dialogs);
if (dialogs) {
  const to = await gm.locator("div[role='dialog'] textarea, div[role='dialog'] input[peoplekit-input]").count();
  const text = await gm.locator("div[role='dialog']").first().innerText();
  console.log("DIALOG_TEXT:", text.slice(0, 300).replace(/\n/g, " | "));
}
await b.close();
