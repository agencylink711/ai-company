import { attach, shot } from "./lib.mjs";

const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);
const results = [];
const step = (name, ok, detail = "") => {
  results.push(`${ok ? "PASS" : "FAIL"} ${name} ${detail}`);
  log(ok ? "PASS" : "FAIL", name, detail);
  if (!ok) shot(page, `fail-${name.replace(/\W+/g, "_")}`);
};

const { browser, page } = await attach();
const BASE = "https://www.runkilo.com";
const NAME = "Launch Test";
const SLUG = "launch-test";

try {
  // 1. Companies page -> create org
  await page.goto(`${BASE}/en/dashboard`, { waitUntil: "domcontentloaded", timeout: 45000 });
  await page.locator('input[placeholder*="Company name"]').waitFor({ timeout: 30000 });
  await step("companies-page", true);

  const input = page.locator('input[placeholder*="Company name"]').first();
  await input.fill(NAME);
  await page.getByRole("button", { name: "Create" }).first().click();
  await page.waitForURL(new RegExp(`/org/${SLUG}`), { timeout: 60000 });
  await step("org-created", true, page.url());

  // 2. Org chart page -> Apply a company template
  const applyBtn = page.getByRole("button", { name: /Apply a company template|Start with/i }).first();
  const linkApply = page.locator('a:has-text("Apply a company template")').first();
  if (await applyBtn.isVisible().catch(() => false)) {
    await applyBtn.click();
  } else if (await linkApply.isVisible().catch(() => false)) {
    await linkApply.click();
  } else {
    await page.goto(`${BASE}/en/templates?org=${SLUG}`, { waitUntil: "domcontentloaded" });
  }
  await page.waitForURL(/\/en\/templates/, { timeout: 45000 });
  await step("templates-opened", true);

  // 3. Pick a template -> Start with this team
  const tplBtn = page.locator('button:has-text("Start with this team")').first();
  await tplBtn.waitFor({ state: "visible", timeout: 30000 });
  // capture which template card we picked
  const card = tplBtn.locator("xpath=ancestor::div[contains(@class,'card') or contains(@class,'Card')][1]");
  const tplName = (await card.locator("h2,h3").first().textContent().catch(() => ""))?.trim();
  await tplBtn.click();
  await page.waitForURL(/\/en\/onboarding\?/, { timeout: 45000 });
  await step("template-picked", true, tplName || "");

  // 4. Interview
  const startBtn = page.locator('button:has-text("Start interview")').first();
  await startBtn.waitFor({ state: "visible", timeout: 30000 });
  await startBtn.click();
  log("interview started, waiting for questions (Gemini)...");
  const genBtn = page.locator('button:has-text("Generate my org chart")');
  await genBtn.waitFor({ state: "visible", timeout: 180000 });
  const inputs = page.locator("main input:visible, form input:visible, div input:visible").filter(async (el) => true);
  // fill all question inputs that are not disabled
  const qInputs = page.locator('input:not([disabled])[type="text"], input:not([disabled]):not([type])').filter({ visible: true });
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

  // 5. Review + hire
  const hireBtn = page.locator('button:has-text("Hire Team")');
  await hireBtn.waitFor({ state: "visible", timeout: 240000 });
  await shot(page, "s1-review");
  const body = await page.locator("body").innerText();
  const agentNames = (body.match(/\n[A-Z][a-zA-Z .&-]{3,30}\n/g) || []).length;
  await hireBtn.click();
  await page.waitForURL(/\/org\/launch-test\/agents|\/en\/agents/, { timeout: 240000 });
  await page.waitForTimeout(4000);
  await shot(page, "s1-hired");
  const agentsBody = await page.locator("body").innerText();
  const hasAgents = /active/i.test(agentsBody) && !/No agents yet/i.test(agentsBody);
  await step("hired-team", hasAgents, page.url());

  console.log("\n==== S1 SUMMARY ====");
  console.log(results.join("\n"));
} catch (e) {
  console.error("S1 CRASH:", e.message);
  console.log(results.join("\n"));
  await shot(page, "s1-crash");
}
process.exit(0);
