# 02 — Hero Section (`newuu.uz` 2-Column Split + Quick-Access Cards)

## Objective
Redesign the Hero section to follow `newuu.uz`'s signature asymmetric 2-column layout over a full-bleed atmospheric campus backdrop—pairing bold institutional storytelling on the left with 4 stacked quick-access academic cards on the right.

## Specifications
1. **Backdrop & Scrim:**
   - Full-bleed campus image (`assets/photos/campus-1600.jpg` + `campus-800.jpg` `srcset`, `object-cover`, `fetchpriority="high"`, zero blocking preloader).
   - Deep forest-green gradient scrim (`#07281C` / `#0B3A28`) providing `>= 7:1` contrast behind all text and cards across desktop, tablet, and mobile.

2. **Left Column (`lg:col-span-7`):**
   - **Institutional Pill Eyebrow:** `"Geologiya fanlari universiteti"` (concise, warm gold border/accent).
   - **Two-Tone Display H1:** Bold serif headline (`"Yer qa’ri sirlaridan — kelajak texnologiyalari sari"`) with `"kelajak texnologiyalari sari"` highlighted in warm gold `#E2B45A`.
   - **Subtitle (2–3 lines max):** Highlights fundamental science, 5 research institutes, and mountain field expeditions.
   - **Primary CTA Pill:** `"Universitet haqida →"` (NewUU-style gradient pill button) + secondary `"Qabul yo‘riqnomasi"` outline pill.

3. **Right Column (`lg:col-span-5`) — 4 Quick-Access Program Cards (NewUU Motif):**
   - 4 vertically stacked horizontal cards on desktop (clean `2x2` grid on mobile/tablet—never hidden on mobile!):
     1. **Bakalavriat** — *11 ta yo‘nalishni ko‘rish* (`#dasturlar`)
     2. **Magistratura** — *6 ta mutaxassislikni ko‘rish* (`#dasturlar`)
     3. **Qo‘shma dasturlar** — *5 ta xalqaro dastur* (`#dasturlar`)
     4. **Ilm-fan va Tadqiqotlar** — *5 ta ilmiy institut va poligon* (`#ilm-fan`)
   - **Card Styling:** Translucent deep-emerald / mineral-teal / slate-green surface with crisp `1px` border, white rounded icon badge on left, title + 1-line subtitle, subtle watermark icon + `→` arrow on right, smooth hover lift.
