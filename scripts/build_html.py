#!/usr/bin/env python3
"""index.html va news.html sahifalarini src/ shablonlaridan yig'adi.

Ishga tushirish: npm run build   (= shu skript + Tailwind CSS)
Ma'lumotlar api.unigeo.uz/api/main/* va rasmiy unigeo.uz manbalariga asoslangan.
"""
from html import escape as e
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parent.parent


def icon(name, cls='h-4 w-4', sw='2'):
    return (
        f'<svg class="{cls}" fill="none" stroke="currentColor" stroke-width="{sw}" '
        f'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><use href="#i-{name}"/></svg>'
    )


CHEV = icon('chev', 'h-4 w-4 transition-transform duration-150')
ARROW = icon('arrow')
EXT = '<span class="sr-only" data-i18n="extSite">(tashqi sayt)</span>' + icon('ext', 'h-4 w-4', '1.75')


def link_icon(href):
    return EXT if href.startswith('http') else ARROW


# ---------- Global Navigation (6 top-level items + 1-line mega-menu helper descriptions) ----------
NAV = [
    ('nav-abituriyent', 'navAdm', 'Abituriyentlarga', '', [
        ('#dasturlar', 'nAdmProgs', 'Ta’lim yo‘nalishlari', 'nAdmProgsD', 'Bakalavriat va magistratura mutaxassisliklari'),
        ('/talim_yonalishlari', 'nAdmQuotas', 'Qabul kvotalari', 'nAdmQuotasD', 'Davlat granti va kontrakt o‘rinlari'),
        ("/to'lov_kontrakt_narxlari", 'nAdmFees', 'Kontrakt narxlari', 'nAdmFeesD', 'O‘quv yili uchun to‘lov-kontrakt miqdorlari'),
        ('/abituriyentlar_uchun_yoriqnoma', 'nAdmGuide', 'Qabul yo‘riqnomasi', 'nAdmGuideD', 'Hujjat topshirish bosqichlari va muddatlari'),
        ('/test_natijalari', 'nAdmTests', 'Test natijalari', 'nAdmTestsD', 'Kirish imtihonlari va o‘tish ballari'),
        ('/xalqaro_abituriyentlarga', 'nAdmIntl', 'Xorijiy abituriyentlar', 'nAdmIntlD', 'Chet el fuqarolari uchun qabul tartibi'),
    ]),
    ('nav-talim', 'navEdu', 'Ta’lim', '', [
        ('#dasturlar', 'nEduBach', 'Bakalavriat', 'nEduBachD', '11 ta ixtisoslashtirilgan bakalavriat dasturi'),
        ('#dasturlar', 'nEduMast', 'Magistratura', 'nEduMastD', '6 ta chuqurlashtirilgan ilmiy mutaxassislik'),
        ('#dasturlar', 'nEduJoint', 'Qo‘shma dasturlar', 'nEduJointD', 'Xorijiy hamkor oliygohlar bilan 5 ta dastur'),
        ('/dars_jadvallari', 'nStuSchedule', 'Dars jadvali', 'nStuScheduleD', 'Fakultet va guruhlar haftalik jadvali'),
        ('/nazorat_jadvali', 'nStuExams', 'Nazorat jadvali', 'nStuExamsD', 'Oraliq va yakuniy attestatsiya sanalari'),
        ('https://lms.unigeo.uz/', 'nStuLms', 'LMS platformasi', 'nStuLmsD', 'Elektron kurslar va o‘quv materiallari'),
        ('/stipendiyalar', 'nStuGrants', 'Stipendiyalar', 'nStuGrantsD', 'Davlat va nomdor stipendiyalar tanlovlari'),
        ('/kerakli_hujjatlar', 'nStuDocs', 'Kerakli hujjatlar', 'nStuDocsD', 'Talabalar uchun arizalar va namunalar'),
    ]),
    ('nav-ilm', 'navSci', 'Ilm-fan', '', [
        ('/ilmiyfaoliyat', 'nSciActivity', 'Ilmiy faoliyat', 'nSciActivityD', 'Fundamental loyihalar, grantlar va doktorantura'),
        ('/structure', 'nSciInstitutes', 'Tadqiqot institutlari', 'nSciInstitutesD', '5 ta ixtisoslashgan ilmiy-tadqiqot instituti'),
        ('/labaratoriya_xonalari', 'nSciLabs', 'Laboratoriyalar', 'nSciLabsD', 'Geokimyo, petrologiya va tahlil markazlari'),
        ('#ilm-fan', 'nSciDepts', 'Kafedralar', 'nSciDeptsD', '6 ta mutaxassislik kafedrasi faoliyati'),
        ('/ilmiy_konferensiyalar', 'nSciConf', 'Konferensiyalar', 'nSciConfD', 'Xalqaro anjumanlar va ilmiy to‘plamlar'),
        ('/dala_poligoni', 'nUniField', 'Oqsoqota poligoni', 'nUniFieldD', 'Tog‘ hududidagi dala-o‘quv va tadqiqot bazasi'),
        ('/brb', 'nSciSdg', 'Barqaror rivojlanish', 'nSciSdgD', 'Ekologik geologiya va yashil tashabbuslar'),
    ]),
    ('nav-uni', 'navUni', 'Universitet', ' nav-panel--right', [
        ('/universitet_haqida', 'nUniAbout', 'Universitet haqida', 'nUniAboutD', 'Tarix, missiya va strategik maqsadlar'),
        ('/rektorat', 'nUniLeadership', 'Rahbariyat', 'nUniLeadershipD', 'Rektorat va prorektorlar qabul kunlari'),
        ('/structure', 'nUniStruct', 'Tashkiliy tuzilma', 'nUniStructD', 'Fakultetlar, bo‘limlar va institutlar'),
        ('/Kengash', 'nUniCouncil', 'Ilmiy kengash', 'nUniCouncilD', 'Kengash qarorlari va dissertatsiya himoyalari'),
        ('/meyoriyhujjatlar', 'nUniDocs', 'Me’yoriy hujjatlar', 'nUniDocsD', 'Nizomlar, qarorlar va ichki tartib'),
        ('/moliyahisoboti', 'nUniFinance', 'Moliyaviy hisobotlar', 'nUniFinanceD', 'Ochiq budjet va moliyaviy shaffoflik'),
        ('https://vacancy.unigeo.uz/', 'nStuVacancy', 'Vakansiyalar', 'nStuVacancyD', 'Professor-o‘qituvchi va xodimlar uchun o‘rinlar'),
        ('/savollar', 'nUniFaq', 'Savol-javoblar', 'nUniFaqD', 'Qabul, yotoqxona va o‘qish bo‘yicha javoblar'),
    ]),
    ('nav-xalqaro', 'navIntl', 'Xalqaro aloqalar', ' nav-panel--right', [
        ('/hamkor_universitetlar', 'nIntlPartners', 'Hamkor universitetlar', 'nIntlPartnersD', '20 ta yetakchi xorijiy oliygoh bilan hamkorlik'),
        ('/akademik_almashinuv', 'nIntlExchange', 'Akademik almashinuv', 'nIntlExchangeD', 'Talaba va tadqiqotchilar stajirovka dasturlari'),
        ('/xalqaro_faoliyat', 'nIntlActivity', 'Xalqaro loyihalar', 'nIntlActivityD', 'Global grantlar va qo‘shma ekspeditsiyalar'),
        ('/xalqaro_oqituvchilar', 'nIntlFaculty', 'Xorijiy professorlar', 'nIntlFacultyD', 'Taklif etilgan xalqaro ekspertlar ma’ruzalari'),
        ('/yozgi_maktablar', 'nIntlSummer', 'Yozgi maktablar', 'nIntlSummerD', 'Xalqaro geologik dala maktablari'),
        ('/mahalliy_hamkorlik', 'nIntlLocal', 'Sanoat hamkorligi', 'nIntlLocalD', 'Kon-metallurgiya va neft-gaz korxonalari bilan aloqa'),
    ]),
]


def nav():
    out = []
    for pid, key, label, extra, links in NAV:
        items = ''.join(
            f'<a class="nav-link" href="{e(h)}">'
            f'<span class="min-w-0 flex-1">'
            f'<span class="nav-link-title" data-i18n="{e(lk)}">{e(t)}</span>'
            f'<span class="mt-0.5 block text-sm leading-snug text-fg-3" data-i18n="{e(dk)}">{e(desc)}</span>'
            f'</span>'
            f'{icon("arrow", "nav-link-arrow")}'
            f'</a>'
            for h, lk, t, dk, desc in links
        )
        out.append(
            f'<li class="nav-item" data-open="false">'
            f'<button type="button" class="nav-trigger" aria-expanded="false" aria-controls="{pid}">'
            f'<span data-i18n="{key}">{e(label)}</span>{CHEV}</button>'
            f'<div class="nav-panel{extra}" id="{pid}"><div class="grid grid-cols-2 gap-1.5">{items}</div></div>'
            f'</li>'
        )
    return '\n        '.join(out)


def mobile_nav():
    out = []
    for _, key, label, _, links in NAV:
        items = ''.join(
            f'<a class="nav-link" href="{e(h)}" data-i18n="{e(lk)}"{" data-close" if h.startswith("#") else ""}>{e(t)}</a>'
            for h, lk, t, _, _ in links
        )
        out.append(
            f'<details class="group border-b border-line">'
            f'<summary class="flex min-h-[52px] items-center justify-between px-3 font-semibold text-fg">'
            f'<span data-i18n="{key}">{e(label)}</span>'
            f'{icon("chev", "h-5 w-5 text-fg-3 transition-transform group-open:rotate-180")}'
            f'</summary><div class="pb-2 pl-2">{items}</div></details>'
        )
    return '\n      '.join(out)


# ---------- Equal-Priority Audience Gateway (4 interactive rows + visual photo stage) ----------
AUDIENCE_CARDS = [
    (
        'aud-adm',
        'grad',
        'assets/photos/minerals-1600.jpg',
        'assets/photos/minerals-800.jpg',
        'audAdmTag', 'Abituriyentlarga',
        'audAdmDesc', 'Zamonaviy laboratoriyalarda tahsil oling, tog‘ ekspeditsiyalarida qatnashing va talabgir muhandis-geolog kasbini egallang.',
        '/talim_yonalishlari', 'audAdmCta', 'Hujjat topshirish tartibi',
        [
            ('#dasturlar', 'nEduTracks', 'Bakalavriat va magistratura'),
            ('/talim_yonalishlari', 'nAdmComm', 'Qabul kvotalari va muddatlar'),
            ('/test_natijalari', 'nAdmScores', 'O‘tish ballari va natijalar'),
            ("/to'lov_kontrakt_narxlari", 'nAdmGrants', 'Grantlar va kontrakt narxlari'),
        ],
    ),
    (
        'aud-sci',
        'flask',
        'assets/photos/lab-1600.jpg',
        'assets/photos/lab-800.jpg',
        'audSciTag', 'Ilm-fan va tadqiqotlar',
        'audSciDesc', 'Mineral resurslarni bashoratlash, geologik xaritalash, xalqaro ilmiy grantlar va nufuzli nashrlarni birlashtiruvchi tadqiqot muhiti.',
        '#ilm-fan', 'audSciCta', 'Tadqiqotlar bilan tanishish',
        [
            ('/structure', 'nSciInstitutes', 'Ilmiy-tadqiqot institutlari'),
            ('/labaratoriya_xonalari', 'nSciGeoLabs', 'Geologik laboratoriyalar'),
            ('/dala_poligoni', 'nSciExpeditions', 'Ekspeditsiyalar va dala poligoni'),
            ('/ilmiy_konferensiyalar', 'nSciJournals', 'Ilmiy jurnallar va konferensiyalar'),
        ],
    ),
    (
        'aud-stu',
        'book',
        'assets/photos/reading-1600.jpg',
        'assets/photos/reading-800.jpg',
        'audStuTag', 'Talaba va o‘qituvchilarga',
        'audStuDesc', 'HEMIS tizimi, elektron kutubxona, dars jadvallari va akademik almashinuv dasturlariga bir zumda tezkor kirish.',
        '/hemis', 'audStuCta', 'HEMIS tizimiga kirish',
        [
            ('/hemis', 'nStuHemisSys', 'HEMIS axborot tizimi'),
            ('/elektron-kutubxona', 'nStuLib', 'Elektron kutubxona'),
            ('/dars_jadvallari', 'nStuSchedule', 'Dars jadvali'),
            ('/stipendiyalar', 'nStuGrants', 'Stipendiyalar'),
        ],
    ),
    (
        'aud-intl',
        'globe',
        'assets/photos/n-algeria-1280.jpg',
        'assets/photos/n-algeria-640.jpg',
        'audIntlTag', 'Xalqaro hamkorlik',
        'audIntlDesc', 'Xorijiy hamkor universitetlar bilan qo‘shma dasturlar, xalqaro geologiya forumlari va akademik almashinuv loyihalari.',
        '/hamkor_universitetlar', 'audIntlCta', 'Hamkorlik dasturlarini ko‘rish',
        [
            ('/xalqaro_faoliyat', 'nIntlProjects', 'Xalqaro loyihalar'),
            ('/hamkor_universitetlar', 'nIntlPartners', 'Hamkor universitetlar'),
            ('#ilm-fan', 'nUniFaculties', 'Fakultetlar va kafedralar'),
            ('/akademik_almashinuv', 'nIntlExchange', 'Akademik almashinuv'),
        ],
    ),
]


def audience_cards():
    out = []
    arrow_ne = '<svg viewBox="0 0 24 24" class="h-4 w-4 shrink-0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>'
    for idx, (cid, ic, img_full, img_thumb, tk, tag, dk, desc, cta_href, cta_k, cta_t, links) in enumerate(AUDIENCE_CARDS, 1):
        pills = ''.join(
            f'<a href="{e(lh)}" class="inline-flex items-center rounded-full border border-white/20 bg-white/[0.06] px-4 py-1.5 text-[0.875rem] font-medium text-white/90 backdrop-blur-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-deep-acc/80 hover:bg-white/15 hover:text-white sm:text-[0.9375rem]">'
            f'<span data-i18n="{e(lk)}">{e(lt)}</span></a>'
            for lh, lk, lt in links
        )
        out.append(
            f'<article id="{cid}" data-aud-row data-reveal style="--stagger:{idx - 1}" '
            f'class="aud-editorial-row group relative grid items-start gap-6 py-8 md:grid-cols-12 md:gap-8 md:py-10 lg:py-12">'
            f'<div class="relative z-10 flex items-center gap-3 md:col-span-1 md:pt-1.5">'
            f'<span class="font-mono text-base font-medium tracking-wider text-white/55 tabular-nums transition-all duration-300 group-hover:translate-x-1 group-hover:text-deep-acc sm:text-lg">{idx:02d}</span>'
            f'</div>'
            f'<div class="relative z-10 md:col-span-7 lg:pr-6">'
            f'<h3 data-f="tag" class="font-serif text-[1.625rem] font-medium leading-tight text-white transition-transform duration-300 ease-out group-hover:translate-x-2 sm:text-[1.875rem] lg:text-[2.125rem]" data-i18n="{tk}">{e(tag)}</h3>'
            f'<p data-f="desc" class="mt-3 max-w-xl text-[0.96875rem] leading-relaxed text-white/75 transition-colors duration-300 group-hover:text-white/90 sm:text-[1.0625rem]" data-i18n="{dk}">{e(desc)}</p>'
            f'<div class="mt-5 flex flex-wrap gap-2.5">{pills}</div>'
            f'<div class="mt-6">'
            f'<a data-f="cta" href="{e(cta_href)}" class="group/cta inline-flex min-h-[44px] items-center gap-2 text-[0.96875rem] font-semibold text-white underline decoration-white/35 underline-offset-4 transition-colors duration-200 hover:text-deep-acc hover:decoration-deep-acc sm:text-base">'
            f'<span data-i18n="{cta_k}">{e(cta_t)}</span>'
            f'<span class="transition-transform duration-200 group-hover/cta:translate-x-1.5">{ARROW}</span></a>'
            f'</div>'
            f'</div>'
            f'<div class="relative z-10 md:col-span-4">'
            f'<a href="{e(cta_href)}" aria-hidden="true" tabindex="-1" class="aud-thumb-wrap relative block aspect-[4/3] w-full overflow-hidden rounded-xl border border-white/15 bg-deep-3 shadow-lg">'
            f'<div class="parallax-frame h-full w-full" data-parallax="16">'
            f'<img src="{e(img_full)}" alt="" loading="lazy" decoding="async" class="aud-thumb-img h-full w-full object-cover" />'
            f'</div>'
            f'<div class="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"></div>'
            f'<span class="pointer-events-none absolute bottom-3 right-3 inline-flex h-9 w-9 translate-y-2 items-center justify-center rounded-full border border-white/25 bg-deep-3/80 text-white opacity-0 backdrop-blur-md transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">{arrow_ne}</span>'
            f'</a>'
            f'</div>'
            f'</article>'
        )
    return '\n      '.join(out)


# ---------- Academic Programs 4-Tab Showcase (Bakalavriat, Magistratura, Doktorantura, Qo'shma dasturlar) ----------
PROGRAMS = {
    'bach': [
        ('pgB1', 'minerals', (800, 1600), '50% 55%', 'pgB1Meta', '4 yil · O‘z / Ru',
         'pgB1Title', 'Geologiya va foydali qazilmalar',
         'pgB1Desc', 'Yer qobig‘i tuzilishi, ruda konlarini izlash, baholash va geokimyoviy tahlil usullari.',
         '/talimdasturlari', 'pgGo', 'Batafsil ko‘rish'),
        ('pgB2', 'n-algeria', (640, 1280), '50% 40%', 'pgB2Meta', '4 yil · O‘z / Ru',
         'pgB2Title', 'Neft va gaz geologiyasi',
         'pgB2Desc', 'Uglevodorod qatlamlarini 3D modellashtirish, quduq geofizikasi va konlarni o‘zlashtirish.',
         '/talimdasturlari', 'pgGo', 'Batafsil ko‘rish'),
        ('pgB3', 'field', (800, 1280), '50% 45%', 'pgB3Meta', '4 yil · O‘z / Ru',
         'pgB3Title', 'Gidrogeologiya va muhandislik geologiyasi',
         'pgB3Desc', 'Yer osti suv resurslarini boshqarish, seysmik xavfsizlik va ekologik monitoring.',
         '/talimdasturlari', 'pgGo', 'Batafsil ko‘rish'),
        ('pgB4', 'library', (800, 1600), '50% 50%', 'pgB4Meta', '4 yil · O‘z / En',
         'pgB4Title', 'Raqamli geologiya va GAT',
         'pgB4Desc', 'Aerokosmik zondlash, geoinformatsion xaritalash va konlarni raqamli prognozlash.',
         '/talimdasturlari', 'pgGo', 'Batafsil ko‘rish'),
    ],
    'mast': [
        ('pgM1', 'lab', (800, 1600), '50% 35%', 'pgM1Meta', '2 yil · O‘z / Ru',
         'pgM1Title', 'Foydali qazilma konlarini bashoratlash',
         'pgM1Desc', 'Nodir va qimmatbaho metallar metallogeniyasi hamda chuqur qidiruv metodikasi.',
         '/talimdasturlari', 'pgGo', 'Batafsil ko‘rish'),
        ('pgM2', 'minerals', (800, 1600), '50% 55%', 'pgM2Meta', '2 yil · O‘z / Ru',
         'pgM2Title', 'Neft-gaz geofizikasi va seysmika',
         'pgM2Desc', 'Qatlam dinamikasini modellashtirish va yuqori aniqlikdagi geofizik talqin.',
         '/talimdasturlari', 'pgGo', 'Batafsil ko‘rish'),
        ('pgM3', 'field', (800, 1280), '50% 40%', 'pgM3Meta', '2 yil · O‘z / En',
         'pgM3Title', 'Geoekologiya va gidrogeokimyo',
         'pgM3Desc', 'Tog‘-kon hududlari ekotizimini muhofaza qilish va yer osti suvlari monitoringi.',
         '/talimdasturlari', 'pgGo', 'Batafsil ko‘rish'),
        ('pgM4', 'reading', (800, 1600), '50% 50%', 'pgM4Meta', '2 yil · O‘z / En',
         'pgM4Title', 'Geoinformatika va masofadan zondlash',
         'pgM4Desc', 'Sun’iy intellekt va sun’iy yo‘ldosh tasvirlari asosida geologik tahlil.',
         '/talimdasturlari', 'pgGo', 'Batafsil ko‘rish'),
    ],
    'phd': [
        ('pgP1', 'campus', (800, 1600), '50% 45%', 'pgP1Meta', '3 yil · PhD / DSc',
         'pgP1Title', 'Umumiy va mintaqaviy geologiya',
         'pgP1Desc', 'Geotektonika, stratigrafiya va Markaziy Osiyo yer qobig‘i evolyutsiyasi tadqiqotlari.',
         '/ilmiyfaoliyat', 'pgGo', 'Batafsil ko‘rish'),
        ('pgP2', 'lab', (800, 1600), '50% 35%', 'pgP2Meta', '3 yil · PhD / DSc',
         'pgP2Title', 'Petrologiya, geokimyo va mineralogiya',
         'pgP2Desc', 'Magmatik va metamorfik komplekslar hamda zamonaviy izotop-spektral tahlillar.',
         '/ilmiyfaoliyat', 'pgGo', 'Batafsil ko‘rish'),
        ('pgP3', 'field', (800, 1280), '50% 45%', 'pgP3Meta', '3 yil · PhD / DSc',
         'pgP3Title', 'Gidrogeologiya va muhandislik geologiyasi',
         'pgP3Desc', 'Arid hududlar suv zaxiralari va yer qobig‘ining muhandis-geodinamik jarayonlari.',
         '/ilmiyfaoliyat', 'pgGo', 'Batafsil ko‘rish'),
        ('pgP4', 'n-museum', (640, 640), '50% 45%', 'pgP4Meta', '3 yil · PhD / DSc',
         'pgP4Title', 'Neft va gaz geologiyasi hamda qidiruvi',
         'pgP4Desc', 'Chuqur yotqiziqlar neft-gazliligi va uglevodorod zaxiralarini baholash.',
         '/ilmiyfaoliyat', 'pgGo', 'Batafsil ko‘rish'),
    ],
    'joint': [
        ('pgJ1', 'n-algeria', (640, 1280), '50% 40%', 'pgJ1Meta', '2+2 · Ru / En',
         'pgJ1Title', 'Xalqaro geologiya va konchilik (2+2)',
         'pgJ1Desc', 'Xorijiy hamkor texnika universitetlari bilan qo‘shma diplomli muhandislik dasturi.',
         '/hamkor_universitetlar', 'pgGo', 'Batafsil ko‘rish'),
        ('pgJ2', 'campus', (800, 1600), '50% 50%', 'pgJ2Meta', 'Qo‘shma · En / Ru',
         'pgJ2Title', 'Uglevodorod resurslari geologiyasi',
         'pgJ2Desc', 'Xalqaro konchilik va neft-gaz institutlari bilan hamkorlikdagi magistratura treki.',
         '/hamkor_universitetlar', 'pgGo', 'Batafsil ko‘rish'),
        ('pgJ3', 'minerals', (800, 1600), '50% 55%', 'pgJ3Meta', '2+2 · Ru / En',
         'pgJ3Title', 'Mineral xomashyoni qayta ishlash va tahlil',
         'pgJ3Desc', 'Xalqaro laboratoriya standartlari bo‘yicha ruda boyitish va mineralogiya mutaxassisligi.',
         '/hamkor_universitetlar', 'pgGo', 'Batafsil ko‘rish'),
        ('pgJ4', 'reading', (800, 1600), '50% 50%', 'pgJ4Meta', 'Qo‘shma · En',
         'pgJ4Title', 'Geoaxborot tizimlari va kosmik tahlil',
         'pgJ4Desc', 'Yevropa va Osiyo universitetlari bilan raqamli geodeziya hamda GAT yo‘nalishi.',
         '/hamkor_universitetlar', 'pgGo', 'Batafsil ko‘rish'),
    ],
}


def render_programs(group):
    out = []
    for idx, (cid, img, (w1, w2), pos, tk, tag, hk, title, dk, desc, href, ck, cta) in enumerate(PROGRAMS[group]):
        is_open = 'true' if idx == 0 else 'false'
        ss = '' if w1 == w2 else f'srcset="assets/photos/{img}-{w1}.jpg {w1}w, assets/photos/{img}-{w2}.jpg {w2}w" sizes="(min-width: 1024px) 38vw, (min-width: 640px) 50vw, 100vw" '
        out.append(
            f'<article data-showcase="{group}" data-plate data-open="{is_open}" data-reveal style="--stagger:{idx}" data-search="{e(title)} {e(desc)} {e(tag)}" '
            f'class="prog-plate group overflow-hidden rounded-2xl bg-deep-3 p-5 sm:p-6">'
            f'<div class="pointer-events-none absolute inset-0 overflow-hidden">'
            f'<div class="parallax-frame h-full w-full" data-parallax="16">'
            f'<img src="assets/photos/{img}-{w2}.jpg" {ss}'
            f'alt="" width="{w2}" height="{int(w2 * 10 / 16)}" '
            f'loading="lazy" decoding="async" class="prog-plate-img h-full w-full object-cover" style="object-position:{pos}">'
            f'</div>'
            f'<div class="prog-plate-scrim"></div>'
            f'</div>'
            f'<div class="relative z-10 flex items-center justify-between gap-2">'
            f'<span class="prog-plate-badge inline-flex rounded-full px-3 py-1 text-xs font-semibold" data-i18n="{tk}">{e(tag)}</span>'
            f'<span class="prog-plate-num font-mono text-sm font-semibold tabular-nums text-white/70">{idx + 1:02d}</span>'
            f'</div>'
            f'<div class="relative z-10">'
            f'<h3 class="prog-plate-title font-serif text-xl font-medium leading-snug text-white sm:text-[1.375rem]" data-i18n="{hk}">{e(title)}</h3>'
            f'<div class="prog-plate-body">'
            f'<p class="mt-2.5 max-w-md text-[0.96875rem] leading-relaxed text-white/90 sm:text-base" data-i18n="{dk}">{e(desc)}</p>'
            f'<div class="mt-5">'
            f'<a href="{e(href)}" class="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-deep-3 shadow-sm transition-colors duration-150 hover:bg-deep-acc hover:text-deep-3">'
            f'<span data-i18n="{ck}">{e(cta)}</span>{ARROW}</a>'
            f'</div></div></div></article>'
        )
    return '\n        '.join(out)


# ---------- Official Research Institutes & Laboratories (PQ-4740 cluster + interactive Batafsil modal) ----------
INSTITUTES = [
    (
        'inst1', 'Ilmiy institut', 'instTag1',
        'H.M. Abdullayev nomidagi Geologiya va geofizika instituti',
        'Yer qa’rining geologik tuzilishi, metallogeniya, regional geofizika va rudali konlarni bashorat qilish.',
        'Institut yer qobig‘i tuzilishini chuqur o‘rganish, hududiy geofizik tadqiqotlar, zamonaviy petrologiya va qattiq foydali qazilmalar metallogeniyasini modellashtirish bo‘yicha respublikaning bosh ilmiy muassasasidir.',
        '/structure',
    ),
    (
        'inst2', 'Ilmiy institut', 'instTag1',
        'Mineral resurslar instituti',
        'Qimmatbaho, nodir va rangli metallar konlarini ilmiy prognozlash, qidirish va mineral-xomashyo bazasini rivojlantirish.',
        'O‘zbekistonning strategik mineral resurslari — oltin, mis, litiy va nodir elementlar konlarini ilmiy prognoz qilish, qidiruv metodikalarini ishlab chiqish hamda mineral xomashyoni tahlil etishga ixtisoslashgan.',
        '/structure',
    ),
    (
        'inst3', 'Ilmiy institut', 'instTag1',
        'Neft va gaz konlari geologiyasi hamda qidiruvi instituti',
        'Uglevodorod resurslarini baholash, istiqbolli strukturalarni aniqlash va neft-gaz konlarini qidirish.',
        'Cho‘kindi havzalarning neft-gazlilik salohiyatini o‘rganish, 3D seysmik talqin, yangi uglevodorod konlarini izlash hamda zaxiralarni hisoblash bo‘yicha fundamental va amaliy tadqiqotlar olib boradi.',
        '/structure',
    ),
    (
        'inst4', 'Ilmiy institut', 'instTag1',
        'Gidrogeologiya va muhandislik geologiyasi instituti',
        'Yer osti suvlari zaxiralari, muhandislik-geologik sharoitlar va ekologik gidrogeologiya monitoringi.',
        'Respublika bo‘yicha chuchuk va mineral yer osti suvlaridan oqilona foydalanish, ko‘chki-sel xavfini baholash hamda tog‘-kon hududlarining geoekologik barqarorligini monitoring qiladi.',
        '/structure',
    ),
    (
        'inst5', 'Ilmiy institut', 'instTag1',
        'Geologiya sohasi kadrlari malakasini oshirish instituti',
        'Kon-metallurgiya va geologiya-qidiruv korxonalari mutaxassislari uchun qayta tayyorlash va amaliy kurslar.',
        'Sohadagi muhandis-geologlar va mutaxassislar malakasini xalqaro standartlar asosida oshirish, zamonaviy geologik dasturiy majmualar va laboratoriya usullarini joriy etish markazi.',
        '/structure',
    ),
    (
        'inst6', 'Laboratoriya va muzey', 'instTag2',
        'Davlat geologiya muzeyi va Geoinnovatsion markaz',
        'Noyob mineralogik va paleontologik kolleksiyalar hamda raqamli geologik xaritalash laboratoriyalari.',
        'Kampus hududidagi zamonaviy Geologiya muzeyida saqlanayotgan o‘n minglab noyob mineral va tosh namunalari hamda GAT va rentgen-spektral laboratoriya majmuasi bilan ochiq tanishish imkoniyati.',
        '/labaratoriya_xonalari',
    ),
]


def institutes():
    out = []
    for idx, (iid, tag, tk, title, desc, detail, href) in enumerate(INSTITUTES, 1):
        out.append(
            f'<article data-inst="{iid}" data-reveal style="--stagger:{(idx - 1) % 3}" data-search="{e(title)} {e(desc)} {e(tag)}" '
            f'class="group flex h-full flex-col rounded-2xl border border-line bg-surface p-5 shadow-xs transition-all duration-150 hover:-translate-y-0.5 hover:border-brand hover:shadow-md sm:p-6">'
            f'<div class="flex items-center justify-between gap-2">'
            f'<span class="inline-flex rounded-full bg-brand-soft px-3 py-1 text-[0.8125rem] font-semibold text-brand" data-f="tag" data-i18n="{tk}">{e(tag)}</span>'
            f'<span class="swiss-index text-ochre">{idx:02d}</span>'
            f'</div>'
            f'<h3 class="mt-3.5 font-serif text-xl font-medium leading-snug text-fg transition-colors group-hover:text-brand" data-f="title" data-i18n="{iid}Title">{e(title)}</h3>'
            f'<p class="mt-2.5 text-[0.96875rem] leading-relaxed text-fg-2 sm:text-base" data-f="desc" data-i18n="{iid}Desc">{e(desc)}</p>'
            f'<span class="hidden" data-f="detail" data-i18n="{iid}Detail">{e(detail)}</span>'
            f'<div class="mt-auto border-t border-line/70 pt-3.5 flex items-center justify-between gap-3">'
            f'<button type="button" data-inst-open="{iid}" data-inst-href="{e(href)}" class="link-arrow text-[0.9375rem] sm:text-base">'
            f'<span data-i18n="instMore">Batafsil</span>{ARROW}</button>'
            f'</div></article>'
        )
    return '\n      '.join(out)


# ---------- Campus Life Arch Showcase (NewUU arch-top photo cards) ----------
CAMPUS_ARCH = [
    ('cm1', 'field', (800, 1280), '50% 40%', 'cm1Title', 'Oqsoqota dala poligoni', 'cm1Sub', 'Tog‘ amaliyoti va ekspeditsiyalar', '/dala_poligoni'),
    ('cm2', 'lab', (800, 1600), '50% 35%', 'cm2Title', 'Ilmiy laboratoriyalar', 'cm2Sub', 'Zamonaviy tahlil majmualari', '/labaratoriya_xonalari'),
    ('cm3', 'n-museum', (640, 640), '50% 45%', 'cm3Title', 'Geologiya muzeyi', 'cm3Sub', 'Noyob minerallar kolleksiyasi', '/ilmiyfaoliyat'),
    ('cm4', 'reading', (800, 1600), '50% 50%', 'cm4Title', 'Kutubxona va o‘qish zali', 'cm4Sub', 'Elektron va bosma fond', '/elektron-kutubxona'),
]


def campus_arch():
    out = []
    for idx, (cid, img, (w1, w2), pos, tk, title, sk, sub, href) in enumerate(CAMPUS_ARCH, 1):
        ss = '' if w1 == w2 else f'srcset="assets/photos/{img}-{w1}.jpg {w1}w, assets/photos/{img}-{w2}.jpg {w2}w" sizes="(min-width: 1024px) 22vw, 46vw" '
        out.append(
            f'<a href="{e(href)}" data-reveal style="--stagger:{idx - 1}" class="group flex flex-col text-left">'
            f'<div class="w-full overflow-hidden rounded-2xl border border-line bg-surface p-1.5 shadow-sm transition-all duration-200 group-hover:border-brand group-hover:shadow-md">'
            f'<div class="aspect-[4/3] w-full overflow-hidden rounded-xl bg-surface-3">'
            f'<div class="parallax-frame h-full w-full" data-parallax="18">'
            f'<img src="assets/photos/{img}-{w2}.jpg" {ss}'
            f'alt="" width="800" height="600" loading="lazy" decoding="async" '
            f'class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]" style="object-position:{pos}">'
            f'</div></div></div>'
            f'<div class="mt-3 flex items-baseline justify-between gap-2 px-0.5 sm:mt-3.5">'
            f'<span class="font-serif text-base font-semibold leading-snug text-fg transition-colors group-hover:text-brand sm:text-xl" data-i18n="{tk}">{e(title)}</span>'
            f'<span class="swiss-index shrink-0 text-ochre">{idx:02d}</span>'
            f'</div>'
            f'<span class="mt-1 px-0.5 text-sm text-fg-3 sm:text-[0.96875rem]" data-i18n="{sk}">{e(sub)}</span>'
            f'</a>'
        )
    return '\n      '.join(out)


# ---------- News & Events (Editorial 1 Featured Left + 4 Secondary Right) ----------
NEWS_STATIC = [
    ('ns1', '2026-10-06', 'n-algeria', (1280, 853), 'Xalqaro hamkorlik',
     'Jazoir delegatsiyasi bilan geologik tadqiqotlar va kadrlar almashinuvi bo‘yicha kelishuvga erishildi',
     'Jazoir Tog‘-kon sanoati vaziri Murad Hanifi boshchiligidagi delegatsiya universitet laboratoriyalari bilan tanishib, qo‘shma ilmiy loyihalarni muhokama qildi.'),
    ('ns2', '2026-10-14', 'n-qalqon', (640, 427), 'Talabalar hayoti',
     '«Qalqon» talabalar guruhi kampusdagi tashabbuslarini kengaytirdi',
     ''),
    ('ns3', '2026-10-12', 'minerals', (800, 533), 'Ilm-fan',
     'Yosh geologlar uchun «Eng yaxshi startap» tanloviga qabul boshlandi',
     ''),
    ('ns4', '2026-10-07', 'n-museum', (640, 360), 'Ilm-fan',
     'Geologiya muzeyida noyob minerallar ko‘rgazmasi va ochiq ma’ruza o‘tdi',
     ''),
    ('ns5', '2026-10-07', 'n-sport', (640, 480), 'Talabalar hayoti',
     'Universitet spartakiadasida fakultet jamoalari sportning besh turi bo‘yicha kuch sinashdi',
     ''),
    ('ns6', '2026-10-05', 'field', (800, 533), 'Ta’lim',
     'Talabalar Oqsoqota dala-o‘quv poligonida geologik xaritalash amaliyotini boshladi',
     ''),
    ('ns7', '2026-10-02', 'lab', (800, 533), 'Ilm-fan',
     'Geokimyo laboratoriyasi yangi avlod tahlil uskunalari bilan jihozlandi',
     ''),
]

NEWS_TABS = [('latest', 'Barchasi'), ('2', 'Yangiliklar'), ('1', 'Tadbirlar')]


def ddmm(d):
    y, m, dd = d.split('-')
    return f'{dd}.{m}.{y}'


def news_card(it=None, feature=False, hx='h3'):
    it = it or {}
    cls = 'news-card news-card--feature' if feature else 'news-card'
    if not it:
        media = '<div class="news-media"><img data-f="img" alt="" loading="lazy" decoding="async"></div>'
    elif it.get('img'):
        img, (w, h) = it['img'], it['size']
        if feature and (ROOT / f'assets/photos/{img}-1280.jpg').exists():
            sz = '1280'
        elif (ROOT / f'assets/photos/{img}-800.jpg').exists():
            sz = '800'
        else:
            sz = '640'
        src = f'assets/photos/{img}-{sz}.jpg'
        media = (
            f'<div class="news-media"><img data-f="img" src="{src}" '
            f'alt="" width="{w}" height="{h}" loading="lazy" decoding="async"></div>'
        )
    else:
        media = '<div class="news-media" data-empty></div>'
    d = it.get('date', '')
    exc = it.get('excerpt', '')
    p = it.get('key', '')
    ti = f' data-i18n="{p}Tag"' if p else ''
    hi = f' data-i18n="{p}Title"' if p else ''
    ei = f' data-i18n="{p}Exc"' if p and exc else ''
    return (
        f'<article class="{cls}">{media}<div class="news-body">'
        f'<div class="news-meta">'
        f'<span class="news-tag" data-f="tag"{ti}>{e(it.get("tag", ""))}</span>'
        f'<time class="news-date" data-f="date"{f" datetime=\"{d}\"" if d else ""}>{ddmm(d) if d else ""}</time>'
        f'</div>'
        f'<{hx} class="news-title"><a data-f="link" href="news.html"{hi}>{e(it.get("title", ""))}</a></{hx}>'
        f'<p class="news-excerpt" data-f="excerpt"{ei}{"" if exc else " hidden"}>{e(exc)}</p>'
        f'</div></article>'
    )


def news():
    """JS'siz zaxira: NewUU 1 + 2 + 4 bento grid."""
    items = [dict(key=k, date=d, img=img, size=wh, tag=tag, title=title, excerpt=text) for k, d, img, wh, tag, title, text in NEWS_STATIC]
    feat = news_card(items[0], feature=True)
    mid = '\n        '.join(news_card(it, feature=False) for it in items[1:3])
    rest = '\n        '.join(news_card(it, feature=False) for it in items[3:7])
    return (
        f'{feat}\n'
        f'      <div class="news-mid-col">\n        {mid}\n      </div>\n'
        f'      <div class="news-secondary-col">\n        {rest}\n      </div>'
    )


def news_tabs():
    out = []
    for i, (key, label) in enumerate(NEWS_TABS):
        sel = i == 0
        out.append(
            f'<button type="button" role="tab" id="nt-{key}" data-feed="{key}" aria-controls="newsPanel" '
            f'aria-selected="{str(sel).lower()}"{"" if sel else " tabindex=\"-1\""} '
            f'class="min-h-[44px] whitespace-nowrap rounded-full px-4 py-2 text-[0.9375rem] font-medium text-fg-2 transition-colors hover:text-fg aria-selected:bg-brand aria-selected:text-brand-on">{e(label)}</button>'
        )
    return '\n        '.join(out)


# ---------- University Numbers (Consistent with API asosiy-korsatkichlar & Showcase 11+6+5=22) ----------
STATS = [
    ('statStud', 'Tahsil olayotgan talabalar', 2094, 'grad'),
    ('statProf', 'Professor-o‘qituvchilar', 121, 'book'),
    ('statProg', 'Zamonaviy ta’lim dasturlari', 22, 'flask'),
    ('statIntl', 'Xalqaro hamkor universitetlar', 20, 'globe'),
]


def fmt_num(v):
    return f'{v:,}'.replace(',', '\u00a0')


def stats():
    tiles = []
    for i, (k, t, v, ic) in enumerate(STATS):
        is_deep = i in (0, 3)
        if is_deep:
            box_cls = 'on-deep border-deep-line bg-deep text-white'
            icon_cls = 'border border-white/15 bg-white/10 text-deep-acc'
            dt_cls = 'text-deep-muted'
            dd_cls = 'text-white'
            bg_tex = '<span class="parallax-bg geo-contours" data-parallax="36" aria-hidden="true"></span>'
        else:
            box_cls = 'border-line-strong bg-surface text-fg'
            icon_cls = 'border border-brand/15 bg-brand-soft text-brand'
            dt_cls = 'text-fg-2'
            dd_cls = 'text-fg'
            bg_tex = ''
        tiles.append(
            f'<div data-reveal style="--stagger:{i}" class="relative flex flex-col justify-between overflow-hidden rounded-2xl border p-4 shadow-sm sm:p-5 {box_cls}">'
            f'{bg_tex}'
            f'<span class="relative z-10 inline-flex h-9 w-9 items-center justify-center rounded-xl sm:h-10 sm:w-10 {icon_cls}">'
            f'{icon(ic, "h-4 w-4 sm:h-5 sm:w-5", "1.75")}</span>'
            f'<div class="relative z-10 mt-4 flex flex-col-reverse sm:mt-6">'
            f'<dt class="mt-2 text-sm font-medium leading-snug sm:text-base {dt_cls}" data-i18n="{k}">{e(t)}</dt>'
            f'<dd class="font-serif text-3xl font-semibold leading-none tracking-tight tabular-nums sm:text-[2.5rem] {dd_cls}" data-count="{v}">{fmt_num(v)}</dd>'
            f'</div></div>'
        )
    return '\n      '.join(tiles)


# ---------- Official Ministries & Strategic Partners (from api.unigeo.uz/api/main/foydali-havolalar/) ----------
PARTNERS = [
    ('ptMinGeo', 'Tog‘-kon sanoati va geologiya vazirligi', 'ptRoleMin', 'Davlat boshqaruvi', 'https://gov.uz/oz/mingeo', 'assets/partners/mingeo.jpg'),
    ('ptMinEdu', 'Oliy ta’lim, fan va innovatsiyalar vazirligi', 'ptRoleMin', 'Davlat boshqaruvi', 'https://gov.uz/oz/edu', 'assets/partners/minedu.jpg'),
    ('ptNgmk', 'Navoiy kon-metallurgiya kombinati', 'ptRoleInd', 'Strategik hamkor', 'https://www.ngmk.uz/uz', 'assets/partners/ngmk.png'),
    ('ptAgmk', 'Olmaliq kon-metallurgiya kombinati', 'ptRoleInd', 'Strategik hamkor', 'https://agmk.uz/', 'assets/partners/agmk.png'),
    ('ptUng', 'O‘zbekneftgaz AJ', 'ptRoleInd', 'Strategik hamkor', 'https://www.ung.uz/', 'assets/partners/ung.png'),
    ('ptUran', 'Navoiyuran DK', 'ptRoleInd', 'Strategik hamkor', 'https://navoiyuran.uz/', 'assets/partners/navoiyuran.jpg'),
]


def partners():
    return '\n      '.join(
        f'<a href="{e(href)}" target="_blank" rel="noopener noreferrer" data-reveal '
        f'class="group flex items-center gap-3.5 rounded-2xl border border-line bg-surface p-4 shadow-xs transition-all duration-150 hover:-translate-y-0.5 hover:border-brand hover:shadow-md">'
        f'<span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-line bg-white p-1.5">'
        f'<img src="{e(logo)}" alt="" width="40" height="40" loading="lazy" decoding="async" class="h-full w-full object-contain grayscale-[35%] transition-all duration-150 group-hover:grayscale-0">'
        f'</span>'
        f'<span class="min-w-0 flex-1">'
        f'<span class="block text-[0.96875rem] font-semibold leading-snug text-fg transition-colors group-hover:text-brand sm:text-base" data-i18n="{k}">{e(name)}</span>'
        f'<span class="mt-0.5 block text-sm text-fg-3" data-i18n="{rk}">{e(role)}</span>'
        f'</span>'
        f'<span class="shrink-0 text-fg-3 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-brand">{icon("ext", "h-4 w-4", "1.75")}</span>'
        f'</a>'
        for k, name, rk, role, href, logo in PARTNERS
    )


def main():
    t = (ROOT / 'src/index.template.html').read_text(encoding='utf-8')
    parts = {
        '<!--NAV-->': nav(),
        '<!--MOBILENAV-->': mobile_nav(),
        '<!--AUDIENCE-->': audience_cards(),
        '<!--PROGRAM_BACH-->': render_programs('bach'),
        '<!--PROGRAM_MAST-->': render_programs('mast'),
        '<!--PROGRAM_PHD-->': render_programs('phd'),
        '<!--PROGRAM_JOINT-->': render_programs('joint'),
        '<!--INSTITUTES-->': institutes(),
        '<!--CAMPUS_ARCH-->': campus_arch(),
        '<!--NEWSTABS-->': news_tabs(),
        '<!--NEWS-->': news(),
        '<!--NEWSTPL-->': news_card(),
        '<!--STATS-->': stats(),
        '<!--PARTNERS-->': partners(),
    }
    for k, v in parts.items():
        assert k in t, k
        t = t.replace(k, v)
    (ROOT / 'index.html').write_text(t, encoding='utf-8')
    print('index.html', len(t), 'bytes')
    build_news_page(t)


def build_news_page(index_html):
    """news.html = index.html dagi header/footer + src/news.template.html (ro'yxat + maqola)."""
    head, rest = index_html.split('<main id="main">', 1)
    foot = rest[rest.index('</main>'):]
    assert '<title>Geologiya fanlari universiteti — Toshkent</title>' in head, 'index <title> o‘zgargan'
    head = head.replace(
        '<title>Geologiya fanlari universiteti — Toshkent</title>',
        '<title>Yangiliklar va e’lonlar — Geologiya fanlari universiteti</title>',
    )
    head = re.sub(
        r'<meta name="description" content="[^"]*">',
        '<meta name="description" content="Geologiya fanlari universiteti yangiliklari: ilmiy kashfiyotlar, xalqaro ekspeditsiyalar, qabul e’lonlari va talabalar hayoti.">',
        head,
    )
    head = re.sub(r'\s*<meta property="og:[^>]*>', '', head)
    head = head.replace(' data-over-hero="true"', '')
    fix = lambda h: re.sub(
        r'(<a\b[^>]*?\shref=")#(?!main")([\w-]+)"',
        lambda m: m.group(1) + ('news.html"' if m.group(2) == 'yangiliklar' else f'index.html#{m.group(2)}"'),
        h,
    )
    body = (ROOT / 'src/news.template.html').read_text(encoding='utf-8')
    body = body.replace('<!--NEWSTABS-->', news_tabs()).replace('<!--NEWSTPL-->', news_card(hx='h2'))
    for k in ('<!--NEWSTABS-->', '<!--NEWSTPL-->'):
        assert k not in body, k
    page = fix(head) + body + fix(foot)
    page = page.replace('<!-- GENERATED from src/index.template.html', '<!-- GENERATED from src/index.template.html + src/news.template.html')
    (ROOT / 'news.html').write_text(page, encoding='utf-8')
    print('news.html', len(page), 'bytes')


if __name__ == '__main__':
    main()
