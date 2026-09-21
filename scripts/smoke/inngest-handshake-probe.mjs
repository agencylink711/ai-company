import { createHmac } from "node:crypto";
import { readFileSync } from "node:fs";

const T = "/var/folders/xs/57m8pcw10vj1bsmykcw58ffr0000gn/T/opencode";
const attempt = async (key, label) => {
  const stripped = key.replace(/^signkey-[\w]+-/, "");
  const ts = Math.floor(Date.now() / 1000).toString();
  const s = createHmac("sha256", stripped).update("").update(ts).digest("hex");
  const r = await fetch("https://www.runkilo.com/api/inngest", {
    headers: { "x-inngest-signature": `t=${ts}&s=${s}` },
  });
  const j = await r.json().catch(() => null);
  const ok = j?.authentication_succeeded ?? j?.mode ?? "";
  console.log(label, r.status, JSON.stringify({ mode: j?.mode, success: j?.authentication_succeeded, functions: j?.function_count ?? j?.functions?.length }));
};

await attempt(readFileSync(T + "/inngest-new-key", "utf8").trim(), "NEW_KEY:");
await attempt(readFileSync(T + "/inngest-current-key", "utf8").trim(), "FALLBACK:");
await attempt("bogus-key-123", "BOGUS  :");
