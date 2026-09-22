import { chromium } from "playwright-core";
const b = await chromium.connectOverCDP("http://localhost:9222", { timeout: 120000 });
const ctx = b.contexts()[0];
let gm = ctx.pages().find(p => p.url().includes("mail.google.com"));
if (!gm) { gm = await ctx.newPage(); await gm.goto("https://mail.google.com/mail/u/0/", { waitUntil: "domcontentloaded", timeout: 60000 }); }
await gm.bringToFront();
await gm.waitForTimeout(5000);
await gm.locator("div[role='button'][gh='cm']").click(); // Compose
await gm.waitForTimeout(3000);
await gm.locator("textarea[aria-label='To'], input[aria-label='To']").first().fill("hello@runkilo.com");
await gm.waitForTimeout(1000);
await gm.locator("input[name='subjectbox'], input[aria-label='Subject']").first().fill("Phase 0: sales inbox test");
await gm.locator("div[role='textbox'][aria-label='Message Body']").fill("If you read this in your Gmail, hello@runkilo.com works. Company OS day 1.");
await gm.waitForTimeout(1000);
await gm.locator("div[role='button'][aria-label*='Send'], div[role='button'][data-tooltip='Send']").first().click();
await gm.waitForTimeout(4000);
console.log("SENT");
await gm.screenshot({ path: "screenshots/smoke/s7-gmail-sent.png" });
await b.close();
