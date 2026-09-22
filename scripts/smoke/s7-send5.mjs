import { chromium } from "playwright-core";
const b = await chromium.connectOverCDP("http://localhost:9222", { timeout: 120000 });
const ctx = b.contexts()[0];
const gm = ctx.pages().find(p => p.url().includes("mail.google.com"));
await gm.bringToFront();
// body is a contenteditable div, not textarea
const body = gm.locator("div[role='dialog'] div[aria-label='Message Body'], div[role='dialog'] div.editable").first();
console.log("BODY_COUNT:", await body.count());
await body.click({ timeout: 10000 });
await gm.keyboard.type("If you read this in your Gmail, hello@runkilo.com works. Company OS day 1.");
await gm.waitForTimeout(500);
await gm.screenshot({ path: "screenshots/smoke/s7-compose-filled.png" });
// send
const send = gm.locator("div[role='dialog'] div[role='button'][aria-label^='Send']").first();
console.log("SEND_COUNT:", await send.count());
await send.click({ timeout: 10000 });
await gm.waitForTimeout(5000);
console.log("SENT_CONFIRM:", await gm.locator("text=Message sent").count());
await b.close();
