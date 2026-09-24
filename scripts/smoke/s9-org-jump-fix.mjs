import { chromium } from "playwright-core";

const b = await chromium.connectOverCDP("http://localhost:9222", { timeout: 120000 });
const ctx = b.contexts()[0];
let page = ctx.pages().find((p) => p.url().includes("runkilo.com"));
if (!page) {
  page = await ctx.newPage();
}
await page.bringToFront();

async function switcherText() {
  return (await page
    .locator("[role='combobox']")
    .first()
    .innerText()
    .catch(() => "?")).replace(/\s+/g, " ").trim();
}

async function goto(url) {
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 60000 });
  await page.waitForTimeout(4000);
}

// 1. Session check
await goto("https://www.runkilo.com/en/org/runkilo");
if (page.url().includes("sign-in")) {
  console.log("NEEDS_LOGIN");
  await b.close();
  process.exit(2);
}
console.log("1. /org/runkilo          switcher =", await switcherText(), "| url ok:", page.url().includes("/org/runkilo"));

// 2. THE BUG PATH: soft-nav via sidebar click (integrations), not a reload
await page.getByRole("link", { name: "Integrations" }).first().click();
await page.waitForTimeout(3500);
console.log("2. after soft-nav click  switcher =", await switcherText(), "| url =", page.url());
const body1 = await page.locator("body").innerText();
console.log("   page header           =", body1.includes("Integrations — RunKilo") ? "Integrations — RunKilo" : "MISMATCH");

// 3. switch org via sidebar select to Kugelpuls, verify it sticks on integrations
await page.locator("[role='combobox']").first().click();
await page.waitForTimeout(600);
await page.getByRole("option", { name: "Kugelpuls" }).click();
await page.waitForTimeout(4000);
console.log("3. after switch→Kugelpuls switcher =", await switcherText(), "| url =", page.url());
const body2 = await page.locator("body").innerText();
console.log("   page header           =", body2.includes("Integrations — Kugelpuls") ? "Integrations — Kugelpuls" : "MISMATCH");

// 4. legacy URL redirect
await goto("https://www.runkilo.com/en/integrations");
console.log("4. legacy /en/integrations →", page.url());

// 5. agents page via sidebar (org-scoped)
await page.getByRole("link", { name: "Agents" }).first().click();
await page.waitForTimeout(3000);
console.log("5. agents sidebar click   url =", page.url(), "| switcher =", await switcherText());

await page.screenshot({ path: "screenshots/smoke/org-jump-verified.png" });
await b.close();
console.log("DONE");
