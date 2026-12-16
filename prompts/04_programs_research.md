# 04 — Academic Programs Showcase & Campus Life Arch Grid

## Objective
Combine our focused 2-tab Academic Programs & Research Showcase with `newuu.uz`'s signature **Campus Life** arch-framed gallery band, keeping the homepage scannable and free of heavy carousels or cluttered tables.

## Specifications
1. **Academic Programs & Research Showcase (`#dasturlar`):**
   - Two-tone heading (`"Ta’lim yo‘nalishlari"` + `"va ilmiy markazlar"` in `#0E4A33`).
   - Interactive 2-tab switcher: **Ta’lim yo‘nalishlari** (`4` flagship 16:9 cards) and **Ilmiy laboratoriyalar va markazlar** (`4` flagship 16:9 cards).
   - Each card has a `16:9` real photo header, category badge, serif title, 2-line `line-clamp-2` description, and a specific action-oriented CTA (`"Yo‘nalishlarni ko‘rish →"`, `"Laboratoriyalar bilan tanishish →"`, etc.).
   - Prominent `"Barcha yo‘nalishlarni ko‘rish →"` button linking to `/talimdasturlari`.

2. **Campus Life Arch Showcase (`#kampus`, NewUU Motif):**
   - Soft sage-tinted full-width band (`bg-[#F4F8F6]`) with a subtle centered architectural seal/header: two-tone heading (`"Universitet va"` + `"talabalar hayoti"` in `#0E4A33`) + concise 1-line subtitle.
   - Clean 4-column responsive grid (`grid-cols-2 lg:grid-cols-4`, zero Owl Carousel bloat) of **arch-framed ("dome-top" `rounded-t-[999px] rounded-b-2xl`)** photo cards using real local high-res photos:
     1. `Oqsoqota dala poligoni` (`assets/photos/field-1280.jpg`)
     2. `Ilmiy laboratoriyalar` (`assets/photos/lab-1600.jpg`)
     3. `Geologiya muzeyi` (`assets/photos/minerals-1600.jpg`)
     4. `Kutubxona va o‘qish zali` (`assets/photos/reading-1600.jpg`)
   - Each arch card features a crisp `border-brand/20` frame, `aspect-[4/5]` `object-cover` photo, hover zoom, and centered label + link below.
