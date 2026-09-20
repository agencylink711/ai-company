import { chromium } from "playwright-core";
import { readFileSync } from "node:fs";

const vars = JSON.parse(readFileSync("/var/folders/xs/57m8pcw10vj1bsmykcw58ffr0000gn/T/opencode/preview-vars.json", "utf8"));
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);

const b = await chromium.connectOverCDP("http://localhost:9222");
const ctx = b.contexts()[0];
const vc = ctx.pages().find((p) => p.url().includes("vercel.com"));

const closeDialog = () => vc.evaluate(() => {
  const x = [...document.querySelectorAll("button")].find((e) => e.getAttribute("aria-label")?.match(/close/i) || e.innerText?.trim() === "close");
  if (x) { x.click(); return "x"; }
  return "none";
});

// close any open dialog first
await closeDialog();
await vc.waitForTimeout(1500);

for (const [name, value] of Object.entries(vars)) {
  const res = await vc.evaluate(({ name, value }) => {
    const out = { opened: false, envSet: false, saved: false, err: "" };
    try {
      // open dialog
      const addBtn = [...document.querySelectorAll("button, a")].find(
        (e) => /add environment variable/i.test(e.innerText?.trim()) && e.offsetWidth
      );
      if (!addBtn) { out.err = "no add button"; return out; }
      addBtn.click();
      out.opened = true;
      return out;
    } catch (e) { out.err = e.message; return out; }
  }, { name, value });
  if (!res.opened) { log(name, "open fail:", res.err); break; }
  await vc.waitForTimeout(3500);

  // fill fields
  const keyOk = await vc.evaluate((n) => {
    const inp = document.querySelector('input[aria-label="environment variable key"]');
    if (!inp) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, "value").set;
    setter.call(inp, n);
    inp.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, name);
  const valOk = await vc.evaluate((v) => {
    const ta = document.querySelector('textarea[aria-label="secret value"]');
    if (!ta) return false;
    const setter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, "value").set;
    setter.call(ta, v);
    ta.dispatchEvent(new Event("input", { bubbles: true }));
    return true;
  }, value);
  log(name, "filled:", keyOk && valOk);
  await vc.waitForTimeout(500);

  // env dropdown: the Production text inside the modal — find the modal root first
  const envClick = await vc.evaluate(() => {
    // modal root: ancestor of the key input
    const keyInput = document.querySelector('input[aria-label="environment variable key"]');
    let modal = keyInput;
    for (let i = 0; i < 10 && modal; i++) {
      if ((modal.innerText || "").includes("Environments")) break;
      modal = modal.parentElement;
    }
    if (!modal) return "NO_MODAL";
    const prod = [...modal.querySelectorAll("*")].filter(
      (e) => e.innerText?.trim() === "Production" && e.children.length === 0
    );
    if (!prod.length) return "NO_TRIGGER";
    prod[prod.length - 1].click();
    return "CLICKED";
  });
  log(name, "env trigger:", envClick);
  await vc.waitForTimeout(2000);

  // pick Preview wherever it rendered (evaluate click bypasses viewport)
  const pick = await vc.evaluate(() => {
    const opts = [...document.querySelectorAll("*")].filter(
      (e) => e.innerText?.trim() === "Preview" && e.children.length === 0
    );
    if (!opts.length) return "NO_OPTION";
    opts[opts.length - 1].click();
    return "CLICKED";
  });
  log(name, "preview pick:", pick);
  await vc.waitForTimeout(1500);

  const check = await vc.evaluate(() => {
    const keyInput = document.querySelector('input[aria-label="environment variable key"]');
    let modal = keyInput;
    for (let i = 0; i < 10 && modal; i++) {
      if ((modal.innerText || "").includes("Environments")) break;
      modal = modal.parentElement;
    }
    if (!modal) return "NO_MODAL";
    const prods = modal.innerText.match(/Production/g)?.length ?? 0;
    const prevs = modal.innerText.match(/Preview/g)?.length ?? 0;
    return `prod:${prods} prev:${prevs}`;
  });
  log(name, "env state:", check);

  const save = await vc.evaluate(() => {
    const btn = [...document.querySelectorAll("button")].find((e) => /^save$/i.test(e.innerText?.trim()) && e.offsetWidth && !e.disabled);
    if (!btn) return "NO_SAVE";
    btn.click();
    return "CLICKED";
  });
  log(name, "save:", save);
  await vc.waitForTimeout(5000);

  // check for error text or success (dialog closed)
  const state = await vc.evaluate(() => {
    const errEl = [...document.querySelectorAll("*")].find((e) => /already exists/i.test(e.innerText || "") && e.children.length <= 1 && e.offsetWidth);
    const dialogOpen = !!document.querySelector('input[aria-label="environment variable key"]');
    return { err: errEl ? errEl.innerText.slice(0, 80) : "", open: dialogOpen };
  });
  log(name, "post-save:", JSON.stringify(state));
  if (state.open) {
    await closeDialog();
    await vc.waitForTimeout(1500);
  }
}

console.log("ALL_DONE");
process.exit(0);
