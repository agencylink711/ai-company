# RunKilo Company OS

This folder is the day-to-day operating system for RunKilo the company.
The product lives in the repo; this is where the business is run.

**Rule: every file here is either a living log, a working list, or a playbook.
Nothing here is documentation of code — that belongs in `docs/` and `plan.md`.**

## Structure

| Path | What it is | Updated |
|---|---|---|
| `masterplan/` | **All plans live here.** See below | Quarterly |
| `ops/daily-log.md` | Daily log: what was done, what moved, decisions | Daily |
| `ops/weekly-review.md` | Weekly review: numbers, lessons, next-week targets | Every Monday |
| `sales/pipeline.md` | Offers & working context — the lead DB itself is `sales/leads.csv` | Daily |
| `sales/leads.csv` | **Single source of truth: every company we touch** (schema in lead-generation-plan.md) | Daily |
| `sales/leads-draft.md` | Sourced lead candidates (pre-outreach) | Ongoing |
| `sales/outreach-playbook.md` | Outreach scripts & sequences (DE + EN) | As learned |
| `marketing/content-calendar.md` | **Phase 0 content plan + ready-to-post drafts** (weeks 1–3 written out, DE + EN). Activity clock starts when the LinkedIn page goes public | Weekly |
| `marketing/social-setup-kit.md` | **Account creation kit** — paste-ready copy for LinkedIn company + founder, X, GitHub org, PH, YouTube, plus order of operations and the open `[FILL]`/`[TODO]` items | Until Phase 0 gate passes |
| `finance/unit-economics.md` | Pricing, unit economics, cost model | Monthly |
| `product/feedback-log.md` | Customer feedback → product decisions | Ongoing |
| `org-design.md` | AI org chart + hire specs (Board → AI CEO → 13 agents) | When hiring |
| `design/design.md` | **Design system source of truth** — palette, typography, components, motion, print system | When design changes |
| `design/logo-mediakit-prompt.md` | Ready-to-run agent prompt: logo system + full media kit (favicons, social, press) | As needed |
| `design/opendesign-prompt.md` | Handoff prompt for OpenDesign (brand system) | As needed |

### `masterplan/` — the plans folder

| File | What it is |
|---|---|
| `masterplan.md` | Zero→Hero master plan source of truth (0 → 10,000 paying clients). **v1.1: credibility gate before outreach** (socials + Kugelpuls/RunKilo backend hardening first) |
| `masterplan-en.pdf` / `masterplan-de.pdf` | **Investor PDFs, visual-first (EN + DE)** — built by ChatGPT from v1.1, 2026-09-23 |
| `masterplan.pdf` | Vector A4 investor PDF (generated from masterplan.md) |
| `masterplan-opendesign.pdf` | OpenDesign redesign (visual board version) |
| `../design/masterplan-pdf-prompt.md` | Ready-to-run ChatGPT prompt: visual-first investor PDFs EN + DE |
| `niches-and-sectors.md` | Full niche/sector list, status board, sourcing plan |
| `lead-generation-plan.md` | The lead-gen system: channels (Maps/LinkedIn/Facebook/communities), CSV schema, weekly rhythm, quotas, legal gates. **On hold until the credibility gate passes** |

## Who runs what (the /runkilo AI company)

**Governance:** Board = Peter (Chair) + Assistant to the Board (opencode, above
the AI CEO). AI CEO coordinates departments and reports weekly to the board.
Hire specs: `org-design.md`. Full org chart: masterplan §2.

| Agent | Cadence | Owns |
|---|---|---|
| AI CEO *(hire week 1)* | weekly + daily check | Coordination, weekly board report, escalations |
| Chief of Staff | daily | Morning briefing (reports into AI CEO): yesterday's moves, today's 3 priorities, blockers |
| Compliance Officer *(hire week 1)* | weekly | GDPR/AGB/UWG review of claims, pages, sales templates |
| Sales Development Rep | daily | Lead list drafts + personalized outreach drafts (all sends need approval) |
| Deal Desk Assistant | weekly | Pricing objections, discount policy, proposal drafts |
| Customer Success Lead *(hire week 1)* | weekly | Onboarding playbooks, client health, retention |
| Growth Marketer | weekly | Content batch: 2 SEO articles, 5 LinkedIn posts, 1 case study |
| Support Lead | daily | Inbox triage, reply drafts, escalations |
| Docs & Release Notes | weekly | Changelog, template docs, case studies publish-ready |
| Product Manager Copilot | weekly | Roadmap review from feedback-log, spec drafts |
| Runway Analyst | monthly | Finance report: MRR, costs, runway, unit economics |
| Full-Stack Developer / QA | as needed | Product work via the repo itself |

## Operating cadence

- **Daily (morning, ~15 min):** read Chief of Staff briefing → check approvals inbox → touch pipeline → log in `daily-log.md`.
- **Weekly (Monday):** weekly review → numbers into `weekly-review.md` → set targets → queue the agents' weekly jobs.
- **Monthly:** Runway Analyst finance report → pricing/policy adjustments → update masterplan progress column.
