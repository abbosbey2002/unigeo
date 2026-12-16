// Progressive enhancement: JS'siz ham sahifa to'liq o'qiladi (barcha dasturlar va xizmatlar ko'rinadi).
(function () {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const storage = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } },
  };
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  // ================= 1. Hero slayder (WAI-ARIA carousel: pauza, hover/fokusda to'xtaydi, reduced-motion'da avtomatik emas) =================
  (function heroSlider() {
    const hero = $('#hero');
    if (!hero) return;
    const slides = $$('.slide', hero), btns = $$('[data-go]', hero), wrap = $('#slides');
    const pauseBtn = $('#slidePause');
    const SLIDE_MS = 7000;
    hero.style.setProperty('--slide-ms', SLIDE_MS + 'ms');
    let cur = 0, userPaused = reduceMotion || storage.get('unigeo.slides') === 'off', hovered = false, focused = false, onScreen = true;

    // Rasmlar: 1-slayd darhol; qolganlari sahifa yuklangach (birinchi ekran tezligiga ta'sir qilmaydi)
    const loadImg = (i) => {
      const img = $('img', slides[i]);
      if (!img || !img.dataset.src) return;
      img.srcset = img.dataset.srcset; img.src = img.dataset.src;
      delete img.dataset.src; delete img.dataset.srcset;
    };
    const loadAll = () => slides.forEach((_, i) => loadImg(i));
    if (document.readyState === 'complete') setTimeout(loadAll, 300);
    else window.addEventListener('load', () => setTimeout(loadAll, 300));

    function syncState() {
      const held = hovered || focused || !onScreen || document.hidden;
      hero.classList.toggle('is-paused', userPaused);
      hero.classList.toggle('is-held', held);
      hero.classList.toggle('is-offscreen', !onScreen || document.hidden);
      wrap.setAttribute('aria-live', userPaused || focused ? 'polite' : 'off');
      pauseBtn.setAttribute('aria-pressed', String(userPaused));
      $('use', pauseBtn).setAttribute('href', userPaused ? '#i-play' : '#i-pause');
    }

    function go(n) {
      n = (n + slides.length) % slides.length;
      if (n === cur) return;
      loadImg(n); loadImg((n + 1) % slides.length);
      slides.forEach((sl, i) => {
        const on = i === n;
        sl.classList.toggle('is-active', on);
        if (on) sl.removeAttribute('aria-hidden'); else sl.setAttribute('aria-hidden', 'true');
      });
      btns.forEach((b, i) => { if (i === n) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
      cur = n;
    }

    // Vaqt — faol plashkadagi CSS chiziq animatsiyasi; tugaganda keyingi slayd. Pauza = animation-play-state.
    hero.addEventListener('animationend', (e) => {
      if (e.animationName === 'slide-progress' && !userPaused) go(cur + 1);
    });

    btns.forEach((b) => b.addEventListener('click', () => go(Number(b.dataset.go))));
    $('#slidePrev').addEventListener('click', () => go(cur - 1));
    $('#slideNext').addEventListener('click', () => go(cur + 1));
    pauseBtn.addEventListener('click', () => {
      userPaused = !userPaused;
      storage.set('unigeo.slides', userPaused ? 'off' : 'on');
      syncState();
    });
    if (reduceMotion) pauseBtn.hidden = true;

    hero.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { hovered = true; syncState(); } });
    hero.addEventListener('pointerleave', () => { hovered = false; syncState(); });
    // Faqat klaviatura fokusi ushlab turadi (sichqoncha/teginish bilan bosish avtomatik almashishni jim to'xtatmasin)
    hero.addEventListener('focusin', (e) => { if (e.target.matches(':focus-visible')) { focused = true; syncState(); } });
    hero.addEventListener('focusout', (e) => { if (!hero.contains(e.relatedTarget)) { focused = false; syncState(); } });
    hero.addEventListener('keydown', (e) => {
      if (!e.target.closest('#legend')) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); btns[cur].focus(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); btns[cur].focus(); }
      if (e.key === 'Home') { e.preventDefault(); go(0); btns[cur].focus(); }
      if (e.key === 'End') { e.preventDefault(); go(slides.length - 1); btns[cur].focus(); }
    });

    // Sensorli ekranda surish
    let x0 = null, y0 = 0;
    wrap.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') { x0 = e.clientX; y0 = e.clientY; } });
    wrap.addEventListener('pointerup', (e) => {
      if (x0 === null) return;
      const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go(cur + (dx < 0 ? 1 : -1));
    });
    wrap.addEventListener('pointercancel', () => { x0 = null; });

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([en]) => { onScreen = en.isIntersecting; syncState(); }).observe(hero);
    }
    document.addEventListener('visibilitychange', syncState);
    syncState();
  })();

  // ================= 1b. Dala: dron videosi (build_html.py → DRONE_VIDEO). Ko'ringanda yuklanadi va o'ynaydi =================
  (function droneVideo() {
    const box = $('[data-drone]');
    if (!box) return;
    const video = $('video', box), btn = $('[data-drone-toggle]', box);
    const saveData = navigator.connection && navigator.connection.saveData;
    let loaded = false, userPaused = reduceMotion || saveData;
    const load = () => {
      if (loaded) return; loaded = true;
      $$('source', video).forEach((s) => { s.src = s.dataset.src; });
      video.load();
    };
    const sync = () => {
      btn.setAttribute('aria-pressed', String(userPaused));
      $('use', btn).setAttribute('href', userPaused ? '#i-play' : '#i-pause');
    };
    const play = () => { load(); const pr = video.play(); if (pr) pr.catch(() => { userPaused = true; sync(); }); };
    video.addEventListener('play', sync);
    video.addEventListener('pause', sync);
    btn.addEventListener('click', () => { userPaused = !userPaused; if (userPaused) video.pause(); else play(); sync(); });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([en]) => {
        if (!en.isIntersecting) video.pause(); else if (en.intersectionRatio >= 0.4 && !userPaused && video.paused) play();
      }, { threshold: 0.4 }).observe(box);
    }
    sync();
  })();

  // ================= 2. Mega-menyu =================
  const navItems = $$('#desktopNav .nav-item');
  function closeAllNav(except) {
    navItems.forEach((item) => {
      if (item === except) return;
      item.dataset.open = 'false';
      const t = $('.nav-trigger', item);
      t.setAttribute('aria-expanded', 'false');
      $('svg', t).classList.remove('rotate-180');
    });
  }
  navItems.forEach((item) => {
    const trigger = $('.nav-trigger', item);
    trigger.addEventListener('click', () => {
      const open = item.dataset.open !== 'true';
      closeAllNav(item);
      item.dataset.open = String(open);
      trigger.setAttribute('aria-expanded', String(open));
      $('svg', trigger).classList.toggle('rotate-180', open);
    });
    item.addEventListener('focusout', (e) => { if (!item.contains(e.relatedTarget)) closeAllNav(); });
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('#desktopNav')) closeAllNav(); });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const open = $('#desktopNav .nav-item[data-open="true"]');
    if (open) { closeAllNav(); $('.nav-trigger', open).focus(); }
  });

  // ================= 3. Mobil drawer (focus trap + Esc) =================
  const drawer = $('#mobileMenu');
  const openBtn = $('#menuOpen');
  const focusables = () => $$('a[href], button, summary', drawer).filter((el) => el.offsetParent !== null);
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
  $$('[data-close]', drawer).forEach((el) => el.addEventListener('click', closeDrawer));
  drawer.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') return closeDrawer();
    if (e.key !== 'Tab') return;
    const f = focusables(), first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  window.matchMedia('(min-width: 1280px)').addEventListener('change', (e) => {
    if (e.matches && !drawer.classList.contains('hidden')) closeDrawer();
  });

  // ================= 4. WAI-ARIA tablar =================
  function setupTabs(list, onSelect, keys) {
    const tabs = $$('[role="tab"]', list);
    function select(tab, focus) {
      tabs.forEach((t) => { const on = t === tab; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
      if (focus) tab.focus();
      onSelect(tab);
    }
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(tab, false));
      tab.addEventListener('keydown', (e) => {
        const next = tabs[(i + 1) % tabs.length], prev = tabs[(i - 1 + tabs.length) % tabs.length];
        const map = { Home: tabs[0], End: tabs[tabs.length - 1] };
        keys.next.forEach((k) => { map[k] = next; });
        keys.prev.forEach((k) => { map[k] = prev; });
        if (map[e.key]) { e.preventDefault(); select(map[e.key], true); }
      });
    });
    return select;
  }
  const H = { next: ['ArrowRight'], prev: ['ArrowLeft'] };
  const V = { next: ['ArrowDown', 'ArrowRight'], prev: ['ArrowUp', 'ArrowLeft'] };

  const whoTabs = $('#whoTabs');
  if (whoTabs) { // faqat bosh sahifa (news.html da bu bo'limlar yo'q)
  const selectWho = setupTabs(whoTabs, (tab) => {
    $$('[role="tab"]', whoTabs).forEach((t) => {
      document.getElementById(t.getAttribute('aria-controls')).toggleAttribute('data-js-hidden', t !== tab);
    });
    storage.set('unigeo.audience', tab.id);
  }, H);
  const savedWho = document.getElementById(storage.get('unigeo.audience') || '');
  if (savedWho && whoTabs.contains(savedWho)) selectWho(savedWho, false);
  // Yordamchi qatordagi "Kimlar uchun" havolalari tegishli tabni ochadi
  $$('[data-who]').forEach((a) => a.addEventListener('click', () => {
    const tab = document.getElementById(a.dataset.who);
    if (tab) selectWho(tab, false);
  }));
  }

  const progTabs = $('#progTabs');
  if (progTabs) {
  progTabs.setAttribute('aria-orientation', 'vertical');
  const progPanel = $('#progPanel');
  const progItems = $$('li[data-level]', progPanel);
  let currentTab = $('#lv-1');
  const selectProg = setupTabs(progTabs, (tab) => {
    currentTab = tab;
    progPanel.setAttribute('aria-labelledby', tab.id);
    progItems.forEach((li) => li.toggleAttribute('data-js-hidden', li.dataset.level !== tab.dataset.filter));
    showStatus(false);
  }, V);
  // Yo'nalish plitalari tegishli darajani ochadi (keyin brauzer #dasturlar ga o'tadi)
  $$('[data-level-link]').forEach((a) => a.addEventListener('click', () => { $('#q').value = ''; selectProg($(`#lv-${a.dataset.levelLink}`), false); }));

  // ================= 4a. Yo'nalish qidiruvi: sahifadagi 22 dastur bo'yicha (JS'siz — /search?q=) =================
  const norm = (s) => s.toLowerCase().replace(/[‘’'ʻʼ`]/g, '').replace(/\s+/g, ' ').trim();
  const searchStatus = $('#searchStatus'), searchMsg = $('#searchMsg');
  let lastSearch = null; // [so'rov, topilganlar soni] — til almashganda xabar qayta yoziladi
  const searchMsgs = {
    uz: (q, n) => (n ? `«${q}» bo‘yicha ${n} ta dastur topildi` : `«${q}» bo‘yicha dastur topilmadi — boshqa so‘z bilan urinib ko‘ring.`),
    ru: (q, n) => (n ? `По запросу «${q}» найдено программ: ${n}` : `По запросу «${q}» ничего не найдено — попробуйте другое слово.`),
    en: (q, n) => (n ? `${n} programme${n === 1 ? '' : 's'} found for “${q}”` : `Nothing found for “${q}” — try another word.`),
  };
  function renderSearchMsg() {
    if (lastSearch) searchMsg.textContent = (searchMsgs[document.documentElement.lang] || searchMsgs.uz)(...lastSearch);
  }
  window.unigeoSearchLang = renderSearchMsg;
  function showStatus(on) {
    searchStatus.classList.toggle('hidden', !on);
    searchStatus.classList.toggle('flex', on);
    if (!on) lastSearch = null;
  }
  $('#progSearch').addEventListener('submit', (e) => {
    e.preventDefault();
    const raw = $('#q').value.trim();
    const q = norm(raw);
    if (!q) { selectProg(currentTab, false); return; }
    const hits = progItems.filter((li) => norm(li.dataset.name).includes(q));
    if (hits.length) {
      progItems.forEach((li) => li.toggleAttribute('data-js-hidden', !hits.includes(li)));
      $$('[role="tab"]', progTabs).forEach((t) => t.setAttribute('aria-selected', 'false'));
      progPanel.setAttribute('aria-labelledby', 'searchMsg');
    } else { // topilmasa — joriy daraja ro'yxati qaytadi, xabar qoladi
      progItems.forEach((li) => li.toggleAttribute('data-js-hidden', li.dataset.level !== currentTab.dataset.filter));
      currentTab.setAttribute('aria-selected', 'true');
    }
    lastSearch = [raw, hits.length];
    renderSearchMsg();
    showStatus(true);
    $('#dasturlar').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    searchMsg.focus({ preventScroll: true });
  });
  $('#searchClear').addEventListener('click', () => { $('#q').value = ''; selectProg(currentTab, true); });
  }

  // ================= 5. Konlar xaritasi =================
  (function depositMap() {
    const route = $('#mapRoute');
    const items = $$('.dep-item');
    function activate(btn) {
      items.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      route.setAttribute('d', btn.dataset.route);
      $$('.dep-dot').forEach((g) => {
        const on = g.dataset.dep === btn.dataset.dep;
        $('.dep-halo', g).setAttribute('opacity', on ? '.25' : '0');
        $('.dep-core', g).setAttribute('r', on ? '11' : '8');
      });
    }
    items.forEach((b) => {
      b.addEventListener('click', () => activate(b));
      b.addEventListener('focus', () => activate(b));
    });
    $$('.dep-dot').forEach((g) => {
      g.style.cursor = 'pointer';
      const btn = items.find((b) => b.dataset.dep === g.dataset.dep);
      g.addEventListener('click', () => activate(btn));
    });
    if (items[0]) activate(items[0]);
  })();

  // ================= 6. Maxsus imkoniyatlar =================
  const a11yBtn = $('#a11yToggle');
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

  // ================= 7. Yorug' / qorong'i rejim =================
  const themeBtn = $('#themeToggle');
  const themeLabels = { uz: 'Qorong‘i rejim', ru: 'Тёмная тема', en: 'Dark mode' };
  function applyTheme(theme) {
    const dark = theme === 'dark';
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    themeBtn.setAttribute('aria-pressed', String(dark));
    $('#themeIcon').setAttribute('href', dark ? '#i-sun' : '#i-moon');
    // Toggle: nom o'zgarmaydi, holat aria-pressed orqali
    themeBtn.setAttribute('aria-label', themeLabels[document.documentElement.lang] || themeLabels.uz);
    $('#themeColor').setAttribute('content', '#082B1E');
  }
  applyTheme(document.documentElement.dataset.theme);
  themeBtn.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    storage.set('unigeo.theme', next);
  });

  // ================= 8. i18n (interfeys qatorlari; kontent CMS'dan har tilda keladi) =================
  const dict = {
    ru: {
      logoLabel: 'Университет геологических наук — главная', skip: 'Перейти к основному содержанию',
      uniName: 'Университет геологических наук', mainNav: 'Главное меню', forNav: 'Для кого', forLabel: 'Для кого:',
      navUni: 'Университет', navAdm: 'Приём', navStud: 'Студентам', navSci: 'Наука', navIntl: 'Международное', navNews: 'Новости',
      a11y: 'Специальные возможности', search: 'Поиск направления', ctaApply: 'Приём 2026', menuOpen: 'Открыть меню',
      heroTag: 'Единственный геологический университет Узбекистана',
      heroL1: 'Читаем Землю.', heroL2: 'Строим будущее.',
      heroLead: '22 программы по геологии, горному делу, нефти и газу, гидрогеологии и искусственному интеллекту. Практика — в горах, исследования — в лабораториях, партнёры — в 12 странах.',
      heroCta1: 'Выбрать направление', heroCta2: 'Как проходит приём',
      slidesLabel: 'Из жизни университета', slidesNav: 'Слайды', slPrev: 'Предыдущий слайд', slNext: 'Следующий слайд', slPause: 'Остановить слайды', slMore: 'Подробнее', slFieldCta: 'О полевой практике', slLegField: 'Практика', vidPause: 'Остановить видео', droneTag: 'С камеры дрона', droneLabel: 'Студенты на учебном полигоне Аксаката — видео с дрона',
      statsTitle: 'Университет в цифрах', statStud: 'студентов', statProf: 'профессоров и доцентов', statProg: 'образовательных программ', statIntl: 'стран-партнёров',
      newsTitle: 'Новости', newsAll: 'Все новости', newsTabsLabel: 'Разделы новостей', newsPageTitle: 'Новости и объявления',
      crumbHome: 'Главная', crumbLabel: 'Навигационная цепочка', galTitle: 'Фотогалерея', relTitle: 'Другие новости',
      progTag: 'Обучение', progTitle: 'Науки о Земле — в одном кампусе', progLead: 'Рядом с каждым направлением — его «керн»: цвета горных пород, которые изучает эта область.',
      progTabs: 'Уровень обучения', lvBach: 'Бакалавриат', lvMast: 'Магистратура', lvJoint: 'Совместные программы', progAll: 'Квоты приёма и стоимость',
      fieldTag: 'Полевая практика', fieldTitle: 'У нашей аудитории нет стен', fieldCap: 'Учебный полигон Аксаката, Ташкентская область.',
      fieldLead: 'Каждый год студенты на полигоне Аксаката составляют карты, отбирают образцы и строят разрезы. Производственная практика — на ведущих предприятиях отрасли.',
      mapTitle: 'Места практики и работы', mapLead: 'Алмалыкский и Навоийский ГМК, «Навоийуран», «Узбекнефтегаз», «Узбекуголь».', mapCap: 'Расположение приблизительное. Граница: Natural Earth.',
      sciTag: 'Наука', sciTitle: 'От образца до открытия', sciLead: 'Пять научно-исследовательских институтов и более 500 научных сотрудников изучают минерально-сырьевую базу страны — вместе со студентами.',
      sciL1: 'Научная деятельность', sciL2: 'Лаборатории', sciL3: 'Конференции', deptTitle: 'Кафедры', deptAll: 'Структура и институты',
      admTag: 'Приём 2026', admTitle: 'Четыре шага — и вы студент', admLead: 'Заявки в бакалавриат подаются через my.uzbmb.uz, в магистратуру — через magistr.edu.uz.',
      admQ: 'Есть вопрос?', admQ2: 'Ответит контакт-центр для абитуриентов.', admC1: 'Контакт-центр',
      whoTitle: 'Нужный сервис — в один клик', whoLead: 'Выберите, кто вы — выбор запомнится до следующего визита.',
      whoAbt: 'Абитуриентам', whoStu: 'Студентам', whoStf: 'Сотрудникам', whoPrt: 'Выпускникам и партнёрам',
      faqTitle: 'Частые вопросы', faqAll: 'Все вопросы',
      spotTag: 'В центре внимания', findTag: 'Обучение', findTitle: 'Найдите профессию будущего', findLabel: 'Направление или предмет',
      findPh: 'Например: neft, geodeziya (названия на узбекском)', findBtn: 'Найти', findClear: 'Сбросить поиск',
      pathBach: 'Бакалавриат', pathBachT: '11 направлений, 4 года: от геологии до искусственного интеллекта.',
      pathMast: 'Магистратура', pathMastT: '6 программ, 2 года. Документы 5–25 июня через magistr.edu.uz.',
      pathJoint: 'Совместные программы', pathJointT: 'С университетами России, Германии, Австрии, Беларуси и Китая.',
      pathIntl: 'Иностранным абитуриентам', pathIntlT: 'Языковой сертификат (IELTS 5.5+) или собеседование, затем интервью по специальности.',
      qk1: 'Квоты приёма', qk2: 'Стоимость контракта', qk3: 'Стипендии', qk4: 'Видеоинструкция',
      newsLead: 'Исследования, сотрудничество и студенческая жизнь — из первых рук.',
    },
    en: {
      logoLabel: 'University of Geological Sciences — home', skip: 'Skip to main content',
      uniName: 'University of Geological Sciences', mainNav: 'Main menu', forNav: 'Information for', forLabel: 'Information for:',
      navUni: 'University', navAdm: 'Admissions', navStud: 'Students', navSci: 'Research', navIntl: 'International', navNews: 'News',
      a11y: 'Accessibility', search: 'Find a programme', ctaApply: 'Apply 2026', menuOpen: 'Open menu',
      heroTag: 'Uzbekistan’s only geoscience university',
      heroL1: 'We read the Earth.', heroL2: 'We build the future.',
      heroLead: '22 programmes in geology, mining, oil and gas, hydrogeology and artificial intelligence. Fieldwork in the mountains, research in the lab, partners in 12 countries.',
      heroCta1: 'Choose a programme', heroCta2: 'How admission works',
      slidesLabel: 'University life', slidesNav: 'Slides', slPrev: 'Previous slide', slNext: 'Next slide', slPause: 'Pause slides', slMore: 'Read more', slFieldCta: 'About field practice', slLegField: 'Field work', vidPause: 'Pause video', droneTag: 'Drone footage', droneLabel: 'Students at the Oqsoqota field training ground — drone video',
      statsTitle: 'The university in numbers', statStud: 'students', statProf: 'professors and associate professors', statProg: 'degree programmes', statIntl: 'partner countries',
      newsTitle: 'News', newsAll: 'All news', newsTabsLabel: 'News sections', newsPageTitle: 'News and announcements',
      crumbHome: 'Home', crumbLabel: 'Breadcrumb', galTitle: 'Photo gallery', relTitle: 'More news',
      progTag: 'Study', progTitle: 'The Earth sciences on one campus', progLead: 'Next to each programme is its “core”: the colours of the rocks that field studies.',
      progTabs: 'Level of study', lvBach: 'Bachelor’s', lvMast: 'Master’s', lvJoint: 'Joint programmes', progAll: 'Admission quotas and fees',
      fieldTag: 'Fieldwork', fieldTitle: 'Our classroom has no walls', fieldCap: 'Oqsoqota field training range, Tashkent region.',
      fieldLead: 'Every year students map, sample and draw cross-sections at the Oqsoqota range. Industrial placements take place at the sector’s leading companies.',
      mapTitle: 'Where students train and work', mapLead: 'Almalyk and Navoi mining and metallurgical combines, Navoiyuran, Uzbekneftegaz, Uzbekugol.', mapCap: 'Locations are approximate. Border: Natural Earth.',
      sciTag: 'Research', sciTitle: 'From sample to discovery', sciLead: 'Five research institutes and more than 500 researchers study the country’s mineral resource base — together with students.',
      sciL1: 'Research activity', sciL2: 'Laboratories', sciL3: 'Conferences', deptTitle: 'Departments', deptAll: 'Structure and institutes',
      admTag: 'Admission 2026', admTitle: 'Four steps to becoming a student', admLead: 'Apply for bachelor’s programmes at my.uzbmb.uz and for master’s at magistr.edu.uz.',
      admQ: 'Have a question?', admQ2: 'The applicant contact centre will answer.', admC1: 'Contact centre',
      whoTitle: 'The service you need, one click away', whoLead: 'Tell us who you are — we’ll remember it next time.',
      whoAbt: 'Applicants', whoStu: 'Students', whoStf: 'Staff', whoPrt: 'Alumni and partners',
      faqTitle: 'Frequently asked questions', faqAll: 'All questions',
      spotTag: 'Spotlight', findTag: 'Study', findTitle: 'Find your future profession', findLabel: 'Programme or subject',
      findPh: 'E.g. neft, geodeziya (names are in Uzbek)', findBtn: 'Search', findClear: 'Clear search',
      pathBach: 'Bachelor’s', pathBachT: '11 programmes, 4 years: from geology to artificial intelligence.',
      pathMast: 'Master’s', pathMastT: '6 programmes, 2 years. Apply 5–25 June at magistr.edu.uz.',
      pathJoint: 'Joint programmes', pathJointT: 'With universities in Russia, Germany, Austria, Belarus and China.',
      pathIntl: 'International applicants', pathIntlT: 'Language certificate (IELTS 5.5+) or an interview, then a subject interview.',
      qk1: 'Admission quotas', qk2: 'Tuition fees', qk3: 'Scholarships', qk4: 'Video guide',
      newsLead: 'Research, partnerships and student life — first-hand.',
    },
  };
  const nodes = $$('[data-i18n]');
  const ariaNodes = $$('[data-i18n-aria]');
  const phNodes = $$('[data-i18n-ph]');
  dict.uz = {};
  nodes.forEach((n) => { dict.uz[n.dataset.i18n] = n.textContent.trim(); });
  ariaNodes.forEach((n) => { dict.uz[n.dataset.i18nAria] = n.getAttribute('aria-label'); });
  phNodes.forEach((n) => { dict.uz[n.dataset.i18nPh] = n.getAttribute('placeholder'); });

  const langBtns = $$('.lang-btn');
  // Tarjima qilingan tugun o'z lang'ini oladi; tarjimasiz konteynerlar lang="uz" bo'lib qoladi
  function setLang(lang) {
    const d = dict[lang];
    nodes.forEach((n) => { if (d[n.dataset.i18n]) { n.textContent = d[n.dataset.i18n]; n.lang = lang; } });
    ariaNodes.forEach((n) => { if (d[n.dataset.i18nAria]) n.setAttribute('aria-label', d[n.dataset.i18nAria]); });
    phNodes.forEach((n) => { if (d[n.dataset.i18nPh]) n.setAttribute('placeholder', d[n.dataset.i18nPh]); });
    document.documentElement.lang = lang;
    applyTheme(document.documentElement.dataset.theme);
    if (window.unigeoSearchLang) window.unigeoSearchLang();
    langBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    document.dispatchEvent(new CustomEvent('unigeo:lang', { detail: lang })); // src/news.js qayta chizadi
  }
  langBtns.forEach((b) => b.addEventListener('click', () => { setLang(b.dataset.lang); storage.set('unigeo.lang', b.dataset.lang); }));
  const urlLang = new URLSearchParams(location.search).get('lang');
  const storedLang = storage.get('unigeo.lang');
  setLang(dict[urlLang] ? urlLang : (dict[storedLang] ? storedLang : 'uz'));
})();
