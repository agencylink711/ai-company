# Webmaster & analytics integrations

Three layers of traffic/search data for runkilo.com (and any future deployment of
this app):

1. **First-party analytics (built-in, always on)** — every public page POSTs a
   pageview beacon to `/api/analytics/track` (bots filtered, same-origin
   referrer dropped). Data lands in the `pageviews` table and is shown at
   **`/admin/analytics`** (superuser-only; sidebar entry "Analytics").
   Shows pageviews, unique visitors, daily trend, top pages, referrers,
   locales, devices.

2. **Google Analytics 4 (optional)** — set `NEXT_PUBLIC_GA_MEASUREMENT_ID`
   (`G-XXXXXXXXXX`) in Vercel and redeploy; gtag.js then loads on all locale
   pages. Use analytics.google.com for the full GA feature set; the built-in
   dashboard stays independent of it.

3. **Google Search Console + Bing Webmaster (optional, superuser dashboard cards)**
   — top search queries (clicks/impressions) rendered directly in
   `/admin/analytics`.

## Google Search Console setup (service account)

1. https://search.google.com/search-console → **Add property** → Domain
   `runkilo.com`.
2. Verify via **DNS TXT record** (GSC shows a `google-site-verification=...`
   value). Add it in Cloudflare: DNS → TXT record, name `@`, DNS-only.
3. Google Cloud Console (project `runkilo`) → **IAM & Admin → Service
   Accounts → Create service account** (name: `gsc-readonly`) → **Keys →
   Add key (JSON)** → download the JSON.
4. GSC → Settings → **Users and permissions** → **Add user** → email =
   service-account email, permission **Restricted** (read is enough).
5. In Vercel set (Production + Preview), then redeploy:
   - `GSC_SERVICE_ACCOUNT_EMAIL` = service-account email
   - `GSC_PRIVATE_KEY` = the JSON key's `private_key` value (keep the
     `\n` escapes; do not unescape)
   - `GSC_SITE_URL` = `https://www.runkilo.com/` (must match the property,
     URL-encoded automatically)

## Bing Webmaster setup

1. https://www.bing.com/webmasters → sign in → **Import from Google Search
   Console** (fastest) or add site manually; verify via the CNAME/XML-file
   method it offers.
2. Bing Webmaster → **Settings → API access** → generate an **API key**.
3. In Vercel set (Production + Preview), then redeploy:
   - `BING_WEBMASTER_API_KEY` = the API key
   - `BING_SITE_URL` = `https://www.runkilo.com/`

## IndexNow (Bing/Yandex/Seznam/Naver — no account)

- Key file is served at `https://www.runkilo.com/f254b45f92fd1dfa46ec282a2de09606.txt`
  (route: `src/app/f254b45f92fd1dfa46ec282a2de09606.txt/route.ts`).
- Submit URLs: `POST https://api.indexnow.org/indexnow` with JSON
  `{ "host": "www.runkilo.com", "key": "f254b45f92fd1dfa46ec282a2de09606",
  "keyLocation": "https://www.runkilo.com/f254b45f92fd1dfa46ec282a2de09606.txt",
  "urlList": [...] }` (done for the launch set on 2026-09-19).

## Google Search Console registration (manual, once)

Needs a human Google login: GSC property + DNS TXT verification as above,
then submit `https://www.runkilo.com/sitemap.xml` under **Sitemaps**. Bing
Webmaster likewise (or Import from GSC). These cannot be done from the CLI.
