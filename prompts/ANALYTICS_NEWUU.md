# UI/UX Analytics: `https://newuu.uz/` vs Current `unigeo.uz` (`newuu` branch)

## 1. Executive Summary
Leadership reviewed the `unimelb.edu.au`-inspired redesign and approved its clean light-mode clarity, official `unigeo.uz` forest-green palette, responsiveness, and functional rigor—while requesting that the homepage visual structure and section rhythm align closer to **`https://newuu.uz/`**.

This document captures the structural audit of `newuu.uz` (desktop `1440x900` and mobile `390x844`), maps which NewUU patterns elevate `unigeo.uz`, and flags NewUU defects that we will **explicitly avoid**.

---

## 2. Structural Comparison (`newuu.uz` vs Current `unigeo.uz`)

| Area | `newuu.uz` Pattern | Current `unigeo.uz` | Decision for `newuu` Branch |
|---|---|---|---|
| **Color Identity** | Deep navy + emerald-teal/cerulean gradients + `#CEFF01` lime hero SVG dots | Official logo forest green (`#0E4A33`, `#0B3A28`), warm gold (`#E2B45A`), crimson (`#9E212B`) on `#FFFFFF` / `#F8FAFC` | **Keep `unigeo.uz` palette**; adopt NewUU's two-tone split headings (`dark + #0E4A33`), soft pastel card tints, and gradient stat tiles in forest/mineral-teal tones. |
| **Header & Utility Bar** | Sticky two-tier bar: top contact (`info@`, phone), utility tools (`LMS`, TTS, BVI accessibility, search, social, lang); main nav (`6` items) + right gradient `"Apply now →"` pill | Deep green slim utility bar (`HEMIS`, `E-Kutubxona`, `Virtual qabulxona`, A11y popover, `O‘z\|Ру\|En`) + sticky white header (`6` items + search icon) | **Adopt NewUU structure**: add phone/email to utility bar on desktop, add prominent gradient `"Qabul 2026 →"` pill CTA in main header, keep working `O‘z\|Ру\|En` & `320px` safety. |
| **Hero Section** | Full-bleed dark-vignette campus banner: **Left** bold display H1 + subtitle + pill CTA; **Right** `4` stacked horizontal quick-access program cards (`Undergraduate`, `Graduate`, `PhD/DSc`, `Courses`) | Full-bleed campus banner with left-aligned H1, subtitle, and `3` bottom action pills | **Adopt NewUU 2-column Hero**: keep left headline/mission/CTAs and add **4 stacked quick-access cards on the right** (`Bakalavriat`, `Magistratura`, `Qo‘shma dasturlar`, `Ilm-fan va Tadqiqotlar`). Show compact `2x2` grid on mobile instead of hiding them. |
| **Vision / Institutional Highlight** | Overlapping rounded split card (`-mt` below hero) with portrait + quote + `"A Vision for the Future"` | None | **Adopt cleanly** as a compact rounded institutional statement / Rector & Mission split card OR Campus Highlights strip bridging Hero and Gateway without pushing content down excessively. |
| **Audience & Program Cards** | Pastel-tinted 4-col grid (`Undergraduate 9`, `Graduate 6`, `PhD 11`, `Courses 3`) with top-right icon, count, divider, `"See more →"` | 4 equal white Lucide cards (`#auditoriya`) + separate 2-tab 4-card Showcase (`#dasturlar`) | **Merge NewUU visual style** into our 4-column **Audience Gateway** (pastel surface tints, crisp icons, clear links) + interactive 2-tab **Programs & Research Labs Showcase** (`16:9` cards). |
| **News & Events** | 3-column bento grid (`1` large featured left + `2` medium center + `4` compact horizontal right) with blue date pills on photos & subtle geometric lattice backdrop | 12-col asymmetric (`7` featured left + `5` 4-item vertical list right) | **Upgrade to NewUU 3-column `1 + 2 + 4` Bento Grid** (still powered by `src/news.js` + `api.unigeo.uz`, `dd.mm.yyyy` dates, `no-referrer` images, subtle geological/geometric backdrop). |
| **About & Stats** | 3-column layout: Left text + CTA; Center campus/grad photo; Right **2×2 gradient stat tiles** (`Students`, `Staff`, `Schools`, `Faculty`) with watermark icons | Horizontal 4-card stat row (`2 094`, `121`, `22`, `20`) | **Adopt NewUU 3-column About + Photo + 2×2 Gradient Stat Tiles** (`2 094` Talaba, `121` Professor-o‘qituvchi, `22` Dastur, `20` Hamkor). |
| **Campus Life** | Pale ice-tinted band with arched ("dome") photo cards (`Students Club`, `Sports`, `Campus facilities`, `Events`) | Consolidated into Research Showcase | **Add compact Campus Life 4-card Arch Showcase** using verified repo photos (`field-1280.jpg`, `lab-1600.jpg`, `minerals-1600.jpg`, `reading-1600.jpg`) — clean CSS grid (no heavy Owl Carousel dependency). |
| **Partners** | Tabbed grid of rounded logo cards (`Strategic`, `Research`, `Exchange`, `Industrial`) | 3×2 grid of real official emblem cards (`MKG`, `OTV`, `NKMK`, `OKMK`, `UNG`, `NU`) | **Keep our real 3×2 official emblem cards** + add optional clean filter tabs if needed (`Vazirliklar va Sanoat` / `Akademik hamkorlar`). |
| **Footer & Social** | Dark banner + 4-col dark footer (Brand, General contact, Admissions/Address, Google Map embed) + copyright | 4-col `#0B3A28` footer (Brand + Contacts, Universitet, Ta’lim va Ilm-fan, Tezkor havolalar) | **Keep our `#0B3A28` 4-col footer**; add compact **Campus Map / Directions** link or lightweight interactive map card without heavy blocking iframe lag. |

---

## 3. Defects on `newuu.uz` That We Will Avoid
1. **Broken Language Dropdown:** `newuu.uz` renders an empty language dropdown in the DOM. We will preserve our working `O‘z | Ру | En` switcher with 100% dictionary parity (`220+` keys).
2. **"Test mode" Warning Banner:** Do not add placeholder test-mode banners.
3. **Hidden Mobile Hero Program Cards:** At `390px`, `newuu.uz` hides all 4 hero quick-link cards (`display: none`). On `unigeo.uz`, we will render them as a crisp `2x2` mobile grid so mobile users get equal quick access.
4. **Empty Events Carousel & Heavy jQuery/Owl Carousel:** Keep `src/news.js` natively wired to `api.unigeo.uz` (no dead empty carousels, zero jQuery/Owl Carousel bloat, pure CSS grid + vanilla JS).
5. **iPhone Mockup Social Bloat:** Avoid heavy multi-phone mockup banners in the footer; keep clean, fast-loading institutional CTAs and verified links.
6. **Sub-375px Overflow:** Maintain strict `scrollWidth <= viewport` down to `320px` across `uz`, `ru`, and `en`.
