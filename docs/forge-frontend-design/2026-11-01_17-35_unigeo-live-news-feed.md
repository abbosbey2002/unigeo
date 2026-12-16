# unigeo.uz — jonli yangiliklar lentasi (So'nggi / Yangiliklar / E'lonlar) + news.html
- **Date:** 2026-11-01 17:35
- **Mode:** Enterprise (davlat OTM, WCAG AA) + Multi-market (uz/ru/en)
- **So'rov:** "home qismida oxirgilar, popular va shunga o'xshash category bo'lib shakllansin, scroll bo'lib pastga tushib ketsin, real product bo'lsin".
- **Foydalanuvchi qarorlari:** kategoriyalar — faqat API'dagilar; scroll — bosh sahifada "Ko'proq yuklash", /news'da cheksiz scroll; karta → ichki maqola sahifasi; "Ommabop" — backendga views qo'shish (backend reposi diskda yo'q → spec yozildi).

## Yetkazildi
- **Bosh sahifa:** "Yangiliklar" va "E'lonlar" bloklari bitta jonli blokka birlashdi (avvalgi baholashdagi takrorlanish va 5–6-band muammolari ham yopildi). Tablar So'nggi · Yangiliklar · E'lonlar, 6 karta (1 katta 2x2 + 5), "Ko'proq yuklash" (3 sahifagacha, keyin "Barcha yangiliklar" → news.html?cat=…).
- **news.html (ro'yxat):** tablar (`?cat=` URL'da saqlanadi), cheksiz scroll (IntersectionObserver; 5 sahifa = 60 ta avtomatik, keyin tugma — footer'ga yetish uchun), "345 tadan 60 tasi" hisoblagich, aria-live e'lonlar.
- **news.html?id=N (maqola):** navigatsiya yo'li, kategoriya va sana (Toshkent vaqti), sarlavha, asosiy rasm, tozalangan matn, fotogalereya, "Boshqa yangiliklar" (o'sha kategoriyadan 3 ta), 404 holati.
- **"Ommabop":** API `views` qaytarsa tab o'zi paydo bo'ladi (`?ordering=-views`). Hozircha yo'q; `?cat=popular` havolasi bilan kelinsa So'nggi ochiladi. Backend spec: `docs/specs/2026-11-01_news-views-api.md`.
- CMS'da yangi kategoriya ochilsa (`news-categories`) tab avtomatik qo'shiladi.

## Qarorlar
- Karta belgilanishi bitta Python funksiyasidan (`news_card`): statik zaxira kartalar (JS'siz) va JS uchun `<template id="newsCardTpl">` ikkalasi undan — ikki tilda takrorlanish yo'q.
- `news.html` header/footer'i index shablonidan yig'iladi (`build_news_page`). `<a href="#…">` → `index.html#…` ga o'tkaziladi. Birinchi versiyada regex `<use href="#i-…">` ni ham buzgan edi (ikonkalar yo'qolgan) — faqat `<a>` ga cheklandi.
- Sahifalar ildizda (`news.html`), `/news/` papkasida emas: nisbiy yo'llar (dist/, assets/) ikkala sahifada bir xil, file:// da ham ishlaydi.
- API: `?page_size` ishlaydi (bosh sahifa 6 = ~8 KB gzip), `next` havolasi http:// → URL o'zimiz yasaymiz. Sahifalar orasida dublikatlar filtrlanadi.
- Xavfsizlik: API matni innerHTML'ga tushmaydi; maqola HTML'i DOMParser + allowlist (teglar, faqat href/src/alt/colspan/rowspan), rasmlar faqat api.unigeo.uz dan, havolalar http(s)/mailto/tel.
- Asosiy karta (lg): rasm butun kartani egallaydi, matn gradient ustida (50% gacha ≥ .88 → oq rasmda ham sarlavha ~8:1). Avvalgi "katta kartada bo'sh joy" muammosi yo'q.
- Sarlavhalar tagiga chizilishi endi faqat hover'da (avvalgi baholashdagi 6-band).
- `app.js`: bosh sahifaga xos bloklar shart bilan o'raldi (news.html'da xato bermasin), `setLang` → `unigeo:lang` hodisasi.

## Quality floor
- Playwright (system Chrome), jonli API bilan: 1440/390/375 — overflow 0; uz/ru/en; tablar, ko'proq yuklash, cheksiz scroll (60 → tugma → 72), `?cat=` saqlanadi; maqola: inline uslub/span/script 0 ta, galereya 4, related 3 (h3); 404 ("topilmadi", til almashganda ham — qayta so'rovsiz); API o'chiq: bosh sahifada statik kartalar qoladi, tablarda xato + "Qayta urinish"; JS'siz: 6 statik karta, tablist yashirin; qorong'i rejim; zararli `?cat=x"]` → So'nggi, xato yo'q. Konsolda sahifa xatosi yo'q.
- Repoda test to'plami yo'q — forge-test-writer chaqirilmadi; tekshiruv shu Playwright ssenariylari.

## Gate (bir marta, parallel)
- **forge-code-reviewer — APPROVE.** Tuzatildi: home `start()` + tab poygasi (2-sahifani o'zicha yuklash), Ommabop tekshiruvi foydalanuvchini boshqa tabdan sudramasin, bo'sh Ommabop tabi olib tashlanadi, o'lik `feedKeyFromParams`, `more.hidden` bitta egasi (`onSync`), xato holatida til almashganda qayta so'rov yo'q, ikki marta e'lon (aria-live + role=alert), build'da `<title>` assert. Qoldi (nitpick): app.js'dagi yangi `if` bloklari qayta indentlanmagan (diff kichik bo'lsin).
- **forge-security-auditor — SHIP.** Tuzatildi: `?cat=` selektorga xom tushardi (sahifa bo'sh qolardi), galereya havolalariga `noreferrer`. Qoldi: CSP qo'shish (inline head skript hash'i bilan) — keyinga.
- **Backend uchun (spec'da):** OpenAPI sxemasida `POST/PUT/DELETE /api/main/news/` ochiq ko'rinadi — auth tekshirilsin (biz so'rov yubormadik).

## Keyinga qoldirildi
- "Ommabop": backend `views` + `ordering` + `POST /view/` (spec tayyor), keyin maqola ochilganda bitta POST qo'shish.
- Rasmlarning kichik nusxalari (hozir har biri ~300 KB original).
- CSP sarlavhasi.
- CMS kontent sifati: bo'sh `title_uz` (masalan, id 367 — zaxira sifatida ru/en ko'rsatiladi), o'zbekcha matnlarda turkcha harflar (ş, ç, ö).
