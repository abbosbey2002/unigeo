# unigeo.uz bosh sahifasi — qayta dizayn
- **Date:** 2026-10-14 10:56
- **Mode:** Enterprise (davlat OTM, WCAG AA) + Multi-market (uz/ru/en)
- **Screens/components delivered:** `index.html` (bosh sahifa), `src/app.js`, `src/input.css`, `tailwind.config.js`, `dist/styles.css` (build)

## Manba
Kontent haqiqiy: `api.unigeo.uz/api/main/*` (menu, carusel, asosiy-korsatkichlar, news, interaktiv-xizmatlar, foydali-havolalar, talim-dasturlari, savol-javoblar). Logotip `unigeo.uz/img/logotip.*.png` dan olingan.

## Joriy saytdagi UX muammolari (topilgan)
- Vue SPA, SSR yo'q: JS'siz bo'sh sahifa ("doesn't work properly without JavaScript") → SEO va sekin internet uchun yomon.
- Roboto + MDI ikonkalari CDN'dan `@latest` bilan, lordicon animatsiyalari — og'ir va beqaror.
- Menyu daraxti 300+ element, 7 ta yuqori bo'lim, imlo xatolari ("Universitet bizhaqimizda", "Labaratoriya", "Qabul kvotalarikvotalari", "Korrupsiyaga qarshi kurashishw").
- Navigatsiya tashkilot tuzilmasi bo'yicha, foydalanuvchi vazifasi bo'yicha emas: HEMIS/LMS/kontrakt kabi eng ko'p ishlatiladigan xizmatlar chuqurda.
- Yangilik sarlavhalari sifatida xeshteglar ("#Live", "#diqqat_tanlov") va BOSH HARFLAR.
- Ko'rsatkichlar bir-biriga zid (karuselda "30 dan ortiq universitet", ko'rsatkichda "20 hamkor").

## Qarorlar
- **Asosiy UX yechim:** "Siz kimsiz?" auditoriya tablari (Abituriyent / Talaba / Xodim / Bitiruvchi-hamkor) — har bir guruhga 4–8 ta eng kerakli havola; ichki sahifa (→) va tashqi tizim (↗) ikonkada farqlanadi. Tanlov localStorage'da eslab qolinadi.
- Menyu 6 ta bo'limga qisqartirildi (Universitet, Qabul, Talabalar, Ilm-fan, Xalqaro aloqalar, Yangiliklar), mega-panel 2 ustunli.
- Qabul — 4 qadamli yo'riqnoma (my.uzbmb.uz, magistr.edu.uz, kontrakt.edu.uz).
- Dasturlar — Bakalavriat 11 / Magistratura 6 / Qo'shma 5 filtrli tablari (JS'siz hammasi ko'rinadi).
- E'lonlar yangiliklardan alohida blokda.
- **Ranglar** logotipdan: forest yashil (asosiy), garnet qizil (aksent, kam), lapis ko'k, ochre. Krem+terrakota klishesidan qochildi — sovuq oq/yashil fon.
- **Shriftlar:** Source Serif 4 (sarlavha) + Golos Text (matn) — ikkalasi kirill va o'zbek lotinini qamraydi; tizim fallback bor.
- **Imzo element:** "Universitet kesimi" — ko'rsatkichlar stratigrafik qatlam sifatida (Q, N, Pg, K, J, T davr indekslari), xuddi shu qatlam lentasi hero va footerda takrorlanadi.
- Tailwind CDN emas, lokal build (`npm run build`) — oflayn chidamli, 25 KB CSS.

## Quality floor
- Tekshirildi: 320/375/768/1280/1440 px skrinshotlar; ru tilida sarlavha uzunligi; skip-link; `:focus-visible`; tablar strelka bilan; drawer focus trap + Esc; `prefers-reduced-motion`; print stillari; tasvirlarda width/height.
- Mijoz tomonida tekshirish kerak: ekran o'quvchi (NVDA/VoiceOver) bilan to'liq o'tish; kontrast rejimi.

## Keyinga qoldirildi
- Kontent (yangiliklar, dasturlar) hozircha statik — Vue/Django shabloniga API orqali ulash kerak (SSR tavsiya etiladi).
- i18n faqat interfeys qatorlari uchun; yangilik/dastur matnlari CMS'dan `_ru`/`_en` maydonlaridan keladi.
- Ijtimoiy tarmoq havolalari, qabul komissiyasi telefoni, e-mail — tasdiqlangan ma'lumot yo'q, qo'shilmagan.
- Telefon +998 71 209 08 60 API'da rektorat raqami sifatida — umumiy aloqa raqami bilan almashtirish kerak bo'lishi mumkin.
- Ichki sahifalar (yangilik ichi, dastur sahifasi, rahbariyat) dizayni.

## Code review (forge-code-reviewer, 1 marta)
- Verdict: FIX BLOCKERS FIRST → tuzatildi: mega-panel 1280–1366px'da gorizontal scroll (display:none + o'ngga bog'lash); til almashganda `lang` (tarjimasiz konteynerlar `lang="uz"`, tarjima qilingan tugunlar o'z `lang`i bilan).
- Ogohlantirishlar tuzatildi: dastur tablari aria, til faqat bosilganda saqlanadi, drawer xl'da yopiladi, noscript menyu havolasi, tashqi sayt belgisi sr-only, yangiliklar sana tartibi.
- Qoldi: hero rasmi uchun srcset — API bitta o'lchamli rasm beradi; backend'da resize kerak.
- Playwright tekshiruvi: 320–1440px (8 kenglik) — overflow yo'q, JS xatosi yo'q.
