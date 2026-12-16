// Progressive enhancement: JS'siz ham sahifa to'liq o'qiladi (birinchi tab, bakalavriat kernlari, statik raqamlar).
(function () {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const storage = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } },
  };
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  // ================= 1. Jonli topografik xarita (hero canvas) =================
  // Marching squares bilan izochiziqlar: har 5-chizig'i "indeks gorizontal" (qalinroq), cho'qqi — oltin.
  (function contours() {
    const canvas = $('#contours');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const CELL = 14;
    const LEVELS = [];
    for (let v = -1.8; v <= 1.81; v += 0.2) LEVELS.push(+v.toFixed(2));
    let w = 0, h = 0, cols = 0, rows = 0, field = new Float32Array(0);
    let t = 0, running = false, visible = true, frame = 0;
    const mouse = { x: -9999, y: -9999, k: 0 };

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const r = canvas.getBoundingClientRect();
      w = r.width; h = r.height;
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(w / CELL) + 1; rows = Math.ceil(h / CELL) + 1;
      field = new Float32Array(cols * rows);
    }

    function sample() {
      const mx = mouse.x, my = mouse.y, mk = mouse.k;
      for (let j = 0; j < rows; j++) {
        const y = j * CELL;
        for (let i = 0; i < cols; i++) {
          const x = i * CELL;
          let v = Math.sin(x * 0.0042 + t) * Math.cos(y * 0.0055 - t * 0.7)
            + 0.55 * Math.sin((x + y) * 0.0031 + t * 1.3)
            + 0.35 * Math.cos(x * 0.009 - y * 0.007 - t * 0.5)
            + 0.9 * Math.exp(-(((x - w * 0.78) ** 2) / 90000 + ((y - h * 0.45) ** 2) / 60000)); // tog' tizmasi o'ngda
          if (mk > 0) {
            const dx = x - mx, dy = y - my;
            v += 1.3 * mk * Math.exp(-(dx * dx + dy * dy) / 16000);
          }
          field[j * cols + i] = v;
        }
      }
    }

    // Ranglar CSS o'zgaruvchilaridan — mavzu almashganda qayta o'qiladi
    let palette = {};
    function readPalette() {
      const cs = getComputedStyle(document.documentElement);
      const light = document.documentElement.dataset.theme === 'light';
      palette = { line: cs.getPropertyValue('--contour').trim().split(/\s+/).join(','), peak: cs.getPropertyValue('--contour-peak').trim().split(/\s+/).join(','), strong: light ? 0.45 : 0.5, weak: light ? 0.22 : 0.24 };
    }
    readPalette();
    window.unigeoRepaint = () => { readPalette(); draw(); };
    function draw() {
      ctx.clearRect(0, 0, w, h);
      sample();
      LEVELS.forEach((lv, li) => {
        const index = li % 5 === 0;
        const top = lv >= 1.6;
        ctx.beginPath();
        for (let j = 0; j < rows - 1; j++) {
          for (let i = 0; i < cols - 1; i++) {
            const a = field[j * cols + i], b = field[j * cols + i + 1];
            const c = field[(j + 1) * cols + i + 1], d = field[(j + 1) * cols + i];
            const code = (a > lv ? 8 : 0) | (b > lv ? 4 : 0) | (c > lv ? 2 : 0) | (d > lv ? 1 : 0);
            if (code === 0 || code === 15) continue;
            const x = i * CELL, y = j * CELL;
            const T = [x + CELL * (lv - a) / (b - a), y];
            const R = [x + CELL, y + CELL * (lv - b) / (c - b)];
            const B = [x + CELL * (lv - d) / (c - d), y + CELL];
            const L = [x, y + CELL * (lv - a) / (d - a)];
            const seg = (p, q) => { ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); };
            switch (code) {
              case 1: case 14: seg(L, B); break;
              case 2: case 13: seg(B, R); break;
              case 3: case 12: seg(L, R); break;
              case 4: case 11: seg(T, R); break;
              case 5: seg(L, T); seg(B, R); break;
              case 6: case 9: seg(T, B); break;
              case 7: case 8: seg(L, T); break;
              case 10: seg(L, B); seg(T, R); break;
            }
          }
        }
        ctx.lineWidth = index ? 1.4 : 0.8;
        ctx.strokeStyle = top ? `rgba(${palette.peak},.85)` : index ? `rgba(${palette.line},${palette.strong})` : `rgba(${palette.line},${palette.weak})`;
        ctx.stroke();
      });
    }

    function loop() {
      if (!running) return;
      frame++;
      if (frame % 2 === 0) { // ~30 fps yetarli
        t += 0.006;
        mouse.k += ((mouse.x > -9000 ? 1 : 0) - mouse.k) * 0.08;
        draw();
      }
      requestAnimationFrame(loop);
    }
    function setRunning(on) {
      if (reduceMotion || document.documentElement.classList.contains('paused')) on = false;
      if (on && !running) { running = true; requestAnimationFrame(loop); }
      if (!on) running = false;
    }

    resize(); draw();
    let resizeQueued = false;
    window.addEventListener('resize', () => {
      if (resizeQueued) return;
      resizeQueued = true;
      requestAnimationFrame(() => { resizeQueued = false; resize(); draw(); });
    });
    window.unigeoMotion = () => setRunning(visible && !document.hidden);
    const hero = canvas.parentElement;
    hero.addEventListener('pointermove', (e) => { const r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
    hero.addEventListener('pointerleave', () => { mouse.x = -9999; mouse.y = -9999; });
    new IntersectionObserver(([en]) => { visible = en.isIntersecting; setRunning(visible && !document.hidden); }).observe(hero);
    document.addEventListener('visibilitychange', () => setRunning(visible && !document.hidden));
  })();

  // ================= 2. Chuqurlik o'lchagich + header + parallax =================
  (function depthGauge() {
    const layers = $$('[data-depth]');
    const depthEl = $('#gaugeDepth'), unitEl = $('#gaugeUnit'), layerEl = $('#gaugeLayer'), rail = $('#gaugeRail');
    const header = $('#siteHeader');
    const para = $$('[data-parallax]');
    const fmt = (n) => Math.round(n).toLocaleString('ru-RU').replace(/,/g, ' ');
    let ticking = false;

    function update() {
      ticking = false;
      const y = window.scrollY + window.innerHeight * 0.5;
      let i = 0;
      while (i < layers.length - 1 && layers[i + 1].offsetTop <= y) i++;
      const cur = layers[i], next = layers[i + 1];
      const d0 = +cur.dataset.depth;
      let depth = d0;
      if (next) {
        const p = Math.min(1, Math.max(0, (y - cur.offsetTop) / (next.offsetTop - cur.offsetTop)));
        depth = d0 + (+next.dataset.depth - d0) * (next.tagName === 'FOOTER' ? p ** 6 : p); // yadroga yaqinlashganda tezlashadi
      }
      if (depth >= 10000) { depthEl.textContent = fmt(depth / 1000); unitEl.textContent = 'km'; }
      else { depthEl.textContent = fmt(depth); unitEl.textContent = 'm'; }
      layerEl.textContent = cur.dataset.layer;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      rail.style.transform = `scaleY(${max > 0 ? window.scrollY / max : 0})`;

      const solid = window.scrollY > 24;
      header.classList.toggle('bg-surface/90', solid);
      header.classList.toggle('backdrop-blur', solid);
      header.classList.toggle('shadow-[0_1px_0_rgb(var(--line))]', solid);

      if (!reduceMotion && window.scrollY < window.innerHeight * 1.2) {
        para.forEach((el) => { el.style.transform = `translateY(${window.scrollY * +el.dataset.parallax}px)`; });
      }
    }
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener('resize', update);
    update();
  })();

  // ================= 3. Ko'rinishga kirganda paydo bo'lish + raqamlar =================
  (function reveals() {
    const items = $$('.reveal');
    if (reduceMotion || !('IntersectionObserver' in window)) { items.forEach((el) => el.classList.add('is-in')); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        $$('.count', en.target).forEach(countUp);
        io.unobserve(en.target);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });
    items.forEach((el) => io.observe(el));

    function countUp(el) {
      const to = +el.dataset.to, start = performance.now(), dur = 1400;
      const step = (now) => {
        const p = Math.min(1, (now - start) / dur);
        const v = Math.round(to * (1 - Math.pow(1 - p, 3)));
        el.textContent = v.toLocaleString('ru-RU').replace(/,/g, ' ');
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }
  })();

  // ================= 4. Mega-menyu =================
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

  // ================= 5. Mobil drawer (focus trap + Esc) =================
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

  // ================= 6. WAI-ARIA tablar =================
  function setupTabs(list, onSelect) {
    const tabs = $$('[role="tab"]', list);
    function select(tab, focus) {
      tabs.forEach((t) => { const on = t === tab; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
      if (focus) tab.focus();
      onSelect(tab);
    }
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => select(tab, false));
      tab.addEventListener('keydown', (e) => {
        const map = { ArrowRight: tabs[(i + 1) % tabs.length], ArrowLeft: tabs[(i - 1 + tabs.length) % tabs.length], Home: tabs[0], End: tabs[tabs.length - 1] };
        if (map[e.key]) { e.preventDefault(); select(map[e.key], true); }
      });
    });
    return select;
  }

  const whoTabs = $('#whoTabs');
  const selectWho = setupTabs(whoTabs, (tab) => {
    $$('[role="tab"]', whoTabs).forEach((t) => {
      const panel = document.getElementById(t.getAttribute('aria-controls'));
      panel.toggleAttribute('data-js-hidden', t !== tab);
      if (t === tab) panel.classList.add('is-in');
    });
    storage.set('unigeo.audience', tab.id);
  });
  const savedWho = document.getElementById(storage.get('unigeo.audience') || '');
  if (savedWho && whoTabs.contains(savedWho)) selectWho(savedWho, false);

  const progTabs = $('#progTabs');
  const progList = $('#progList');
  setupTabs(progTabs, (tab) => {
    progList.setAttribute('aria-labelledby', tab.id);
    $$('li[data-level]', progList).forEach((li, k) => {
      const show = li.dataset.level === tab.dataset.filter;
      li.toggleAttribute('data-js-hidden', !show);
      if (show && !reduceMotion) { // kernlar yashikka birma-bir "tushadi"
        li.animate([{ opacity: 0, transform: 'translateX(-24px)' }, { opacity: 1, transform: 'none' }], { duration: 380, delay: (k % 11) * 45, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
      }
    });
  });

  // ================= 7. Konlar xaritasi =================
  (function depositMap() {
    const route = $('#mapRoute');
    const items = $$('.dep-item');
    function activate(btn) {
      items.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      route.setAttribute('d', btn.dataset.route);
      $$('.dep-dot').forEach((g) => {
        const on = g.dataset.dep === btn.dataset.dep;
        $('.dep-halo', g).setAttribute('opacity', on ? '.35' : '0');
        g.querySelector('circle:last-child').setAttribute('r', on ? '10' : '7');
      });
    }
    items.forEach((b) => {
      b.addEventListener('click', () => activate(b));
      b.addEventListener('mouseenter', () => activate(b));
      b.addEventListener('focus', () => activate(b));
    });
    $$('.dep-dot').forEach((g) => {
      g.style.cursor = 'pointer';
      const btn = items.find((b) => b.dataset.dep === g.dataset.dep);
      g.addEventListener('mouseenter', () => activate(btn));
      g.addEventListener('click', () => activate(btn));
    });
    if (items[0]) activate(items[0]);
  })();

  // ================= 8. Maxsus imkoniyatlar =================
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

  // ================= 8a. Yorug' / qorong'i rejim =================
  const themeBtn = $('#themeToggle');
  const themeLabels = { uz: 'Qorong‘i rejim', ru: 'Тёмная тема', en: 'Dark mode' };
  function applyTheme(theme) {
    const dark = theme === 'dark';
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    themeBtn.setAttribute('aria-pressed', String(dark));
    $('#themeIcon').setAttribute('href', dark ? '#i-sun' : '#i-moon');
    // Toggle: nom o'zgarmaydi ("Qorong'i rejim"), holat aria-pressed orqali
    themeBtn.setAttribute('aria-label', themeLabels[document.documentElement.lang] || themeLabels.uz);
    $('#themeColor').setAttribute('content', dark ? '#0A0E0C' : '#F6F5F0');
    if (window.unigeoRepaint) window.unigeoRepaint();
  }
  applyTheme(document.documentElement.dataset.theme);
  themeBtn.addEventListener('click', () => {
    const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    storage.set('unigeo.theme', next);
  });

  // ================= 8b. Harakatni to'xtatish (WCAG 2.2.2) =================
  const motionBtn = $('#motionToggle');
  const motionIcon = $('#motionIcon');
  const motionLabels = { uz: ['Animatsiyani to‘xtatish', 'Animatsiyani yoqish'], ru: ['Остановить анимацию', 'Включить анимацию'], en: ['Pause animation', 'Play animation'] };
  function applyPaused(on) {
    document.documentElement.classList.toggle('paused', on);
    motionBtn.setAttribute('aria-pressed', String(on));
    motionIcon.setAttribute('href', on ? '#i-play' : '#i-pause');
    motionBtn.setAttribute('aria-label', (motionLabels[document.documentElement.lang] || motionLabels.uz)[on ? 1 : 0]);
    if (window.unigeoMotion) window.unigeoMotion();
  }
  applyPaused(storage.get('unigeo.paused') === '1');
  motionBtn.addEventListener('click', () => {
    const on = motionBtn.getAttribute('aria-pressed') !== 'true';
    applyPaused(on);
    storage.set('unigeo.paused', on ? '1' : '0');
  });

  // ================= 9. i18n (interfeys qatorlari; kontent CMS'dan har tilda keladi) =================
  const dict = {
    ru: {
      logoLabel: 'Университет геологических наук — главная', motion: 'Остановить анимацию',
      skip: 'Перейти к основному содержанию', uniName: 'Университет геологических наук', mainNav: 'Главное меню',
      navUni: 'Университет', navAdm: 'Приём', navStud: 'Студентам', navSci: 'Наука', navIntl: 'Международное', navNews: 'Новости',
      a11y: 'Специальные возможности', search: 'Поиск по сайту', ctaApply: 'Приём 2026', menuOpen: 'Открыть меню',
      heroTag: '0 м · Единственный геологический университет Узбекистана',
      heroL1: 'Будущее —', heroL2: 'под землёй.',
      heroLead: 'Золото, медь, уран, нефть и вода — чтобы найти, добыть и сберечь их, нужны специалисты. Мы готовим их в Ташкенте: геология, горное дело, нефть и газ, гидрогеология и искусственный интеллект.',
      heroCta1: 'Выбрать направление', heroCta2: 'Как поступить?',
      whoTitle: 'С какого слоя начнёте?', whoLead: 'Выберите роль — нужные сервисы в одном месте. Выбор запомнится до следующего визита.',
      whoAbt: 'Абитуриент', whoStu: 'Студент', whoStf: 'Сотрудник', whoPrt: 'Выпускник, партнёр',
      kernTitle: 'Каждое направление — отдельный керн', admTitle: 'Четыре этапа — и вы студент',
      mapTitle: 'Наши выпускники работают на этих месторождениях', logTitle: 'Каротаж: университет в цифрах', newsTitle: 'Записано в дневник',
    },
    en: {
      logoLabel: 'University of Geological Sciences — home', motion: 'Pause animation',
      skip: 'Skip to main content', uniName: 'University of Geological Sciences', mainNav: 'Main menu',
      navUni: 'University', navAdm: 'Admissions', navStud: 'Students', navSci: 'Research', navIntl: 'International', navNews: 'News',
      a11y: 'Accessibility', search: 'Search the site', ctaApply: 'Apply 2026', menuOpen: 'Open menu',
      heroTag: '0 m · Uzbekistan’s only geoscience university',
      heroL1: 'The future is', heroL2: 'underground.',
      heroLead: 'Gold, copper, uranium, oil and water — finding, extracting and protecting them takes specialists. We train them in Tashkent: geology, mining, oil and gas, hydrogeology and AI.',
      heroCta1: 'Choose a programme', heroCta2: 'How do I apply?',
      whoTitle: 'Which layer do you start from?', whoLead: 'Pick your role — your services in one place. We’ll remember it next time.',
      whoAbt: 'Applicant', whoStu: 'Student', whoStf: 'Staff', whoPrt: 'Alumni, partner',
      kernTitle: 'Every programme is a core sample', admTitle: 'Four stages to become a student',
      mapTitle: 'Our graduates work at these deposits', logTitle: 'Well log: the university in numbers', newsTitle: 'From the field notebook',
    },
  };
  const nodes = $$('[data-i18n]');
  const ariaNodes = $$('[data-i18n-aria]');
  dict.uz = {};
  nodes.forEach((n) => { dict.uz[n.dataset.i18n] = n.textContent.trim(); });
  ariaNodes.forEach((n) => { dict.uz[n.dataset.i18nAria] = n.getAttribute('aria-label'); });

  const langBtns = $$('.lang-btn');
  // Tarjima qilingan tugun o'z lang'ini oladi; tarjimasiz konteynerlar lang="uz" bo'lib qoladi
  function setLang(lang) {
    const d = dict[lang];
    nodes.forEach((n) => { if (d[n.dataset.i18n]) { n.textContent = d[n.dataset.i18n]; n.lang = lang; } });
    ariaNodes.forEach((n) => { if (d[n.dataset.i18nAria]) n.setAttribute('aria-label', d[n.dataset.i18nAria]); });
    document.documentElement.lang = lang;
    applyPaused(document.documentElement.classList.contains('paused'));
    applyTheme(document.documentElement.dataset.theme);
    langBtns.forEach((b) => {
      const on = b.dataset.lang === lang;
      b.setAttribute('aria-pressed', String(on));
      b.classList.toggle('bg-gold-500', on);
      b.classList.toggle('text-basalt-950', on);
      b.classList.toggle('text-fg-3', !on);
    });
  }
  langBtns.forEach((b) => b.addEventListener('click', () => { setLang(b.dataset.lang); storage.set('unigeo.lang', b.dataset.lang); }));
  const urlLang = new URLSearchParams(location.search).get('lang');
  const storedLang = storage.get('unigeo.lang');
  setLang(dict[urlLang] ? urlLang : (dict[storedLang] ? storedLang : 'uz'));
})();
