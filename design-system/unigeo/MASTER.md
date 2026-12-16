# Design System Master File

> **LOGIC:** When building a specific page, first check `design-system/pages/[page-name].md`.
> If that file exists, its rules **override** this Master file.
> If not, strictly follow the rules below.

---

**Project:** Geologiya fanlari universiteti (Unigeo — Tashkent)
**Generated:** 2026-12-16
**Category:** Higher Education / Geological Research Institution
**Style:** Swiss Modernism 2.0 + Editorial Academic
**Design Dials:** Variance 6/10 (Balanced / Modern) | Motion 5/10 (Standard) | Density 4/10 (Standard)

---

## Global Rules

### Color Palette (Official Unigeo Brand + Swiss Neutral Canvas)

| Role | Hex | CSS Variable |
|------|-----|--------------|
| Primary (Forest Green) | `#0E4A33` | `--brand` (`14 74 51`) |
| Primary Hover | `#166344` | `--brand-2` (`22 99 68`) |
| Primary Soft Tint | `#ECF5F0` | `--brand-soft` (`236 245 240`) |
| On Primary | `#FFFFFF` | `--on-brand` (`255 255 255`) |
| Deep Institutional Band | `#0B3A28` | `deep.DEFAULT` |
| Deep Surface 2 / 3 | `#0F4A33` / `#07281C` | `deep.2` / `deep.3` |
| Accent (Academic Ochre, Light) | `#8A5A0B` | `--ochre` (`138 90 11`) |
| Accent (Warm Gold, Dark) | `#E2B45A` | `deep.acc` |
| Garnet Crest Accent | `#9E212B` | `--garnet` (`158 33 43`) |
| Surface (Card / Canvas) | `#FFFFFF` | `--surface` (`255 255 255`) |
| Surface 2 (Section Alt) | `#F8FAFC` | `--surface-2` (`248 250 252`) |
| Surface 3 (Muted Well) | `#F1F5F9` | `--surface-3` (`241 245 249`) |
| Foreground (Primary Ink) | `#0F172A` | `--fg` (`15 23 42`) |
| Foreground 2 (Body) | `#334155` | `--fg-2` (`51 65 85`) |
| Foreground 3 (Meta) | `#475569` | `--fg-3` (`71 85 105`) |
| Border (Hairline) | `#E2E8F0` | `--line` (`226 232 240`) |
| Border Strong | `#CBD5E1` | `--line-strong` (`203 213 225`) |

### Typography (Full Uzbek Latin / Cyrillic / English Support)

- **Heading Font:** `Literata` (serif, `400..600`)
- **Body Font:** `Golos Text` (sans-serif, `400..600`)
- **Numeric Discipline:** `font-variant-numeric: tabular-nums` on all metrics, indices, and dates.

### Swiss Modernism 2.0 Principles

- Strict 12-column mathematical grid (`max-w-[1320px]`), rhythmic vertical padding, and crisp 1px architectural hairline borders (`#E2E8F0` / `#CBD5E1`).
- Zero noisy multi-hue gradients or mismatched pastel card backgrounds; clean light/dark rhythm separates Hero (`#0B3A28`) from the Light Editorial Manifesto (`#FFFFFF`) immediately below.
- Editorial plate numbering (`01`–`04`) on gateway portals and campus archive plates.
- `cursor: pointer` on all interactive controls, >=44px touch targets, >=4.5:1 text contrast, visible `:focus-visible` rings, and `prefers-reduced-motion` support.
