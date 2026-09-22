import { chromium } from "playwright-core";
const b = await chromium.connectOverCDP("http://localhost:9222", { timeout: 120000 });
const ctx = b.contexts()[0];
const gm = ctx.pages().find(p => p.url().includes("mail.google.com"));
await gm.bringToFront();
const info = await gm.evaluate(() => {
  const d = [...document.querySelectorAll("div[role='dialog']")].find(x => x.querySelector("input[name='subjectbox'], textarea"));
  if (!d) return "no dialog w/ fields";
  return [...d.querySelectorAll("textarea, input")].map(e => ({
    tag: e.tagName, aria: e.getAttribute("aria-label"), name: e.name, ph: e.placeholder,
  }));
});
console.log(JSON.stringify(info, null, 1));
await b.close();
