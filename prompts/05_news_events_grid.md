# 05 — News & Events Bento Grid (`newuu.uz` `1 + 2 + 4` Layout)

## Objective
Upgrade the News & Events section (`#yangiliklar`) from `1 + 4` into `newuu.uz`'s signature **3-column `1 + 2 + 4` Bento Magazine Grid**, powered by `src/news.js` (`api.unigeo.uz`) with static fallback and `dd.mm.yyyy` dates.

## Specifications
1. **Header Row:**
   - Left: Eyebrow + Two-tone heading (`"Yangiliklar"` + `"va E’lonlar"` in `#0E4A33`).
   - Right: Subtle pill filter tabs (`Barchasi`, `Yangiliklar`, `Tadbirlar`) + `"Barcha yangiliklar →"` (`news.html`).

2. **3-Column Bento Grid (`lg:grid-cols-12`, `7` visible stories = `HOME_SHOW = 7`, fetching `HOME_PAGE = 10`):**
   - **Left (`lg:col-span-5`) — 1 Large Featured Story:** `16:10` image with floating bottom-left brand-green date badge (`15.12.2026`), category tag, bold serif headline, and 2–3 line excerpt.
   - **Center (`lg:col-span-3`) — 2 Medium Stacked Cards:** Compact `16:10` image cards with floating date badge, category tag, and 2–3 line headline.
   - **Right (`lg:col-span-4`) — 4 Compact Horizontal Cards:** Left `4:3` thumbnail + right category tag, date, and 2-line clamped headline.
   - Subtle geometric lattice/topographic SVG backdrop accent behind the right side of the section (`pointer-events-none`, low opacity).

3. **Data Wiring & Resilience:**
   - Preserve `src/news.js` sanitization (`DOMParser` allowlist), `referrerPolicy = 'no-referrer'` for `api.unigeo.uz/media/*`, empty-title filtering, and `[data-empty]` fallback placeholder.
   - Keep `news.html` archive & article reader working seamlessly.
