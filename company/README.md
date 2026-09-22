# RunKilo Company OS

This folder is the day-to-day operating system for RunKilo the company.
The product lives in the repo; this is where the business is run.

**Rule: every file here is either a living log, a working list, or a playbook.
Nothing here is documentation of code — that belongs in `docs/` and `plan.md`.**

## Structure

| Path | What it is | Updated |
|---|---|---|
| `masterplan.md` / `.pdf` | Zero→Hero master plan: 0 → 10,000 paying clients. Our guideline from day 1; PDF for investors/board | Quarterly |
| `ops/daily-log.md` | Daily log: what was done, what moved, decisions | Daily |
| `ops/weekly-review.md` | Weekly review: numbers, lessons, next-week targets | Every Monday |
| `sales/pipeline.md` | Lead & deal tracker (CRM-lite) | Daily |
| `sales/outreach-playbook.md` | Outreach scripts & sequences (DE + EN) | As learned |
| `marketing/content-calendar.md` | Content plan (SEO, LinkedIn, YouTube, PH) | Weekly |
| `finance/unit-economics.md` | Pricing, unit economics, cost model | Monthly |
| `product/feedback-log.md` | Customer feedback → product decisions | Ongoing |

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
