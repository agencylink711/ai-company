import { chromium } from "playwright-core";
const b = await chromium.connectOverCDP("http://localhost:9222", { timeout: 120000 });
const ctx = b.contexts()[0];
const page = ctx.pages().find(p => p.url().includes("runkilo.com"));
await page.bringToFront();
await page.goto("https://www.runkilo.com/en/org/runkilo", { waitUntil: "domcontentloaded", timeout: 60000 });
await page.waitForTimeout(5000);
const cookies = await ctx.cookies("https://www.runkilo.com");
console.log("COOKIES:", cookies.filter(c => c.name === "acr_org").map(c => `${c.name}=${c.value}`).join(", ") || "acr_org NOT SET");
// set it manually and reload
await ctx.addCookies([{ name: "acr_org", value: "runkilo", domain: "www.runkilo.com", path: "/", httpOnly: false, secure: true, sameSite: "Lax", expires: Math.floor(Date.now()/1000) + 31536000 }]);
await page.goto("https://www.runkilo.com/en/org/runkilo/integrations", { waitUntil: "domcontentloaded", timeout: 60000 });
await page.waitForTimeout(5000);
const selText = await page.locator("[role='combobox']").first().innerText().catch(() => "?");
console.log("SWITCHER_WITH_COOKIE:", selText.replace(/\n/g, " "));
await b.close();
