// Progressive enhancement: page works cleanly even without JS.
(function () {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const storage = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } },
  };
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  // ================= 1. Navigation Mega-Menu (smooth hover + click + keyboard) =================
  const navItems = $$('#desktopNav .nav-item');
  const closeTimers = new WeakMap();

  function setItemOpen(item, open) {
    const t = $('.nav-trigger', item);
    item.dataset.open = String(open);
    t.setAttribute('aria-expanded', String(open));
    $('svg', t).classList.toggle('rotate-180', open);
  }

  function closeAllNav(except) {
    navItems.forEach((item) => {
      if (item === except) return;
      clearTimeout(closeTimers.get(item));
      setItemOpen(item, false);
    });
  }

  navItems.forEach((item) => {
    const trigger = $('.nav-trigger', item);

    trigger.addEventListener('click', () => {
      const open = item.dataset.open !== 'true';
      closeAllNav(item);
      setItemOpen(item, open);
    });

    item.addEventListener('pointerenter', (e) => {
      if (e.pointerType === 'touch') return;
      if (document.activeElement && document.activeElement.closest('#desktopNav') && !item.contains(document.activeElement)) {
        document.activeElement.blur();
      }
      clearTimeout(closeTimers.get(item));
      closeAllNav(item);
      setItemOpen(item, true);
    });

    item.addEventListener('pointerleave', (e) => {
      if (e.pointerType === 'touch') return;
      clearTimeout(closeTimers.get(item));
      closeTimers.set(item, setTimeout(() => setItemOpen(item, false), 140));
    });

    item.addEventListener('focusout', (e) => {
      if (!item.contains(e.relatedTarget)) setItemOpen(item, false);
    });
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('#desktopNav')) closeAllNav();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const open = $('#desktopNav .nav-item[data-open="true"]');
    if (open) {
      closeAllNav();
      $('.nav-trigger', open).focus();
    }
  });

  // ================= 2. Mobile Drawer (focus trap + Esc) =================
  const drawer = $('#mobileMenu');
  const openBtn = $('#menuOpen');
  if (drawer && openBtn) {
    const focusables = () => $$('a[href], button, summary', drawer).filter((el) => el.offsetParent !== null);
    function openDrawer() {
      drawer.classList.remove('hidden');
      document.body.style.overflow = 'hidden';
      openBtn.setAttribute('aria-expanded', 'true');
      const f = focusables();
      if (f[0]) f[0].focus();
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
      if (!first) return;
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    window.matchMedia('(min-width: 1280px)').addEventListener('change', (e) => {
      if (e.matches && !drawer.classList.contains('hidden')) closeDrawer();
    });
  }

  // ================= 3. Showcase Tabs (Education vs Research Labs) & Header Search =================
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

  const showcaseTabs = $('#showcaseTabs');
  if (showcaseTabs) {
    const eduPanel = $('#sc-panel-edu');
    const sciPanel = $('#sc-panel-sci');
    const selectShowcase = setupTabs(showcaseTabs, (tab) => {
      const isSci = tab.dataset.scTab === 'sci';
      eduPanel.toggleAttribute('data-js-hidden', isSci);
      sciPanel.toggleAttribute('data-js-hidden', !isSci);
    }, H);

    // Links targeting #ilm-fan automatically switch to the Science & Labs tab
    $$('a[href$="#ilm-fan"]').forEach((a) => a.addEventListener('click', () => {
      const sciTab = $('#sc-tab-sci');
      if (sciTab) selectShowcase(sciTab, false);
    }));
    $$('a[href$="#dasturlar"]').forEach((a) => a.addEventListener('click', () => {
      const eduTab = $('#sc-tab-edu');
      if (eduTab) selectShowcase(eduTab, false);
    }));
    if (location.hash === '#ilm-fan' && $('#sc-tab-sci')) {
      selectShowcase($('#sc-tab-sci'), false);
    }
  }

  // ================= 3a. Expandable Header Search =================
  const hdrSearchBtn = $('#headerSearchToggle');
  const hdrSearchBar = $('#headerSearchBar');
  const hdrSearchInput = $('#headerSearchInput');
  const hdrSearchClose = $('#headerSearchClose');
  const hdrSearchForm = $('#headerSearchForm');
  if (hdrSearchBtn && hdrSearchBar) {
    function setSearchOpen(open) {
      hdrSearchBar.classList.toggle('hidden', !open);
      hdrSearchBtn.setAttribute('aria-expanded', String(open));
      if (open) {
        closeAllNav();
        if (hdrSearchInput) hdrSearchInput.focus();
      }
    }
    hdrSearchBtn.addEventListener('click', () => setSearchOpen(hdrSearchBar.classList.contains('hidden')));
    if (hdrSearchClose) hdrSearchClose.addEventListener('click', () => { setSearchOpen(false); hdrSearchBtn.focus(); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !hdrSearchBar.classList.contains('hidden')) {
        setSearchOpen(false);
        hdrSearchBtn.focus();
      }
    });
    if (hdrSearchForm) {
      hdrSearchForm.addEventListener('submit', (e) => {
        const val = (hdrSearchInput?.value || '').trim();
        if (!val) { e.preventDefault(); return; }
        e.preventDefault();
        location.href = `/search?q=${encodeURIComponent(val)}`;
      });
    }
  }

  // ================= 4. Accessibility Mode (Font Size & High Contrast) =================
  const a11yBtn = $('#a11yToggle');
  const a11yPanel = $('#a11yPanel');
  const a11yFontBtn = $('#a11yFontBtn');
  const a11yContrastBtn = $('#a11yContrastBtn');
  const a11yResetBtn = $('#a11yResetBtn');
  if (a11yBtn && a11yPanel) {
    function syncA11y() {
      const large = storage.get('unigeo.a11y.font') === '1';
      const contrast = storage.get('unigeo.a11y.contrast') === '1';
      document.documentElement.classList.toggle('a11y-large', large);
      document.documentElement.classList.toggle('a11y-contrast', contrast);
      if (a11yFontBtn) a11yFontBtn.setAttribute('aria-pressed', String(large));
      if (a11yContrastBtn) a11yContrastBtn.setAttribute('aria-pressed', String(contrast));
    }
    function setA11yOpen(open) {
      a11yPanel.classList.toggle('hidden', !open);
      a11yBtn.setAttribute('aria-expanded', String(open));
    }
    syncA11y();
    a11yBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setA11yOpen(a11yPanel.classList.contains('hidden'));
    });
    if (a11yFontBtn) a11yFontBtn.addEventListener('click', () => {
      storage.set('unigeo.a11y.font', storage.get('unigeo.a11y.font') === '1' ? '0' : '1');
      syncA11y();
    });
    if (a11yContrastBtn) a11yContrastBtn.addEventListener('click', () => {
      storage.set('unigeo.a11y.contrast', storage.get('unigeo.a11y.contrast') === '1' ? '0' : '1');
      syncA11y();
    });
    if (a11yResetBtn) a11yResetBtn.addEventListener('click', () => {
      storage.set('unigeo.a11y.font', '0');
      storage.set('unigeo.a11y.contrast', '0');
      syncA11y();
    });
    document.addEventListener('click', (e) => {
      if (!e.target.closest('#a11yPanel') && !e.target.closest('#a11yToggle')) setA11yOpen(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !a11yPanel.classList.contains('hidden')) {
        setA11yOpen(false);
        a11yBtn.focus();
      }
    });
  }

  // ================= 5. Full Multilingual Support (UZ / RU / EN) =================
  const pageMeta = {
    uz: {
      title: 'Geologiya fanlari universiteti — Toshkent',
      desc: 'Geologiya fanlari universiteti (GFU), Toshkent. Fundamental ilm-fan, 5 ta ilmiy-tadqiqot instituti va tog‘ ekspeditsiyalarini birlashtiruvchi oliy ta’lim va tadqiqot markazi.',
    },
    ru: {
      title: 'Университет геологических наук — Ташкент',
      desc: 'Университет геологических наук (Ташкент). Ведущий вуз и научный центр, объединяющий 5 исследовательских институтов, фундаментальную науку и горные экспедиции.',
    },
    en: {
      title: 'University of Geological Sciences — Tashkent',
      desc: 'University of Geological Sciences, Tashkent. Uzbekistan’s premier higher education and research hub uniting five national institutes, laboratories, and mountain fieldwork.',
    },
  };

  const dict = {
    ru: {
      skip: 'Перейти к основному содержанию',
      utilNav: 'Внутренние системы',
      uHemis: 'HEMIS',
      uLib: 'Э-Библиотека',
      uReception: 'Виртуальная приёмная',
      a11y: 'Специальные возможности',
      a11yShort: 'Спец. возможности',
      a11yFont: 'Крупный шрифт',
      a11yContrast: 'Высокий контраст',
      a11yReset: 'Сбросить настройки',
      logoLabel: 'Университет геологических наук — главная',
      uniName: 'Университет геологических наук',
      mainNav: 'Главное меню',
      search: 'Поиск по сайту',
      searchClose: 'Закрыть поиск',
      headerSearchPh: 'Поиск по направлению или ключевому слову…',
      ctaApply: 'Приём 2026',
      menuOpen: 'Открыть меню',
      menuTitle: 'Меню',
      menuClose: 'Закрыть меню',
      mobileNav: 'Мобильное меню',

      navAdm: 'Абитуриентам',
      navEdu: 'Образование',
      navSci: 'Наука',
      navUni: 'Университет',
      navIntl: 'Международные связи',
      navNews: 'Новости',

      nEduBach: 'Бакалавриат',
      nEduBachD: '11 специализированных инженерно-геологических программ',
      nEduMast: 'Магистратура',
      nEduMastD: '6 углублённых научно-практических специальностей',
      nEduJoint: 'Совместные программы',
      nEduJointD: '5 программ двойного диплома с зарубежными вузами',

      nUniAbout: 'Об университете',
      nUniAboutD: 'История, миссия и стратегические приоритеты',
      nUniLeadership: 'Руководство',
      nUniLeadershipD: 'Ректорат и график приёмных дней',
      nUniStruct: 'Организационная структура',
      nUniStructD: 'Факультеты, отделы и научные институты',
      nUniCouncil: 'Учёный совет',
      nUniCouncilD: 'Решения совета и защиты диссертаций',
      nUniDocs: 'Нормативные документы',
      nUniDocsD: 'Положения, приказы и внутренний порядок',
      nUniFinance: 'Финансовые отчёты',
      nUniFinanceD: 'Открытый бюджет и финансовая прозрачность',
      nUniField: 'Полигон Аксаката',
      nUniFieldD: 'Горная учебно-полевая и экспедиционная база',
      nUniFaq: 'Вопросы и ответы',
      nUniFaqD: 'Ответы по поступлению, общежитию и обучению',

      nAdmProgs: 'Направления обучения',
      nAdmProgsD: 'Специальности бакалавриата и магистратуры',
      nAdmQuotas: 'Квоты приёма',
      nAdmQuotasD: 'Государственные гранты и контрактные места',
      nAdmFees: 'Стоимость контракта',
      nAdmFeesD: 'Размеры оплаты обучения за учебный год',
      nAdmGuide: 'Памятка абитуриенту',
      nAdmGuideD: 'Этапы и сроки подачи документов',
      nAdmTests: 'Результаты тестов',
      nAdmTestsD: 'Вступительные экзамены и проходные баллы',
      nAdmIntl: 'Иностранным абитуриентам',
      nAdmIntlD: 'Правила приёма для зарубежных граждан',

      nSciActivity: 'Научная деятельность',
      nSciActivityD: 'Фундаментальные проекты, гранты и публикации',
      nSciInstitutes: 'Научные институты',
      nSciInstitutesD: '5 профильных научно-исследовательских институтов',
      nSciLabs: 'Лаборатории',
      nSciLabsD: 'Центры геохимии, петрологии и анализа',
      nSciDepts: 'Кафедры',
      nSciDeptsD: 'Деятельность 6 профильных академических кафедр',
      nSciConf: 'Конференции',
      nSciConfD: 'Международные форумы и научные сборники',
      nSciSdg: 'Устойчивое развитие',
      nSciSdgD: 'Экологическая геология и «зелёные» инициативы',

      nStuSchedule: 'Расписание занятий',
      nStuScheduleD: 'Еженедельный график факультетов и групп',
      nStuExams: 'График экзаменов',
      nStuExamsD: 'Даты промежуточного и итогового контроля',
      nStuLms: 'Платформа LMS',
      nStuLmsD: 'Электронные курсы и учебные материалы',
      nStuGrants: 'Стипендии',
      nStuGrantsD: 'Конкурсы государственных и именных стипендий',
      nStuDocs: 'Необходимые документы',
      nStuDocsD: 'Образцы заявлений и справок для студентов',
      nStuVacancy: 'Вакансии',
      nStuVacancyD: 'Открытые позиции для преподавателей и учёных',

      nIntlPartners: 'Университеты-партнёры',
      nIntlPartnersD: 'Сотрудничество с 20 ведущими зарубежными вузами',
      nIntlExchange: 'Академический обмен',
      nIntlExchangeD: 'Программы стажировок для студентов и учёных',
      nIntlActivity: 'Международные проекты',
      nIntlActivityD: 'Глобальные гранты и совместные экспедиции',
      nIntlFaculty: 'Зарубежные профессора',
      nIntlFacultyD: 'Лекции приглашённых международных экспертов',
      nIntlSummer: 'Летние школы',
      nIntlSummerD: 'Международные геологические полевые школы',
      nIntlLocal: 'Отраслевое партнёрство',
      nIntlLocalD: 'Кооперация с горными и нефтегазовыми компаниями',

      heroTag: 'Университет геологических наук',
      heroL1: 'От тайн недр Земли —',
      heroL2: 'к технологиям будущего',
      heroLead: 'Объединяем фундаментальную науку, 5 ведущих исследовательских институтов и горные экспедиции для подготовки геологов нового поколения.',
      heroCta1: 'Абитуриентам — Приём',
      heroCta2: 'Научные центры',
      heroCta3: 'Учебные программы',
      heroImgAlt: 'Кампус и учебные корпуса Университета геологических наук',

      audEyebrow: 'Навигация по порталу',
      audTitle: 'Выберите нужное направление работы',
      audAdmTag: 'Абитуриентам',
      audAdmDesc: 'Обучайтесь в современных лабораториях, участвуйте в горных экспедициях и постройте востребованную карьеру инженера-геолога.',
      audAdmCta: 'Порядок подачи документов',
      nEduTracks: 'Бакалавриат и магистратура',
      nAdmComm: 'Квоты приёма и сроки',
      nAdmScores: 'Проходные баллы и результаты',
      nAdmGrants: 'Гранты и стоимость обучения',

      audSciTag: 'Наука и исследования',
      audSciDesc: 'Прогнозирование минеральных ресурсов, геологическое картирование, международные гранты и научные публикации ведущих институтов.',
      audSciCta: 'Изучить научные проекты',
      nSciGeoLabs: 'Геологические лаборатории',
      nSciExpeditions: 'Экспедиции и полевой полигон',
      nSciJournals: 'Научные журналы и конференции',

      audStuTag: 'Студентам и преподавателям',
      audStuDesc: 'Мгновенный доступ к системе HEMIS, электронной библиотеке, расписанию занятий и программам академической мобильности.',
      audStuCta: 'Войти в портал HEMIS',
      nStuHemisSys: 'Информационная система HEMIS',
      nStuLib: 'Электронная библиотека',

      audIntlTag: 'Международное сотрудничество',
      audIntlDesc: 'Совместные программы с зарубежными вузами, международные геологические форумы и проекты академического обмена.',
      audIntlCta: 'Смотреть международные программы',
      nIntlProjects: 'Международные проекты',
      nUniFaculties: 'Факультеты и кафедры',

      scEyebrow: 'Образование и наука',
      scTitle: 'Образовательные программы и научные центры',
      scLead: 'Подготовка специалистов на стыке фундаментальной науки, горных экспедиций и высокоточных лабораторных исследований.',
      scTabsAria: 'Направления и лаборатории',
      scTabEdu: 'Направления обучения',
      scTabSci: 'Научные лаборатории и центры',
      scNote: '11 программ бакалавриата, 6 магистратуры, 5 совместных программ и 5 научно-исследовательских институтов.',
      scAllBtn: 'Смотреть все программы',

      scEdu1Tag: 'Бакалавриат · 4 года',
      scEdu1Title: 'Геология и полезные ископаемые',
      scEdu1Desc: 'Строение земной коры, поиск рудных залежей и оценка запасов.',
      scEdu1Cta: 'Изучить программу',
      scEdu2Tag: 'Бакалавриат / Магистратура',
      scEdu2Title: 'Геология нефти и газа',
      scEdu2Desc: '3D-моделирование пластов нефти и газа и проектирование добычи.',
      scEdu2Cta: 'Смотреть нефтегазовый трек',
      scEdu3Tag: 'Бакалавриат · 4 года',
      scEdu3Title: 'Гидрогеология и экология',
      scEdu3Desc: 'Охрана подземных вод, инженерная геология и экологический контроль.',
      scEdu3Cta: 'Изучить гидрогеологию',
      scEdu4Tag: 'Бакалавриат / Магистратура',
      scEdu4Title: 'Цифровая геология и ГИС',
      scEdu4Desc: 'Спутниковый мониторинг, ГИС-карты и ИИ-анализ геологических данных.',
      scEdu4Cta: 'Смотреть ГИС-программы',

      scSci1Tag: 'Научная лаборатория',
      scSci1Title: 'Минеральные ресурсы и петрология',
      scSci1Desc: 'Рентгеноспектральный и микроскопический анализ руд и горных пород.',
      scSci1Cta: 'Познакомиться с лабораториями',
      scSci2Tag: 'Научный кластер',
      scSci2Title: 'Пять научно-исследовательских институтов',
      scSci2Desc: 'Стратегические исследования в геологии, гидрогеологии и нефтегазе.',
      scSci2Cta: 'Открыть структуру институтов',
      scSci3Tag: 'Полевая экспедиция',
      scSci3Title: 'Полевой полигон Аксаката',
      scSci3Desc: 'Горная база в Ташкентской области для полевого картирования.',
      scSci3Cta: 'Изучить полевой полигон',
      scSci4Tag: 'Исследовательский центр',
      scSci4Title: 'Цифровая геология и научный фонд',
      scSci4Desc: 'Электронный геологический фонд, коллекция минералов и форумы.',
      scSci4Cta: 'Читать исследования',

      findLabel: 'Направление или предмет',
      findBtn: 'Найти',

      newsEyebrow: 'Пресс-служба',
      newsTitle: 'Новости и события университета',
      newsLead: 'Научные открытия, международные экспедиции и главные события жизни кампуса из первых рук.',
      newsAll: 'Читать все новости',
      newsTabsLabel: 'Разделы новостей',
      crumbLabel: 'Навигационная цепочка',
      crumbHome: 'Главная',
      newsPageTitle: 'Новости и объявления',
      galTitle: 'Фотогалерея',
      relTitle: 'Другие новости',

      ns1Tag: 'Международное сотрудничество',
      ns1Title: 'С делегацией Алжира достигнуты договорённости о совместных исследованиях и обмене кадрами',
      ns1Exc: 'Делегация во главе с министром горнодобывающей промышленности Алжира Мурадом Ханифи ознакомилась с лабораториями вуза и обсудила запуск совместных проектов.',
      ns2Tag: 'Студенческая жизнь',
      ns2Title: 'Студенческая дружина «Калкон» расширила программы инициатив и безопасности кампуса',
      ns3Tag: 'Наука',
      ns3Title: 'Открыт приём заявок на республиканский конкурс инновационных стартапов среди молодых геологов',
      ns4Tag: 'Наука',
      ns4Title: 'В Геологическом музее прошла выставка редких минералов и открытая лекция для молодёжи',
      ns5Tag: 'Студенческая жизнь',
      ns5Title: 'Факультетские команды выступили в пяти дисциплинах на университетской спартакиаде',

      statsEyebrow: 'Ключевые показатели',
      statsTitle: 'Масштаб образования и науки',
      statsNote: 'Включая 5 научно-исследовательских институтов и 6 профильных кафедр',
      statStud: 'Обучающихся студентов',
      statProf: 'Профессоров и преподавателей',
      statProg: 'Образовательных программ',
      statIntl: 'Зарубежных вузов-партнёров',

      partnersTitle: 'Министерства и стратегические партнёры',
      ptRoleMin: 'Государственное ведомство',
      ptRoleInd: 'Стратегический партнёр',
      ptMinGeo: 'Министерство горнодобывающей промышленности и геологии',
      ptMinEdu: 'Министерство высшего образования, науки и инноваций',
      ptNgmk: 'Навоийский горно-металлургический комбинат',
      ptAgmk: 'Алмалыкский горно-металлургический комбинат',
      ptUng: 'АО «Узбекнефтегаз»',
      ptUran: 'ГП «Навоийуран»',

      footDesc: 'Ведущий образовательный и исследовательский центр в области геологии, горного дела и наук о Земле при Министерстве горнодобывающей промышленности и геологии Республики Узбекистан.',
      footAddr: 'г. Ташкент, Мирзо-Улугбекский район, ул. Олимлар, 64',
      footDocs: 'Документы',
      footEduSci: 'Образование и наука',
      footBach: 'Бакалавриат',
      footMast: 'Магистратура',
      footPhd: 'Докторантура',
      footCouncils: 'Учёные советы',
      footQuick: 'Быстрые ссылки',
      footCopy: '© 2020–2026 Университет геологических наук. Все права защищены.',
      footSitemap: 'Карта сайта',
      footAnticorr: 'Противодействие коррупции',
    },
    en: {
      skip: 'Skip to main content',
      utilNav: 'Internal portals',
      uHemis: 'HEMIS',
      uLib: 'E-Library',
      uReception: 'Virtual Reception',
      a11y: 'Accessibility options',
      a11yShort: 'Accessibility',
      a11yFont: 'Large text',
      a11yContrast: 'High contrast',
      a11yReset: 'Reset defaults',
      logoLabel: 'University of Geological Sciences — home',
      uniName: 'University of Geological Sciences',
      mainNav: 'Main navigation',
      search: 'Search site',
      searchClose: 'Close search',
      headerSearchPh: 'Search degree programmes or keywords…',
      ctaApply: 'Admissions 2026',
      menuOpen: 'Open menu',
      menuTitle: 'Menu',
      menuClose: 'Close menu',
      mobileNav: 'Mobile navigation',

      navAdm: 'Applicants',
      navEdu: 'Education',
      navSci: 'Research',
      navUni: 'University',
      navIntl: 'International',
      navNews: 'News',

      nEduBach: 'Bachelor’s',
      nEduBachD: '11 specialised geology and engineering tracks',
      nEduMast: 'Master’s',
      nEduMastD: '6 advanced scientific and applied specialisations',
      nEduJoint: 'Joint programmes',
      nEduJointD: '5 dual-degree tracks with foreign universities',

      nUniAbout: 'About the University',
      nUniAboutD: 'History, mission, and strategic priorities',
      nUniLeadership: 'Leadership',
      nUniLeadershipD: 'Rectorate and public reception hours',
      nUniStruct: 'Structure',
      nUniStructD: 'Faculties, offices, and research institutes',
      nUniCouncil: 'Academic Council',
      nUniCouncilD: 'Council decisions and dissertation defences',
      nUniDocs: 'Regulations',
      nUniDocsD: 'Charters, decrees, and academic policies',
      nUniFinance: 'Financial Reports',
      nUniFinanceD: 'Open budget and financial transparency',
      nUniField: 'Oqsoqota Field Range',
      nUniFieldD: 'Mountain field training and research base',
      nUniFaq: 'FAQs',
      nUniFaqD: 'Answers on admissions, housing, and study',

      nAdmProgs: 'Degree Programmes',
      nAdmProgsD: 'Bachelor’s and Master’s specialisations',
      nAdmQuotas: 'Admission Quotas',
      nAdmQuotasD: 'State grant and tuition-funded seats',
      nAdmFees: 'Tuition Fees',
      nAdmFeesD: 'Annual tuition schedules and benefits',
      nAdmGuide: 'Applicant Guide',
      nAdmGuideD: 'Application steps and submission deadlines',
      nAdmTests: 'Exam Results',
      nAdmTestsD: 'Entrance exams and passing score tables',
      nAdmIntl: 'International Applicants',
      nAdmIntlD: 'Admission rules for foreign citizens',

      nSciActivity: 'Research Activity',
      nSciActivityD: 'Fundamental projects, grants, and publications',
      nSciInstitutes: 'Research Institutes',
      nSciInstitutesD: '5 national geoscience research institutes',
      nSciLabs: 'Laboratories',
      nSciLabsD: 'Geochemistry, petrology, and analysis centres',
      nSciDepts: 'Departments',
      nSciDeptsD: '6 specialised academic teaching departments',
      nSciConf: 'Conferences',
      nSciConfD: 'International symposia and proceedings',
      nSciSdg: 'Sustainability',
      nSciSdgD: 'Environmental geology and green initiatives',

      nStuSchedule: 'Class Schedule',
      nStuScheduleD: 'Weekly timetable by faculty and group',
      nStuExams: 'Exam Schedule',
      nStuExamsD: 'Midterm and final assessment calendar',
      nStuLms: 'LMS Platform',
      nStuLmsD: 'Online courses and study materials',
      nStuGrants: 'Scholarships',
      nStuGrantsD: 'State and named scholarship competitions',
      nStuDocs: 'Required Documents',
      nStuDocsD: 'Official forms and student templates',
      nStuVacancy: 'Vacancies',
      nStuVacancyD: 'Open academic and research staff roles',

      nIntlPartners: 'Partner Universities',
      nIntlPartnersD: 'Cooperation with 20 leading foreign universities',
      nIntlExchange: 'Academic Exchange',
      nIntlExchangeD: 'Student and researcher mobility programmes',
      nIntlActivity: 'International Projects',
      nIntlActivityD: 'Global grants and joint field expeditions',
      nIntlFaculty: 'Visiting Faculty',
      nIntlFacultyD: 'Guest lectures by international experts',
      nIntlSummer: 'Summer Schools',
      nIntlSummerD: 'International geological field schools',
      nIntlLocal: 'Industry Ties',
      nIntlLocalD: 'Partnerships with mining and energy enterprises',

      heroTag: 'University of Geological Sciences',
      heroL1: 'From Earth’s deep strata',
      heroL2: 'to future technologies',
      heroLead: 'Uniting fundamental science, five national research institutes, and mountain field expeditions to train the next generation of geologists.',
      heroCta1: 'Admissions & Entry',
      heroCta2: 'Research Centres',
      heroCta3: 'Degree Programmes',
      heroImgAlt: 'University of Geological Sciences campus and academic buildings',

      audEyebrow: 'Dedicated Pathways',
      audTitle: 'Find your pathway at the University',
      audAdmTag: 'Prospective Students',
      audAdmDesc: 'Train in modern laboratories, join mountain field expeditions, and launch an in-demand geological engineering career.',
      audAdmCta: 'Explore admission steps',
      nEduTracks: 'Bachelor’s & Master’s tracks',
      nAdmComm: 'Admission quotas & deadlines',
      nAdmScores: 'Passing scores & results',
      nAdmGrants: 'Grants & tuition fees',

      audSciTag: 'Science & Research',
      audSciDesc: 'Advancing mineral exploration, geological mapping, international research grants, and peer-reviewed earth science publications.',
      audSciCta: 'Explore research institutes',
      nSciGeoLabs: 'Geological laboratories',
      nSciExpeditions: 'Expeditions & field range',
      nSciJournals: 'Journals & conferences',

      audStuTag: 'Students & Faculty',
      audStuDesc: 'Instant access to the HEMIS portal, digital library, class schedules, and academic mobility resources.',
      audStuCta: 'Access HEMIS portal',
      nStuHemisSys: 'HEMIS information system',
      nStuLib: 'Electronic Library',

      audIntlTag: 'International Cooperation',
      audIntlDesc: 'Global joint-degree programmes, international geological forums, and collaborative research with foreign partner universities.',
      audIntlCta: 'View global partnerships',
      nIntlProjects: 'International projects',
      nUniFaculties: 'Faculties & departments',

      scEyebrow: 'Programmes & Research',
      scTitle: 'Academic programmes and research centres',
      scLead: 'Training specialists at the intersection of earth science theory, mountain fieldwork, and precision laboratory analysis.',
      scTabsAria: 'Programmes and laboratories',
      scTabEdu: 'Degree Programmes',
      scTabSci: 'Research Labs & Centres',
      scNote: '11 Bachelor’s, 6 Master’s, 5 joint dual-degree tracks, and 5 national research institutes.',
      scAllBtn: 'View all programmes',

      scEdu1Tag: 'Bachelor’s · 4 years',
      scEdu1Title: 'Geology & Mineral Resources',
      scEdu1Desc: 'Study Earth’s crust structure, ore prospecting, and reserve evaluation.',
      scEdu1Cta: 'Explore geology track',
      scEdu2Tag: 'Bachelor’s / Master’s',
      scEdu2Title: 'Oil & Gas Geology',
      scEdu2Desc: 'Model hydrocarbon reservoirs in 3D and master modern extraction.',
      scEdu2Cta: 'View oil & gas track',
      scEdu3Tag: 'Bachelor’s · 4 years',
      scEdu3Title: 'Hydrogeology & Ecology',
      scEdu3Desc: 'Manage groundwater resources and safeguard mining ecosystems.',
      scEdu3Cta: 'Explore hydrogeology',
      scEdu4Tag: 'Bachelor’s / Master’s',
      scEdu4Title: 'Digital Geology & GIS',
      scEdu4Desc: 'Apply satellite remote sensing, GIS mapping, and AI to earth data.',
      scEdu4Cta: 'Explore digital geology',

      scSci1Tag: 'Research Laboratory',
      scSci1Title: 'Mineral Resources & Petrology',
      scSci1Desc: 'Precision X-ray spectral and microscopic analysis of ores and rocks.',
      scSci1Cta: 'Tour the laboratories',
      scSci2Tag: 'Research Cluster',
      scSci2Title: 'Five Research Institutes',
      scSci2Desc: 'National research across geology, hydrogeology, oil, gas, and minerals.',
      scSci2Cta: 'View research institutes',
      scSci3Tag: 'Field Expedition',
      scSci3Title: 'Oqsoqota Field Training Range',
      scSci3Desc: 'Mountain field campus for hands-on geological mapping and surveys.',
      scSci3Cta: 'Explore field range',
      scSci4Tag: 'Research Centre',
      scSci4Title: 'Digital Geology & Archive Fund',
      scSci4Desc: 'Digital geological archives, rare minerals, and scientific symposia.',
      scSci4Cta: 'Read about research',

      findLabel: 'Programme or subject',
      findBtn: 'Search',

      newsEyebrow: 'Newsroom',
      newsTitle: 'University news and events',
      newsLead: 'Scientific discoveries, international expeditions, and campus highlights directly from the University.',
      newsAll: 'Read all news',
      newsTabsLabel: 'News categories',
      crumbLabel: 'Breadcrumb',
      crumbHome: 'Home',
      newsPageTitle: 'News and announcements',
      galTitle: 'Photo gallery',
      relTitle: 'Related news',

      ns1Tag: 'International',
      ns1Title: 'Algerian delegation agrees on joint geological research and academic exchange',
      ns1Exc: 'Led by Algeria’s Mining Minister Mourad Hanifi, the delegation toured university laboratories to launch collaborative mineral exploration and training initiatives.',
      ns2Tag: 'Campus Life',
      ns2Title: 'Student safety and civic leadership team Qalqon expands campus initiatives',
      ns3Tag: 'Research',
      ns3Title: 'Applications open for national geological innovation and startup competition',
      ns4Tag: 'Research',
      ns4Title: 'Geological Museum hosts rare minerals exhibition and open lecture for young scholars',
      ns5Tag: 'Campus Life',
      ns5Title: 'Faculty teams compete across five sports at annual University Spartakiad',

      statsEyebrow: 'By the Numbers',
      statsTitle: 'Academic and research scale',
      statsNote: 'Including 5 national research institutes and 6 specialised academic departments',
      statStud: 'Enrolled students',
      statProf: 'Academic faculty members',
      statProg: 'Degree programmes',
      statIntl: 'International partner universities',

      partnersTitle: 'Ministries & Strategic Industry Partners',
      ptRoleMin: 'Government Ministry',
      ptRoleInd: 'Strategic Partner',
      ptMinGeo: 'Ministry of Mining Industry and Geology',
      ptMinEdu: 'Ministry of Higher Education, Science and Innovations',
      ptNgmk: 'Navoi Mining and Metallurgical Combine',
      ptAgmk: 'Almalyk Mining and Metallurgical Combine',
      ptUng: 'Uzbekneftegaz JSC',
      ptUran: 'Navoiyuran State Enterprise',

      footDesc: 'Uzbekistan’s premier higher education and research institution in geology, mining, and earth sciences under the Ministry of Mining Industry and Geology.',
      footAddr: '64 Olimlar Street, Mirzo Ulugbek District, Tashkent',
      footDocs: 'Documents',
      footEduSci: 'Education & Research',
      footBach: 'Bachelor’s',
      footMast: 'Master’s',
      footPhd: 'Doctoral Studies',
      footCouncils: 'Academic Councils',
      footQuick: 'Quick Links',
      footCopy: '© 2020–2026 University of Geological Sciences. All rights reserved.',
      footSitemap: 'Sitemap',
      footAnticorr: 'Anti-Corruption',
    },
  };

  const nodes = $$('[data-i18n]');
  const ariaNodes = $$('[data-i18n-aria]');
  const phNodes = $$('[data-i18n-ph]');
  const altNodes = $$('[data-i18n-alt]');
  dict.uz = {};
  nodes.forEach((n) => { dict.uz[n.dataset.i18n] = n.textContent.trim(); });
  ariaNodes.forEach((n) => { dict.uz[n.dataset.i18nAria] = n.getAttribute('aria-label'); });
  phNodes.forEach((n) => { dict.uz[n.dataset.i18nPh] = n.getAttribute('placeholder'); });
  altNodes.forEach((n) => { dict.uz[n.dataset.i18nAlt] = n.getAttribute('alt'); });

  const langBtns = $$('.lang-btn');
  const metaDesc = $('meta[name="description"]');
  const isNewsPage = Boolean($('#viewList'));
  function setLang(lang) {
    const d = dict[lang] || dict.uz;
    nodes.forEach((n) => {
      if (!n.isConnected) return;
      const val = d[n.dataset.i18n];
      if (val) { n.textContent = val; }
    });
    ariaNodes.forEach((n) => {
      const val = d[n.dataset.i18nAria];
      if (val) n.setAttribute('aria-label', val);
    });
    phNodes.forEach((n) => {
      const val = d[n.dataset.i18nPh];
      if (val) n.setAttribute('placeholder', val);
    });
    altNodes.forEach((n) => {
      const val = d[n.dataset.i18nAlt];
      if (val) n.setAttribute('alt', val);
    });
    if (!isNewsPage && pageMeta[lang]) {
      document.title = pageMeta[lang].title;
      if (metaDesc) metaDesc.setAttribute('content', pageMeta[lang].desc);
    }
    document.documentElement.lang = lang;
    if (window.unigeoSearchLang) window.unigeoSearchLang();
    langBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === lang)));
    document.dispatchEvent(new CustomEvent('unigeo:lang', { detail: lang }));
  }

  langBtns.forEach((b) => b.addEventListener('click', () => {
    setLang(b.dataset.lang);
    storage.set('unigeo.lang', b.dataset.lang);
  }));
  const urlLang = new URLSearchParams(location.search).get('lang');
  const storedLang = storage.get('unigeo.lang');
  setLang(dict[urlLang] ? urlLang : (dict[storedLang] ? storedLang : 'uz'));
})();
