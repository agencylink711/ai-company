import { chromium } from "playwright-core";

const b = await chromium.connectOverCDP("http://localhost:9222");
const ctx = b.contexts()[0];
const page = ctx.pages().find((p) => p.url().includes("dashboard.stripe.com"));
await page.bringToFront();
const radios = page.locator("input[type='radio']");
const n = await radios.count();
console.log("RADIOS:", n);
for (let i = 0; i < n; i++) {
  console.log(i, await radios.nth(i).evaluate(e => e.value));
}
if (n) {
  // choose "Full access – except sensitive operations"
  for (let i = 0; i < n; i++) {
    const label = await radios.nth(i).evaluate(e => e.closest("label")?.innerText ?? e.parentElement?.innerText ?? "");
    if (label.includes("except sensitive")) {
      await radios.nth(i).check({ force: true }).catch(async () => { await page.locator(`label:has-text('Full access – except sensitive operations')`).first().click(); });
      console.log("CHECKED:", label.slice(0, 60));
      break;
    }
  }
  await page.waitForTimeout(1500);
  const cont = page.getByRole("button", { name: "Continue" });
  console.log("CONTINUE_ENABLED:", await cont.isEnabled().catch(() => "n/a"));
  await page.screenshot({ path: "screenshots/smoke/s6-createkey3b.png" });
}
await b.close();
