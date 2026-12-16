# 06 — About, 2×2 Stat Tiles, Partners & 4-Column Global Footer

## Objective
Refactor the lower homepage into `newuu.uz`'s clean **3-column About + Photo + 2×2 Gradient Stat Tiles** layout, preserve our upgraded 3×2 official emblem **Partners & Ministries** strip, and polish the **4-Column Deep Forest Footer**.

## Specifications
1. **About & 2×2 Stat Tiles (`#stats`, NewUU 3-Column Split):**
   - **Left (`lg:col-span-4`):** Two-tone heading (`"Geologiya fanlari"` + `"universiteti raqamlarda"` in `#0E4A33`), concise institutional summary (`5 ta ilmiy-tadqiqot instituti va 6 ta kafedra...`), and `"Universitet haqida →"` pill CTA.
   - **Center (`lg:col-span-4`):** Crisp rounded-2xl photo (`assets/photos/campus-1600.jpg` or `library-1600.jpg`, `aspect-[4/3]` or `aspect-square`, `object-cover`).
   - **Right (`lg:col-span-4`):** **2×2 grid of bold gradient stat tiles** (`bg-gradient-to-br` alternating deep forest green `#0B3A28 -> #166344` and mineral teal `#0F4A33 -> #1B6B5A`) with top-left stroke icon, large tabular figure, clear label, and subtle oversized watermark icon:
     - `2 094` — `Tahsil olayotgan talabalar`
     - `121` — `Professor-o‘qituvchilar`
     - `22` — `Zamonaviy ta’lim dasturlari`
     - `20` — `Xalqaro hamkor tashkilotlar`

2. **Ministries & Strategic Partners Strip (`#partners`):**
   - Two-tone heading (`"Vazirliklar va"` + `"strategik hamkorlar"`).
   - Keep our upgraded **3×2 card grid** (`sm:grid-cols-2 lg:grid-cols-3`) using real optimized logos in `assets/partners/` (`mingeo.jpg`, `minedu.jpg`, `ngmk.png`, `agmk.png`, `ung.png`, `navoiyuran.jpg`), role subtitles (`Davlat boshqaruvi` / `Strategik hamkor`), and hover color reveal.

3. **4-Column Deep Forest Global Footer (`bg-deep` `#0B3A28`):**
   - **Col 1 (`lg:col-span-4`):** Logo + wordmark + brief mission + address (`Toshkent sh., Mirzo Ulug‘bek tumani, Olimlar ko‘chasi, 64`), phone (`+998 71 209 08 60`), email (`info@unigeo.uz`).
   - **Col 2 (`lg:col-span-2`): `Universitet`** (Rahbariyat, Tuzilma, Hujjatlar, Korrupsiyaga qarshi kurash).
   - **Col 3 (`lg:col-span-3`): `Ta’lim va Ilm-fan`** (Bakalavriat, Magistratura, Doktorantura, Ilmiy kengashlar).
   - **Col 4 (`lg:col-span-3`): `Tezkor havolalar`** (HEMIS, E-Kutubxona, Virtual qabulxona, Matbuot xizmati) + **Campus Map link card** (`Google Maps` pin card linking to `Olimlar ko‘chasi, 64`, avoiding blocking iframe lag) + verified links (`LMS`, `my.gov.uz`, `Wikipedia`).
   - Bottom copyright bar (`© 2020–2026 Geologiya fanlari universiteti. Barcha huquqlar himoyalangan.`).
