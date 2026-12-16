# Role & Objective
You are a Senior Frontend Architect & UI/UX Engineer. Your task is to audit the existing codebase in this repository (currently deployed to `unigeo.netlify.app`) and refactor/redesign the homepage and global layout for the **University of Geological Sciences (`unigeo.uz`)**.

# Client-Approved Design Brief (Strict Requirements)
1. **Visual Inspiration:** Clean, minimalist light-mode academic hierarchy inspired by `unimelb.edu.au` (generous whitespace, crisp typography, clear visual contrast, zero visual clutter).
2. **Color Palette:** Preserve and refine the official `unigeo.uz` brand colors from its logo (do NOT switch to Melbourne's navy if it conflicts with the logo; instead, pair `unigeo.uz` brand primary/accent colors with clean white `#FFFFFF` and soft neutral gray `#F8FAFC` / `#F1F5F9` backgrounds).
3. **Hero Section:** Keep the core institutional information and message from `unigeo.uz`, structured cleanly in the `unimelb.edu.au` layout style (strong readable typography, zero text overlapping over busy background images, clear primary CTAs).
4. **Target Audience Balance (Equal Priority):** Structure the homepage to serve all key user groups equally with dedicated entry points: Prospective Students (Abituriyentlar), Science & Research (Ilm-fan va tadqiqotlar), and Students & Faculty (Talaba va o‘qituvchilar — HEMIS, E-Library, Schedule).
5. **News & Events Layout:** Implement an editorial/magazine grid inspired by `unimelb.edu.au` — 1 large featured news card on the left paired with 3–4 compact secondary news/event cards on the right.
6. **Lightweight Homepage Scope:** Strip out homepage bloat. Keep only the 5–6 most essential sections on the homepage; move secondary widgets, redundant links, and heavy embeds into inner navigation menus.
7. **Content & Imagery:** Preserve existing real data/images from the current codebase, and replace low-resolution, broken, or missing visuals with high-resolution, aspect-ratio-locked geology, laboratory, and university campus stock placeholders.

# Mandatory QA Bug Fixes (From Previous `unigeo.uz` Audit)
While refactoring the code, ensure none of these legacy bugs exist:
- Fix any overlapping text on hero banners across desktop, tablet, and mobile viewports.
- Remove or replace broken external links (`uzgeouniver.uz`, broken live camera feeds, broken Telegram widgets).
- Ensure language switcher (`UZ` / `RU` / `EN`) works cleanly without leaving untranslated keys or broken routes.
- Ensure statistical counters match across sections (no conflicting numbers) and remove blocking black-screen page loaders.
- Fix navigation dropdowns so they open/close smoothly on both hover and click without sticking or clipping.

# Execution Workflow
First, inspect the current project structure (`package.json`, `src/`, components, styles, and assets) to understand what is already built. Then, execute the redesign strictly section-by-section using the detailed specifications in `01_header_nav.md` through `06_stats_footer.md`. Preserve working business logic, routing, and localization setup while upgrading the UI components.