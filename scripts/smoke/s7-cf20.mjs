import { chromium } from "playwright-core";
const b = await chromium.connectOverCDP("http://localhost:9222", { timeout: 120000 });
const ctx = b.contexts()[0];
const page = ctx.pages().find(p => p.url().includes("dash.cloudflare.com"));
await page.bringToFront();
// inspect the dialog's actual form controls
const info = await page.evaluate(() => {
  const inputs = [...document.querySelectorAll("input, select")].map(e => ({
    tag: e.tagName, type: e.type ?? "", placeholder: e.placeholder ?? "", aria: e.getAttribute("aria-label") ?? "",
    value: e.value ?? "", visible: !!(e.offsetWidth || e.offsetHeight),
  }));
  return inputs;
});
console.log(JSON.stringify(info, null, 1));
await b.close();
