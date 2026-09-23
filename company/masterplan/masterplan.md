# RunKilo — Master Plan
## Zero to Hero: 0 → 10,000 Paying Clients

**Version 1.1 · 2026-09-23 · Confidential — founder & board copy**
*(v1.1 change: outreach deferred behind a credibility gate — socials, contact
points and backend hardening come first; see Phase 0.)*

> RunKilo hires people a complete AI company. This document is the operating
> guideline from day 1: where we are, who we fight, how we win, and the exact
> path from zero clients to 10,000 paying clients.

---

## 1. Executive Summary

**RunKilo** is a self-serve platform where a founder hires a *complete AI
company* — not one chatbot. A 5-question interview captures how the customer's
business works, RunKilo designs an org chart (board, managers, specialists),
and AI agents are hired into every role with schedules, tools (Gmail, Slack,
Telegram, Notion…), and human approval gates on every risky action.

The product is **live in production** at runkilo.com: 10 sector-complete org
templates, 88-skill catalog, Composio-powered tool integrations, approval gates
with owner emails, scheduled agent runs (Inngest), 4 languages (EN/FR/ES/DE),
and **working Stripe billing** (Pro €79/mo, Scale €249/mo, Concierge custom —
live account activated 2026-09-22, first real payment pending).

**The ask of this document:** use the product to run the company (we run
RunKilo on a 13-agent RunKilo team), focus sales on local German businesses
first while opening the international market in parallel, and follow the
phased plan below from **0 → 10 → 100 → 1,000 → 10,000 paying clients**.

**The math of 10,000 clients:** at a blended ~€95/month paid ARPU, 10,000
paying clients ≈ **€950k MRR / ~€11.4M ARR**. The phases below make that a
compound-growth problem (×10 roughly every 12–18 months), not a leap.

---

## 2. Governance & Organisation (how RunKilo is run)

RunKilo is run **on RunKilo** with a human board and an AI workforce. This is
both our operating model and our product proof: everything we sell, we use.

### 2.1 Governance layers

```
┌─────────────────────────────────────────────────────────────┐
│ BOARD OF DIRECTORS                                          │
│ • Peter (Founder & Chairman) — owns vision, strategy,       │
│   final decisions, all money movements                      │
│ • Assistant to the Board (opencode) — founder's immediate   │
│   aide, board-level analysis & oversight, sits ABOVE the    │
│   AI CEO; translates board intent into directives and       │
│   verifies execution                                        │
└──────────────────────────┬──────────────────────────────────┘
                           │ directives ↓, reports ↑
┌──────────────────────────┴──────────────────────────────────┐
│ AI CHIEF EXECUTIVE (CEO agent)                              │
│ Owns cross-department coordination, weekly board report,    │
│ escalations. Runs the company inside the product.           │
└──┬───────────┬───────────┬───────────┬───────────┬──────────┘
   │           │           │           │           │
 EXEC      PRODUCT     GROWTH      SALES       SUPPORT&OPS
 Chief of   Product     Growth      Sales Dev   Support Lead
 Staff      Manager     Marketer    Rep         Docs &
 (daily     Copilot     (social,    Rep, Deal   Release
 ops)       Eng: FS-Dev, content,    Desk        Notes
            QA          SEO/AEO)                Customer
                                    Partnerships  Success
                                      (Phase 2)     Lead
   FINANCE
   Runway Analyst
   LEGAL & COMPLIANCE
   Compliance Officer (GDPR/AGB)
```

**Decision rights:**
- **Board (human, Peter):** strategy, pricing, spend, legal commitments, hiring/firing of agents, anything touching customer money or data.
- **Assistant to the Board:** prepares board decisions, audits agent outputs, directs the CEO, escalates only what the board must decide.
- **AI CEO:** department coordination, prioritization, drafting the weekly board report — *no* external commitments without approval.
- **All agents:** work output is drafts and analysis; every external-facing action (email, publish, payment) passes the product's approval gate with Peter as approver.

### 2.2 Current AI workforce (13 agents, live on the /runkilo org)

| # | Agent | Dept | Cadence | Owns |
|---|---|---|---|---|
| 1 | **AI CEO** *(new — hire week 1)* | Executive | weekly report + daily check | Coordination, board report, escalation triage |
| 2 | Chief of Staff | Executive | daily | Daily briefing, priorities, blockers |
| 3 | Compliance Officer *(new — hire week 1)* | Legal | weekly | GDPR/AGB/Impressum watchlist, sales-claim review, DPA answers |
| 4 | Product Manager Copilot | Product | weekly | Roadmap from feedback, specs |
| 5 | Full-Stack Developer | Engineering | as needed | Code work in the repo |
| 6 | QA Engineer | Engineering | as needed | Verification, release checks |
| 7 | Growth Marketer | Growth | weekly | Content batch, SEO/AEO, campaigns |
| 8 | Sales Development Rep | Sales | daily | Lead research + outreach drafts |
| 9 | Deal Desk Assistant | Sales | weekly | Pricing objections, proposals, discounts |
| 10 | Support Lead | Support | daily | Inbox triage, reply drafts |
| 11 | Customer Success Lead *(new — hire week 1)* | Support | weekly | Onboarding playbooks, retention checks, health scores |
| 12 | Docs & Release Notes | Support | weekly | Changelog, case studies, public docs |
| 13 | Runway Analyst | Finance | monthly | MRR/costs/runway/unit economics |

**Planned hires (as phases demand — never hire ahead of need):**

| Agent | When | Why |
|---|---|---|
| Partnerships Manager | Phase 2 (100 clients) | Reseller/agency channel, accountant referrals |
| Social Media Manager (sub-agent of Growth) | Phase 2 | Daily engagement once channels are warm |
| Data Analyst | Phase 3 (1,000 clients) | Funnel/cortex analytics beyond Runway |
| Recruiter (HR) | Phase 3 (first human hires) | Hiring humans to complement agents |

**Why this structure wins (investor view):** the cost of this entire
organization is ≈ €79–249/month of our own product — a full operating company
for less than one day of one human employee. Human headcount is added only
when AI capacity is provably the bottleneck (M2: first part-time human;
Phase 3: 4–6 humans), so the model scales revenue before headcount.

### 2.3 Reporting cadence

- **Daily:** Chief of Staff briefing → Peter (5 min).
- **Weekly (Monday):** AI CEO compiles the board report — pipeline, MRR,
  product progress, risks, decisions needed. Assistant to the Board reviews
  before it reaches the board.
- **Monthly:** Runway Analyst finance report + Compliance Officer review;
  board reviews masterplan progress vs milestones (section 7).

---

## 3. What RunKilo is (product in one page)

- **Interview, not configuration.** The customer answers 5 questions; RunKilo
  generates a complete AI company. Competitors deliver chatbots or single-agent
  workflows that the customer must design. We deliver an org chart with a board
  that manages the others.
- **A company, not a chatbot.** Departments (Executive, Sales, Finance,
  Support, Marketing, Operations…), sub-agents, scheduled daily/weekly work,
  and internal task routing between agents.
- **Trust built in.** Every external action (email send, publish, money-movement)
  hits a human approval gate — in-chat or by email. This is the German
  Mittelstand's #1 requirement and our structural differentiator.
- **Own your tools.** Live OAuth integrations (Gmail, Slack, Telegram, Notion…)
  per user account, plus web research.
- **Templates.** 10 sector-complete companies out of the box: agency,
  e-commerce, consulting, SaaS startup, real estate, finance/compliance,
  lottery-syndicate ops, and more.
- **German-first international.** Product ships in EN/FR/ES/DE; the founder is
  in Germany; invoices/VAT via Stripe; German-language onboarding and support.

---

## 4. Market & competitors

### 3.1 The landscape (AI-employees / agentic-workspace segment)

| Company | What they sell | Price | What made them win | Their weakness (our opening) |
|---|---|---|---|---|
| **Sintra** (PlayOS) | 12–14 "AI helpers" (personas) for SMBs, one credit pool | $48.50–97/mo (aggressive discounts; $39 per single helper) | Claims 50,000+ entrepreneurs; viral TikTok/IG ads, huge discount+affiliate engine, AI-generated content SEO | Helpers are glorified chat personas — no real tools/org chart, no approvals, shallow work; churn risk |
| **Artisan** | Ava, AI BDR + outbound platform (data+enrichment+sequencer+dialer) | Custom, demo-gated (reported ~$1.5–3k/mo tiers) | One killer use case (SDR), relentless outbound & viral billboards, reported $10M+ ARR fast | Single-use-case fatigue; churn when outbound pipeline dries; expensive & sales-led |
| **11x** | "Alice" AI SDR | Custom, enterprise | $50M+ raised, fast ARR | Public 2025 struggles (churn, product-vs-hype gap) — the cautionary tale: distribution outruns product = churn |
| **Relevance AI** | Build-your-own AI workforce platform | Custom, mid-market/enterprise | $24M+ Series B | Platform flexibility ≠ time-to-value; onboarding burden; not SMB-friendly |
| **Lindy** | AI employees/agents, generic + meeting/phone angle | $29.99–199.99/mo | YC-backed, viral templates/playbooks | Breadth over depth; org-chart story absent |
| **Incumbents** (Salesforce Agentforce, Microsoft Copilot, Zapier Agents) | Agents inside existing suites | Enterprise pricing | Distribution | Not built for the solo/small business experience; heavy setup, high floor |

### 3.2 What their success stories teach us

1. **Sintra** proves the *volume* path: simple promise ("hire an AI employee"),
   price under $100, social-first advertising, and an affiliate army → 50,000+
   customers. Lesson: **the "AI employee" metaphor sells itself to SMBs** — but
   it needs real substance underneath to retain.
2. **Artisan/11x** prove a *focused use case + aggressive outbound* reaches
   $10M ARR fast. Lesson: **one wedge use case, run hard**. Their cautionary
   lesson: if marketing outruns product depth, churn destroys the business
   (11x). Our approval-gated, org-chart approach is the depth answer.
3. **Relevance** shows flexibility sells to enterprises but is friction for
   SMBs. Lesson: **time-to-first-value is the SMB killer metric** — ours is
   ~10 minutes (interview → hired team), theirs is days-to-weeks.

### 3.2.1 Where RunKilo wins (positioning)

> **"Hire a complete AI company in 10 minutes — not a chatbot, not a
> configuration project."**

- vs Sintra: *real work* — actual email/tool access, scheduled autonomous runs,
  approval gates, org structure. Not 14 personas chatting.
- vs Artisan/11x: *whole back office* (not just SDR), SMB-priced (€79 not
  €2,000), self-serve (not demo-gated).
- vs Lindy/Zapier: *the customer doesn't build anything* — the interview is the
  product.
- vs incumbents: built for the 400M SMBs who will never implement Agentforce.

### 3.3 Why we win in Germany first (then the world)

- GDPR-native stance, EU data processing, German-language product *already
  shipped*, VAT invoices via Stripe, Impressum/legal done.
- German SMBs pay for quality but distrust hype ("KI-Mitarbeiter, die für dich
  arbeiten" must be provable in a 15-min demo).
- Little German-localized competition in this exact category (Sintra/Artisan
  are EN-first; their DE marketing is thin).

---

## 5. Who we sell to (ICP)

**Primary (local, Germany):** owner-operated service businesses and solo
professionals drowning in admin:
1. **Marketing/service agencies** (1–10 people) — client reports, outreach, PM follow-ups
2. **E-commerce sellers** (Shopify/Amazon) — support drafts, listings, promo ops
3. **Consultants/coaches/agents** (real estate, insurance, tax-adjacent) — follow-up, research, content, admin

**Parallel (international):** English-speaking founders/solopreneurs
(indie hackers, marketing agencies, online businesses) — same 3 niches, EN
content-led self-serve motion.

**Who it's NOT for (say no for now):** enterprises (procurement cycles),
regulated deep-compliance industries until the product has audit features,
anyone needing guaranteed SLAs on day 1.

---

## 6. Business model & unit economics

- **Starter €0** — 1 org, 5 agents, 3 agent + 200 usage credits/mo (viral floor)
- **Pro €79/mo** — unlimited orgs/agents, 25 agent + 2,500 usage credits
- **Scale €249/mo** — 75 + 10,000 credits, priority support
- **Concierge from €990/mo** — done-for-you setup & management (sales-led, high margin)

**Key assumptions (revisit monthly — see finance/unit-economics.md):**

| Metric | Assumption | Basis |
|---|---|---|
| Paid ARPU (blended) | ~€95/mo | Pro-heavy mix + Scale + early Concierge |
| Free→paid conversion | 5–8% of *activated* orgs | SMB SaaS norm; our activation = first agent run |
| Monthly churn (paid) | target <5% | SMB reality 3–7%; approval UX + real outcomes = retention |
| LTV @5% churn | ~€1,900 (20 mo × €95) | Conservative |
| CAC Phase 1–2 | €0–100 (founder-led) | Direct outreach, content |
| CAC Phase 3+ | €150–400 (paid channels) | LinkedIn/Meta/Google, affiliates |
| Gross margin | ~80–85% | Gemini run costs + infra vs €79+ plans; verified against real token costs monthly |

**10,000 paying clients ≈ €950k MRR / ~€11.4M ARR** at these assumptions.

---

## 7. The path: 0 → 10,000 (five phases)

### Phase 0 — Credibility, dogfooding & backend hardening (Weeks 1–5, Sep–Oct 2026)
*Goal: we look serious everywhere, and the product is proven on real
operations — BEFORE a single stranger is contacted.*

**Why the gate:** a lead we contact will Google us within minutes. Empty or
fresh social profiles, no contact routes, no visible activity = "not serious",
and the lead is burned. Outbound only starts when every surface a lead can
check passes the credibility test.

- **Credibility surfaces (all must pass):**
  - LinkedIn company page + founder profile: complete, branded (new RK logo),
    contact + website + Impressum linked, 2–3 weeks of credible posts before
    any outreach.
  - X profile, GitHub org (pinned repos, real READMEs), Product Hunt
    upcoming page — same bar.
  - Every profile carries a working contact route (hello@runkilo.com working
    inbox first — Cloudflare Email Routing).
  - Media kit applied everywhere (logo, colors, copy — `design/runkilo-media-kit/`).
- **Backend hardening through real operations (dogfooding as a testbed):**
  - Run the /runkilo AI company daily (briefing, content batch, compliance
    review). **We are customer #1 and the case study.**
  - Run **Kugelpuls** (lottery-syndicate operations org) as the second live
    testbed: scheduled runs, Telegram approval loops, tool execution under
    real usage — every failure lands in `product/feedback-log.md` and ships
    as a fix.
  - Test intensively: multi-agent runs, approval gates (chat + email),
    scheduled cadences, tool connections, billing edge cases. Stability
    before scale.
- **Sales readiness (no sends yet):** pick the 3 ICP niches; draft demo
  assets (3-min video, 1-pager DE/EN); lead-list *sourcing* allowed, zero
  outreach.

**Exit criteria (all, before Phase 1):** hello@ inbox live; 4+ social profiles
branded, complete and 2+ weeks active; Kugelpuls + /runkilo orgs each running
2+ weeks of scheduled runs with approval loops working end-to-end; top
feedback items shipped; demo assets published.

### Phase 1 — First 10 paying clients (Weeks 6–16, Q4 2026)
*Precondition: every Phase 0 exit criterion met — credibility gate passed.*
*Motion: founder-led direct sales. Goal: 10 paying, 3 publishable success stories.*

- Founder does 10–15 personalized outreaches/day (LinkedIn + email, DE &
  EN), using SDR agent drafts.
- **Design-partner offer:** first 10 clients get Pro at 50% (€39) or free for
  90 days in exchange for weekly feedback + a case-study commitment.
- Every client: guided onboarding call (we run the interview *with* them),
  then measure hours saved in week 1 — this number is the sales message.
- Local presence: 2–3 IHK/networking/event appearances, Berlin/Munich SMB
  meetups; WhatsApp-speed demo culture for DE.
- Collect objections in `product/feedback-log.md`; ship fixes weekly.

**Exit criteria:** 10 paying, 3 case studies (with hours-saved numbers), churn
0 in cohort, CAC ≈ €0, sales scripts proven (reply rate >8%, call rate >20%).

### Phase 2 — First 100 paying clients (Q1–Q2 2027)
*Motion: repeatable funnel + proof.*

- Publish case studies as the spearhead (DE: "Wie [X] 15 Std./Woche gespart hat").
- Content engine via Growth Marketer agent: 2 SEO/AEO articles/wk, LinkedIn
  5×/wk, 1 YouTube demo/wk, build-in-public on X/Reddit/IndieHackers.
- Product Hunt launch + affiliates program (like Sintra's — 20–30% rev-share).
- Referral loop: give 1 month, get 1 month.
- Concierge funnel for DE Mittelstand (from €990/mo) — high-touch pays the
  bills while self-serve scales.
- First micro-paid tests: LinkedIn ads DE (€500–1k/mo) only after organic CAC data exists.

**Exit criteria:** 100 paying (≈€8–10k MRR), CAC <€100, churn <6%, NPS >40,
2+ channels with repeatable payback.

### Phase 3 — First 1,000 paying clients (H2 2027 – mid 2028)
*Motion: paid + product-led growth, international scale-up.*

- Scale paid: LinkedIn/Meta/Google across EN DE ES FR with creative from the
  content engine; monthly CAC/LTV review gates spend.
- PLG loop: free-tier orgs hit credit walls → in-product upgrade prompts →
  Stripe checkout (already live).
- Template marketplace: sector templates as discoverable, shareable assets.
- Integrate real debit for usage credits (billing.md item 4) — must ship
  before Phase 3 scale.
- Partnerships: agencies-as-resellers (they run client companies on RunKilo),
  accountant/tax-advisor referral programs (DE).
- Concierge scales to 20–50 accounts → dedicated revenue line.

**Exit criteria:** 1,000 paying (≈€95k MRR), gross margin >75%, churn <5%,
paid CAC payback <6 mo, 2 international markets active.

### Phase 4 — 10,000 paying clients (2028–2030)
*Motion: category leadership + enterprise wedge.*

- Multi-market: localize fully (already 4 locales), local payment methods,
  regional case studies; expand SKUs (industry templates as paid add-ons).
- Mid-market/enterprise tier: SSO, audit logs, compliance pack, dedicated
  Concierge → this is where Concierge €2,900+ deals live.
- Team of humans behind the AI company (sales, CS, product) — the agents
  become the *operating layer* for that team.
- Strategic options at ~€1M MRR: raise growth capital, or stay
  founder-profitable (Einzelunternehmen freedom) — decide with real numbers.

**Exit criteria for Phase 4 in progress:** 10,000 paying ≈ €950k MRR /
€11.4M ARR, category-defining brand in DACH, international majority revenue.

### Milestone snapshot

| Milestone | Target date | Paying clients | MRR | Team |
|---|---|---|---|---|
| M0 Foundation | Oct 2026 | 0 | €0 | Founder + agents |
| M1 First 10 | Dec 2026 | 10 | ~€500–1k | Founder + agents |
| M2 First 100 | Jun 2027 | 100 | ~€10k | + 1 human (part-time CS/sales) |
| M3 First 1,000 | Mid 2028 | 1,000 | ~€95k | 4–6 humans |
| M4 10,000 | 2029–2030 | 10,000 | ~€950k | 15–25 humans |

---

## 8. Running RunKilo ON RunKilo (operating rhythm)

The founder's leverage is the /runkilo org (13 agents — governance in section
2). Operating rules:

1. **Morning briefing (daily):** Chief of Staff summarizes yesterday's runs,
   open approvals, and proposes today's top 3. Founder adjusts & approves.
2. **Outbound (daily):** SDR drafts personalized outreaches from the lead
   list; founder approves sends (approval-gate = deliverability & safety).
   Until the Phase 0 credibility gate passes, drafts are stockpiled — nothing
   is sent.
3. **Content (weekly):** Growth Marketer produces the weekly batch from
   `marketing/content-calendar.md`; Docs & Release Notes publishes.
4. **Pipeline (weekly):** Deal Desk drafts proposals/discount answers; founder
   closes.
5. **Weekly board report (Monday):** AI CEO compiles pipeline + MRR + product
   + risks; Assistant to the Board reviews, then presents to the board.
6. **Finance (monthly):** Runway Analyst reports MRR, costs, runway from
   Stripe + internal data.
7. **Product (weekly):** PM Copilot triages `product/feedback-log.md` into a
   roadmap; Developer/QA agents execute code work in the repo.
8. **Compliance (weekly):** Compliance Officer reviews outgoing claims, sales
   pages and legal pages; clears or flags before publish.

Every agent output that touches the outside world goes through the approval
gate — that is both our safety net and our compliance story.

---

## 9. Go-to-market playbook summary

**The credibility gate (hard rule, before any outbound):** no cold outreach
until socials are credible, contact routes work, and both dogfooding orgs
(/runkilo, Kugelpuls) have weeks of visible, real operation. A lead checks us
before they reply — every surface must answer "serious company" in under a
minute.

**Local (Germany) — high-touch, founder-led:**
- Channels: LinkedIn/XING personalized outreach, German SMB communities
  (IHK events, Gründer networks), Google Maps/company-register lead sourcing,
  local partnerships (accountants, web agencies who resell), demos in German.
- Message: "Deine nächsten Mitarbeiter starten heute — keine Agentur, keine
  Personalabteilung. In 10 Minuten eingeschaltet, du behältst die Kontrolle."
  Concrete: "Spare 10–20 Stunden Büroarbeit pro Woche."

**International — scalable, content/product-led:**
- Channels: SEO/AEO content engine (we already ship llms.txt for AI crawlers),
  YouTube/short-form demos, build-in-public, Product Hunt, affiliates,
  cold outbound run by our own SDR agent (eat our own dog food publicly).
- The meta-marketing play: **publish everything.** "We run RunKilo with
  RunKilo" is both product proof and content.

---

## 10. Financial model (summary)

**Costs today (monthly, approximate):** Vercel ~€20–150 · Neon ~€0–35 ·
Inngest ~€0–20 · Composio ~€50–100 · Resend ~€0–20 · Gemini API (variable,
~€0.02–0.10 per agent run, heavier with tools) · Domains/misc ~€10.
**Fixed base ≈ €150–350/mo** — the business can run profitably from client
#5 onward.

| Scenario @ Dec 2027 | Paying | MRR | Notes |
|---|---|---|---|
| Conservative | 250 | ~€20k | Founder-led only, slow paid tests |
| Base | 500 | ~€45k | Content + referrals + small paid |
| Ambitious | 1,000 | ~€90k | Paid scales with payback proven |

Full model in `finance/unit-economics.md` (updated monthly by Runway Analyst).

---

## 11. Risks & mitigations

| Risk | Severity | Mitigation |
|---|---|---|
| 11x-style: marketing outruns product → churn | High | Approval-gated depth, weekly feedback shipping, design-partner program before scale |
| Big players (Agentforce etc.) move down-market | Medium | Speed + SMB UX + German local focus; we're the "10-minute" option |
| AI run costs spike with usage | Medium | Real credit debits (item 4 of billing backlog), per-plan caps, model cost tuning |
| Germany-only revenue ceiling | Low | 4-locale product + Phase 3 international motion |
| Founder bandwidth (single-person company) | High | This IS the RunKilo thesis: agents run ops; founder sells and decides |
| Compliance (GDPR, Datenschutzerklärung, AGB) | Medium | EU processing, approval gates, German legal pages — review before paid marketing scale |
| Payment/VAT complexity (Kleinunternehmer → USt) | Medium | Track threshold; revisit Stripe Tax when near limits |

---

## 12. Day-1 checklist (this week)

1. ✅ Billing live, landing flipped to real pricing
2. ✅ Logo + media kit produced (RK monogram + twin green brackets), live on
   product, socials and this plan
3. ⬜ **Hire the 3 new agents on /runkilo (AI CEO, Compliance Officer, Customer Success Lead) — specs in `company/org-design.md`**
4. ⬜ Cloudflare Email Routing for hello@runkilo.com (sales inbox works)
5. ⬜ **Credibility pass on every social surface:** LinkedIn company + founder,
   X, GitHub org, Product Hunt upcoming — branded, complete, contact linked
6. ⬜ **Kugelpuls org as live testbed:** scheduled runs + Telegram approval
   loop running daily; every failure logged and fixed
7. ⬜ /runkilo org daily cadence verified in Runs (Chief of Staff, Growth batch)
8. ⬜ Ship demo assets: 3-min Loom (DE + EN), one-page PDF
9. ⬜ First daily-log entry + weekly-review setup (Monday cadence)
10. ⬜ Design-partner offer page (private) — prepared, not promoted
11. ⬜ Lead-list sourcing only (Google Maps + LinkedIn + XING) — **no outreach
    until the Phase 0 credibility gate passes**

---

## 13. The investor narrative (for the PDF/board version)

- **Market:** 400M+ SMBs drowning in admin work; agentic-AI workspace segment
  growing from ~$10B (2025) toward $50B+ by 2030; SMBs are underserved by
  enterprise tools and overpromised by toy assistants.
- **Product:** live, billing live, differentiated by interview-onboarding,
  org-chart completeness, approval-gated trust, DE-native launch.
- **Proof:** the entire company (including this plan) is run on the product —
  dogfooding is the demo.
- **Ask (when raised):** pre-seed/seed sized to Phase 3 (≈€500k–1.5M) for
  paid acquisition + 2–4 hires — only after M2 evidence (100 clients, repeatable
  CAC). Until then: revenue-funded, profitable from single digits of clients.

---

*Prepared 2026-09-22, revised 2026-09-23 (credibility gate before outreach).
Owner: Peter (@Link711). Review: monthly, full revision quarterly. The living
version of this file is `company/masterplan/masterplan.md`.*
