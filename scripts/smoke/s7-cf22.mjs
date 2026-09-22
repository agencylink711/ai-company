import { chromium } from "playwright-core";
const b = await chromium.connectOverCDP("http://localhost:9222", { timeout: 120000 });
const ctx = b.contexts()[0];
const page = ctx.pages().find(p => p.url().includes("dash.cloudflare.com"));
await page.bringToFront();

await page.getByLabel("Email pattern").fill("hello");

await page.getByRole("combobox", { name: "Select a domain" }).click();
await page.waitForTimeout(1200);
await page.getByRole("option", { name: "runkilo.com" }).click().catch(async () => {
  await page.locator("text=runkilo.com").last().click();
});
await page.waitForTimeout(1000);

await page.getByRole("combobox", { name: "Action" }).click();
await page.waitForTimeout(1200);
await page.getByRole("option", { name: /Send to an email/ }).click().catch(async () => {
  await page.locator("text=Send to an email").last().click();
});
await page.waitForTimeout(2000);

// look for the destination email input that should have appeared
const info = await page.evaluate(() => {
  const out = [];
  for (const e of document.querySelectorAll("input, [role='combobox']")) {
    if (!e.offsetWidth && !e.offsetHeight) continue;
    out.push({ tag: e.tagName, aria: e.getAttribute("aria-label") ?? "", type: e.type ?? "", value: e.value ?? "" });
  }
  return out;
});
console.log(JSON.stringify(info, null, 1));
await page.screenshot({ path: "screenshots/smoke/s7-cf-form2.png", fullPage: true });
await b.close();
