# 01 — Global Header & Navigation (`newuu.uz` Pattern + `unigeo.uz` Brand)

## Objective
Upgrade the two-tier sticky header to adopt `newuu.uz`'s clean utility/contact bar and right-aligned gradient `"Qabul 2026 →"` CTA pill while keeping `unigeo.uz` branding, smooth hover/click mega-menus, accessibility popover, working `O‘z | Ру | En` switcher, and `320px` responsiveness.

## Specifications
1. **Top Utility Bar (`bg-deep` `#0B3A28`, `min-h-[40px]`):**
   - **Left:** Quick internal portal links (`HEMIS`, `E-Kutubxona`, `Virtual qabulxona`) + desktop-only contact quick info (`+998 71 209 08 60`, `info@unigeo.uz` visible at `lg:` so `320px`–`768px` stays clutter-free).
   - **Right:** Accessibility popover (`#a11yToggle` / `#a11yPanel` with Large Text `A+`, High Contrast, Reset) + working `O‘z | Ру | En` language switcher.
   - **320px Safety:** `whitespace-nowrap` on utility links, compact `11px` sizing and tight button padding below `360px` so everything stays on one clean row.

2. **Main Header (`#siteHeader`, sticky `top-0`, `bg-surface/95 backdrop-blur border-b border-line`):**
   - **Left:** Official `assets/logo.png` + `Geologiya fanlari universiteti` (`min-w-0 flex-1 xl:flex-initial` so `320px` never overflows).
   - **Center (`xl:flex`, 6 top-level items):** `Abituriyentlarga`, `Ta’lim`, `Ilm-fan`, `Universitet`, `Xalqaro aloqalar`, `Yangiliklar`.
     - Mega-menu panels (`.nav-panel`) with 2-column grid, 1-line helper descriptions, crisp `#ECF5F0` hover/focus highlight, `→` hover arrow, and automatic blur of stale trigger focus on hover.
   - **Right:** Expandable Search button (`#headerSearchToggle` -> `#headerSearchBar`), prominent **NewUU-style gradient pill CTA** (`"Qabul 2026 →"` -> `#dasturlar` / `/talim_yonalishlari`, hidden below `md:` so `320px` stays clean and present inside mobile drawer), and mobile hamburger button (`#menuOpen`).

3. **Mobile Drawer (`#mobileMenu`):**
   - Full-height slide-out drawer with focus trap, `Escape` close, `"Qabul 2026 →"` primary CTA, 5 collapsible `<details>` groups, `Yangiliklar`, utility links, and contact phone footer.
