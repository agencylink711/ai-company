# RunKilo Design System — design.md

**Last verified:** 2026-09-23 (against live code in `src/app/`, `src/components/`)
**Companion files:** `opendesign-prompt.md` (OpenDesign handoff prompt),
`../org-design.md` (AI org chart), `../masterplan/masterplan.md` (master plan source).

This is the single source of truth for how RunKilo looks and feels: palette,
typography, components, motion, and the print system. It reflects what is
actually shipped in code, plus the print/document standard from the OpenDesign
handoff. Keep it in sync when the code changes.

---

## 1. Brand overview

| Item | Value |
|---|---|
| Brand name | **RunKilo** |
| Subtitle | "AI Company Runner" (kept as tagline/subtitle) |
| Logo | **RK monogram + twin green brackets** (approved 2026-09-23, see §1.1) |
| Domain | runkilo.com (canonical `www`, apex 308→www) |
| Design language | **"Editorial light"** — warm paper, ink text, hairline rules, one green accent |
| Mood | Premium editorial print: calm, typographic, whitespace-driven; enterprise-credible, not startup-neon |
| Locales | en / fr / es / de (all landing copy in i18n namespace `landing`) |
| Product font stack | Landing + marketing = Fraunces (display) + Geist Sans (body). Dashboard app UI = JetBrains Mono (body) + Fraunces (h1) |

### Core principles

### 1.1 Logo (decided 2026-09-23)

**Approved mark:** RK monogram (serif, ink `#14161A`) flanked by **two
mirror-symmetric green `#17604A` bracket elements**, one left of the R, one
right of the K, same size and height (centered on x-height), each opening
toward its letter. They read as org-chart edges reaching in from both sides:
the company's monogram composed of its AI agents. Wordmark: Fraunces
"RunKilo". Slogan lockup: "AI Company Runner". Proof line: "Hire a tailored
team of AI employees & experts."

**History (do not re-litigate):** three directions explored by ChatGPT
(A: RK monogram, B: composed team squares, C: lone K). C was rejected (a lone
K is generic); the founder chose the A+B hybrid. Geometry was then corrected:
the single bottom connector was rejected as optically unbalanced (leaning
toward the K); the twin mirrored brackets won. OpenDesign's competing outputs
(`company/design/opendesign/`) were **rejected and are not used**.

**Canonical assets:** `company/design/runkilo-media-kit/` (produced by
ChatGPT/Codex). The **icon SVG is valid and canonical**:
`logo/svg/runkilo-icon-white-green.svg` (RK + green brackets, added
2026-09-23 afternoon). The older lockup/wordmark SVGs remain stale
(single-color) — **PNGs stay canonical for lockups**; rebuild vectors from
`source/build.py` + `source/fonts/` when needed. A redundant
`company/design/runkilo-media-kit.zip` sits at the design folder root (its
contents are already unzipped into `runkilo-media-kit/`).

**In-app integration (done 2026-09-23):**

| Asset | Source |
|---|---|
| `src/app/favicon.ico` | kit `favicon/favicon.ico` (light RK, 16/32) |
| `src/app/icon.png` | kit `favicon/app-icon.png` (full-bleed ink RK, 1024) |
| `src/app/apple-icon.png` | kit `favicon/apple-touch-icon.png` (180) |
| `public/brand/runkilo-icon-mark.png` | kit `logo/png/runkilo-icon-white-green-1024w.png` (white RK + green brackets, transparent, 1024) |
| Landing header + footer mark | `public/brand/runkilo-icon-mark.png` (`.lp-logo-mark img`) |
| Dashboard sidebar mark | same file (ink square via `bg-[#14161A]`) |
| OG image (`[locale]/opengraph-image.tsx`) | dynamic; RK block + green brackets drawn in satori divs, domain from `SITE_URL` |

**Open follow-ups:** apply the new logo to the remaining live social accounts
(Instagram @runkiloai started 2026-09-23 with bio + brand mark; LinkedIn, X,
GitHub, Product Hunt pending); regenerate the landing hero preview mock to
reflect the new mark. (Resolved: high-res white-RK + green-brackets icon now
exists as `runkilo-icon-white-green-1024w.png` and is the header/sidebar mark
source. Masterplan investor PDFs EN + DE built by ChatGPT from the kit's brand
system, 2026-09-23.)

1. **One accent.** A single green (`#17604A`) carries all emphasis. No second
   accent color, no gradients, no decorative color.
2. **Paper, not white.** Backgrounds are warm off-white (`#FAF9F6`), never pure
   white (`#FFFFFF` is reserved for raised surfaces/cards only).
3. **Hairlines over shadows.** Structure comes from 1px hairline rules
   (`#E8E4DD`); shadows exist but are whisper-quiet.
4. **Type does the work.** Display serif (Fraunces) for headlines, tight
   letter-spacing, `text-wrap: balance`. Body sans stays quiet and muted.
5. **Accent budget.** Green appears only on: primary CTAs, "Most popular"
   badge, icons in feature/step contexts, status dots, links on hover. If
   everything is green, nothing is.
6. **One deliberate dark block per page.** The final landing CTA is the only
   large ink-colored block; it inverts the palette (paper on ink) for a strong
   close.
7. **No emojis, no em-dashes** in product/landing copy. En-dashes and hyphens
   are fine.
8. **Scoping.** All landing styling lives under the `.landing` class in
   `landing.css` so the shadcn dashboard theme is never touched.

---

## 2. Color palette

### Core brand palette

| Token | Hex | Use |
|---|---|---|
| Ink | `#14161A` | Primary text, dark CTA block, logo mark background |
| Ink soft | `#33363C` (`--lp-ink-soft`) | Secondary text, nav links, quiet body copy |
| Muted | `#5B5F66` (`--lp-muted`) | Tertiary text, captions, ~55–60% ink on paper |
| Paper | `#FAF9F6` | Page background (landing + dashboard `--background`) |
| Surface | `#FFFFFF` | Raised cards, header/footer surfaces |
| Hairline | `#E8E4DD` | All borders, dividers, rules (`--border`, `--input`) |
| Accent green | `#17604A` | The single accent: CTAs, badges, icons, focus ring |
| Accent strong | `#0F4A37` | Accent hover state, beta-pill text |
| Accent tint | `#EAF2EE` | Accent washes, avatar backgrounds, beta pill |
| Secondary / muted fill | `#F1EFE9` | shadcn `--secondary` / `--muted` / `--accent` fills |

### Status colors (semantic, used for run/agent states)

| Token | Hex | Meaning |
|---|---|---|
| OK / active | `#2E7D46` | Healthy, active |
| Running | `#B3730E` | In progress (amber) |
| Waiting | `#B04814` | Awaiting approval / at risk (burnt orange) |
| Destructive | shadcn oklch default (`oklch(0.577 0.245 27.325)`) | Errors, destructive actions |

Status dots are 7–8px circles paired with same-color 12px labels.

### Final CTA dark block

Ink background `#14161A`, paper text `#FAF9F6`, sub-copy `#B9BCC2`, primary
button inverts to paper-on-ink.

### Print palette (masterplan / investor PDFs)

Same core palette, plus: muted text at 55–60% ink opacity, zebra table rows
`#F5F3EE`, green table header rows with white text. See §8.

---

## 3. Typography

| Role | Family | Notes |
|---|---|---|
| Display / headings | **Fraunces** (Google Fonts, variable, weight 600, fallback Georgia serif) | `--font-fraunces`. H1/H2 on landing; every `h1` app-wide via globals.css; stat numbers; price figures; concierge card titles |
| Body / UI (marketing) | **Geist Sans** (via `next/font`, `--font-geist-sans`) | Landing body + dashboard `--font-sans` |
| Data / code (dashboard) | **JetBrains Mono** (`--font-mono`) | Scoped to `(dashboard)/layout.tsx`; root `<html>` carries a `font-mono` class, `.landing` re-anchors to Geist |
| Print data | Geist Mono (fallback JetBrains Mono) | 8–8.5pt for tables in PDFs |

### Scale (landing)

| Element | Size |
|---|---|
| Hero h1 | `clamp(40px, 5.6vw, 68px)`, line-height 1.06, letter-spacing −0.02em |
| Section h2 | `clamp(30px, 3.6vw, 44px)`, line-height 1.12 |
| Card h3 | 16.5–22px, weight 600 |
| Body / sub | 15–18px, line-height ~1.5, muted color, `max-width: 52–65ch` |
| Eyebrow / footer col heads | 13px, uppercase, letter-spacing 0.06em, muted |
| Price figure | 42px Fraunces, line-height 1 |
| Stat numbers | `clamp(32px, 3.4vw, 44px)` Fraunces |
| Buttons | 16px (default) / 15px (small), weight 600 |

Headings use `letter-spacing: -0.02em` and `text-wrap: balance` everywhere.

---

## 4. Layout, spacing, breakpoints

| Item | Value |
|---|---|
| Content wrapper | `max-width: 1140px`, side padding 24px (`.lp-wrap`) |
| Narrow copy blocks | 640px (section heads), 760px (FAQ), 820px (hero copy), 980px (product preview) |
| Section rhythm | `padding: clamp(72px, 10vw, 128px) 0` between sections |
| Section head margin | 56px below head |
| Sticky header | 76px tall, paper bg, hairline bottom border |
| Scroll offset | `scroll-margin-top: 96px` on anchor targets |
| Breakpoints | 1240px (pricing 4→2col), 980px (feature grid), 900px (header collapse, footer), 860px (template grid), 820px (steps/footer), 760px (preview sidebar), 700px (stats, pricing stack), 560px, 480px |

**Landing layout patterns:**
- Hero: centered copy, max 820px; badge pill above; CTAs centered below.
- Stats band: 3-col grid, hairlines top/bottom, cells separated by vertical hairlines.
- How-it-works: 3 columns with vertical hairline dividers, icons in accent green.
- Features: asymmetric 12-col grid, 2 large (`span 6`) + 4 compact (`span 3`).
- Templates: 2-col list rows (avatar info + count pill + underline "Use" link).
- Pricing: 4-col grid; popular card gets 2px accent border + pop shadow.
- FAQ: single column, hairline-separated accordion rows, max 760px.
- Footer: `2fr 1fr 1fr 1fr` grid, uppercase column heads, hairline legal strip.

---

## 5. Radius, borders, elevation

| Token | Value |
|---|---|
| Cards | 16px radius |
| Controls (buttons, inputs, stat tiles) | 10px radius |
| Chips / small nav items | 8px radius |
| Pills / badges / avatars | 999px / 50% |
| shadcn `--radius` | `0.625rem` (10px) with derived sm/md/lg/xl steps |
| Borders | 1px `#E8E4DD`; secondary buttons use 1.5px ink border |
| Card shadow | `0 1px 2px rgba(20,22,26,.04), 0 8px 24px rgba(20,22,26,.05)` |
| Pop shadow (hover, preview shell, popular card) | `0 2px 4px rgba(20,22,26,.06), 0 16px 48px rgba(20,22,26,.1)` |

Hover behavior on cards: shadow lifts card→pop; `:active` scales to 0.995.
Buttons `:active`: `translateY(1px) scale(0.99)`.

---

## 6. Buttons

**Landing (`.lp-btn` system in `landing.css`):**

| Variant | Style |
|---|---|
| Primary | Accent green bg, white text; hover → `#0F4A37` |
| Secondary | Transparent, 1.5px ink border, ink text; hover fills ink with paper text |
| Quiet | White surface, hairline border; hover → ink border |
| Sizes | default min-height 48px / padding 0 28px; small 40px / 0 18px |

**Dashboard (shadcn `Button`, `src/components/ui/button.tsx`):**
rounded-none, compact heights (default h-8, xs 6, sm 7, lg 9, icon variants).
Variants: default (primary green), outline, secondary, ghost, destructive,
link. This compact "square-cornered" control style is intentional and pairs
with the JetBrains Mono dashboard body — do not "fix" it to match the landing.

---

## 7. Components inventory

### Landing (all scoped under `.landing`, files in `src/components/landing/`)

| Component | File | Contents |
|---|---|---|
| Site header | `site-header.tsx` | Sticky 76px, logo mark (ink rounded square) + wordmark + uppercase tagline, nav, CTAs, mobile menu |
| Hero | `hero.tsx`, `hero-preview.tsx` | Badge pill (green dot), h1, sub, dual CTA, staggered reveal; preview = mock dashboard shell (sidebar nav with active ink pill, accent count badge, stat cards, agent rows with initials avatars + status dots) |
| Sections | `sections.tsx`, `showcase.tsx` | Stats band, how-it-works, features grid, templates, pricing (4-col + concierge strip), beta pill |
| FAQ | `faq.tsx` | Hairline accordion (shadcn accordion restyled) |
| Final CTA + footer | `cta-footer.tsx` | Dark ink block, then footer grid |
| Build CTA | `build-cta.tsx` | Client-side Clerk `<Show>` gated CTA (never use `<SignedOut>` — not in this Clerk version) |
| JSON-LD | `landing-jsonld.tsx` | WebSite + WebApplication + FAQPage, EUR offers |

### Dashboard (shadcn/ui theme, `src/components/ui/*`)

- **Library:** shadcn/ui (button, card, dialog, sheet, tabs, accordion, badge,
  select, command, sonner toaster, etc.), Tailwind v4 tokens in `globals.css`,
  icons via **Lucide**.
- **Theme mapping (globals.css `:root`):** background `#FAF9F6`, foreground
  `#14161A`, card `#FFFFFF`, primary `#17604A`, primary-foreground `#FAF9F6`,
  secondary/muted/accent fills `#F1EFE9`, muted-foreground `#5D6159`,
  border/input `#E8E4DD`, ring + sidebar-primary `#17604A`. A `.dark` block
  exists (oklch neutrals) but the product ships light-only.
- **Layout:** persistent `Sidebar` (org switcher, nav), top header row with
  language switcher + Clerk `UserButton`; body `font-mono` (JetBrains Mono).
- **Avatars:**
  - Dashboard agents: **DiceBear `personas` style** (human look, not robots) —
    `https://api.dicebear.com/9.x/personas/svg?seed={agentId}`, 12px rounded
    full, muted bg + hairline border (`src/components/agents/agent-avatar.tsx`).
  - Landing preview + workspace switcher: **initials avatars** (accent-tint bg
    with accent text, or ink bg with white text).
- **Toasts:** sonner (`Toaster` in dashboard layout).

---

## 8. Motion & interaction

| Token / rule | Value |
|---|---|
| Easing | `cubic-bezier(0.16, 1, 0.3, 1)` (`--lp-ease`) — decelerate-out, used for all transitions |
| Durations | transitions 0.2–0.3s; active press 0.15s |
| Load reveal | Hero only: `.lp-reveal` opacity+rise stagger (delays 0.08/0.16/0.24/0.4s). LCP-critical h1 uses `.lp-rise-soft` (transform-only, paints immediately) |
| Reduced motion | `prefers-reduced-motion: reduce` kills all landing animation/transitions |
| Page-level scroll | No scroll-triggered animation system; hover/press micro-interactions only |

---

## 9. Copy & content rules

- 4 locales (en/fr/es/de); all landing copy in `messages/*.json` namespace
  `landing`. Locale files are the copy source of truth.
- **No em-dashes anywhere in landing copy.** No emojis anywhere in UI copy.
- Beta messaging: "public beta" hero badge (product maturity), pricing shows
  real plan prices (no "free during beta" lines).
- Credit grants are explicit on the pricing cards (e.g. Pro 25 agent + 2,500
  usage credits).
- Support contact: hello@runkilo.com.
- Sub-copy line lengths: `max-width 52ch` (hero sub) / `65ch` (FAQ answers).

---

## 10. Print & document system (masterplan PDFs)

Reference output: `company/masterplan/masterplan.pdf` +
`masterplan-opendesign.pdf`. Full handoff spec: `opendesign-prompt.md`.

- **Format:** A4 portrait, margins ≥ 18mm, print-ready PDF/X-4, embedded fonts, ≤ 5 MB.
- **Palette/typography:** identical brand palette; Fraunces display (cover ~34–40pt,
  section headings ~15–16pt with hairline rule underneath), body 9.5–10.5pt/1.5,
  Geist Mono 8–8.5pt for tables.
- **Tables:** green header row (white text), hairline row rules, zebra `#F5F3EE`,
  right-aligned numeric columns; rows never split across pages.
- **Cover:** small caps "RUNKILO · CONFIDENTIAL" eyebrow in green, Fraunces title,
  one-line proof strip, meta block bottom (version · date · runkilo.com).
- **Footer (from p.2):** hairline + "RunKilo Master Plan · Confidential" left,
  page number right.
- **Graphic language:** hairline connectors for org charts, green reserved for
  the board layer; pull-quote styling for positioning blockquotes; phase
  roadmap as horizontal 0→10→100→1,000→10,000 timeline strip.
- Keep-with-next: headings keep 2 lines of following content; no widows/orphans.

---

## 11. SEO / visual assets

- **Favicon:** `src/app/icon.svg`.
- **OG images:** per-locale dynamic `opengraph-image.tsx` (ImageResponse) +
  Twitter `summary_large_image`; `og:site_name` = RunKilo.
- **Metadata:** title template `%s | RunKilo`; brand "RunKilo" with "AI Company
  Runner" subtitle everywhere (JSON-LD, llms.txt, landing copy).
- **Theme foundation:** light-only editorial palette; do not introduce a
  user-facing dark mode without revisiting this file first.

---

## 12. Where things live (file map)

| Path | Role |
|---|---|
| `src/app/[locale]/landing.css` | Full landing design system (scoped under `.landing`) |
| `src/app/globals.css` | shadcn/tailwind theme tokens (brand-aligned light theme) |
| `src/app/[locale]/layout.tsx` | Fonts (Fraunces + Geist), Clerk, next-intl, analytics |
| `src/app/[locale]/(dashboard)/layout.tsx` | JetBrains Mono, dashboard shell, sidebar |
| `src/components/landing/*` | Landing components (9 files) |
| `src/components/dashboard/*` | Sidebar, switchers, sync, approvals |
| `src/components/agents/*` | Agent cards, avatar, chat drawer, edit sheet |
| `src/components/ui/*` | shadcn/ui primitives |
| `company/design/opendesign-prompt.md` | OpenDesign handoff prompt (print redesign) |
| `docs/` | Product/engineering docs (billing, deployment, webmaster) |

## 13. Change rules

- Changing palette/typography: update `landing.css` tokens, `globals.css`
  tokens, and this file in the same change.
- Landing stays visually isolated: new landing styles go in `landing.css`
  under `.landing`, never in globals or dashboard components.
- New dashboard UI must use existing shadcn primitives + theme tokens; no
  hardcoded hex outside `globals.css`/`landing.css`.
- Copy edits go through the 4 locale files together (en/fr/es/de), never en-only.