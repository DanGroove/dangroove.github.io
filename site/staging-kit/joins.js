/* Staging only. Joins the three pages of the site and adds a stand-in Let's talk panel.
   site/tools/assemble.mjs injects this file right after each page's <meta charset>, so its window listeners
   register before the page's own. It never changes a page's file, only a few known controls at run time.
   Removed at launch, when each page wires its own joins and the shared header replaces the stand-ins. */
(() => {
  'use strict';
  const me = document.currentScript;
  const PAGE = (me && me.dataset.page) || '';
  const KIT = me ? new URL('.', me.src).href : '';
  const ROOT = PAGE === 'journey' ? './' : '../';
  const REVIEW = new URLSearchParams(location.search).has('review');
  const EMAIL = 'danialendrawes@gmail.com';
  const LINKEDIN = 'https://www.linkedin.com/in/DanialEnd';
  const LINKEDIN_SHORT = 'in/DanialEnd';

  // Where each page sits in the tree, from the site's root.
  const PATHS = { journey: '', 'case-studies': 'case-studies/', work: 'work/' };
  // Work is the reviewed Four winds preview (18d) for now. It opens Four winds at #winds and has no address per
  // road or piece, so every Work target is the crossroads until Work's own build lands.
  const WORK_HOME = '#winds';
  const to = (page, hash = '') => {
    const h = hash || (page === 'work' ? WORK_HOME : '');
    return ROOT + PATHS[page] + (REVIEW ? '?review' : '') + h;
  };

  // The map's hand-offs, by stop. Case ids are the hashes the trench routes on.
  const CASE = id => ({ kind: 'case', id });
  const WORK = job => ({ kind: 'work', job });
  const CARD = { laurier: null, hmc1: WORK('sdu'), mohawk: WORK('spill-the-beans'), hmc2: CASE('hmc-report'), interkom: WORK('melanoma'), lennard: WORK('1king') };
  // Chest cards name their stop by its short name in .pop-k.
  const CHEST = { 'Laurier': CASE('buildings'), 'HMC Connections': WORK('sdu'), 'HMC, again': CASE('hmc-report'), 'Interkom': WORK('melanoma'), 'Lennard': WORK('1king') };
  const WORDS = { case: 'See the case study', work: 'See it in Work' };
  const hrefFor = t => (t.kind === 'case' ? to('case-studies', '#' + t.id) : to('work'));
  // Work's jobs that have a case study, by the title the opened piece shows.
  const WORK_CASES = { '39 spadina road': 'spadina', "toronto's notable building series": 'buildings', 'make the move animations': 'move', 'lennietv': 'lennietv', 'hmc website redesign': 'hmc-website', 'hmc 2020/21 annual report': 'hmc-report', 'oneburlington logo redesign': 'oneburlington' };
  const norm = s => (s || '').replace(/[‘’]/g, "'").replace(/\s+/g, ' ').trim().toLowerCase();

  const css = `
@font-face { font-family: "Staging Outfit"; src: url("${KIT}fonts/outfit-latin-wght-normal.woff2") format("woff2"); font-weight: 100 900; font-display: swap; }
@media (max-width: 719px) { .stg-wide { display: none !important; } }
a.stg-a, a.hero-mark[data-stg] { color: inherit; text-decoration: none; }
.hdr-links .stg-a, .hdr-links .stg-btn { position: relative; }
.stg-btn { -webkit-appearance: none; appearance: none; background: none; border: 0; border-radius: 0; padding: 0; margin: 0; font: inherit; letter-spacing: inherit; text-transform: inherit; color: inherit; line-height: inherit; text-align: inherit; cursor: pointer; }
@media (hover: hover) { .hdr-links .stg-a:not([aria-current]):hover, .hdr-links .stg-btn:hover { color: #F7F6F3; } }
`;
  const addStyle = () => {
    if (document.getElementById('stg-style')) return;
    const s = document.createElement('style');
    s.id = 'stg-style';
    s.textContent = css;
    (document.head || document.documentElement).appendChild(s);
  };

  // ---------- Upgrading the pages' controls ----------
  const done = el => { if (el.dataset.stg) return true; return false; };
  const mark = (el, act, extra = {}) => { el.dataset.stg = act; for (const k in extra) el.dataset[k] = extra[k]; };

  // Replace a non-interactive element with a link or button that renders the same.
  const swap = (el, tag, attrs) => {
    const n = document.createElement(tag);
    for (const a of el.attributes) if (a.name !== 'role') n.setAttribute(a.name, a.value);
    for (const k in attrs) n.setAttribute(k, attrs[k]);
    while (el.firstChild) n.appendChild(el.firstChild);
    el.replaceWith(n);
    return n;
  };

  const cloneLink = (model, text, act, href) => {
    const n = model.cloneNode(false);
    n.removeAttribute('aria-current');
    n.textContent = text;
    n.classList.add('stg-wide');
    if (href) n.setAttribute('href', href);
    mark(n, act);
    return n;
  };

  const upgradeJourney = root => {
    const mk = root.querySelector('a.hero-mark:not([data-stg])');
    if (mk) { mk.setAttribute('href', to('journey')); mark(mk, 'go'); }
    const nav = root.querySelector('.hero-links:not([data-stg])');
    if (nav) {
      const links = [...nav.querySelectorAll('a')];
      const home = links.find(a => a.hasAttribute('aria-current'));
      // The hero's Contact is a bare <a> (no href) on the map's branch, a mailto link on the hero's own branch.
      const contact = links.find(a => norm(a.textContent) === 'contact');
      if (home && contact) {
        home.setAttribute('href', to('journey')); mark(home, 'go');
        contact.setAttribute('href', '#'); mark(contact, 'talk'); contact.setAttribute('aria-haspopup', 'dialog');
        const cs = cloneLink(contact, 'Case studies', 'go', to('case-studies'));
        const wk = cloneLink(contact, 'Work', 'go', to('work'));
        cs.removeAttribute('aria-haspopup'); wk.removeAttribute('aria-haspopup');
        home.after(cs, wk);
        // The hero's entrance takes its list of links as its module starts (after this upgrade, which runs while the
        // page is parsed) and has rise timings for two: Journey gets the first, Case studies the second, and Work and
        // Contact none (their transform is left alone). So Work and Contact ride with Case studies: Journey rises
        // first, then the other three together.
        follow(cs, wk); follow(cs, contact);
        mark(nav, 'nav');
      }
    }
    for (const b of root.querySelectorAll('button.c-btn:not([data-stg])')) {
      const card = b.closest('.c-card') || b.closest('[class]');
      const h = card && card.querySelector('h2.c-h[id^="h-"]');
      const stop = h ? h.id.slice(2) : '';
      if (!(stop in CARD)) continue;
      const t = CARD[stop];
      if (!t) { b.style.display = 'none'; b.hidden = true; mark(b, 'hidden'); continue; }
      relabel(b, t, stop);
      mark(b, 'go', { stgHref: hrefFor(t) });
    }
    for (const b of root.querySelectorAll('button.pop-link:not([data-stg])')) {
      const pop = b.parentElement;
      const k = pop && pop.querySelector('.pop-k');
      const name = k && k.firstChild ? k.firstChild.textContent.trim() : '';
      const t = CHEST[name];
      if (!t) continue;
      relabel(b, t);
      mark(b, 'go', { stgHref: hrefFor(t) });
    }
    const ft = root.querySelector('.ft-links:not([data-stg])');
    if (ft) {
      const talk = document.querySelector('button.ft-talk:not([data-stg])');
      if (talk) mark(talk, 'talk');
      const big = [...ft.querySelectorAll('.ft-big .ft-link')];
      if (big[0]) mark(big[0], 'go', { stgHref: to('case-studies') });
      if (big[1]) mark(big[1], 'go', { stgHref: to('work') });
      for (const b of ft.querySelectorAll('.ft-small .ft-link')) {
        const w = b.textContent.trim().toUpperCase();
        if (w === 'LINKEDIN') mark(b, 'out', { stgHref: LINKEDIN });
        else if (w === 'EMAIL') mark(b, 'talk');
        else if (w === 'RESUME') {
          const sep = b.previousElementSibling;
          if (sep && sep.tagName === 'I') sep.style.display = 'none';
          b.style.display = 'none'; b.hidden = true; mark(b, 'hidden');
        }
      }
      mark(ft, 'nav');
    }
  };

  const follow = (from, to) => {
    const copy = () => { if (to.style.transform !== from.style.transform) to.style.transform = from.style.transform; };
    copy();
    new MutationObserver(copy).observe(from, { attributes: true, attributeFilter: ['style'] });
  };

  const relabel = (b, t, stop) => {
    const words = WORDS[t.kind];
    const text = [...b.childNodes].find(n => n.nodeType === 3 && n.textContent.trim());
    if (text) text.textContent = words;
    const al = b.getAttribute('aria-label');
    if (al) b.setAttribute('aria-label', al.replace(/^See the case study/, words));
  };

  const upgradeCases = root => {
    for (const m of root.querySelectorAll('span.hdr-mark:not([data-stg])')) {
      const a = swap(m, 'a', { href: to('journey'), 'aria-label': 'Danial Endrawes, home' });
      a.classList.add('stg-a'); mark(a, 'go');
    }
    for (const links of root.querySelectorAll('.hdr-links:not([data-stg])')) {
      for (const s of [...links.children]) {
        if (s.tagName !== 'SPAN') continue;
        const w = s.textContent.trim();
        let n;
        if (w === 'Journey') n = swap(s, 'a', { href: to('journey') });
        else if (w === 'Case studies') n = swap(s, 'a', { href: to('case-studies') });
        else if (w === 'Work') n = swap(s, 'a', { href: to('work') });
        else if (w === 'Contact') { n = swap(s, 'button', { type: 'button', 'aria-haspopup': 'dialog' }); n.classList.add('stg-btn'); mark(n, 'talk'); continue; }
        else if (w === 'Menu') { n = swap(s, 'button', { type: 'button', 'aria-haspopup': 'dialog' }); n.classList.add('stg-btn'); mark(n, 'menu'); continue; }
        else continue;
        n.classList.add('stg-a'); mark(n, 'go');
      }
      links.setAttribute('aria-label', 'Site menu');
      mark(links, 'nav');
    }
    for (const b of root.querySelectorAll('button.a-stub:not([data-stg])')) {
      const w = norm(b.textContent);
      if (w.startsWith('work')) mark(b, 'go', { stgHref: to('work') });
      else if (w.startsWith("let's talk")) { mark(b, 'talk'); b.setAttribute('aria-haspopup', 'dialog'); }
    }
  };

  const upgradeWork = root => {
    const mk = root.querySelector('button.wk-header-mark:not([data-stg])');
    if (mk) mark(mk, 'go', { stgHref: to('journey') });
    const nav = root.querySelector('.wk-header-links:not([data-stg])');
    if (nav) {
      const links = [...nav.querySelectorAll('a')];
      let model = null;
      for (const a of links) {
        const w = a.textContent.trim();
        if (w === 'Journey') a.setAttribute('href', to('journey'));
        else if (w === 'Case studies') a.setAttribute('href', to('case-studies'));
        else if (w === 'Work') a.setAttribute('href', to('work'));
        else continue;
        mark(a, 'go'); model = a;
      }
      if (model) {
        const c = cloneLink(model, 'Contact', 'talk', '#');
        c.setAttribute('aria-haspopup', 'dialog');
        nav.appendChild(c);
      }
      nav.setAttribute('aria-label', 'Main');
      mark(nav, 'nav');
    }
    for (const b of root.querySelectorAll('button.wk-case-link:not([data-stg])')) mark(b, 'case');
  };

  const UPGRADE = { journey: upgradeJourney, 'case-studies': upgradeCases, work: upgradeWork }[PAGE];
  let queued = false;
  const upgrade = () => { queued = false; if (UPGRADE && document.body) UPGRADE(document); };
  const WATCH = { journey: 'a.hero-mark,.hero-links,button.c-btn,button.pop-link,.ft-links', 'case-studies': '.hdr,.hdr-mark,.hdr-links,button.a-stub', work: '.wk-header,.wk-header-links,button.wk-header-mark,button.wk-case-link' }[PAGE] || '*';
  // Also nodes added inside a watched element: while the page is parsed, a header arrives before its links.
  const relevant = n => n.nodeType === 1 && (n.closest(WATCH) || n.querySelector(WATCH));
  const observer = new MutationObserver(records => {
    if (queued) return;
    for (const r of records) for (const n of r.addedNodes) if (relevant(n)) { queued = true; queueMicrotask(upgrade); return; }
  });

  // ---------- Following a join ----------
  const go = url => {
    const next = new URL(url, location.href);
    if (next.href === location.href) location.reload();
    else location.assign(next.href);
  };

  const workCase = btn => {
    // The opened piece holds the job's title in a heading; walk up until one is found.
    for (let el = btn.parentElement; el && el !== document.body; el = el.parentElement) {
      for (const h of el.querySelectorAll('h1,h2,h3')) {
        const id = WORK_CASES[norm(h.textContent)];
        if (id) return id;
      }
    }
    return '';
  };

  const onClick = e => {
    if (sheet.open) return;
    if (e.button !== 0) return;
    const el = e.target && e.target.closest ? e.target.closest('[data-stg]') : null;
    if (!el) return;
    const act = el.dataset.stg;
    if (act === 'nav' || act === 'hidden') return;
    if (act === 'go') {
      e.stopImmediatePropagation();
      if (el.tagName === 'A') {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // the browser opens it elsewhere
        e.preventDefault();
        go(el.href);
      } else { e.preventDefault(); go(el.dataset.stgHref); }
    } else if (act === 'out') {
      // Out through a plain link in a new tab: some hosts (the preview among them) handle link clicks but not window.open.
      e.stopImmediatePropagation(); e.preventDefault();
      const a = document.createElement('a');
      a.href = el.dataset.stgHref; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.hidden = true;
      document.body.appendChild(a); a.click(); a.remove();
    } else if (act === 'talk' || act === 'menu') {
      e.stopImmediatePropagation(); e.preventDefault();
      openSheet(act, el);
    } else if (act === 'case') {
      const id = workCase(el);
      if (!id) return;
      e.stopImmediatePropagation(); e.preventDefault();
      go(to('case-studies', '#' + id));
    }
  };

  // ---------- The stand-in panel ----------
  const sheetCss = `
:host { all: initial; }
dialog { box-sizing: border-box; width: min(440px, calc(100vw - 32px)); max-width: none; max-height: calc(100dvh - 32px); margin: auto; padding: 32px; overflow: auto; overscroll-behavior: contain;
  border: 1px solid #2E2B29; border-radius: 16px; background: #151314; color: #F7F6F3;
  font: 300 16px/1.5 Outfit, "Staging Outfit", system-ui, sans-serif; -webkit-font-smoothing: antialiased; }
dialog::backdrop { background: rgba(21, 19, 20, .7); }
@media (prefers-reduced-motion: no-preference) { dialog[open] { animation: stg-in .15s ease-out; } }
@keyframes stg-in { from { opacity: 0; } to { opacity: 1; } }
@media (max-width: 719px) { dialog { padding: 20px; } }
* { box-sizing: border-box; }
h2 { margin: 0 56px 24px 0; font: 600 28px/1.15 Outfit, "Staging Outfit", system-ui, sans-serif; letter-spacing: -.01em; color: #F7F6F3; outline: none; }
.k { margin: 0 0 6px; font-size: 13px; font-weight: 300; line-height: 1.2; letter-spacing: .12em; text-transform: uppercase; color: #B9B4AE; }
.row + .row { margin-top: 20px; padding-top: 20px; border-top: 1px solid #2E2B29; }
.v { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; min-height: 44px; }
.addr { flex: 1 1 200px; min-width: 0; padding: 0; margin: 0; border: 0; background: none; color: #F7F6F3; font: 400 18px/1.3 Outfit, "Staging Outfit", system-ui, sans-serif; outline: none; text-overflow: ellipsis; }
.addr::selection { background: #F0484F; color: #F7F6F3; }
button, a { font: inherit; color: inherit; -webkit-tap-highlight-color: transparent; }
.pill { display: inline-flex; align-items: center; justify-content: center; min-width: 96px; height: 44px; padding: 0 20px; border: 1px solid #4A4541; border-radius: 999px; background: none; cursor: pointer; font-weight: 500; font-size: 15px; color: #F7F6F3; }
.pill[data-state="done"] { border-color: #F7F6F3; }
.link { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; font-size: 18px; font-weight: 400; text-decoration: none; }
.link svg { width: 14px; height: 14px; }
.x { position: absolute; top: 14px; right: 14px; width: 44px; height: 44px; border-radius: 50%; border: 1px solid #4A4541; background: none; cursor: pointer; display: grid; place-items: center; padding: 0; }
.x svg { width: 14px; height: 14px; }
ul { list-style: none; margin: 0; padding: 0; }
li + li { border-top: 1px solid #2E2B29; }
.menu a, .menu button { display: flex; align-items: center; width: 100%; min-height: 56px; padding: 0; border: 0; background: none; text-align: left; text-decoration: none; cursor: pointer; font-size: 20px; font-weight: 400; color: #F7F6F3; }
.menu [aria-current] { color: #F0484F; }
@media (hover: hover) { .pill:hover, .x:hover { border-color: #F7F6F3; } .link:hover, .menu a:not([aria-current]):hover, .menu button:hover { color: #FFFFFF; } }
:focus-visible { outline: 2px solid #F0484F; outline-offset: 2px; }
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
`;
  const X = '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M1 1L13 13M13 1L1 13" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
  const UP = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.25 12.75 12.5 3.5M5.5 3.25h7.25v7.25" fill="none" stroke="currentColor" stroke-width="1.75"/></svg>';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  let host = null, shadow = null, sheet = { open: false }, opener = null, copied = 0;
  const build = () => {
    if (host) return;
    host = document.createElement('div');
    host.id = 'stg-panel';
    shadow = host.attachShadow({ mode: 'open' });
    shadow.innerHTML = `<style>${sheetCss}</style><dialog aria-labelledby="stg-t"></dialog>`;
    sheet = shadow.querySelector('dialog');
    sheet.addEventListener('close', () => {
      const back = opener; opener = null;
      if (back && back.isConnected) { try { back.focus({ preventScroll: true }); } catch (_) { back.focus(); } }
    });
    document.body.appendChild(host);
  };

  const talkView = () => `<button class="x" type="button" data-act="close" aria-label="Close">${X}</button>
<h2 id="stg-t" tabindex="-1">Let’s talk</h2>
<div class="row"><p class="k" id="stg-ek">Email</p><div class="v"><input class="addr" readonly value="${esc(EMAIL)}" aria-labelledby="stg-ek" size="${EMAIL.length}"><button class="pill" type="button" data-act="copy" aria-describedby="stg-ek">Copy</button><span class="sr" role="status" aria-live="polite"></span></div></div>
<div class="row"><p class="k">LinkedIn</p><div class="v"><a class="link" href="${esc(LINKEDIN)}" target="_blank" rel="noopener noreferrer">${esc(LINKEDIN_SHORT)}<span class="sr">, opens in a new tab</span>${UP}</a></div></div>`;

  const menuView = () => {
    const here = { journey: 'journey', 'case-studies': 'case-studies', work: 'work' }[PAGE];
    const item = (page, name) => `<li><a href="${esc(to(page))}"${here === page ? ' aria-current="page"' : ''}>${name}</a></li>`;
    return `<button class="x" type="button" data-act="close" aria-label="Close">${X}</button>
<h2 id="stg-t" tabindex="-1">Menu</h2>
<nav aria-label="Site menu"><ul class="menu">${item('journey', 'Journey')}${item('case-studies', 'Case studies')}${item('work', 'Work')}<li><button type="button" data-act="talk" aria-haspopup="dialog">Contact</button></li></ul></nav>`;
  };

  const show = view => {
    sheet.innerHTML = view === 'menu' ? menuView() : talkView();
    sheet.dataset.view = view;
    const t = sheet.querySelector('h2');
    if (t) t.focus({ preventScroll: true });
  };

  const openSheet = (view, from) => {
    build();
    opener = from || document.activeElement;
    if (!sheet.open) sheet.showModal();
    show(view);
  };

  const closeSheet = () => { if (sheet.open) sheet.close(); };

  const copy = async btn => {
    const input = sheet.querySelector('.addr');
    const status = sheet.querySelector('[role="status"]');
    let ok = false;
    try { await navigator.clipboard.writeText(EMAIL); ok = true; } catch (_) {
      try { input.focus(); input.select(); ok = document.execCommand('copy'); } catch (__) { ok = false; }
    }
    if (ok) {
      btn.textContent = 'Copied'; btn.dataset.state = 'done';
      if (status) status.textContent = 'Email address copied';
      const n = ++copied;
      setTimeout(() => { if (n === copied && btn.isConnected) { btn.textContent = 'Copy'; delete btn.dataset.state; } }, 2000);
    } else {
      input.focus(); input.select();
      if (status) status.textContent = 'Email address selected. Copy it with your keyboard.';
    }
  };

  // While the panel is open, nothing underneath hears an input. These listeners are registered before the page's
  // own, on window in the capture phase, so they run first, act for the panel, and stop the event there.
  // Default actions (focus moving, a link opening, Escape closing the dialog) still happen.
  const INPUTS = ['keydown', 'keyup', 'keypress', 'beforeinput', 'input', 'wheel', 'pointerdown', 'pointermove', 'pointerup', 'pointercancel', 'pointerover', 'pointerout',
    'mousedown', 'mousemove', 'mouseup', 'mouseover', 'mouseout', 'touchstart', 'touchmove', 'touchend', 'touchcancel', 'click', 'auxclick', 'dblclick', 'contextmenu', 'focusin', 'focusout'];
  const onPanelInput = e => {
    if (!sheet.open) return;
    e.stopImmediatePropagation();
    if (e.type === 'wheel' || e.type === 'touchmove') {
      if (sheet.scrollHeight <= sheet.clientHeight + 1) e.preventDefault();
      return;
    }
    if (e.type !== 'click') return;
    const path = e.composedPath();
    if (path[0] === sheet) {
      // A press on the backdrop: the dialog is its own target outside its box.
      const r = sheet.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) closeSheet();
      return;
    }
    const act = path.find(n => n && n.dataset && n.dataset.act);
    if (!act) return;
    const a = act.dataset.act;
    if (a === 'close') closeSheet();
    else if (a === 'copy') copy(act);
    else if (a === 'talk') show('talk');
  };

  for (const type of INPUTS) window.addEventListener(type, onPanelInput, { capture: true, passive: false });
  window.addEventListener('click', onClick, true);

  // Watch from the start, while the page is still being parsed. The parser hands mutations over before it runs
  // each script, so a header written in the HTML is upgraded before the page's own code first reads it (the hero's
  // entrance takes its list of links once, as its module starts).
  addStyle();
  observer.observe(document.documentElement, { childList: true, subtree: true });
  if (document.body) upgrade();

  // For the staging checks only: what this script did to the page.
  window.__staging = { page: PAGE, review: REVIEW, to, open: () => sheet.open, view: () => sheet.dataset && sheet.dataset.view };
})();
