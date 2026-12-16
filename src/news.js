// unigeo.uz — jonli yangiliklar lentasi (api.unigeo.uz/api/main/news/)
// Bosh sahifa: [data-news="home"] — tablar + "Ko'proq yuklash" (3 sahifagacha, keyin news.html).
// news.html:  ?cat=latest|popular|<id> — tablar + cheksiz scroll;  ?id=<id> — maqola.
// Xavfsizlik: API matni hech qachon innerHTML'ga tushmaydi. Sarlavhalar — textContent,
// maqola HTML'i — DOMParser (inert hujjat) + allowlist bo'yicha yangi tugunlar yasaladi.
(function () {
  'use strict';

  const API = 'https://api.unigeo.uz';
  const LIST = '/api/main/news/';
  const TIMEOUT_MS = 12000;
  const CAT_NEWS = 2, CAT_ANN = 1;          // news-categories: 2 = Yangilik, 1 = Elon
  const HOME_PAGE = 10, HOME_MAX_PAGES = 3; // 1 + 2 + 4 = 7 bento karta + bo'sh CMS sarlavhalarini filtrlash uchun zaxira
  const HOME_SHOW = 7;
  const PAGE = 12, AUTO_PAGES = 5;          // news.html: 5 sahifa avtomatik, keyin tugma (footer'ga yetish uchun)

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  // ---------------- i18n (lenta interfeysi; kontent API'dan har tilda keladi) ----------------
  const T = {
    uz: {
      latest: 'Barchasi', popular: 'Ommabop', cats: { [CAT_NEWS]: 'Yangiliklar', [CAT_ANN]: 'Tadbirlar' },
      one: { [CAT_NEWS]: 'Yangilik', [CAT_ANN]: 'Tadbir' },
      more: 'Yana yangiliklarni yuklash', loading: 'Yuklanmoqda…', retry: 'Qayta urinish',
      error: 'Yangiliklarni yuklab bo‘lmadi. Internet aloqasini tekshirib, qayta urinib ko‘ring.',
      empty: 'Bu bo‘limda hozircha materiallar e’lon qilinmagan.',
      added: (n) => `${n} ta yangi material qo‘shildi`,
      count: (n, t) => `${t} tadan ${n} tasi ko‘rsatilmoqda`,
      all: (t) => `Barchasi ko‘rsatildi — ${t} ta material`,
      notFound: 'So‘ralgan yangilik topilmadi yoki o‘chirilgan.',
      listTitle: 'Yangiliklar va e’lonlar', site: 'Geologiya fanlari universiteti',
      openPhoto: (i, n) => `${i}-rasmni to‘liq o‘lchamda ochish (${n} tadan, yangi oynada)`,
    },
    ru: {
      latest: 'Все', popular: 'Популярное', cats: { [CAT_NEWS]: 'Новости', [CAT_ANN]: 'События' },
      one: { [CAT_NEWS]: 'Новость', [CAT_ANN]: 'Событие' },
      more: 'Загрузить ещё новости', loading: 'Загрузка…', retry: 'Повторить',
      error: 'Не удалось загрузить новости. Проверьте подключение к интернету и повторите попытку.',
      empty: 'В этом разделе пока нет публикаций.',
      added: (n) => `Добавлено материалов: ${n}`,
      count: (n, t) => `Показано ${n} из ${t}`,
      all: (t) => `Показаны все материалы — ${t}`,
      notFound: 'Запрашиваемая публикация не найдена или удалена.',
      listTitle: 'Новости и объявления', site: 'Университет геологических наук',
      openPhoto: (i, n) => `Открыть фото ${i} из ${n} в полном размере (в новом окне)`,
    },
    en: {
      latest: 'All', popular: 'Popular', cats: { [CAT_NEWS]: 'News', [CAT_ANN]: 'Events' },
      one: { [CAT_NEWS]: 'News', [CAT_ANN]: 'Event' },
      more: 'Load more news', loading: 'Loading…', retry: 'Try again',
      error: 'We couldn’t load the news. Check your internet connection and try again.',
      empty: 'No stories have been published in this section yet.',
      added: (n) => `${n} more item${n === 1 ? '' : 's'} loaded`,
      count: (n, t) => `Showing ${n} of ${t}`,
      all: (t) => `All ${t} items shown`,
      notFound: 'The requested story was not found or has been removed.',
      listTitle: 'News and announcements', site: 'University of Geological Sciences',
      openPhoto: (i, n) => `Open photo ${i} of ${n} full size (new window)`,
    },
  };
  const lang = () => (T[document.documentElement.lang] ? document.documentElement.lang : 'uz');
  const t = () => T[lang()];

  // ---------------- API ----------------
  // `next` maydoni http:// bilan keladi (HTTPS sahifada mixed content) — URL'ni o'zimiz yasaymiz.
  async function getJSON(path, params) {
    const url = new URL(API + path);
    Object.entries(params || {}).forEach(([k, v]) => { if (v != null) url.searchParams.set(k, String(v)); });
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(url, { signal: ctrl.signal, credentials: 'omit', headers: { Accept: 'application/json' } });
      if (!res.ok) { const err = new Error(`HTTP ${res.status}`); err.status = res.status; throw err; }
      return await res.json();
    } finally { clearTimeout(timer); }
  }

  const isItem = (x) => x && Number.isInteger(x.id) && x.status !== false &&
    ['title_uz', 'title_ru', 'title_en', 'title'].some((k) => typeof x[k] === 'string' && x[k].trim());

  // Faqat api.unigeo.uz dagi fayllar (begona hostdan rasm = kuzatuv/aralash kontent)
  function media(path) {
    if (typeof path !== 'string' || !path) return '';
    if (path.startsWith('/media/')) return API + path;
    try {
      const u = new URL(path);
      if (u.hostname !== 'api.unigeo.uz' || !/^https?:$/.test(u.protocol)) return '';
      u.protocol = 'https:';
      return u.href;
    } catch (e) { return ''; }
  }

  // Tilga mos maydon; bo'sh bo'lsa boshqa tillardan (CMS'da ba'zi title_uz bo'sh keladi)
  function pick(item, field) {
    const order = [lang(), 'uz', 'ru', 'en'];
    for (const l of order) { const v = item[`${field}_${l}`]; if (typeof v === 'string' && v.trim()) return v.trim(); }
    return typeof item[field] === 'string' ? item[field].trim() : '';
  }
  const catLabel = (item) => t().one[item.category] || item.category_name || '';

  const views = (item) => [item.views, item.views_count, item.view_count].find(Number.isFinite);

  // Sana Toshkent vaqtida (created_at — UTC): dd.mm.yyyy + ISO
  const dateFmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Tashkent', day: '2-digit', month: '2-digit', year: 'numeric' });
  function dates(iso) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return null;
    const p = Object.fromEntries(dateFmt.formatToParts(d).map((x) => [x.type, x.value]));
    return { text: `${p.day}.${p.month}.${p.year}`, iso: `${p.year}-${p.month}-${p.day}` };
  }

  // ---------------- HTML tozalagich (allowlist) ----------------
  const MAP = {
    P: 'p', BR: 'br', STRONG: 'strong', B: 'strong', EM: 'em', I: 'em', U: 'u', SUB: 'sub', SUP: 'sup',
    UL: 'ul', OL: 'ol', LI: 'li', BLOCKQUOTE: 'blockquote', HR: 'hr', A: 'a', IMG: 'img',
    H1: 'h2', H2: 'h2', H3: 'h3', H4: 'h4', H5: 'h4', H6: 'h4', FIGURE: 'figure', FIGCAPTION: 'figcaption',
    TABLE: 'table', THEAD: 'thead', TBODY: 'tbody', TR: 'tr', TH: 'th', TD: 'td',
  };
  const DROP = new Set(['SCRIPT', 'STYLE', 'IFRAME', 'FRAME', 'OBJECT', 'EMBED', 'FORM', 'INPUT', 'BUTTON', 'TEXTAREA',
    'SELECT', 'SVG', 'MATH', 'TEMPLATE', 'NOSCRIPT', 'LINK', 'META', 'BASE', 'VIDEO', 'AUDIO', 'SOURCE', 'CANVAS', 'TITLE', 'HEAD']);
  const parse = (html) => new DOMParser().parseFromString(String(html || ''), 'text/html');

  function safeHref(raw) {
    if (!raw) return '';
    try {
      const u = new URL(raw.trim(), 'https://unigeo.uz/');
      return ['https:', 'http:', 'mailto:', 'tel:'].includes(u.protocol) ? u.href : '';
    } catch (e) { return ''; }
  }

  function copy(src, dst) {
    for (const n of src.childNodes) {
      if (n.nodeType === 3) { dst.appendChild(document.createTextNode(n.nodeValue)); continue; }
      if (n.nodeType !== 1) continue;
      const tag = n.tagName.toUpperCase();
      if (DROP.has(tag)) continue;
      const name = MAP[tag];
      if (!name) { copy(n, dst); continue; } // span/div/font… — ochiladi, matni qoladi
      const el = document.createElement(name);
      if (name === 'a') {
        const href = safeHref(n.getAttribute('href'));
        if (!href) { copy(n, dst); continue; }
        el.href = href;
        if (/^https?:/.test(href)) { el.target = '_blank'; el.rel = 'noopener noreferrer'; }
      } else if (name === 'img') {
        const src = media(n.getAttribute('src'));
        if (!src) continue;
        el.src = src; el.alt = (n.getAttribute('alt') || '').slice(0, 300); el.loading = 'lazy'; el.decoding = 'async'; el.referrerPolicy = 'no-referrer';
      } else if (name === 'td' || name === 'th') {
        ['colspan', 'rowspan'].forEach((a) => {
          const v = parseInt(n.getAttribute(a), 10);
          if (v > 1 && v <= 50) el.setAttribute(a, String(v));
        });
      }
      copy(n, el);
      dst.appendChild(el);
    }
  }

  function cleanHTML(html) {
    const frag = document.createDocumentFragment();
    copy(parse(html).body, frag);
    // Bo'sh xatboshilar (CMS'dagi &nbsp; qatorlar) olib tashlanadi
    $$('p, li, h2, h3, h4', frag).forEach((el) => {
      if (!el.textContent.replace(/ /g, ' ').trim() && !el.querySelector('img')) el.remove();
    });
    return frag;
  }

  function excerpt(html, max = 220) {
    const text = (parse(html).body.textContent || '').replace(/\s+/g, ' ').trim();
    if (text.length <= max) return text;
    const cut = text.slice(0, max);
    return `${cut.slice(0, Math.max(cut.lastIndexOf(' '), max * 0.6)).replace(/[\s,.;:—–-]+$/, '')}…`;
  }

  // ---------------- Karta (build_html.py dagi <template id="newsCardTpl"> dan) ----------------
  const tpl = $('#newsCardTpl');
  function fillCard(node, item) {
    const f = (k) => $(`[data-f="${k}"]`, node);
    f('tag').textContent = catLabel(item);
    const a = f('link');
    a.textContent = pick(item, 'title');
    a.href = `news.html?id=${item.id}`;
    const ex = f('excerpt');
    if (node.classList.contains('news-card--feature')) { ex.textContent = excerpt(pick(item, 'text')); ex.hidden = !ex.textContent; } else ex.hidden = true;
    const d = dates(item.created_at), time = f('date');
    time.textContent = d ? d.text : '';
    if (d) time.dateTime = d.iso;
  }
  function makeCard(item, feature, hx) {
    const node = tpl.content.firstElementChild.cloneNode(true);
    if (feature) node.classList.add('news-card--feature');
    const h = $('.news-title', node);
    if (hx && h.tagName.toLowerCase() !== hx) { // sahifadagi sarlavhalar ierarxiyasiga moslash
      const nh = document.createElement(hx);
      nh.className = h.className;
      nh.append(...h.childNodes);
      h.replaceWith(nh);
    }
    const img = $('[data-f="img"]', node), box = img.parentElement, src = media(item.image);
    const empty = () => { img.remove(); box.setAttribute('data-empty', ''); };
    if (src) {
      img.referrerPolicy = 'no-referrer';
      img.addEventListener('error', empty, { once: true });
      img.src = src;
    } else empty();
    node._item = item;
    fillCard(node, item);
    return node;
  }
  const refill = (root) => $$('.news-card', root).forEach((n) => { if (n._item) fillCard(n, n._item); });

  function stateBox(kind, onRetry) {
    const box = document.createElement('div');
    box.className = 'news-state';
    const p = document.createElement('p');
    p.textContent = kind === 'error' ? t().error : t().empty;
    box.appendChild(p);
    if (kind === 'error') {
      box.setAttribute('role', 'alert');
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'btn-outline'; b.textContent = t().retry;
      b.addEventListener('click', onRetry);
      box.appendChild(b);
    }
    return box;
  }
  function skeletons(n, editorial) {
    const frag = document.createDocumentFragment();
    if (editorial) {
      const feat = document.createElement('div');
      feat.className = 'news-skel news-card--feature';
      feat.setAttribute('aria-hidden', 'true');
      frag.appendChild(feat);
      const mid = document.createElement('div');
      mid.className = 'news-mid-col';
      mid.setAttribute('aria-hidden', 'true');
      for (let i = 1; i < Math.min(3, n); i += 1) {
        const s = document.createElement('div');
        s.className = 'news-skel';
        s.style.minHeight = '11rem';
        mid.appendChild(s);
      }
      frag.appendChild(mid);
      const col = document.createElement('div');
      col.className = 'news-secondary-col gap-3 border-t-0';
      col.setAttribute('aria-hidden', 'true');
      for (let i = 3; i < n; i += 1) {
        const s = document.createElement('div');
        s.className = 'news-skel';
        s.style.minHeight = '5.5rem';
        col.appendChild(s);
      }
      frag.appendChild(col);
      return frag;
    }
    for (let i = 0; i < n; i += 1) {
      const s = document.createElement('div');
      s.className = 'news-skel';
      s.setAttribute('aria-hidden', 'true');
      frag.appendChild(s);
    }
    return frag;
  }

  // ---------------- Lenta holati (har tab uchun alohida, keshlanadi) ----------------
  function makeFeed(key, params, size) {
    return { key, params, size, page: 0, done: false, total: null, items: [], loading: null, error: false, auto: 0 };
  }
  function loadNext(feed) {
    if (feed.done) return Promise.resolve([]);
    if (feed.loading) return feed.loading;
    feed.error = false;
    const page = feed.page + 1;
    feed.loading = getJSON(LIST, Object.assign({}, feed.params, { page, page_size: feed.size }))
      .then((d) => {
        const fresh = (Array.isArray(d.results) ? d.results : []).filter(isItem)
          .filter((x) => !feed.items.some((y) => y.id === x.id)); // sahifalar orasida yangi post qo'shilsa — dublikat bo'lmasin
        feed.page = page;
        feed.total = Number.isInteger(d.count) ? d.count : feed.total;
        feed.done = !d.next;
        feed.items.push(...fresh);
        return fresh;
      })
      .catch((err) => {
        if (err.status === 404) { feed.done = true; return []; } // DRF: sahifa oxiridan keyin 404
        feed.error = true;
        throw err;
      })
      .finally(() => { feed.loading = null; });
    return feed.loading;
  }

  function feedFor(key, size) {
    if (key === 'popular') return makeFeed(key, { ordering: '-views' }, size);
    if (/^\d+$/.test(key)) return makeFeed(key, { category: Number(key) }, size);
    return makeFeed('latest', {}, size);
  }

  // ---------------- Tablar (WAI-ARIA, dinamik qo'shiladigan tablar bilan) ----------------
  function tabLabel(key, apiName) {
    if (key === 'latest') return t().latest;
    if (key === 'popular') return t().popular;
    return t().cats[key] || apiName || key;
  }
  function wireTabs(list, onSelect) {
    const tabs = () => $$('[role="tab"]', list);
    function select(tab, focus) {
      tabs().forEach((x) => { const on = x === tab; x.setAttribute('aria-selected', String(on)); x.tabIndex = on ? 0 : -1; });
      if (focus) tab.focus();
      onSelect(tab);
    }
    list.addEventListener('click', (e) => { const tab = e.target.closest('[role="tab"]'); if (tab) select(tab, false); });
    list.addEventListener('keydown', (e) => {
      const all = tabs(), i = all.indexOf(document.activeElement);
      if (i < 0) return;
      const next = { ArrowRight: all[(i + 1) % all.length], ArrowLeft: all[(i - 1 + all.length) % all.length], Home: all[0], End: all[all.length - 1] }[e.key];
      if (next) { e.preventDefault(); select(next, true); }
    });
    return select;
  }
  function addTab(list, key, apiName, after) {
    if ($(`[data-feed="${key}"]`, list)) return;
    const first = $('[role="tab"]', list);
    const tab = first.cloneNode(false);
    tab.id = `nt-${key}`;
    tab.dataset.feed = key;
    tab.setAttribute('aria-selected', 'false');
    tab.tabIndex = -1;
    tab.removeAttribute('data-i18n');
    if (apiName) tab.dataset.apiName = apiName;
    tab.textContent = tabLabel(key, apiName);
    if (after) after.after(tab); else list.appendChild(tab);
  }
  const relabelTabs = (list) => $$('[role="tab"]', list).forEach((tab) => { tab.textContent = tabLabel(tab.dataset.feed, tab.dataset.apiName); });

  // Ommabop — faqat API ko'rishlar sonini qaytarsa (backend: views + ?ordering=-views).
  // ?cat=popular havolasi bilan kelib, API hali views bermasa — tab olib tashlanib So'nggi ochiladi.
  function checkPopular(ctl, list, feed) {
    const has = feed.items.some((x) => views(x) !== undefined);
    if (feed.key === 'latest' && has) addTab(list, 'popular', '', $('[data-feed="latest"]', list));
    if (feed.key === 'popular' && !has && (feed.items.length || feed.done)) {
      $('[data-feed="popular"]', list)?.remove();
      delete ctl.feeds.popular;
      if (ctl.current === feed) ctl.select($('[data-feed="latest"]', list), false); // foydalanuvchi boshqa tabda bo'lsa — tegmaymiz
    }
  }
  // CMS'da yangi kategoriya ochilsa — tab o'zi paydo bo'ladi
  function extraCategories(list) {
    getJSON('/api/main/news-categories/').then((cats) => {
      (Array.isArray(cats) ? cats : []).forEach((c) => {
        if (!Number.isInteger(c.id) || c.id === CAT_NEWS || c.id === CAT_ANN) return;
        const name = String(c.name || ''), had = $(`[data-feed="${c.id}"]`, list);
        if (had) { had.dataset.apiName = name; had.textContent = tabLabel(String(c.id), name); } else addTab(list, String(c.id), name);
      });
    }).catch(() => { /* tablar ixtiyoriy — asosiylari bor */ });
  }

  // ---------------- Umumiy lenta kontrolleri ----------------
  function controller({ list, panel, more, status, size, maxPages, onTab, onLoaded, onSync }) {
    const feeds = {};
    let current = null;
    const say = (msg) => { status.textContent = ''; setTimeout(() => { status.textContent = msg; }, 50); };

    const editorial = panel.classList.contains('news-editorial');
    function moreGrid() {
      let grid = $('.news-more-grid', panel);
      if (!grid) {
        grid = document.createElement('div');
        grid.className = 'news-more-grid news-grid';
        panel.appendChild(grid);
      }
      return grid;
    }
    function render(feed) {
      panel.removeAttribute('aria-busy');
      panel.replaceChildren();
      if (feed.items.length) {
        if (editorial) {
          const shown = feed.items.slice(0, HOME_SHOW);
          panel.appendChild(makeCard(shown[0], true));
          if (shown.length > 1) {
            const mid = document.createElement('div');
            mid.className = 'news-mid-col';
            shown.slice(1, 3).forEach((it) => mid.appendChild(makeCard(it, false)));
            panel.appendChild(mid);
          }
          if (shown.length > 3) {
            const col = document.createElement('div');
            col.className = 'news-secondary-col';
            shown.slice(3).forEach((it) => col.appendChild(makeCard(it, false)));
            panel.appendChild(col);
          }
          if (feed.page > 1 && feed.items.length > HOME_SHOW) {
            const dst = moreGrid();
            feed.items.slice(HOME_SHOW).forEach((it) => dst.appendChild(makeCard(it, false)));
          }
        } else {
          feed.items.forEach((it) => panel.appendChild(makeCard(it, false)));
        }
      } else if (feed.error) panel.appendChild(stateBox('error', () => show(feed, true)));
      else if (feed.done) panel.appendChild(stateBox('empty'));
      sync(feed);
    }
    function sync(feed) {
      more.textContent = t().more;
      more.disabled = !!feed.loading;
      if (onSync) { onSync(feed); return; } // news.html: tugma ko'rinishini o'zi boshqaradi
      more.hidden = feed.done || !feed.items.length || (maxPages && feed.page >= maxPages);
    }

    function show(feed, retry) {
      current = feed;
      if (feed.page && !retry) { render(feed); return; }
      panel.replaceChildren(skeletons(editorial ? HOME_SHOW : size, editorial));
      panel.setAttribute('aria-busy', 'true');
      loadNext(feed).catch(() => {}).then(() => { if (current === feed) render(feed); if (feed.page && onLoaded) onLoaded(feed); });
    }

    function append(manual) {
      const feed = current;
      if (!feed || feed.loading || feed.done) return Promise.resolve();
      const shownCount = panel.querySelectorAll('.news-card').length;
      more.disabled = true;
      $('.news-state', panel)?.remove();
      return loadNext(feed).then((fresh) => {
        if (current !== feed) return;
        const extra = editorial ? feed.items.slice(shownCount) : fresh;
        const dst = editorial ? moreGrid() : panel;
        let firstNew = null;
        extra.forEach((it, i) => {
          const card = makeCard(it, !editorial && shownCount === 0 && i === 0);
          if (i === 0) firstNew = card;
          dst.appendChild(card);
        });
        if (extra.length) say(t().added(extra.length));
        sync(feed);
        // Tugma yo'qolsa fokus yo'qolmasin — yangi birinchi kartaga
        if (manual && more.hidden && firstNew) $('a', firstNew)?.focus();
      }).catch(() => {
        if (current !== feed) return;
        panel.appendChild(stateBox('error', () => append(true)));
        sync(feed);
      });
    }

    more.addEventListener('click', () => append(true));

    const select = wireTabs(list, (tab) => {
      const key = tab.dataset.feed;
      panel.setAttribute('aria-labelledby', tab.id);
      feeds[key] = feeds[key] || feedFor(key, size);
      onTab(key);
      show(feeds[key]);
    });

    document.addEventListener('unigeo:lang', () => {
      relabelTabs(list);
      refill(panel);
      $$('.news-state', panel).forEach((b) => { const kind = b.getAttribute('role') ? 'error' : 'empty'; b.replaceWith(stateBox(kind, () => (current.items.length ? append(true) : show(current, true)))); });
      if (current) sync(current);
    });

    return { feeds, select, append, render, get current() { return current; }, adopt(feed) { feeds[feed.key] = feed; current = feed; } };
  }

  // =============================== BOSH SAHIFA ===============================
  function initHome(root) {
    const list = $('#newsTabs', root), panel = $('#newsPanel', root), more = $('#newsMore', root);
    const status = $('#newsStatus', root), allLink = $('#newsAllLink', root);
    const ctl = controller({
      list, panel, more, status, size: HOME_PAGE, maxPages: HOME_MAX_PAGES,
      onTab: (key) => { allLink.href = key === 'latest' ? 'news.html' : `news.html?cat=${key}`; },
      onLoaded: (feed) => checkPopular(ctl, list, feed),
    });
    relabelTabs(list);

    // JS'siz ko'rinadigan statik kartalar jonli ma'lumot kelguncha turadi; xato bo'lsa — qoladi
    const latest = feedFor('latest', HOME_PAGE);
    ctl.adopt(latest);
    const start = () => (latest.page ? Promise.resolve() : loadNext(latest)).then(() => { // tab orqali allaqachon yuklangan bo'lishi mumkin
      if (ctl.current === latest) ctl.render(latest);
      checkPopular(ctl, list, latest);
    }).catch(() => { /* statik kartalar qoladi */ });
    // Bo'lim birinchi ekrandan pastda: yuklashni sahifa tayyor bo'lgach boshlaymiz
    if (document.readyState === 'complete') start(); else window.addEventListener('load', start, { once: true });
    extraCategories(list);
  }

  // =============================== news.html — RO'YXAT ===============================
  function initList(view) {
    const list = $('#newsTabs', view), panel = $('#newsPanel', view), more = $('#newsMore', view);
    const status = $('#newsStatus', view), counter = $('#newsCount', view), sentinel = $('#newsSentinel', view);
    const onSync = (feed) => {
      const n = feed.items.length;
      counter.textContent = feed.total == null || !n ? '' : (feed.done ? t().all(feed.total) : t().count(n, feed.total));
      // Avtomatik yuklash tugagach (yoki xatodan keyin) — qo'lda tugma
      more.hidden = feed.done || !feed.items.length || feed.error || (feed.auto < AUTO_PAGES - 1 && 'IntersectionObserver' in window);
    };
    const ctl = controller({
      list, panel, more, status, size: PAGE, maxPages: 0, onSync,
      onTab: (key) => {
        const u = new URL(location.href);
        if (key === 'latest') u.searchParams.delete('cat'); else u.searchParams.set('cat', key);
        history.replaceState(null, '', u);
      },
      onLoaded: (feed) => checkPopular(ctl, list, feed),
    });
    relabelTabs(list);
    document.title = `${t().listTitle} — ${t().site}`;
    document.addEventListener('unigeo:lang', () => { document.title = `${t().listTitle} — ${t().site}`; });

    let want = new URLSearchParams(location.search).get('cat') || 'latest';
    if (want !== 'popular' && !/^\d{1,9}$/.test(want)) want = 'latest'; // selektorga xom qiymat tushmasin
    if (want === 'popular' || (/^\d+$/.test(want) && !$(`[data-feed="${want}"]`, list))) addTab(list, want, '', want === 'popular' ? $('[data-feed="latest"]', list) : null);
    const tab = $(`[data-feed="${want}"]`, list) || $('[data-feed="latest"]', list);
    ctl.select(tab, false);
    extraCategories(list);

    // Cheksiz scroll: sentinel ko'rinishga yaqinlashganda keyingi sahifa
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((entries) => {
        const feed = ctl.current;
        if (!entries[0].isIntersecting || !feed || !feed.page || feed.loading || feed.done || feed.error) return;
        if (feed.auto >= AUTO_PAGES - 1) return;
        feed.auto += 1;
        ctl.append(false).then(() => { io.unobserve(sentinel); io.observe(sentinel); }); // baland ekranda hali ko'rinsa — yana
      }, { rootMargin: '0px 0px 900px 0px' });
      io.observe(sentinel);
    }
  }

  // =============================== news.html — MAQOLA ===============================
  function initArticle(view, id) {
    const art = $('#art', view), state = $('#artState', view), body = $('#artBody', view);
    const crumb = $('#artCrumb', view), img = $('#artImg', view), hero = $('#artHero', view);
    const gallery = $('#artGallery', view), gList = $('ul', gallery);
    const related = $('#artRelated'), rGrid = $('.news-grid', related);
    let item = null, failed = null; // failed: 'notfound' | 'error'

    function render() {
      const title = pick(item, 'title');
      document.title = `${title} — ${t().site}`;
      $('#artTitle', view).textContent = title;
      crumb.textContent = title;
      $('#artTag', view).textContent = catLabel(item);
      const d = dates(item.created_at), time = $('#artDate', view);
      time.textContent = d ? d.text : '';
      if (d) time.dateTime = d.iso;
      body.replaceChildren(cleanHTML(pick(item, 'text')));
      $$('[data-f="photo"]', gList).forEach((a, i, all) => a.setAttribute('aria-label', t().openPhoto(i + 1, all.length)));
      refill(rGrid);
    }

    function photos() {
      const main = media(item.image);
      if (main) {
        img.referrerPolicy = 'no-referrer';
        img.addEventListener('error', () => { hero.hidden = true; }, { once: true });
        img.src = main;
      } else hero.hidden = true;
      // new_images ichida asosiy rasmning nusxasi ham bo'ladi (news_X.jpg ↔ news_X_abc123.jpg)
      const stem = main ? main.split('/').pop().replace(/\.[a-z0-9]+$/i, '') : '\0';
      const rest = (Array.isArray(item.new_images) ? item.new_images : [])
        .map((x) => media(x && x.news_image))
        .filter((u) => u && !u.split('/').pop().startsWith(stem));
      if (!rest.length) return;
      rest.forEach((u) => {
        const li = document.createElement('li'), a = document.createElement('a'), im = document.createElement('img');
        a.href = u; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.dataset.f = 'photo';
        im.referrerPolicy = 'no-referrer'; im.src = u; im.alt = ''; im.loading = 'lazy'; im.decoding = 'async'; im.width = 640; im.height = 480;
        im.addEventListener('error', () => li.remove(), { once: true });
        a.appendChild(im); li.appendChild(a); gList.appendChild(li);
      });
      gallery.hidden = false;
    }

    function loadRelated() {
      const params = { page_size: 4 };
      if (Number.isInteger(item.category)) params.category = item.category;
      getJSON(LIST, params).then((d) => {
        const items = (d.results || []).filter(isItem).filter((x) => x.id !== item.id).slice(0, 3);
        if (!items.length) return;
        rGrid.replaceChildren(...items.map((x) => makeCard(x, false, 'h3')));
        related.hidden = false;
      }).catch(() => { /* ixtiyoriy blok */ });
    }

    function load() {
      state.replaceChildren();
      const p = document.createElement('p');
      p.className = 'news-loading'; p.textContent = t().loading;
      state.appendChild(p);
      state.setAttribute('aria-busy', 'true');
      failed = null;
      getJSON(`${LIST}${id}/`).then((d) => {
        if (!isItem(d)) { const err = new Error('bad'); err.status = 404; throw err; }
        item = d;
        state.replaceChildren(); state.removeAttribute('aria-busy');
        art.hidden = false;
        photos();
        render();
        loadRelated();
      }).catch((err) => {
        state.removeAttribute('aria-busy');
        failed = err.status === 404 ? 'notfound' : 'error';
        showFailure();
      });
    }

    function showFailure() {
        state.replaceChildren();
        if (failed === 'notfound') {
          const box = document.createElement('div');
          box.className = 'news-state'; box.setAttribute('role', 'alert');
          const msg = document.createElement('p'); msg.textContent = t().notFound;
          const back = $('#artBack', view).cloneNode(true); back.removeAttribute('id');
          box.append(msg, back);
          state.appendChild(box);
          document.title = `${t().notFound} — ${t().site}`;
        } else state.appendChild(stateBox('error', load));
    }

    document.addEventListener('unigeo:lang', () => {
      if (item) render();
      else if (failed) showFailure();
      else if ($('.news-loading', state)) $('.news-loading', state).textContent = t().loading;
    });
    load();
  }

  // =============================== Ishga tushirish ===============================
  if (!tpl) return;
  const home = $('[data-news="home"]');
  if (home) initHome(home);
  const listView = $('#viewList'), artView = $('#viewArticle');
  if (listView && artView) {
    const id = new URLSearchParams(location.search).get('id');
    if (id && /^\d{1,9}$/.test(id)) { listView.hidden = true; artView.hidden = false; initArticle(artView, Number(id)); } else initList(listView);
  }
})();
