# Architecture Plan — University of Geological Sciences (`unigeo.uz`)

## 1. Design Synthesis
- **Information Architecture & Editorial Gravity (`unimelb.edu.au`):** Role-based audience pathways, multi-tier clear academic navigation, accessible generous typography (`18px` base), clear editorial hierarchy, and high trust signals.
- **Dynamic Modern Aesthetics (`newuu.uz`):** Clean light-mode surfaces (`#FFFFFF`, `#F8FAFC`), Swiss `2×2` key metrics checkerboard, editorial `1 + 2 + 4` news bento grid, responsive micro-interactions, and GPU scroll parallax.
- **Official Brand Identity (`unigeo.uz`):** Forest emerald primary (`#0E4A33`, `#0B3A28`, `#166344`) paired with mineral ochre/gold (`#E2B45A`, `#8A5A0B`) and garnet (`#9E212B`) derived directly from `assets/logo.png`, preserving all verified university statistics (`2 094` students, `121` faculty, `22` programs, `20` international partners, `5` research institutes, `6` departments) and PQ-4740 institute structure.

## 2. Folder & File Structure
```text
.
├── ARCHITECTURE_PLAN.md          # Architectural blueprint, tokens, and responsive matrix
├── assets/
│   ├── logo.png                  # Official unigeo.uz emblem
│   ├── partners/                 # Official partner & ministry emblems (3x2 grid)
│   └── photos/                   # Responsive high-res campus, lab, mineral & field photography
├── dist/
│   └── styles.css                # Compiled & minified Tailwind CSS bundle
├── index.html                    # Generated homepage (do not edit directly)
├── news.html                     # Generated news archive & article detail view
├── scripts/
│   └── build_html.py             # Static site generator injecting structured data modules
├── src/
│   ├── app.js                    # Navigation mega-menus, search, 4-tab programs, institute modal, i18n, GPU parallax & reveals
│   ├── index.template.html       # Semantic homepage shell & templates
│   ├── input.css                 # Design tokens (:root), components, bento grid, and animation utilities
│   ├── news.js                   # Live api.unigeo.uz newsroom feed & XSS-safe article sanitizer
│   └── news.template.html        # Newsroom view & single article shell
└── tailwind.config.js            # Typography scale, expanded 1480px container, and color token bindings
```

## 3. CSS Design Tokens
- **Surfaces & Ink:** `--surface: 255 255 255`, `--surface-2: 248 250 252`, `--surface-3: 241 245 249`, `--line: 226 232 240`, `--fg: 15 23 42`, `--fg-2: 51 65 85`, `--fg-3: 71 85 105`.
- **Brand & Earth-Science Accents:** `--brand: 14 74 51`, `--brand-2: 22 99 68`, `--brand-soft: 236 245 240`, `--ochre: 138 90 11`, `--garnet: 158 33 43`, `deep: #0B3A28`, `deep-acc: #E2B45A`.
- **Typography Scale:** `Literata` (serif headings) + `Golos Text` (sans UI/body), `18px` base body, `clamp(2.375rem..3.875rem)` Hero H1, `clamp(2rem..2.875rem)` Section H2, consistent `8px` spacing scale, and `rounded-2xl` / `rounded-full` card geometry.

## 4. Six-Section Homepage Hierarchy
1. **Two-Tier Header & Full-Bleed Parallax Hero Mosaic (`#siteHeader` + `#hero`):** Utility bar (`HEMIS`, `LMS`, `E-Kutubxona`, `Virtual qabulxona`, contacts, social links, A11y controls, `O‘z | Ру | En`) + glassy desktop mega-menu & instant live site search (`#headerSearchBar`) over a GPU-parallax Hero (`#hero`) with tectonic `2×2` interactive program mosaic.
2. **Institutional Manifesto & Audience Gateway (`#auditoriya`):** Overlapping editorial pull-quote card paired with equal-priority `01–04` pathways (*Abituriyentlarga*, *Ilm-fan va tadqiqotlar*, *Talaba va o‘qituvchilarga*, *Xalqaro hamkorlik*).
3. **Academic Programs 4-Tab Showcase (`#dasturlar`):** Interactive category switcher for *Bakalavriat*, *Magistratura*, *Doktorantura*, and *Qo‘shma dasturlar*, showing duration and instruction languages on scannable cards.
4. **Scientific Institutes, Laboratories & Campus Plates (`#ilm-fan` + `#kampus`):** 3-column showcase of the 5 PQ-4740 national research institutes and State Geological Museum with accessible `"Batafsil"` detail modal (`#instModal`), followed by `01–04` campus fieldwork & lab archive plates.
5. **News & Events Editorial Bento (`#yangiliklar`):** Live `1 + 2 + 4` Bento layout wired to `https://api.unigeo.uz/api/main/news/` with category filters and responsive fallbacks.
6. **University in Numbers, Strategic Partners, Contact & Footer (`#stats` + `<footer>`):** Animated `2×2` key figures checkerboard, `3×2` ministry & mining industry partner strip, campus location & admissions contact band, and structured 4-column institutional footer.

## 5. Responsive Breakpoints & QA Matrix
- Tested viewports: **`320px`**, **`375px`**, **`768px`**, **`1280px`**, **`1440px`** across **`O‘z`**, **`Ру`**, and **`En`**.
- Strict requirements: zero horizontal overflow (`scrollWidth <= clientWidth`), `>= 4.5:1` WCAG AA contrast, keyboard-accessible menus/tabs/modal (`Escape` & focus management), and `prefers-reduced-motion: reduce` support.
