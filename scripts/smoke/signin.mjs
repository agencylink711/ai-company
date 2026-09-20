import { chromium } from "playwright-core";

const PROFILE = "/var/folders/xs/57m8pcw10vj1bsmykcw58ffr0000gn/T/opencode/pw-profile";
const BASE = "https://www.runkilo.com";

const ctx = await chromium.launchPersistentContext(PROFILE, {
  channel: "chrome",
  headless: false,
  viewport: { width: 1440, height: 900 },
  slowMo: 120,
});

const page = ctx.pages()[0] || (await ctx.newPage());

// already signed in?
await page.goto(BASE + "/en/dashboard", { waitUntil: "domcontentloaded", timeout: 30000 });
await page.waitForTimeout(3000);

if (!page.url().includes("/sign-in")) {
  console.log("ALREADY_SIGNED_IN", page.url());
  await ctx.close();
  process.exit(0);
}

console.log("NOT_SIGNED_IN -> going to sign-in page");
await page.goto(BASE + "/en/sign-in", { waitUntil: "domcontentloaded", timeout: 30000 });
await page.waitForTimeout(2000);

// click Google SSO button (Clerk renders it with data-provider or text)
const googleBtn = page.locator('button:has-text("Continue with Google"), button:has-text("Google")').first();
await googleBtn.waitFor({ state: "visible", timeout: 15000 });
await googleBtn.click();
console.log("GOOGLE_CLICKED - waiting for user to enter Google password / 2SV (up to 5 min)");

try {
  await page.waitForURL(/dashboard/, { timeout: 300000 });
  await page.waitForTimeout(4000);
  console.log("SIGNED_IN", page.url());
  console.log("TITLE:", await page.title());
  // capture key dashboard markers
  const body = await page.locator("body").innerText();
  const markers = ["Kugelpuls", "RunKilo", "Superuser", "Analytics", "Companies"].filter((m) =>
    body.includes(m)
  );
  console.log("MARKERS:", markers.join(", "));
} catch {
  console.log("TIMEOUT_WAITING_FOR_DASHBOARD, url:", page.url());
}
await ctx.close();
