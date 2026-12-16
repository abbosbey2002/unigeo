# Task: Refactor University Key Figures (Stats) & Global Footer
Inspect the bottom sections of the current homepage (statistics, partners, maps, widgets, footer) and streamline them to keep the page lightweight and trustworthy.

## Requirements:
1. **Key Figures (Statistika) Band:**
   - Clean horizontal 4-column metric bar (`Talabalar soni`, `Professor-o‘qituvchilar`, `Ilmiy laboratoriyalar`, `Xalqaro hamkorlar`).
   - **Data Integrity Check:** Verify that all numbers in this section match the numbers mentioned elsewhere in the codebase (fixing the legacy inconsistent stats bug).
2. **Homepage Bloat Removal:**
   - Remove broken Telegram widgets, broken live camera feeds, and heavy interactive maps from the homepage body (move campus map/contact details cleanly into the Footer or dedicated Contact page).
   - Keep a subtle, grayscale-to-color **Partners / Ministries** logo strip if already present in the code, styled minimally.
3. **Global Footer:**
   - Structured 4-column academic footer on a deep brand-colored or dark slate background:
     - Col 1: University Logo, official address (Toshkent sh., Olimlar ko‘chasi, 64), phone, and official email.
     - Col 2: `Universitet` (Rahbariyat, Tuzilma, Hujjatlar, Korrupsiyaga qarshi kurash).
     - Col 3: `Ta’lim va Ilm-fan` (Bakalavriat, Magistratura, Doktorantura, Ilmiy kengashlar).
     - Col 4: `Tezkor havolalar` (HEMIS, E-Kutubxona, Virtual qabulxona, Matbuot xizmati) + working social links.
   - Bottom copyright bar with clean legal/attribution text.