# unigeo.uz — hero slayder
- **Date:** 2026-10-31 22:59
- **Mode:** Enterprise (davlat OTM, WCAG AA) + Multi-market (uz/ru/en)
- **So'rov:** "headerni slide qilib bera olasizmi?" → aniqlashtirildi: hero slayder, to'liq rasmli slaydlar (foydalanuvchi tanlovi).
- **Oldingi holat:** v3.2 ("Kesim" qatlamlari + legenda yorliqlari) → `archive/v3.2-strata/`.

## Yetkazildi
- 5 ta to'liq rasmli slayd (`scripts/build_html.py` → `SLIDES`): Universitet (kampus, h1) · Dala amaliyoti · Ilm-fan · Qabul 2026 · MinGeoMod 2026 (yangilik). Matnlar mavjud i18n kalitlaridan.
- **Navigatsiya — geologik legenda:** Q, N, Pg, K, J davr doiralari (ICS ranglari) + teng kenglikdagi nom plashkalari (xl+; undan kichikda faqat doiralar). Faol plashka ostidagi chiziq slayd vaqtini ko'rsatadi (7 s). Slayd yorlig'i ham shu uslubda (to'q plashka + davr rangi chap chetda).
- Strelkalar, pauza tugmasi; pastki chegara — qatlamlar kontakti kabi qiya chiziq; matn tomonida xira topografik gorizontallar.

## Qarorlar
- Avtomatik almashish CSS progress animatsiyasining `animationend` hodisasi orqali — pauza/hover bitta `animation-play-state` bilan; taymer va chiziq hech qachon ajralib ketmaydi.
- WCAG: `aria-roledescription` carousel/slide, pauza (2.2.2), sichqoncha/fokus ustida to'xtaydi, reduced-motion'da avtomatik almashmaydi, yashirin slaydlar `visibility:hidden` (fokuslanmaydi), aria-live faqat pauza/fokusda `polite`. Legendada ←/→. Sensorli ekranda surish.
- Tezlik: faqat 1-slayd rasmi darhol (`fetchpriority=high`), qolganlari `load` dan keyin; almashish faqat opacity/transform; Ken Burns kattalashuv transform bilan.
- Kontrast: soya gradienti mobilda pastdan, desktopda chapdan; har slayd matni rasm fonining 98-persentiliga nisbatan o'lchandi — eng yomoni 5.68:1. Yorliq plashkasi tufayli eyebrow har doim 7.9:1.
- Yangilik sarlavhasi (CMS matni) `text-h2` — uzun sarlavha 5 qatorga cho'zilmasin.
- Yon topilma tuzatildi: ru tilida 1280–1439 px'da header "Приём 2026" tugmasi sig'mas edi (+36 px scroll) — menyu bandlari orasi qisqartirildi.
- Dron videosi: Dala bo'limidagi slot saqlandi; kelajakda 1-slayd (kampus, havodan) video uchun eng mos joy.

## Quality floor
- Playwright: 320/375/768/1024/1280/1366/1440/1920 — overflow 0 (animatsiya davomida ham), page error yo'q, uz/ru/en; matn boshqaruv paneliga tegmaydi (min. 41 px).
- Avtomatik almashish 7 s; pauza, hover — to'xtaydi; reduced-motion — almashmaydi, tugma yashirin; JS'siz — faqat 1-slayd, boshqaruv yashirin; DOMContentLoaded'da faqat `campus-1600.jpg` so'raladi.
- Chrome (claude-in-chrome) da vizual tekshirildi, konsolda sahifa xatosi yo'q.

## Keyinga qoldirildi
- Slaydlarni CMS'dan (API `carusel`) olish.
- Har slayd uchun alohida rasm (hozir sayt bo'limlaridagi suratlar takrorlanadi: dala surati ham slaydda, ham Dala bo'limida).

## Code review (forge-code-reviewer, 1 marta) — FIX BLOCKERS FIRST → tuzatildi
- **Blocker:** 1280 px'dan kichikda legenda tugmalarining a11y nomi yo'q edi (nom `display:none`, doira `aria-hidden`) → nom endi sr-only (vizual yashirin). CDP AX daraxtida 375/1024/1440 px'da 5 ta tugmaning hammasi nomli.
- Warning'lar: `touch-action: pan-y` (Android'da surish `pointercancel` bilan yo'qolardi) — CDP touch bilan tekshirildi; `aria-hidden="true"` (avval bo'sh qiymat); faqat klaviatura fokusi avtomatik almashishni ushlaydi (sichqoncha bosishi emas).
- Nitpick'lar: o'lik o'zgaruvchilar ishlatildi, `data-srcset` tozalanadi, legendada Home/End.
- Qoldi: pauzada Ken Burns kattalashuvi 9 s ichida tugaguncha davom etadi (reduced-motion'da o'chiq); `assets/photos/library-*.jpg` endi ishlatilmaydi (arxiv v3.2 da kerak — o'chirilmadi).
- Tuzatishlardan keyin regressiya: overflow 0 (320–1920, uz/ru/en), avtomatik almashish, pauza, hover, reduced-motion, JS'siz, lazy-load — hammasi o'tdi.
