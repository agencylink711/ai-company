# Handoff Prompt: RunKilo Master Plan Investor PDFs (EN + DE)

Paste the brief below into a Codex task with access to this repository. This is
a production brief for two designed PDFs. The first delivery is **one English
sample page only**; wait for visual approval before building the full PDFs.

---

## Objective

Create a premium, visual-first, print-ready A4 investor/board edition of the
RunKilo Master Plan, titled **Zero to Hero: 0 → 10,000 Paying Clients**, in
English and German. Build both from one editable content structure and a
reproducible script. The PDFs must be faithful to the current source while
turning its prose into clear diagrams, tables, timelines and concise text.

**Every page needs a purposeful visual.** Aim for roughly 40–50% of each page
to be diagrams, charts, tables, cards or structured graphics. Do not create a
wall-of-text page or use decoration to meet this target. Prefer a readable
extra page to cramped type or omitted content.

## Source priority and factual discipline

1. Content source of truth: `company/masterplan/masterplan.md`, version 1.1,
   revised 2026-09-23. Read the complete file before designing the page plan.
2. Visual source of truth: `company/design/design.md`, especially the approved
   logo and print/document system. Use the existing
   `company/design/runkilo-media-kit/` assets and fonts, not the rejected
   `company/design/opendesign/` logo directions.
3. Keep every material fact, number, assumption, table row, phase gate and
   qualification. Compress wording and reorganize pages without changing
   meaning. Label targets, estimates, reported competitor claims and product
   status accurately. Do not present a plan or projection as achieved revenue.
4. The source describes a 13-agent workforce but marks the AI CEO, Compliance
   Officer and Customer Success Lead as new week-one hires. Show those status
   labels where the workforce is depicted. The Assistant to the Board sits
   above the CEO and is separate from the 13-agent count. Do not silently
   resolve these source-status tensions by calling every agent live.
5. Do not add facts from outside sources. If a source claim conflicts with
   another source passage, preserve the qualified reading and record the
   discrepancy in a short source-fidelity note. Do not invent citations.
6. English must remain faithful to the source. German must be a complete,
   natural business translation in formal **Sie**. Both editions must carry
   the same facts and visual structure. Adjust line breaks and pagination for
   German expansion without shrinking text below the minimum sizes.
7. No emoji or em dash in either PDF. Recast source sentences that contain an
   em dash with a colon, semicolon or separate sentence while preserving
   meaning. An en dash in a number range is fine.

## Brand and print system

- A4 portrait; margins at least 18 mm. Warm paper `#FAF9F6` is the page
  background. Ink `#14161A`, hairline `#E8E4DD`, green accent `#17604A`,
  strong green `#0F4A37`, pale green `#EAF2EE`, zebra rows `#F5F3EE`.
- Fraunces for display and headings (400–600), Geist for body, Geist Mono for
  tables and figures. Use the local fonts in
  `company/design/runkilo-media-kit/source/fonts/` and embed them in the PDF.
- Cover title 34–40 pt; section heads 15–16 pt with a hairline below; subheads
  about 11 pt; body 9.5–10.5 pt with generous leading; table text 8–8.5 pt.
  If a complex chart needs smaller labels, simplify or give it more space.
- Use the founder-selected logo style on paper pages: dark ink Fraunces RK
  with two symmetric green brackets. The exact supplied assets are
  `company/design/runkilo-media-kit/logo/png/runkilo-icon-green-512w.png`
  and
  `company/design/runkilo-media-kit/logo/png/runkilo-logo-horizontal-green-1024w.png`.
  They have transparent backgrounds and must sit on warm paper, not ink.
  Preserve their letterforms, proportions and bracket geometry. For the ink
  back cover, use the inverse
  `company/design/runkilo-media-kit/logo/svg/runkilo-icon-white-green.svg`.
  Keep green restrained and structural.
- No gradients, drop shadows, 3D, emoji or second decorative accent. For risk
  severity, use text labels plus ink/green symbols or patterns, not amber dots.
- Green table headers with paper text; pale zebra rows; hairline rules; numeric
  columns right-aligned. Never split a table row across pages.
- Cover: small green `RUNKILO · CONFIDENTIAL` eyebrow, title, subtitle,
  concise proof strip, version/date and domain. Use the exact version line
  `Version 1.1 · September 2026 · Confidential`. From page 2 onward, add a
  hairline footer with `RunKilo Master Plan · Confidential` and page number.
- Keep headings with at least two lines of following content. Avoid widows,
  orphans, clipping, overflow and illegible footnotes.
- Aim for PDF/X-4 only if the toolchain can create and validate that standard.
  Otherwise deliver a print-ready PDF with embedded fonts and state the
  preflight limitation plainly. Target at most 5 MB per PDF.

## Page architecture

Target 14–18 pages including covers. This is a content map, not a command to
cram material: add pages where needed to keep every source table row and
numeric claim readable. Every page must have a clear visual hierarchy.

1. **Cover:** editorial whitespace; title and `0 → 10,000 Paying Clients`;
   proof strip accurately distinguishing the live product and billing from
   the planned 13-agent operating model.
2. **Executive summary and the number:** large `~€950k MRR / ~€11.4M ARR`
   at 10,000 paying clients, clearly labeled as a projection based on
   `~€95/month` blended paid ARPU. Show the 0 → 10 → 100 → 1,000 → 10,000
   path as a staircase.
3. **What RunKilo is:** the five-question interview → generated AI org chart
   → scheduled agents with tools and human approval gates. Preserve the live
   product proof points and relevant counts from the source.
4. **Governance and organisation:** a legible org chart: Peter/Board →
   Assistant to the Board → AI CEO → five main functional columns
   (Executive, Product/Engineering, Growth, Sales, Support/Operations), with
   Finance and Legal/Compliance shown as real functions. Include all 13
   agents exactly once, with week-one hire status where applicable. Green is
   reserved for the board layer. This is the first sample page.
5. **Workforce and decision rights:** full 13-agent roster with department,
   cadence and ownership; separate planned hires; board, assistant, CEO and
   agent approval rights; reporting cadence. The `≈€79–249/month` operating
   cost is a source claim, not an independently verified expense.
6. **Market:** 400M+ SMB source claim and `~$10B (2025) → $50B+ (2030)`
   segment claim shown as labeled source estimates. Include the German-first
   and international logic without implying external validation.
7. **Competitors:** preserve every competitor row, price/qualification and
   opening from the source matrix. Add a compact positioning graphic.
8. **Positioning and ICP:** a strong typographic statement around the
   10-minute complete-AI-company proposition; three primary niche cards,
   the international parallel path and the explicit not-for-now customers.
9. **Business model:** four pricing cards (Starter, Pro, Scale, Concierge)
   with exact limits and prices; unit-economics assumptions, including ARPU,
   conversion, churn, LTV, CAC and gross margin.
10. **Operating rhythm and GTM:** daily/weekly/monthly RunKilo-on-RunKilo
    workflow, approval gates, local German motion and international content
    motion. Preserve the source's outbound restriction before the gate.
11. **Phase 0 and the credibility gate:** social/contact readiness,
    dogfooding on both `/runkilo` and Kugelpuls, backend hardening, sales
    preparation and every exit criterion. Show the gate as a real visual
    checkpoint **before** Phase 1. No outbound before it passes.
12. **Phases 1 and 2:** 10 and 100 paying clients, motions, dates, offers,
    channel activity and every numeric exit criterion.
13. **Phases 3 and 4:** 1,000 and 10,000 paying clients, markets, product
    prerequisites, human-team growth, strategic options and exit criteria.
14. **Milestones:** M0–M4 table with target dates, clients, MRR and team;
    simple client/MRR trajectory with estimates visibly marked.
15. **Financial model:** today's approximate cost ranges and all three
    December 2027 scenarios in a compact chart/table.
16. **Risks:** every source risk, severity and mitigation in a readable table.
17. **Investor narrative and near-term action:** the Day-1 checklist,
    current versus pending items, dogfooding proof, conditional raise stance
    and contact block (`Peter · hello@runkilo.com · runkilo.com`).
18. **Back cover:** approved inverse mark centered on ink with
    `runkilo.com` below, nothing else.

## Build and verification

- Reuse the media kit's font and vector patterns where useful. Create an
  editable `company/masterplan/source/build-masterplan.py` (or equivalent)
  and one structured EN/DE content file or dictionary. Both PDFs must be
  generated from that single layout system.
- Final outputs:
  `company/masterplan/masterplan-en.pdf` and
  `company/masterplan/masterplan-de.pdf`.
- Render every PDF page to PNG for visual QA. Check text extraction as well
  as pixels: no missing strings, clipped labels, font substitutions, broken
  glyphs or placeholder output. Check embedded fonts, A4 size, page order,
  source-number coverage and file size. Compare EN and DE content coverage.
- Provide a brief source-fidelity note listing layout compressions,
  translation choices and any source ambiguities; do not claim semantic
  changes were made to the master plan.

## Delivery gates

1. **Now:** create only the English A4 sample of the governance/org-chart
   page as a PNG in `company/masterplan/source/`, plus its editable source.
   Inspect the render at full page and at normal reading size. Show it and
   explain the visual choices in a few lines. **Stop for approval.**
2. **After sample approval:** build the complete English PDF, render and QA
   every page, deliver it with a page contact sheet. **Stop for approval.**
3. **After English approval:** build and QA the German edition, then deliver
   both final PDFs, their editable source and the source-fidelity note.
