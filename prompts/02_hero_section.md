# Task: Redesign Hero Section (`unigeo.uz` Content + `unimelb.edu.au` Layout)
Inspect the current Hero component in the codebase. Keep the core institutional identity and text from `unigeo.uz`, but restructure the layout to eliminate overlapping text and match `unimelb.edu.au`'s editorial precision.

## Requirements:
1. **Layout Structure:**
   - Asymmetric split or full-bleed editorial banner with a dedicated left-aligned content container (`max-width: 1280px`) and a controlled dark/brand gradient overlay ONLY behind the text area so contrast ratio exceeds WCAG AA (4.5:1) on all screen sizes.
   - Zero text overlapping edges or floating elements colliding on mobile/tablet.
2. **Content:**
   - Institutional badge/eyebrow: "O‘zbekiston Respublikasi Tog‘-kon sanoati va geologiya vazirligi huzuridagi..." (keep concise).
   - Main H1 Headline: Clear, authoritative university title/motto from the current codebase.
   - Short 2-line subtitle describing the university's mission in geological sciences and modern research.
   - **Quick-Action Pills / Buttons at the bottom of the Hero:** 3 clear CTAs representing the main user paths (`Yo‘nalishlar va Qabul`, `Ilmiy tadqiqotlar`, `Universitet haqida`).
3. **Imagery:** Use the best existing campus/geology image from the repo or a high-res geological research/campus placeholder with `object-cover` and smooth loading (no blocking black preloader screen).