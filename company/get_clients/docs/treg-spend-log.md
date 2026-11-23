# treg spend log — runkilo_outreach

Measured test started 2026-11-23. Rule: stop after data + spend for the first two client pitches are known.

| Date | Tool | Purpose | Charge |
|---|---|---|---|
| 2026-11-23 | `treg.google.serp.maps` (routed → dataforseo) | Dachdecker Frankfurt, 10 places | $0.0020 |
| 2026-11-23 | `treg.google.serp.maps` (routed) | response shape inspection | $0.0020 |
| 2026-11-23 | `treg.google.serp.maps` (routed) | live scout after field mapping fix | $0.0020 |
| 2026-11-23 | `treg.people.email.find` (routed) | company-name identity test — miss, all providers free | $0.0000 |
| 2026-11-23 | `treg.google.serp.maps` (routed) | re-scrape with full Google Business field mapping | $0.0020 |
| 2026-11-23 | `treg.web.extract` + `treg.people.email.verify` | published-email enrichment on 3 business sites | $0.0186 |

Balance at close of test: **$0.9694** of $1.00 granted (total spent $0.0306).

Email enrichment now works: official Impressum/Kontakt pages are fetched with `treg.web.extract`, emails are accepted only when the mailbox domain matches the business domain, then verified with `treg.people.email.verify`. Two of three test leads became `validated` with real published addresses.

Findings from the test:
- Google Maps sourcing works and returns real names, addresses, ratings, review counts, phone numbers, websites and opening hours. Routed call respects `X-Treg-Route-Max-Cost`.
- `treg.people.email.find` requires a person identity (`domain` + `full_name`, or LinkedIn URL). Company names alone return a free miss. Email discovery must come from the business's own website (Impressum/Kontakt) via `treg.web.extract`, not from a people finder.
- No emails were invented. Leads without a verified published email are stored as `incomplete` and never enter a send batch.
