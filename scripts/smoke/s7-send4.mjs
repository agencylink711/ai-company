import { chromium } from "playwright-core";
const b = await chromium.connectOverCDP("http://localhost:9222", { timeout: 120000 });
const ctx = b.contexts()[0];
const gm = ctx.pages().find(p => p.url().includes("mail.google.com"));
await gm.bringToFront();
// close stray compose windows
for (let i = 0; i < 3; i++) { await gm.keyboard.press("Escape"); await gm.waitForTimeout(500); }
const dialogs = await gm.locator("div[role='dialog']").count();
console.log("DIALOGS_AFTER_ESC:", dialogs);
if (dialogs === 0) {
  await gm.locator("div[role='button']:has-text('Compose')").first().click();
  await gm.waitForTimeout(4000);
}
// click into the To field and type
const to = gm.locator("div[role='dialog'] input[aria-label='To recipients']").first();
await to.click({ timeout: 10000 });
await gm.keyboard.type("hello@runkilo.com", { delay: 30 });
await gm.waitForTimeout(1200);
await gm.keyboard.press("Enter");
await gm.waitForTimeout(800);
await gm.locator("div[role='dialog'] input[name='subjectbox']").first().click();
await gm.keyboard.type("Phase 0: sales inbox test");
await gm.locator("div[role='dialog'] textarea[aria-label='Message Body']").first().click();
await gm.keyboard.type("If you read this in your Gmail, hello@runkilo.com works. Company OS day 1.");
await gm.waitForTimeout(800);
await gm.screenshot({ path: "screenshots/smoke/s7-compose-filled.png" });
await gm.locator("div[role='dialog'] div[role='button'][aria-label^='Send']").first().click();
await gm.waitForTimeout(5000);
console.log("SENT_CONFIRM:", await gm.locator("text=Message sent").count());
await b.close();
