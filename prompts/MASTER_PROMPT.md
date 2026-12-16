# Role & Objective
You are a Senior Frontend Architect & UI/UX Engineer. Your task is to evolve the **University of Geological Sciences (`unigeo.uz`)** homepage and global layout on the `newuu` git branch, combining:
1. The **visual structure, rhythm, and modern academic showcase patterns** of **`https://newuu.uz/`** (two-tier header with gradient CTA pill, 2-column hero with 4 quick-access program cards, pastel-tinted gateway cards, 3-column `1+2+4` bento news grid, 3-column About + Photo + 2×2 stat tiles, arch-framed Campus Life cards, and structured 4-column footer).
2. The **official `unigeo.uz` brand identity** (Forest Green `#0E4A33` / `#0B3A28`, Warm Gold `#E2B45A`, Crimson `#9E212B`, clean `#FFFFFF` / `#F8FAFC` surfaces, `Literata` + `Golos Text`), real `api.unigeo.uz` live news integration, and `O‘z | Ру | En` localization already built in this repository.

# Core Design & Engineering Rules
1. **Color Palette:** Preserve `unigeo.uz` emblem colors (`#0E4A33`, `#0B3A28`, `#166344`, `#9E212B`, `#E2B45A`) paired with clean white `#FFFFFF` and soft `#F8FAFC` / `#ECF5F0` tints. Do NOT switch to NewUU's navy or neon lime `#CEFF01`.
2. **Two-Tone Academic Headings:** Adopt NewUU's crisp split-color headings (`text-fg` + accented `text-brand` keyword) for clear visual hierarchy.
3. **Zero Bloat & Pure Performance:** Achieve NewUU's visual richness (gradients, arch-top photo frames, pastel surfaces, watermark icons, 2×2 stat tiles) using pure Tailwind CSS + inline SVG icons — **no jQuery, no Owl Carousel, no heavy iPhone mockup embeds, no blocking black preloader**.
4. **Data Integrity & Clean Links:**
   - Zero `uzgeouniver.uz` links, zero broken Telegram widgets, zero broken camera feeds.
   - Consistent verified figures across every section (`2 094` students, `121` professors/faculty, `22` degree programmes = `11` Bachelor's + `6` Master's + `5` Joint, `20` international partners, `5` research institutes, `6` departments).
5. **Strict Responsive Floor (`320px`–`1440px`+):**
   - Zero horizontal overflow (`scrollWidth <= innerWidth`) at `320px`, `375px`, `768px`, `1280px`, and `1440px` across `uz`, `ru`, and `en`.
   - Smooth hover + click dropdowns without focus-ring clash or viewport clipping.
   - 100% `O‘z | Ру | En` translation parity across all UI nodes, aria-labels, placeholders, and helper descriptions.

# Section-by-Section Execution Plan
Execute strictly in order on branch `newuu`:
- `01_header_nav.md`: Two-tier sticky header, contact/utility bar, 6-item mega-menu, gradient `"Qabul 2026 →"` CTA pill, expandable search, `320px` safety.
- `02_hero_section.md`: Full-bleed campus hero with left-aligned H1/CTAs and right-side 4 stacked quick-access cards (visible as 2×2 on mobile).
- `03_audience_hub.md`: Compact institutional Vision/Mission split card + 4 pastel-tinted Equal-Priority Audience Gateway cards.
- `04_programs_research.md`: Interactive 2-tab Programs & Research Labs showcase (`16:9` cards) + NewUU-style 4-card Arch-Framed Campus Life band.
- `05_news_events_grid.md`: NewUU-style 3-column `1 + 2 + 4` Bento News & Events grid with overlaid date pills, filter tabs, and `api.unigeo.uz` wiring.
- `06_stats_footer.md`: 3-column About + Photo + 2×2 Gradient Stat Tiles, Official Ministries & Partners 3×2 emblem grid, and 4-column Deep Forest Footer with campus location details.
- `07_copywriting_content.md`: Full copywriting & `UZ` / `RU` / `EN` audit across all updated sections.
