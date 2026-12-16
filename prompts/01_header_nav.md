# Task: Refactor Global Header & Navigation Component
Inspect the current Header/Navbar component in the codebase and upgrade it to match the `unimelb.edu.au` clean academic navigation pattern while keeping `unigeo.uz` branding.

## Requirements:
1. **Top Utility Bar (Slim):**
   - Quick links for internal systems: `HEMIS`, `E-Kutubxona` (E-Library), `Virtual qabulxona`.
   - Accessibility toggle (font size / high-contrast mode for visually impaired users — mandatory for Uzbek state university portals).
   - Working Language Switcher (`O‘z` | `Ру` | `En`) with clean state management and no untranslated fallback gaps.
2. **Main Header:**
   - Official `unigeo.uz` logo on the left with crisp alignment.
   - Clean, uncluttered primary menu (max 5–6 top-level items): `Abituriyentlarga`, `Ta’lim`, `Ilm-fan`, `Universitet`, `Xalqaro aloqalar`, `Yangiliklar`.
   - Smooth, accessible Mega-Menu / Dropdowns (fixing legacy sticky/clipping dropdown issues) that organize the secondary pages moved off the homepage.
   - Expandable Search bar button on the right + Mobile drawer menu for smaller screens.
3. **Visual Style:** White background, subtle bottom border, sticky on scroll with backdrop blur, zero heavy gradients or cluttered icons.