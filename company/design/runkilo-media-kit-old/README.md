# RunKilo media kit

Selected direction: Fraunces RK flanked by mirrored org-chart brackets, Option 2 of `source/rk-connector-options.png`. The primary mark is ink on paper with two balanced green brackets. See `source/rationale.md` for the decision.

- `logo/svg/`: outlined horizontal, stacked, icon, wordmark, and slogan lockups. The green edition is the primary full-color version. Ink and white versions have monochrome brackets. Mono-light and mono-dark are strict one-color artwork on approved grounds.
- `logo/png/`: matching exports at 512, 1024 and 2048 pixel widths.
- `favicon/`: multi-size ICO, 16/32 px PNGs and dark inverses, Apple touch icon, PWA and maskable icons, Safari silhouette, and 1024 px app icon.
- `social/`: platform-sized PNGs and matching SVG sources, including LinkedIn, X, Facebook, Instagram, YouTube, Product Hunt, GitHub, and Open Graph.
- `press/`: four-locale blurbs, A4 fact sheet, usage rules, and HTML email signature. Attach `logo/png/runkilo-logo-horizontal-ink-512w.png` with Content-ID `runkilo-logo` for the signature image.
- `brand/`: A4 landscape brand one-pager, palette and type specimens.
- `source/`: editable Python builder, fonts, concept comparison, and rationale.

Run `python3 source/build.py` with Pillow, CairoSVG, FontTools, Brotli, and ReportLab to regenerate the kit. On macOS with Homebrew Cairo, set `DYLD_LIBRARY_PATH=/opt/homebrew/lib` if needed. Every logo and social SVG has outlined text, so exported assets render without installed fonts. The live website generates Open Graph images per locale; coordinate any replacement with that implementation.
