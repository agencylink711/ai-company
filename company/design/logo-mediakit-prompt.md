# Handoff Prompt — RunKilo Logo & Media Kit Package

A ready-to-run brief for any design agent, tool, or human designer.
**Copy everything below the line** into the agent/tool, no other context
needed. The `design.md` in this folder is the full design-system reference
if the executing agent has repo access; this prompt is self-contained.

---

## Brief

Design the **RunKilo logo system** and produce the **complete media kit
package**. RunKilo (slogan: **"AI Company Runner"**, runkilo.com) lets users
hire a tailored team of AI employees, an org chart of agents that runs their
company operations. Target audience: solo founders, agencies, and small
companies. Positioning: enterprise-credible, calm, editorial, premium.

Your job:
1. Explore **at least 3 distinct logo directions** (see §Logo brief) and
   refine the strongest into a complete, scalable logo system.
2. Produce every media kit asset from the checklist in §Deliverables,
   using the winning logo.

Deliver everything as organized files (structure in §Delivery), plus a short
rationale (max 1 page) for the winning direction and what you rejected.

## Brand system (must be followed exactly)

- **Ink (primary):** `#14161A` — the logo's default color
- **Green (single accent):** `#17604A`, hover/strong `#0F4A37`, tint `#EAF2EE`
- **Paper (background):** `#FAF9F6` (warm off-white, never pure white for
  backgrounds; `#FFFFFF` only for raised surfaces)
- **Hairline:** `#E8E4DD`, **Muted:** `#5B5F66`
- **Display font:** Fraunces (Google Fonts, weight 400–600). **Body font:**
  Geist. **Data font:** Geist Mono / JetBrains Mono.
- **Hard bans:** no second accent color, no gradients, no drop shadows in the
  logo itself, no 3D effects, no emojis, no em-dashes in any copy you write.
- **Tone:** premium print/editorial, typographic, whitespace-driven, warm
  off-white, hairline rules. Think broadsheet masthead meets SaaS, not neon
  startup.

## Logo brief

Explore **at least 3 directions**, e.g.:

1. **Monogram** — refined "RK" lettermark (may live in the current ink
   rounded-square, or stand alone)
2. **Abstract mark** — a symbol tied to the name: motion/running, "kilo"
   (weight, mass, 1,000), or a composed team/org-chart of small units
3. **Wordmark-first** — "RunKilo" set in Fraunces (or a custom cut), the mark
   derived from a letterform detail

For the winning direction, deliver the full variant system:

| Variant | Requirements |
|---|---|
| Primary horizontal lockup | Icon/monogram left, wordmark right, optional slogan lockup underneath |
| Stacked lockup | Icon above wordmark, centered |
| Icon-only mark | Reads clearly at 16px and at 1024px; square canvas |
| Wordmark-only | For places the icon must not appear |
| Slogan lockup | Wordmark + "AI Company Runner" as styled tagline (small caps or light sans) |
| Mono | All-ink `#14161A` on paper, and all-white `#FAF9F6` on ink |
| Green-accent edition | Ink mark + green `#17604A` used sparingly (one element max: a dot, a stroke, a letterform detail) |
| Favicon-safe glyph | Simplified icon that stays legible at 16px, tested against `#FAF9F6`, `#FFFFFF`, and `#14161A` backgrounds |
| App icon | Squircle-safe, icon centered in a full-bleed ink field |

Logo rules:
- Wordmark typeset **exactly "RunKilo"** (capital R, capital K, no space).
- Slogan typeset exactly "AI Company Runner".
- Green accent use is optional per variant, max one accent element; when in
  doubt, ink-only wins.
- The mark must work without the wordmark (favicon, avatar, app icon) and the
  wordmark must work without the mark.

## Deliverables checklist (produce ALL)

**Favicon & icon set**
| Asset | Spec |
|---|---|
| favicon.ico | multi-size 16/32/48 embedded |
| favicon-16.png, favicon-32.png | 16×16, 32×32, transparent |
| apple-touch-icon.png | 180×180, full-bleed ink or paper background, no transparency |
| icon-192.png, icon-512.png (+ maskable) | PWA icons, safe-zone padded maskable variant |
| safari-pinned-tab.svg | optional monochrome silhouette |
| app-icon.png | 1024×1024, squircle-safe |

**Social media**
| Asset | Spec |
|---|---|
| LinkedIn company logo | 400×400 square, light and dark versions |
| LinkedIn page banner | 1128×191 |
| LinkedIn personal banner | 1584×396 (founder-led version: logo + slogan + one-liner) |
| X (Twitter) avatar | 800×800 (renders circular, keep mark in center 70%) |
| X header | 1500×500 |
| Facebook page logo | 720×720; page cover 820×312 |
| Instagram profile | 320×320 (square crop of icon mark) |
| YouTube channel art | 2560×1440, all key content inside the 1546×423 safe area |
| Product Hunt logo | 240×240; gallery image 1270×760 (dark ink block, paper text, product one-liner) |
| GitHub avatar | 500×500; social preview 1280×640 |
| Open Graph image | 1200×630, brand + slogan + one-line proof ("Live product. Live billing. A 13-agent AI company operating the business."), light paper bg, ink text, green accents only |

**Press & usage**
| Asset | Spec |
|---|---|
| Logo pack | All variants in SVG + PNG (PNG at 512, 1024, 2048 widths), light/dark/mono |
| Email signature | 600px-wide HTML-ready block: logo, name placeholder, runkilo.com; hairline rule, no heavy images |
| Press blurbs | One-line, short (25 words), long (80 words) in en/fr/es/de, no em-dashes |
| Fact sheet | One A4 page: what RunKilo does, pricing tiers (Starter €0 / Pro €79 / Scale €249 / Concierge custom), founded 2026, HQ Germany, contact hello@runkilo.com |
| Brand usage rules | 1 page: clearspace (≥ 25% of mark height on all sides), minimum sizes (icon 16px, wordmark 120px wide), approved backgrounds (`#FAF9F6`, `#FFFFFF`, `#14161A`), do/don't list (don't: recolor, rotate, outline, add shadows, place on busy photos, stretch) |
| Brand one-pager | A4 landscape cover presenting logo, palette swatches with hex values, type specimens (Fraunces / Geist / Mono) |

## Delivery

Structure the output exactly like this, zipped or as a file tree:

```
runkilo-media-kit/
  logo/
    svg/            runkilo-logo-horizontal-ink.svg, -white.svg, -mono.svg,
                    -stacked-*.svg, runkilo-icon-*.svg, runkilo-wordmark-*.svg
    png/            same names, 512/1024/2048 widths
  favicon/          favicon.ico + all png/svg icons named as listed above
  social/           per-platform subfolders: linkedin/ x/ facebook/
                    instagram/ youtube/ producthunt/ github/ og/
  press/            press-blurbs.md, fact-sheet.pdf (or md), brand-usage-rules.pdf
  brand/            brand-one-pager.pdf, palette.png, type-specimen.png
  README.md         what each file is, where it goes
```

Also deliver a `source` folder with the editable original (Figma file, HTML/CSS,
or layered SVG source).

## Hard rules

- Editorial-light only: paper backgrounds, ink text, one green accent. No
  gradients, no neon, no glassmorphism, no stock imagery in logo assets.
- Every raster asset must be derived from the vector source (no upscaling).
- Text in assets: correct spelling everywhere, slogan exact, no em-dashes.
- Social banners must be typographic-first (paper bg, hairline rules, ink/green
  text); the mark small and confident, never stretched full-bleed.
- All four locales exist for copy (en/fr/es/de) but logo wordmark stays
  English "RunKilo".

## Self-check before delivery

- [ ] Icon is legible at 16px (test favicon-16 at actual size)
- [ ] All three logo background variants exist (light, dark, mono)
- [ ] Green appears in the logo only as one accent element or not at all
- [ ] Every asset in the checklist exists at the exact stated dimensions
- [ ] No gradients, shadows, emojis, or second accent anywhere
- [ ] File tree matches the Delivery structure, README included
- [ ] Rationale page included (winning direction + rejected options)