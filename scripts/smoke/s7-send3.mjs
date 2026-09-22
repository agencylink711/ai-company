import { chromium } from "playwright-core";
const b = await chromium.connectOverCDP("http://localhost:9222", { timeout: 120000 });
const ctx = b.contexts()[0];
const gm = ctx.pages().find(p => p.url().includes("mail.google.com"));
await gm.bringToFront();
await gm.locator("div[role='dialog'] input[aria-label='To recipients']").first().fill("hello@runkilo.com");
await gm.waitForTimeout(1500);
await gm.keyboard.press("Enter"); // commit recipient chip
await gm.waitForTimeout(800);
await gm.locator("div[role='dialog'] input[name='subjectbox']").fill("Phase 0: sales inbox test");
await gm.locator("div[role='dialog'] textarea[aria-label='Message Body']").fill("If you read this in your Gmail, hello@runkilo.com works. Company OS day 1.");
await gm.waitForTimeout(1000);
await gm.locator("div[role='dialog'] div[role='button'][aria-label^='Send']").first().click();
await gm.waitForTimeout(6000);
const sent = await gm.locator("text=Message sent").count();
console.log("SENT_CONFIRM:", sent);
await gm.screenshot({ path: "screenshots/smoke/s7-gmail-sent.png" });
await b.close();
