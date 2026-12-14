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

  /* ---------- toast */
  let toastEl = null, toastT = 0;
  function toast(msg) {
    if (!toastEl) { toastEl = d.createElement('div'); toastEl.className = 'toast'; toastEl.setAttribute('role', 'status'); toastEl.setAttribute('aria-live', 'polite'); d.body.appendChild(toastEl); }
    toastEl.textContent = msg; toastEl.classList.add('is-on'); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('is-on'), 2800);
  }

  /* ---------- shared helpers for the part scripts (src/js/parts/*.js) */
  W.RW = { d, H, W, $, $$, get reduce() { return reduce; }, FINE, WEEK, PHONE, BASE, store, escH, svg, I, inView, FOCUSABLE, trap, NOW, TODAY, detroitNow, toast };

  /* ---------- preview forms (connected at launch) */
  d.addEventListener('submit', (e) => {
    const f = e.target;
    if (!f.matches || !f.matches('[data-preview-form]')) return;
    e.preventDefault();
    const m = $('.form__msg', f);
    if (m) m.textContent = f.dataset.msg || 'Thanks! This is the preview site, so nothing was sent yet. This form connects when the new site launches.';
  });

  /* ---------- reveals: words, photos, maps (content is never hidden without JS) */
  // word order (--w) is written into the markup at build time, so headlines animate before this script runs
  const RV = '[data-r], .kin, .ph, .rmap, .compass, .season';
  // a reveal waits until the photos inside it are loaded and decoded (at most 700 ms), so a frame never unfurls empty and
  // then pops its picture in a moment later
  const pending = (el) => (el.tagName === 'IMG' ? [el] : $$('img', el)).filter((im) => !im.complete || !im.naturalWidth);
  const ready = (el) => {
    const ims = pending(el); if (!ims.length) return null;
    return Promise.race([
      Promise.all(ims.map((im) => { if (im.loading === 'lazy') im.loading = 'eager'; return im.decode ? im.decode().catch(() => {}) : new Promise((r) => { im.addEventListener('load', r, { once: true }); im.addEventListener('error', r, { once: true }); }); })),
      new Promise((r) => setTimeout(r, 700)),
    ]);
  };
  const reveal = (el, now) => { const w = now ? null : ready(el); if (w) w.then(() => el.classList.add('is-in')); else el.classList.add('is-in'); };
  if ('IntersectionObserver' in W) {
    const io = new IntersectionObserver((ents) => ents.forEach((e) => { if (e.isIntersecting || e.boundingClientRect.bottom < 0) { reveal(e.target, !e.isIntersecting); io.unobserve(e.target); } }), { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
    $$(RV).forEach((el) => io.observe(el));
    // photos start loading about one and a half screens before they are reached (the browser's own lazy distance is shorter than a
    // quick scroll); started after the page has loaded so the first screen keeps the bandwidth
    const warmUp = () => {
      const warm = new IntersectionObserver((ents) => ents.forEach((e) => { if (!e.isIntersecting) return; warm.unobserve(e.target); if (e.target.loading === 'lazy') e.target.loading = 'eager'; }), { rootMargin: '40% 0px 150% 0px' });
      $$('img[loading=lazy]').forEach((im) => warm.observe(im));
    };
    if (d.readyState === 'complete') setTimeout(warmUp, 300); else W.addEventListener('load', () => setTimeout(warmUp, 300), { once: true });
  } else $$(RV).forEach((el) => el.classList.add('is-in'));
  // the unfurl (and the footer tagline write-on) runs on its own layer and lets the layer go when it ends
  d.addEventListener('animationend', (e) => { if ((e.animationName === 'unfurl' || e.animationName === 'ftrWrite') && e.target.classList) e.target.classList.add('unf-done'); });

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
  }

  /* ---------- scroll: parallax and reading progress (header tuck + sticky bar live in parts/chrome.js) */
  const pxEls = $$('[data-px]');
  const ed = $('[data-ed]'), prog = ed && $('[data-progress]', ed);
  let ticking = false;
  function frame() {
    ticking = false;
    const vh = W.innerHeight;
    if (!reduce && W.innerWidth >= 768) {
      // read every position first, then write: alternating reads and writes forced a style and layout pass per element
      const rs = pxEls.map((el) => (el.parentElement || el).getBoundingClientRect());
      pxEls.forEach((el, i) => {
        const r = rs[i]; if (r.bottom < -300 || r.top > vh + 300) return;
        const c = r.top + r.height / 2 - vh / 2;
        el.style.setProperty('--py', `${(-c * parseFloat(el.dataset.px || '0')).toFixed(1)}px`);
      });
    }
    if (prog) { const r = ed.getBoundingClientRect(); const p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - vh))); prog.style.setProperty('--p', p.toFixed(4)); }
  }
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  W.addEventListener('scroll', onScroll, { passive: true });
  W.addEventListener('resize', onScroll);
  requestAnimationFrame(frame);

})();

/* LEAD: v2 shared motion hooks. Runs after site.js; every section part may use RW.loop, RW.still, RW.watch, RW.visible.
   Hooks: [data-marquee] auto strips, [data-tilt] 3D tilt + glare, [data-magnetic] buttons, [data-count] count-up numbers,
   [data-scrub] scroll progress in --p (0..1), [data-motion-toggle] global pause. Nothing here hides content without JS. */
(() => {
  'use strict';
  const RW = window.RW; if (!RW) return;
  const { d, H, W, $, $$, FINE, store } = RW;

  /* ---------- global still mode: pauses loops and auto-advance (persisted) */
  const KEY = 'rw_still';
  RW.still = () => H.classList.contains('is-still') || RW.reduce;
  function setStill(on, save = true) {
    H.classList.toggle('is-still', on); if (save) store.set(KEY, on);
    $$('[data-motion-toggle]').forEach((b) => { b.setAttribute('aria-pressed', on ? 'true' : 'false'); const t = $('[data-motion-label]', b); if (t) t.textContent = on ? 'Play motion' : 'Pause motion'; });
    d.dispatchEvent(new CustomEvent('rw:still', { detail: on }));
  }
  setStill(!!store.get(KEY, false), false);
  d.addEventListener('click', (e) => { const b = e.target.closest && e.target.closest('[data-motion-toggle]'); if (b) setStill(!H.classList.contains('is-still')); });

  /* ---------- on-screen tracking: .is-off on anything watched while it is off-screen */
  const vis = new WeakMap();
  const vio = 'IntersectionObserver' in W ? new IntersectionObserver((ents) => ents.forEach((e) => { vis.set(e.target, e.isIntersecting); e.target.classList.toggle('is-off', !e.isIntersecting); }), { rootMargin: '120px 0px' }) : null;
  RW.watch = (el) => { if (vio) vio.observe(el); else vis.set(el, true); };
  RW.visible = (el) => vis.get(el) !== false;
  // every page section is watched too: a section that is off-screen pauses its looping animations (99-late.css), which
  // otherwise keep the compositor and main thread busy with work nobody can see
  $$('main > *, .ftr').forEach((el) => RW.watch(el));

  /* ---------- RW.loop(el, ms, fn): auto-advance that pauses on hover, keyboard focus inside, off-screen,
     hidden tab, still mode, reduced motion and el.dataset.paused === 'true'. Returns { stop, start, paused } */
  RW.loop = (el, ms, fn) => {
    let hover = false, t = 0;
    RW.watch(el);
    if (FINE) { el.addEventListener('pointerenter', () => { hover = true; }); el.addEventListener('pointerleave', () => { hover = false; }); }
    const paused = () => hover || RW.still() || d.hidden || !RW.visible(el) || !!el.querySelector(':focus-visible') || el.dataset.paused === 'true';
    const tick = () => { if (!paused()) fn(); };
    const start = () => { clearInterval(t); t = setInterval(tick, ms); };
    start();
    return { stop: () => clearInterval(t), start, paused };
  };

  /* ---------- marquee strips */
  const inertCopy = (node) => { node.setAttribute('aria-hidden', 'true'); $$('a,button,input,select,textarea,[tabindex]', node).forEach((f) => f.setAttribute('tabindex', '-1')); return node; };
  $$('[data-marquee]').forEach((mq) => {
    const track = $('.mq__track', mq), set = track && $('.mq__set', track); if (!set || mq.dataset.ready) return;
    mq.dataset.ready = '1';
    const speed = parseFloat(mq.dataset.speed || '40'); // px per second
    const items = Array.from(set.children);
    let guard = 0;
    while (set.scrollWidth < mq.clientWidth + 60 && guard++ < 6) items.forEach((it) => set.appendChild(inertCopy(it.cloneNode(true))));
    track.appendChild(inertCopy(set.cloneNode(true)));
    const setDur = () => track.style.setProperty('--mq-dur', `${Math.max(14, set.scrollWidth / speed).toFixed(1)}s`);
    setDur(); W.addEventListener('resize', setDur);
    RW.watch(mq);
  });

  /* ---------- tilt + glare and magnetic pull (fine pointers only) */
  if (FINE && !RW.reduce) {
    $$('[data-tilt]').forEach((el) => {
      const max = parseFloat(el.dataset.tilt || '8') || 8;
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        el.classList.add('is-tilting');
        el.style.setProperty('--ry', `${((x - 0.5) * max * 2).toFixed(2)}deg`); el.style.setProperty('--rx', `${((0.5 - y) * max * 1.6).toFixed(2)}deg`);
        el.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`); el.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
      });
      el.addEventListener('pointerleave', () => { el.classList.remove('is-tilting'); el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
    });
    $$('[data-magnetic]').forEach((el) => {
      const s = parseFloat(el.dataset.magnetic || '0.22') || 0.22;
      el.addEventListener('pointermove', (e) => { const r = el.getBoundingClientRect(); el.style.translate = `${((e.clientX - r.left - r.width / 2) * s).toFixed(1)}px ${((e.clientY - r.top - r.height / 2) * s).toFixed(1)}px`; });
      el.addEventListener('pointerleave', () => { el.style.translate = ''; });
    });
  }

  /* ---------- count-up numbers: <span data-count="20" data-suffix="%">20%</span> (final text stays in the HTML) */
  const runCount = (el) => {
    const raw = el.dataset.count, end = parseFloat(raw), dec = (raw.split('.')[1] || '').length, txt = el.textContent;
    if (RW.reduce || !isFinite(end)) return;
    const pre = el.dataset.prefix || '', suf = el.dataset.suffix || '', t0 = performance.now(), dur = +(el.dataset.dur || 1500);
    const step = (now) => { const k = Math.min(1, (now - t0) / dur), v = end * (1 - Math.pow(1 - k, 3)); el.textContent = pre + v.toFixed(dec) + suf; if (k < 1) requestAnimationFrame(step); else el.textContent = txt; };
    requestAnimationFrame(step);
  };
  const counts = $$('[data-count]');
  if (counts.length && 'IntersectionObserver' in W) {
    const cio = new IntersectionObserver((ents) => ents.forEach((e) => { if (!e.isIntersecting) return; cio.unobserve(e.target); runCount(e.target); }), { threshold: 0.45 });
    counts.forEach((el) => cio.observe(el));
  }

  /* ---------- scroll progress: [data-scrub] gets --p from 0 (top enters the bottom of the viewport) to 1 (bottom leaves the top);
     [data-scrub="exit"] goes 0 -> 1 while the element scrolls out of the top (hero exits) */
  const scrubs = $$('[data-scrub]');
  if (scrubs.length) {
    let tk = false;
    const f = () => {
      tk = false; const vh = W.innerHeight;
      // all reads, then all writes (one layout pass per frame instead of one per element); unchanged values are not rewritten
      const rs = scrubs.map((el) => el.getBoundingClientRect());
      scrubs.forEach((el, i) => {
        const r = rs[i]; if (r.bottom < -80 || r.top > vh + 80) return;
        const p = el.dataset.scrub === 'exit' ? -r.top / Math.max(1, r.height) : (vh - r.top) / (vh + r.height);
        const v = Math.min(1, Math.max(0, p)).toFixed(3);
        if (el._p !== v) { el._p = v; el.style.setProperty('--p', v); }
      });
    };
    const on = () => { if (!tk) { tk = true; requestAnimationFrame(f); } };
    W.addEventListener('scroll', on, { passive: true }); W.addEventListener('resize', on); f();
  }
})();

/* CHROME: age gate, ticker, mega menus, mobile nav, preview bag, search, keys, header tuck, sticky bar. Runs after site.js; shared helpers come from window.RW. */
(() => {
  'use strict';
  const RW = window.RW; if (!RW) return;
  const { d, H, W, $, $$, FINE, WEEK, PHONE, BASE, store, escH, svg, I, inView, FOCUSABLE, trap, NOW, TODAY, toast } = RW;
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

  /* ---------- mega menus (desktop): hover intent, click toggles, Escape, image swaps, dimmed page */
  const nav = $('.nav'), navIts = $$('.nav__it');
  // panel and menu pictures are lazy; start loading them as soon as the visitor shows intent
  const warm = (root) => { if (root) $$('img[loading="lazy"]', root).forEach((im) => { im.loading = 'eager'; }); };
  const isOpen = (li) => li.classList.contains('is-open');
  const mgShow = (m, i) => $$('[data-mg-ph]', m).forEach((p) => p.classList.toggle('is-on', p.dataset.mgPh === String(i)));
  let enterT = 0, leaveT = 0;
  function megaClose(except) {
    navIts.forEach((li) => { if (li === except) return; li.classList.remove('is-open'); const b = $('.nav__tg', li); if (b) b.setAttribute('aria-expanded', 'false'); });
    if (!except) { H.classList.remove('mega-open'); if (nav) nav.classList.remove('is-hot'); }
  }
  function megaOpen(li) {
    if (isOpen(li)) return;
    const hot = navIts.some(isOpen); // switching between open panels: quick crossfade instead of a second unfurl
    megaClose(li);
    if (nav) nav.classList.toggle('is-hot', hot);
    warm(li);
    const m = $('.mega', li); if (m) mgShow(m, 0);
    li.classList.add('is-open'); const tg = $('.nav__tg', li); if (tg) tg.setAttribute('aria-expanded', 'true');
    H.classList.add('mega-open');
  }
  navIts.forEach((li) => {
    const tg = $('.nav__tg', li); if (!tg) return;
    tg.addEventListener('click', (e) => { e.stopPropagation(); clearTimeout(enterT); if (isOpen(li)) megaClose(); else megaOpen(li); });
    li.addEventListener('focusin', () => warm(li));
    li.addEventListener('focusout', (e) => { if (!li.contains(e.relatedTarget) && isOpen(li)) megaClose(); });
    if (FINE) {
      li.addEventListener('pointerenter', () => { clearTimeout(leaveT); clearTimeout(enterT); warm(li); enterT = setTimeout(() => megaOpen(li), navIts.some(isOpen) ? 40 : 110); });
      li.addEventListener('pointerleave', () => { clearTimeout(enterT); if (!li.contains(d.activeElement)) { clearTimeout(leaveT); leaveT = setTimeout(() => { if (isOpen(li)) megaClose(); }, 160); } });
    }
  });
  // hover or focus on a panel link swaps the picture in its image column
  $$('.mega').forEach((m) => {
    if (!$('[data-mg-ph]', m)) return;
    const pick = (e) => { const a = e.target.closest && e.target.closest('[data-mg-pick]'); if (!a) return; const on = $('.mg__ph.is-on', m); if (on && on.dataset.mgPh === a.dataset.mgPick) return; mgShow(m, a.dataset.mgPick); };
    m.addEventListener('pointerover', pick); m.addEventListener('focusin', pick);
  });
  $$('[data-mg-day]').forEach((el) => el.classList.toggle('is-today', +el.dataset.mgDay === TODAY));

  /* ---------- mobile navigation: full-screen sheet */
  const burger = $('.hdr__burger'), mnav = $('#mnav');
  let navReturn = null;
  if (burger) burger.addEventListener('pointerdown', () => warm(mnav), { passive: true });
  function navOpen() {
    if (!mnav) return; navReturn = d.activeElement; warm(mnav); mnav.hidden = false;
    const inr = $('.mnav__in', mnav); if (inr) inr.scrollTop = 0;
    requestAnimationFrame(() => requestAnimationFrame(() => mnav.classList.add('is-open')));
    if (burger) burger.setAttribute('aria-expanded', 'true'); H.classList.add('lock');
    setTimeout(() => { const x = $('.mnav__x', mnav); if (x) x.focus(); }, 60);
  }
  function navClose(refocus = true) {
    if (!mnav || mnav.hidden) return;
    mnav.classList.remove('is-open'); if (burger) burger.setAttribute('aria-expanded', 'false'); H.classList.remove('lock');
    setTimeout(() => { if (!mnav.classList.contains('is-open')) mnav.hidden = true; }, RW.reduce ? 0 : 450);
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
    setTimeout(() => { if (!bagEl.classList.contains('is-open')) bagEl.hidden = true; }, RW.reduce ? 0 : 450);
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
  const BRANDS_S = $$('.mega[aria-label="Brands"] a').map((a) => ({ t: a.dataset.name || ($('.mg__t', a) || a).textContent.trim(), u: a.href, d: /\/brands\//.test(a.href) ? 'Brand page' : 'Shop this brand on the live menu', k: 'brand', g: 'Brands' }));
  // quick links: the task links of the Deals, Delivery, Visit, Learn and About panels (How delivery works, Check your ZIP...)
  const QUICK_S = $$('.mega:not(.mega--shop):not(.mega--brands) .mg__lk').filter((a) => !a.closest('.mg__grp--two')).map((a) => ({ t: ($('.mg__t', a) || a).textContent.trim(), u: a.href, d: (($('.mg__d', a) || {}).textContent || '').trim(), k: (a.closest('.mega') || a).getAttribute('aria-label') || '', g: 'Quick links' }))
    .filter((it, i, arr) => arr.findIndex((x) => x.u === it.u && x.t === it.t) === i);
  const abs = (u) => { try { return new URL(u, W.location.href).href; } catch (e) { return u; } };
  // a placeholder that fits the phone search row
  const PH_LONG = q ? q.placeholder : '', PH_SHORT = 'Search flower, brands, deals…';
  const phMq = W.matchMedia ? W.matchMedia('(max-width: 480px)') : null;
  const setPh = () => { if (q && PH_LONG) q.placeholder = phMq && phMq.matches ? PH_SHORT : PH_LONG; };
  setPh(); if (phMq && phMq.addEventListener) phMq.addEventListener('change', setPh);
  async function loadIdx() {
    if (IDX) return IDX;
    // page family = first path segment ("delivery" for /delivery/bangor); a hub is the family's own page (/delivery)
    try { const r = await fetch(BASE + 'assets/search.json'); const j = await r.json(); IDX = j.map((p) => { const sg = String(p.u).split(/[?#]/)[0].split('/').filter(Boolean); return { t: p.t, u: toHref(p.u), d: p.d, k: p.k, g: 'Pages', fam: sg[0] || '', hub: sg.length <= 1 }; }); }
    catch (e) { IDX = []; }
    return IDX;
  }
  // pages: hubs first, then the rest by score, at most 3 from one family, so one family never fills the list
  function pickPages(idx, terms, n) {
    const seen = {}, out = [];
    const ranked = idx.map((it) => { const s = score(it, terms); return [s ? s + (it.hub ? 3 : 0) : 0, it]; }).filter((x) => x[0] > 0).sort((a, b) => b[0] - a[0]);
    for (const [, it] of ranked) { const f = it.fam; seen[f] = (seen[f] || 0) + 1; if (seen[f] > 3) continue; out.push(it); if (out.length >= n) break; }
    return out;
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
    const pages = pickPages(idx, terms, 5);
    const pageU = new Set(pages.map((it) => abs(it.u)));
    const quick = pick(QUICK_S, 6).filter((it) => !pageU.has(abs(it.u))).slice(0, 3);
    let room = 8; // keep the list short enough that the live menu row stays in view on a phone
    const groups = [['Shop', pick(CATS_S, 4), I.bag], ['Quick links', quick, I.arrow || I.page], ['Brands', pick(BRANDS_S, 4), I.star], ['Pages', pages, I.page]]
      .map(([g, arr, ic]) => { const a = arr.slice(0, Math.max(0, room)); room -= a.length; return [g, a, ic]; }).filter((g) => g[1].length);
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

  /* ---------- footer stage: warm its photo early, play the tagline entrance once most of the tagline is on screen (or
     the visitor has already scrolled past it), so the write-on happens in view. RW.watch marks the stage .is-off while it
     is off-screen, which pauses the sparkle twinkle. */
  const ftrEl = $('.ftr'), stage = $('.ftr__stage'), ftag = $('.ftr__tag');
  if (ftrEl && stage) {
    if (RW.watch) RW.watch(stage);
    if (!('IntersectionObserver' in W)) { warm(stage); stage.classList.add('is-in'); }
    else {
      const wo = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { warm(stage); wo.disconnect(); } }, { rootMargin: '0px 0px 900px 0px' });
      const seen = (e) => e.intersectionRatio >= 0.6 || (e.isIntersecting && e.intersectionRect.height >= W.innerHeight * 0.5) || e.boundingClientRect.bottom < 0;
      const so = new IntersectionObserver((es) => { if (es.some(seen)) { warm(stage); stage.classList.add('is-in'); so.disconnect(); } }, { threshold: [0, 0.3, 0.6, 1] });
      wo.observe(ftrEl); so.observe(ftag || ftrEl);
    }
  }

  /* ---------- header tuck + sticky bar (moved from the shared scroll loop) */
  const sbar = $('[data-sbar]'), heroEl = $('[data-hero]'), ftr = $('.ftr');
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
  }
  const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
  W.addEventListener('scroll', onScroll, { passive: true });
  W.addEventListener('resize', onScroll);
  d.addEventListener('focusin', (e) => { if (e.target.closest && e.target.closest('.top')) setTuck(false); });
  requestAnimationFrame(frame);
})();

/* HERO: the home hero carousel (clip wipes synced to the progress bar, swipe, keys, pause) and pointer depth for
   every hero. Runs after site.js and 05-fx.js; shared helpers come from window.RW. */
(() => {
  'use strict';
  const RW = window.RW; if (!RW) return;
  const { d, W, $, $$, FINE } = RW;

  /* ---------- home carousel: the slide messages live in [data-carousel]; the full-bleed photos ([data-hbg]) follow them.
     Auto-advance is driven by the progress bar's animation (heroprog), so it pauses with it: hover, keyboard or mouse
     focus inside, off-screen (.is-off from RW.watch), the global still mode (--play) and the pause button. */
  const car = $('[data-carousel]');
  if (car) {
    const hero = car.closest('.hero');
    const slides = $$('[data-slide]', car), dots = $$('[data-go]', car), playB = $('[data-play]', car);
    const bgWrap = hero && $('.hero__bgs', hero), bgs = bgWrap ? $$('[data-hbg]', bgWrap) : [];
    const n = slides.length, DUR = 7000;
    /* phones: the photo runs from the top of the hero down to the buttons, and an open window between the headline and the
       buttons shows each photo's focal point. Measure the window, then shift every photo (--tym) so its focal row (--fy) sits
       in the middle of it at the phone zoom (--zm). A portrait box covers a landscape photo by height, so the photo is as
       tall as the box and its focal row starts at fy * H; the shift is clamped so the photo never leaves a gap above the
       window. Desktop placement is pure CSS (20-hero.css). */
    const PHONE = W.matchMedia('(max-width: 900px)');
    const sc = $('.hero__script', hero), sub = $('.hero__sub', hero), acts = $('.hero__acts', hero);
    const offY = (el) => { let y = 0; while (el && el !== hero) { y += el.offsetTop; el = el.offsetParent; } return y; };
    function place() {
      if (!hero || !bgWrap || !sc || !sub || !acts) return;
      const imgs = $$('img', bgWrap);
      if (!PHONE.matches) { ['--wt', '--wb', '--ph'].forEach((p) => hero.style.removeProperty(p)); imgs.forEach((im) => im.style.removeProperty('--tym')); return; }
      const wt = offY(sc) + sc.offsetHeight, wb = offY(sub), ph = offY(acts) + acts.offsetHeight + 30;
      hero.style.setProperty('--wt', wt + 'px'); hero.style.setProperty('--wb', wb + 'px'); hero.style.setProperty('--ph', ph + 'px');
      const H = bgWrap.offsetHeight, yb = (wt + wb) / 2 - bgWrap.offsetTop, oy = 0.45;
      imgs.forEach((im) => {
        const cs = getComputedStyle(im), fy = (parseFloat(cs.getPropertyValue('--fy')) || 50) / 100, z = parseFloat(cs.getPropertyValue('--zm')) || 1.1;
        const ty = yb - oy * H - (fy - oy) * H * z;
        const max = oy * H * (z - 1), min = (1 - oy) * H * (1 - z) - 0.22 * H;
        im.style.setProperty('--tym', Math.max(min, Math.min(max, ty)).toFixed(1) + 'px');
      });
    }
    let placeRaf = 0;
    const placeSoon = () => { if (!placeRaf) placeRaf = requestAnimationFrame(() => { placeRaf = 0; place(); }); };
    place();
    if ('ResizeObserver' in W) new ResizeObserver(placeSoon).observe($('.hero__in', hero) || hero);
    W.addEventListener('resize', placeSoon);
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(placeSoon);
    // slides 2 and 3 arrive without a source (hero.mjs): load them all after the page has loaded, and any one just before it shows
    const hyd = (el) => { const im = el && el.querySelector('img[data-src]'); if (!im) return; if (im.dataset.srcset) im.srcset = im.dataset.srcset; im.src = im.dataset.src; im.removeAttribute('data-srcset'); im.removeAttribute('data-src'); };
    const hydAll = () => setTimeout(() => bgs.forEach(hyd), 300);
    if (d.readyState === 'complete') hydAll(); else window.addEventListener('load', hydAll, { once: true });
    let cur = 0, paused = RW.reduce, rmTimer = 0, clearT = 0, swiped = false, sx = null, sy = 0;
    car.style.setProperty('--dur', DUR + 'ms');
    if (RW.watch) RW.watch(car);
    const sync = () => slides.forEach((s, k) => { const on = k === cur; s.setAttribute('aria-hidden', on ? 'false' : 'true'); $$('a,button', s).forEach((a) => { a.tabIndex = on ? 0 : -1; }); });
    function show(i, dir) {
      i = (i + n) % n; if (i === cur) return;
      hyd(bgs[i]); hyd(bgs[(i + 1) % n]);
      const back = dir ? dir < 0 : i < cur, prev = cur;
      [slides, bgs].forEach((list) => list.forEach((s, k) => { s.classList.remove('is-prev'); if (k === prev) { s.classList.remove('is-on'); s.classList.add('is-prev'); } }));
      if (bgWrap) { bgWrap.classList.toggle('is-back', back); void bgWrap.offsetWidth; }
      slides[i].classList.add('is-on'); if (bgs[i]) bgs[i].classList.add('is-on');
      cur = i; sync();
      dots.forEach((b, k) => { if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
      clearTimeout(clearT);
      clearT = setTimeout(() => [slides, bgs].forEach((list) => { if (list[prev] && !list[prev].classList.contains('is-on')) list[prev].classList.remove('is-prev'); }), RW.reduce ? 0 : 1300);
    }
    function setPaused(p) {
      paused = p; car.classList.toggle('is-paused', p);
      // a toggle keeps one name; aria-pressed=true means the slideshow is paused
      if (playB) playB.setAttribute('aria-pressed', p ? 'true' : 'false');
      clearInterval(rmTimer);
      // reduced motion: no progress animation runs, so a plain timer advances only after the visitor presses play
      if (!p && RW.reduce) rmTimer = setInterval(() => { if (d.documentElement.classList.contains('is-still') || car.matches(':hover') || car.contains(d.activeElement) || car.classList.contains('is-off')) return; show(cur + 1, 1); }, DUR);
    }
    car.addEventListener('animationend', (e) => { if (e.animationName === 'heroprog' && !paused && !RW.reduce) show(cur + 1, 1); });
    if (playB) playB.addEventListener('click', () => setPaused(!paused));
    dots.forEach((b, k) => b.addEventListener('click', () => show(k)));
    const pv = $('[data-prev]', car), nx = $('[data-next]', car);
    if (pv) pv.addEventListener('click', () => show(cur - 1, -1));
    if (nx) nx.addEventListener('click', () => show(cur + 1, 1));
    car.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); show(cur + 1, 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); show(cur - 1, -1); }
    });
    // touch swipe anywhere on the hero photo (mouse drags stay free for selecting text)
    const zone = hero || car;
    zone.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') return; sx = e.clientX; sy = e.clientY; swiped = false; });
    zone.addEventListener('pointerup', (e) => {
      if (sx == null) return; const dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) { swiped = true; show(cur + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); }
    });
    zone.addEventListener('pointercancel', () => { sx = null; });
    zone.addEventListener('click', (e) => { if (swiped) { e.preventDefault(); e.stopPropagation(); swiped = false; } }, true);
    sync(); setPaused(paused);
  }

  /* ---------- pointer depth: [data-depth] heroes get --mx/--my (-0.5..0.5); layers move at different rates in CSS */
  if (FINE && !RW.reduce) {
    $$('[data-depth]').forEach((el) => {
      let raf = 0, mx = 0, my = 0;
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width - 0.5; my = (e.clientY - r.top) / r.height - 0.5;
        if (!raf) raf = requestAnimationFrame(() => { raf = 0; el.style.setProperty('--mx', mx.toFixed(3)); el.style.setProperty('--my', my.toFixed(3)); });
      });
      el.addEventListener('pointerleave', () => { el.style.setProperty('--mx', '0'); el.style.setProperty('--my', '0'); });
    });
  }
})();

/* SHOP: category accordion, product/deal rails, live Dutchie menu and storefront preview. Runs after site.js and 05-fx.js;
   shared helpers come from window.RW. Nothing here places an order (Add to cart is handled by the preview bag in 10-chrome.js). */
(() => {
  'use strict';
  const RW = window.RW; if (!RW) return;
  const { d, H, W, $, $$, FINE } = RW;

  /* ---------- category accordion: hover/focus widens a panel; gentle auto-cycle on desktop (RW.loop pauses it).
     Desktop panels are absolutely placed and move only with translate + clip-path (no layout animation). */
  const DESK = W.matchMedia('(min-width: 900px)'), K = 5.2;
  $$('[data-acc]').forEach((acc) => {
    const items = $$(':scope > li', acc); if (!items.length) return;
    let cur = Math.max(0, items.findIndex((li) => li.classList.contains('is-on'))), hT = 0;
    const layout = () => {
      const fx = DESK.matches; acc.classList.toggle('is-fx', fx);
      if (!fx) { items.forEach((li) => { li.style.translate = ''; li.style.clipPath = ''; }); acc.style.removeProperty('--pe'); return; }
      const cs = getComputedStyle(acc), padL = parseFloat(cs.paddingLeft) || 0, padR = parseFloat(cs.paddingRight) || 0, g = parseFloat(cs.columnGap) || 8;
      const n = items.length, w = acc.clientWidth - padL - padR, c = (w - (n - 1) * g) / (n - 1 + K), e = K * c, h = (e - c) / 2;
      acc.style.setProperty('--pe', `${e.toFixed(1)}px`);
      items.forEach((li, i) => { const x = padL + i * (c + g) + (i > cur ? e - c : 0), on = i === cur; li.style.translate = `${(on ? x : x - h).toFixed(1)}px 0`; li.style.clipPath = on ? 'inset(0 0 0 0 round 14px)' : `inset(0 ${h.toFixed(1)}px 0 ${h.toFixed(1)}px round 14px)`; });
    };
    const set = (i) => { cur = (i + items.length) % items.length; items.forEach((li, k) => li.classList.toggle('is-on', k === cur)); layout(); };
    items.forEach((li, i) => {
      li.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'mouse' || !DESK.matches) return; clearTimeout(hT); hT = setTimeout(() => set(i), 90); });
      li.addEventListener('pointerleave', () => clearTimeout(hT));
      li.addEventListener('focusin', () => set(i));
    });
    let rz = 0; W.addEventListener('resize', () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(layout); });
    layout();
    if (RW.loop) RW.loop(acc, 4200, () => { if (DESK.matches) set(cur + 1); });
  });

  /* ---------- rails (category accordion on narrow screens, storefront specials rows): arrows, progress bar, mouse drag
     (scroll-snap does the rest; touch swipes natively). The product grids (best sellers, storefront products) never scroll. */
  $$('[data-rail]').forEach((tr) => {
    const id = tr.id;
    const btns = id ? $$(`[data-rail-btn][aria-controls="${id}"]`) : [];
    const ctl = btns.length ? btns[0].closest('.rctl') : null;
    const prog = id ? $(`[data-rail-prog="${id}"]`) : null, bar = prog && $('i', prog);
    const step = () => { const it = tr.firstElementChild; const gap = parseFloat(getComputedStyle(tr).columnGap) || 16; return it ? it.getBoundingClientRect().width + gap : tr.clientWidth * 0.8; };
    const upd = () => {
      const max = tr.scrollWidth - tr.clientWidth, over = max > 4;
      if (ctl) ctl.hidden = !over;
      if (prog) prog.classList.toggle('is-on', over);
      btns.forEach((b) => { const back = +b.dataset.railBtn < 0; const off = !over || (back ? tr.scrollLeft <= 2 : tr.scrollLeft >= max - 2); b.setAttribute('aria-disabled', off ? 'true' : 'false'); });
      if (bar && over) { const bw = prog.clientWidth, w = Math.max(bw * 0.14, bw * (tr.clientWidth / tr.scrollWidth)); bar.style.width = `${w.toFixed(1)}px`; bar.style.transform = `translateX(${((bw - w) * Math.min(1, Math.max(0, tr.scrollLeft / max))).toFixed(1)}px)`; }
    };
    btns.forEach((b) => b.addEventListener('click', () => { if (b.getAttribute('aria-disabled') === 'true') return; tr.scrollBy({ left: +b.dataset.railBtn * step(), behavior: RW.reduce ? 'auto' : 'smooth' }); }));
    let raf = 0;
    tr.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; upd(); }); }, { passive: true });
    W.addEventListener('resize', upd); upd();
    // today's deal card starts in view when the ribbon overflows
    const today = $('.scard.is-today', tr);
    if (today && tr.scrollWidth > tr.clientWidth + 4) { const it = today.parentElement; const pad = parseFloat(getComputedStyle(tr).paddingLeft) || 0; if (it.offsetLeft + it.offsetWidth > tr.clientWidth) { tr.scrollLeft = it.offsetLeft - pad; upd(); } }
    if (!FINE) return;
    let down = false, sx = 0, sl = 0, moved = 0;
    const canDrag = () => tr.scrollWidth - tr.clientWidth > 4;
    tr.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' || e.button !== 0 || !canDrag() || e.target.closest('button,input,select,textarea,summary')) return; down = true; moved = 0; sx = e.clientX; sl = tr.scrollLeft; });
    W.addEventListener('pointermove', (e) => { if (!down) return; const dx = e.clientX - sx; if (!moved && Math.abs(dx) < 6) return; moved = Math.max(moved, Math.abs(dx)); tr.classList.add('is-drag'); tr.scrollLeft = sl - dx; });
    W.addEventListener('pointerup', () => { if (!down) return; down = false; if (tr.classList.contains('is-drag')) { const x = tr.scrollLeft; tr.classList.remove('is-drag'); tr.scrollLeft = x; } setTimeout(() => { moved = 0; }, 0); });
    tr.addEventListener('click', (e) => { if (moved > 5) { e.preventDefault(); e.stopPropagation(); } }, true);
    tr.addEventListener('dragstart', (e) => { if (canDrag()) e.preventDefault(); });
  });

  /* ---------- live Dutchie menu: fallback note if the embed never appears; mark the current category tab */
  const dbox = $('[data-dutchie]');
  if (dbox) setTimeout(() => { if (!$('iframe', dbox)) { const fb = $('[data-dutchie-fallback]', dbox); if (fb) fb.hidden = false; } }, 9000);
  const mc = $('.mchips');
  if (mc) {
    const cat = new URLSearchParams(W.location.search).get('dtche[category]');
    $$('a', mc).forEach((a) => { const on = cat ? a.dataset.dt === cat : a.classList.contains('is-all'); a.classList.toggle('is-cur', on); if (on) { a.setAttribute('aria-current', 'true'); if (cat && mc.scrollWidth > mc.clientWidth) mc.scrollLeft = a.offsetLeft - 20; } });
  }

  /* ---------- storefront preview: outline the Ecom Pro slots */
  $$('[data-slots]').forEach((b) => b.addEventListener('click', () => {
    const on = !H.classList.contains('show-slots'); H.classList.toggle('show-slots', on);
    $$('[data-slots]').forEach((x) => { x.setAttribute('aria-pressed', on ? 'true' : 'false'); x.textContent = on ? 'Hide Ecom Pro slots' : 'Show Ecom Pro slots'; });
  }));
  /* ---------- specials hero strip (Monday to Friday stills): today's day gets the gold bar */
  $$('.lhero__pan').forEach((p, i) => p.classList.toggle('is-today', i === RW.TODAY));
  /* ---------- storefront preview notice on phones: one line; the toggle opens the full notice and the slots button */
  $$('[data-sfbar]').forEach((b) => b.addEventListener('click', () => {
    const bar = b.closest('.sfbar'); if (!bar) return;
    const on = !bar.classList.contains('is-open'); bar.classList.toggle('is-open', on); b.setAttribute('aria-expanded', on ? 'true' : 'false');
  }));
})();

/* DEALS: the deal stage (3D week ring + day tabs), perk pennants (wind on scroll), week fan, stacking how-cards.
   Runs after site.js and 05-fx.js; shared helpers come from window.RW. Nothing here hides content. */
(() => {
  'use strict';
  const RW = window.RW; if (!RW) return;
  const { d, W, $, $$, TODAY } = RW;
  const onScroll = (fn) => { let tk = false; const go = () => { tk = false; fn(); }; const on = () => { if (!tk) { tk = true; requestAnimationFrame(go); } }; W.addEventListener('scroll', on, { passive: true }); W.addEventListener('resize', on); go(); };

  /* ---------- deal stage: tabs drive the ring and the single tabpanel; auto-advance until the visitor picks a day */
  $$('[data-dialbox]').forEach((box) => {
    const tabs = $$('[data-dial]', box), panels = $$('[data-dial-panel]', box), cards = $$('[data-dial-card]', box);
    const ring = $('[data-dial-ring]', box), badge = $('[data-dial-today]', box), panel = $('[role=tabpanel]', box), stage = $('.dl3__stage', box);
    const n = tabs.length; if (!n) return;
    let turn = 0, at = 0, loop = null;
    function sel(i, { focus = false, user = false, instant = false } = {}) {
      i = ((i % n) + n) % n;
      tabs.forEach((t, k) => { const on = k === i; t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1; t.classList.toggle('is-today', k === TODAY); });
      panels.forEach((p, k) => { p.hidden = k !== i; });
      if (panel) panel.setAttribute('aria-labelledby', tabs[i].id);
      let delta = i - at; if (delta > n / 2) delta -= n; if (delta < -n / 2) delta += n; turn += delta; at = i;
      if (ring) {
        if (instant) ring.style.transition = 'none';
        ring.style.setProperty('--rot', `${((-turn * 360) / n).toFixed(3)}deg`);
        if (instant) { ring.getBoundingClientRect(); ring.style.transition = ''; }
      }
      cards.forEach((c, k) => { let dd = Math.abs(k - i); dd = Math.min(dd, n - dd); c.style.setProperty('--dd', dd); c.classList.toggle('is-front', k === i); });
      if (badge) badge.hidden = i !== TODAY;
      if (focus) tabs[i].focus();
      if (user && loop) { loop.stop(); loop = null; box.classList.add('is-picked'); }
    }
    tabs.forEach((t, k) => {
      t.addEventListener('click', () => sel(k, { user: true }));
      t.addEventListener('keydown', (e) => {
        const m = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (m) { e.preventDefault(); sel(k + m, { focus: true, user: true }); } else if (e.key === 'Home') { e.preventDefault(); sel(0, { focus: true, user: true }); } else if (e.key === 'End') { e.preventDefault(); sel(n - 1, { focus: true, user: true }); }
      });
    });
    $$('[data-dial-step]', box).forEach((b) => b.addEventListener('click', () => sel(at + (+b.dataset.dialStep || 1), { user: true })));
    // pointer: click a side card to bring it forward; drag or swipe the stage and the ring follows, then snaps to a day
    let drag = null, swiped = false;
    const STEP = 360 / n, PER_PX = 0.2;
    const rest = () => ring && ring.style.setProperty('--rot', `${((-turn * 360) / n).toFixed(3)}deg`);
    cards.forEach((c, k) => c.addEventListener('click', () => { if (swiped) { swiped = false; return; } if (k !== at) sel(k, { user: true }); }));
    if (stage && ring) {
      stage.addEventListener('pointerdown', (e) => { if (e.button > 0) return; drag = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, moved: false }; swiped = false; });
      stage.addEventListener('pointermove', (e) => {
        if (!drag || e.pointerId !== drag.id) return;
        drag.dx = e.clientX - drag.x;
        if (!drag.moved && Math.abs(drag.dx) > 8 && Math.abs(drag.dx) > Math.abs(e.clientY - drag.y)) { drag.moved = true; ring.style.transition = 'none'; box.classList.add('is-dragging'); if (loop) { loop.stop(); loop = null; box.classList.add('is-picked'); } try { stage.setPointerCapture(e.pointerId); } catch (err) { /* capture is optional */ } }
        if (drag.moved && !RW.reduce) ring.style.setProperty('--rot', `${((-turn * 360) / n + drag.dx * PER_PX).toFixed(2)}deg`);
      });
      const end = (e, cancel) => {
        if (!drag || e.pointerId !== drag.id) return;
        const { dx, moved } = drag; drag = null; ring.style.transition = ''; box.classList.remove('is-dragging');
        if (cancel || !moved) { rest(); return; }
        swiped = true;
        let steps = Math.round((-dx * PER_PX) / STEP);
        if (!steps && Math.abs(dx) > 44) steps = dx < 0 ? 1 : -1;
        steps = Math.max(-3, Math.min(3, steps)); // never more than half the week, so the shortest path matches the drag
        if (steps) sel(at + steps, { user: true }); else rest();
      };
      stage.addEventListener('pointerup', (e) => end(e, false));
      stage.addEventListener('pointercancel', (e) => end(e, true));
      // a sideways drag owns its touch: cancelling those touchmoves stops the browser treating a quick swipe as a fling that swallows the next tap
      stage.addEventListener('touchmove', (e) => { if (drag && drag.moved && e.cancelable) e.preventDefault(); }, { passive: false });
      stage.addEventListener('dragstart', (e) => e.preventDefault());
    }
    sel(Math.min(TODAY, n - 1), { instant: true });
    if (!RW.reduce) loop = RW.loop(box, 5200, () => sel(at + 1));
  });

  /* ---------- week cards: mark today; on the swipe rail, bring today's card into view (rail only, never the page),
     then give the rail previous / next buttons, a progress bar, mouse drag and arrow keys between the cards */
  $$('[data-wkday]').forEach((el) => el.classList.toggle('is-today', +el.dataset.wkday === TODAY));
  $$('[data-wk]').forEach((rail) => {
    const id = rail.id;
    const ctl = id ? $(`[data-wk-ctl="${id}"]`) : null;
    const btns = ctl ? $$('[data-wk-step]', ctl) : [];
    const prog = ctl ? $('.wk__prog', ctl) : null, bar = prog && $('i', prog);
    const slots = $$(':scope > li', rail);
    const over = () => getComputedStyle(rail).overflowX !== 'visible' && rail.scrollWidth - rail.clientWidth > 4; // the desktop fan is no scroller, so its tilted cards never count
    const step = () => { const s = slots[0]; const gap = parseFloat(getComputedStyle(rail).columnGap) || 14; return s ? s.offsetWidth + gap : rail.clientWidth * 0.8; };
    const centre = (s) => Math.max(0, s.offsetLeft - rail.offsetLeft - (rail.clientWidth - s.offsetWidth) / 2); // layout offsets: the reveal transform cannot skew it
    const upd = () => {
      const max = rail.scrollWidth - rail.clientWidth, on = over();
      if (ctl) ctl.hidden = !on;
      btns.forEach((b) => { const back = +b.dataset.wkStep < 0; const off = !on || (back ? rail.scrollLeft <= 2 : rail.scrollLeft >= max - 2); b.setAttribute('aria-disabled', off ? 'true' : 'false'); });
      if (bar && on) { const bw = prog.clientWidth, w = Math.max(bw * 0.14, (bw * rail.clientWidth) / rail.scrollWidth); bar.style.width = `${w.toFixed(1)}px`; bar.style.transform = `translateX(${((bw - w) * Math.min(1, Math.max(0, rail.scrollLeft / max))).toFixed(1)}px)`; }
    };
    const t = $('.is-today', rail);
    if (t && over()) rail.scrollLeft = centre(t.closest('li'));
    btns.forEach((b) => b.addEventListener('click', () => { if (b.getAttribute('aria-disabled') === 'true') return; rail.scrollBy({ left: +b.dataset.wkStep * step(), behavior: RW.reduce ? 'auto' : 'smooth' }); }));
    let raf = 0;
    rail.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; upd(); }); }, { passive: true });
    W.addEventListener('resize', upd); upd();
    // arrow keys move focus from card to card while the rail is scrollable; Tab order is unchanged
    rail.addEventListener('keydown', (e) => {
      const m = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (!m || !over()) return;
      const li = e.target.closest('li'); const k = slots.indexOf(li); if (k < 0) return;
      const nx = slots[k + m]; const a = nx && $('a', nx); if (!a) return;
      e.preventDefault(); a.focus({ preventScroll: true }); rail.scrollTo({ left: centre(nx), behavior: RW.reduce ? 'auto' : 'smooth' });
    });
    // mouse drag (touch swipes natively); a drag never opens a card
    if (!RW.FINE) return;
    let down = false, sx = 0, sl = 0, moved = 0;
    rail.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' || e.button !== 0 || !over()) return; down = true; moved = 0; sx = e.clientX; sl = rail.scrollLeft; });
    W.addEventListener('pointermove', (e) => { if (!down) return; const dx = e.clientX - sx; if (!moved && Math.abs(dx) < 6) return; moved = Math.max(moved, Math.abs(dx)); rail.classList.add('is-drag'); rail.scrollLeft = sl - dx; });
    W.addEventListener('pointerup', () => { if (!down) return; down = false; if (rail.classList.contains('is-drag')) { const x = rail.scrollLeft; rail.classList.remove('is-drag'); rail.scrollLeft = x; } setTimeout(() => { moved = 0; }, 0); });
    rail.addEventListener('click', (e) => { if (moved > 5) { e.preventDefault(); e.stopPropagation(); } }, true);
    rail.addEventListener('dragstart', (e) => { if (over()) e.preventDefault(); });
  });

  /* ---------- pennants: scrolling stirs a little wind (springy, pauses in still mode and reduced motion) */
  const pns = $$('.pn');
  if (pns.length && !RW.reduce) {
    pns.forEach((p) => RW.watch(p));
    let last = W.scrollY, calm = 0;
    onScroll(() => {
      const y = W.scrollY, v = y - last; last = y;
      if (RW.still()) return;
      const w = Math.max(-6, Math.min(6, v * 0.28)).toFixed(2);
      pns.forEach((p) => { if (RW.visible(p)) p.style.setProperty('--wind', w); });
      clearTimeout(calm); calm = setTimeout(() => pns.forEach((p) => p.style.setProperty('--wind', '0')), 160);
    });
  }

  /* ---------- how our deals work: each card dims and shrinks a touch as the next one stacks over it */
  $$('[data-hw]').forEach((list) => {
    const cards = $$('.hw__card', list); if (cards.length < 2 || RW.reduce) return;
    onScroll(() => {
      for (let i = 0; i < cards.length - 1; i++) {
        const a = cards[i].getBoundingClientRect(), b = cards[i + 1].getBoundingClientRect();
        const c = Math.max(0, Math.min(1, (a.bottom - b.top) / Math.max(1, a.height)));
        cards[i].style.setProperty('--cov', c.toFixed(3));
      }
    });
  });
})();

/* HOME: home page behaviours. Runs after site.js; shared helpers come from window.RW.
   [data-hdepth-stage] + [data-hdepth="n"]: pointer depth (each layer shifts n px at the stage edge; fine pointers, motion on).
   .news / .ctab get .is-seen when they enter the viewport (their photo settles from a slow scale-in). */
(() => {
  'use strict';
  const RW = window.RW; if (!RW) return;
  const { W, $$, FINE } = RW;

  /* ---------- multi-depth pointer parallax */
  if (FINE && !RW.reduce) {
    $$('[data-hdepth-stage]').forEach((stage) => {
      const layers = $$('[data-hdepth]', stage);
      if (!layers.length) return;
      let raf = 0, x = 0, y = 0;
      const apply = () => {
        raf = 0;
        const on = !RW.still();
        layers.forEach((l) => {
          const k = parseFloat(l.dataset.hdepth) || 0;
          l.style.setProperty('--dx', `${on ? (x * k).toFixed(1) : 0}px`);
          l.style.setProperty('--dy', `${on ? (y * k * 0.7).toFixed(1) : 0}px`);
        });
      };
      const queue = () => { if (!raf) raf = requestAnimationFrame(apply); };
      stage.addEventListener('pointermove', (e) => { const r = stage.getBoundingClientRect(); x = (e.clientX - r.left) / r.width - 0.5; y = (e.clientY - r.top) / r.height - 0.5; queue(); });
      stage.addEventListener('pointerleave', () => { x = 0; y = 0; queue(); });
    });
  }

  /* ---------- photo scenes settle in when first seen */
  const scenes = $$('.news, .ctab');
  if (scenes.length && 'IntersectionObserver' in W) {
    const io = new IntersectionObserver((ents) => ents.forEach((e) => { if (!e.isIntersecting) return; e.target.classList.add('is-seen'); io.unobserve(e.target); }), { threshold: 0.15 });
    scenes.forEach((s) => io.observe(s));
  } else scenes.forEach((s) => s.classList.add('is-seen'));
})();

/* DELIVERY: ZIP checker, live delivery status, radar map town highlights, steps road scrub. Runs after site.js; helpers from window.RW. */
(() => {
  'use strict';
  const RW = window.RW; if (!RW) return;
  const { d, W, $, $$, PHONE } = RW;

  /* ---------- pennant unfurl for photos: the observed box stays unclipped, its child unrolls (a fully clipped target never intersects) */
  const unf = $$('[data-unf]');
  if ('IntersectionObserver' in W) { const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting || e.boundingClientRect.bottom < 0) { e.target.classList.add('is-in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.06 }); unf.forEach((el) => io.observe(el)); } else unf.forEach((el) => el.classList.add('is-in'));

  /* ---------- radar maps: list items and pins share data-t; hover/focus lights the pin, its route and its tag */
  const maps = [];
  $$('[data-dmap]').forEach((box) => {
    const svg = $('.rmap', box); if (!svg) return;
    let cur = '', pinned = '';
    const els = (id) => $$(`[data-t="${id}"]`, box);
    const set = (id) => {
      if (id === cur) return;
      if (cur) els(cur).forEach((e) => e.classList.remove('is-on'));
      cur = id; if (id) els(id).forEach((e) => e.classList.add('is-on'));
      box.classList.toggle('has-on', !!id);
    };
    const pick = (e) => { const t = e.target.closest && e.target.closest('[data-t]'); return t && box.contains(t) ? t.dataset.t : ''; };
    box.addEventListener('pointerover', (e) => { const id = pick(e); if (id) set(id); });
    box.addEventListener('pointerleave', () => set(pinned));
    box.addEventListener('focusin', (e) => set(pick(e) || pinned));
    box.addEventListener('focusout', (e) => { if (!box.contains(e.relatedTarget)) set(pinned); });
    // attract mode: while nobody interacts, the towns with their own page light up in turn (RW.loop pauses on hover, focus, off-screen, still, reduced motion)
    const ring = $$('.rmap__pin.is-pg', svg).map((p) => p.dataset.t);
    if (ring.length && !$('.rmap__pin.is-hl', svg) && !RW.reduce) { let i = -1; RW.loop(box, 2600, () => { if (pinned) return; i = (i + 1) % ring.length; set(ring[i]); }); }
    maps.push({ box, svg, zip: (z) => { const p = z ? $(`.rmap__pin[data-zip="${z}"]`, svg) : null; pinned = p ? p.dataset.t : ''; set(pinned); } });
  });

  /* ---------- delivery ZIP checker (a match also lights its ZIP tile and its pin on every map) */
  $$('form[data-zip]').forEach((f) => {
    let map = {}; try { map = JSON.parse(f.dataset.zips || '{}'); } catch (e) { map = {}; }
    const inp = $('input', f), out = $('.zipc__out', f);
    const mark = (z) => { $$('[data-zip-tile]').forEach((t) => t.classList.toggle('is-match', !!z && t.dataset.zipTile === z)); maps.forEach((m) => m.zip(z)); f.classList.toggle('is-yes', !!z); };
    const run = () => {
      const z = (inp.value || '').replace(/\D/g, '').slice(0, 5);
      if (z.length < 5) { out.textContent = 'Enter a 5-digit ZIP code.'; out.classList.remove('is-yes'); mark(''); return; }
      if (map[z]) { out.textContent = `Yes, we deliver to ${map[z]} (${z}). Delivery runs 3pm to 8pm with a $50 minimum.`; out.classList.add('is-yes'); mark(z); }
      else { out.textContent = `${z} isn’t on our delivery list. Call ${PHONE} to check your address, or order for in-store pickup.`; out.classList.remove('is-yes'); mark(''); }
    };
    f.addEventListener('submit', (e) => { e.preventDefault(); run(); });
    inp.addEventListener('input', () => { const v = inp.value.replace(/\D/g, '').slice(0, 5); if (v !== inp.value) inp.value = v; if (v.length === 5) run(); else { out.textContent = ''; out.classList.remove('is-yes'); f.classList.remove('is-yes'); } });
  });

  /* ---------- live delivery status from Paw Paw time (published schedule: 3pm to 8pm every day) */
  const live = $$('[data-deliv-status]'), dials = $$('[data-dclock]');
  const status = () => {
    if ((!live.length && !dials.length) || !RW.detroitNow) return;
    const m = RW.detroitNow().mins, on = m >= 900 && m < 1200;
    const txt = on ? 'Delivering now, until 8pm' : m < 900 ? 'Delivery starts at 3pm today' : 'Delivery resumes tomorrow at 3pm';
    live.forEach((el) => { el.classList.toggle('is-on', on); const s = el.querySelector('span:last-child'); if (s) s.textContent = txt; });
    dials.forEach((d) => { d.style.setProperty('--now', `${((m / 60 - 12) * 15).toFixed(1)}deg`); d.classList.toggle('is-on', on); d.classList.add('is-live'); });
  };
  status(); setInterval(status, 60000);

  /* ---------- steps road: the marker drives as you scroll; each stop lights when the marker reaches it */
  const roads = $$('[data-road]').map((sec) => ({ sec, track: $('.sroad__track', sec), list: $('.steps__list', sec), items: $$('.steps__it', sec) })).filter((r) => r.track && r.list);
  if (roads.length) {
    let tk = false;
    // force: measure every road even off screen (first paint, resize), so the car never waits outside its stops
    const frame = (force) => {
      tk = false; const vh = W.innerHeight;
      roads.forEach(({ sec, track, list, items }) => {
        const r = track.getBoundingClientRect(); if (force !== true && !RW.reduce && (r.bottom < -200 || r.top > vh + 200)) return;
        const vert = r.height > r.width, full = vert ? r.height : r.width;
        // the car only travels between the first and the last stop (never past the last one or off screen)
        const cen = items.map((it) => { const s = $('.steps__stop', it).getBoundingClientRect(); return vert ? s.top + s.height / 2 - r.top : s.left + s.width / 2 - r.left; });
        const c0 = cen[0] || 0, len = Math.max(1, (cen[cen.length - 1] || 0) - c0);
        let q;
        if (RW.reduce) q = 1;
        else if (vert) q = (vh * 0.6 - (r.top + c0)) / len;
        else q = (vh * 0.92 - r.top) / (vh * 0.62);
        q = Math.min(1, Math.max(0, q));
        const at = c0 + q * len;
        sec.style.setProperty('--q', q.toFixed(4)); sec.style.setProperty('--len', `${len.toFixed(1)}px`); sec.style.setProperty('--c0', `${c0.toFixed(1)}px`); sec.style.setProperty('--qd', (at / Math.max(1, full)).toFixed(4));
        items.forEach((it, i) => it.classList.toggle('is-lit', at >= cen[i] - 8));
      });
    };
    const on = () => { if (!tk) { tk = true; requestAnimationFrame(frame); } };
    W.addEventListener('scroll', on, { passive: true }); W.addEventListener('resize', () => frame(true)); frame(true);
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(() => frame(true));
  }
})();

/* VISIT: review coverflow and event deck shuffle. Runs after site.js and 05-fx.js; shared helpers come from window.RW.
   The film strip needs no code here: it is a [data-marquee] pair on a [data-scrub] plane (05-fx.js). */
(() => {
  'use strict';
  const RW = window.RW; if (!RW) return;
  const { $, $$ } = RW;

  // horizontal swipe on touch (vertical scrolling stays native: the stages set touch-action: pan-y)
  const swipe = (el, prev, next) => {
    if (!el) return;
    let x0 = null, y0 = 0;
    el.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') return; x0 = e.clientX; y0 = e.clientY; }, { passive: true });
    el.addEventListener('pointerup', (e) => { if (x0 == null) return; const dx = e.clientX - x0, dy = e.clientY - y0; x0 = null; if (Math.abs(dx) > 44 && Math.abs(dx) > Math.abs(dy) * 1.3) { el.dataset.swiped = '1'; setTimeout(() => { delete el.dataset.swiped; }, 450); (dx < 0 ? next : prev)(); } }, { passive: true });
    el.addEventListener('pointercancel', () => { x0 = null; });
  };
  const keys = (el, prev, next) => el.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); next(); } else if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); }
  });

  /* ---------- reviews: coverflow (middle active, neighbours tilted back), auto-advance via RW.loop */
  $$('[data-revs]').forEach((box) => {
    const cards = $$('[data-rev]', box), chips = $$('[data-rev-go]', box), n = cards.length;
    if (n < 2) return;
    let i = 0;
    const go = (k) => {
      i = (k + n) % n;
      cards.forEach((c, j) => { const r = (j - i + n) % n; c.dataset.pos = r === 0 ? '0' : r === 1 ? '1' : r === n - 1 ? '-1' : 'back'; });
      chips.forEach((b, j) => b.setAttribute('aria-current', j === i ? 'true' : 'false'));
    };
    const prev = () => go(i - 1), next = () => go(i + 1);
    chips.forEach((b, j) => b.addEventListener('click', () => go(j)));
    const p = $('[data-rev-prev]', box), nx = $('[data-rev-next]', box);
    if (p) p.addEventListener('click', prev);
    if (nx) nx.addEventListener('click', next);
    cards.forEach((c, j) => c.addEventListener('click', () => { if (c.dataset.pos === '1' || c.dataset.pos === '-1') go(j); }));
    keys(box, prev, next);
    swipe($('.revs__stage', box), prev, next);
    go(0);
    RW.loop(box, 5600, next);
  });

  /* ---------- events: poster deck; the top poster flies off and shuffles to the back */
  $$('[data-evdeck]').forEach((deck) => {
    const sec = deck.closest('section') || deck;
    const cards = $$('[data-ev]', deck), n = cards.length;
    if (n < 2) return;
    const picks = $$('[data-ev-go]', sec).filter((b) => b.getAttribute('aria-controls') === deck.id);
    let i = 0, t = 0;
    const place = () => cards.forEach((c, j) => { const k = (j - i + n) % n; c.style.setProperty('--k', k); c.dataset.k = String(k); });
    const go = (to, dir = 1) => {
      const target = (to + n) % n; if (target === i) return;
      const old = cards[i];
      i = target; place();
      picks.forEach((b, j) => b.setAttribute('aria-current', j === i ? 'true' : 'false'));
      if (RW.reduce) return;
      cards.forEach((c) => c.classList.remove('is-out', 'is-back'));
      const mover = dir > 0 ? old : cards[i];
      void mover.offsetWidth; // restart the keyframes
      mover.classList.add(dir > 0 ? 'is-out' : 'is-back');
      clearTimeout(t); t = setTimeout(() => mover.classList.remove('is-out', 'is-back'), 950);
    };
    const prev = () => go(i - 1, -1), next = () => go(i + 1, 1);
    place();
    picks.forEach((b, j) => b.addEventListener('click', () => go(j, 1)));
    picks.forEach((b) => keys(b, prev, next));
    deck.addEventListener('click', () => { if (deck.dataset.swiped) { delete deck.dataset.swiped; return; } next(); });
    swipe(deck, prev, next);
    RW.loop(sec, 5200, next);
  });
})();

/* BRANDS: brand behaviours. Runs after site.js and 05-fx.js; shared helpers come from window.RW.
   - [data-bstage]: pendant spotlight stage (home brand wall): ARIA tabs, arrow keys, auto cycle with a progress bar (RW.loop)
   - [data-bgrid]: kinetic brand grid: pointer spotlight + one "marquee bulb" lighting up at a time (RW.loop)
   - [data-bposts]: /brands posters: the pendant light moves from brand to brand (hover/focus picks one; on phones the swiped card)
   - .bhero: pointer depth for the masthead products (fine pointers only)
   Nothing here hides content without JS; reduced motion and still mode stop every loop (RW.loop). */
(() => {
  'use strict';
  const RW = window.RW; if (!RW) return;
  const { W, $, $$, FINE } = RW;
  const loop = (el, ms, fn) => (RW.loop ? RW.loop(el, ms, fn) : null);

  /* ---------- spotlight stage */
  $$('[data-bstage]').forEach((stage) => {
    const tabs = $$('[role=tab]', stage), slides = $$('[data-bslide]', stage);
    if (!tabs.length || tabs.length !== slides.length) return;
    let cur = Math.max(0, tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true')), k = 0;
    const DUR = 6500, STEP = 100;
    const bar = () => tabs[cur].style.setProperty('--k', Math.min(1, k / DUR).toFixed(3));
    const show = (i, focus) => {
      i = (i + tabs.length) % tabs.length; k = 0;
      if (i !== cur) {
        tabs[cur].style.setProperty('--k', '0');
        tabs.forEach((t, j) => { const on = j === i; t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1; });
        slides.forEach((s, j) => s.classList.toggle('is-on', j === i));
        cur = i;
      }
      bar(); if (focus) tabs[i].focus();
    };
    const KEYS = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => show(i));
      t.addEventListener('keydown', (e) => {
        if (e.key in KEYS) { e.preventDefault(); show(cur + KEYS[e.key], true); }
        else if (e.key === 'Home') { e.preventDefault(); show(0, true); }
        else if (e.key === 'End') { e.preventDefault(); show(tabs.length - 1, true); }
      });
    });
    // replay the first spotlight when the stage scrolls into view
    if ('IntersectionObserver' in W && !RW.reduce) {
      const io = new IntersectionObserver((ents) => {
        if (!ents.some((e) => e.isIntersecting)) return;
        io.disconnect(); const s = slides[cur]; s.classList.remove('is-on'); void s.offsetWidth; s.classList.add('is-on');
      }, { threshold: 0.3 });
      io.observe(stage);
    }
    loop(stage, STEP, () => { k += STEP; if (k >= DUR) show(cur + 1); else bar(); });
  });

  /* ---------- kinetic brand grid */
  $$('[data-bgrid]').forEach((grid) => {
    const items = $$('.bgrid__it', grid); if (!items.length) return;
    if (FINE && !RW.reduce) {
      let raf = 0, px = 0, py = 0;
      const paint = () => { raf = 0; items.forEach((it) => { const a = it.firstElementChild, r = a.getBoundingClientRect(); a.style.setProperty('--mx', `${Math.round(px - r.left - r.width / 2)}px`); a.style.setProperty('--my', `${Math.round(py - r.top - r.height / 2)}px`); }); };
      grid.addEventListener('pointermove', (e) => { px = e.clientX; py = e.clientY; grid.style.setProperty('--glow', '1'); if (!raf) raf = requestAnimationFrame(paint); });
      grid.addEventListener('pointerleave', () => grid.style.setProperty('--glow', '0'));
    }
    let last = -1;
    loop(grid, 1400, () => {
      let i = Math.floor(Math.random() * items.length); if (i === last) i = (i + 1) % items.length;
      last = i; const it = items[i]; it.classList.add('is-lit'); setTimeout(() => it.classList.remove('is-lit'), 1600);
    });
  });

  /* ---------- pendant posters (/brands) */
  $$('[data-bposts]').forEach((row) => {
    const its = $$('[data-bpost]', row); if (!its.length) return;
    const phone = W.matchMedia('(max-width: 767px)');
    let cur = Math.max(0, its.findIndex((x) => x.classList.contains('is-lit')));
    const lite = (i) => { cur = (i + its.length) % its.length; its.forEach((x, j) => x.classList.toggle('is-lit', j === cur)); };
    its.forEach((x, i) => {
      if (FINE) x.addEventListener('pointerenter', () => lite(i));
      x.addEventListener('focusin', () => lite(i));
    });
    if ('IntersectionObserver' in W) {
      const io = new IntersectionObserver((ents) => { if (!phone.matches) return; ents.forEach((e) => { if (e.isIntersecting) lite(its.indexOf(e.target)); }); }, { root: row, threshold: 0.6 });
      its.forEach((x) => io.observe(x));
    }
    loop(row, 3400, () => { if (!phone.matches) lite(cur + 1); });
  });

  /* ---------- chapter index: fade the edge that has more links past it (phones) */
  $$('.bnav__list').forEach((l) => {
    const upd = () => { const max = l.scrollWidth - l.clientWidth; l.classList.toggle('is-l', max > 4 && l.scrollLeft > 4); l.classList.toggle('is-r', max > 4 && l.scrollLeft < max - 4); };
    l.addEventListener('scroll', upd, { passive: true }); W.addEventListener('resize', upd); upd();
  });

  /* ---------- masthead pointer depth */
  if (FINE && !RW.reduce) $$('.bhero').forEach((h) => {
    let raf = 0, x = 0, y = 0;
    const set = () => { raf = 0; h.style.setProperty('--hx', x.toFixed(3)); h.style.setProperty('--hy', y.toFixed(3)); };
    h.addEventListener('pointermove', (e) => { const r = h.getBoundingClientRect(); x = (e.clientX - r.left) / r.width - 0.5; y = (e.clientY - r.top) / r.height - 0.5; if (!raf) raf = requestAnimationFrame(set); });
    h.addEventListener('pointerleave', () => { x = 0; y = 0; if (!raf) raf = requestAnimationFrame(set); });
  });
  void $;
})();

/* LEARN: tabs, checklist, glossary, scrollytelling stage + chapter progress lines, FAQ spring accordion.
   Runs after site.js; shared helpers come from window.RW. Nothing here hides content without JS. */
(() => {
  'use strict';
  const RW = window.RW; if (!RW) return;
  const { d, W, $, $$, store } = RW;
  const pad = (n) => String(n).padStart(2, '0');

  /* ---------- tabs */
  $$('[data-tabs]').forEach((box) => {
    const own = (el) => el.closest('[data-tabs]') === box;
    const tabs = $$('[role="tab"][data-tab]', box).filter(own), panels = $$('[data-panel]', box).filter(own);
    const sel = (i, focus) => { tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i ? 'true' : 'false'); t.tabIndex = k === i ? 0 : -1; }); panels.forEach((p, k) => { p.hidden = k !== i; }); if (focus) tabs[i].focus(); };
    sel(Math.max(0, tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true')));
    tabs.forEach((t, k) => {
      t.addEventListener('click', () => sel(k));
      t.addEventListener('keydown', (e) => {
        const m = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
        if (m) { e.preventDefault(); sel((k + m + tabs.length) % tabs.length, true); }
        else if (e.key === 'Home' || e.key === 'End') { e.preventDefault(); sel(e.key === 'Home' ? 0 : tabs.length - 1, true); }
      });
    });
  });

  /* ---------- first-visit checklist (remembered on this device) */
  $$('[data-checklist]').forEach((ul) => {
    const id = ul.dataset.checklist, boxes = $$('input[data-ck]', ul), done = $(`[data-checklist-done="${id}"]`);
    const saved = store.get('rw_ck_' + id, []);
    boxes.forEach((b) => { b.checked = Array.isArray(saved) && saved.includes(+b.dataset.ck); });
    const upd = () => { const on = boxes.filter((b) => b.checked).map((b) => +b.dataset.ck); store.set('rw_ck_' + id, on); if (done) done.hidden = on.length !== boxes.length; };
    boxes.forEach((b) => b.addEventListener('change', upd)); upd();
    /* long steps: clamp the body to 2 lines with a "More" toggle (every word stays in the DOM; without JS nothing is clamped) */
    ul.classList.add('is-clamp');
    const fit = () => $$('.clist__it', ul).forEach((li) => {
      const b = $('.clist__b', li), more = $('.clist__more', li); if (!b || !more) return;
      if (li.classList.contains('is-open')) { more.hidden = false; return; }
      more.hidden = b.scrollHeight <= b.clientHeight + 2;
    });
    $$('.clist__more', ul).forEach((more) => more.addEventListener('click', () => {
      const li = more.closest('.clist__it'), open = !li.classList.contains('is-open');
      li.classList.toggle('is-open', open); more.setAttribute('aria-expanded', String(open)); more.textContent = open ? 'Less' : 'More';
    }));
    fit(); W.addEventListener('resize', fit); if (d.fonts && d.fonts.ready) d.fonts.ready.then(fit);
  });

  /* ---------- customer voices: auto-advancing quote carousel (RW.loop pauses it on hover, focus, off-screen, still mode).
     With reduced motion it stays a static stack with every quote visible. */
  $$('[data-qcar]').forEach((car) => {
    const slides = $$('[data-qslide]', car), ctl = $('[data-qctl]', car), dots = $$('[data-qgo]', car);
    if (slides.length < 2 || !ctl || RW.reduce) return;
    let i = 0;
    const go = (k) => {
      i = (k + slides.length) % slides.length;
      slides.forEach((s, n) => { const on = n === i; s.classList.toggle('is-on', on); s.setAttribute('aria-hidden', on ? 'false' : 'true'); s.inert = !on; });
      dots.forEach((dt, n) => { if (n === i) dt.setAttribute('aria-current', 'true'); else dt.removeAttribute('aria-current'); });
    };
    car.classList.add('is-car'); ctl.hidden = false;
    $('[data-qprev]', car).addEventListener('click', () => go(i - 1));
    $('[data-qnext]', car).addEventListener('click', () => go(i + 1));
    dots.forEach((dt, n) => dt.addEventListener('click', () => go(n)));
    go(0);
    if (RW.loop) RW.loop(car, 7000, () => go(i + 1));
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
    gf.addEventListener('submit', (e) => { e.preventDefault(); run(); const first = items.find((x) => !x.hidden); if (first) first.scrollIntoView({ behavior: RW.reduce ? 'auto' : 'smooth', block: 'center' }); });
  }

  /* ---------- editorial: current chapter drives the photo stage, the TOC marker and the progress lines */
  $$('[data-ed]').forEach((ed) => {
    const chs = $$('[data-ch]', ed); if (!chs.length) return;
    const stage = $('[data-stage]', ed), frames = stage ? $$('[data-frame]', stage) : [], ticks = stage ? $$('[data-tick]', stage) : [];
    const nEl = stage && $('[data-stage-n]', stage), tEl = stage && $('[data-stage-t]', stage);
    const layers = (ed.dataset.layers || '').split(',').map(Number);
    const toc = $$('[data-toc]', ed);
    let cur = -1, tk = false;
    const set = (i) => {
      if (i === cur) return; cur = i;
      if (stage) {
        frames.forEach((fr) => fr.classList.toggle('is-on', +fr.dataset.frame === layers[i]));
        ticks.forEach((t, k) => { t.classList.toggle('is-done', k < i); if (k !== i) t.style.removeProperty('--tp'); });
        if (nEl) { nEl.textContent = pad(i + 1); nEl.classList.remove('is-flip'); void nEl.offsetWidth; nEl.classList.add('is-flip'); }
        if (tEl) tEl.textContent = chs[i].dataset.t || '';
      }
      toc.forEach((a) => { const on = a.dataset.toc === chs[i].id; a.classList.toggle('is-cur', on); if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    };
    const frame = () => {
      tk = false; const mid = W.innerHeight * 0.45; let idx = 0;
      chs.forEach((c, k) => {
        const r = c.getBoundingClientRect(); if (r.top <= mid) idx = k;
        c.style.setProperty('--cp', Math.min(1, Math.max(0, (mid - r.top) / Math.max(1, r.height))).toFixed(3));
      });
      set(idx);
      if (ticks[idx]) ticks[idx].style.setProperty('--tp', chs[idx].style.getPropertyValue('--cp') || '0');
    };
    const on = () => { if (!tk) { tk = true; requestAnimationFrame(frame); } };
    W.addEventListener('scroll', on, { passive: true }); W.addEventListener('resize', on); frame();
  });

  /* ---------- FAQ: spring open, quick close (native <details> without JS or with reduced motion).
     Motion is clip-path, opacity and transform only: the answer is revealed with clip-path, and the
     questions below slide to their new place with a FLIP translate instead of animating height. */
  $$('[data-faq] .faq__it').forEach((det) => {
    const sum = $('summary', det), body = $('.faq__a', det);
    if (!sum || !body || !body.animate) return;
    const below = () => { const out = []; for (let n = det.nextElementSibling; n; n = n.nextElementSibling) out.push(n); return out; };
    const flip = (els, tops, ms, ease) => els.forEach((el, k) => { const dy = tops[k] - el.getBoundingClientRect().top; if (Math.abs(dy) > 0.5) el.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: ms, easing: ease }); });
    sum.addEventListener('click', (e) => {
      if (RW.reduce) return;
      e.preventDefault();
      if (det.dataset.anim) return;
      det.dataset.anim = '1';
      const sibs = below(), tops = sibs.map((el) => el.getBoundingClientRect().top);
      if (det.open) {
        const a = body.animate([{ clipPath: 'inset(0 0 0 0)', opacity: 1 }, { clipPath: 'inset(0 0 100% 0)', opacity: 0 }], { duration: 240, easing: 'cubic-bezier(.5,0,.75,0)' });
        a.onfinish = () => { det.open = false; flip(sibs, tops, 460, 'cubic-bezier(.22,1,.36,1)'); delete det.dataset.anim; };
      } else {
        det.open = true;
        body.animate([{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 620, easing: 'cubic-bezier(.34,1.42,.64,1)' });
        flip(sibs, tops, 620, 'cubic-bezier(.34,1.42,.64,1)');
        setTimeout(() => { delete det.dataset.anim; }, 620);
      }
    });
  });
})();
