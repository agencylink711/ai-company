# Lead Generation Plan — the full system

**Version 1.0 · 2026-09-22 · Owner: SDR agent (drafts) + Founder (sends) · Board review: weekly**
Companion to masterplan §7 (the path) — this is the *how* for the top of funnel.

---

## 1. The single source of truth: `company/sales/leads.csv`

Every company we ever touch lives in **one CSV** with a fixed schema. The SDR
agent writes into it, the founder approves from it, the future CRM imports it.

### Schema (never change column order, only append columns at the end)

| Column | Meaning | Filled by |
|---|---|---|
| `id` | stable row number | SDR |
| `company`, `niche`, `sector_template`, `country`, `city`, `website` | who they are | SDR (from public info) |
| `contact_name`, `contact_role`, `email`, `linkedin_url` | who we talk to | SDR — **only real, publicly published data** (Impressum, contact page, public LinkedIn profile). Never guessed. |
| `source`, `source_url` | **where the lead came from** (transparency + reproducibility) | SDR |
| `personalized_hook` | the one specific observation the outreach opens with | SDR after site visit |
| `status` | `candidate → researched → drafted → approved → contacted → replied → call → pilot → paying` (or `lost`, `nurture`) | pipeline owner |
| `owner`, `last_touch`, `next_touch`, `notes` | working state | all |

### Pipeline rules
- A lead without `personalized_hook` **never** reaches `drafted`.
- A lead without `email` **and** `linkedin_url` goes back to `candidate`.
- Every status change same day; `next_touch` empty = pipeline is lying.
- CSV is committed to git after every working session (versioned CRM).

---

## 2. Sourcing channels (where leads actually come from)

### 2.1 Google Maps / Google (DE local) — free, unlimited
**Method:** search strings per niche+city ("Marketingagentur München",
"Beratungsagentur Berlin", "Shopify Agentur Hamburg"); open each business
profile → website → Impressum for legal contact email. 15–20 min sessions.
**Quota:** 10–15 new `candidate` rows per session. **Tool:** browser (CDP
session) or manual; log `source=google-maps`, `source_url`=the listing.

### 2.2 Curated listicles & rankings (DE) — free, fast
feedbax.de, sortlist.de, agenturtipp.de rankings, Shopify-brand listicles
(onecommerce.de "100 Shopify-Shops", tante-e.com "50 shops"). Filter to small/
mid (1–25 people). **Quota:** 20+ candidates per session.
**Never pitch the listicle authors as leads (conflict: they're content peers).**

### 2.3 LinkedIn — the relationship channel (not scraped)
**Rules first:** no scraping bots (ToS); the SDR drafts, a **human sends**.
- **Founder profile is the asset:** headline → "Ich habe einer KI-Firma einen
  Job gegeben…" positioning; feature the product; post 5×/wk (Growth agent
  drafts, founder approves & posts personally — the account, not a company page,
  gets 5–10× reach at our size).
- **Search strings per niche:** ("Agenturinhaber" + München + Marketing),
  ("Inhaber" + Beratung + Berlin), ("Founder" + "e-commerce" + Germany)…
  LinkedIn's own search + 2nd-degree network. 20–30 profile visits/day,
  10–15 connection requests/day with a one-line note, DM sequence only after
  accept (connection note ≠ pitch; the DM carries it).
- **Sales Navigator (€99/mo):** defer until Phase 2 — at 10 clients/week volume
  free search + Maps is enough. Revisit when we need saved-search alerts at scale.
- **Quota:** 10–15 DMs/day max (account safety), always personalized.

### 2.4 Facebook / Instagram — the e-commerce channel + our own ads platform later
- **Find e-com sellers via the Meta Ad Library** (facebook.com/ads/library):
  search brand names from listicles + category keywords ("Shopify", DACH
  brands) → **brands actively spending on ads have budget and growth intent** —
  the highest-quality e-com lead signal there is. Log `source=meta-ad-library`.
- **German e-com Facebook groups** (Shopify Deutschland, Onlinehandel DACH,
  E-Commerce Proofing): founder joins 5–8 groups; Growth agent drafts helpful
  comments/case posts (no pitching in threads — value first, DM on reply).
- **Instagram:** engage with small brand accounts (comment as founder, follow
  their journey); brands posting "wir suchen Unterstützung für unser Social"
  are warm leads.
- **Later (Phase 2):** Facebook/IG become our *paid acquisition* channels with
  lookalikes from the customer list — the Ad Library skill compounds there.

### 2.5 Communities & founder network (warm)
IndieHackers, Reddit r/Entrepreneur + r/Shopify + r/smallbusiness,
X/Build-in-public, IHK events, Gründerstammtische, the founder's own
professional network (highest close rate — work it first).

### 2.6 Outbound quality gates (Vera Compliance, before first batch)
- B2B cold email in DE is legal under §7 UWG **only** with: plausible business
  interest for the recipient, identification (Impressum link), opt-out in every
  mail, no misleading claims ("spare 15 Std./Woche" needs a source or hedge).
- LinkedIn: no automated DMs, no connection-request templates that misrepresent.
- Every template passes Vera before first use; log verdicts in feedback-log.

---

## 3. Weekly operating rhythm (the machine)

| Day | Who | Block |
|---|---|---|
| Mon | AI CEO + Founder | Board report; set weekly outreach target |
| Tue–Fri | SDR agent | Research 10 leads → site visits → hooks → drafts → update CSV |
| Tue–Fri | Founder (30–60 min/day) | Approve drafts → send (email/LinkedIn) → log touches |
| Wed | Nora (CS) / Vera (Compliance) | Template & claim review |
| Fri | SDR + Founder | Week recap: reply rate, meetings booked, CSV hygiene |

**Targets (Phase 0→1 ramp):**
- Week 1–2: 10–15 approved touches/day → 50–75/wk
- Week 3+: scale to 25–50/day only if reply rate >8%
- Leading metric: **personalized hooks written**; lagging: replies, calls.
- Per-niche mix: agencies 40% · e-com 30% · consultants 30% (tune monthly)

---

## 4. Tooling & costs

| Tool | Cost | Use |
|---|---|---|
| Google Maps/Search | €0 | DE local sourcing |
| Meta Ad Library | €0 | e-com sourcing signal |
| LinkedIn (free) | €0 | network + search + DMs |
| Sales Navigator | €99/mo | **deferred** to Phase 2 |
| Email sending | Gmail, personal | warm domain + real reputation; product's Resend is for transactional/approval mail only |
| Future: lead DB → CRM | later | CSV imports into anything (Instantly, Attio, HubSpot free) once >200 rows |

**Explicitly not used (legal/safety):** LinkedIn scrapers, purchased email
lists, mass-mail blast tools in month 1.

---

## 5. What "good" looks like (Phase 1 exit inputs)

- ≥300 leads in CSV across 3 niches, all with source + hook
- 150+ approved touches sent, reply rate ≥8%, ≥15 discovery calls booked
- ≥3 design partners converting to paying
- LinkedIn: 500+ relevant followers, 2 posts/wk getting inbound DMs
- Meta: 20+ e-com candidates flagged from Ad Library with active spend

---

## 6. Open decisions (board)

1. Sales Navigator now vs Phase 2 → **recommend defer**.
2. Which LinkedIn account posts: founder personal (recommended) vs company page.
3. First sends channel order: **LinkedIn-first** (safer, higher reply for
   agencies/consultants) with email only where Impressum exists? Or
   email-first for e-com? → **recommend: LinkedIn for agencies/consultants,
   email for e-com** (sellers live in their inbox).
