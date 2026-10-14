// Progressive enhancement: sahifa JS'siz ham to'liq o'qiladi (barcha dasturlar, birinchi tab ko'rinadi).
(function () {
  'use strict';

  const storage = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } },
  };

  // ---------- Desktop mega-menyu ----------
  const navItems = document.querySelectorAll('#desktopNav .nav-item');
  function closeAllNav(except) {
    navItems.forEach((item) => {
      if (item === except) return;
      item.dataset.open = 'false';
      const t = item.querySelector('.nav-trigger');
      t.setAttribute('aria-expanded', 'false');
      t.querySelector('svg').classList.remove('rotate-180');
    });
  }
  navItems.forEach((item) => {
    const trigger = item.querySelector('.nav-trigger');
    trigger.addEventListener('click', () => {
      const open = item.dataset.open !== 'true';
      closeAllNav(item);
      item.dataset.open = String(open);
      trigger.setAttribute('aria-expanded', String(open));
      trigger.querySelector('svg').classList.toggle('rotate-180', open);
    });
    item.addEventListener('focusout', (e) => {
      if (!item.contains(e.relatedTarget)) closeAllNav();
    });
  });
  document.addEventListener('click', (e) => {
    if (!e.target.closest('#desktopNav')) closeAllNav();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const open = document.querySelector('#desktopNav .nav-item[data-open="true"]');
    if (open) { closeAllNav(); open.querySelector('.nav-trigger').focus(); }
  });

  // ---------- Mobil drawer (focus trap + Esc) ----------
  const drawer = document.getElementById('mobileMenu');
  const openBtn = document.getElementById('menuOpen');
  function focusables() {
    return drawer.querySelectorAll('a[href], button, summary');
  }
  function openDrawer() {
    drawer.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    openBtn.setAttribute('aria-expanded', 'true');
    focusables()[0].focus();
  }
  function closeDrawer() {
    drawer.classList.add('hidden');
    document.body.style.overflow = '';
    openBtn.setAttribute('aria-expanded', 'false');
    openBtn.focus();
  }
  openBtn.addEventListener('click', openDrawer);
  // Drawer ochiq holda oyna xl'ga kengaysa — yopamiz (overlay va scroll-lock qolib ketmasin)
  window.matchMedia('(min-width: 1280px)').addEventListener('change', (e) => {
    if (e.matches && !drawer.classList.contains('hidden')) closeDrawer();
  });
  drawer.querySelectorAll('[data-close]').forEach((el) => el.addEventListener('click', closeDrawer));
  drawer.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') return closeDrawer();
    if (e.key !== 'Tab') return;
    const f = Array.from(focusables()).filter((el) => el.offsetParent !== null);
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  // ---------- WAI-ARIA tabs (strelkalar bilan boshqariladi) ----------
  function setupTabs(list, onSelect) {
    const tabs = Array.from(list.querySelectorAll('[role="tab"]'));
    function select(tab, focus) {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
      });
      if (focus) tab.focus();
      onSelect(tab);
    }
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(tab, false));
      tab.addEventListener('keydown', (e) => {
        let n = null;
        if (e.key === 'ArrowRight') n = tabs[(i + 1) % tabs.length];
        if (e.key === 'ArrowLeft') n = tabs[(i - 1 + tabs.length) % tabs.length];
        if (e.key === 'Home') n = tabs[0];
        if (e.key === 'End') n = tabs[tabs.length - 1];
        if (n) { e.preventDefault(); select(n, true); }
      });
    });
    return select;
  }

  const whoTabs = document.getElementById('whoTabs');
  const selectWho = setupTabs(whoTabs, (tab) => {
    whoTabs.querySelectorAll('[role="tab"]').forEach((t) => {
      document.getElementById(t.getAttribute('aria-controls')).classList.toggle('hidden', t !== tab);
    });
    storage.set('unigeo.audience', tab.id);
  });
  const savedWho = document.getElementById(storage.get('unigeo.audience') || '');
  if (savedWho && whoTabs.contains(savedWho)) selectWho(savedWho, false);

  const progTabs = document.getElementById('progTabs');
  const progItems = document.querySelectorAll('#progList > li');
  const progList = document.getElementById('progList');
  const selectProg = setupTabs(progTabs, (tab) => {
    progList.setAttribute('aria-labelledby', tab.id);
    progItems.forEach((li) => li.classList.toggle('hidden', li.dataset.level !== tab.dataset.filter));
  });
  selectProg(progTabs.querySelector('[aria-selected="true"]'), false);

  // ---------- Maxsus imkoniyatlar (katta shrift + yuqori kontrast) ----------
  const a11yBtn = document.getElementById('a11yToggle');
  function applyA11y(on) {
    document.documentElement.classList.toggle('a11y-large', on);
    document.documentElement.classList.toggle('a11y-contrast', on);
    a11yBtn.setAttribute('aria-pressed', String(on));
  }
  applyA11y(storage.get('unigeo.a11y') === '1');
  a11yBtn.addEventListener('click', () => {
    const on = a11yBtn.getAttribute('aria-pressed') !== 'true';
    applyA11y(on);
    storage.set('unigeo.a11y', on ? '1' : '0');
  });

  // ---------- i18n: interfeys qatorlari. Kontent (yangiliklar, dasturlar) CMS'dan har tilda keladi ----------
  const dict = {
    ru: {
      skip: 'Перейти к основному содержанию', addrShort: 'Ташкент, ул. Олимлар, 64', a11y: 'Специальные возможности',
      uniName: 'Университет геологических наук', uniTag: 'Ташкент · с 2020 года',
      navUni: 'Университет', navAdm: 'Приём', navStud: 'Студентам', navSci: 'Наука', navIntl: 'Международные связи', navNews: 'Новости',
      ctaApply: 'Приём 2026', search: 'Поиск по сайту',
      heroEyebrow: 'Единственный профильный геологический университет Узбекистана',
      heroTitle: 'Здесь учатся читать слои Земли',
      heroLead: 'Бакалавриат и магистратура по геологии, горному делу, нефти и газу, гидрогеологии и искусственному интеллекту. Ежегодная полевая практика на полигоне «Аксакота», более 30 зарубежных вузов-партнёров.',
      heroCta1: 'Направления обучения', heroCta2: 'Как поступить?',
      kStudents: 'Студентов', kPrograms: 'Направлений', kLangs: 'Языки обучения',
      menuOpen: 'Открыть меню', mainNav: 'Главное меню',
      heroCaption: 'Новый кампус международного уровня · Мирзо-Улугбекский район',
      whoEyebrow: 'Быстрый доступ', whoTitle: 'Кто вы? Нужный сервис — в один клик',
      whoAbt: 'Абитуриент', whoStu: 'Студент', whoStf: 'Сотрудник', whoPrt: 'Выпускник и партнёр',
      statsEyebrow: 'В цифрах', statsTitle: 'Разрез университета',
      statsLead: 'Каждый слой — один показатель университета. Геологи читают разрез сверху вниз; мы тоже.',
      progEyebrow: 'Образовательные программы', progTitle: 'Выберите направление',
      admEyebrow: 'Приём 2026', admTitle: 'Станьте студентом за четыре шага',
      newsEyebrow: 'Пресс-служба', newsTitle: 'Новости',
    },
    en: {
      skip: 'Skip to main content', addrShort: 'Tashkent, 64 Olimlar St.', a11y: 'Accessibility',
      uniName: 'University of Geological Sciences', uniTag: 'Tashkent · since 2020',
      navUni: 'University', navAdm: 'Admissions', navStud: 'Students', navSci: 'Research', navIntl: 'International', navNews: 'News',
      ctaApply: 'Admissions 2026', search: 'Search the site',
      heroEyebrow: 'Uzbekistan’s only specialised geoscience university',
      heroTitle: 'Learn to read the layers of the Earth',
      heroLead: 'Bachelor’s and master’s programmes in geology, mining, oil and gas, hydrogeology and artificial intelligence. Annual field training at the Oqsoqota range and 30+ partner universities abroad.',
      heroCta1: 'Explore programmes', heroCta2: 'How do I apply?',
      kStudents: 'Students', kPrograms: 'Programmes', kLangs: 'Languages',
      menuOpen: 'Open menu', mainNav: 'Main menu',
      heroCaption: 'New international-standard campus · Mirzo Ulugbek district',
      whoEyebrow: 'Quick access', whoTitle: 'Who are you? Your service is one click away',
      whoAbt: 'Applicant', whoStu: 'Student', whoStf: 'Staff', whoPrt: 'Alumni & partners',
      statsEyebrow: 'In numbers', statsTitle: 'A cross-section of the university',
      statsLead: 'Each layer is one figure. Geologists read a section top to bottom — so do we.',
      progEyebrow: 'Programmes', progTitle: 'Choose your field',
      admEyebrow: 'Admissions 2026', admTitle: 'Become a student in four steps',
      newsEyebrow: 'Press office', newsTitle: 'News',
    },
  };
  const nodes = document.querySelectorAll('[data-i18n]');
  const ariaNodes = document.querySelectorAll('[data-i18n-aria]');
  const uz = {};
  nodes.forEach((n) => { uz[n.dataset.i18n] = n.textContent.trim(); });
  ariaNodes.forEach((n) => { uz[n.dataset.i18nAria] = n.getAttribute('aria-label'); });
  dict.uz = uz;

  const langBtns = document.querySelectorAll('.lang-btn');
  // Tarjima qilingan tugun o'z lang'ini oladi; tarjimasiz konteynerlar (main, footer, drawer) lang="uz" bo'lib qoladi
  function setLang(lang) {
    const d = dict[lang];
    nodes.forEach((n) => {
      if (!d[n.dataset.i18n]) return;
      n.textContent = d[n.dataset.i18n];
      n.lang = lang;
    });
    ariaNodes.forEach((n) => { if (d[n.dataset.i18nAria]) n.setAttribute('aria-label', d[n.dataset.i18nAria]); });
    document.documentElement.lang = lang;
    langBtns.forEach((b) => {
      const on = b.dataset.lang === lang;
      b.setAttribute('aria-pressed', String(on));
      b.classList.toggle('bg-white', on);
      b.classList.toggle('text-forest-900', on);
    });
  }
  langBtns.forEach((b) => b.addEventListener('click', () => {
    setLang(b.dataset.lang);
    storage.set('unigeo.lang', b.dataset.lang); // faqat foydalanuvchi tanlovi saqlanadi
  }));
  const urlLang = new URLSearchParams(location.search).get('lang');
  const storedLang = storage.get('unigeo.lang');
  setLang(dict[urlLang] ? urlLang : (dict[storedLang] ? storedLang : 'uz'));
})();
