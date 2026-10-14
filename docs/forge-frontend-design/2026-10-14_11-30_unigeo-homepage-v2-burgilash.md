# unigeo.uz bosh sahifasi — v2 "Burg'ilash"
- **Date:** 2026-10-14 11:30
- **Mode:** Enterprise (davlat OTM, WCAG AA) + Multi-market (uz/ru/en)
- **Sabab:** v1 rad etildi — "creative emas, sohaga mos emas, passiv". v1 `archive/v1/` da.

## Yetkazildi
- `src/index.template.html` — manba shablon; `scripts/build_html.py` ma'lumotlardan (dasturlar, konlar, menyu, FAQ…) `index.html` ni yig'adi.
- `npm run build` = HTML generatsiya + Tailwind build.
- `src/app.js` — canvas, chuqurlik o'lchagich, tablar, xarita, i18n, a11y.
- `assets/uzb_path.txt` — Natural Earth 50m chegarasidan proyeksiya qilingan O'zbekiston SVG yo'li.

## Konsepsiya
Sahifani aylantirish = quduq burg'ilash. O'ng pastda doimiy chuqurlik o'lchagich (m → km, qatlam nomi), chapda burg'i progress chizig'i. Har bo'lim — qatlam:
| Chuqurlik | Qatlam | Kontent |
|---|---|---|
| 0 m | Yer yuzasi | Jonli topografik gorizontallar (canvas, marching squares; sichqoncha tepalik ko'taradi), kern shaklidagi suratlar, minerallar lentasi |
| 40 m | Tuproq | "Qaysi qatlamdan boshlaysiz?" — 4 rol, element-kartochka uslubida |
| 320 m | Qumtosh · kern | Dasturlar = kern yashigidagi namunalar (har biri o'z litologiya ranglari bilan) |
| 760 m | Ruda zonasi | Qabul 4 bosqich: razvedka → burg'ilash → namuna → kon ochildi |
| 1 200 m | Granit | O'zbekiston xaritasi: Muruntov, Olmaliq, Uchquduq, Gazli, Angren, Oqsoqota, Kitob; GFU'dan marshrut |
| 1 650 m | Ohaktosh | Karotaj diagrammasi + raqamlar count-up |
| 2 100 m | Dala daftari | Yangiliklar (millimetrovka foni), e'lonlar — yopishtirilgan qog'oz |
| 6 371 km | Yadro | Magma footer: "Birinchi metrni biz bilan qazing" |

## Qarorlar
- Ranglar mineral ma'nosiga bog'langan: Au oltin (asosiy CTA), Cu mis, U uran, malaxit (brend yashili), garnet (brend qizili).
- Shriftlar: Unbounded (sarlavha, kirill bor), Golos Text (matn), JetBrains Mono (o'lchov yorliqlari).
- Anti-default: qora + bitta kislotali aksent klishesidan qochish uchun qorong'i va yorug' qatlamlar almashinadi; aksentlar ko'p, lekin har biri ma'noli.
- Motion: canvas faqat ko'rinayotganda va tab faol bo'lganda ishlaydi (~30fps); `prefers-reduced-motion` — statik kadr, animatsiyalarsiz.

## Quality floor
- Playwright (system Chrome): 320/375/768/1024/1280/1366/1440 — overflow yo'q, page error yo'q; reduced-motion rejimida xato yo'q.
- Til almashtirish: html lang=ru, tarjimasiz main lang=uz, tarjima tugunlari lang=ru.
- Tablar, kern filtri, xarita marshruti, o'lchagich (footer'da 6 371 km) ishlaydi.

## Keyinga qoldirildi
- Kon koordinatalari taxminiy — geologlar bilan tasdiqlash.
- Kontentni API/SSR'ga ulash; yangilik/dastur matnlarini ru/en.
- Hero rasmlari uchun kichik o'lchamlar (backend resize).
- Telefon raqami (rektorat qabulxonasi) — umumiy raqam bilan almashtirish kerakmi, aniqlash.

## Code review (forge-code-reviewer, v2 uchun 1 marta)
- FIX BLOCKERS FIRST → tuzatildi: JS'siz rejim (`data-js-hidden` + `.js` scope; 22 kern va 4 panel ko'rinadi, tablar yashirin, sayt xaritasi havolasi), `ul` roli (tabpanel wrapper div), WCAG 2.2.2 — animatsiyani to'xtatish tugmasi (`html.paused`, canvas ham to'xtaydi).
- Ogohlantirishlar: yorug' qatlamlarda qorong'i fokus halqasi, logo aria-label i18n, hreflang olib tashlandi, xarita nuqtalariga click, canvas resize rAF orqali.
- Nitpicklar: f-string backslash, raqam formatlash (NBSP), tab meta aria-hidden, truncate olib tashlandi.
- Qoldi: saqlangan til birinchi kadrdan keyin qo'llanadi (qisqa o'zbekcha "flash").
