import { attach, shot } from "./lib.mjs";

const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);
const results = [];
const step = (name, ok, detail = "") => {
  results.push(`${ok ? "PASS" : "FAIL"} ${name} ${detail}`);
  log(ok ? "PASS" : "FAIL", name, detail);
};

const { page } = await attach();
const BASE = "https://www.runkilo.com";
const SLUG = "launch-test";

try {
  await page.goto(`${BASE}/en/templates?org=${SLUG}`, { waitUntil: "domcontentloaded", timeout: 45000 });
  const tplBtn = page.locator('a:has-text("Apply to this company"), button:has-text("Apply to this company"), a:has-text("Start with this team"), button:has-text("Start with this team")').first();
  await tplBtn.waitFor({ state: "visible", timeout: 30000 });
  const cardTitle = (await tplBtn.locator("xpath=ancestor::div[3]//h2|ancestor::div[3]//h3").first().textContent().catch(() => ""))?.trim();
  await tplBtn.click();
  await page.waitForURL(/\/en\/onboarding\?/, { timeout: 45000 });
  await step("template-picked", true, cardTitle || "");

  const startBtn = page.locator('a:has-text("Start interview"), button:has-text("Start interview")').first();
  await startBtn.waitFor({ state: "visible", timeout: 30000 });
  await startBtn.click();
  log("interview started, waiting for questions (Gemini)...");
  const genBtn = page.locator('a:has-text("Generate my org chart"), button:has-text("Generate my org chart")');
  await genBtn.waitFor({ state: "visible", timeout: 180000 });
  const qInputs = page.locator('input[type="text"]:not([disabled]), input:not([type]):not([disabled])').filter({ visible: true });
  const count = await qInputs.count();
  const answers = [
    "Launch smoke test company for RunKilo, a tiny 2-person consultancy",
    "We advise small SaaS founders on product positioning and growth",
    "Ship a first client proposal within 2 weeks",
    "No employees yet, founder-led",
    "Budget is minimal; aim for lean automation",
    "European Union (Germany)",
    "Weekly email digest + everything else async",
  ];
  for (let i = 0; i < count; i++) await qInputs.nth(i).fill(answers[i % answers.length]);
  await shot(page, "s1-questions");
  await step("questions-filled", true, `${count} questions`);
  await genBtn.click();

  const hireBtn = page.locator('a:has-text("Hire Team"), button:has-text("Hire Team")');
  await hireBtn.waitFor({ state: "visible", timeout: 240000 });
  await shot(page, "s1-review");
  await hireBtn.click();
  await page.waitForURL(/launch-test\/agents|\/en\/agents/, { timeout: 240000 });
  await page.waitForTimeout(5000);
  await shot(page, "s1-hired");
  const agentsBody = await page.locator("body").innerText();
  const hasAgents = /active/i.test(agentsBody) && !/No agents yet/i.test(agentsBody);
  await step("hired-team", hasAgents, page.url());

  console.log("\n==== S1 SUMMARY ====");
  console.log(results.join("\n"));
} catch (e) {
  console.error("S1 CRASH:", e.message.split("\n")[0]);
  console.log(results.join("\n"));
  await shot(page, "s1-crash");
}
process.exit(0);
