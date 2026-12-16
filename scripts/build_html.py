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
            f'<span class="mt-0.5 block text-xs leading-snug text-fg-3" data-i18n="{e(dk)}">{e(desc)}</span>'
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


# ---------- Equal-Priority Audience Gateway (4 equal cards with Lucide stroke icons) ----------
AUDIENCE_CARDS = [
    (
        'aud-adm',
        'grad',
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
    for cid, ic, tk, tag, dk, desc, cta_href, cta_k, cta_t, links in AUDIENCE_CARDS:
        link_rows = ''.join(
            f'<li><a href="{e(lh)}" class="group/link flex items-center justify-between gap-2 py-2.5 text-sm font-medium text-fg-2 transition-colors hover:text-brand">'
            f'<span data-i18n="{e(lk)}">{e(lt)}</span>'
            f'<span class="shrink-0 text-fg-3 transition-transform duration-150 group-hover/link:translate-x-1 group-hover/link:text-brand">{ARROW}</span></a></li>'
            for lh, lk, lt in links
        )
        out.append(
            f'<article id="{cid}" class="group flex h-full flex-col rounded-xl border border-line bg-surface p-6 transition-all duration-150 hover:-translate-y-0.5 hover:border-brand hover:shadow-lg lg:p-7">'
            f'<div class="flex items-center justify-between gap-3">'
            f'<span class="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-brand-soft text-brand transition-colors group-hover:bg-brand group-hover:text-brand-on">'
            f'{icon(ic, "h-5 w-5", "1.75")}'
            f'</span>'
            f'<span class="h-0.5 w-8 bg-garnet/75 transition-all duration-150 group-hover:w-12 group-hover:bg-brand" aria-hidden="true"></span>'
            f'</div>'
            f'<h3 class="mt-5 font-serif text-h3 font-medium text-fg" data-i18n="{tk}">{e(tag)}</h3>'
            f'<p class="mt-2 text-sm leading-relaxed text-fg-2" data-i18n="{dk}">{e(desc)}</p>'
            f'<ul class="mt-5 divide-y divide-line border-t border-line">{link_rows}</ul>'
            f'<div class="mt-auto border-t border-line pt-4">'
            f'<a href="{e(cta_href)}" class="group/cta inline-flex w-full items-center justify-between text-sm font-semibold text-brand transition-colors hover:text-brand-2">'
            f'<span data-i18n="{cta_k}">{e(cta_t)}</span>'
            f'<span class="transition-transform duration-150 group-hover/cta:translate-x-1">{ARROW}</span></a>'
            f'</div></article>'
        )
    return '\n      '.join(out)


# ---------- Academic Programs & Research Showcase (2 interactive tabs x 4 cards) ----------
SHOWCASE_EDU = [
    (
        'scEdu1', 'minerals', (800, 1600), '50% 55%',
        'scEdu1Tag', 'Bakalavriat · 4 yil',
        'scEdu1Title', 'Geologiya va foydali qazilmalar',
        'scEdu1Desc', 'Yer qobig‘i tuzilishi, ruda konlarini izlash va baholash usullari.',
        '/talimdasturlari', 'scEdu1Cta', 'Yo‘nalish dasturini ko‘rish',
    ),
    (
        'scEdu2', 'n-algeria', (640, 1280), '50% 40%',
        'scEdu2Tag', 'Bakalavriat / Magistratura',
        'scEdu2Title', 'Neft va gaz geologiyasi',
        'scEdu2Desc', 'Uglevodorod konlarini 3D modellashtirish va quduq geofizikasi.',
        '/talimdasturlari', 'scEdu2Cta', 'Neft-gaz dasturini ko‘rish',
    ),
    (
        'scEdu3', 'field', (800, 1280), '50% 45%',
        'scEdu3Tag', 'Bakalavriat · 4 yil',
        'scEdu3Title', 'Gidrogeologiya va ekologiya',
        'scEdu3Desc', 'Yer osti suvlarini boshqarish va ekologik xavfsizlik monitoringi.',
        '/talimdasturlari', 'scEdu3Cta', 'Gidrogeologiyani o‘rganish',
    ),
    (
        'scEdu4', 'library', (800, 1600), '50% 50%',
        'scEdu4Tag', 'Bakalavriat / Magistratura',
        'scEdu4Title', 'Raqamli geologiya va GAT',
        'scEdu4Desc', 'Masofadan zondlash, GAT xaritalash va konlarni raqamli tahlil.',
        '/talimdasturlari', 'scEdu4Cta', 'GAT dasturlarini ko‘rish',
    ),
]

SHOWCASE_SCI = [
    (
        'scSci1', 'lab', (800, 1600), '50% 35%',
        'scSci1Tag', 'Ilmiy laboratoriya',
        'scSci1Title', 'Mineral resurslar va petrologiya',
        'scSci1Desc', 'Ruda va jinslar tarkibini rentgen-spektral va mikroskopik tahlil.',
        '/labaratoriya_xonalari', 'scSci1Cta', 'Laboratoriyalar bilan tanishish',
    ),
    (
        'scSci2', 'campus', (800, 1600), '50% 55%',
        'scSci2Tag', 'Ilmiy-tadqiqot klasteri',
        'scSci2Title', 'Beshta ilmiy-tadqiqot instituti',
        'scSci2Desc', 'Geologiya, gidrogeologiya va neft-gaz bo‘yicha strategik tadqiqotlar.',
        '/structure', 'scSci2Cta', 'Institutlar tuzilmasini ko‘rish',
    ),
    (
        'scSci3', 'field', (800, 1280), '50% 40%',
        'scSci3Tag', 'Dala ekspeditsiyasi',
        'scSci3Title', 'Oqsoqota dala-o‘quv poligoni',
        'scSci3Desc', 'Toshkent viloyatida geologik xaritalash va dala amaliyoti bazasi.',
        '/dala_poligoni', 'scSci3Cta', 'Poligon faoliyatini ko‘rish',
    ),
    (
        'scSci4', 'reading', (800, 1600), '50% 50%',
        'scSci4Tag', 'Tadqiqot markazi',
        'scSci4Title', 'Raqamli geologiya va ilmiy fond',
        'scSci4Desc', 'Raqamli geologik fond, noyob namunalar va xalqaro anjumanlar markazi.',
        '/ilmiyfaoliyat', 'scSci4Cta', 'Tadqiqotlarni o‘qish',
    ),
]


def _render_showcase_cards(group, items):
    out = []
    for cid, img, (w1, w2), pos, tk, tag, hk, title, dk, desc, href, ck, cta in items:
        out.append(
            f'<article data-showcase="{group}" data-search="{e(title)} {e(desc)} {e(tag)}" '
            f'class="group flex h-full flex-col overflow-hidden rounded-xl border border-line bg-surface transition-all duration-150 hover:-translate-y-0.5 hover:border-brand hover:shadow-lg">'
            f'<div class="aspect-[16/9] w-full overflow-hidden bg-surface-3">'
            f'<img src="assets/photos/{img}-{w2}.jpg" srcset="assets/photos/{img}-{w1}.jpg {w1}w, assets/photos/{img}-{w2}.jpg {w2}w" '
            f'sizes="(min-width: 1280px) 25vw, (min-width: 640px) 50vw, 100vw" alt="" width="{w2}" height="{int(w2 * 9 / 16)}" '
            f'loading="lazy" decoding="async" class="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]" style="object-position:{pos}">'
            f'</div>'
            f'<div class="flex flex-1 flex-col p-5 lg:p-6">'
            f'<span class="inline-flex self-start rounded-full bg-brand-soft px-2.5 py-0.5 text-xs font-semibold text-brand" data-i18n="{tk}">{e(tag)}</span>'
            f'<h3 class="mt-3 font-serif text-lg font-medium leading-snug text-fg group-hover:text-brand" data-i18n="{hk}">{e(title)}</h3>'
            f'<p class="mt-2 line-clamp-2 text-sm leading-relaxed text-fg-2" data-i18n="{dk}">{e(desc)}</p>'
            f'<div class="mt-auto pt-4">'
            f'<a href="{e(href)}" class="link-arrow text-sm"><span data-i18n="{ck}">{e(cta)}</span>{ARROW}</a>'
            f'</div></div></article>'
        )
    return '\n        '.join(out)


def showcase_edu():
    return _render_showcase_cards('edu', SHOWCASE_EDU)


def showcase_sci():
    return _render_showcase_cards('sci', SHOWCASE_SCI)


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
        big = feature and Path(ROOT / f'assets/photos/{img}-1280.jpg').exists()
        src = f'assets/photos/{img}-{"1280" if big else ("800" if img == "minerals" else "640")}.jpg'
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
    """JS'siz zaxira: 1 ta katta + 4 ta ixcham karta (editorial 1+4)."""
    items = [dict(key=k, date=d, img=img, size=wh, tag=tag, title=title, excerpt=text) for k, d, img, wh, tag, title, text in NEWS_STATIC]
    feat = news_card(items[0], feature=True)
    rest = '\n        '.join(news_card(it, feature=False) for it in items[1:])
    return f'{feat}\n      <div class="news-secondary-col">\n        {rest}\n      </div>'


def news_tabs():
    out = []
    for i, (key, label) in enumerate(NEWS_TABS):
        sel = i == 0
        out.append(
            f'<button type="button" role="tab" id="nt-{key}" data-feed="{key}" aria-controls="newsPanel" '
            f'aria-selected="{str(sel).lower()}"{"" if sel else " tabindex=\"-1\""} '
            f'class="min-h-[38px] whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-medium text-fg-2 transition-colors hover:text-fg aria-selected:bg-brand aria-selected:text-brand-on">{e(label)}</button>'
        )
    return '\n        '.join(out)


# ---------- University Numbers (Consistent with API asosiy-korsatkichlar & Showcase 11+6+5=22) ----------
STATS = [
    ('statStud', 'Tahsil olayotgan talabalar', 2094),
    ('statProf', 'Professor-o‘qituvchilar', 121),
    ('statProg', 'Zamonaviy ta’lim dasturlari', 22),
    ('statIntl', 'Xalqaro hamkor universitetlar', 20),
]


def fmt_num(v):
    return f'{v:,}'.replace(',', '\u00a0')


def stats():
    return '\n      '.join(
        f'<div class="flex flex-col-reverse rounded-xl border border-line bg-surface-2 px-5 py-7 text-center">'
        f'<dt class="mt-2 text-sm font-medium text-fg-2" data-i18n="{k}">{e(t)}</dt>'
        f'<dd class="font-serif text-stat font-medium tabular-nums text-brand">{fmt_num(v)}</dd></div>'
        for k, t, v in STATS
    )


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
        f'<a href="{e(href)}" target="_blank" rel="noopener noreferrer" '
        f'class="group flex items-center gap-3.5 rounded-xl border border-line bg-surface p-4 transition-all duration-150 hover:-translate-y-0.5 hover:border-brand hover:shadow-md">'
        f'<span class="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-white p-1.5 ring-1 ring-line/80">'
        f'<img src="{e(logo)}" alt="" width="40" height="40" loading="lazy" decoding="async" class="h-full w-full object-contain grayscale-[35%] transition-all duration-150 group-hover:grayscale-0">'
        f'</span>'
        f'<span class="min-w-0 flex-1">'
        f'<span class="block text-sm font-semibold leading-snug text-fg group-hover:text-brand" data-i18n="{k}">{e(name)}</span>'
        f'<span class="mt-0.5 block text-xs text-fg-3" data-i18n="{rk}">{e(role)}</span>'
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
        '<!--SHOWCASE_EDU-->': showcase_edu(),
        '<!--SHOWCASE_SCI-->': showcase_sci(),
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
