import { chromium } from "playwright-core";

const b = await chromium.connectOverCDP("http://localhost:9222");
const ctx = b.contexts()[0];
const page = ctx.pages().find((p) => p.url().includes("dashboard.stripe.com"));
await page.bringToFront();
await page.waitForTimeout(2000);
const reveal = page.locator("button:has-text('Reveal'), a:has-text('Reveal')").first();
console.log("REVEAL_COUNT:", await page.locator("button:has-text('Reveal'), a:has-text('Reveal')").count());
if (await reveal.count()) {
  await reveal.click();
  await page.waitForTimeout(5000);
  console.log("URL:", page.url());
  const body = await page.locator("body").innerText();
  const lines = body.split("\n").map(l => l.trim()).filter(l => l.length > 1 && l.length < 90);
  console.log("LINES:", [...new Set(lines)].slice(0, 40).join("\n"));
  await page.screenshot({ path: "screenshots/smoke/s6-reveal.png" });
}
await b.close();
