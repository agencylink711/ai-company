# ACR Deployment Runbook (Railway + Neon + Resend + Cloudflare)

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

Set these on the **acr-web** service in Railway (Variables tab). Values marked ⚠ must be the *production* variants, not the local dev ones.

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
| `INNGEST_EVENT_KEY` | ✅ (runs) | From the Inngest dev server UI |
| `INNGEST_SIGNING_KEY` | ✅ (runs) | From the Inngest dev server UI |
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
