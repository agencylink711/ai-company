import { attach, shot } from "./lib.mjs";

const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);
const results = [];
const step = (name, ok, detail = "") => {
  results.push(`${ok ? "PASS" : "FAIL"} ${name} ${detail}`);
  log(ok ? "PASS" : "FAIL", name, detail);
};

const { page } = await attach();
const BASE = "https://www.runkilo.com";

try {
  await page.goto(`${BASE}/en/org/kugelpuls/agents`, { waitUntil: "domcontentloaded", timeout: 45000 });
  await page.locator("h3").first().waitFor({ timeout: 30000 });
  await step("agents-page", true);

  const card = page
    .locator("div")
    .filter({ has: page.locator('h3', { hasText: /^Clara\b/ }) })
    .filter({ has: page.locator('a:has-text("Chat"), button:has-text("Chat")') })
    .last();
  await card.locator('a:has-text("Chat"), button:has-text("Chat")').first().click();
  const dialog = page.locator('[role="dialog"]');
  await dialog.waitFor({ state: "visible", timeout: 15000 });
  await step("chat-opened", true, (await dialog.locator("h1,h2").first().textContent().catch(() => "?")) ?? "");

  const textarea = dialog.locator("textarea").first();
  await textarea.waitFor({ state: "visible", timeout: 10000 });
  await textarea.fill(
    "Use Telegram to send a DM to chat ID 8314667120 with exactly this text: ACR smoke test — the approval gate works."
  );
  await textarea.press("Enter");
  log("message sent, waiting for approval request (Gemini + tool gate)...");

  const approveBtn = dialog.locator('button:has-text("Approve")').first();
  await approveBtn.waitFor({ state: "visible", timeout: 180000 });
  await shot(page, "s2-approval-request");
  const dlgText = await dialog.innerText();
  const toolMatch = dlgText.match(/[A-Z][A-Z_]{4,}/g)?.slice(0, 5).join(",") ?? "";
  await step("approval-request-shown", true, toolMatch);

  await approveBtn.click();
  log("approved, waiting for tool execution (Composio Telegram)...");
  const doneText = dialog
    .getByText(/TELEGRAM_SEND_MESSAGE\s*[—-]\s*done/i)
    .first();
  await doneText.waitFor({ state: "visible", timeout: 120000 }).catch(async () => {
    await shot(page, "s2-after-approve");
  });
  const doneVisible = await doneText.isVisible().catch(() => false);
  await shot(page, "s2-final");
  await step("tool-executed", doneVisible, doneVisible ? "TELEGRAM_SEND_MESSAGE — done" : "not visible (check screenshot)");

  console.log("\n==== S2 SUMMARY ====");
  console.log(results.join("\n"));
} catch (e) {
  console.error("S2 CRASH:", e.message.split("\n")[0]);
  console.log(results.join("\n"));
  await shot(page, "s2-crash");
}
process.exit(0);
