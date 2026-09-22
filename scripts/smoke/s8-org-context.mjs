import { chromium } from "playwright-core";
const b = await chromium.connectOverCDP("http://localhost:9222", { timeout: 120000 });
const ctx = b.contexts()[0];
let page = ctx.pages().find(p => p.url().includes("runkilo.com"));
if (!page) { page = await ctx.newPage(); }
await page.bringToFront();
await page.goto("https://www.runkilo.com/en/org/runkilo", { waitUntil: "domcontentloaded", timeout: 60000 });
await page.waitForTimeout(6000);
console.log("ORG_URL:", page.url());
// click Integrations in sidebar
await page.locator("a:has-text('Integrations')").first().click();
await page.waitForTimeout(5000);
console.log("INT_URL:", page.url());
const body = await page.locator("body").innerText();
console.log("INT_HEADER:", body.includes("Integrations — RunKilo") ? "Integrations — RunKilo ✓" : "header mismatch");
console.log("LEGACY_BANNER:", body.includes("Legacy shared connections") ? "banner shown ✓" : "no banner");
// org switcher state: find the select value text
const selText = await page.locator("[role='combobox']").first().innerText().catch(() => "?");
console.log("SWITCHER_SHOWS:", selText.replace(/\n/g, " "));
// skills
await page.locator("a:has-text('Skills')").first().click();
await page.waitForTimeout(4000);
console.log("SKILLS_URL:", page.url());
// switcher should still show RunKilo on a global page
const selText2 = await page.locator("[role='combobox']").first().innerText().catch(() => "?");
console.log("SWITCHER_AFTER_SKILLS:", selText2.replace(/\n/g, " "));
// profile
await page.locator("a:has-text('Profile')").first().click();
await page.waitForTimeout(4000);
const pbody = await page.locator("body").innerText();
console.log("PROFILE_MARKERS:", ["Your account", "agencylink711", "Your organisations", "Open organisation"].filter(m => pbody.includes(m)).join(", ") || "EMPTY");
// org analytics
await page.goto("https://www.runkilo.com/en/org/runkilo/analytics", { waitUntil: "domcontentloaded", timeout: 60000 });
await page.waitForTimeout(5000);
const abody = await page.locator("body").innerText();
console.log("ANALYTICS_MARKERS:", ["Analytics — RunKilo", "Active agents", "Total runs", "Success rate"].filter(m => abody.includes(m)).join(", ") || "FAIL");
await page.screenshot({ path: "screenshots/smoke/s8-analytics.png" });
await b.close();
