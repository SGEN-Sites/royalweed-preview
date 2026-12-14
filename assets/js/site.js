/* Royal Weed redesign preview: interactions. Vanilla JS, no dependencies, no tracking.
   Nothing here places an order: the bag is a design preview of the Dutchie Ecom Pro cart. */
(() => {
  'use strict';
  window.RWready = true;
  const d = document, H = d.documentElement, W = window;
  const $ = (s, r = d) => r.querySelector(s);
  const $$ = (s, r = d) => Array.from(r.querySelectorAll(s));
  const RM = W.matchMedia('(prefers-reduced-motion: reduce)');
  let reduce = RM.matches;
  if (RM.addEventListener) RM.addEventListener('change', (e) => { reduce = e.matches; });
  const FINE = W.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const WEEK = [{"day":"Monday","short":"Mon","name":"Medible Monday","deal":"B2G1 edibles","cat":"edibles"},{"day":"Tuesday","short":"Tue","name":"Tokin’ Tuesday","deal":"B2G1 pre-rolls","cat":"PRE_ROLLS"},{"day":"Wednesday","short":"Wed","name":"Waxy Wednesday","deal":"15% off wax","cat":"concentrates"},{"day":"Thursday","short":"Thu","name":"Thirsty Thursday","deal":"15% off drinks","cat":"edibles"},{"day":"Friday","short":"Fri","name":"Flower Friday","deal":"BOGO ½ off 1/4 & 1/2","cat":"flower"},{"day":"Saturday","short":"Sat","name":"Saturday","deal":"Check the live menu","cat":""},{"day":"Sunday","short":"Sun","name":"Sunday","deal":"Check the live menu","cat":""}];
  const PHONE = '(269) 415-0675';
  const BASE = (() => { const s = d.currentScript || $('script[src*="js/site.js"]'); const src = s ? s.src : ''; const i = src.indexOf('assets/js/site.js'); return i > -1 ? src.slice(0, i) : '/'; })();
  const store = {
    get(k, f) { try { const v = localStorage.getItem(k); return v == null ? f : JSON.parse(v); } catch (e) { return f; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } },
  };
  const escH = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const svg = (p) => `<svg class="ico" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${p}</svg>`;
  const I = {
    page: svg('<path d="M14 6h14l8 8v28H14Z"/><path d="M28 6v8h8M19 24h12M19 31h12"/>'),
    bag: svg('<path d="M11 17h26l-2 24H13Z"/><path d="M18 17v-3a6 6 0 0 1 12 0v3"/>'),
    star: svg('<path d="m24 7 5 11 12 1-9 8 3 12-11-7-11 7 3-12-9-8 12-1Z"/>'),
    plus: svg('<path d="M24 10v28M10 24h28"/>'),
    minus: svg('<path d="M10 24h28"/>'),
  };
  const inView = (el) => { const r = el.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; };
  const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select,textarea,summary,[tabindex]:not([tabindex="-1"])';
  function trap(box, e) {
    if (e.key !== 'Tab' || !box) return;
    const f = $$(FOCUSABLE, box).filter((x) => x.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && d.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && d.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  /* ---------- time in Paw Paw (America/Detroit) */
  function detroitNow() {
    try {
      const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Detroit', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
      const get = (t) => (parts.find((p) => p.type === t) || {}).value;
      const dow = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'));
      return { dow: dow < 0 ? new Date().getDay() : dow, mins: (parseInt(get('hour'), 10) % 24) * 60 + parseInt(get('minute'), 10) };
    } catch (e) { const n = new Date(); return { dow: n.getDay(), mins: n.getHours() * 60 + n.getMinutes() }; }
  }
  const NOW = detroitNow();
  const TODAY = (NOW.dow + 6) % 7; // 0 = Monday, the order of the deal week

  function openStatus() {
    const t = detroitNow();
    const open = t.mins >= 540 && t.mins < 1260, deliv = t.mins >= 900 && t.mins < 1200;
    $$('[data-open-status]').forEach((el) => {
      const short = !!el.closest('.hdr, .sbar');
      const txt = open
        ? (short ? 'Open now until 9pm' : `Open now until 9pm${deliv ? ' · delivering until 8pm' : ''}`)
        : (short ? 'Closed · opens 9am' : `Closed now · opens ${t.mins < 540 ? 'today' : 'tomorrow'} at 9am`);
      el.classList.toggle('is-closed', !open);
      const s = el.querySelector('span:last-child'); if (s) s.textContent = txt;
    });
  }
  openStatus(); setInterval(openStatus, 60000);

  const td = WEEK[TODAY];
  if (td) {
    const weekday = TODAY < 5;
    $$('[data-today-deal]').forEach((el) => { el.textContent = weekday ? `${td.name}: ${td.deal}` : `${td.day}: check the live menu for today’s pricing`; });
    $$('[data-today-short]').forEach((el) => { el.textContent = weekday ? `${td.short} deal` : 'Deals'; });
  }
  $$('.scard[data-day]').forEach((el) => el.classList.toggle('is-today', +el.dataset.day === TODAY));
  $$('.sl__week li[data-wday]').forEach((el) => el.classList.toggle('is-today', +el.dataset.wday === TODAY));
  $$('tr[data-hday]').forEach((el) => el.classList.toggle('is-today', +el.dataset.hday === NOW.dow));

  /* ---------- age gate (21+) */
  const age = $('#age');
  if (age && !H.classList.contains('age-ok')) {
    // the stylesheet shows the gate from the first paint (html.js); a script that arrives after the no-script fallback brings it back
    if (!H.classList.contains('js')) H.classList.add('age-on');
    setTimeout(() => { const y = $('[data-age-yes]', age); if (y) y.focus(); }, 80);
    age.addEventListener('keydown', (e) => trap($('.age__card', age), e));
  }
  const ageYes = $('[data-age-yes]'), ageNo = $('[data-age-no]');
  if (ageYes) ageYes.addEventListener('click', () => { try { localStorage.setItem('rw_age', '1'); } catch (e) { /* ignore */ } H.classList.add('age-ok'); age.hidden = true; const m = $('#main'); if (m) m.focus({ preventScroll: true }); });
  if (ageNo) ageNo.addEventListener('click', () => { const m = $('[data-age-msg]'); if (m) { m.hidden = false; } });

  /* ---------- ticker pause */
  const tick = $('.tick'), tp = $('.tick__pause');
  if (tick && tp) tp.addEventListener('click', () => {
    const p = tp.getAttribute('aria-pressed') !== 'true';
    tp.setAttribute('aria-pressed', p ? 'true' : 'false'); tp.setAttribute('aria-label', p ? 'Play announcements' : 'Pause announcements');
    tick.classList.toggle('is-paused', p);
    const path = $('path', tp); if (path) path.setAttribute('d', p ? 'M17 12v24l19-12Z' : 'M17 12v24M31 12v24');
  });

  /* ---------- toast */
  let toastEl = null, toastT = 0;
  function toast(msg) {
    if (!toastEl) { toastEl = d.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); toastEl.setAttribute('aria-live', 'polite'); d.body.appendChild(toastEl); }
    toastEl.textContent = msg; toastEl.classList.add('is-on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('is-on'), 2800);
  }

  /* ---------- mega menus (desktop) */
  const navIts = $$('.nav__it');
  function megaClose(except) {
    navIts.forEach((li) => { if (li === except) return; li.classList.remove('is-open'); const b = $('.nav__tg', li); if (b) b.setAttribute('aria-expanded', 'false'); });
  }
  navIts.forEach((li) => {
    const tg = $('.nav__tg', li); if (!tg) return;
    tg.addEventListener('click', (e) => { e.stopPropagation(); const open = !li.classList.contains('is-open'); megaClose(li); li.classList.toggle('is-open', open); tg.setAttribute('aria-expanded', open ? 'true' : 'false'); });
    li.addEventListener('focusout', (e) => { if (!li.contains(e.relatedTarget)) { li.classList.remove('is-open'); tg.setAttribute('aria-expanded', 'false'); } });
    if (FINE) {
      li.addEventListener('mouseenter', () => megaClose(li));
      li.addEventListener('mouseleave', () => { if (!li.contains(d.activeElement)) { li.classList.remove('is-open'); tg.setAttribute('aria-expanded', 'false'); } });
    }
  });

  /* ---------- mobile navigation drawer */
  const burger = $('.hdr__burger'), mnav = $('#mnav');
  let navReturn = null;
  function navOpen() {
    if (!mnav) return; navReturn = d.activeElement; mnav.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => mnav.classList.add('is-open')));
    if (burger) burger.setAttribute('aria-expanded', 'true'); H.classList.add('lock');
    setTimeout(() => { const x = $('.mnav__x', mnav); if (x) x.focus(); }, 60);
  }
  function navClose(refocus = true) {
    if (!mnav || mnav.hidden) return;
    mnav.classList.remove('is-open'); if (burger) burger.setAttribute('aria-expanded', 'false'); H.classList.remove('lock');
    setTimeout(() => { if (!mnav.classList.contains('is-open')) mnav.hidden = true; }, reduce ? 0 : 450);
    if (refocus && navReturn && navReturn.focus) navReturn.focus();
  }
  if (burger) burger.addEventListener('click', navOpen);
  if (mnav) {
    mnav.addEventListener('click', (e) => { if (e.target === mnav || e.target.closest('.mnav__x')) navClose(); else if (e.target.closest('a')) navClose(false); });
    mnav.addEventListener('keydown', (e) => { if (e.key === 'Escape') navClose(); else trap($('.mnav__in', mnav), e); });
  }
  W.addEventListener('resize', () => { if (W.innerWidth >= 1180) navClose(false); });

  /* ---------- preview bag (design of the Ecom Pro cart; nothing is ordered) */
  const bagEl = $('#bag');
  let bag = store.get('rw_bag', []); if (!Array.isArray(bag)) bag = [];
  let bagReturn = null;
  const money = (n) => '$' + (Math.round(n * 100) / 100).toFixed(2);
  function bagRender() {
    const n = bag.reduce((a, i) => a + i.q, 0);
    $$('[data-bag-count]').forEach((el) => { el.textContent = n ? String(n) : ''; el.dataset.n = String(n); });
    $$('[data-bag-open]').forEach((b) => b.setAttribute('aria-label', n ? `Open preview bag, ${n} item${n > 1 ? 's' : ''}` : 'Open preview bag'));
    const list = $('[data-bag-list]'), empty = $('[data-bag-empty]'), sub = $('[data-bag-sub]');
    if (!list) return;
    list.innerHTML = bag.map((i, k) => `<li class="bagi"><p class="bagi__t">${escH(i.name)}<small>${escH(i.brand)}</small></p><p class="bagi__p">${money(i.price * i.q)}</p><div class="bagi__q"><button type="button" data-bq="${k}" data-d="-1" aria-label="One fewer ${escH(i.name)}">${I.minus}</button><span>${i.q}</span><button type="button" data-bq="${k}" data-d="1" aria-label="One more ${escH(i.name)}">${I.plus}</button><button type="button" class="bagi__rm" data-brm="${k}">Remove</button></div></li>`).join('');
    if (empty) empty.hidden = bag.length > 0;
    if (sub) sub.textContent = money(bag.reduce((a, i) => a + i.price * i.q, 0));
  }
  function bagOpen() {
    if (!bagEl) return; bagReturn = d.activeElement; bagEl.hidden = false;
    requestAnimationFrame(() => requestAnimationFrame(() => bagEl.classList.add('is-open')));
    H.classList.add('lock'); setTimeout(() => { const x = $('.bag__x', bagEl); if (x) x.focus(); }, 60);
  }
  function bagClose() {
    if (!bagEl || bagEl.hidden) return;
    bagEl.classList.remove('is-open'); H.classList.remove('lock');
    setTimeout(() => { if (!bagEl.classList.contains('is-open')) bagEl.hidden = true; }, reduce ? 0 : 450);
    if (bagReturn && bagReturn.focus) bagReturn.focus();
  }
  if (bagEl) bagEl.addEventListener('keydown', (e) => { if (e.key === 'Escape') bagClose(); else trap($('.bag__panel', bagEl), e); });
  bagRender();

  d.addEventListener('click', (e) => {
    const t = e.target;
    const add = t.closest('[data-add]');
    if (add) {
      let item; try { item = JSON.parse(add.getAttribute('data-add')); } catch (er) { return; }
      const buy = add.closest('.pdp__buy'); const qi = buy && $('.qty input', buy);
      const q = Math.max(1, Math.min(10, parseInt(qi ? qi.value : '1', 10) || 1));
      const ex = bag.find((i) => i.id === item.id);
      if (ex) ex.q = Math.min(10, ex.q + q); else bag.push({ id: item.id, name: item.name, brand: item.brand, price: +item.price, q });
      store.set('rw_bag', bag); bagRender();
      add.classList.add('is-added'); setTimeout(() => add.classList.remove('is-added'), 1400);
      toast(`Added to your preview bag: ${item.name}`);
      return;
    }
    if (t.closest('[data-bag-open]')) { bagOpen(); return; }
    if (t.closest('[data-bag-close]')) { bagClose(); return; }
    const bq = t.closest('[data-bq]');
    if (bq) { const k = +bq.dataset.bq; if (bag[k]) { bag[k].q += +bq.dataset.d; if (bag[k].q < 1) bag.splice(k, 1); store.set('rw_bag', bag); bagRender(); } return; }
    const rm = t.closest('[data-brm]');
    if (rm) { bag.splice(+rm.dataset.brm, 1); store.set('rw_bag', bag); bagRender(); const x = $('.bag__x'); if (x) x.focus(); return; }
    if (!t.closest('.nav__it')) megaClose();
    if (!t.closest('[data-search]')) closePop();
  });
  $$('[data-qty]').forEach((qb) => {
    const inp = $('input', qb);
    $$('[data-q]', qb).forEach((b) => b.addEventListener('click', () => { inp.value = String(Math.max(1, Math.min(10, (parseInt(inp.value, 10) || 1) + +b.dataset.q))); }));
    inp.addEventListener('change', () => { inp.value = String(Math.max(1, Math.min(10, parseInt(inp.value, 10) || 1))); });
  });

  /* ---------- site search (pages, categories, brands) */
  const sform = $('[data-search]'), q = $('#q'), pop = $('#srch-pop');
  let IDX = null, act = -1, debounce = 0;
  const toHref = (u) => { const parts = u.split('?'); const clean = parts[0].replace(/^\/|\/$/g, ''); return BASE + (clean ? clean + '/' : '') + (parts[1] ? '?' + parts[1] : ''); };
  const CATS_S = $$('.mega--shop .mega__cat').map((a) => ({ t: ($('strong', a) || a).textContent, u: a.href, d: ($('small', a) || {}).textContent || '', k: 'shop menu category', g: 'Shop' }));
  const BRANDS_S = $$('.mega[aria-label="Brands"] a').map((a) => ({ t: a.textContent, u: a.href, d: /\/brands\//.test(a.href) ? 'Brand page' : 'Shop this brand on the live menu', k: 'brand', g: 'Brands' }));
  async function loadIdx() {
    if (IDX) return IDX;
    try { const r = await fetch(BASE + 'assets/search.json'); const j = await r.json(); IDX = j.map((p) => ({ t: p.t, u: toHref(p.u), d: p.d, k: p.k, g: 'Pages' })); }
    catch (e) { IDX = []; }
    return IDX;
  }
  function score(it, terms) {
    const t = it.t.toLowerCase(), k = (it.k || '').toLowerCase(), dd = (it.d || '').toLowerCase();
    let s = 0;
    for (const w of terms) { if (t.startsWith(w)) s += 6; else if (t.includes(w)) s += 4; else if (k.includes(w)) s += 2; else if (dd.includes(w)) s += 1; else return 0; }
    return s;
  }
  function setAct(i) {
    const items = $$('.srch__it', pop); act = i;
    items.forEach((it, k) => { const on = k === i; it.classList.toggle('is-act', on); it.setAttribute('aria-selected', on ? 'true' : 'false'); if (on) it.scrollIntoView({ block: 'nearest' }); });
    if (i >= 0 && items[i]) q.setAttribute('aria-activedescendant', items[i].id); else q.removeAttribute('aria-activedescendant');
  }
  function closePop() { if (!pop || pop.hidden) return; pop.hidden = true; q.setAttribute('aria-expanded', 'false'); q.removeAttribute('aria-activedescendant'); act = -1; }
  async function runSearch() {
    const raw = q.value.trim(); const v = raw.toLowerCase();
    if (!v) { closePop(); return; }
    const terms = v.split(/\s+/).filter(Boolean);
    const idx = await loadIdx();
    if (q.value.trim().toLowerCase() !== v) return; // a newer query is on its way
    const pick = (arr, n) => arr.map((it) => [score(it, terms), it]).filter((x) => x[0] > 0).sort((a, b) => b[0] - a[0]).slice(0, n).map((x) => x[1]);
    const groups = [['Shop', pick(CATS_S, 4), I.bag], ['Brands', pick(BRANDS_S, 4), I.star], ['Pages', pick(idx, 6), I.page]].filter((g) => g[1].length);
    let html = '', n = 0;
    groups.forEach(([g, arr, ic]) => { html += `<p class="srch__grp" role="presentation">${g}</p>`; arr.forEach((it) => { html += `<a class="srch__it" role="option" id="so-${n++}" href="${escH(it.u)}" aria-selected="false">${ic}<span>${escH(it.t)}<small>${escH(it.d)}</small></span></a>`; }); });
    if (!n) html = `<p class="srch__none">Nothing on the site matches “${escH(raw)}”. Try “flower”, “delivery” or a brand name.</p>`;
    html += `<a class="srch__it srch__it--menu" role="option" id="so-${n}" href="${escH(toHref('/menu'))}" aria-selected="false">${I.bag}<span>Browse the full live menu<small>Every product, price and deal, live from Dutchie</small></span></a>`;
    pop.innerHTML = html; pop.hidden = false; q.setAttribute('aria-expanded', 'true'); setAct(-1);
  }
  function openSearch() {
    if (!q) return;
    H.classList.add('search-open'); setTuck(false);
    q.focus({ preventScroll: true }); if (q.value.trim()) runSearch();
  }
  if (sform && q && pop) {
    q.addEventListener('input', () => { clearTimeout(debounce); debounce = setTimeout(runSearch, 110); });
    q.addEventListener('focus', () => { setTuck(false); if (q.value.trim()) runSearch(); });
    q.addEventListener('blur', () => { setTimeout(() => { if (!sform.contains(d.activeElement)) { closePop(); if (!q.value.trim()) H.classList.remove('search-open'); } }, 160); });
    q.addEventListener('keydown', (e) => {
      const items = $$('.srch__it', pop);
      if (e.key === 'ArrowDown') { e.preventDefault(); if (pop.hidden) { runSearch(); return; } setAct(Math.min(items.length - 1, act + 1)); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setAct(Math.max(-1, act - 1)); }
      else if (e.key === 'Escape') { if (!pop.hidden) { e.stopPropagation(); closePop(); } else { q.blur(); } }
    });
    pop.addEventListener('mousedown', (e) => e.preventDefault());
    sform.addEventListener('submit', (e) => {
      e.preventDefault();
      const items = $$('.srch__it', pop);
      const target = (!pop.hidden && (items[act] || items[0])) || null;
      W.location.href = target ? target.href : toHref('/menu');
    });
  }
  $$('[data-search-open]').forEach((b) => b.addEventListener('click', openSearch));

  /* ---------- global keys */
  d.addEventListener('keydown', (e) => {
    const tag = (d.activeElement && d.activeElement.tagName) || '';
    if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !/^(INPUT|TEXTAREA|SELECT)$/.test(tag) && !(d.activeElement && d.activeElement.isContentEditable) && !H.classList.contains('lock')) { e.preventDefault(); openSearch(); }
    if (e.key === 'Escape') { const open = navIts.find((li) => li.classList.contains('is-open')); megaClose(); if (open) { const tg = $('.nav__tg', open); if (tg) tg.focus(); } }
  });

  /* ---------- hero carousel: circular reveals, autoplay with pause, swipe and keys */
  const car = $('[data-carousel]');
  if (car) {
    const slides = $$('[data-slide]', car), dots = $$('[data-go]', car), playB = $('[data-play]', car), win = $('.throne__win', car);
    const DUR = 7000; let cur = 0, paused = reduce, rmTimer = 0, swiped = false;
    car.style.setProperty('--dur', DUR + 'ms');
    const sync = () => slides.forEach((s, k) => { const on = k === cur; s.setAttribute('aria-hidden', on ? 'false' : 'true'); $$('a,button', s).forEach((a) => { a.tabIndex = on ? 0 : -1; }); });
    function show(i) {
      i = (i + slides.length) % slides.length; if (i === cur) return;
      const prev = slides[cur];
      slides.forEach((s) => s.classList.remove('is-prev'));
      prev.classList.remove('is-on'); prev.classList.add('is-prev');
      slides[i].classList.add('is-on');
      cur = i; sync();
      dots.forEach((b, k) => { if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
      setTimeout(() => prev.classList.remove('is-prev'), reduce ? 0 : 1050);
    }
    function setPaused(p) {
      paused = p; car.classList.toggle('is-paused', p);
      if (playB) { playB.setAttribute('aria-pressed', p ? 'true' : 'false'); playB.setAttribute('aria-label', p ? 'Play slideshow' : 'Pause slideshow'); }
      clearInterval(rmTimer); if (!p && reduce) rmTimer = setInterval(() => show(cur + 1), DUR);
    }
    car.addEventListener('animationend', (e) => { if (e.animationName === 'prog' && !paused && !reduce) show(cur + 1); });
    if (playB) playB.addEventListener('click', () => setPaused(!paused));
    dots.forEach((b, k) => b.addEventListener('click', () => show(k)));
    const pv = $('[data-prev]', car), nx = $('[data-next]', car);
    if (pv) pv.addEventListener('click', () => show(cur - 1));
    if (nx) nx.addEventListener('click', () => show(cur + 1));
    car.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); show(cur + 1); } else if (e.key === 'ArrowLeft') { e.preventDefault(); show(cur - 1); } });
    let sx = null, sy = 0;
    if (win) {
      win.addEventListener('pointerdown', (e) => { sx = e.clientX; sy = e.clientY; swiped = false; });
      win.addEventListener('pointerup', (e) => { if (sx == null) return; const dx = e.clientX - sx, dy = e.clientY - sy; sx = null; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.3) { swiped = true; show(cur + (dx < 0 ? 1 : -1)); } });
      win.addEventListener('pointercancel', () => { sx = null; });
      win.addEventListener('click', (e) => { if (swiped) { e.preventDefault(); swiped = false; } }, true);
    }
    sync(); setPaused(paused);
  }

  /* ---------- deal dial */
  $$('[data-dialbox]').forEach((box) => {
    const tabs = $$('[data-dial]', box), panels = $$('[data-dial-panel]', box), rot = $('.dial__rot', box), badge = $('[data-dial-today]', box);
    const n = tabs.length; let turn = 0, at = 0;
    function sel(i, focus) {
      tabs.forEach((t, k) => { const on = k === i; t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1; t.classList.toggle('is-today', k === TODAY); });
      panels.forEach((p, k) => { p.hidden = k !== i; });
      let delta = i - at; if (delta > n / 2) delta -= n; if (delta < -n / 2) delta += n; turn += delta; at = i;
      if (rot) rot.style.setProperty('--rot', `${(-turn * 360) / n}deg`);
      if (badge) badge.hidden = i !== TODAY;
      if (focus) tabs[i].focus();
    }
    tabs.forEach((t, k) => {
      t.addEventListener('click', () => sel(k));
      t.addEventListener('keydown', (e) => {
        const m = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (m) { e.preventDefault(); sel((k + m + n) % n, true); } else if (e.key === 'Home') { e.preventDefault(); sel(0, true); } else if (e.key === 'End') { e.preventDefault(); sel(n - 1, true); }
      });
    });
    if (n) sel(Math.min(TODAY, n - 1));
  });

  /* ---------- reviews */
  $$('[data-revs]').forEach((box) => {
    const rv = $$('[data-rev]', box), bt = $$('[data-rev-go]', box);
    let i = 0, user = false;
    const go = (k) => { i = (k + rv.length) % rv.length; rv.forEach((r, j) => r.classList.toggle('is-on', j === i)); bt.forEach((b, j) => b.setAttribute('aria-selected', j === i ? 'true' : 'false')); };
    bt.forEach((b, j) => b.addEventListener('click', () => { user = true; go(j); }));
    if (!reduce && rv.length > 1) setInterval(() => { if (!user && !d.hidden && !box.matches(':hover') && inView(box)) go(i + 1); }, 8000);
  });

  /* ---------- tabs */
  $$('[data-tabs]').forEach((box) => {
    const own = (el) => el.closest('[data-tabs]') === box;
    const tabs = $$('[role="tab"][data-tab]', box).filter(own), panels = $$('[data-panel]', box).filter(own);
    const sel = (i, focus) => { tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i ? 'true' : 'false'); t.tabIndex = k === i ? 0 : -1; }); panels.forEach((p, k) => { p.hidden = k !== i; }); if (focus) tabs[i].focus(); };
    tabs.forEach((t, k) => {
      t.addEventListener('click', () => sel(k));
      t.addEventListener('keydown', (e) => { const m = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (m) { e.preventDefault(); sel((k + m + tabs.length) % tabs.length, true); } });
    });
  });

  /* ---------- first-visit checklist (remembered on this device) */
  $$('[data-checklist]').forEach((ul) => {
    const id = ul.dataset.checklist, boxes = $$('input[data-ck]', ul), done = $(`[data-checklist-done="${id}"]`);
    const saved = store.get('rw_ck_' + id, []);
    boxes.forEach((b) => { b.checked = Array.isArray(saved) && saved.includes(+b.dataset.ck); });
    const upd = () => { const on = boxes.filter((b) => b.checked).map((b) => +b.dataset.ck); store.set('rw_ck_' + id, on); if (done) done.hidden = on.length !== boxes.length; };
    boxes.forEach((b) => b.addEventListener('change', upd)); upd();
  });

  /* ---------- glossary finder */
  const gf = $('[data-gfind]');
  if (gf) {
    const inp = $('input', gf), cnt = $('[data-gcount]', gf), items = $$('[data-g]'), groups = $$('.gl__grp'), none = $('[data-gnone]');
    const run = () => {
      const v = inp.value.trim().toLowerCase(); let n = 0;
      items.forEach((it) => { const on = !v || it.dataset.g.includes(v); it.hidden = !on; if (on) n++; });
      groups.forEach((g) => { g.hidden = !$$('[data-g]', g).some((x) => !x.hidden); });
      if (cnt) cnt.textContent = v ? `${n} of ${items.length} terms` : `${items.length} terms`;
      if (none) none.hidden = n > 0;
    };
    inp.addEventListener('input', run);
    gf.addEventListener('submit', (e) => { e.preventDefault(); run(); const first = items.find((x) => !x.hidden); if (first) first.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); });
  }

  /* ---------- editorial: chapter marker in the table of contents */
  const tocLinks = $$('[data-toc]');
  if (tocLinks.length && 'IntersectionObserver' in W) {
    const io2 = new IntersectionObserver((ents) => ents.forEach((e) => { if (e.isIntersecting) tocLinks.forEach((a) => { const on = a.dataset.toc === e.target.id; a.classList.toggle('is-cur', on); if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); }), { rootMargin: '-30% 0px -60% 0px' });
    tocLinks.forEach((a) => { const s = d.getElementById(a.dataset.toc); if (s) io2.observe(s); });
  }

  /* ---------- film reel: drag to scroll, gentle scroll-linked drift until the visitor takes over */
  const reels = [];
  $$('[data-reel]').forEach((reel) => {
    const track = $('[data-drift]', reel); const st = { reel, touched: false };
    let down = false, sx = 0, sl = 0, moved = false;
    const setW = () => { if (track) reel.style.setProperty('--trackw', track.scrollWidth + 'px'); };
    requestAnimationFrame(setW); W.addEventListener('resize', setW); W.addEventListener('load', setW);
    reel.addEventListener('pointerdown', (e) => { st.touched = true; if (e.pointerType !== 'mouse') return; e.preventDefault(); down = true; moved = false; sx = e.clientX; sl = reel.scrollLeft; reel.classList.add('is-drag'); });
    W.addEventListener('pointermove', (e) => { if (!down) return; const dx = e.clientX - sx; if (Math.abs(dx) > 4) moved = true; reel.scrollLeft = sl - dx; });
    W.addEventListener('pointerup', () => { if (!down) return; down = false; reel.classList.remove('is-drag'); });
    reel.addEventListener('click', (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    ['wheel', 'keydown', 'touchstart'].forEach((ev) => reel.addEventListener(ev, () => { st.touched = true; }, { passive: true }));
    reels.push(st);
  });

  /* ---------- preview forms (connected at launch) */
  d.addEventListener('submit', (e) => {
    const f = e.target;
    if (!f.matches || !f.matches('[data-preview-form]')) return;
    e.preventDefault();
    const m = $('.form__msg', f);
    if (m) m.textContent = f.dataset.msg || 'Thanks! This is the preview site, so nothing was sent yet. This form connects when the new site launches.';
  });

  /* ---------- delivery ZIP checker */
  $$('form[data-zip]').forEach((f) => {
    let map = {}; try { map = JSON.parse(f.dataset.zips || '{}'); } catch (e) { map = {}; }
    const inp = $('input', f), out = $('.zipc__out', f);
    const run = () => {
      const z = (inp.value || '').replace(/\D/g, '').slice(0, 5);
      if (z.length < 5) { out.textContent = 'Enter a 5-digit ZIP code.'; out.classList.remove('is-yes'); return; }
      if (map[z]) { out.textContent = `Yes, we deliver to ${map[z]} (${z}). Delivery runs 3pm to 8pm with a $50 minimum.`; out.classList.add('is-yes'); }
      else { out.textContent = `${z} isn’t on our delivery list. Call ${PHONE} to check your address, or order for in-store pickup.`; out.classList.remove('is-yes'); }
    };
    f.addEventListener('submit', (e) => { e.preventDefault(); run(); });
    inp.addEventListener('input', () => { const v = inp.value.replace(/\D/g, '').slice(0, 5); if (v !== inp.value) inp.value = v; if (v.length === 5) run(); else { out.textContent = ''; out.classList.remove('is-yes'); } });
  });

  /* ---------- live Dutchie menu: fallback note if the embed never appears */
  const dbox = $('[data-dutchie]');
  if (dbox) setTimeout(() => { if (!$('iframe', dbox)) { const fb = $('[data-dutchie-fallback]', dbox); if (fb) fb.hidden = false; } }, 9000);
  const mc = $('.mchips');
  if (mc) {
    const cat = new URLSearchParams(W.location.search).get('dtche[category]');
    $$('a', mc).forEach((a) => { const on = cat ? a.dataset.dt === cat : a.classList.contains('is-all'); a.classList.toggle('is-cur', on); if (on) a.setAttribute('aria-current', 'true'); });
  }

  /* ---------- storefront preview: outline the Ecom Pro slots */
  $$('[data-slots]').forEach((b) => b.addEventListener('click', () => {
    const on = !H.classList.contains('show-slots'); H.classList.toggle('show-slots', on);
    $$('[data-slots]').forEach((x) => { x.setAttribute('aria-pressed', on ? 'true' : 'false'); x.textContent = on ? 'Hide Ecom Pro slots' : 'Show Ecom Pro slots'; });
  }));

  /* ---------- reveals: words, photos, maps (content is never hidden without JS) */
  // word order (--w) is written into the markup at build time, so headlines animate before this script runs
  const RV = '[data-r], .kin, .ph, .rmap, .compass, .season';
  if ('IntersectionObserver' in W) {
    const io = new IntersectionObserver((ents) => ents.forEach((e) => { if (e.isIntersecting || e.boundingClientRect.bottom < 0) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
    $$(RV).forEach((el) => io.observe(el));
  } else $$(RV).forEach((el) => el.classList.add('is-in'));

  /* ---------- pointer depth: card tilt and the floating griffin */
  if (FINE && !reduce) {
    $$('.tilt').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.style.setProperty('--ry', `${((x - 0.5) * 9).toFixed(2)}deg`); el.style.setProperty('--rx', `${((0.5 - y) * 7).toFixed(2)}deg`);
        el.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`); el.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
      });
      el.addEventListener('pointerleave', () => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
    });
    const hero = $('.hero'), grif = $('.throne__griffin');
    if (hero && grif) hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      grif.style.setProperty('--gx', `${(x * 22).toFixed(1)}px`); grif.style.setProperty('--gy', `${(y * 16).toFixed(1)}px`);
    });
  }

  /* ---------- scroll: header tuck, sticky bar, parallax, reading progress, reel drift */
  const pxEls = $$('[data-px]');
  const sbar = $('[data-sbar]'), heroEl = $('[data-hero]'), ftr = $('.ftr');
  const ed = $('[data-ed]'), prog = ed && $('[data-progress]', ed);
  let lastY = W.scrollY, tucked = false, ticking = false;
  function setTuck(t) { if (t === tucked) return; tucked = t; H.classList.toggle('is-tucked', t); if (t) megaClose(); }
  function frame() {
    ticking = false;
    const y = W.scrollY, vh = W.innerHeight;
    const busy = H.classList.contains('lock') || (q && d.activeElement === q) || navIts.some((li) => li.classList.contains('is-open'));
    if (y < 120) setTuck(false);
    else if (y > lastY + 6 && !busy) setTuck(true);
    else if (y < lastY - 6) setTuck(false);
    if (Math.abs(y - lastY) > 6) lastY = y;
    if (sbar) {
      const hb = heroEl ? heroEl.getBoundingClientRect().bottom : 420 - y;
      const ft = ftr ? ftr.getBoundingClientRect().top : 1e9;
      sbar.classList.toggle('is-on', hb < 60 && ft > vh - 30);
    }
    if (!reduce && W.innerWidth >= 768) {
      for (const el of pxEls) {
        const host = el.parentElement || el; const r = host.getBoundingClientRect();
        if (r.bottom < -300 || r.top > vh + 300) continue;
        const c = r.top + r.height / 2 - vh / 2;
        el.style.setProperty('--py', `${(-c * parseFloat(el.dataset.px || '0')).toFixed(1)}px`);
      }
    }
    if (prog) { const r = ed.getBoundingClientRect(); const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - vh))); prog.style.setProperty('--p', p.toFixed(4)); }
    if (!reduce) for (const st of reels) {
      if (st.touched) continue;
      const r = st.reel.getBoundingClientRect(); if (r.bottom < 0 || r.top > vh) continue;
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + r.height)));
      st.reel.scrollLeft = p * (st.reel.scrollWidth - st.reel.clientWidth) * 0.75;
    }
  }
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  W.addEventListener('scroll', onScroll, { passive: true });
  W.addEventListener('resize', onScroll);
  d.addEventListener('focusin', (e) => { if (e.target.closest && e.target.closest('.top')) setTuck(false); });
  requestAnimationFrame(frame);
})();
