#!/usr/bin/env python3
"""index.html ni src/index.template.html + quyidagi ma'lumotlardan yig'adi.

Ishga tushirish: python3 scripts/build_html.py   (keyin: npm run build)
Ma'lumotlar api.unigeo.uz/api/main/* dan olingan (2026-10-14 holati).
"""
from html import escape as e
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

CHEV = '<svg class="h-4 w-4 transition-transform" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><use href="#i-chev"/></svg>'
ARROW = '<svg class="h-5 w-5 shrink-0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><use href="#i-arrow"/></svg>'
EXT = '<span class="sr-only">(tashqi sayt)</span><svg class="h-5 w-5 shrink-0" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><use href="#i-ext"/></svg>'

# ---------- Menyu ----------
NAV = [
    ('nav-uni', 'navUni', 'Universitet', '', [
        ('/universitet_haqida', 'Universitet haqida'), ('/rektorat', 'Rahbariyat'),
        ('/structure', 'Tashkiliy tuzilma'), ('/Kengash', 'Kengash'),
        ('/meyoriyhujjatlar', 'Me’yoriy hujjatlar'), ('/universitet_ustavi', 'Universitet ustavi'),
        ('/moliyahisoboti', 'Moliyaviy hisobotlar'), ('/rekvizitlar', 'Rekvizitlar')]),
    ('nav-qabul', 'navAdm', 'Qabul', '', [
        ('#kern', 'Ta’lim yo‘nalishlari'), ('/talim_yonalishlari', 'Qabul kvotalari'),
        ("/to'lov_kontrakt_narxlari", 'To‘lov-kontrakt narxlari'), ('/test_natijalari', 'Test natijalari'),
        ('/abituriyentlar_uchun_yoriqnoma', 'Abituriyent yo‘riqnomasi'), ('/xalqaro_abituriyentlarga', 'Xorijiy fuqarolar qabuli')]),
    ('nav-talaba', 'navStud', 'Talabalar', '', [
        ('/dars_jadvallari', 'Dars jadvali'), ('/nazorat_jadvali', 'Nazorat jadvali'),
        ('/stipendiyalar', 'Stipendiyalar'), ('/kerakli_hujjatlar', 'Kerakli hujjatlar'),
        ('/talabalar_hayoti', 'Talabalar hayoti'), ('/iqtidorli_talabalar', 'Iqtidorli talabalar')]),
    ('nav-ilm', 'navSci', 'Ilm-fan', ' right-0 left-auto', [
        ('/ilmiyfaoliyat', 'Ilmiy faoliyat'), ('/ilmiy_konferensiyalar', 'Konferensiyalar'),
        ('/labaratoriya_xonalari', 'Laboratoriyalar'), ('#tuzilma', 'Kafedralar'),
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
            f'<li class="nav-item relative"><button type="button" class="nav-trigger inline-flex min-h-[44px] items-center gap-1 whitespace-nowrap rounded-full px-3 font-medium text-basalt-200 hover:text-white" aria-expanded="false" aria-controls="{pid}"><span data-i18n="{key}">{e(label)}</span>{CHEV}</button>'
            f'<div lang="uz" class="nav-panel{extra}" id="{pid}"><div class="grid grid-cols-2 gap-1">{items}</div></div></li>')
    return '\n        '.join(out)

def mobile_nav():
    out = []
    for _, _, label, _, links in NAV:
        items = ''.join(f'<a class="nav-link" href="{e(h)}"{" data-close" if h.startswith("#") else ""}>{e(t)}</a>' for h, t in links)
        out.append(f'<details class="group border-b border-basalt-700"><summary class="flex min-h-[52px] items-center justify-between px-3 font-semibold">{e(label)}<svg class="h-5 w-5 transition-transform group-open:rotate-180" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><use href="#i-chev"/></svg></summary><div class="pb-2 pl-2">{items}</div></details>')
    return '\n      '.join(out)

# ---------- Minerallar lentasi ----------
MINERALS = [('Au', 'oltin', 'text-gold-400'), ('Cu', 'mis', 'text-copper-400'), ('U', 'uran', 'text-uranium-400'),
            ('Ag', 'kumush', 'text-basalt-200'), ('W', 'volfram', 'text-lapis-400'), ('Mo', 'molibden', 'text-basalt-200'),
            ('Zn', 'rux', 'text-copper-400'), ('Pb', 'qo‘rg‘oshin', 'text-basalt-200'), ('H₂O', 'yer osti suvlari', 'text-malachite-300'),
            ('CH₄', 'tabiiy gaz', 'text-gold-300'), ('C', 'ko‘mir', 'text-basalt-200')]

def marquee():
    return ''.join(f'<span><b class="{c}">{s}</b> {e(n)}</span>' for s, n, c in MINERALS)

# ---------- Auditoriya ----------
WHO = [
    ('abt', 'whoAbt', 'Abituriyent', 'Ab', [
        ('#kern', 'Ta’lim yo‘nalishlari', '22 ta dastur'), ('/talim_yonalishlari', 'Qabul kvotalari', 'Grant va kontrakt o‘rinlari'),
        ("/to'lov_kontrakt_narxlari", 'To‘lov-kontrakt narxlari', '2026/2027 o‘quv yili'), ('/abituriyentlar_uchun_yoriqnoma', 'Abituriyent yo‘riqnomasi', 'Hujjatlar va muddatlar'),
        ('/test_natijalari', 'Test natijalari', 'Ichki imtihonlar'), ('/xalqaro_abituriyentlarga', 'Xorijiy fuqarolar qabuli', 'IELTS 5.5+ yoki suhbat'),
        ('/universitetgakirish_uchunqollanma', 'Video qo‘llanma', 'Kirish bosqichma-bosqich'), ('/abituriyentlar_aloqa_markazi', 'Aloqa markazi', 'Savolingizga javob')]),
    ('stu', 'whoStu', 'Talaba', 'Ta', [
        ('https://student.uzgeouniver.uz/dashboard/login', 'HEMIS Talaba', 'Baholar, davomat, GPA'), ('https://lms.unigeo.uz/', 'LMS Talaba', 'Kurslar va topshiriqlar'),
        ('/dars_jadvallari', 'Dars jadvali', 'Guruhlar bo‘yicha'), ('/nazorat_jadvali', 'Nazorat jadvali', 'Oraliq va yakuniy'),
        ('https://kontrakt.edu.uz/', 'Kontrakt shartnoma', 'kontrakt.edu.uz'), ('https://grand.unigeo.uz/', 'Grantni qayta taqsimlash', 'Ariza topshirish'),
        ('/stipendiyalar', 'Stipendiyalar', '2025/26 ro‘yxatlari'), ('/kerakli_hujjatlar', 'Kerakli hujjatlar', 'Ariza namunalari')]),
    ('stf', 'whoStf', 'Xodim', 'Xo', [
        ('https://hemis.uzgeouniver.uz/dashboard/login', 'HEMIS O‘qituvchi', 'Jurnal va yuklama'), ('https://teacher.unigeo.uz/', 'LMS O‘qituvchi', 'Kurs materiallari'),
        ('https://edo.ijro.uz/welcome', 'Elektron hujjat aylanmasi', 'edo.ijro.uz'), ('https://pf.bimm.uz/', 'Portfolio', 'Ilmiy-pedagogik faoliyat'),
        ('https://vacancy.unigeo.uz/', 'Vakansiyalar', 'Ochiq lavozimlar'), ('/meyoriyhujjatlar', 'Me’yoriy hujjatlar', 'Nizom va buyruqlar')]),
    ('prt', 'whoPrt', 'Bitiruvchi, hamkor', 'Hm', [
        ('https://student.uzgeouniver.uz/dashboard/diploma', 'Diplomni tekshirish', 'Ish beruvchilar uchun'), ('https://murojaat.unigeo.uz/', 'Onlayn murojaat', 'Rahbariyatga yozish'),
        ('/hamkor_universitetlar', 'Hamkor universitetlar', '12 mamlakat'), ('/akademik_almashinuv', 'Akademik almashinuv', 'Talaba va o‘qituvchilar'),
        ('/rekvizitlar', 'Rekvizitlar', 'Shartnomalar uchun'), ('/ilmiyfaoliyat', 'Ilmiy hamkorlik', 'Loyihalar va grantlar')]),
]

def who_tabs():
    out = []
    for i, (k, key, label, sym, _) in enumerate(WHO):
        sel = i == 0
        tabindex = '' if sel else ' tabindex="-1"'
        out.append(
            f'<button role="tab" id="t-{k}" aria-controls="p-{k}" aria-selected="{str(sel).lower()}"{tabindex} '
            f'class="group relative flex min-h-[128px] flex-col justify-between overflow-hidden rounded-2xl border border-basalt-600 bg-basalt-800/60 p-4 text-left text-white transition-colors hover:border-gold-400 aria-selected:border-gold-400 aria-selected:bg-gold-500 aria-selected:text-basalt-950 sm:p-5">'
            f'<span class="flex w-full items-start justify-between font-mono text-xs opacity-70" aria-hidden="true"><span>0{i+1}</span><span>{sym}</span></span>'
            f'<span class="font-display text-lg font-semibold sm:text-xl" data-i18n="{key}">{e(label)}</span></button>')
    return '\n      '.join(out)

def panels():
    out = []
    for i, (k, _, _, _, links) in enumerate(WHO):
        hid = ' data-js-hidden' if i else ''
        cards = []
        for h, t, sub in links:
            ext = h.startswith('http')
            cards.append(
                f'<a href="{e(h)}" class="group flex min-h-[76px] items-center justify-between gap-3 rounded-xl border border-basalt-700 bg-basalt-950/60 p-4 transition-colors hover:border-gold-400 hover:bg-basalt-800">'
                f'<span><span class="block font-semibold text-white">{e(t)}</span><span class="text-sm text-basalt-300">{e(sub)}</span></span>'
                f'<span class="{"text-basalt-400" if ext else "text-gold-400"} transition-transform group-hover:translate-x-1">{EXT if ext else ARROW}</span></a>')
        out.append(f'<div id="p-{k}" role="tabpanel" aria-labelledby="t-{k}" class="reveal mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"{hid}>{"".join(cards)}</div>')
    return '\n    '.join(out)

# ---------- Kernlar (dasturlar). bands = litologiya ranglari ----------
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
LEVEL = {1: 'Bakalavriat', 2: 'Magistratura', 3: 'Qo‘shma'}

def cores():
    out, n = [], {1: 0, 2: 0, 3: 0}
    for lvl, name, dur, lang, lith in PROGRAMS:
        n[lvl] += 1
        code = f'{"BMQ"[lvl-1]}-{n[lvl]:02d}'
        hid = '' if lvl == 1 else ' data-js-hidden'
        out.append(
            f'<li data-level="{lvl}"{hid}><a href="/talimdasturlari" class="core-slot grid items-center gap-x-5 gap-y-2 rounded-xl px-2 py-2 hover:bg-black/20 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">'
            f'<span class="min-w-0"><span class="font-mono text-[11px] uppercase tracking-widest text-[#E6D3B8]">{code} · {LEVEL[lvl]} · {e(dur)}</span>'
            f'<span class="block font-display text-base font-semibold leading-snug text-white sm:text-lg">{e(name)}</span>'
            f'<span class="block text-sm text-[#D9C7AE]">{e(lang)}</span></span>'
            f'<span class="core block h-7 sm:h-9" style="--bands:{bands(lith)}" aria-hidden="true"></span></a></li>')
    return '\n        '.join(out)

# ---------- Qabul bosqichlari ----------
STEPS = [
    ('Razvedka', 'Yo‘nalishni tanlang', 'Kvotalar, kontrakt narxi va ta’lim tilini solishtiring.', '/talim_yonalishlari', 'Qabul kvotalari'),
    ('Burg‘ilash', 'Onlayn ariza bering', 'Bakalavriat — my.uzbmb.uz. Magistratura — magistr.edu.uz, 5–25 iyun.', '/abituriyentlar_uchun_yoriqnoma', 'Yo‘riqnoma'),
    ('Namuna olish', 'Imtihon topshiring', 'Test sinovi. Magistraturaga — B2 til sertifikati yoki IELTS 6.5.', '/test_natijalari', 'Test natijalari'),
    ('Kon ochildi', 'Shartnoma tuzing', 'Kontraktni kontrakt.edu.uz’dan yuklab oling va to‘lang.', 'https://kontrakt.edu.uz/', 'kontrakt.edu.uz'),
]

def steps():
    out = []
    for i, (tag, title, text, href, link) in enumerate(STEPS):
        last = i == len(STEPS) - 1
        line = '' if last else '<span class="absolute left-[21px] top-12 h-[calc(100%+1rem)] w-[2px] bg-[repeating-linear-gradient(180deg,#E3A92B_0_8px,transparent_8px_14px)] lg:left-14 lg:top-[21px] lg:h-[2px] lg:w-[calc(100%-2.5rem)] lg:bg-[repeating-linear-gradient(90deg,#E3A92B_0_8px,transparent_8px_14px)]" aria-hidden="true"></span>'
        dot = 'bg-gold-500 text-basalt-950' if i == 0 else 'border-2 border-gold-500 bg-basalt-900 text-gold-300'
        icon = EXT.replace('h-5 w-5', 'h-4 w-4') if href.startswith('http') else ARROW.replace('h-5 w-5', 'h-4 w-4')
        out.append(
            f'<li class="relative flex gap-5 lg:block">{line}'
            f'<span class="relative z-10 grid h-11 w-11 shrink-0 place-items-center rounded-full font-mono text-sm font-medium {dot}">0{i+1}</span>'
            f'<div class="lg:mt-6"><p class="font-mono text-xs uppercase tracking-widest text-basalt-400">{e(tag)}</p>'
            f'<h3 class="mt-1 font-display text-xl font-semibold text-white">{e(title)}</h3>'
            f'<p class="mt-2 text-basalt-300">{e(text)}</p>'
            f'<a href="{e(href)}" class="mt-2 inline-flex min-h-[44px] items-center gap-1.5 font-semibold text-gold-300 hover:text-gold-400">{e(link)} {icon}</a></div></li>')
    return '\n      '.join(out)

# ---------- Konlar (SVG koordinatalari: scripts tomonidan Natural Earth 50m dan proyeksiya qilingan) ----------
DEPOSITS = [  # id, nom, ramz, mineral, korxona, x, y, rang
    ('muruntov', 'Muruntov', 'Au', 'Oltin', 'Navoiy kon-metallurgiya kombinati', 501.4, 310.8, '#E3A92B'),
    ('olmaliq', 'Olmaliq', 'Cu', 'Mis, oltin', 'Olmaliq kon-metallurgiya kombinati', 795.1, 353.3, '#DB8159'),
    ('uchquduq', 'Uchquduq', 'U', 'Uran', '«Navoiyuran» davlat korxonasi', 441.9, 262.2, '#9BD84A'),
    ('gazli', 'Gazli', 'CH₄', 'Tabiiy gaz', '«O‘zbekneftgaz»', 435.5, 418.9, '#6FA2EA'),
    ('angren', 'Angren', 'C', 'Ko‘mir', '«O‘zbekko‘mir»', 825.4, 350.2, '#C9D2CC'),
    ('oqsoqota', 'Oqsoqota', '⛏', 'Dala-o‘quv poligoni', 'Har yili talabalar amaliyoti', 817.2, 303.8, '#7FD3A8'),
    ('kitob', 'Kitob', 'Pz', 'Geologik qo‘riqxona', 'Kitob geologiya milliy tabiat bog‘i', 635.4, 496.9, '#C4CBC1'),
]
GFU = (776.4, 324.7)

def dots():
    out = []
    for did, name, sym, _, _, x, y, c in DEPOSITS:
        out.append(f'<g class="dep-dot" data-dep="{did}" transform="translate({x} {y})"><circle r="16" fill="{c}" opacity="0" class="dep-halo"/><circle r="7" fill="{c}" stroke="#0A0E0C" stroke-width="2.5"/></g>')
    return '\n          '.join(out)

def deposits():
    out = []
    for i, (did, name, sym, mineral, org, x, y, c) in enumerate(DEPOSITS):
        dx, dy = x - GFU[0], y - GFU[1]
        # kontur qiyshiq chiziq — "dala marshruti"
        cx, cy = GFU[0] + dx / 2, GFU[1] + dy / 2 - max(40, abs(dx) * 0.18)
        route = f'M{GFU[0]},{GFU[1]} Q{cx:.1f},{cy:.1f} {x},{y}'
        sym_html = '<svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.75" aria-hidden="true"><use href="#i-drill"/></svg>' if sym == '⛏' else e(sym)
        out.append(
            f'<li><button type="button" class="dep-item flex w-full min-h-[60px] items-center gap-4 rounded-xl border border-basalt-700 bg-basalt-950/60 px-4 py-2 text-left transition-colors hover:border-[color:var(--c)] aria-pressed:border-[color:var(--c)] aria-pressed:bg-basalt-900" style="--c:{c}" data-dep="{did}" data-route="{route}" aria-pressed="{"true" if i == 0 else "false"}">'
            f'<span class="grid h-10 w-10 shrink-0 place-items-center rounded-lg font-mono text-sm font-medium text-basalt-950" style="background:{c}">{sym_html}</span>'
            f'<span class="min-w-0"><span class="block font-semibold text-white">{e(name)} <span class="font-normal text-basalt-300">· {e(mineral)}</span></span>'
            f'<span class="block text-sm text-basalt-300">{e(org)}</span></span></button></li>')
    return '\n        '.join(out)

# ---------- Karotaj ko'rsatkichlari (API: asosiy-korsatkichlar) ----------
STATS = [('Talabalar', 2094), ('Ilmiy xodimlar', 500), ('Professorlar', 121), ('Ta’lim yo‘nalishlari', 22), ('Hamkor mamlakatlar', 12), ('Ilmiy-tadqiqot institutlari', 5)]

def fmt_num(v):
    return f'{v:,}'.replace(',', '\u00a0')  # JS count-up bilan bir xil (NBSP)

def stats():
    return '\n          '.join(
        f'<div class="py-4"><dt class="font-mono text-xs uppercase tracking-widest text-basalt-600">{e(t)}</dt>'
        f'<dd class="font-display text-4xl font-semibold tabular-nums sm:text-5xl"><span class="count" data-to="{v}">{fmt_num(v)}</span></dd></div>'
        for t, v in STATS)

# ---------- Yangiliklar ----------
NEWS = [
    ('2026-10-14', 'news_1791947533_0_2ca515.jpg', '«Qalqon» jamoatchilik guruhi a’zolariga guvohnomalar topshirildi'),
    ('2026-10-07', 'news_1791376731_6_7ede58.jpg', 'Maktab o‘quvchilari Davlat geologiya muzeyiga tashrif buyurdi'),
    ('2026-10-06', 'news_1791287420_0_919cc9.jpg', 'Jazoir delegatsiyasi Geologiya fanlari universitetiga tashrif buyurdi'),
]

def news():
    out = []
    for d, img, title in NEWS:
        y, m, dd = d.split('-')
        out.append(
            f'<article class="reveal group relative flex gap-4 rounded-2xl bg-white p-4 ring-1 ring-limestone-200 transition-shadow hover:shadow-lg lg:col-span-5">'
            f'<img src="https://api.unigeo.uz/media/news_images/{img}" alt="" width="112" height="112" loading="lazy" class="h-24 w-24 shrink-0 rounded-xl bg-limestone-200 object-cover sm:h-28 sm:w-28">'
            f'<div><p class="font-mono text-xs text-basalt-600"><time datetime="{d}">{dd}.{m}.{y}</time></p>'
            f'<h3 class="mt-1 font-semibold leading-snug"><a href="/news" class="after:absolute after:inset-0 group-hover:text-lapis-700">{e(title)}</a></h3></div></article>')
    return '\n      '.join(out)

# ---------- FAQ (API: savol-javoblar, qisqartirilgan) ----------
FAQ = [
    ('Talabalar uchun yotoqxona bormi?', 'Ha. Zamonaviy yotoqxona kampus ichida, o‘quv binosidan 15 metr masofada joylashgan.'),
    ('Ta’lim qaysi tillarda olib boriladi?', 'O‘zbek, rus va ingliz tillarida. Har bir dastur tili kern yorlig‘ida ko‘rsatilgan.'),
    ('Magistraturaga qanday kiraman?', 'Hujjatlar 5–25 iyun kunlari magistr.edu.uz platformasida onlayn topshiriladi. Asosiy mezonlar — bakalavr diplomi natijalari va kamida B2 darajadagi xorijiy til sertifikati (yoki IELTS 6.5).'),
    ('Xorijiy talabalar qanday qabul qilinadi?', 'Ariza, diplom, pasport, tibbiy ma’lumotnoma va til sertifikati topshiriladi. Sertifikat bo‘lmasa (IELTS kamida 5.5 yoki rus tili) — til testi yoki suhbat, so‘ng mutaxassislik bo‘yicha intervyu.'),
    ('Bitiruvchilar qayerda ishlaydi?', 'Tog‘-kon sanoati va geologiya vazirligi tizimida: Olmaliq va Navoiy kon-metallurgiya kombinatlari, «Navoiyuran», O‘zbekiston texnologik metallar kombinati, «O‘zbekneftgaz» va geologiya sohasidagi xorijiy kompaniyalar.'),
]

def faq():
    return '\n        '.join(
        f'<details class="group rounded-xl bg-white ring-1 ring-limestone-200 open:shadow-md"><summary class="flex min-h-[60px] items-center justify-between gap-4 px-5 py-3 font-semibold">{e(q)}'
        f'<svg class="h-5 w-5 shrink-0 text-lapis-700 transition-transform group-open:rotate-45" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><use href="#i-plus"/></svg></summary>'
        f'<p class="max-w-prose px-5 pb-5 text-basalt-700">{e(a)}</p></details>' for q, a in FAQ)


def main():
    t = (ROOT / 'src/index.template.html').read_text(encoding='utf-8')
    uzb = (ROOT / 'assets/uzb_path.txt').read_text(encoding='utf-8').strip()
    parts = {
        '<!--NAV-->': nav(), '<!--MOBILENAV-->': mobile_nav(), '<!--MARQUEE-->': marquee(),
        '<!--WHOTABS-->': who_tabs(), '<!--PANELS-->': panels(), '<!--CORES-->': cores(), '<!--STEPS-->': steps(),
        '<!--DOTS-->': dots(), '<!--DEPOSITS-->': deposits(), '<!--STATS-->': stats(), '<!--NEWS-->': news(), '<!--FAQ-->': faq(),
        '__UZB_PATH__': uzb,
    }
    for k, v in parts.items():
        assert k in t, k
        t = t.replace(k, v)
    (ROOT / 'index.html').write_text(t, encoding='utf-8')
    print('index.html', len(t), 'bytes')


if __name__ == '__main__':
    main()
