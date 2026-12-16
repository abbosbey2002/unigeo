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

  // ================= 1. Navigation Mega-Menu & Scroll Header Elevation =================
  const siteHeader = $('#siteHeader');
  if (siteHeader) {
    const onScroll = () => siteHeader.classList.toggle('is-scrolled', window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // GPU-composited viewport-aware parallax, scroll progress bar, reveals & metric count-ups
  const hero = $('#hero');
  const heroBg = hero ? $('.hero-bg', hero) : null;
  const parallaxNodes = $$('[data-parallax]');
  const scrollBar = $('#scrollProgress');
  const revealNodes = $$('[data-reveal]');

  if ((heroBg || parallaxNodes.length || scrollBar) && !reduceMotion) {
    let raf = 0;
    const syncParallax = () => {
      raf = 0;
      const vh = window.innerHeight || 900;
      if (scrollBar) {
        const docH = Math.max(1, document.documentElement.scrollHeight - vh);
        const pct = Math.max(0, Math.min(1, window.scrollY / docH));
        scrollBar.style.setProperty('--scroll-progress', pct.toFixed(4));
      }
      if (hero && heroBg) {
        const rect = hero.getBoundingClientRect();
        if (rect.bottom >= -60 && rect.top <= vh + 60) {
          const offset = Math.max(0, Math.min(130, window.scrollY * 0.28));
          heroBg.style.setProperty('--parallax-y', `${offset.toFixed(1)}px`);
        }
      }
      parallaxNodes.forEach((el) => {
        const host = el.parentElement || el;
        const rect = host.getBoundingClientRect();
        if (rect.bottom < -160 || rect.top > vh + 160) return;
        const speed = parseFloat(el.dataset.parallax || '45');
        const centerDist = (rect.top + rect.height * 0.5 - vh * 0.5) / vh;
        const clamped = Math.max(-1, Math.min(1, centerDist));
        el.style.setProperty('--py', `${(clamped * speed).toFixed(1)}px`);
      });
      revealNodes.forEach((el) => {
        if (!el.classList.contains('is-reveal-pending')) return;
        const r = el.getBoundingClientRect();
        if (r.top <= vh + 24 && r.bottom >= 0) {
          el.classList.remove('is-reveal-pending');
          el.classList.add('is-revealed');
          const c = $('[data-count]', el);
          if (c) animateCount(c);
        }
      });
    };
    const queueParallax = () => {
      if (!raf) raf = window.requestAnimationFrame(syncParallax);
    };
    syncParallax();
    window.addEventListener('scroll', queueParallax, { passive: true });
    window.addEventListener('resize', queueParallax, { passive: true });
  }

  // Smooth staggered scroll-reveal & live stat number count-up (respects prefers-reduced-motion)
  const countNodes = $$('[data-count]');
  function animateCount(el) {
    if (el.dataset.counted) return;
    el.dataset.counted = '1';
    const target = parseInt(el.dataset.count || '0', 10);
    if (!target || reduceMotion) return;
    const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
    const dur = target > 500 ? 950 : 700;
    const start = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - start) / dur);
      const eased = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
      el.textContent = fmt(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(tick);
    };
    el.textContent = '0';
    requestAnimationFrame(tick);
  }

  if (revealNodes.length && !reduceMotion && 'IntersectionObserver' in window) {
    const vh = window.innerHeight || 900;
    revealNodes.forEach((el) => {
      if (el.getBoundingClientRect().top > vh * 0.94) el.classList.add('is-reveal-pending');
      else el.classList.add('is-revealed');
    });
    const revIO = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.remove('is-reveal-pending');
        entry.target.classList.add('is-revealed');
        const c = $('[data-count]', entry.target);
        if (c) animateCount(c);
        revIO.unobserve(entry.target);
      });
    }, { threshold: 0.06, rootMargin: '0px 0px -24px 0px' });
    revealNodes.forEach((el) => {
      if (!el.classList.contains('is-revealed')) revIO.observe(el);
    });
  } else {
    countNodes.forEach((c) => animateCount(c));
  }

  // Subtle pointer-depth parallax on the centered Hero architectural emblem
  const heroEmblem = hero ? $('.hero-emblem', hero) : null;
  if (hero && heroEmblem && !reduceMotion) {
    hero.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const r = hero.getBoundingClientRect();
      const nx = ((e.clientX - r.left) / r.width - 0.5) * 18;
      const ny = ((e.clientY - r.top) / r.height - 0.5) * 14;
      heroEmblem.style.setProperty('--hx', `${nx.toFixed(1)}px`);
      heroEmblem.style.setProperty('--hy', `${ny.toFixed(1)}px`);
    }, { passive: true });
  }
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
    const panels = $$('[data-sc-panel]');
    const selectShowcase = setupTabs(showcaseTabs, (tab) => {
      const key = tab.dataset.scTab;
      panels.forEach((p) => p.toggleAttribute('data-js-hidden', p.dataset.scPanel !== key));
    }, H);

    // Expanding horizontal plates inside each tab panel (Variant C: hover / focus / tap)
    panels.forEach((panel) => {
      const plates = $$('[data-plate]', panel);
      if (!plates.length) return;
      const activatePlate = (target) => {
        plates.forEach((pl) => { pl.dataset.open = String(pl === target); });
      };
      plates.forEach((pl) => {
        pl.addEventListener('pointerenter', (e) => {
          if (e.pointerType !== 'touch') activatePlate(pl);
        });
        pl.addEventListener('focusin', () => activatePlate(pl));
        pl.addEventListener('click', (e) => {
          if (e.target.closest('a[href]')) return;
          activatePlate(pl);
        });
      });
    });

    $$('[data-sc-target]').forEach((a) => a.addEventListener('click', () => {
      const targetTab = $(`#sc-tab-${a.dataset.scTarget}`);
      if (targetTab) selectShowcase(targetTab, false);
    }));
  }

  // ================= 3b. Research Institute Detail Modal =================
  const instModal = $('#instModal');
  if (instModal) {
    const mTag = $('#instModalTag', instModal);
    const mTitle = $('#instModalTitle', instModal);
    const mBody = $('#instModalBody', instModal);
    const mLink = $('#instModalLink', instModal);
    const mCloseBtn = $('#instModalCloseBtn', instModal);
    let lastTrigger = null;

    function openInstModal(btn) {
      const card = btn.closest('[data-inst]');
      if (!card) return;
      lastTrigger = btn;
      mTag.textContent = $('[data-f="tag"]', card)?.textContent || '';
      mTitle.textContent = $('[data-f="title"]', card)?.textContent || '';
      mBody.textContent = $('[data-f="detail"]', card)?.textContent || '';
      mLink.href = btn.dataset.instHref || '/structure';
      instModal.classList.remove('hidden');
      instModal.classList.add('flex');
      document.body.style.overflow = 'hidden';
      if (mCloseBtn) mCloseBtn.focus();
    }
    function closeInstModal() {
      if (instModal.classList.contains('hidden')) return;
      instModal.classList.add('hidden');
      instModal.classList.remove('flex');
      document.body.style.overflow = '';
      if (lastTrigger) lastTrigger.focus();
    }
    $$('[data-inst-open]').forEach((b) => b.addEventListener('click', () => openInstModal(b)));
    $$('[data-inst-close]', instModal).forEach((el) => el.addEventListener('click', closeInstModal));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !instModal.classList.contains('hidden')) closeInstModal();
    });
  }

  // ================= 2b. Audience Gateway Rows (Pointer Spotlight Hover Effect) =================
  const audRows = $$('[data-aud-row]');
  if (audRows.length && !reduceMotion) {
    audRows.forEach((row) => {
      row.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'touch') return;
        const rect = row.getBoundingClientRect();
        row.style.setProperty('--mx', `${(e.clientX - rect.left).toFixed(1)}px`);
        row.style.setProperty('--my', `${(e.clientY - rect.top).toFixed(1)}px`);
      });
    });
  }

  // ================= 3a. Expandable Header Search (instant local search + quick chips) =================
  const hdrSearchBtn = $('#headerSearchToggle');
  const hdrSearchBar = $('#headerSearchBar');
  const hdrSearchInput = $('#headerSearchInput');
  const hdrSearchClose = $('#headerSearchClose');
  const hdrSearchForm = $('#headerSearchForm');
  const hdrSearchResults = $('#headerSearchResults');
  if (hdrSearchBtn && hdrSearchBar) {
    function collectIndex() {
      const seen = new Set();
      const items = [];
      const push = (title, sub, href, cat) => {
        const cleanT = (title || '').replace(/\s+/g, ' ').trim();
        const cleanS = (sub || '').replace(/\s+/g, ' ').trim();
        if (!cleanT || !href) return;
        const key = `${cleanT}|${href}`;
        if (seen.has(key)) return;
        seen.add(key);
        items.push({ title: cleanT, sub: cleanS, href, cat: (cat || '').trim(), hay: `${cleanT} ${cleanS} ${cat}`.toLowerCase() });
      };
      $$('#desktopNav .nav-item').forEach((nav) => {
        const cat = $('.nav-trigger', nav)?.textContent;
        $$('.nav-link', nav).forEach((a) => push($('.nav-link-title', a)?.textContent, $('.text-fg-3', a)?.textContent, a.getAttribute('href'), cat));
      });
      $$('[data-showcase]').forEach((card) => {
        const title = $('h3', card)?.textContent;
        const sub = $('p', card)?.textContent;
        const href = $('a[href]', card)?.getAttribute('href');
        const cat = $('.bg-brand-soft', card)?.textContent;
        push(title, sub, href, cat);
      });
      $$('[data-inst]').forEach((card) => {
        push($('[data-f="title"]', card)?.textContent, $('[data-f="desc"]', card)?.textContent, '#ilm-fan', $('[data-f="tag"]', card)?.textContent);
      });
      $$('#kampus .grid > a').forEach((a) => {
        const cat = $('#campEyebrow, [data-i18n="campEyebrow"]')?.textContent;
        push($('span.font-serif', a)?.textContent, $('span.text-fg-3', a)?.textContent, a.getAttribute('href'), cat);
      });
      $$('#newsPanel .news-card').forEach((card) => {
        const a = $('[data-f="link"]', card);
        push(a?.textContent, $('[data-f="excerpt"]', card)?.textContent, a?.getAttribute('href'), $('[data-f="tag"]', card)?.textContent);
      });
      return items;
    }

    function renderSearch(q) {
      if (!hdrSearchResults) return;
      const query = (q || '').trim().toLowerCase();
      if (!query) {
        hdrSearchResults.replaceChildren();
        hdrSearchResults.classList.add('hidden');
        return;
      }
      const tokens = query.split(/\s+/).filter(Boolean);
      const matches = collectIndex().filter((it) => tokens.every((tk) => it.hay.includes(tk))).slice(0, 6);
      hdrSearchResults.replaceChildren();
      if (!matches.length) {
        const lang = document.documentElement.lang || 'uz';
        const p = document.createElement('p');
        p.className = 'px-3 py-3 text-sm text-fg-2';
        p.textContent = (dict[lang] && dict[lang].searchNone) || 'Mos natija topilmadi. Boshqa kalit so‘z kiriting.';
        hdrSearchResults.appendChild(p);
        hdrSearchResults.classList.remove('hidden');
        return;
      }
      const ul = document.createElement('ul');
      ul.className = 'divide-y divide-line';
      matches.forEach((m) => {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = m.href;
        a.className = 'group flex items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-surface';
        const left = document.createElement('span');
        left.className = 'min-w-0 flex-1';
        const top = document.createElement('span');
        top.className = 'flex flex-col items-start gap-1 sm:flex-row sm:items-center sm:gap-2';
        if (m.cat) {
          const badge = document.createElement('span');
          badge.className = 'shrink-0 rounded-full bg-brand-soft px-2 py-0.5 text-[0.6875rem] font-semibold text-brand';
          badge.textContent = m.cat;
          top.appendChild(badge);
        }
        const ttl = document.createElement('span');
        ttl.className = 'w-full truncate font-serif text-sm font-medium text-fg group-hover:text-brand sm:w-auto';
        ttl.textContent = m.title;
        top.appendChild(ttl);
        left.appendChild(top);
        if (m.sub) {
          const sub = document.createElement('span');
          sub.className = 'mt-0.5 block truncate text-xs text-fg-3';
          sub.textContent = m.sub;
          left.appendChild(sub);
        }
        const arr = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        arr.setAttribute('class', 'h-4 w-4 shrink-0 text-fg-3 transition-transform group-hover:translate-x-0.5 group-hover:text-brand');
        arr.setAttribute('fill', 'none');
        arr.setAttribute('stroke', 'currentColor');
        arr.setAttribute('stroke-width', '2');
        arr.setAttribute('aria-hidden', 'true');
        const use = document.createElementNS('http://www.w3.org/2000/svg', 'use');
        use.setAttribute('href', '#i-arrow');
        arr.appendChild(use);
        a.append(left, arr);
        a.addEventListener('click', () => setSearchOpen(false));
        li.appendChild(a);
        ul.appendChild(li);
      });
      hdrSearchResults.appendChild(ul);
      hdrSearchResults.classList.remove('hidden');
    }

    function setSearchOpen(open) {
      hdrSearchBar.classList.toggle('hidden', !open);
      if (siteHeader) siteHeader.classList.toggle('is-search-open', open);
      hdrSearchBtn.setAttribute('aria-expanded', String(open));
      if (open) {
        closeAllNav();
        if (hdrSearchInput) {
          hdrSearchInput.focus();
          if (hdrSearchInput.value.trim()) renderSearch(hdrSearchInput.value);
        }
      }
    }
    hdrSearchBtn.addEventListener('click', () => setSearchOpen(hdrSearchBar.classList.contains('hidden')));
    if (hdrSearchClose) hdrSearchClose.addEventListener('click', () => { setSearchOpen(false); hdrSearchBtn.focus(); });
    document.addEventListener('click', (e) => {
      if (!hdrSearchBar.classList.contains('hidden') && !e.target.closest('#headerSearchBar') && !e.target.closest('#headerSearchToggle') && !e.target.closest('[data-lang]')) {
        setSearchOpen(false);
      }
    });
    document.addEventListener('unigeo:lang', () => {
      if (!hdrSearchBar.classList.contains('hidden') && hdrSearchInput && hdrSearchInput.value.trim()) {
        renderSearch(hdrSearchInput.value);
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !hdrSearchBar.classList.contains('hidden')) {
        setSearchOpen(false);
        hdrSearchBtn.focus();
      }
    });
    if (hdrSearchInput) {
      hdrSearchInput.addEventListener('input', () => renderSearch(hdrSearchInput.value));
    }
    $$('[data-search-chip]', hdrSearchBar).forEach((chip) => {
      chip.addEventListener('click', () => {
        if (!hdrSearchInput) return;
        hdrSearchInput.value = chip.textContent.trim();
        hdrSearchInput.focus();
        renderSearch(hdrSearchInput.value);
      });
    });
    if (hdrSearchForm) {
      hdrSearchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const val = (hdrSearchInput?.value || '').trim();
        if (!val) return;
        renderSearch(val);
        const firstLink = hdrSearchResults ? $('a', hdrSearchResults) : null;
        if (firstLink) firstLink.click();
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
      uLms: 'LMS',
      uLib: 'Э-Библиотека',
      uReception: 'Виртуальная приёмная',
      socLabel: 'Социальные сети',
      socTg: 'Официальный канал в Telegram',
      socIg: 'Страница в Instagram',
      socYt: 'Канал на YouTube',
      socFb: 'Страница в Facebook',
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
      searchQuickLabel: 'Быстро:',
      searchNone: 'Ничего не найдено. Попробуйте другое ключевое слово.',
      sqGeo: 'Геология',
      sqOil: 'Нефть и газ',
      sqBach: 'Бакалавриат',
      sqLab: 'Лаборатория',
      sqHemis: 'HEMIS',
      sqField: 'Аксаката',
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
      heroCtaProgs: 'Направления обучения',
      heroCtaAdm: 'Приёмная комиссия',
      heroImgAlt: 'Кампус и учебные корпуса Университета геологических наук',
      hq1Title: 'Бакалавриат',
      hq1Sub: 'Смотреть 11 направлений',
      hq2Title: 'Магистратура',
      hq2Sub: 'Смотреть 6 специальностей',
      hq3Title: 'Совместные программы',
      hq3Sub: '5 международных программ двойного диплома',
      hq4Title: 'Наука и исследования',
      hq4Sub: '5 научных институтов и полигон',

      visEyebrow: 'Геология будущего',
      visQuote: '«Единство науки, цифровых технологий и полевых экспедиций — фундамент минерально-сырьевого потенциала Узбекистана.»',
      visSub: 'Научно-образовательный кластер при Министерстве горнодобывающей промышленности и геологии',
      visCta: 'Научный потенциал',
      visImgAlt: 'Научная лаборатория Университета геологических наук',

      audEyebrow: 'Навигация по порталу',
      audTitle1: 'Выберите нужное',
      audTitle2: 'направление работы',
      audLead: 'Все ключевые сервисы университета для абитуриентов, исследователей, студентов и зарубежных партнёров в единой системе.',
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
      scTitle1: 'Профессии будущего и',
      scTitle2: 'образовательные программы',
      scLead: 'Система, объединяющая фундаментальную теорию, горно-полевые экспедиции и высокоточные лабораторные исследования.',
      scTabsAria: 'Ступени обучения',
      scNote: '11 программ бакалавриата, 6 магистратуры, 5 совместных программ и 5 научно-исследовательских институтов.',
      scAllBtn: 'Смотреть все программы',
      pgGo: 'Подробнее о программе',

      pgB1Meta: '4 года · Уз / Ру',
      pgB1Title: 'Геология и полезные ископаемые',
      pgB1Desc: 'Строение земной коры, поиск рудных залежей, оценка запасов и геохимический анализ.',
      pgB2Meta: '4 года · Уз / Ру',
      pgB2Title: 'Геология нефти и газа',
      pgB2Desc: '3D-моделирование пластов углеводородов, скважинная геофизика и разработка месторождений.',
      pgB3Meta: '4 года · Уз / Ру',
      pgB3Title: 'Гидрогеология и инженерная геология',
      pgB3Desc: 'Управление подземными водами, сейсмическая безопасность и экологический мониторинг.',
      pgB4Meta: '4 года · Уз / En',
      pgB4Title: 'Цифровая геология и ГИС',
      pgB4Desc: 'Аэрокосмическое зондирование, ГИС-картирование и цифровое прогнозирование месторождений.',

      pgM1Meta: '2 года · Уз / Ру',
      pgM1Title: 'Прогнозирование полезных ископаемых',
      pgM1Desc: 'Металлогения редких и благородных металлов, методики глубинного поиска.',
      pgM2Meta: '2 года · Уз / Ру',
      pgM2Title: 'Нефтегазовая геофизика и сейсмика',
      pgM2Desc: 'Моделирование динамики пластов и высокоточная геофизическая интерпретация.',
      pgM3Meta: '2 года · Уз / En',
      pgM3Title: 'Геоэкология и гидрогеохимия',
      pgM3Desc: 'Охрана экосистем горнодобывающих районов и мониторинг подземных вод.',
      pgM4Meta: '2 года · Уз / En',
      pgM4Title: 'Геоинформатика и дистанционное зондирование',
      pgM4Desc: 'Геологический анализ на базе искусственного интеллекта и спутниковых снимков.',

      pgP1Meta: '3 года · PhD / DSc',
      pgP1Title: 'Общая и региональная геология',
      pgP1Desc: 'Исследования геотектоники, стратиграфии и эволюции земной коры Центральной Азии.',
      pgP2Meta: '3 года · PhD / DSc',
      pgP2Title: 'Петрология, геохимия и минералогия',
      pgP2Desc: 'Изучение магматических комплексов и современные изотопно-спектральные анализы.',
      pgP3Meta: '3 года · PhD / DSc',
      pgP3Title: 'Гидрогеология и инженерная геология',
      pgP3Desc: 'Водные ресурсы аридных территорий и инженерно-геодинамические процессы.',
      pgP4Meta: '3 года · PhD / DSc',
      pgP4Title: 'Геология и разведка нефти и газа',
      pgP4Desc: 'Нефтегазоносность глубоких горизонтов и оценка запасов углеводородов.',

      pgJ1Meta: '2+2 · Ру / En',
      pgJ1Title: 'Международная геология и горное дело (2+2)',
      pgJ1Desc: 'Инженерная программа двойного диплома с ведущими зарубежными техническими вузами.',
      pgJ2Meta: 'Совместная · En / Ру',
      pgJ2Title: 'Геология углеводородных ресурсов',
      pgJ2Desc: 'Магистерский трек с международными горными и нефтегазовыми институтами.',
      pgJ3Meta: '2+2 · Ру / En',
      pgJ3Title: 'Переработка и анализ минерального сырья',
      pgJ3Desc: 'Обогащение руд и минералогия по международным лабораторным стандартам.',
      pgJ4Meta: 'Совместная · En',
      pgJ4Title: 'Геоинформационные системы и космоанализ',
      pgJ4Desc: 'Направление цифровой геодезии и ГИС совместно с вузами Европы и Азии.',

      instEyebrow: 'Научный кластер',
      instTitle1: 'Научно-исследовательские институты',
      instTitle2: 'и лаборатории',
      instLead: 'Пять государственных научных институтов, Государственный геологический музей и центральные лаборатории, объединённые в единый кластер по Постановлению ПП-4740.',
      instTag1: 'Научный институт',
      instTag2: 'Лаборатория и музей',
      instMore: 'Подробнее',
      instClose: 'Закрыть',
      instOpenPage: 'Перейти к полным сведениям',
      inst1Title: 'Институт геологии и геофизики им. Х.М. Абдуллаева',
      inst1Desc: 'Строение земной коры, металлогения, региональная геофизика и прогнозирование рудных месторождений.',
      inst1Detail: 'Головное научное учреждение республики по глубокому изучению строения земной коры, региональным геофизическим исследованиям, современной петрологии и моделированию металлогении твёрдых полезных ископаемых.',
      inst2Title: 'Институт минеральных ресурсов',
      inst2Desc: 'Научное прогнозирование, разведка месторождений благородных, редких и цветных металлов.',
      inst2Detail: 'Специализируется на научном прогнозе стратегических ресурсов Узбекистана — золота, меди, лития и редких элементов, разработке методик поиска и анализе минерального сырья.',
      inst3Title: 'Институт геологии и разведки нефтяных и газовых месторождений',
      inst3Desc: 'Оценка углеводородных ресурсов, выявление перспективных структур и поиск месторождений нефти и газа.',
      inst3Detail: 'Проводит фундаментальные и прикладные исследования нефтегазоносности осадочных бассейнов, 3D-сейсмическую интерпретацию и подсчёт запасов углеводородов.',
      inst4Title: 'Институт гидрогеологии и инженерной геологии',
      inst4Desc: 'Изучение ресурсов подземных вод, инженерно-геологических условий и геоэкологический мониторинг.',
      inst4Detail: 'Обеспечивает научное обоснование рационального использования пресных и минеральных подземных вод, оценку оползневых рисков и геоэкологический мониторинг горных территорий.',
      inst5Title: 'Институт повышения квалификации кадров геологической отрасли',
      inst5Desc: 'Переподготовка и практические курсы для специалистов горно-металлургических и геологоразведочных предприятий.',
      inst5Detail: 'Центр повышения квалификации инженеров-геологов и отраслевых специалистов по международным стандартам, цифровым геокомплексам и лабораторным методикам.',
      inst6Title: 'Государственный геологический музей и Геоинновационный центр',
      inst6Desc: 'Уникальные минералогические и палеонтологические коллекции и лаборатории цифрового картирования.',
      inst6Detail: 'Открытая экспозиция десятков тысяч редких минералов и горных пород в новом здании музея на кампусе, а также современные ГИС- и рентгеноспектральные лабораторные комплексы.',

      campEyebrow: 'Кампус и экспедиции',
      campTitle1: 'Современный кампус и',
      campTitle2: 'полевая практика',
      campLead: 'Уникальный минералогический музей в Геологогородке, современные лаборатории и атмосфера научных экспедиций по всему Узбекистану.',
      cm1Title: 'Полевой полигон Аксаката',
      cm1Sub: 'Горная практика и экспедиции',
      cm2Title: 'Научные лаборатории',
      cm2Sub: 'Современные аналитические комплексы',
      cm3Title: 'Геологический музей',
      cm3Sub: 'Коллекция редких минералов',
      cm4Title: 'Библиотека и читальный зал',
      cm4Sub: 'Электронный и печатный фонд',

      findLabel: 'Направление или предмет',
      findBtn: 'Найти',

      newsEyebrow: 'Пресс-служба',
      newsTitle1: 'Новости и события',
      newsTitle2: 'университета',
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
      ns6Tag: 'Образование',
      ns6Title: 'Студенты приступили к практике геологического картирования на полигоне Аксаката',
      ns7Tag: 'Наука',
      ns7Title: 'Лаборатория геохимии оснащена аналитическим оборудованием нового поколения',

      aboutEyebrow: 'Об университете',
      aboutTitle1: 'Лидерство в образовании',
      aboutTitle2: 'геологии и горного дела',
      aboutLead: 'Университет при Министерстве горнодобывающей промышленности и геологии объединяет 5 научно-исследовательских институтов и 6 профильных кафедр в единый кластер.',
      aboutBtn: 'Об университете',
      aboutPhotoAlt: 'Информационно-ресурсный центр Университета геологических наук',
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
      footMapTitle: 'Карта Геологогородка',
      footMapSub: 'ул. Олимлар, 64 — открыть на карте',
      contactEyebrow: 'Кампус и контакты',
      contactTitle: 'Геологогородок и Приёмная комиссия',
      contactPhoneLabel: 'Приёмная и справочная',
      contactHours: 'Пн–Сб: 09:00–18:00',
      contactEmailLabel: 'Электронная почта',
      contactOfficial: 'Официальные обращения',
      contactOpenMap: 'Открыть на карте',
    },
    en: {
      skip: 'Skip to main content',
      utilNav: 'Internal portals',
      uHemis: 'HEMIS',
      uLms: 'LMS',
      uLib: 'E-Library',
      uReception: 'Virtual Reception',
      socLabel: 'Social media',
      socTg: 'Official Telegram channel',
      socIg: 'Instagram page',
      socYt: 'YouTube channel',
      socFb: 'Facebook page',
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
      searchQuickLabel: 'Quick:',
      searchNone: 'No matching items found. Try another keyword.',
      sqGeo: 'Geology',
      sqOil: 'Oil & Gas',
      sqBach: 'Bachelor’s',
      sqLab: 'Laboratory',
      sqHemis: 'HEMIS',
      sqField: 'Oqsoqota',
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
      heroCtaProgs: 'Degree Programmes',
      heroCtaAdm: 'Admissions Office',
      heroImgAlt: 'University of Geological Sciences campus and academic buildings',
      hq1Title: 'Bachelor’s',
      hq1Sub: 'Explore 11 degree tracks',
      hq2Title: 'Master’s',
      hq2Sub: 'Explore 6 specialisations',
      hq3Title: 'Joint Programmes',
      hq3Sub: '5 international dual degrees',
      hq4Title: 'Science & Research',
      hq4Sub: '5 institutes & field range',

      visEyebrow: 'Future of Geoscience',
      visQuote: '“Uniting fundamental science, digital technologies, and field expeditions forms the foundation of Uzbekistan’s mineral potential.”',
      visSub: 'Science and education cluster under the Ministry of Mining Industry and Geology',
      visCta: 'Research Capacity',
      visImgAlt: 'Research laboratory at the University of Geological Sciences',

      audEyebrow: 'Dedicated Pathways',
      audTitle1: 'Choose the right',
      audTitle2: 'pathway for you',
      audLead: 'All university gateways for prospective students, researchers, current students, and international partners in one ecosystem.',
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
      scTitle1: 'Future careers and',
      scTitle2: 'degree programmes',
      scLead: 'Uniting fundamental earth science theory with mountain field expeditions and high-precision laboratory analysis.',
      scTabsAria: 'Degree levels',
      scNote: '11 Bachelor’s, 6 Master’s, 5 joint dual-degree tracks, and 5 national research institutes.',
      scAllBtn: 'View all programmes',
      pgGo: 'View programme details',

      pgB1Meta: '4 yrs · Uz / Ru',
      pgB1Title: 'Geology & Mineral Resources',
      pgB1Desc: 'Earth’s crust structure, ore deposit prospecting, reserve evaluation, and geochemical analysis.',
      pgB2Meta: '4 yrs · Uz / Ru',
      pgB2Title: 'Oil & Gas Geology',
      pgB2Desc: '3D hydrocarbon reservoir modelling, well geophysics, and modern field development.',
      pgB3Meta: '4 yrs · Uz / Ru',
      pgB3Title: 'Hydrogeology & Engineering Geology',
      pgB3Desc: 'Groundwater resource management, seismic safety, and environmental monitoring.',
      pgB4Meta: '4 yrs · Uz / En',
      pgB4Title: 'Digital Geology & GIS',
      pgB4Desc: 'Aerospace remote sensing, GIS mapping, and digital mineral forecasting.',

      pgM1Meta: '2 yrs · Uz / Ru',
      pgM1Title: 'Mineral Deposit Forecasting',
      pgM1Desc: 'Metallogeny of rare and precious metals alongside deep exploration methodology.',
      pgM2Meta: '2 yrs · Uz / Ru',
      pgM2Title: 'Oil & Gas Geophysics and Seismics',
      pgM2Desc: 'Reservoir dynamics simulation and high-precision geophysical interpretation.',
      pgM3Meta: '2 yrs · Uz / En',
      pgM3Title: 'Geoecology & Hydrogeochemistry',
      pgM3Desc: 'Environmental protection across mining districts and groundwater quality monitoring.',
      pgM4Meta: '2 yrs · Uz / En',
      pgM4Title: 'Geoinformatics & Remote Sensing',
      pgM4Desc: 'Geological analysis powered by artificial intelligence and satellite imagery.',

      pgP1Meta: '3 yrs · PhD / DSc',
      pgP1Title: 'General & Regional Geology',
      pgP1Desc: 'Doctoral research in geotectonics, stratigraphy, and Central Asian crustal evolution.',
      pgP2Meta: '3 yrs · PhD / DSc',
      pgP2Title: 'Petrology, Geochemistry & Mineralogy',
      pgP2Desc: 'Magmatic and metamorphic complexes studied through isotope and spectral methods.',
      pgP3Meta: '3 yrs · PhD / DSc',
      pgP3Title: 'Hydrogeology & Engineering Geology',
      pgP3Desc: 'Arid-region groundwater sustainability and engineering-geodynamic processes.',
      pgP4Meta: '3 yrs · PhD / DSc',
      pgP4Title: 'Oil & Gas Geology and Exploration',
      pgP4Desc: 'Deep hydrocarbon-bearing formations and advanced reserve assessment.',

      pgJ1Meta: '2+2 · Ru / En',
      pgJ1Title: 'International Geology & Mining (2+2)',
      pgJ1Desc: 'Joint dual-degree engineering track delivered with partner foreign technical universities.',
      pgJ2Meta: 'Joint · En / Ru',
      pgJ2Title: 'Hydrocarbon Resources Geology',
      pgJ2Desc: 'International Master’s track co-delivered with mining and petroleum institutes.',
      pgJ3Meta: '2+2 · Ru / En',
      pgJ3Title: 'Mineral Processing & Analysis',
      pgJ3Desc: 'Ore beneficiation and mineralogy trained to international laboratory standards.',
      pgJ4Meta: 'Joint · En',
      pgJ4Title: 'Geoinformation Systems & Earth Observation',
      pgJ4Desc: 'Digital geodesy and GIS programme with European and Asian partner universities.',

      instEyebrow: 'Research Cluster',
      instTitle1: 'Research Institutes',
      instTitle2: 'and Laboratories',
      instLead: 'Five national research institutes integrated into the University cluster under Presidential Resolution PQ-4740, alongside the State Geological Museum and central labs.',
      instTag1: 'Research Institute',
      instTag2: 'Labs & Museum',
      instMore: 'Details',
      instClose: 'Close',
      instOpenPage: 'Open full profile',
      inst1Title: 'H.M. Abdullayev Institute of Geology and Geophysics',
      inst1Desc: 'Earth’s crust structure, metallogeny, regional geophysics, and ore deposit forecasting.',
      inst1Detail: 'Uzbekistan’s flagship national institute for deep crustal structure, regional geophysical surveys, modern petrology, and solid mineral metallogenic modelling.',
      inst2Title: 'Institute of Mineral Resources',
      inst2Desc: 'Scientific forecasting and exploration of precious, rare, and non-ferrous metal deposits.',
      inst2Detail: 'Specialises in mineral forecasting of strategic resources including gold, copper, lithium, and rare elements, exploration methodology, and ore testing.',
      inst3Title: 'Institute of Geology and Exploration of Oil and Gas Fields',
      inst3Desc: 'Hydrocarbon resource assessment, prospective structural mapping, and oil and gas exploration.',
      inst3Detail: 'Conducts fundamental and applied petroleum research across sedimentary basins, 3D seismic interpretation, and hydrocarbon reserve estimation.',
      inst4Title: 'Institute of Hydrogeology and Engineering Geology',
      inst4Desc: 'Groundwater resource assessment, engineering-geological surveys, and geoecological monitoring.',
      inst4Detail: 'Leads national science on sustainable freshwater and mineral groundwater use, landslide hazard mitigation, and mining-district environmental monitoring.',
      inst5Title: 'Institute for Retraining and Advanced Training in Geology',
      inst5Desc: 'Continuing education and practical programmes for mining and exploration specialists.',
      inst5Detail: 'Upgrades field engineers and industry specialists in international standards, digital geological software suites, and laboratory analytical methods.',
      inst6Title: 'State Geological Museum & Geoinnovation Centre',
      inst6Desc: 'Rare mineralogical and paleontological collections paired with digital GIS mapping labs.',
      inst6Detail: 'Features tens of thousands of rare minerals and rock specimens in the modern campus museum hall alongside X-ray spectral and GIS laboratories.',

      campEyebrow: 'Campus & Fieldwork',
      campTitle1: 'Modern campus and',
      campTitle2: 'field practice',
      campLead: 'An environment uniting the rare Mineralogy Museum in Geology Town, modern analytical labs, and expeditions across Uzbekistan.',
      cm1Title: 'Oqsoqota Field Range',
      cm1Sub: 'Mountain training & expeditions',
      cm2Title: 'Research Laboratories',
      cm2Sub: 'Modern analytical complexes',
      cm3Title: 'Geological Museum',
      cm3Sub: 'Rare minerals collection',
      cm4Title: 'Library & Reading Hall',
      cm4Sub: 'Digital & print collections',

      findLabel: 'Programme or subject',
      findBtn: 'Search',

      newsEyebrow: 'Newsroom',
      newsTitle1: 'University news',
      newsTitle2: 'and events',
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
      ns6Tag: 'Education',
      ns6Title: 'Students begin geological mapping field practice at the Oqsoqota training range',
      ns7Tag: 'Research',
      ns7Title: 'Geochemistry laboratory equipped with next-generation analytical instruments',

      aboutEyebrow: 'About the University',
      aboutTitle1: 'Leading education in',
      aboutTitle2: 'geology and mining',
      aboutLead: 'Operating under the Ministry of Mining Industry and Geology of Uzbekistan, the University unites 5 national research institutes and 6 specialised departments in a single cluster.',
      aboutBtn: 'About the University',
      aboutPhotoAlt: 'Information and Resource Centre at the University of Geological Sciences',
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
      footMapTitle: 'Geology Campus Map',
      footMapSub: '64 Olimlar St — open in map',
      contactEyebrow: 'Campus & Contact',
      contactTitle: 'Geology Campus & Admissions Office',
      contactPhoneLabel: 'Admissions & Info Line',
      contactHours: 'Mon–Sat: 09:00–18:00',
      contactEmailLabel: 'Email Address',
      contactOfficial: 'Official inquiries',
      contactOpenMap: 'Open on map',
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
