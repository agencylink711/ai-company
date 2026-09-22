import { attach, shot } from "./lib.mjs";

const { browser, page } = await attach();
await page.waitForTimeout(4000);
console.log("URL:", page.url());

if (page.url().includes("/sign-in")) {
  console.log("NEEDS_LOGIN: waiting up to 3 min for user session restore…");
  await page.waitForURL(/dashboard|settings/, { timeout: 180000 }).catch(() => {});
}

await page.goto("https://www.runkilo.com/en/settings", { waitUntil: "domcontentloaded", timeout: 45000 });
await page.waitForTimeout(5000);
console.log("URL_NOW:", page.url());
const body = await page.locator("body").innerText();
const markers = ["Plan & Billing", "Superuser", "Current plan", "Upgrade to Pro", "Upgrade to Scale", "agent credits", "Concierge"];
console.log("MARKERS:", markers.filter((m) => body.includes(m)).join(", ") || "NONE");
await shot(page, "s4-settings");
await browser.close();
