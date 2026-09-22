import { chromium } from "playwright-core";
const b = await chromium.connectOverCDP("http://localhost:9222", { timeout: 120000 });
const ctx = b.contexts()[0];
const page = ctx.pages().find(p => p.url().includes("dash.cloudflare.com"));
await page.bringToFront();

// local part (first text input in dialog)
const dialog = page.locator("div:has-text('Create a routing rule and set the action')").last();
const localInput = page.locator("input").filter({ hasNot: page.locator("xpath=self::*[@type='search']") }).nth(1);
await page.locator("input").first().count(); // warm
// safer: fill the input just before the '@' text
const patternInput = page.locator("input:near(:text('@'))").first();
await patternInput.fill("hello");

// domain select
const domainSelect = page.locator("div:has-text('Email pattern') >> select").last();
if (await domainSelect.count()) {
  await domainSelect.selectOption({ label: "runkilo.com" });
} else {
  await page.locator("text=Select a domain").first().click();
  await page.waitForTimeout(1500);
  await page.locator("text=runkilo.com").last().click();
}
await page.waitForTimeout(1500);

// action select
const actionSelect = page.locator("select").last();
await actionSelect.selectOption({ label: "Send to an email" }).catch(async () => {
  await page.locator("text=Select an action").first().click();
  await page.waitForTimeout(1500);
  await page.locator("text=Send to an email").last().click();
});
await page.waitForTimeout(2000);
console.log("AFTER_ACTION:", await page.locator("input:below(:text('Action'))").count());
await page.screenshot({ path: "screenshots/smoke/s7-cf-form.png", fullPage: false });
await b.close();
