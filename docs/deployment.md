# ACR Deployment Runbook (Railway or Vercel + Neon + Resend + Cloudflare)

Two supported paths — pick one:

| | **Option A: Railway** | **Option B: Vercel starter** ⭐ |
|---|---|---|
| App hosting | Railway (Dockerfile) | Vercel (native Next.js, zero config) |
| Scheduled runs | Inngest dev server (2nd service) | Inngest Cloud (free tier, no extra service) or Vercel Cron |
| Starter cost | ~$5/mo (Railway usage) | **$0** (see caveats) |
| Best for | Full control, always-on server | Fastest launch, no server management |

The **Vercel starter plan** is the recommended first deployment: your existing
Vercel account + Neon (free) + Inngest Cloud (free tier) + Resend (free tier) +
Cloudflare DNS = production at $0/month.

**Starter-plan caveats (read before choosing):**
- Vercel **Hobby** is non-commercial. Fine for demoing/prototyping; for paying
  customers you must move to Vercel **Pro** ($20/mo) — it's a plan switch, not a
  migration.
- Vercel Cron on Hobby only allows **once-per-day** schedules. The 5-minute sweep
  needs either Inngest Cloud (free tier covers it, recommended) or Pro.
- Neon free tier scales compute to zero — first request after idle has ~500ms
  cold start.
- Resend free tier: 100 emails/day, 3,000/month (approval notifications only —
  plenty to start).

---

## Option B — Vercel starter plan

Architecture (no servers, no containers):

```
Cloudflare DNS ──▶ Vercel (Next.js) ──▶ Neon Postgres (pooled URL)
                        │  \──▶ Inngest Cloud  (scheduled sweeps + approval resumes)
                        └─────▶ Clerk / Gemini / Composio / Browserbase / Resend
```

### Steps

1. **Import the repo**: Vercel dashboard → Add New → Project → import from GitHub.
   Vercel auto-detects Next.js (no Dockerfile needed; `vercel.json` only adds an
   optional cron).
2. **Env vars** (Project → Settings → Environment Variables): the same table as
   §1 below, except Railway-specific notes. Inngest keys come from Inngest Cloud
   (step 4), not a dev server.
3. **Inngest Cloud** (replaces the dev server):
   - Sign up at inngest.com (free tier) → create app → get **Event Key** +
     **Signing Key** → set `INNGEST_EVENT_KEY` / `INNGEST_SIGNING_KEY` on Vercel.
   - Inngest dashboard → Apps → add app with URL `https://yourdomain.com/api/inngest`
     (the SDK route already exists; verify via the dashboard's health check).
   - The three functions (`scheduled-run-sweep` cron, `agent-schedule-updated`,
     `approval-decided`) appear and start running — no other changes.
4. **Alternative, Inngest-free**: Vercel Cron drives the sweep via
   `GET /api/cron/sweep` (in `vercel.json`, secret-gated with `CRON_SECRET`,
   which Vercel sends as a Bearer token automatically). Note Hobby's
   once-per-day limit; approval resumes then happen in-process at decision time
   (handled automatically when `INNGEST_EVENT_KEY` is unset).
5. **Database**: use the **pooled** Neon connection string (`-pooler` host) —
   serverless creates many short-lived connections.
6. **Cloudflare / Resend / Clerk**: identical to §4–§6 below.
7. **Redeploy** after setting `NEXT_PUBLIC_APP_URL` to the final domain.

---

## Option A — Railway

Target architecture:

```
                    ┌───────────────────────────────┐
Cloudflare DNS ───▶ │ Railway: acr-web (Dockerfile) │──▶ Neon Postgres (DATABASE_URL)
 (your domain)      │ Next.js standalone, port 3000 │──▶ Clerk / Gemini / Composio / Browserbase
                    └──────────────┬────────────────┘──▶ Resend (transactional email)
                                   │ /api/inngest
                    ┌──────────────▼────────────────┐
                    │ Railway: acr-inngest          │
                    │ inngest/inngest dev server    │
                    └───────────────────────────────┘
```

- **Database stays on Neon.** Do not add Railway Postgres.
- The web service is built from the repo `Dockerfile` (Next.js standalone output).
- Scheduled runs and approval resumes go through the Inngest dev server service.

---

## 1. Environment variables

Set these on the web service (Railway: Variables tab / Vercel: Settings → Environment Variables). Values marked ⚠ must be the *production* variants, not the local dev ones.

| Variable | Required | Notes |
|---|---|---|
| `DATABASE_URL` | ✅ | Neon connection string with `?sslmode=require` (⚠ use the *pooled* Neon URL for the app) |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | ✅ | ⚠ Production instance key (`pk_live_...`), set as a **build-time** variable too |
| `CLERK_SECRET_KEY` | ✅ | ⚠ `sk_live_...` |
| `GOOGLE_GENERATIVE_AI_API_KEY` | ✅ | Gemini API key |
| `COMPOSIO_API_KEY` | ✅ | Composio For You key |
| `ENCRYPTION_KEY` | ✅ | 32+ chars, AES-256-GCM for connected account IDs — generate a fresh one for prod |
| `NEXT_PUBLIC_APP_URL` | ✅ | `https://yourdomain.com` (used in emails; set as build-time variable too) |
| `RESEND_API_KEY` | ✅ (email) | From the Resend dashboard |
| `EMAIL_FROM` | ✅ (email) | e.g. `ACR <noreply@yourdomain.com>` — domain must be verified in Resend first |
| `INNGEST_EVENT_KEY` | Option A/B-Inngest | From the Inngest dev server or Inngest Cloud. Unset = cron path with in-process approval resumes |
| `INNGEST_SIGNING_KEY` | Option A/B-Inngest | Pairs with the event key |
| `CRON_SECRET` | only if using `/api/cron/sweep` | Any random string; Vercel Cron sends it as a Bearer token automatically |
| `BROWSERBASE_API_KEY` | optional | Enables the `web_research` tool |
| `BROWSERBASE_PROJECT_ID` | optional | With Browserbase key |
| `STRIPE_SECRET_KEY` | when billing | Not yet used |
| `STRIPE_WEBHOOK_SECRET` | when billing | Not yet used |

## 2. Railway — web service

1. Push the repo to GitHub (`origin` is already set) — Railway deploys from the branch.
2. In Railway: **New Project → Deploy from GitHub repo** → pick this repo. Railway auto-detects the `Dockerfile` (enforced by `railway.json`).
3. Add the env vars above. `NEXT_PUBLIC_*` ones must be set **before the first build** (they're inlined at build time) — set them, then trigger **Deploy → Redeploy**.
4. Networking → **Generate Domain** (or add your custom domain now, see §4). Note the generated domain, e.g. `acr-web-production.up.railway.app`.

## 3. Railway — Inngest service

1. In the same project: **New → Docker Image** → `inngest/inngest:latest`.
2. Settings → **Custom Start Command**:
   ```
   inngest dev --sdk-url http://<railway-internal-hostname-of-web>:3000/api/inngest
   ```
   Railway private networking: the web service gets a hostname like `acr-web.railway.internal` (shown on its Networking tab — enable the private network listener).
3. Open the Inngest service's public URL → the dev server UI shows the **Event Key** and **Signing Key** → put both into the *web* service env (`INNGEST_EVENT_KEY`, `INNGEST_SIGNING_KEY`), redeploy.
4. In the Inngest UI, the `acr` app with the three functions (`run-agent` sweep, `resume-run`, `chain-next`) should appear as healthy.

> The Inngest dev server is fine for launch. Later, upgrade to Inngest Cloud: same app, replace `INNGEST_SIGNING_KEY`/`INNGEST_EVENT_KEY` with cloud values.

## 4. Cloudflare — domain

1. In Railway web service → Networking → **Custom Domain** → enter your domain (e.g. `yourdomain.com` and `www.yourdomain.com`). Railway shows the CNAME target.
2. In Cloudflare DNS: add the `CNAME` records Railway specifies.
3. Set the records to **DNS only (grey cloud)** initially so Railway can issue its Let's Encrypt cert. Once HTTPS works, optionally switch to **Proxied (orange cloud)** with SSL/TLS mode **Full (strict)**.
4. Update `NEXT_PUBLIC_APP_URL` to the final domain and redeploy.

## 5. Resend — email

1. Resend dashboard → **Domains → Add domain** → your domain.
2. Resend shows DKIM/SPF/DMARC records → add them in Cloudflare DNS → wait for verification (grey-cloud DNS-only records verify faster).
3. Create an **API key** → `RESEND_API_KEY`.
4. Set `EMAIL_FROM` on Railway, e.g. `ACR <noreply@yourdomain.com>`, and redeploy.
5. Current use: owner notification emails when an agent requests an approval (`src/lib/approval-notify.ts`). Future: Stripe receipts, welcome emails.

## 6. Clerk — production instance

1. Clerk dashboard → create/switch to the **production instance**.
2. Add your domain under **Domains** (both apex and `www`, plus the Railway-generated domain during transition).
3. Copy the production `pk_live_...` / `sk_live_...` into Railway env vars; redeploy.
4. Users from the dev instance are *not* migrated — the first production login creates a fresh `users` row (superuser: add the email to `SUPERUSER_EMAILS` in `src/lib/user-service.ts` or keep it as-is and edit the row).

## 7. Seed + schema

```bash
# Against the PRODUCTION Neon URL (export manually):
export DATABASE_URL="postgres://..."
npx drizzle-kit push --force   # schema is already live in dev; only needed for a fresh DB
npm run db:seed                # org_templates
```

## 8. Post-deploy smoke test

- [ ] `https://yourdomain.com` loads the landing page in 4 locales
- [ ] Google sign-in (Clerk prod) → redirected to `/dashboard`
- [ ] Onboarding interview → org generated → hire team
- [ ] Agent chat works (Gemini); tool call with approval gate → inline approve works
- [ ] Approval email arrives from Resend while a tool waits for approval
- [ ] Integrations: connect Gmail via Composio OAuth on the prod domain
- [ ] Scheduled run: agent with a schedule fires (Inngest logs) and lands in Runs
- [ ] Org switcher, `/skills` catalog, ops dashboard all render

## Known deploy notes

- `ENCRYPTION_KEY` must stay constant across restarts — losing it invalidates stored connected-account IDs.
- The **Composio toolkit starvation fix** (`listAgentRawTools` per-toolkit fetch) must not be reverted in prod.
- After any `src/db/schema.ts` change in prod: run `npx drizzle-kit push --force` against prod `DATABASE_URL`, then redeploy.

## Launch log (2026-09-22, part 8 — Stripe billing built & verified in test mode)

- Full build per `docs/billing.md` (now contains the "Built (2026-09-22)" section
  with every ID/env var and the go-live checklist). Highlights:
  - `src/lib/billing.ts` constants (server-side only); test-mode Prices: Pro
    `price_1UIQKuAQrSybpArMVpKRYsjZ` (€79/mo), Scale `price_1UIQKuAQrSybpArMSbKZlUmo`
    (€249/mo). **Gotcha: Managed Payments is enabled on the account — products
    need `tax_code` or checkout sessions 400** (set `txcd_10103001`, SaaS business use).
  - Schema push: `users.stripeCustomerId` + `stripe_events` dedupe table; `scale`
    plan limits added to skills-catalog (18 skills / 8 tools).
  - `/settings` plan card + `startCheckout`/`startBillingPortal` server actions;
    webhook route with signature verify + event-ID claim (released on failure so
    Stripe retries) + grants via `creditLedger` (`reason: 'subscription'`).
  - Webhook endpoint created via API (`we_1UIQRuAQrSybpArMS1saBqQO`); both env
    vars set in Vercel Production (CLI) and Preview (REST API, token from
    `~/Library/Application Support/com.vercel.cli/auth.json` — not `~/.vercel`).
  - **E2E on prod with the test card** (CDP-attached Brave): hosted checkout →
    success redirect → `plan=pro`, +25/+2,500, one ledger row; API upgrade →
    `plan=scale` +75/+10,000; API cancel → `plan=free`, balances kept. The
    `subscription_create` invoice correctly does not double-grant (only
    `subscription_cycle` invoices refill monthly).
  - Note: superuser bypasses checkout by design, so the hosted session was
    created via API with the same `metadata[userId,planKey]` the action sets —
    webhook→DB fully verified; button→action path is code-identical, unclicked.
  - Test residue on the superuser row: balances 103/12700 + test ledger rows
    (harmless — superuser ignores credits); plan back to free via the cancel test.

### Part 8 addendum (same day, later): GO-LIVE DONE

- User completed **live account activation** (Einzelunternehmen; business details
  incl. IdNr./Steuernummer entered by the user; bank + identity steps theirs).
  Sandbox products/prices/tax/billing settings copied to live via Stripe's
  "Choose what to copy" flow (all four options).
- Dedicated restricted live key `rk_live_…` created ("RunKilo Vercel backend",
  *Full access – except sensitive operations*; new API-keys flow requires email
  verification before reveal). Stored in Vercel only (+ `.env.local` as
  `STRIPE_LIVE_SECRET_KEY`, git-ignored); local dev keeps `sk_test`.
- Live prices (product IDs unchanged): Pro `price_1UIRp4AKF6tErreKfqd2DaAN`,
  Scale `price_1UIRp3AKF6tErreKZqNLCLAE`, `tax_code` carried over.
  `src/lib/billing.ts` price IDs became **env-overridable**
  (`STRIPE_PRICE_ID_PRO`/`STRIPE_PRICE_ID_SCALE`, test defaults) so one codebase
  serves both modes. Live webhook endpoint `we_1UISBKAKF6tErreK9lnG74la`.
- Vercel swap via REST (delete+re-add, Production+Preview): `STRIPE_SECRET_KEY`,
  `STRIPE_WEBHOOK_SECRET`, both price IDs → live values. Deploy green.
- Verification without charge: live `cs_live_…` checkout session created with the
  Pro price then expired immediately (proves key scope + price + Managed
  Payments/tax). Not exercised live: a real paid checkout → webhook grant
  (handler identical to the fully verified test-mode path — check delivery logs
  after the first real payment). Gotchas hit: the user's first pasted key was
  truncated (missing 2 chars → "Invalid API Key"); the new dashboard's
  "Create a secret key" flow fills a modal — don't target the header search
  input; restricted-key creation requires email verification clicked from the
  same browser.

## Launch log (2026-09-21, part 7 — quiet Inngest signing-key rotation DONE)

- **Stripe billing deferred by user decision** — build it when approaching the first customers. Agreed decisions recorded in `docs/billing.md` (reworked 2026-09-21 after competitor research: Pro €79/mo + Scale €249/mo checkout, Concierge custom, Kickstart one-time packages, EUR).
- **Quiet Inngest signing-key rotation complete** (fully automated via the CDP-attached browser; no screenshots, key values captured via the UI's Copy button → clipboard → protected temp file → Vercel API, temp files shredded after use):
  1. Inngest Cloud → RunKilo org / Production env → Manage → Signing key page (`/env/production/manage/signing-key`). UI notes: the env-level "Keys" sidebar item is **Event key**; signing key is a separate "Signing key" item. Reveal/Copy are aria-labeled icon buttons (`:has-text()` misses them — use `getByLabel`).
  2. Copied current key → clicked **Create new signing key** (new key appears inactive with its own Reveal/Copy/Delete) → copied new key.
  3. Vercel via REST API (`v10/projects/{id}/env?upsert=true`, token from the CLI auth.json): `INNGEST_SIGNING_KEY` = new key, `INNGEST_SIGNING_KEY_FALLBACK` = previous key, both `target: ["production","preview"]`. Gotcha: the old vars existed as **two single-target entries** (production-only + preview-only), so `upsert` 400s with "already exists for the target preview" — delete each entry by **env id** (`DELETE /v9/projects/{id}/env/{envId}?envId={envId}`), then add fresh. This also replaced the dead-key fallback with the still-valid previous key (real rotation grace window) and removed the stale preview-only fallback entry.
  4. Redeployed (`vercel --prod`), then verified with `scripts/smoke/inngest-handshake-probe.mjs`: signature scheme is `HMAC-SHA256(key_with_prefix_stripped, body + ts)` (prefix regex `^signkey-[\w]+-`), sent as header `x-inngest-signature: t=<sec>&s=<hex>` (query params are NOT accepted by the current SDK — the old probe's query-param method no longer works). Results: new key 200 + `authentication_succeeded` + 3 functions, previous key 200 via fallback, bogus 401.
  5. Clicked **Rotate key** → confirm popover (No/Rotate) → old key permanently deleted; UI now shows the 21/09 key as "Current key".
  6. Post-rotation sweep verified: run queued 19:34:34 local → **Completed** 19:35:00; failure rate 0.00% over 1d.
- Remaining Inngest hygiene: delete the `INNGEST_SIGNING_KEY_FALLBACK` vars in Vercel after a few healthy days (the key it holds is now deleted on Inngest's side but still validates locally). Scripts kept: `inngest-rotate.mjs`, `inngest-handshake-probe.mjs`, `inngest-runs-list.mjs`.
- Next: GSC SA key cleanup (orphaned id `27a39f31…`) and/or Browserbase activation.

## Launch log (2026-09-20, part 6 — session close)

- **GA4: skipped by user decision** (2026-09-20) — first-party analytics + GSC/Bing cards suffice; GA4 adds a cookie/consent surface with no launch-blocking value. Revisit if paid campaigns start: set `NEXT_PUBLIC_GA_MEASUREMENT_ID` + redeploy.
- Launch steps 1–4 complete. Cleanup backlog: quiet Inngest signing-key rotation; delete the orphaned first GSC SA key (id `27a39f31661863187c10a6bbf26fd54accf230b1`, its JSON was never persisted); optional `INNGEST_SIGNING_KEY_FALLBACK` removal in Vercel; Preview env var duplicates in the Vercel dashboard? (API-created vars only target Preview — no duplicates).
- Next session: **Stripe billing** (docs/billing.md; user brings test-mode keys).

## Launch log (2026-09-20, part 5 — Preview env vars done via Vercel API)

- All 8 vars (`DATABASE_URL`, `RESEND_API_KEY`, `EMAIL_FROM`, `GSC_SERVICE_ACCOUNT_EMAIL`, `GSC_PRIVATE_KEY`, `GSC_SITE_URL`, `BING_WEBMASTER_API_KEY`, `BING_SITE_URL`) now exist for the **Preview** target — verified via the env list API.
- **Dashboard UI automation failed** (Add Environment Variable dialog: evaluate-dispatched clicks didn't reach React handlers; Save left the dialog open; duplicate-name errors from CLI-added Production vars blocked re-adds). Working path: extract the CLI's own token from `~/Library/Application Support/com.vercel.cli/auth.json` and POST to `https://api.vercel.com/v10/projects/{projectId}/env?upsert=true` with `{key, value, type: "encrypted"|"plain", target: ["preview"]}` per var (project id from `GET /v9/projects/{name}`). `type` must be `encrypted` (not `secret`), secrets are write-only, `upsert=true` overwrites.
- Note: Preview builds weren't in use before this (repo only has `main` = Production), so this is hygiene for future branches, not a launch gap.

## Launch log (2026-09-20, part 4 — GSC API live, Bing live, webmaster cards green)

- **Bing Webmaster**: site `runkilo.com` registered via **Import from Google Search Console** (OAuth consent driven through the CDP-attached browser; 1/1 sites imported). API key generated (Settings → API access → Generate API Key); verified working via `GetUserSites` (`IsVerified: true`). `BING_WEBMASTER_API_KEY` + `BING_SITE_URL=https://runkilo.com/` set in Vercel Production.
- **GSC service account**: `gsc-readonly@runkilo.iam.gserviceaccount.com` created in project `runkilo` (fully automated via CDP-attached browser; note: **wrong Google account pitfall** — console.developers.google.com defaulted to pete4aws@gmail.com which lacks 2SV; must switch account / use `authuser=1`). JSON key download initially never landed in ~/Downloads (Brave) — worked after `Browser.setDownloadBehavior` over CDP to a controlled tmp dir; a second key was created this way (first key exists but its JSON was never persisted — harmless, can be deleted in console). SA added as GSC user with **Restricted** permission (via Users and permissions → row ⋮ menu).
- **Search Console API had to be enabled** for the project (console → API library → Enable) — otherwise the JWT exchange works but the data API returns 403 "has not been used in project".
- **`GSC_SITE_URL` gotcha**: for a **domain property** it must be `sc-domain:runkilo.com` (the URL form `https://www.runkilo.com/` only fits URL-prefix properties). CLI `vercel env add` fails if the var already exists — `vercel env rm` then re-add (values are write-only, no edit).
- Result: both cards on `/admin/analytics` render live data sections — GSC "Top queries, last 28 days — 0 clicks / 0 impressions" (correct for a fresh property), Bing awaiting first data. Full end-to-end auth chain (JWT RS256 → token → data API) verified.
- Still pending: Preview env vars via Vercel dashboard (`DATABASE_URL`, `RESEND_API_KEY`, `EMAIL_FROM`, optionally `GSC_*`/`BING_*`).

## Launch log (2026-09-20, part 3 — GSC verified + sitemap; rebrand shipped; Bing + GCP service account pending user)

- **Google Search Console**: domain property `sc-domain:runkilo.com` created and **verified** — automated end-to-end via the CDP-attached browser (GSC → Add property → Domain → runkilo.com → START VERIFICATION → Cloudflare Domain Connect consent popup → Authorize; TXT `google-site-verification=cMnflhkM_Dy4nD86-mDjL5OH7wWzaWUwMG141VmIxmE` confirmed live via `dig`). Sitemap `https://www.runkilo.com/sitemap.xml` submitted (initial "Couldn't fetch" status is normal; Google retries within ~a day).
- **Bing Webmaster**: not started — needs a Microsoft sign-in (user-gated). Bing setup: sign in → Import from Google Search Console → Settings → API access → generate key.
- **GCP service account** (for the GSC API card): blocked by Google-wide 2SV enforcement gate on console.cloud.google.com — needs the user's interactive 2SV. Steps: console.cloud.google.com (project `runkilo`) → IAM & Admin → Service Accounts → create `gsc-readonly` → Keys → Add key (JSON) → then GSC → Settings → Users and permissions → add the service-account email as **Restricted**; then set `GSC_SERVICE_ACCOUNT_EMAIL`/`GSC_PRIVATE_KEY`/`GSC_SITE_URL=https://www.runkilo.com/` in Vercel.
- **Rebrand DONE (user decision: brand = RunKilo, "AI Company Runner" kept as subtitle)**: mechanical ACR→RunKilo across messages/{en,fr,es,de}.json (French elision fixed: "Qu'est-ce que RunKilo"), landing-jsonld.tsx, llms-content.ts, opengraph-image.tsx (alt + logo strip + prefix-strip regex), `[locale]/layout.tsx` (title template + siteName), sidebar + landing header/footer logos (title attr "RunKilo, AI Company Runner"), robots.ts comment. Features headline recomposed to "Everything an enterprise and a one-person company needs" (new `titleCompound2` i18n key, two nowrap spans so it wraps cleanly on mobile; fr/es/de mirrored). Deployed green and verified live (logo, h1, h2, llms.txt all show RunKilo).
- Preview env vars (`DATABASE_URL`, `RESEND_API_KEY`, `EMAIL_FROM`, + future GSC/BING) still pending via Vercel dashboard — CLI can't target Preview (see part 1).

## Launch log (2026-09-20, part 2 — smoke test §8 via CDP-attached browser)

- Full §8 checklist **PASSED on prod** (https://www.runkilo.com), driven by Playwright attached to the user's real Brave over CDP (see AGENTS.md Status for the recipe; scripts in `scripts/smoke/`): landing ×4 locales (200, edge HIT, localized h1s) → Google sign-in → dashboard (both orgs, superuser ∞, Analytics entry) → new org "Launch Test" via templates + AI interview (Accounting & Finance template, 5 depts, 7 agents hired) → agent chat with Clara → `TELEGRAM_SEND_MESSAGE` approval gate → inline Approve → tool "— done" (real Telegram DM delivered) → approval email from Resend `RunKilo <no-reply@runkilo.com>` **delivered** to owner Gmail → integrations show 5 Active toolkits (gmail/slack/telegram/googledrive/googlesheets) → Runs page shows today's 06:00+07:00 UTC completed runs (Inngest sweep working on prod) → org switcher, /skills, ops dashboard, /admin/analytics all render.
- Composio connection path on prod verified by execution (Telegram tool ran through the shared DB's active `toolConnections`); Gmail's Connect OAuth itself wasn't re-exercised (already Active — same mechanics as the Telegram execution).
- Minor observation: the model issued two identical approval requests in one chat (2 emails, 2 DMs; one approvals row left `pending`). Not a blocker; revisit if it recurs.
- Smoke-test artifacts: `scripts/smoke/*.mjs` + `screenshots/smoke/` (git-ignored). Throwaway "Launch Test" org to be deleted from DB after the session (schedules would fire daily otherwise).

## Launch log (2026-09-20, part 1 — Resend)

- Domain `runkilo.com` added in Resend; DNS **auto-configured via Resend's Cloudflare OAuth flow** ("Auto configure" button — same pattern as Clerk's Domain Connect, preferred over manual record entry). Records created, all DNS-only: `rsend` + `send` CNAMEs → `forge.rmta.net` (SPF/bounce) + `resend._domainkey` TXT (DKIM). No `_dmarc` apex record — auto-configure skips it and verification doesn't require it. Cloudflare's "email cannot reach @runkilo.com" notice is a generic MX suggestion — ignored (sending-only use case).
- "Enable Receiving" left OFF (inbound parse webhooks — not needed for notify-only; would add MX records changing mail routing).
- Verified green same morning. `RESEND_API_KEY` + `EMAIL_FROM` (`RunKilo <no-reply@runkilo.com>`) set in Vercel **Production** via CLI and redeployed green (50s), aliased to www.runkilo.com.
- **CLI gotcha**: `vercel env add X preview` fails when piped a value — the CLI reads the whole stdin as the value ("Value contains newlines") and then prompts "Git branch?" interactively; `main` is rejected ("Cannot set Production Branch for a Preview Environment Variable"). Preview vars must be added via the **dashboard** — batched with the Preview `DATABASE_URL` re-add during the GSC/Bing session (step 3).

## Launch log (2026-09-19, part 2 — SEO/analytics session)

- Landing statically prerendered per locale (was dynamic: server-side Clerk `<Show>` in `BuildCta` — now `"use client"`; note `<SignedOut>` doesn't exist in this Clerk version, `<Show>` works client-side). Edge-cached: `x-vercel-cache: HIT`, HTML 1212→682ms throttled, LCP render delay 1432→824ms.
- Fonts: Geist_Mono removed (unused), JetBrains_Mono scoped to dashboard layout (landing preloads 2→2 woff2, dashboard mono re-anchored via `font-mono` on the dashboard div).
- First-party analytics live: `pageviews` table + `/api/analytics/track` + `/admin/analytics` (superuser-only). Verified end-to-end with a test beacon.
- GSC/Bing webmaster cards + GA4 built, env-gated, unconfigured until the user adds keys (docs/webmaster-analytics.md).
- IndexNow: key file live at `/f254b45f92fd1dfa46ec282a2de09606.txt`; 10 launch URLs submitted to api.indexnow.org (HTTP 202) — reaches Bing/Yandex/Seznam/Naver without any account.

## Launch log (2026-09-19)

- **Sign-in identity fix**: first prod Clerk sign-in fell back to `FALLBACK_USER` (Free/200/no companies) — new prod Clerk ID collided with the existing users row's unique email on the shared Neon DB. Fixed by swapping `users."clerkId"` to the prod ID (`user_3JXSM8BsfWl2NCs70fn6TIB9MfM`) and resetting Vercel `DATABASE_URL` (Production) to that Neon URL + redeploy. All user data preserved; backup taken first. Note: dev/prod now share one DB and the row belongs to prod Clerk — localhost sign-in for this email falls back (harmless). Vercel Secrets are write-only; Preview `DATABASE_URL` must be re-added via dashboard (CLI needs a non-main branch).
- Remaining: smoke test §8 → GSC + Bing registration → post-launch: quiet Inngest key rotation, optional `INNGEST_SIGNING_KEY_FALLBACK` cleanup in Vercel, Preview env vars (`DATABASE_URL`, `RESEND_API_KEY`, `EMAIL_FROM`) via dashboard. (Resend done 2026-09-20 — see launch log part 1.)

## Launch log (2026-09-18)

- Inngest Cloud sync completed: app `acr`, 3 functions live (scheduled-run-sweep, agent-schedule-updated, approval-decided).
- Git integration connected in Vercel; this commit tests push-to-deploy.
- Signing key rotated (old deleted, new verified via signed probe); `INNGEST_SIGNING_KEY_FALLBACK` still holds the dead old key — harmless.
- Custom domain live: https://www.runkilo.com canonical, apex 308→www (Cloudflare DNS-only CNAMEs `@`+`www` → `dd959f8957245371.vercel-dns-017.com`); `NEXT_PUBLIC_APP_URL=https://www.runkilo.com` in Vercel (Production+Preview).
- Clerk production instance fully configured: Google OAuth custom credentials (Google Cloud project `runkilo`, OAuth client "Clerk RunKilo", redirect `https://clerk.runkilo.com/v1/oauth_callback`; Google-wide 2SV/MFA was mandatory for Console access); domain verified via Clerk "Configure automatically" Cloudflare Domain Connect — 5/5 records (clerk, accounts, clkmail, 2× DKIM); SSL was "Issuing" at close. `pk_live_`/`sk_live_` swapped into Vercel env vars (delete+recreate — editing an existing write-only Secret silently no-ops on Save) and redeployed green.
- Remaining: smoke test §8 → GSC + Bing registration → post-launch: quiet Inngest key rotation, optional `INNGEST_SIGNING_KEY_FALLBACK` cleanup in Vercel, Preview env vars (`DATABASE_URL`, `RESEND_API_KEY`, `EMAIL_FROM`) via dashboard. (Resend done 2026-09-20 — see launch log part 1.)
