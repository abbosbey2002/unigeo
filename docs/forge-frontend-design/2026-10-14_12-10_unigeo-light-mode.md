# unigeo.uz — yorug' rejim (light/dark)
- **Date:** 2026-10-14 12:10
- **Mode:** Enterprise + Multi-market
- **So'rov:** "light rejimda qila olamizmi"

## Qarorlar
- Yorug' rejim — standart; sarlavhadagi quyosh/oy tugmasi asl qorong'i "burg'ilash" rejimiga o'tkazadi. Tanlov `localStorage: unigeo.theme`, `<head>` dagi skript birinchi kadrdan oldin qo'llaydi (miltillash yo'q).
- Ranglar CSS o'zgaruvchilariga ko'chirildi: `surface/2/3/4`, `line/strong`, `fg/2/3`, `acc-gold/copper/mal/lapis/uranium` (`src/input.css` :root va `[data-theme="light"]`).
- Yorug' palitra — "dala": ohaktosh/qum fonlari, aksentlar AA uchun to'qlashtirilgan (oltin #8F6410, mis #96421E, malaxit #1D6B47, lapis #22528F).
- O'zgarmas bloklar: kern yashigi (yog'och), magma, oltin tugmalar, ohaktosh (#tuzilma) va daftar (#daftar) bo'limlari.
- Canvas gorizontallari va SVG xarita ranglari mavzudan o'qiladi; mavzu almashganda canvas qayta chiziladi.
- Animatsiyani to'xtatish tugmasi hero'dagi minerallar lentasi boshiga ko'chirildi; sarlavha 1280px'ga sig'ishi uchun qidiruv belgisi 1280–1379px oralig'ida yashirildi, menyu shrifti 15px.
- Migratsiyadan oldingi nusxa: `archive/v2/`.

## Quality floor
- 320–1440px (7 kenglik) — overflow yo'q, page error yo'q; tugma holati reload'dan keyin saqlanadi; reduced-motion xatosiz.

## Code review (1 marta)
- FIX BLOCKERS FIRST → tuzatildi: yorug' oltin aksent 4.33:1 → `120 82 10` (barcha yuzalarda ≥5.19:1).
- Tuzatildi: `:root` fallback endi yorug' (JS'siz ham yorug'); mavzu tugmasi nomi o'zgarmas ("Qorong'i rejim") + aria-pressed; o'lik `data-i18n-aria` olib tashlandi; header chizig'i tokenli; GFU marker `--fg`; hover chegaralar `acc-gold`.
- Qo'shimcha: 320px sarlavha tugmalari ixchamlashtirildi (gamburger to'liq ko'rinadi).
