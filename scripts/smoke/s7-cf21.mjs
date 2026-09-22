import { chromium } from "playwright-core";
const b = await chromium.connectOverCDP("http://localhost:9222", { timeout: 120000 });
const ctx = b.contexts()[0];
const page = ctx.pages().find(p => p.url().includes("dash.cloudflare.com"));
await page.bringToFront();
// clear search
const search = page.locator("input[placeholder='Search']").first();
if (await search.count()) { await search.fill(""); await page.keyboard.press("Escape"); }
await page.waitForTimeout(1500);
// open dialog
await page.locator("a:has-text('Create routing rule')").first().click({ timeout: 15000 });
await page.waitForTimeout(4000);
// dump dialog inputs
const info = await page.evaluate(() => {
  const out = [];
  const root = [...document.querySelectorAll("div")].find(d => d.textContent?.includes("Create a routing rule and set the action") && d.querySelectorAll("input,select").length);
  const scope = root ?? document;
  for (const e of scope.querySelectorAll("input, select, [role='combobox'], [role='listbox']")) {
    out.push({ tag: e.tagName, type: e.type ?? "", aria: e.getAttribute("aria-label") ?? "", id: e.id, value: e.value ?? "", role: e.getAttribute("role") ?? "" });
  }
  return out;
});
console.log(JSON.stringify(info, null, 1));
await page.screenshot({ path: "screenshots/smoke/s7-cf-dialog.png" });
await b.close();
