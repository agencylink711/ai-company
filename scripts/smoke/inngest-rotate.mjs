import { attach } from "./lib.mjs";
const { browser, ctx, page } = await attach();
const inngest = ctx.pages().find((p) => p.url().includes("app.inngest.com")) ?? page;
await inngest.bringToFront();
await inngest.getByRole("button", { name: "Rotate", exact: true }).click({ timeout: 10000 });
await inngest.waitForTimeout(5000);
const state = await inngest.evaluate(() => {
  const mask = (s) => s.replace(/signkey-[A-Za-z0-9_\-]{8,}/g, (m) => m.slice(0, 13) + "…MASKED");
  const btns = [...document.querySelectorAll("button")].map((b) => b.getAttribute("aria-label") || (b.innerText || "").trim().slice(0, 30)).filter(Boolean);
  const toast = [...document.querySelectorAll("[role='status'], [data-sonner-toast], [class*='toast']")].map((t) => t.innerText?.trim()).filter(Boolean);
  return { btns: [...new Set(btns)], toast, main: mask((document.querySelector("main")?.innerText || "").slice(0, 1500)) };
});
console.log("BUTTONS:", JSON.stringify(state.btns));
console.log("TOAST:", JSON.stringify(state.toast));
console.log("MAIN:", state.main.replace(/\n/g, " | "));
await browser.close();
