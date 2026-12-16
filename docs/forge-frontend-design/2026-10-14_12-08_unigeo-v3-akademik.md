# unigeo.uz bosh sahifasi — v3 "Akademik nashr"
- **Date:** 2026-10-14 12:08
- **Mode:** Enterprise (davlat OTM, WCAG AA) + Multi-market (uz/ru/en)
- **So'rov:** mijozga harvard.edu va stanford.edu dizayni yoqadi — shu ruhda, lekin nusxa ko'chirmasdan.
- **Oldingi holat:** v2 + yorug' rejim `archive/v2-light/` ga saqlandi.

## Harvard/Stanford'dan nima olindi (ruh, nusxa emas)
Oq sahifa, katta serif sarlavhalar, haqiqiy hujjatli fotosuratlar, katta raqamlar qatori, "kimlar uchun" yordamchi qatori, editorial yangiliklar (1 katta + ro'yxat), bitta brend rangida to'liq lenta, ustunli footer.

## Nima olinmadi (farqlash)
- Rang: crimson/cardinal qizil emas — logotipdagi o'rmon yashili `#0E4A33` + ochra `#8A5A0B` aksent.
- Shrift: Literata (serif, kirill bor) + Golos Text.
- Imzo element — **"Kesim"**: hero'da 5 ta fotosurat (kampus, laboratoriya, minerallar zali, kutubxona, o'qish zali) geologik qatlamlar kabi qiya/burmali chegaralar bilan kesilgan (`clip-path`, koordinatalar `build_html.py` → `BOUNDS`). Footer tepasidagi chiziq shu chegaraning aks-sadosi. Dasturlar ro'yxatida kichik "kern" namunasi (litologiya ranglari) qoldi.
- Xarita (konlar + GFU marshruti) — sohaga xos, Harvard/Stanford'da yo'q.

## Bo'limlar
Yordamchi qator → header (mega-menyu) → hero "Kesim" → raqamlar → yangiliklar + e'lonlar → ta'lim dasturlari (vertikal tablar) → dala amaliyoti + xarita → ilm-fan + kafedralar → qabul 4 qadam (chuqur yashil lenta) → "Siz uchun" tablar → FAQ → footer.

## Qarorlar
- Harakat: faqat bitta — qatlamlar birma-bir joyiga tushadi (birinchi rasm yuklangach yoki 1,2 s). Canvas, chuqurlik o'lchagich, marquee, count-up olib tashlandi → "animatsiyani to'xtatish" tugmasi endi kerak emas (uzluksiz harakat yo'q).
- Rasmlar API'dan olinib kichraytirildi: `assets/photos/*-{640,800,1280,1600}.jpg` (asl 2–4,5 MB → jami 2 MB), `srcset` bilan. Bu v1/v2'dagi "backend resize" muammosini ham yopadi.
- Header sticky emas (akademik saytlar kabi), yordamchi qatorda HEMIS/LMS, til, rejim, maxsus imkoniyatlar.
- Qorong'i rejim saqlandi (tokenlar orqali).

## Quality floor
- 320/375/768/1024/1280/1366/1440 — gorizontal overflow yo'q, page error yo'q.
- Kontrast: barcha matn juftliklari ≥ 5.3:1 (yorug' va qorong'i), xarita belgilari ≥ 4.85:1.
- Tablar (strelka, Home/End), mega-menyu Esc, drawer focus trap + Esc, til (lang atributi), mavzu, xarita — Playwright'da tekshirildi.
- JS'siz: 22 dastur, barcha xizmat panellari, qatlam rasmlari ko'rinadi.
- `prefers-reduced-motion`: qatlamlar darhol ko'rinadi.

## Keyinga qoldirildi
- Yangilik/e'lonlar statik — API/SSR'ga ulash.
- Dala rasmi izohi "Oqsoqota… Toshkent viloyati" — karusel matniga asoslangan, tasdiqlash kerak.
- Ichki sahifalar shu uslubda.
- WebP/AVIF variantlari (hozir faqat JPEG).

## Code review (v3, 1 marta) — APPROVE
- Tuzatildi: qatlam yorlig'i animatsiyasida `translateY(-50%)` yo'qolardi → `translate(28px, -50%)`; xarita ro'yxatida hover `aria-pressed` ni o'zgartirardi → faqat click/focus.
- Qoldi (nitpick): tab sonlari (11/6/5) va "22" shablonda qo'lda; og:image nisbiy yo'l (prod domeni bilan absolyut qilish kerak).

---

# v3.1 — unimelb.edu.au yo'nalishi
- **So'rov:** "unimelb.edu.au — eng yoqgani shu bo'ldi".
- **Melbourne'dan olingan tuzilma (nusxa emas):** chuqur rangli header + yordamchi qator; split hero (chapda to'q panel + serif sarlavha, o'ngda ekran chetigacha surat); hero ostida qidiruv + 4 ta to'q "yo'l" plitasi (Bakalavriat / Magistratura / Qo'shma / Xorijiy abituriyentlar) + tezkor havolalar; raqamlar kartochkalarda; yangiliklar — rubrika yorliqli kartochkalar mozaikasi; e'lonlar kartochkalari; to'liq kenglikdagi to'q lentalar (dala amaliyoti, qabul) yorug' bo'limlar bilan almashadi.
- **O'zimizniki qoldi:** brend yashili (navy emas), "Kesim" qatlamlari hero'ning o'ng tomonida (choklar chuqur yashil), litologiya "kern"lari, konlar xaritasi, Literata + Golos Text.
- **Qidiruv haqiqiy ishlaydi:** sahifadagi 22 dastur nomi bo'yicha filtrlaydi (o‘/oʻ/' farqsiz), natija soni live region'da, fokus xabarga o'tadi, "Qidiruvni tozalash"; topilmasa — joriy daraja ro'yxati qaytadi. JS'siz — `GET /search?q=`. Cheklov: nomlar faqat o'zbekcha (ru/en placeholder buni aytadi).
- **Quality floor:** 320–1440 overflow yo'q, page error yo'q; qidiruv (topildi/topilmadi/tozalash), plitalar → tab, tablar, til, mavzu, drawer, JS'siz rejim — Playwright'da tekshirildi.
- **Keyinga:** dastur nomlarining ru/en variantlari (qidiruv uchun); "Diqqat markazida" bloki CMS'dan; MinGeoMod rasmi.
- **Code review (v3.1, 1 marta) — APPROVE.** Tuzatildi: qidiruv natijasi ikki marta o'qilardi (live region olib tashlandi, fokus qoldi); qidiruv paytida panel nomi `searchMsg`; til almashganda xabar qayta yoziladi; plitalar eski so'rovni tozalaydi; theme-color = header rangi; "Kimlar uchun:" ro'yxatdan chiqarildi. Qoldi: yangiliklar tartibi (eng katta kartochka — 06.10, tahririy tanlov), `NEWS` aynan 4 element kutadi.
