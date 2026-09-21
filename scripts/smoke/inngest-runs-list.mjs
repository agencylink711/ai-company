import { attach } from "./lib.mjs";

const { browser, ctx, page } = await attach();
const inngest = ctx.pages().find((p) => p.url().includes("app.inngest.com")) ?? page;
await inngest.bringToFront();
await inngest.goto("https://app.inngest.com/env/production/runs?function=acr-scheduled_run_sweep", { waitUntil: "domcontentloaded", timeout: 60000 });
await inngest.waitForTimeout(8000);
console.log("URL:", inngest.url());
const txt = await inngest.evaluate(() => (document.querySelector("main")?.innerText || document.body.innerText).slice(0, 3000));
console.log(txt);
await browser.close();
