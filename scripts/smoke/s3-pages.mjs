import { attach, shot } from "./lib.mjs";

const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);
const results = [];
const step = (name, ok, detail = "") => {
  results.push(`${ok ? "PASS" : "FAIL"} ${name} ${detail}`);
  log(ok ? "PASS" : "FAIL", name, detail);
};

const { page } = await attach();
const BASE = "https://www.runkilo.com";

async function checkPage(url, mustInclude, name, shotName) {
  await page.goto(url, { waitUntil: "domcontentloaded", timeout: 45000 });
  await page.waitForTimeout(3500);
  const body = await page.locator("body").innerText();
  const missing = mustInclude.filter((m) => !body.includes(m));
  await shot(page, shotName);
  step(name, missing.length === 0, missing.length ? `missing: ${missing.join(", ")}` : "");
}

try {
  // Integrations: connected badges
  await checkPage(`${BASE}/en/org/runkilo/integrations`, ["Integrations", "Gmail", "Active"], "integrations", "s3-integrations");
  const body = await page.locator("body").innerText();
  const activeTools = ["Gmail", "Telegram", "Slack", "Google Drive", "Google Sheets"].filter(
    (t) => new RegExp(`${t}[\\s\\S]{0,400}Active`).test(body)
  );
  log("ACTIVE_BADGES_NEAR:", activeTools.join(", ") || "(check screenshot)");

  // Skills
  await checkPage(`${BASE}/en/skills`, ["Skills"], "skills-catalog", "s3-skills");

  // Runs (Kugelpuls): today's completed runs
  await page.goto(`${BASE}/en/org/kugelpuls/runs`, { waitUntil: "domcontentloaded", timeout: 45000 });
  await page.waitForTimeout(3500);
  const runsBody = await page.locator("body").innerText();
  const hasCompleted = /completed/i.test(runsBody);
  const hasClara = /Clara/.test(runsBody);
  await shot(page, "s3-runs");
  step("runs-page", hasCompleted, `completed=${hasCompleted} clara=${hasClara}`);

  // Expand first run card to see steps + output tab
  const runHeader = page.locator('[class*="cursor-pointer"], [class*="Card"]').filter({ hasText: /Clara|Completed/ }).first();
  await runHeader.click().catch(() => {});
  await page.waitForTimeout(1500);
  const expanded = await page.locator("body").innerText();
  step("run-details", /step|output/i.test(expanded), "");

  // Ops dashboard (Kugelpuls): approval inbox + tiles
  await checkPage(
    `${BASE}/en/org/kugelpuls/dashboard`,
    ["Dashboard", "Pending approvals", "Recent runs", "Active agents"],
    "ops-dashboard",
    "s3-ops"
  );

  // Org switcher: switch to RunKilo
  await page.locator('[aria-label="Switch organisation"]').click();
  await page.waitForTimeout(800);
  await page.locator('[role="option"]', { hasText: "RunKilo" }).first().click();
  await page.waitForTimeout(3000);
  const urlAfter = page.url();
  step("org-switcher", /runkilo/.test(urlAfter), urlAfter);

  // Admin analytics
  await checkPage(`${BASE}/en/admin/analytics`, ["Analytics", "Pageviews", "Google Search Console"], "admin-analytics", "s3-analytics");

  console.log("\n==== S3 SUMMARY ====");
  console.log(results.join("\n"));
} catch (e) {
  console.error("S3 CRASH:", e.message.split("\n")[0]);
  console.log(results.join("\n"));
  await shot(page, "s3-crash");
}
process.exit(0);
