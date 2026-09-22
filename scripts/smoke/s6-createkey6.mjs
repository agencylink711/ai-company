import { chromium } from "playwright-core";

const b = await chromium.connectOverCDP("http://localhost:9222");
const ctx = b.contexts()[0];
const page = ctx.pages().find((p) => p.url().includes("dashboard.stripe.com"));
await page.bringToFront();
// clear the search box
const search = page.locator("input[type='search'], input[placeholder*='Search' i]").first();
if (await search.count()) { await search.fill(""); await page.keyboard.press("Escape"); }
await page.waitForTimeout(1000);
// name input inside the dialog: placeholder-less text input within dialog container
const dialog = page.locator("div:has(h1:text-is('Name and review your key')), [role='dialog']").last();
const nameInput = page.locator("div:has-text('Name and review your key') input[type='text']").last();
console.log("NAME_COUNT:", await nameInput.count());
await nameInput.fill("RunKilo Vercel backend");
await page.waitForTimeout(800);
await page.screenshot({ path: "screenshots/smoke/s6-named.png" });
await page.getByRole("button", { name: "Create key" }).click();
await page.waitForTimeout(9000);
const body = await page.locator("body").innerText();
const lines = body.split("\n").map(l => l.trim()).filter(l => l.length > 1 && l.length < 90);
console.log("LINES:", [...new Set(lines)].slice(0, 45).join("\n"));
await page.screenshot({ path: "screenshots/smoke/s6-created2.png", fullPage: true });
await b.close();
