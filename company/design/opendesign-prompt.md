# Handoff Prompt — OpenDesign: Masterplan Redesign

Copy everything below this line into OpenDesign, together with
`masterplan.pdf` (current reference output — structure only, NOT the visual
standard) and `masterplan.md` (the content source of truth).

---

## Brief

Redesign **RunKilo — Master Plan "Zero to Hero: 0 → 10,000 Paying Clients"**
as a premium investor/board document. The current PDF is a plain template
render; treat it as a content checklist only. The Markdown file
(`masterplan.md`) is the source of truth for **content — keep every word,
number and table intact, do not rewrite or shorten copy**.

Deliverable: **print-ready A4 PDF** (portrait), ~10–14 pages, plus the
editable source file (Figma or HTML/CSS).

## Brand system (RunKilo — "editorial light", must be followed exactly)

- **Ink (text):** `#14161A`
- **Paper (background):** `#FAF9F6` — warm off-white, never pure white
- **Hairline (rules/borders):** `#E8E4DD`
- **Accent (single green, headlines/rules/highlights):** `#17604A`
- Muted text: ~55–60% ink on paper
- **No second accent color, no gradients, no drop shadows, no emojis.**

## Typography

- **Display (headings, cover):** **Fraunces** (Google Fonts; variable, use
  weight 400–600, optical size high). Cover title and section headings.
- **Body:** **Geist** (Vercel; free) or Geist Sans fallback Helvetica Now.
  Body 9.5–10.5pt / 1.5.
- **Data (tables, org chart, code):** **Geist Mono** (fallback JetBrains Mono),
  8–8.5pt for tables.
- Hierarchy: Cover title ~34–40pt · section headings ~15–16pt with a hairline
  rule underneath · subheads ~11pt semibold · body 10pt.

## Page architecture

1. **Cover:** paper background, generous whitespace, small caps "RUNKILO ·
   CONFIDENTIAL" eyebrow in green, Fraunces title "Master Plan / Zero to
   Hero", subtitle "0 → 10,000 Paying Clients", one-line proof strip ("Live
   product · Live billing · A 13-agent AI company operating the business"),
   meta block bottom (Version 1.0 · 22 September 2026 · runkilo.com).
2. **Section 2 (Governance & Organisation): the investor money-shot.** Replace
   the ASCII org chart with a **designed org-chart graphic** (Board → AI CEO →
   department columns, hairline connectors, green for the board layer, agents
   as cards with name + cadence). Also render the decision-rights list as a
   clean three-tier table (Board / Assistant / AI CEO).
3. **All tables redesigned** as brand tables: green header row (white text),
   hairline row rules, zebra `#F5F3EE`, right-align numeric columns
   (€, %, counts).
4. **Phase roadmap (section 7):** consider a horizontal phase timeline strip
   (0 → 10 → 100 → 1,000 → 10,000) above the phase details.
5. **Footer:** hairline + "RunKilo Master Plan · Confidential" left, page
   number right, from page 2 onward.
6. Use pull-quote styling for the two positioning blockquotes.

## Hard rules

- A4 portrait, margins ≥ 18mm, no widows/orphans, tables never split rows
  across pages, headings keep 2 lines of following content (keep-with-next).
- Monospace blocks in the source (only the old ASCII chart) may be dropped
  once replaced by the designed graphic — everything else verbatim.
- English only, en-dashes/hyphens fine, no em-dashes.
- Export: PDF/X-4 or standard PDF, embedded fonts, ≤ 5 MB.
