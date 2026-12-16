#!/usr/bin/env python3
"""index.html ni src/index.template.html + quyidagi ma'lumotlardan yig'adi (v3 "Akademik nashr").

Ishga tushirish: npm run build   (= shu skript + Tailwind)
Ma'lumotlar api.unigeo.uz/api/main/* dan olingan (2026-10-14 holati).
Fotosuratlar: API'dagi asl fayllardan kichraytirilgan nusxalar — assets/photos/.
"""
import math
import random
from html import escape as e
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

def icon(name, cls='h-4 w-4', sw='2'):
    return f'<svg class="{cls}" fill="none" stroke="currentColor" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><use href="#i-{name}"/></svg>'

CHEV = icon('chev', 'h-4 w-4 transition-transform')
ARROW = icon('arrow')
EXT = '<span class="sr-only">(tashqi sayt)</span>' + icon('ext', 'h-4 w-4', '1.75')

def link_icon(href):
    return EXT if href.startswith('http') else ARROW

# ---------- Menyu ----------
NAV = [
    ('nav-uni', 'navUni', 'Universitet', '', [
        ('/universitet_haqida', 'Universitet haqida'), ('/rektorat', 'Rahbariyat'),
        ('/structure', 'Tashkiliy tuzilma'), ('/Kengash', 'Kengash'),
        ('/meyoriyhujjatlar', 'Me’yoriy hujjatlar'), ('/universitet_ustavi', 'Universitet ustavi'),
        ('/moliyahisoboti', 'Moliyaviy hisobotlar'), ('/rekvizitlar', 'Rekvizitlar')]),
    ('nav-qabul', 'navAdm', 'Qabul', '', [
        ('#dasturlar', 'Ta’lim yo‘nalishlari'), ('/talim_yonalishlari', 'Qabul kvotalari'),
        ("/to'lov_kontrakt_narxlari", 'To‘lov-kontrakt narxlari'), ('/test_natijalari', 'Test natijalari'),
        ('/abituriyentlar_uchun_yoriqnoma', 'Abituriyent yo‘riqnomasi'), ('/xalqaro_abituriyentlarga', 'Xorijiy fuqarolar qabuli')]),
    ('nav-talaba', 'navStud', 'Talabalar', '', [
        ('/dars_jadvallari', 'Dars jadvali'), ('/nazorat_jadvali', 'Nazorat jadvali'),
        ('/stipendiyalar', 'Stipendiyalar'), ('/kerakli_hujjatlar', 'Kerakli hujjatlar'),
        ('/talabalar_hayoti', 'Talabalar hayoti'), ('/iqtidorli_talabalar', 'Iqtidorli talabalar')]),
    ('nav-ilm', 'navSci', 'Ilm-fan', '', [
        ('/ilmiyfaoliyat', 'Ilmiy faoliyat'), ('/ilmiy_konferensiyalar', 'Konferensiyalar'),
        ('/labaratoriya_xonalari', 'Laboratoriyalar'), ('#ilm', 'Kafedralar'),
        ('/yashil_universitet', 'Yashil universitet'), ('/brb', 'Barqaror rivojlanish')]),
    ('nav-xalqaro', 'navIntl', 'Xalqaro', ' right-0 left-auto', [
        ('/hamkor_universitetlar', 'Hamkor universitetlar'), ('/akademik_almashinuv', 'Akademik almashinuv'),
        ('/xalqaro_faoliyat', 'Xalqaro faoliyat'), ('/xalqaro_oqituvchilar', 'Xorijiy o‘qituvchilar'),
        ('/yozgi_maktablar', 'Yozgi maktablar'), ('/mahalliy_hamkorlik', 'Mahalliy hamkorlik')]),
]

def nav():
    out = []
    for pid, key, label, extra, links in NAV:
        items = ''.join(f'<a class="nav-link" href="{e(h)}">{e(t)}</a>' for h, t in links)
        out.append(
            f'<li class="nav-item relative"><button type="button" class="nav-trigger inline-flex min-h-[48px] items-center gap-1 whitespace-nowrap px-3 font-medium text-deep-fg hover:text-deep-acc" aria-expanded="false" aria-controls="{pid}"><span data-i18n="{key}">{e(label)}</span>{CHEV}</button>'
            f'<div lang="uz" class="nav-panel{extra}" id="{pid}"><div class="grid grid-cols-2 gap-x-2">{items}</div></div></li>')
    return '\n        '.join(out)

def mobile_nav():
    out = []
    for _, _, label, _, links in NAV:
        items = ''.join(f'<a class="nav-link" href="{e(h)}"{" data-close" if h.startswith("#") else ""}>{e(t)}</a>' for h, t in links)
        out.append(f'<details class="group border-b border-line"><summary class="flex min-h-[52px] items-center justify-between px-3 font-semibold">{e(label)}{icon("chev", "h-5 w-5 transition-transform group-open:rotate-180")}</summary><div class="pb-2 pl-2">{items}</div></details>')
    return '\n      '.join(out)

# ---------- Imzo: "Kesim" (hero) ----------
# Qatlam chegaralari: x = 0,20,...,100 % nuqtalardagi y %. Biroz qiyalik va bitta burma — haqiqiy kesim kabi.
XS = [0, 20, 40, 60, 80, 100]
BOUNDS = [
    [0] * 6,
    [19, 21, 23, 22, 19, 17],
    [37, 40, 43, 44, 42, 39],
    [61, 59, 58, 61, 65, 67],
    [81, 80, 82, 84, 83, 80],
    [100] * 6,
]
GAP = 0.8  # % — qatlamlar orasidagi "kontakt" chizig'i
STRATA = [  # rasm, alt, yorliq, i18n kaliti, object-position
    ('campus', 'Universitet kampusi: daraxtzor va o‘quv binolari', 'Kampus', 'lyr1', '50% 55%'),
    ('lab', 'Laboratoriyada oq xalatli talabalar', 'Laboratoriya', 'lyr2', '50% 38%'),
    ('minerals', 'Minerallar va tog‘ jinslari ekspozitsiyasi', 'Minerallar zali', 'lyr3', '50% 62%'),
    ('library', 'Kutubxonada kitob o‘qiyotgan ikki talaba', 'Kutubxona', 'lyr4', '50% 42%'),
    ('reading', 'O‘qish zalidagi dumaloq tokchalarda talabalar', 'O‘qish zali', 'lyr5', '50% 60%'),
]
# Yorliqlar — geologik xarita legendasi kabi: yuqoridan pastga yoshdan qariga stratigrafik indeks
# va uning xalqaro stratigrafik shkala (ICS) rangi. Har bir plashka bir xil o'lchamda.
EPOCHS = [('Q', '#F9F97F'), ('N', '#FFE619'), ('Pg', '#FD9A52'), ('K', '#7FC64E'), ('J', '#34B2C9'), ('Tr', '#B168B1')]
assert len(EPOCHS) >= len(STRATA), 'har bir qatlamga stratigrafik indeks kerak'

def strata():
    out = []
    for i, (img, alt, label, key, pos) in enumerate(STRATA):
        top = [y + (GAP if i else 0) for y in BOUNDS[i]]
        bot = [y - (GAP if i < len(STRATA) - 1 else 0) for y in BOUNDS[i + 1]]
        pts = [f'{x}% {y:g}%' for x, y in zip(XS, top)] + [f'{x}% {y:g}%' for x, y in zip(reversed(XS), reversed(bot))]
        t, b = min(top), max(bot)
        mid = (top[0] + bot[0]) / 2
        idx, col = EPOCHS[i]
        prio = 'fetchpriority="high" ' if i == 0 else ''
        out.append(
            f'<figure class="stratum" style="--clip:polygon({",".join(pts)});--i:{i}">'
            f'<img src="assets/photos/{img}-800.jpg" srcset="assets/photos/{img}-800.jpg 800w, assets/photos/{img}-1600.jpg 1600w" '
            f'sizes="(min-width: 1024px) 56vw, 100vw" alt="{e(alt)}" width="1600" height="1067" '
            f'{prio}class="absolute inset-x-0" style="top:{t:g}%;height:{b - t:g}%;--pos:{pos}"></figure>'
            f'<span class="stratum-label" style="--ly:{mid:g}%;--i:{i};--epoch:{col}" aria-hidden="true">'
            f'<span class="stratum-idx">{idx}</span><span class="stratum-name" data-i18n="{key}">{e(label)}</span></span>')
    return '\n        '.join(out)

# ---------- Fon: topografik gorizontallar (hero — sekin harakat, qabul — statik) ----------
# Ikki tepalik atrofidagi yopiq egri chiziqlar; shovqin deterministik (seed), build har safar bir xil SVG beradi.
def _closed_path(cx, cy, r, wob, rng_phases):
    n = 18
    pts = []
    for k in range(n):
        a = 2 * math.pi * k / n
        rr = r + sum(w * math.sin(f * a + ph) for (f, ph), w in zip(rng_phases, wob))
        pts.append((cx + rr * math.cos(a), cy + rr * 0.78 * math.sin(a)))
    # Catmull-Rom -> kubik Bezier (silliq yopiq chiziq)
    d = f'M{pts[0][0]:.0f} {pts[0][1]:.0f}'
    for k in range(n):
        p0, p1, p2, p3 = pts[k - 1], pts[k], pts[(k + 1) % n], pts[(k + 2) % n]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        d += f'C{c1[0]:.0f} {c1[1]:.0f} {c2[0]:.0f} {c2[1]:.0f} {p2[0]:.0f} {p2[1]:.0f}'
    return d + 'Z'

def contours(seed, hills, cls):
    rng = random.Random(seed)
    paths = []
    for cx, cy, rings, step in hills:
        phases = [(f, rng.uniform(0, 2 * math.pi)) for f in (2, 3, 5)]
        for k in range(1, rings + 1):
            r = k * step
            wob = (r * 0.10, r * 0.06, r * 0.025)
            index = ' class="c-index"' if k % 5 == 0 else ''  # har 5-chi — "indeks" gorizontal (qalinroq), xaritalardagidek
            paths.append(f'<path{index} d="{_closed_path(cx, cy, r, wob, phases)}"/>')
    return (f'<svg class="{cls}" viewBox="0 0 800 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">'
            f'<g fill="none" stroke="currentColor">{"".join(paths)}</g></svg>')

# ---------- Raqamlar (API: asosiy-korsatkichlar) ----------
STATS = [('statStud', 'talaba', 2094), ('statProf', 'professor va dotsent', 121), ('statProg', 'ta’lim dasturi', 22), ('statIntl', 'hamkor mamlakat', 12)]

def fmt_num(v):
    return f'{v:,}'.replace(',', ' ')

def stats():
    # dt/dd tartibi semantik (yorliq → qiymat), ko'rinishda raqam tepada
    return '\n      '.join(
        f'<div class="flex flex-col-reverse border border-line px-4 py-8 text-center"><dt class="mt-3 text-fg-2" data-i18n="{k}">{e(t)}</dt>'
        f'<dd class="font-serif text-stat font-medium tabular-nums text-brand">{fmt_num(v)}</dd></div>'
        for k, t, v in STATS)

# ---------- Yangiliklar ----------
NEWS = [  # sana, rasm, (w, h), rubrika, sarlavha, qisqa matn (birinchi gapdan; uydirma emas), alt
    ('2026-10-06', 'n-algeria', (1280, 853), 'Xalqaro hamkorlik', 'Jazoir delegatsiyasi Geologiya fanlari universitetiga tashrif buyurdi',
     'Delegatsiyaga Jazoir Xalq Demokratik Respublikasi Tog‘-kon sanoati vaziri Murad Hanifi boshchilik qildi.', 'Jazoir delegatsiyasi universitet rahbariyati bilan uchrashuvda'),
    ('2026-10-14', 'n-qalqon', (640, 427), 'Talabalar hayoti', '«Qalqon» jamoatchilik guruhi a’zolariga guvohnomalar topshirildi',
     '', ''),
    ('2026-10-07', 'n-museum', (640, 360), 'Jamiyat', 'Maktab o‘quvchilari Davlat geologiya muzeyiga tashrif buyurdi', '', ''),
    ('2026-10-07', 'n-sport', (640, 480), 'Sport', 'Chorshanba — sport kuni: talabalar o‘rtasida musobaqalar', '', ''),
]
ANN = [  # sana, yorliq, sarlavha
    ('2026-10-12', 'Tanlov', 'Talabalar uchun «Eng yaxshi kreativ g‘oya» respublika startap tanlovi e’lon qilindi'),
    ('2026-10-10', 'Tanlov', 'Tanlovda ishtirok etadigan nomzodlar taqdim etadigan hujjatlar'),
    ('2026-10-09', 'E’lon', '4-kurs kunduzgi va 5-kurs sirtqi bitiruvchi talabalar diqqatiga'),
]

def ddmm(d):
    y, m, dd = d.split('-')
    return f'{dd}.{m}.{y}'

def tag(label):
    return f'<span class="inline-block bg-deep px-2.5 py-1 text-xs font-semibold text-deep-fg">{e(label)}</span>'

def news_card(item, size):
    d, img, (w, h), rub, title, text, alt = item
    big = size == 'feature'
    src = f'assets/photos/{img}-{"1280" if big else "640"}.jpg'
    srcset = f' srcset="assets/photos/{img}-640.jpg 640w, assets/photos/{img}-1280.jpg 1280w" sizes="(min-width: 1024px) 45vw, 100vw"' if big else ''
    ratio = {'feature': 'aspect-[4/3]', 'wide': 'aspect-[16/9]', 'small': 'aspect-[4/3]'}[size]
    h3 = 'text-2xl sm:text-[1.75rem]' if big else ('text-xl' if size == 'wide' else 'text-lg')
    body = f'<p class="mt-3 text-fg-2">{e(text)}</p>' if text and size != 'small' else ''
    return (
        f'<article class="group relative flex h-full flex-col border border-line bg-surface">'
        f'<div class="relative"><img src="{src}"{srcset} alt="{e(alt)}" width="{w}" height="{h}" loading="lazy" class="{ratio} w-full bg-surface-3 object-cover">'
        f'<span class="absolute left-0 top-0">{tag(rub)}</span></div>'
        f'<div class="flex flex-1 flex-col p-5 {"sm:p-7" if big else ""}">'
        f'<h3 class="font-serif {h3} font-medium leading-snug"><a href="/news" class="text-fg underline decoration-line-strong decoration-1 underline-offset-[5px] after:absolute after:inset-0 group-hover:text-brand group-hover:decoration-brand">{e(title)}</a></h3>'
        f'{body}<p class="mt-auto pt-4 text-sm text-fg-3"><time datetime="{d}">{ddmm(d)}</time></p></div></article>')

def news():
    f, w, s1, s2 = NEWS
    return (f'<div class="lg:col-span-6">{news_card(f, "feature")}</div>'
            f'<div class="grid gap-5 sm:grid-cols-2 lg:col-span-6"><div class="sm:col-span-2">{news_card(w, "wide")}</div>{news_card(s1, "small")}{news_card(s2, "small")}</div>')

def announcements():
    return '\n      '.join(
        f'<li><a href="/elonlar" class="group flex h-full flex-col border border-line bg-surface p-6 hover:border-brand">'
        f'<span>{tag(t)}</span><span class="mt-4 block font-serif text-lg font-medium leading-snug text-fg underline decoration-line-strong decoration-1 underline-offset-[5px] group-hover:text-brand group-hover:decoration-brand">{e(title)}</span>'
        f'<time datetime="{d}" class="mt-auto pt-4 text-sm text-fg-3">{ddmm(d)}</time></a></li>' for d, t, title in ANN)

# ---------- Dasturlar. bands = litologiya ranglari (kichik kern namunasi) ----------
LITH = {
    'geo':   ['#8D8F86', '#C9C2AE', '#6F6A5E', '#D8CFB8', '#8D8F86', '#B9AE92'],
    'ore':   ['#5E5A52', '#C8A04A', '#4B4741', '#E3A92B', '#77706A', '#9C8A5E'],
    'oil':   ['#3E3A35', '#6B5C47', '#2C2925', '#8A7558', '#4A443C', '#5E5243'],
    'water': ['#7C9AA8', '#B7C8CC', '#5F7E8C', '#D3DDDE', '#7C9AA8', '#A5BCC2'],
    'mine':  ['#6E6259', '#A8836A', '#55493F', '#C9673E', '#7E7067', '#9B7B66'],
    'eco':   ['#6F8A64', '#B7C49A', '#4F6B48', '#D3D9B6', '#6F8A64', '#9DB083'],
    'geod':  ['#7E8794', '#C3C9D1', '#5F6876', '#DDE1E6', '#7E8794', '#A9B1BC'],
    'ai':    ['#3B4B6B', '#6FA2EA', '#2A3550', '#3B7DD8', '#4E5F82', '#8FB5EE'],
    'econ':  ['#7B6A5A', '#C4B39C', '#5E5043', '#D8CBB7', '#7B6A5A', '#A8957D'],
    'u':     ['#4D5A3C', '#9BD84A', '#3B4630', '#7CB82F', '#5A6847', '#B4D88A'],
    'joint': ['#6A2A33', '#B3263A', '#4B1E25', '#DB8159', '#7A3A42', '#E3A92B'],
}
WIDTHS = [18, 13, 16, 11, 19, 23]

def bands(key):
    stops, x = [], 0
    for c, w in zip(LITH[key], WIDTHS):
        stops.append(f'{c} {x}% {x + w}%'); x += w
    return 'linear-gradient(90deg,' + ','.join(stops) + ')'

PROGRAMS = [  # (daraja, nom, davomiylik, til/shakl, litologiya)
    (1, 'Geologiya', '4 yil', 'O‘zbek · kunduzgi', 'geo'),
    (1, 'Foydali qazilma konlari geologiyasi, qidiruv va razvedkasi', '4 yil', 'O‘zbek · kunduzgi', 'ore'),
    (1, 'Neft va gaz geologiyasi', '4 yil', 'O‘zbek · kunduzgi', 'oil'),
    (1, 'Gidrogeologiya va muhandislik geologiyasi', '4 yil', 'O‘zbek · kunduzgi', 'water'),
    (1, 'Geologiya qidiruv ishlari texnikasi va texnologiyasi', '4 yil', 'O‘zbek · kunduzgi', 'geo'),
    (1, 'Konchilik ishi', '4 yil', 'O‘zbek / rus · kunduzgi', 'mine'),
    (1, 'Geodeziya va geoinformatika', '4 yil', 'O‘zbek · kunduzgi', 'geod'),
    (1, 'Ekologiya va atrof-muhit muhofazasi', '4 yil', 'O‘zbek · kunduzgi', 'eco'),
    (1, 'Sun’iy intellekt', '4 yil', 'O‘zbek · kunduzgi', 'ai'),
    (1, 'Iqtisodiyot', '4 yil', 'O‘zbek · kunduzgi / kechki / masofaviy', 'econ'),
    (1, 'Menejment', '4 yil', 'O‘zbek · kunduzgi / kechki', 'econ'),
    (2, 'Geologiya', '2 yil', 'O‘zbek · kunduzgi', 'geo'),
    (2, 'Foydali qazilma konlari geologiyasi, qidiruv va razvedkasi', '2 yil', 'O‘zbek · kunduzgi', 'ore'),
    (2, 'Neft va gaz konlari geologiyasi, qidiruv va razvedkasi', '2 yil', 'O‘zbek · kunduzgi', 'oil'),
    (2, 'Gidrogeologiya va muhandislik geologiyasi', '2 yil', 'O‘zbek · kunduzgi', 'water'),
    (2, 'Noyob va radioaktiv metallar rudalarini qazib olish, boyitish va qayta ishlash texnologiyasi', '2 yil', 'O‘zbek · kunduzgi', 'u'),
    (2, 'Yerni masofadan zondlash va GAT-texnologiyalari', '2 yil', 'O‘zbek · kunduzgi / kechki', 'geod'),
    (3, 'GFU va M.V. Lomonosov nomidagi Moskva davlat universiteti', '2 + 2', 'Bakalavriat va magistratura · rus', 'joint'),
    (3, 'TU Bergakademie Freiberg va Montanuniversität Leoben', '2 yil', 'Magistratura · ingliz', 'joint'),
    (3, 'Tomsk davlat universiteti', '1 + 1', 'Magistratura · rus', 'joint'),
    (3, 'Belarus milliy texnika universiteti', '2 + 2', 'O‘zbek / rus', 'joint'),
    (3, 'Xitoy Geofanlar universiteti', '1 + 1', 'O‘zbek / ingliz', 'joint'),
]
LEVEL = {1: 'Bakalavriat', 2: 'Magistratura', 3: 'Qo‘shma dastur'}

def programs():
    out = []
    for lvl, name, dur, lang, lith in PROGRAMS:
        hid = '' if lvl == 1 else ' data-js-hidden'
        out.append(
            f'<li data-level="{lvl}" data-name="{e(name)}"{hid}><a href="/talimdasturlari" class="group flex h-full items-start justify-between gap-4 border-t border-line-strong py-5">'
            f'<span class="min-w-0"><span class="swatch" style="--bands:{bands(lith)}" aria-hidden="true"></span>'
            f'<span class="mt-3 block font-serif text-h3 font-medium text-fg group-hover:text-brand">{e(name)}</span>'
            f'<span class="mt-1 block text-sm text-fg-3">{LEVEL[lvl]} · {e(dur)} · {e(lang)}</span></span>'
            f'<span class="mt-7 shrink-0 text-brand transition-transform group-hover:translate-x-1">{ARROW}</span></a></li>')
    return '\n          '.join(out)

# ---------- Qabul bosqichlari (haqiqiy ketma-ketlik — raqamlar ma'noli) ----------
STEPS = [
    ('Yo‘nalishni tanlang', 'Kvotalar, kontrakt narxi va ta’lim tilini solishtiring.', '/talim_yonalishlari', 'Qabul kvotalari'),
    ('Onlayn ariza bering', 'Bakalavriat — my.uzbmb.uz. Magistratura — magistr.edu.uz, 5–25 iyun.', '/abituriyentlar_uchun_yoriqnoma', 'Abituriyent yo‘riqnomasi'),
    ('Imtihon topshiring', 'Test sinovi. Magistraturaga — B2 til sertifikati yoki IELTS 6.5.', '/test_natijalari', 'Test natijalari'),
    ('Shartnoma tuzing', 'Kontraktni kontrakt.edu.uz saytidan yuklab oling va to‘lang.', 'https://kontrakt.edu.uz/', 'kontrakt.edu.uz'),
]

def steps():
    return '\n      '.join(
        f'<li class="border-t border-deep-line pt-6">'
        f'<span class="font-serif text-5xl font-medium text-deep-acc" aria-hidden="true">{i + 1}</span>'
        f'<h3 class="mt-4 font-serif text-h3 font-medium text-deep-fg">{e(title)}</h3>'
        f'<p class="mt-2 text-deep-muted">{e(text)}</p>'
        f'<a href="{e(href)}" class="mt-3 inline-flex min-h-[44px] items-center gap-2 font-semibold text-deep-fg underline decoration-deep-acc underline-offset-[6px] hover:decoration-2">{e(link)} {link_icon(href)}</a></li>'
        for i, (title, text, href, link) in enumerate(STEPS))

# ---------- Konlar (SVG koordinatalari: Natural Earth 50m dan proyeksiya qilingan) ----------
DEPOSITS = [  # id, nom, ramz, mineral, korxona, x, y, rang
    ('muruntov', 'Muruntov', 'Au', 'Oltin', 'Navoiy kon-metallurgiya kombinati', 501.4, 310.8, '#8A6508'),
    ('olmaliq', 'Olmaliq', 'Cu', 'Mis, oltin', 'Olmaliq kon-metallurgiya kombinati', 795.1, 353.3, '#B5562D'),
    ('uchquduq', 'Uchquduq', 'U', 'Uran', '«Navoiyuran» davlat korxonasi', 441.9, 262.2, '#4A6E17'),
    ('gazli', 'Gazli', 'CH₄', 'Tabiiy gaz', '«O‘zbekneftgaz»', 435.5, 418.9, '#2F6DB5'),
    ('angren', 'Angren', 'C', 'Ko‘mir', '«O‘zbekko‘mir»', 825.4, 350.2, '#4A4F4C'),
    ('oqsoqota', 'Oqsoqota', 'P', 'Dala-o‘quv poligoni', 'Har yili talabalar amaliyoti', 817.2, 303.8, '#0E4A33'),
    ('kitob', 'Kitob', 'Pz', 'Geologik qo‘riqxona', 'Kitob geologiya milliy tabiat bog‘i', 635.4, 496.9, '#7A5A8C'),
]
GFU = (776.4, 324.7)

def dots():
    out = []
    for did, _, _, _, _, x, y, c in DEPOSITS:
        out.append(f'<g class="dep-dot" data-dep="{did}" transform="translate({x} {y})"><circle r="18" fill="{c}" opacity="0" class="dep-halo"/><circle r="8" fill="{c}" stroke-width="2.5" class="dep-core"/></g>')
    return '\n          '.join(out)

def deposits():
    out = []
    for i, (did, name, sym, mineral, org, x, y, c) in enumerate(DEPOSITS):
        dx, dy = x - GFU[0], y - GFU[1]
        cx, cy = GFU[0] + dx / 2, GFU[1] + dy / 2 - max(40, abs(dx) * 0.18)
        route = f'M{GFU[0]},{GFU[1]} Q{cx:.1f},{cy:.1f} {x},{y}'
        out.append(
            f'<li><button type="button" class="dep-item flex w-full min-h-[56px] items-center gap-4 border-t border-line px-1 py-2 text-left hover:bg-surface-2 aria-pressed:bg-surface-2" data-dep="{did}" data-route="{route}" aria-pressed="{"true" if i == 0 else "false"}">'
            f'<span class="grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm font-semibold text-white" style="background:{c}" aria-hidden="true">{e(sym)}</span>'
            f'<span class="min-w-0"><span class="block font-semibold text-fg">{e(name)} <span class="font-normal text-fg-3">· {e(mineral)}</span></span>'
            f'<span class="block text-sm text-fg-3">{e(org)}</span></span></button></li>')
    return '\n            '.join(out)

# ---------- Auditoriya ----------
WHO = [
    ('abt', 'whoAbt', 'Abituriyentlarga', [
        ('#dasturlar', 'Ta’lim yo‘nalishlari', '22 ta dastur'), ('/talim_yonalishlari', 'Qabul kvotalari', 'Grant va kontrakt o‘rinlari'),
        ("/to'lov_kontrakt_narxlari", 'To‘lov-kontrakt narxlari', '2026/2027 o‘quv yili'), ('/abituriyentlar_uchun_yoriqnoma', 'Abituriyent yo‘riqnomasi', 'Hujjatlar va muddatlar'),
        ('/test_natijalari', 'Test natijalari', 'Ichki imtihonlar'), ('/xalqaro_abituriyentlarga', 'Xorijiy fuqarolar qabuli', 'IELTS 5.5+ yoki suhbat'),
        ('/universitetgakirish_uchunqollanma', 'Video qo‘llanma', 'Kirish bosqichma-bosqich'), ('/abituriyentlar_aloqa_markazi', 'Aloqa markazi', 'Savolingizga javob')]),
    ('stu', 'whoStu', 'Talabalarga', [
        ('https://student.uzgeouniver.uz/dashboard/login', 'HEMIS Talaba', 'Baholar, davomat, GPA'), ('https://lms.unigeo.uz/', 'LMS Talaba', 'Kurslar va topshiriqlar'),
        ('/dars_jadvallari', 'Dars jadvali', 'Guruhlar bo‘yicha'), ('/nazorat_jadvali', 'Nazorat jadvali', 'Oraliq va yakuniy'),
        ('https://kontrakt.edu.uz/', 'Kontrakt shartnoma', 'kontrakt.edu.uz'), ('https://grand.unigeo.uz/', 'Grantni qayta taqsimlash', 'Ariza topshirish'),
        ('/stipendiyalar', 'Stipendiyalar', '2025/26 ro‘yxatlari'), ('/kerakli_hujjatlar', 'Kerakli hujjatlar', 'Ariza namunalari')]),
    ('stf', 'whoStf', 'Xodimlarga', [
        ('https://hemis.uzgeouniver.uz/dashboard/login', 'HEMIS O‘qituvchi', 'Jurnal va yuklama'), ('https://teacher.unigeo.uz/', 'LMS O‘qituvchi', 'Kurs materiallari'),
        ('https://edo.ijro.uz/welcome', 'Elektron hujjat aylanmasi', 'edo.ijro.uz'), ('https://pf.bimm.uz/', 'Portfolio', 'Ilmiy-pedagogik faoliyat'),
        ('https://vacancy.unigeo.uz/', 'Vakansiyalar', 'Ochiq lavozimlar'), ('/meyoriyhujjatlar', 'Me’yoriy hujjatlar', 'Nizom va buyruqlar')]),
    ('prt', 'whoPrt', 'Bitiruvchi va hamkorlarga', [
        ('https://student.uzgeouniver.uz/dashboard/diploma', 'Diplomni tekshirish', 'Ish beruvchilar uchun'), ('https://murojaat.unigeo.uz/', 'Onlayn murojaat', 'Rahbariyatga yozish'),
        ('/hamkor_universitetlar', 'Hamkor universitetlar', '12 mamlakat'), ('/akademik_almashinuv', 'Akademik almashinuv', 'Talaba va o‘qituvchilar'),
        ('/rekvizitlar', 'Rekvizitlar', 'Shartnomalar uchun'), ('/ilmiyfaoliyat', 'Ilmiy hamkorlik', 'Loyihalar va grantlar')]),
]

def who_tabs():
    out = []
    for i, (k, key, label, _) in enumerate(WHO):
        sel = i == 0
        tabindex = '' if sel else ' tabindex="-1"'
        out.append(
            f'<button role="tab" id="t-{k}" aria-controls="p-{k}" aria-selected="{str(sel).lower()}"{tabindex} '
            f'class="-mb-px min-h-[52px] whitespace-nowrap border-b-[3px] border-transparent px-1 font-semibold text-fg-3 hover:text-fg aria-selected:border-brand aria-selected:text-fg" data-i18n="{key}">{e(label)}</button>')
    return '\n        '.join(out)

def panels():
    out = []
    for i, (k, _, label, links) in enumerate(WHO):
        hid = ' data-js-hidden' if i else ''
        cards = []
        for h, t, sub in links:
            cards.append(
                f'<li><a href="{e(h)}" class="group flex min-h-[76px] items-center justify-between gap-3 border-t border-line py-4">'
                f'<span><span class="block font-semibold text-fg group-hover:text-brand">{e(t)}</span><span class="text-sm text-fg-3">{e(sub)}</span></span>'
                f'<span class="{"text-fg-3" if h.startswith("http") else "text-brand"}">{link_icon(h)}</span></a></li>')
        out.append(
            f'<div id="p-{k}" role="tabpanel" aria-labelledby="t-{k}" class="mt-8"{hid}>'
            f'<h3 class="sr-only">{e(label)}</h3><ul class="grid gap-x-8 sm:grid-cols-2 lg:grid-cols-4">{"".join(cards)}</ul></div>')
    return '\n    '.join(out)

# ---------- Dala bo'limi: dron videosi uchun joy ----------
# Dron videosi tayyor bo'lganda shu yerga yo'llarni yozing (16:9 yoki 21:9, 20–40 s, ovozsiz, ≤ 6 MB):
#   DRONE_VIDEO = {'webm': 'assets/video/oqsoqota.webm', 'mp4': 'assets/video/oqsoqota.mp4'}
# None bo'lsa — oddiy surat. Video faqat ko'rinish oynasiga kirganda yuklanadi (preload="none"),
# reduced-motion / Save-Data rejimida avtomatik o'ynamaydi; to'xtatish tugmasi bor (WCAG 2.2.2).
DRONE_VIDEO = None
FIELD_POSTER = 'assets/photos/field-1280.jpg'
FIELD_ALT = 'Talabalar Oqsoqota dala-o‘quv poligonida, tog‘ yonbag‘rida guruh bo‘lib'
FIELD_MEDIA_CLS = 'aspect-[4/3] w-full bg-deep-2 object-cover sm:aspect-[21/9]'

def field_media():
    if not DRONE_VIDEO:
        return (f'<img src="{FIELD_POSTER}" srcset="assets/photos/field-800.jpg 800w, {FIELD_POSTER} 1280w" '
                f'sizes="(min-width: 1320px) 1240px, 100vw" alt="{e(FIELD_ALT)}" width="1280" height="960" loading="lazy" '
                f'class="{FIELD_MEDIA_CLS}" style="object-position:50% 45%">')
    srcs = ''.join(f'<source data-src="{e(DRONE_VIDEO[t])}" type="video/{t}">' for t in ('webm', 'mp4') if t in DRONE_VIDEO)
    return (
        f'<div class="relative" data-drone>'
        f'<video class="{FIELD_MEDIA_CLS}" poster="{FIELD_POSTER}" muted loop playsinline preload="none" '
        f'width="1280" height="720" aria-label="{e(FIELD_ALT)} — dron videosi" data-i18n-aria="droneLabel">{srcs}</video>'
        f'<span class="drone-tag" aria-hidden="true" data-i18n="droneTag">Dron kamerasidan</span>'
        f'<button type="button" class="drone-btn" data-drone-toggle aria-pressed="false" aria-label="Videoni to‘xtatish" data-i18n-aria="vidPause">'
        f'<svg class="h-5 w-5" fill="currentColor" aria-hidden="true"><use href="#i-pause"/></svg></button></div>')

# ---------- FAQ (API: savol-javoblar, qisqartirilgan) ----------
FAQ = [
    ('Talabalar uchun yotoqxona bormi?', 'Ha. Zamonaviy yotoqxona kampus ichida, o‘quv binosidan 15 metr masofada joylashgan.'),
    ('Ta’lim qaysi tillarda olib boriladi?', 'O‘zbek, rus va ingliz tillarida. Har bir dastur tili yo‘nalishlar ro‘yxatida ko‘rsatilgan.'),
    ('Magistraturaga qanday kiraman?', 'Hujjatlar 5–25 iyun kunlari magistr.edu.uz platformasida onlayn topshiriladi. Asosiy mezonlar — bakalavr diplomi natijalari va kamida B2 darajadagi xorijiy til sertifikati (yoki IELTS 6.5).'),
    ('Xorijiy talabalar qanday qabul qilinadi?', 'Ariza, diplom, pasport, tibbiy ma’lumotnoma va til sertifikati topshiriladi. Sertifikat bo‘lmasa (IELTS kamida 5.5 yoki rus tili) — til testi yoki suhbat, so‘ng mutaxassislik bo‘yicha intervyu.'),
    ('Bitiruvchilar qayerda ishlaydi?', 'Tog‘-kon sanoati va geologiya vazirligi tizimida: Olmaliq va Navoiy kon-metallurgiya kombinatlari, «Navoiyuran», O‘zbekiston texnologik metallar kombinati, «O‘zbekneftgaz» va geologiya sohasidagi xorijiy kompaniyalar.'),
]

def faq():
    return '\n        '.join(
        f'<details class="group border-t border-line-strong"><summary class="flex min-h-[64px] items-center justify-between gap-4 py-4 font-serif text-lg font-medium text-fg sm:text-xl">{e(q)}'
        f'{icon("plus", "h-5 w-5 shrink-0 text-brand transition-transform group-open:rotate-45")}</summary>'
        f'<p class="max-w-prose pb-6 text-fg-2">{e(a)}</p></details>' for q, a in FAQ)


def main():
    t = (ROOT / 'src/index.template.html').read_text(encoding='utf-8')
    uzb = (ROOT / 'assets/uzb_path.txt').read_text(encoding='utf-8').strip()
    parts = {
        '<!--NAV-->': nav(), '<!--MOBILENAV-->': mobile_nav(), '<!--STRATA-->': strata(), '<!--STATS-->': stats(),
        '<!--NEWS-->': news(), '<!--ANN-->': announcements(), '<!--PROGRAMS-->': programs(), '<!--STEPS-->': steps(),
        '<!--DOTS-->': dots(), '<!--DEPOSITS-->': deposits(), '<!--WHOTABS-->': who_tabs(), '<!--PANELS-->': panels(),
        '<!--FAQ-->': faq(), '__UZB_PATH__': uzb,
        '<!--TOPO-->': contours(7, [(620, 260, 15, 34), (90, 820, 10, 40)], 'topo topo-live'),
        '<!--TOPO_STATIC-->': contours(3, [(700, 700, 14, 38)], 'topo'),
        '<!--FIELD_MEDIA-->': field_media(),
    }
    for k, v in parts.items():
        assert k in t, k
        t = t.replace(k, v)
    (ROOT / 'index.html').write_text(t, encoding='utf-8')
    print('index.html', len(t), 'bytes')


if __name__ == '__main__':
    main()
