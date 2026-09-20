import { chromium } from "playwright-core";

const browser = await chromium.connectOverCDP("http://localhost:9222");
const ctx = browser.contexts()[0];
const pages = ctx.pages();
console.log("OPEN_TABS:", pages.map((p) => p.url().slice(0, 80)));

let page = pages.find((p) => p.url().includes("runkilo.com"));
if (!page) {
  page = await ctx.newPage();
  await page.goto("https://www.runkilo.com/en/dashboard", { waitUntil: "domcontentloaded", timeout: 30000 });
} else {
  await page.bringToFront();
}
await page.waitForTimeout(4000);
console.log("URL:", page.url());

if (page.url().includes("/sign-in")) {
  console.log("NEEDS_LOGIN: please sign in in the Brave window, I'll wait (up to 3 min)");
  await page.waitForURL(/dashboard/, { timeout: 180000 }).catch(() => {});
  await page.waitForTimeout(3000);
  console.log("URL_NOW:", page.url());
}

const body = await page.locator("body").innerText();
const markers = ["Kugelpuls", "RunKilo", "Superuser", "Analytics", "Companies", "Credits"];
const found = markers.filter((m) => body.includes(m));
console.log("MARKERS:", found.join(", ") || "NONE");
