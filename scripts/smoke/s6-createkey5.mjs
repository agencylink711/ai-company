import { chromium } from "playwright-core";

const b = await chromium.connectOverCDP("http://localhost:9222");
const ctx = b.contexts()[0];
const page = ctx.pages().find((p) => p.url().includes("dashboard.stripe.com"));
await page.bringToFront();
await page.locator("input").first().fill("RunKilo Vercel backend");
const note = page.locator("textarea").first();
if (await note.count()) await note.fill("Server-side billing: checkout sessions, webhooks, subscriptions. Stored in Vercel env STRIPE_SECRET_KEY. Created by opencode session 2026-09-22.");
await page.waitForTimeout(1000);
await page.getByRole("button", { name: "Create key" }).click();
await page.waitForTimeout(8000);
const body = await page.locator("body").innerText();
const lines = body.split("\n").map(l => l.trim()).filter(l => l.length > 1 && l.length < 90);
console.log("LINES:", [...new Set(lines)].slice(0, 45).join("\n"));
await page.screenshot({ path: "screenshots/smoke/s6-created.png", fullPage: true });
await b.close();
