/* Staging only. Joins the three pages of the site, gives them one header, and adds the Let's chat panel and the
   phone menu. site/tools/assemble.mjs injects this file right after each page's <meta charset>, so its window
   listeners register before the page's own. It never changes a page's file, only a few known controls at run time
   (the assembler alone points each page's packed Outfit at the shared font file).
   Removed at launch, when each page wires its own joins and the shared header replaces the stand-ins. */
(() => {
  'use strict';
  const me = document.currentScript;
  const PAGE = (me && me.dataset.page) || '';
  const KIT = me ? new URL('.', me.src).href : '';
  const ROOT = '/';
  const QS = new URLSearchParams(location.search);
  const REVIEW = QS.has('review');
  // The Let's chat panel and the phone menu the site uses, named on this script's line by the assembler (site.json
  // "pick"). Another take named in the address (talk=a|b, menu=a|b; s for the first build's plain stand-in) rides
  // along every join, like the review flag.
  const isTake = v => v === 'a' || v === 'b' || v === 's';
  const PICK = {};
  for (const k of ['talk', 'menu']) { const v = me && me.dataset[k]; PICK[k] = isTake(v) ? v : 's'; }
  const TAKE = {};
  for (const k of ['talk', 'menu']) { const v = QS.get(k); if (isTake(v)) TAKE[k] = v; }
  const KEEP = [REVIEW ? 'review' : '', ...Object.keys(TAKE).map(k => k + '=' + TAKE[k])].filter(Boolean).join('&');
  const EMAIL = 'danialendrawes@gmail.com';
  // Dan's own, sent 12-04: the email and the LinkedIn address to show on the site.
  const LINKEDIN = 'https://www.linkedin.com/in/danialend/';
  const LINKEDIN_SHORT = 'in/danialend';
  // Dan's resume, the public one-page PDF he approved for the site (12-04, 8:58 PM ET), at the site's root.
  const RESUME = ROOT + 'Danial-Endrawes-Resume.pdf';

  // Where each page sits in the tree, from the site's root.
  const PATHS = { journey: '', 'case-studies': 'case-studies/', work: 'work/', projects: 'projects/', about: 'about/' };
  // Work's own addresses: the crossroads has none, a road is #print, #video, #motion or #screen, and a piece is
  // #<road>/<part id> (Work's address.js). A join to a piece opens it straight away.
  // Arrived from a page of the staging site (a header link, the mark, the menu, a hand-off or Back, or the page itself
  // started over from its own header), rather than a first visit, a reload or the preview's front page handing over.
  // Each site page marks the tab as it starts (SEEN, in sessionStorage) and the preview's front page clears the mark
  // as it hands over, so the mark alone says "came from the site" in the artifact viewer, which serves every page with
  // no-referrer: there the referrer is empty and the Navigation API's from.url reads null (Dan, 12-07: "the journey
  // still replays the intro"). Elsewhere the Navigation API says where from, or the referrer does.
  const SEEN = 'stg-site';
  const ACT = (() => { try { return (window.navigation && navigation.activation) || null; } catch (_) { return null; } })();
  const seen = (() => { try { return sessionStorage.getItem(SEEN) === '1'; } catch (_) { return null; } })();
  // The site's three pages, wherever the site sits (the preview's /site/, the domain's root). Only these count as the
  // site's own: the 404, which any other address shows, sends a first visit on to the journey's loader.
  const SITE_PAGES = (() => { try { const r = new URL(ROOT, location.href); return Object.values(PATHS).map(p => new URL(p, r).pathname); } catch (_) { return []; } })();
  const onSite = u => u.origin === location.origin && (SITE_PAGES.includes(u.pathname) || /^\/(case-studies|work)\//.test(u.pathname));
  const FROM_SITE = (() => {
    try {
      const nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
      if (ACT ? ACT.navigationType === 'reload' : nav && nav.type === 'reload') return false;
      if (seen) return true;
      if (ACT && ACT.from) {
        if (ACT.from.url) return onSite(new URL(ACT.from.url));
        // An address hidden by no-referrer and no storage to ask: a push or Back from a page of this origin is the
        // site's own (the front page hands over with a replace).
        return seen === null && (ACT.navigationType === 'push' || ACT.navigationType === 'traverse');
      }
      const r = document.referrer ? new URL(document.referrer) : null;
      return !!r && onSite(r);
    } catch (_) { return false; }
  })();
  try { sessionStorage.setItem(SEEN, '1'); } catch (_) { /* no storage: the Navigation API or the referrer decides */ }

  // Back on the journey from another page: no loader and no entrance (Dan, 12-03). From the first paint the hero's own
  // skip-loader class hides the loader and the header shows at once, so the mark holds still through the fade; the map
  // reads skip-loader in its head and paints the words in place at once (so this script stays right after the meta
  // charset). The hero's picture waits unseen until the hero is ready; that moment (it sets window.__ready) the kit
  // ends the loader and entrance through the hero's own handle, __hero.entrance(null), if the hero hasn't itself,
  // and the picture fades in.
  if (PAGE === 'journey' && FROM_SITE) {
    const root = document.documentElement;
    root.classList.add('skip-loader', 'stg-back', 'stg-back-wait');
    const show = () => root.classList.remove('stg-back-wait');
    let readyValue;
    try {
      Object.defineProperty(window, '__ready', { configurable: true, enumerable: true, get: () => readyValue, set: v => {
        readyValue = v;
        if (!v) return;
        try { if (window.__hero && window.__hero.loading) window.__hero.entrance(null); } catch (_) { /* the hero carries on as on a first visit, its loader hidden */ }
        show();
      } });
    } catch (_) { show(); }
    // Whatever happens, the hero is never left hidden.
    setTimeout(show, 4000);
  }

  const to = (page, hash = '') => ROOT + PATHS[page] + (KEEP ? '?' + KEEP : '') + hash;
  // Every case study and Work piece has a page of its own (site/tools/seo.py).
  const CASE_AT = {"hmc-website":"case-studies/hmc-website-redesign/","hmc-report":"case-studies/hmc-annual-report/","oneburlington":"case-studies/oneburlington-logo-redesign/"}, PART_AT = {"micromobility-1":"work/print/micromobility-safety-poster/","sdu-1":"work/screen/safety-drives-us-website/","melanoma-1":"work/print/melanoma-canada-booklet/","bosch-1":"work/print/bosch-rexroth-calendar/","nelson-murdock-1":"work/print/nelson-murdock-logo/","nelson-murdock-2":"work/screen/nelson-murdock-web-page/","nelson-murdock-3":"work/screen/nelson-murdock-linkedin-kit/","nelson-murdock-4":"work/screen/nelson-murdock-email/","galaxy-bites-1":"work/print/galaxy-bites-logo/","galaxy-bites-2":"work/motion/galaxy-bites-logo-animation/","magdalena-1":"work/print/magdalena-mockups/","magdalena-2":"work/motion/magdalena-logo-animation/","imaginable-1":"work/print/imaginable-mockups/","imaginable-2":"work/motion/imaginable-logo-animation/","spill-the-beans-1":"work/screen/spill-the-beans-app/","cs-hmc-website-1":"work/screen/hmc-website/","cs-hmc-report-1":"work/print/hmc-annual-report/","cs-oneburlington-1":"work/print/oneburlington-logo/","cs-oneburlington-2":"work/motion/oneburlington-logo-animation/","holding-1":"work/screen/under-construction-page/","hmc-antiracism-1":"work/screen/hmc-anti-racism-website/","launch-video-1":"work/video/portfolio-launch-video/"};
  const toCase = id => ROOT + (CASE_AT[id] || PATHS['case-studies']) + (KEEP ? '?' + KEEP : '');
  const toPiece = at => ROOT + (PART_AT[at.split('/')[1]] || PATHS.work) + (KEEP ? '?' + KEEP : '');

  // The map's hand-offs, by stop. Case ids are the hashes the trench routes on.
  const CASE = id => ({ kind: 'case', id });
  const WORK = at => ({ kind: 'work', at });
  const CARD = { laurier: null, hmc1: WORK('screen/sdu-1'), mohawk: WORK('screen/spill-the-beans-1'), hmc2: CASE('hmc-report'), interkom: WORK('print/melanoma-1'), lennard: null };
  // Chests, by the map's own hook: the open piece popup carries data-chest, its hoard's id (from bf8be99). Without it,
  // by the first line of .pop-k, where the piece is from. Since c5e1236 the Interkom chest holds the Bosch Rexroth
  // calendar, HMC, again the anti-racism movement website and HMC Connections the Micromobility poster; since the
  // takedown (site/takedown.json) the Laurier chest holds Galaxy Bites and the Lennard chest Nelson & Murdock.
  const CHEST = { 'hoard-laurier': WORK('print/galaxy-bites-1'), 'hoard-hmc1': WORK('print/micromobility-1'), 'hoard-hmc2': WORK('screen/hmc-antiracism-1'), 'hoard-interkom': WORK('print/bosch-1'), 'hoard-lennard': WORK('screen/nelson-murdock-2') };
  const CHEST_FROM = { 'Mohawk, 2021': WORK('print/galaxy-bites-1'), 'HMC Connections': WORK('print/micromobility-1'), 'HMC, again': WORK('screen/hmc-antiracism-1'), 'Interkom': WORK('print/bosch-1'), 'Practice brief, 2023': WORK('screen/nelson-murdock-2') };
  const WORDS = { case: 'See the case study', work: 'See it in Work' };
  const hrefFor = t => (t.kind === 'case' ? toCase(t.id) : toPiece(t.at));
  // Work's jobs that have a case study, by the title the opened piece shows.
  const WORK_CASES = { 'hmc website redesign': 'hmc-website', 'hmc 2020/21 annual report': 'hmc-report', 'oneburlington logo redesign': 'oneburlington' };
  const norm = s => (s || '').replace(/[‘’]/g, "'").replace(/\s+/g, ' ').trim().toLowerCase();

  const css = `
@font-face { font-family: "Staging Outfit"; src: url("${KIT}fonts/outfit-latin-wght-normal.woff2") format("woff2"); font-weight: 100 900; font-display: swap; }
@media (max-width: 719px) { .stg-wide { display: none !important; } }
a.stg-a, a.hero-mark[data-stg] { color: inherit; text-decoration: none; }
.stg-btn { -webkit-appearance: none; appearance: none; background: none; border: 0; border-radius: 0; padding: 0; margin: 0; font: inherit; letter-spacing: inherit; text-transform: inherit; color: inherit; line-height: inherit; text-align: inherit; cursor: pointer; }

/* The single header. Each page's own header element stays where its page puts it in the document (so the hero's
   entrance and each page's stacking still apply), and all three take one look and one place: the hero's.
   64 px in and 32 down; 40 in under 1200 wide; on a phone 16 in and down with the 32 px mark, showing the page
   you are on and Menu. Short windows held sideways (under 680 tall) keep the 32 px mark 16 down, as the hero does.
   The right side counts from the window's edge, not from the page's: on Windows a scroll bar takes room from the page (100vw
   has it, 100% doesn't), so on the pages that scroll the words stood further left than on the ones that don't, and slid
   there and back between pages (Dan, 12-28). Where a page's own right edge stands under the header's, it counts the same way. */
:root { --stg-g: 64px; --stg-t: 32px; --stg-m: 44px; --stg-gap: 36px; }
@media (max-width: 1199px) { :root { --stg-g: 40px; } }
@media (max-height: 679px) and (orientation: landscape) { :root { --stg-t: 16px; --stg-m: 32px; } }
@media (max-width: 719px) { :root { --stg-g: 16px; --stg-t: 16px; --stg-m: 32px; --stg-gap: 20px; } }
/* From a tablet to a small laptop the header has room for six words only when Current projects is just Projects. The link
   keeps its whole name for screen readers. */
@media (min-width: 720px) and (max-width: 899px) { :root { --stg-gap: 24px; } .stg-cur { display: none; } }
/* A page that scrolls has the slim bar Case studies has: a wide one would touch the header in a narrow window. */
@media (hover: hover) and (pointer: fine) { html { scrollbar-width: thin; scrollbar-color: #4A4541 transparent; } body { scrollbar-color: auto; } }
[data-stg-head] { position: absolute !important; inset: var(--stg-t) calc(max(var(--stg-g), env(safe-area-inset-right, 0px)) - 100vw + 100%) auto max(var(--stg-g), env(safe-area-inset-left, 0px)) !important;
  height: var(--stg-m) !important; min-height: 0 !important; max-height: none !important; margin: 0 !important; padding: 0 !important; box-sizing: border-box !important;
  display: flex !important; justify-content: space-between !important; align-items: center !important; gap: 0 !important; }
[data-stg-mark] { position: relative !important; display: block !important; flex: none !important; box-sizing: content-box !important; width: auto !important; height: var(--stg-m) !important;
  min-width: 0 !important; min-height: 0 !important; margin: 0 !important; padding: 0 !important; border: 0 !important; border-radius: 0 !important; background: none !important; line-height: 0 !important; cursor: pointer; }
[data-stg-mark] svg { display: block !important; width: auto !important; height: 100% !important; }
[data-stg-links] { display: flex !important; align-items: center !important; gap: var(--stg-gap) !important; margin: 0 !important; padding: 0 !important; }
[data-stg-links] > :is(a, button) { position: relative !important; display: block !important; flex: none !important; box-sizing: content-box !important; width: auto !important; height: auto !important;
  min-width: 0 !important; min-height: 0 !important; margin: -8px 0 !important; padding: 8px 0 !important; border: 0 !important; border-radius: 0 !important; background: none !important;
  font: 300 13px/1.2 Outfit, "Staging Outfit", system-ui, sans-serif !important; letter-spacing: .12em !important; text-transform: uppercase !important; text-decoration: none !important;
  text-align: left !important; white-space: nowrap !important; color: #B9B4AE !important; cursor: pointer; transition: none !important; -webkit-tap-highlight-color: transparent; }
[data-stg-links] > [aria-current] { color: #F0484F !important; }
@media (hover: hover) { [data-stg-links] > :not([aria-current]):hover { color: #F7F6F3 !important; } }
/* Finger-size press areas that leave the letters where they are: 8 px of padding above and below each word (taken back
   by its margin, so nothing moves), which makes the word itself over 24 px tall (the jury's fix 9: the phone's page
   name), and the press area 44 px or more around it. */
[data-stg-links] > :is(a, button)::after { content: ""; position: absolute; inset: -7px -8px; }
[data-stg-mark]::after { content: ""; position: absolute; inset: -6px; }
html body [data-stg-head] :is([data-stg-mark], [data-stg-links] > *):focus-visible { outline: 2px solid #F0484F !important; outline-offset: 2px !important; }
@media (max-width: 719px) { [data-stg-links] > .stg-wide { display: none !important; } }
@media (min-width: 720px) { [data-stg-links] > .stg-narrow { display: none !important; } }
/* Menu on a phone is a hamburger (Dan, 12-03): three 1.5 px lines in a 20 x 14 box, in the words' grey, Paper under a
   pointer, with a 44 x 44 press area. The lines sit 6 px apart at the same quarter pixel, so every screen draws them
   alike. The open menu draws it again in place and turns it into an X, and back as it closes; meanwhile this one
   hides (stg-under) so the two never show at once. Its name stays Menu. */
[data-stg-links] > .stg-burger-btn { line-height: 0 !important; }
[data-stg-links] > .stg-burger-btn::after { inset: -7px -12px !important; }
[data-stg-links] .stg-burger { position: relative !important; display: block !important; width: 20px !important; height: 14px !important; margin: 0 !important; padding: 0 !important; }
[data-stg-links] .stg-burger i { position: absolute !important; left: 0 !important; top: .25px !important; width: 20px !important; height: 1.5px !important; margin: 0 !important;
  border-radius: 1px !important; background: currentColor !important; }
[data-stg-links] .stg-burger i:nth-child(2) { top: 6.25px !important; }
[data-stg-links] .stg-burger i:nth-child(3) { top: 12.25px !important; }
html body [data-stg-links] > .stg-under { visibility: hidden !important; }
/* The header answers a pointer (the jury's fix 1, Dan's yes on 12-08): a red rule draws in under a link's word as
   it turns Paper, and the mark's D and G part 2 px. Only for a real pointer, so nothing stays lit after a tap; the
   page you are on keeps its red word and no rule. ::after is the press area, so the rule is ::before. */
[data-stg-links] > :is(a, button):not(.stg-burger-btn)::before { content: "" !important; position: absolute !important; left: 0 !important; right: .12em !important;
  top: auto !important; bottom: 2px !important; width: auto !important; height: 1.5px !important; margin: 0 !important; padding: 0 !important; border: 0 !important;
  border-radius: 1px !important; background: #F0484F !important; opacity: 1 !important; transform: scaleX(0) !important; transform-origin: 0 50% !important;
  pointer-events: none !important; transition: transform .28s cubic-bezier(.2, .8, .2, 1) !important; }
/* The parting uses translate, never transform: the journey moves the mark's paths with transform as its hero enters,
   and a transition there would slow its letters' drop and rise. */
[data-stg-mark] svg > path { transition: translate .3s cubic-bezier(.2, .8, .2, 1); }
@media (hover: hover) and (pointer: fine) {
  [data-stg-links] > :is(a, button):not([aria-current]):not(.stg-burger-btn):hover::before { transform: scaleX(1) !important; }
  /* In the mark's own units: 36 of its 797 tall is 2 px at the 44 px mark. The D is drawn last. */
  [data-stg-mark]:hover svg > path:last-child { translate: -36px 0; }
  [data-stg-mark]:hover svg > path:not(:last-child) { translate: 36px 0; }
}
@media (prefers-reduced-motion: reduce) { [data-stg-links] > :is(a, button)::before, [data-stg-mark] svg > path { transition: none !important; } }
/* Skip to content (the jury's fix 6): the first stop for the keyboard, out of sight until it has focus. */
.stg-skip { position: fixed !important; z-index: 2147483000 !important; left: max(16px, env(safe-area-inset-left, 0px)) !important; top: 12px !important;
  transform: translateY(calc(-100% - 24px)) !important; margin: 0 !important; padding: 11px 18px !important; border-radius: 999px !important; background: #F7F6F3 !important;
  color: #151314 !important; font: 700 14px/1.2 Outfit, "Staging Outfit", system-ui, sans-serif !important; letter-spacing: 0 !important; text-transform: none !important;
  text-decoration: none !important; white-space: nowrap !important; }
.stg-skip:focus { left: var(--stg-skip-x, max(16px, env(safe-area-inset-left, 0px))) !important; top: var(--stg-skip-y, 12px) !important;
  transform: none !important; outline: 2px solid #F0484F !important; outline-offset: 2px !important; }
.stg-sr { position: absolute !important; width: 1px !important; height: 1px !important; margin: -1px !important; padding: 0 !important; border: 0 !important;
  overflow: hidden !important; clip: rect(0 0 0 0) !important; white-space: nowrap !important; }
/* The hero hides its header's links until its entrance raises them; Menu is a button, so it is named here. */
@media (scripting: enabled) and (prefers-reduced-motion: no-preference) { .hero.is-entering [data-stg-links] > button { visibility: hidden; } }

/* Moving between pages: a short fade through Ink while the header holds still (the mark, and since build 45 the
   words beside it: the jury's fix 7). Both pages opt in. Browsers without view transitions between pages (Firefox
   and Samsung Internet today) simply load the next page, and so does reduced motion. Each part holds only where the
   visitor sees it on both pages (holdMark, below); where only one page shows it, it fades with that page. The words
   cross-fade in place, so the red one moves to the page you are going to and the rest stay put; on a phone the
   page's name changes beside Menu without stretching (the row keeps its height and its right edge). */
@media (prefers-reduced-motion: no-preference) { @view-transition { navigation: auto; } }
::view-transition { background: #151314; }
::view-transition-old(root), ::view-transition-new(root) { mix-blend-mode: normal; }
::view-transition-old(root), ::view-transition-old(stg-mark):only-child { animation: stg-vt-out 140ms cubic-bezier(.4, 0, 1, 1) both; }
::view-transition-new(root), ::view-transition-new(stg-mark):only-child { animation: stg-vt-in 240ms cubic-bezier(0, 0, .2, 1) 120ms both; }
::view-transition-group(stg-mark) { animation-duration: 360ms; }
html.stg-vt-wait::view-transition-old(stg-mark):only-child { animation: stg-vt-hold 1500ms linear both; }
@keyframes stg-vt-out { to { opacity: 0; } }
@keyframes stg-vt-in { from { opacity: 0; } }
@keyframes stg-vt-hold { from, to { opacity: 1; } }
[data-stg-mark].stg-vt { view-transition-name: stg-mark; }
[data-stg-links].stg-vt { view-transition-name: stg-links; }
::view-transition-group(stg-links) { animation-duration: 360ms; }
::view-transition-old(stg-links), ::view-transition-new(stg-links) { inline-size: auto; block-size: 100%; inset-inline: auto 0; }
::view-transition-old(stg-links):only-child { animation: stg-vt-out 140ms cubic-bezier(.4, 0, 1, 1) both; }
::view-transition-new(stg-links):only-child { animation: stg-vt-in 240ms cubic-bezier(0, 0, .2, 1) 120ms both; }
html.stg-vt-wait::view-transition-old(stg-links):only-child { animation: stg-vt-hold 1500ms linear both; }
/* Handing over (the jury's fix 7): the journey's X or compass, carried onto the next page, solid over the page fade
   from its first frame, then flown onto the page's own (hidden until it lands). */
.stg-hand { position: fixed !important; z-index: 2147482500 !important; margin: 0 !important; padding: 0 !important; border: 0 !important;
  pointer-events: none !important; transform-origin: 0 0 !important; view-transition-name: stg-hand; }
.stg-hand > svg { display: block !important; width: 100% !important; height: 100% !important; overflow: visible !important; }
::view-transition-group(stg-hand), ::view-transition-new(stg-hand):only-child { animation: none; }
html.stg-hand-x svg.a-x, html.stg-hand-compass button.w-compass[data-compass] { visibility: hidden !important; }
${PAGE === 'journey' ? `
/* Back on the journey from another page (stg-back): the loader stays hidden and the header shows at once. The map
   paints the name, the intro, the pill, the crafts and Pause in place from the first frame too (the jury's second
   look, item 2); only the hero's picture waits unseen until it is drawn, then fades in. The map holds its trail and
   the picture's callouts itself. */
html.stg-back .hero.is-entering :is(.hero-mark, .hero-links a, [data-stg-links] > button) { visibility: visible !important; }
html.stg-back .hero > :is(.hero-art, .hero-box) { transition: opacity 280ms cubic-bezier(0, 0, .2, 1); }
html.stg-back-wait .hero > :is(.hero-art, .hero-box) { opacity: 0 !important; transition: none !important; }
/* The map's Preview only switch was for reviewing the map on its own; it is hidden here as it goes at launch, so
   Depth stays on (its default) and the map lays out its cards as it does without the switch. */
.jm-review { display: none !important; }
` : ''}`;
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

  // The links to Current projects and About, after the page's own link to Work.
  const nowLink = model => { const n = cloneLink(model, '', 'go', to('projects')); n.removeAttribute('aria-haspopup'); n.setAttribute('aria-label', "Current projects"); n.innerHTML = '<span class="stg-cur">Current </span>projects'; return n; };
  const aboutLink = model => { const n = cloneLink(model, 'About', 'go', to('about')); n.removeAttribute('aria-haspopup'); n.setAttribute('aria-label', "About Danial Endrawes"); return n; };

  // The single header: marks a page's header, its mark and its list of links for the shared look (see css), names
  // them the same on every page, and leaves only the page you are on and Menu on a phone. Returns Menu, made here
  // when the page has none.
  const unify = (head, mk, nav) => {
    head.dataset.stgHead = ''; nav.dataset.stgLinks = '';
    if (mk) { mk.dataset.stgMark = ''; mk.setAttribute('aria-label', 'Danial Endrawes, home'); }
    nav.setAttribute('aria-label', 'Main');
    let menu = null;
    for (const el of nav.children) {
      if (el.dataset.stg === 'menu') { menu = el; el.classList.add('stg-narrow'); el.classList.remove('stg-wide'); }
      else if (!el.hasAttribute('aria-current')) el.classList.add('stg-wide');
    }
    if (!menu) {
      menu = document.createElement('button');
      menu.type = 'button';
      menu.className = 'stg-btn stg-narrow';
      menu.setAttribute('aria-haspopup', 'dialog');
      mark(menu, 'menu');
      nav.appendChild(menu);
    }
    burger(menu);
    return menu;
  };
  // Menu as a hamburger: three lines, named Menu for screen readers (and for the checks, which find it by name).
  const BURGER = '<span class="stg-burger" aria-hidden="true"><i></i><i></i><i></i></span>';
  const burger = btn => {
    if (btn.querySelector('.stg-burger')) return;
    btn.classList.add('stg-burger-btn');
    btn.innerHTML = `${BURGER}<span class="stg-sr">Menu</span>`;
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
        const now = nowLink(wk), ab = aboutLink(wk);
        home.after(cs, wk, now, ab);
        contact.setAttribute('role', 'button');
        const menu = unify(nav.closest('.hero-nav') || nav.parentElement, (nav.parentElement || root).querySelector('a.hero-mark') || mk, nav);
        // The hero's entrance takes its list of links as its module starts (after this upgrade, which runs while the
        // page is parsed) and has rise timings for two: Journey gets the first, Case studies the second, and Work and
        // Contact none (their transform is left alone). So Work, Contact and Menu ride with Case studies: Journey
        // rises first, then the rest together. On a phone that is Journey, then Menu.
        follow(cs, wk); follow(cs, now); follow(cs, ab); follow(cs, contact); follow(cs, menu);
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
      // The map sets data-chest just after filling the popup, in the same task; this runs after it (a microtask).
      const hook = b.closest('[data-chest]');
      const pop = b.parentElement;
      const k = pop && pop.querySelector('.pop-k');
      const name = k && k.firstChild ? k.firstChild.textContent.trim() : '';
      const t = hook ? CHEST[hook.dataset.chest] : CHEST_FROM[name];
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
        else if (w === 'RESUME') mark(b, 'out', { stgHref: RESUME });
      }
      mark(ft, 'nav');
    }
  };

  // The entrance raises each link from under the row by its own distance: the row's bottom less the link's top, plus
  // 6 px, measured with nothing moved (a link that is not shown measures its top as 0). A link riding on another's
  // timing keeps its own distance, so Menu on a phone rises as Journey does, while the hidden Case studies it rides
  // on would have come from further down.
  const follow = (from, to) => {
    const nav = from.parentElement;
    const drop = el => {
      const nb = nav.getBoundingClientRect();
      return el.offsetParent === null ? nb.bottom + 6 : nb.height - (el.offsetTop - nav.offsetTop) + 6;
    };
    const copy = () => {
      const t = from.style.transform;
      const m = /^translateY\((-?[\d.]+)px\)$/.exec(t);
      let next = t;
      if (m) {
        const a = drop(from), b = drop(to);
        if (a > 0 && to.offsetParent !== null) next = `translateY(${(parseFloat(m[1]) * b / a).toFixed(3)}px)`;
      }
      if (to.style.transform !== next) to.style.transform = next;
    };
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
        if (w === 'Work') n.after(nowLink(n), aboutLink(n));
      }
      const head = links.closest('.hdr');
      const mk = head && head.querySelector('.hdr-mark');
      if (head && mk) unify(head, mk, links);
      mark(links, 'nav');
    }
    for (const b of root.querySelectorAll('button.a-stub:not([data-stg])')) {
      const w = norm(b.textContent);
      if (w.startsWith('work')) mark(b, 'go', { stgHref: to('work') });
      else if (/^let's (talk|chat)\b/.test(w)) { mark(b, 'talk'); b.setAttribute('aria-haspopup', 'dialog'); }
    }
  };

  const upgradeWork = root => {
    const mk = root.querySelector('button.wk-header-mark:not([data-stg])');
    // Work draws its mark as a button; going home, it says it is a link, as the mark is on the other pages.
    if (mk) { mark(mk, 'go', { stgHref: to('journey') }); mk.setAttribute('role', 'link'); }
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
        nav.append(nowLink(model), aboutLink(model));
        const c = cloneLink(model, 'Contact', 'talk', '#');
        c.setAttribute('aria-haspopup', 'dialog'); c.setAttribute('role', 'button');
        nav.appendChild(c);
      }
      // Work marks its header's links as draft words (a dotted underline); the single header draws them plain (css).
      const head = nav.closest('.wk-header');
      const hm = head && head.querySelector('.wk-header-mark');
      if (head && hm) unify(head, hm, nav);
      mark(nav, 'nav');
    }
    for (const b of root.querySelectorAll('button.wk-case-link:not([data-stg])')) mark(b, 'case');
  };

  // Current projects and About have their links in their files; Contact, Menu and the button that opens the card come from here.
  const upgradeAbout = root => {
    const nav = root.querySelector('.ab-links:not([data-stg])');
    // The link to About is the last one in the file: before it is there, the header is still arriving.
    if (nav && nav.querySelector('a[href$="about/"]')) {
      const mk = root.querySelector('.ab-mark'), links = [...nav.querySelectorAll('a')];
      for (const a of [mk, ...links]) mark(a, 'go');
      const c = cloneLink(links[0], 'Contact', 'talk', '#');
      c.setAttribute('aria-haspopup', 'dialog'); c.setAttribute('role', 'button');
      nav.appendChild(c);
      unify(nav.closest('.ab-head'), mk, nav);
      mark(nav, 'nav');
    }
    // Only a real button is Let's chat: a pill can also be a link that leads off the site.
    for (const b of root.querySelectorAll('.go button.pill:not([data-stg])')) mark(b, 'talk');
  };

  const UPGRADE = { journey: upgradeJourney, 'case-studies': upgradeCases, work: upgradeWork, projects: upgradeAbout, about: upgradeAbout }[PAGE];
  let queued = false;
  // Skip to content: moves focus past the header to the page's first control after it that Tab reaches (on the case
  // studies' landing, Dig here: the row's buttons join the Tab order with the dig). Its own press, so the pages'
  // routes by address (case studies, Work) never see a #.
  const skip = () => {
    if (!document.body || document.querySelector('.stg-skip')) return;
    const a = document.createElement('a');
    a.className = 'stg-skip'; a.href = '#stg-content'; a.textContent = 'Skip to content';
    a.addEventListener('click', e => {
      e.preventDefault(); e.stopImmediatePropagation();
      const head = document.querySelector('[data-stg-head]');
      const after = el => !head || (!head.contains(el) && (head.compareDocumentPosition(el) & Node.DOCUMENT_POSITION_FOLLOWING));
      const t = [...document.querySelectorAll('a[href], button:not([disabled]), input:not([type=hidden]), select, textarea, [tabindex]:not([tabindex="-1"])')]
        .find(el => el !== a && el.tabIndex >= 0 && after(el) && el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden' && !el.closest('[inert], [aria-hidden="true"], dialog:not([open])'));
      if (t) t.focus();
    });
    // Where it shows: in the header row's empty middle, level with the mark, so it covers neither the mark nor a word
    // (Dan, 12-08: at the top left it lay over the mark). The window's centre when that is clear by 24 px each side,
    // else the middle of the gap; where the gap is too narrow (small phones), just under the mark. Measured as it takes
    // focus, so it follows whichever header is showing; hidden, it keeps its place above the window.
    const place = () => {
      const shown = e => e.getClientRects().length && getComputedStyle(e).visibility === 'visible';
      const inView = r => r.width && r.height && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
      const m = [...document.querySelectorAll('[data-stg-mark]')].find(e => shown(e) && inView(e.getBoundingClientRect()));
      if (!m) { a.style.removeProperty('--stg-skip-x'); a.style.removeProperty('--stg-skip-y'); return; }
      const mr = m.getBoundingClientRect(), w = a.offsetWidth, h = a.offsetHeight, room = 24;
      const words = [...document.querySelectorAll('[data-stg-links] > *')].filter(shown).map(e => e.getBoundingClientRect()).filter(inView);
      const right = words.length ? Math.min(...words.map(r => r.left)) : innerWidth;
      let x = (innerWidth - w) / 2, y = mr.top + (mr.height - h) / 2;
      if (x < mr.right + room || x + w > right - room) x = right - mr.right >= w + 2 * room ? mr.right + (right - mr.right - w) / 2 : null;
      if (x === null) { x = mr.left; y = mr.bottom + 12; }
      a.style.setProperty('--stg-skip-x', Math.round(x) + 'px'); a.style.setProperty('--stg-skip-y', Math.round(y) + 'px');
    };
    a.addEventListener('focus', place);
    addEventListener('resize', () => { if (document.activeElement === a) place(); });
    document.body.prepend(a);
    // Case studies puts focus on its scroll area as it opens, and that area holds the header, so a first Tab would go
    // to the mark, past this link. While focus rests on such an area (not a control), Tab comes here first.
    document.addEventListener('keydown', e => {
      if (e.key !== 'Tab' || e.shiftKey || e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented) return;
      const f = document.activeElement, head = document.querySelector('[data-stg-head]');
      if (!f || f === document.body || f === a || !head || f.tabIndex >= 0 || !f.contains(head) || !a.isConnected) return;
      e.preventDefault(); a.focus();
    }, true);
  };
  const upgrade = () => { queued = false; if (UPGRADE && document.body) { UPGRADE(document); skip(); } };
  const WATCH = { journey: 'a.hero-mark,.hero-links,button.c-btn,button.pop-link,.ft-links', 'case-studies': '.hdr,.hdr-mark,.hdr-links,button.a-stub', work: '.wk-header,.wk-header-links,button.wk-header-mark,button.wk-case-link', projects: '.ab-head,.ab-links,.go button.pill', about: '.ab-head,.ab-links,.go button.pill' }[PAGE] || '*';
  // Also nodes added inside a watched element: while the page is parsed, a header arrives before its links.
  const relevant = n => n.nodeType === 1 && (n.closest(WATCH) || n.querySelector(WATCH));
  const observer = new MutationObserver(records => {
    if (queued) return;
    for (const r of records) for (const n of r.addedNodes) if (relevant(n)) { queued = true; queueMicrotask(upgrade); return; }
  });

  // ---------- Following a join ----------
  const go = url => {
    const next = new URL(url, location.href);
    // The page you are on again (Journey or the mark on the journey): start it over by a replace, not a reload. The
    // new page then reads as arrived from the site, as a link to its own address does, so the journey skips its
    // loader (Dan, 12-06), it starts at the top, and the history gains no entry.
    if (next.href === location.href) location.replace(next.href);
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
      go(toCase(id));
    }
  };

  // ---------- The Let's chat panel and the phone menu ----------
  // One modal dialog with two views, talk and menu, each in the take PICK names unless the address names another.
  // talk=a|b and menu=a|b in the address try the other sketches (s is the first build's plain stand-in):
  //   talk A  your card, handed over from Contact: a paper card under the link (a sheet from the bottom on phones)
  //   talk B  full screen: Ink over the page, the address set big (press it to copy), Close where Contact was
  //   menu A  a sheet that drops under the header: the three pages and a Let's chat button
  //   menu B  a full-screen index: the three pages set big and numbered, the email and LinkedIn at the bottom
  // The sketches redraw the header's mark (and on phones the page's name) exactly where the page has them, so the
  // header seems to stay put while the panel opens over it.
  const MARK = '<svg viewBox="0 0 1080 797.3" aria-hidden="true" focusable="false"><path class="g" d="M1078.2 361.1L1068.7 361.1L967.5 361.1L947.1 361.1L931.6 361.1L780.5 361.1L780.5 503.8L911.6 503.8C871.7 591.1 783.6 651.7 681.4 651.7C541.4 651.7 427.6 537.3 428.3 397.3C428.4 375.9 431.2 355 436.3 335.2C436.7 333.8 436.6 332.5 436.2 331.2C418.1 281.3 380.7 240.7 333 218.4C329.7 216.9 325.7 218.3 324.1 221.6C297.6 274.9 282.7 335 282.7 398.6C282.7 618.9 462.7 798.2 683 797.3C902.4 796.4 1080 618.3 1080 398.6C1080 386 1079.4 373.4 1078.2 361.1Z"/><path class="g" d="M596.1 85.3C614.4 103.7 631 123.4 645.8 144.4C647.2 146.5 649.6 147.6 652.1 147.3C661.7 146.2 671.5 145.6 681.4 145.6C771.7 145.6 851 193 895.8 264.3L1024.1 195.1C954.6 78.3 827.1 0 681.4 0C631.9 0 584.6 9 540.9 25.5C535.8 27.4 534.9 34.2 539.3 37.3C559.4 51.6 578.4 67.6 596.1 85.3Z"/><path class="d" d="M368 712C345.6 689.7 325.9 665.3 309 639.1C307.5 636.7 304.6 635.6 301.9 636.2C284.9 639.9 267.3 641.9 249.2 641.9L184.1 641.9L184.1 155.4L247 155.4C382 155.4 493.7 265.9 492.5 401C492.3 422.2 489.3 442.9 484 462.5C483.7 463.8 483.7 465.2 484.1 466.5C505.9 529.7 557.3 579.2 621.7 598.5C624.7 599.4 627.9 598.1 629.5 595.4C662.5 537.3 681.4 470.1 681.4 398.4C681.2 177.9 500.7 0 280.2 0L0 0L0 797.3L282.7 797.3C332.1 797.3 379.5 788.3 423.2 771.8C428.2 769.9 429.1 763.1 424.7 760C404.6 745.7 385.7 729.7 368 712Z"/></svg>';
  const FONT = 'Outfit, "Staging Outfit", system-ui, sans-serif';
  const EASE = 'cubic-bezier(.2, .8, .2, 1)';
  const sheetCss = `
:host { all: initial; }
/* A page's own --g and --d reach in here (About's --g is its gutter, which turned the mark's G black in its phone menu),
   so the mark's two colours are set again. */
dialog { --g: #F7F6F3; --d: #C0262E; }
dialog { box-sizing: border-box; width: min(440px, calc(100vw - 32px)); max-width: none; max-height: calc(100dvh - 32px); margin: auto; padding: 32px; overflow: auto; overscroll-behavior: contain;
  border: 1px solid #2E2B29; border-radius: 16px; background: #151314; color: #F7F6F3;
  font: 300 16px/1.5 ${FONT}; -webkit-font-smoothing: antialiased; }
dialog::backdrop { background: rgba(21, 19, 20, .7); }
@media (prefers-reduced-motion: no-preference) { dialog[open] { animation: stg-in .15s ease-out; } }
@keyframes stg-in { from { opacity: 0; } to { opacity: 1; } }
@media (max-width: 719px) { dialog { padding: 20px; } }
* { box-sizing: border-box; }
h2 { margin: 0 56px 24px 0; font: 600 28px/1.15 ${FONT}; letter-spacing: -.01em; color: #F7F6F3; outline: none; }
.k { margin: 0 0 6px; font-size: 13px; font-weight: 300; line-height: 1.2; letter-spacing: .12em; text-transform: uppercase; color: #B9B4AE; }
.row + .row { margin-top: 20px; padding-top: 20px; border-top: 1px solid #2E2B29; }
.v { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; min-height: 44px; }
.addr { flex: 1 1 200px; min-width: 0; padding: 0; margin: 0; border: 0; background: none; color: #F7F6F3; font: 400 18px/1.3 ${FONT}; outline: none; text-overflow: ellipsis; }
.addr::selection, .addr *::selection { background: #F0484F; color: #F7F6F3; }
button, a { font: inherit; color: inherit; -webkit-tap-highlight-color: transparent; }
.pill { display: inline-flex; align-items: center; justify-content: center; min-width: 96px; height: 44px; padding: 0 20px; border: 1px solid #4A4541; border-radius: 999px; background: none; cursor: pointer; font-weight: 500; font-size: 15px; color: #F7F6F3; }
.pill[data-state="done"] { border-color: #F7F6F3; }
.link { display: inline-flex; align-items: center; gap: 8px; min-height: 44px; font-size: 18px; font-weight: 400; text-decoration: none; }
.link svg { width: 14px; height: 14px; flex: none; }
.x { position: absolute; top: 14px; right: 14px; width: 44px; height: 44px; border-radius: 50%; border: 1px solid #4A4541; background: none; cursor: pointer; display: grid; place-items: center; padding: 0; }
.x svg { width: 14px; height: 14px; }
ul, ol { list-style: none; margin: 0; padding: 0; }
li + li { border-top: 1px solid #2E2B29; }
.menu a, .menu button { display: flex; align-items: center; width: 100%; min-height: 56px; padding: 0; border: 0; background: none; text-align: left; text-decoration: none; cursor: pointer; font-size: 20px; font-weight: 400; color: #F7F6F3; }
.menu [aria-current] { color: #F0484F; }
@media (hover: hover) { .pill:hover, .x:hover { border-color: #F7F6F3; } .link:hover, .menu a:not([aria-current]):hover, .menu button:hover { color: #FFFFFF; } }
:focus-visible { outline: 2px solid #F0484F; outline-offset: 2px; }
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
@keyframes stg-fade { from { opacity: 0; } }
@keyframes stg-fade-out { to { opacity: 0; } }

/* ---- shared by the sketches: the header drawn again where the page has it ---- */
.g { fill: var(--g, #F7F6F3); }
.d { fill: var(--d, #C0262E); }
.rep-mark { position: absolute; z-index: 2; left: var(--mx); top: var(--my); height: var(--mh); }
.rep-mark svg { display: block; height: 100%; width: auto; }
.rep-close, .rep-page { position: absolute; z-index: 2; height: 44px; display: flex; align-items: center; padding: 0; margin: 0; border: 0; background: none;
  font: 300 var(--cf)/1.2 ${FONT}; letter-spacing: var(--cl); text-transform: uppercase; white-space: nowrap; }
/* Its press area reaches 12 px past the word, or to the sheet's edge where a scroll bar leaves less than that. */
.rep-close { top: calc(var(--cy) - 22px); right: max(0px, var(--cr) - 12px); padding: 0 min(12px, var(--cr)) 0 12px; color: #B9B4AE; cursor: pointer; }
.rep-page { top: calc(var(--py) - 22px); left: var(--px); font-size: var(--pf); letter-spacing: var(--pl); color: #F0484F; pointer-events: none; }
@media (hover: hover) { .rep-close:hover { color: #F7F6F3; } }
.rep-close:focus-visible { outline-offset: -6px; border-radius: 12px; }
/* The phone header's hamburger drawn again over itself: an X while the menu is open (x-on), a hamburger as it comes
   and goes, so it seems to turn in place. */
.burger { position: relative; display: block; width: 20px; height: 14px; }
.burger i { position: absolute; left: 0; top: .25px; width: 20px; height: 1.5px; border-radius: 1px; background: currentColor; }
.burger i:nth-child(2) { top: 6.25px; }
.burger i:nth-child(3) { top: 12.25px; }
dialog.x-on .burger i:nth-child(1) { transform: translateY(6px) rotate(45deg); }
dialog.x-on .burger i:nth-child(2) { opacity: 0; transform: scaleX(.3); }
dialog.x-on .burger i:nth-child(3) { transform: translateY(-6px) rotate(-45deg); }
@media (prefers-reduced-motion: no-preference) {
  .burger i { transition: transform .2s cubic-bezier(.4, 0, .2, 1), opacity .1s linear .08s; }
  dialog.x-on .burger i { transition: transform .32s ${EASE}, opacity .12s linear; }
}

/* ---- talk A: your card ---- */
dialog[data-take="a"][data-view="talk"] { width: 400px; max-width: calc(100vw - 24px); max-height: calc(100dvh - 24px); padding: 0; border: 0; border-radius: 14px;
  background: #F7F6F3; color: #151314; box-shadow: 0 32px 80px rgba(0, 0, 0, .55), 0 2px 10px rgba(0, 0, 0, .3); }
dialog[data-take="a"][data-view="talk"].anch { margin: 0; inset: var(--top) var(--right) auto auto; }
dialog[data-take="a"][data-view="talk"]::backdrop { background: rgba(15, 14, 14, .5); }
.card { padding: 16px 16px 24px 28px; --g: #1B1E21; --d: #C0262E; }
.card-top { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin: 0 0 26px; }
.lock { display: flex; align-items: center; gap: 10px; font-weight: 800; font-size: 15px; line-height: 1; letter-spacing: -.01em; color: #151314; }
.lock svg { display: block; height: 26px; width: auto; }
.card .x { position: static; flex: none; border: 0; color: #151314; }
.card h2 { margin: 0 12px 8px 0; font-weight: 800; font-size: 34px; line-height: 1; letter-spacing: -.02em; color: #151314; }
.card .line { margin: 0 12px 22px 0; font-size: 15px; line-height: 1.45; color: #5F666D; text-wrap: pretty; }
.crow { margin-right: 12px; padding-top: 12px; border-top: 1px solid #DDD9D1; }
.crow + .crow { margin-top: 14px; }
.card .k { margin: 0 0 2px; font-size: 11px; letter-spacing: .14em; color: #5F666D; }
.card .v { gap: 10px; flex-wrap: nowrap; }
.card .addr { flex: 1 1 auto; font: 500 17px/1.3 ${FONT}; color: #151314; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; -webkit-user-select: all; user-select: all; }
.card .pill { flex: none; min-width: 84px; height: 40px; padding: 0 16px; border-color: #151314; color: #151314; font-size: 14px; }
.card .pill[data-state="done"] { background: #151314; border-color: #151314; color: #F7F6F3; }
.card .link { font-size: 17px; font-weight: 500; color: #151314; }
.card :focus-visible { outline-color: #C0262E; }
@media (hover: hover) { .card .pill:hover { border-color: #151314; background: #151314; color: #F7F6F3; } .card .x:hover { background: #E9E6E0; } .card .link:hover { color: #C0262E; } }
@media (max-width: 719px) {
  dialog[data-take="a"][data-view="talk"] { margin: 0; inset: auto 12px calc(12px + env(safe-area-inset-bottom, 0px)) 12px; width: auto; max-width: none; }
  .card { padding: 12px 8px 20px 20px; }
  .card h2 { font-size: 30px; }
}
@media (prefers-reduced-motion: no-preference) {
  dialog[data-take="a"][data-view="talk"][open] { animation: stg-card .3s ${EASE}; transform-origin: 92% 0; }
  dialog[data-take="a"][data-view="talk"][open]::backdrop { animation: stg-fade .3s ease-out; }
  dialog[data-take="a"][data-view="talk"].out { animation: stg-card-out .16s ease-in forwards; }
  dialog[data-take="a"][data-view="talk"].out::backdrop { animation: stg-fade-out .16s ease-in forwards; }
}
@media (prefers-reduced-motion: no-preference) and (max-width: 719px) {
  dialog[data-take="a"][data-view="talk"][open] { animation: stg-sheet-up .36s ${EASE}; }
  dialog[data-take="a"][data-view="talk"].out { animation: stg-sheet-down .2s ease-in forwards; }
}
@keyframes stg-card { from { opacity: 0; transform: translateY(-12px) scale(.97); } }
@keyframes stg-card-out { to { opacity: 0; transform: translateY(-8px) scale(.98); } }
@keyframes stg-sheet-up { from { transform: translateY(calc(100% + 24px)); } }
@keyframes stg-sheet-down { to { transform: translateY(calc(100% + 24px)); } }

/* ---- talk B and menu B: full screen ---- */
dialog[data-take="b"] { width: 100%; height: 100%; max-width: none; max-height: none; margin: 0; inset: 0; padding: 0; border: 0; border-radius: 0; background: #151314; color: #F7F6F3; }
dialog[data-take="b"]::backdrop { background: transparent; }
.full { position: relative; min-height: 100%; display: flex; flex-direction: column; justify-content: center; padding: calc(var(--hh) + 24px) var(--mx) 64px; }
.full h2 { margin: 0 0 clamp(16px, 2.2vw, 28px); font-weight: 300; font-size: 13px; line-height: 1.2; letter-spacing: .12em; text-transform: uppercase; color: #F0484F; }
.big { display: block; align-self: flex-start; max-width: 100%; padding: 0; margin: 0; border: 0; background: none; text-align: left; cursor: pointer; color: #F7F6F3;
  font: 800 var(--bf, clamp(40px, 9vw, 136px))/.96 ${FONT}; letter-spacing: -.035em; }
.big .addr { display: inline; font: inherit; color: inherit; text-overflow: clip; }
.big .l { display: block; white-space: nowrap; }
.big .u { background: linear-gradient(#F0484F, #F0484F) no-repeat 0 92% / 0 .07em; transition: background-size .35s ${EASE}; }
@media (hover: hover) { .big:hover .u { background-size: 100% .07em; } }
.big:focus-visible { outline-offset: 8px; border-radius: 4px; }
.big:focus-visible .u, .big[data-state="done"] .u { background-size: 100% .07em; }
.hint { margin: clamp(24px, 3vw, 44px) 0 0; font-size: 13px; line-height: 1.2; letter-spacing: .12em; text-transform: uppercase; color: #9A948D; }
.big[data-state="done"] ~ .hint { color: #F7F6F3; }
.outs { display: flex; flex-wrap: wrap; column-gap: clamp(28px, 3vw, 40px); margin: clamp(40px, 6vw, 72px) 0 0; }
.outs .link { font-size: clamp(18px, 1.5vw, 22px); font-weight: 300; color: #B9B4AE; }
@media (hover: hover) { .outs .link:hover { color: #F7F6F3; } }
@media (prefers-reduced-motion: no-preference) {
  dialog[data-take="b"][open] { animation: stg-fade .22s ease-out; }
  dialog[data-take="b"].out { animation: stg-fade-out .16s ease-in forwards; }
  .full .rise { animation: stg-rise .6s ${EASE} both; animation-delay: calc(80ms + var(--i, 0) * 70ms); }
}
@keyframes stg-rise { from { opacity: 0; transform: translateY(28px); } }

/* ---- menu A: a sheet under the header ---- */
dialog[data-take="a"][data-view="menu"] { width: 100%; max-width: none; max-height: 100dvh; margin: 0; inset: 0 0 auto 0; padding: 0; border: 0; border-bottom: 1px solid #2E2B29; border-radius: 0; background: #151314; color: #F7F6F3; }
dialog[data-take="a"][data-view="menu"]::backdrop { background: rgba(15, 14, 14, .72); }
.mhead { position: relative; height: var(--hh); }
.mlist { padding: 0 16px; }
.mlist li, .mlist li + li { border-top: 1px solid #2E2B29; }
.mlist a { display: flex; align-items: center; min-height: 64px; font-size: 24px; font-weight: 400; line-height: 1.1; letter-spacing: -.01em; text-decoration: none; color: #F7F6F3; }
.mlist [aria-current] { color: #F0484F; }
.mfoot { padding: 16px 16px 24px; border-top: 1px solid #2E2B29; }
.mtalk { display: flex; align-items: center; justify-content: center; width: 100%; height: 52px; border: 1px solid #4A4541; border-radius: 999px; background: none; color: #F7F6F3; font-size: 16px; font-weight: 500; cursor: pointer; }
@media (hover: hover) { .mtalk:hover { border-color: #F7F6F3; } .mlist a:not([aria-current]):hover { color: #FFFFFF; } }
@media (prefers-reduced-motion: no-preference) {
  dialog[data-take="a"][data-view="menu"][open] { animation: stg-unroll .34s ${EASE}; }
  dialog[data-take="a"][data-view="menu"][open]::backdrop { animation: stg-fade .34s ease-out; }
  dialog[data-take="a"][data-view="menu"].out { animation: stg-roll .2s ease-in forwards; }
  dialog[data-take="a"][data-view="menu"].out::backdrop { animation: stg-fade-out .2s ease-in forwards; }
  .mlist li, .mfoot { animation: stg-drop .42s ${EASE} both; animation-delay: calc(40ms + var(--i, 0) * 40ms); }
}
@keyframes stg-unroll { from { clip-path: inset(0 0 calc(100% - var(--hh)) 0); } to { clip-path: inset(0 0 0 0); } }
@keyframes stg-roll { from { clip-path: inset(0 0 0 0); } to { clip-path: inset(0 0 calc(100% - var(--hh)) 0); } }
@keyframes stg-drop { from { opacity: 0; transform: translateY(-10px); } }

/* ---- menu B: a full-screen index ---- */
.ixw { position: relative; min-height: 100%; display: flex; flex-direction: column; }
.ix { padding: 8px 16px 32px; }
.ix li, .ix li + li { border: 0; overflow: hidden; }
.ix a { display: flex; align-items: baseline; gap: 12px; padding: 4px 0 6px; text-decoration: none; color: #F7F6F3; }
.ix .n { flex: none; width: 26px; font-size: 12px; font-weight: 300; line-height: 1; letter-spacing: .12em; color: #9A948D; }
.ix .w { font-size: clamp(40px, 12vw, 64px); font-weight: 800; line-height: 1.02; letter-spacing: -.035em; }
.ix [aria-current], .ix [aria-current] .n { color: #F0484F; }
@media (hover: hover) { .ix a:not([aria-current]):hover .w { color: #FFFFFF; } }
.ct { margin-top: auto; padding: 20px 16px calc(20px + env(safe-area-inset-bottom, 0px)); border-top: 1px solid #2E2B29; }
.ct .k { margin: 0 0 4px; color: #F0484F; }
.ct .v { flex-wrap: nowrap; gap: 10px; }
.ct .addr { flex: 1 1 auto; font-size: 17px; font-weight: 400; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; -webkit-user-select: all; user-select: all; }
.ct .pill { flex: none; min-width: 84px; height: 40px; padding: 0 16px; font-size: 14px; }
.ct .link { font-size: 17px; color: #B9B4AE; }
.ct .outs-v { gap: 28px; }
@media (prefers-reduced-motion: no-preference) {
  .ix a { animation: stg-up .62s ${EASE} both; animation-delay: calc(60ms + var(--i, 0) * 60ms); }
  .ct { animation: stg-fade .5s ease-out both; animation-delay: 280ms; }
}
@keyframes stg-up { from { transform: translateY(105%); } }
/* Full screen with the hamburger's X (menu B; talk B reached from the menu): the ink and the rest fade, never the
   header row (drawn over the page's own), so the hamburger can turn into an X and back in plain sight. */
@media (prefers-reduced-motion: no-preference) {
  dialog[data-take="b"]:has(.rep-x)[open] { animation: stg-ink-in .22s ease-out; }
  dialog[data-take="b"]:has(.rep-x).out { animation: stg-ink-out .2s ease-in forwards; }
  dialog[data-take="b"]:has(.rep-x).out :is(nav, .ct, .full) { animation: stg-fade-out .14s ease-in forwards; }
}
@keyframes stg-ink-in { from { background-color: rgba(21, 19, 20, 0); } }
@keyframes stg-ink-out { to { background-color: rgba(21, 19, 20, 0); } }
`;
  const X = '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M1 1L13 13M13 1L1 13" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
  const UP = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.25 12.75 12.5 3.5M5.5 3.25h7.25v7.25" fill="none" stroke="currentColor" stroke-width="1.75"/></svg>';
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const [EMAIL_USER, EMAIL_HOST] = EMAIL.split(/(?=@)/);

  let host = null, shadow = null, sheet = { open: false, contains: () => false, dataset: {} }, opener = null, copied = 0, closing = 0;
  const build = () => {
    if (host) return;
    host = document.createElement('div');
    host.id = 'stg-panel';
    shadow = host.attachShadow({ mode: 'open' });
    shadow.innerHTML = `<style>${sheetCss}</style><dialog aria-labelledby="stg-t"></dialog>`;
    sheet = shadow.querySelector('dialog');
    sheet.addEventListener('close', () => {
      closing++; sheet.classList.remove('out', 'x-on');
      const back = opener; opener = null;
      if (back && back.classList) back.classList.remove('stg-under');
      if (back && back.isConnected) { try { back.focus({ preventScroll: true }); } catch (_) { back.focus(); } }
    });
    // Escape closes through the same exit as Close, so the sketches can leave the way they came in.
    sheet.addEventListener('cancel', e => { e.preventDefault(); closeSheet(); });
    document.body.appendChild(host);
  };

  // ---------- Where the header is, so the sketches can draw it again in place ----------
  const px = n => Math.round(n * 10) / 10 + 'px';
  const shown = r => r && r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight;
  // The first of the page's headers that is on screen (the trench draws one per view and hides the rest).
  const onScreen = sel => {
    for (const el of document.querySelectorAll(sel)) { const r = el.getBoundingClientRect(); if (shown(r)) return [el, r]; }
    return [null, null];
  };
  const place = from => {
    const st = sheet.style, vw = innerWidth, phone = vw < 720;
    const gut = vw >= 1200 ? 64 : phone ? 16 : 40;
    // The sheet's own right edge is the page's, short of a scroll bar.
    const room = document.documentElement.clientWidth;
    const [, m] = onScreen('[data-stg-mark]');
    const mx = m ? m.left : gut, my = m ? m.top : (phone ? 16 : 32), mh = m ? m.height : (phone ? 32 : 44);
    st.setProperty('--mx', px(mx)); st.setProperty('--my', px(my)); st.setProperty('--mh', px(mh));
    st.setProperty('--hh', px(my + mh + (phone ? 16 : 20)));
    // A press inside the panel (the menu's Let's chat) keeps the places worked out when it opened.
    if (from && sheet.contains && sheet.contains(from)) return;
    const o = from && from.getBoundingClientRect ? from.getBoundingClientRect() : null;
    const inHead = shown(o) && o.top < (m ? m.bottom + 12 : 120);
    const ocs = inHead ? getComputedStyle(from) : null;
    st.setProperty('--cr', px(inHead ? room - o.right : gut - Math.max(0, vw - room)));
    st.setProperty('--cy', px(inHead ? o.top + o.height / 2 : my + mh / 2));
    st.setProperty('--cf', ocs ? ocs.fontSize : '13px');
    st.setProperty('--cl', ocs ? ocs.letterSpacing : '1.56px');
    const [cur, c] = onScreen('[data-stg-links] > [aria-current]');
    const ccs = c ? getComputedStyle(cur) : null;
    st.setProperty('--px', px(c ? c.left : mx + 120));
    st.setProperty('--py', px(c ? c.top + c.height / 2 : my + mh / 2));
    st.setProperty('--pf', ccs ? ccs.fontSize : '13px');
    st.setProperty('--pl', ccs ? ccs.letterSpacing : '1.56px');
    sheet.classList.toggle('anch', inHead && !phone);
    // The card hangs 18 px under the word itself, not under the word's tap padding.
    if (inHead) { st.setProperty('--top', px(o.bottom - (parseFloat(ocs.paddingBottom) || 0) + 18)); st.setProperty('--right', px(room - o.right)); }
  };

  // The big address in talk B fills the width it has, on two lines: the name, then the host.
  const fit = () => {
    const big = sheet.querySelector('.big');
    if (!big) return;
    big.style.removeProperty('--bf');
    const box = big.parentElement.getBoundingClientRect();
    const room = box.width - (parseFloat(getComputedStyle(big.parentElement).paddingLeft) || 0) * 2;
    const wide = Math.max(...[...big.querySelectorAll('.l')].map(l => l.scrollWidth));
    if (wide > room && room > 0) big.style.setProperty('--bf', px(parseFloat(getComputedStyle(big).fontSize) * room / wide));
  };

  const PAGE_NAME = { journey: 'Journey', 'case-studies': 'Case studies', work: 'Work', projects: 'Current projects', about: 'About' };
  const fromBurger = () => !!(opener && opener.classList && opener.classList.contains('stg-burger-btn'));
  const head = (withPage) => `<span class="rep-mark">${MARK}</span>${withPage ? `<span class="rep-page" aria-hidden="true">${esc(PAGE_NAME[PAGE] || '')}</span>` : ''}${fromBurger()
    ? '<button class="rep-close rep-x" type="button" data-act="close" aria-label="Close"><span class="burger" aria-hidden="true"><i></i><i></i><i></i></span></button>'
    : '<button class="rep-close" type="button" data-act="close">Close</button>'}`;
  const out = (cls, href = LINKEDIN) => `<a class="${cls}" href="${esc(href)}" target="_blank" rel="noopener noreferrer">`;
  const cv = (cls, words) => `${out(cls, RESUME)}${words}<span class="sr">${words === 'Resume' ? ', PDF' : ''}, opens in a new tab</span>${UP}</a>`;
  const views = {
    talk: {
      s: () => `<button class="x" type="button" data-act="close" aria-label="Close">${X}</button>
<h2 id="stg-t" tabindex="-1">Let’s chat</h2>
<div class="row"><p class="k" id="stg-ek">Email</p><div class="v"><input class="addr" readonly value="${esc(EMAIL)}" aria-labelledby="stg-ek" size="${EMAIL.length}"><button class="pill" type="button" data-act="copy" aria-describedby="stg-ek">Copy</button><span class="sr" role="status" aria-live="polite"></span></div></div>
<div class="row"><p class="k">LinkedIn</p><div class="v">${out('link')}${esc(LINKEDIN_SHORT)}<span class="sr">, opens in a new tab</span>${UP}</a></div></div>
<div class="row"><p class="k">Resume</p><div class="v">${cv('link', 'One-page PDF')}</div></div>`,
      a: () => `<div class="card">
<div class="card-top"><span class="lock">${MARK}<span>Danial Endrawes</span></span><button class="x" type="button" data-act="close" aria-label="Close">${X}</button></div>
<h2 id="stg-t" tabindex="-1">Let’s chat</h2>
<p class="line">Send me a note, or say hi on LinkedIn.</p>
<div class="crow"><p class="k" id="stg-ek">Email</p><div class="v"><span class="addr">${esc(EMAIL)}</span><button class="pill" type="button" data-act="copy" aria-describedby="stg-ek">Copy</button><span class="sr" role="status" aria-live="polite"></span></div></div>
<div class="crow"><p class="k">LinkedIn</p><div class="v">${out('link')}${esc(LINKEDIN_SHORT)}<span class="sr">, opens in a new tab</span>${UP}</a></div></div>
<div class="crow"><p class="k">Resume</p><div class="v">${cv('link', 'One-page PDF')}</div></div>
</div>`,
      b: () => `${head(false)}<div class="full">
<h2 id="stg-t" class="rise" style="--i:0" tabindex="-1">Let’s chat</h2>
<button class="big rise" style="--i:1" type="button" data-act="copy" aria-describedby="stg-hint"><span class="addr"><span class="l"><span class="u">${esc(EMAIL_USER)}</span></span><span class="l"><span class="u">${esc(EMAIL_HOST)}</span></span></span></button>
<p class="hint rise" style="--i:2" id="stg-hint">Press to copy</p><span class="sr" role="status" aria-live="polite"></span>
<p class="outs rise" style="--i:3">${out('link')}LinkedIn<span class="sr">, opens in a new tab</span>${UP}</a>${cv('link', 'Resume')}</p>
</div>`,
    },
    menu: {
      s: () => {
        const item = (page, name) => `<li><a href="${esc(to(page))}"${PAGE === page ? ' aria-current="page"' : ''}>${name}</a></li>`;
        return `<button class="x" type="button" data-act="close" aria-label="Close">${X}</button>
<h2 id="stg-t" tabindex="-1">Menu</h2>
<nav aria-label="Site menu"><ul class="menu">${item('journey', 'Journey')}${item('case-studies', 'Case studies')}${item('work', 'Work')}${item('projects', 'Current projects')}${item('about', 'About')}<li><button type="button" data-act="talk" aria-haspopup="dialog">Contact</button></li></ul></nav>`;
      },
      a: () => {
        const item = (page, name, i) => `<li style="--i:${i}"><a href="${esc(to(page))}"${PAGE === page ? ' aria-current="page"' : ''}>${name}</a></li>`;
        return `<div class="mhead">${head(true)}</div><h2 id="stg-t" class="sr" tabindex="-1">Menu</h2>
<nav aria-label="Site menu"><ul class="mlist">${item('journey', 'Journey', 0)}${item('case-studies', 'Case studies', 1)}${item('work', 'Work', 2)}${item('projects', 'Current projects', 3)}${item('about', 'About', 4)}</ul></nav>
<div class="mfoot" style="--i:3"><button class="mtalk" type="button" data-act="talk" aria-haspopup="dialog">Let’s chat</button></div>`;
      },
      b: () => {
        const item = (page, name, i) => `<li><a style="--i:${i}" href="${esc(to(page))}"${PAGE === page ? ' aria-current="page"' : ''}><span class="n" aria-hidden="true">0${i + 1}</span><span class="w">${name}</span></a></li>`;
        return `<div class="ixw"><div class="mhead">${head(true)}</div><h2 id="stg-t" class="sr" tabindex="-1">Menu</h2>
<nav aria-label="Site menu"><ol class="ix">${item('journey', 'Journey', 0)}${item('case-studies', 'Case studies', 1)}${item('work', 'Work', 2)}${item('projects', 'Current projects', 3)}${item('about', 'About', 4)}</ol></nav>
<div class="ct"><p class="k" id="stg-ek">Let’s chat</p>
<div class="v"><span class="addr">${esc(EMAIL)}</span><button class="pill" type="button" data-act="copy" aria-describedby="stg-ek">Copy</button><span class="sr" role="status" aria-live="polite"></span></div>
<div class="v outs-v">${out('link')}${esc(LINKEDIN_SHORT)}<span class="sr">, opens in a new tab</span>${UP}</a>${cv('link', 'Resume')}</div></div></div>`;
      },
    },
  };

  const show = (view, from) => {
    const take = TAKE[view] || PICK[view];
    closing++; sheet.classList.remove('out');
    sheet.dataset.view = view; sheet.dataset.take = take;
    place(from);
    sheet.innerHTML = views[view][take]();
    if (take === 'b' && view === 'talk') fit();
    const x = !!sheet.querySelector('.rep-x');
    if (opener && opener.classList) opener.classList.toggle('stg-under', x);
    if (!x) sheet.classList.remove('x-on');
    else if (!sheet.classList.contains('x-on')) {
      // Drawn first as a hamburger over the page's own, then turned (at once with reduced motion).
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) sheet.classList.add('x-on');
      else requestAnimationFrame(() => requestAnimationFrame(() => { if (sheet.open && !sheet.classList.contains('out') && sheet.querySelector('.rep-x')) sheet.classList.add('x-on'); }));
    }
    const t = sheet.querySelector('#stg-t');
    if (t) t.focus({ preventScroll: true });
  };

  const openSheet = (view, from) => {
    build();
    opener = from || document.activeElement;
    show(view, from);
    if (!sheet.open) sheet.showModal();
    const t = sheet.querySelector('#stg-t');
    if (t) t.focus({ preventScroll: true });
    if (sheet.dataset.take === 'b' && view === 'talk') fit();
  };

  // The sketches leave the way they came in; the stand-in and reduced motion close at once.
  // The page's hamburger comes back in the same task as the panel goes, so no frame shows neither.
  const shut = () => { if (opener && opener.classList) opener.classList.remove('stg-under'); sheet.close(); };
  const closeSheet = () => {
    if (!sheet.open || sheet.classList.contains('out')) return;
    if (sheet.dataset.take === 's' || matchMedia('(prefers-reduced-motion: reduce)').matches) { shut(); return; }
    const n = ++closing;
    sheet.classList.remove('x-on');
    sheet.classList.add('out');
    const end = () => { if (n === closing && sheet.open) shut(); };
    sheet.addEventListener('animationend', function f(e) { if (e.target === sheet && !e.pseudoElement) { sheet.removeEventListener('animationend', f); end(); } });
    setTimeout(end, 320);
  };

  const select = el => {
    if (!el) return;
    if (el.tagName === 'INPUT') { el.focus(); el.select(); return; }
    try { const r = document.createRange(); r.selectNodeContents(el); const s = getSelection(); s.removeAllRanges(); s.addRange(r); } catch (_) { /* nothing to select with */ }
  };
  const copy = async btn => {
    const addr = sheet.querySelector('.addr');
    const status = sheet.querySelector('[role="status"]');
    const hint = sheet.querySelector('.hint');
    const pill = btn.classList.contains('pill');
    let ok = false;
    try { await navigator.clipboard.writeText(EMAIL); ok = true; } catch (_) {
      try { select(addr); ok = document.execCommand('copy'); } catch (__) { ok = false; }
    }
    if (ok) {
      btn.dataset.state = 'done';
      if (pill) btn.textContent = 'Copied';
      if (hint) hint.textContent = 'Copied to your clipboard';
      if (status) status.textContent = 'Email address copied';
      const n = ++copied;
      setTimeout(() => {
        if (n !== copied || !btn.isConnected) return;
        delete btn.dataset.state;
        if (pill) btn.textContent = 'Copy';
        if (hint) hint.textContent = 'Press to copy';
      }, 2000);
    } else {
      select(addr);
      if (status) status.textContent = 'Email address selected. Copy it with your keyboard.';
    }
  };

  addEventListener('resize', () => { if (sheet.open && sheet.dataset.take === 'b' && sheet.dataset.view === 'talk') fit(); });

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
    else if (a === 'talk') show('talk', act);
  };

  for (const type of INPUTS) window.addEventListener(type, onPanelInput, { capture: true, passive: false });
  window.addEventListener('click', onClick, true);
  // Space belongs to the header's own buttons: a page's Space-to-move never takes it from them (the case studies'
  // index digs on Space while focus is anywhere in it, header included). Contact on the journey and Work is a link
  // (to #) that says it is a button, so Space presses it here, as it would a button.
  window.addEventListener('keydown', e => {
    if (e.key !== ' ' || e.altKey || e.ctrlKey || e.metaKey || e.defaultPrevented) return;
    const el = e.target;
    if (!el || !el.dataset || !el.dataset.stg || !el.closest('[data-stg-head]')) return;
    const linkButton = el.tagName === 'A' && el.getAttribute('role') === 'button';
    if (el.tagName !== 'BUTTON' && !linkButton) return;
    e.stopImmediatePropagation();
    if (linkButton) { e.preventDefault(); if (!e.repeat) el.click(); }
  }, true);

  // ---------- What stays the browser's own ----------
  // An arrow with Alt, Ctrl or Cmd held is the browser's (Back, Forward), so no page's own arrow keys hear it.
  window.addEventListener('keydown', e => { if ((e.altKey || e.ctrlKey || e.metaKey) && /^Arrow/.test(e.key)) e.stopImmediatePropagation(); }, true);

  // ---------- A picture that didn't arrive ----------
  // A browser asks for a picture once, so one that fails (the connection dropped) would stay broken until a reload. It
  // is asked for again after 3, 9 and 27 seconds, and at once when the connection is back. A page's own loads can use
  // the same clock: stgAgain(key, ask) when one fails, stgAgain(key) once it has arrived or nobody wants it any more.
  const missing = new Map();
  const again = window.stgAgain = (key, ask) => {
    const m = missing.get(key) || { tries: 0 };
    clearTimeout(m.timer);
    if (!ask) { missing.delete(key); return; }
    m.ask = ask; missing.set(key, m);
    if (m.tries < 3) m.timer = setTimeout(ask, 1000 * 3 ** ++m.tries);
  };
  addEventListener('online', () => { for (const m of [...missing.values()]) { clearTimeout(m.timer); m.tries = 0; m.ask(); } });
  addEventListener('error', e => {
    const im = e.target;
    if (im.localName !== 'img') return;
    const shown = im.style.display;   // the journey's cards hide a picture that failed
    again(im, () => {
      const src = im.getAttribute('src');
      if (!src || !im.isConnected || !im.complete || im.naturalWidth) { again(im); return; }
      im.style.display = shown; im.loading = 'eager'; im.src = src;
    });
  }, true);
  addEventListener('load', e => { if (missing.has(e.target)) again(e.target); }, true);

  // ---------- Back closes Look closer ----------
  // A page that opens a picture over itself calls stgOver(close) and gets back what to call when the picture closes some
  // other way: done(), or done(true) when the page itself is moving on. The open picture has a step of its own in the
  // history, so Back closes it and the page stays where it is. The step keeps the page's address, so the page's own
  // routing and the visitor counter aren't told of it. A step met again without its picture (Forward, a reload) is
  // stepped off.
  const pushStep = history.pushState.bind(history);   // the browser's own, before the counter wraps it
  const onStep = () => !!(history.state && history.state.over);
  let over = null, back = '', used = false;   // used: this page has steps (the journey, with its own scroll rule, has none)
  // 'manual': coming back, a computer would keep a pinched page's zoom but jump to its top left corner.
  const toStep = () => { used = true; history.scrollRestoration = 'manual'; pushStep({ ...history.state, over: true }, ''); };
  const stepOff = () => { if (onStep()) { used = true; back = location.href; history.back(); } };
  window.stgOver = close => {
    const me = over = { close, at: location.href };
    if (!onStep()) toStep();
    return moving => { if (over !== me) return; over = null; if (!moving) stepOff(); };
  };
  addEventListener('popstate', e => {
    const top = over, ours = back === location.href;
    back = '';
    if (used && !onStep()) history.scrollRestoration = 'auto';
    if (ours) { if (top && !onStep()) toStep(); }   // another opened meanwhile
    else if (top && !onStep() && location.href === top.at) { over = null; top.close(); }
    else { over = null; setTimeout(stepOff); return; }   // another page, or a step without its picture: the page's routing first
    e.stopImmediatePropagation();
  });
  addEventListener('load', () => { if (!over) stepOff(); });
  try {
    navigation.addEventListener('navigate', e => { if (/push|traverse/.test(e.navigationType) && e.destination.url === location.href) e.stopImmediatePropagation(); });
  } catch (_) { /* no Navigation API */ }

  // ---------- Moving between pages ----------
  // The fade (css) names the mark only where the visitor sees it: in the window, drawn, and on top, or under the
  // panel's own drawing of it in the same place. The old page decides as it leaves, the new one before it first
  // shows; a mark on one side only fades with its page.
  const markInView = () => {
    for (const m of document.querySelectorAll('[data-stg-mark]')) {
      const r = m.getBoundingClientRect();
      if (r.width < 1 || r.height < 1 || r.bottom <= 0 || r.top >= innerHeight || r.right <= 0 || r.left >= innerWidth) continue;
      if (getComputedStyle(m).visibility !== 'visible') continue;
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      // Before its first frame a phone-size page can answer with the root for any point; then nothing is known to
      // cover the mark.
      if (!hit || hit === document.documentElement || hit === document.body || m.contains(hit)) return m;
      if (hit && hit === host && sheet.open) {
        const q = shadow.querySelector('.rep-mark');
        const b = q && q.getBoundingClientRect();
        if (b && Math.abs(b.left - r.left) < 1 && Math.abs(b.top - r.top) < 1 && Math.abs(b.height - r.height) < 1) return m;
      }
    }
    return null;
  };
  // The header's words, the same way: the row on screen, shown, every word in it drawn and on top.
  const linksInView = () => {
    for (const n of document.querySelectorAll('[data-stg-links]')) {
      const r = n.getBoundingClientRect();
      if (r.width < 1 || r.height < 1 || r.bottom <= 0 || r.top >= innerHeight || r.right <= 0 || r.left >= innerWidth) continue;
      if (getComputedStyle(n).visibility !== 'visible') continue;
      const words = [...n.children].filter(k => k.getClientRects().length && getComputedStyle(k).visibility === 'visible');
      if (!words.length || words.some(k => k.style.transform && k.style.transform !== 'none')) continue;
      const onTop = k => { const b = k.getBoundingClientRect(); const hit = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2);
        return !hit || hit === document.documentElement || hit === document.body || k.contains(hit); };
      if (words.every(onTop)) return n;
    }
    return null;
  };
  const holdMark = e => {
    const vt = e.viewTransition;
    if (!vt) return;
    const keep = markInView();
    for (const m of document.querySelectorAll('[data-stg-mark]')) m.classList.toggle('stg-vt', m === keep);
    const row = keep ? linksInView() : null;
    for (const n of document.querySelectorAll('[data-stg-links]')) n.classList.toggle('stg-vt', n === row);
    if (e.type !== 'pagereveal' || keep || PAGE === 'journey') return;
    // The trench and Work draw their first view once the font is ready, which can be a frame or two after this
    // page first shows. If its mark is still to come (no header yet, or a header not laid out), the old mark stays
    // put, solid, until the new one is drawn under it (at most 1.4 s), then gives way. The hero's mark is drawn by
    // its own entrance, so there the old one fades with its page.
    const marks = [...document.querySelectorAll('[data-stg-mark]')];
    if (marks.length && !marks.some(m => { const r = m.getBoundingClientRect(); return !r.width && !r.height; })) return;
    const root = document.documentElement, t0 = performance.now();
    root.classList.add('stg-vt-wait');
    const tick = () => {
      if (!markInView() && performance.now() - t0 < 1400) { requestAnimationFrame(tick); return; }
      for (const a of document.getAnimations()) if (a.effect && /^::view-transition-old\(stg-(mark|links)\)$/.test(a.effect.pseudoElement)) a.finish();
    };
    vt.ready.then(() => requestAnimationFrame(tick), () => {});
    const off = () => root.classList.remove('stg-vt-wait');
    vt.finished.then(off, off);
  };
  addEventListener('pageswap', holdMark);
  addEventListener('pagereveal', holdMark);
  // A page fade the other page doesn't join (one that doesn't opt in, a reload) ends early, and the browser rejects its
  // promises ("Transition was aborted ... opt-in disabled"). Nothing here waits on them, so they are marked handled.
  const quietFade = e => { const vt = e.viewTransition; if (vt) for (const p of [vt.ready, vt.finished, vt.updateCallbackDone]) if (p) p.catch(() => {}); };
  addEventListener('pageswap', quietFade);
  addEventListener('pagereveal', quietFade);

  // ---------- Handing over (the jury's fix 7; Dan, 12-08: before launch) ----------
  // Leaving the journey for the case studies' landing with the map's X in the window, the X flies on into the trench's
  // X; leaving for Work's crossroads with the compass in the window, the compass flies into Work's. The journey gives
  // the drawing as it leaves (window.__jm.handOff: where it is, a copy, and its own copy hidden); the next page shows
  // the copy where it was, solid over the page fade, flies it onto its own (hidden till then) and lets its own show as
  // the copy fades. Only with the fade itself (motion allowed, a browser with page-to-page transitions), only to the
  // landing (no #), only when the window kept its size, and only if the page's own drawing shows within 1.5 s.
  const HAND = 'stg-hand';
  const HAND_TO = { x: 'case-studies', compass: 'work' };
  const HAND_EL = { x: 'svg.a-x', compass: 'button.w-compass[data-compass]' };
  // The part of the page's own drawing that the journey's box stands for: the X's arms, the compass's outer ring.
  const HAND_PART = { x: 'path', compass: 'circle.o' };
  const HAND_MS = 700, HAND_FADE = 160, HAND_WAIT = 1500;
  if (PAGE === 'journey') addEventListener('pageswap', e => {
    try {
      const dest = e.viewTransition && e.activation && e.activation.entry && e.activation.entry.url ? new URL(e.activation.entry.url) : null;
      if (!dest || dest.origin !== location.origin || (dest.hash && dest.hash !== '#')) return;
      const kind = Object.keys(HAND_TO).find(k => dest.pathname === new URL(to(HAND_TO[k]), location.href).pathname);
      const jm = window.__jm;
      // Left from the menu or the Let's chat card, the drawing lies under the sheet: nothing to hand over.
      if (!kind || !jm || typeof jm.handOff !== 'function' || sheet.open) return;
      const got = jm.handOff(kind);
      if (!got || typeof got.svg !== 'string' || !Array.isArray(got.box) || got.box.length !== 4 || !got.box.every(Number.isFinite) || got.box[2] < 4 || got.box[3] < 4) return;
      // The map leaves this header to us: a drawing within 4 px of the mark or a header word stays on the journey (the
      // map's own copy shows again), as the copy would pass over the words that hold still through the change.
      const [l, t, w, h] = got.box, near = r => r.width > 0 && r.height > 0 && r.left < l + w + 4 && r.right > l - 4 && r.top < t + h + 4 && r.bottom > t - 4;
      const head = [...document.querySelectorAll('[data-stg-mark], [data-stg-links] > *')].filter(e => e.getClientRects().length && getComputedStyle(e).visibility === 'visible');
      if (head.some(e => near(e.getBoundingClientRect()))) { document.documentElement.classList.remove('jm-hand-' + kind); return; }
      sessionStorage.setItem(HAND, JSON.stringify({ kind, box: got.box, svg: got.svg, w: innerWidth, h: innerHeight, t: Date.now() }));
    } catch (_) { /* nothing handed over: the page fades as before */ }
  });
  if (HAND_TO.x === PAGE || HAND_TO.compass === PAGE) addEventListener('pagereveal', e => {
    let rec = null;
    try { rec = JSON.parse(sessionStorage.getItem(HAND) || 'null'); sessionStorage.removeItem(HAND); } catch (_) { return; }
    if (!rec || !e.viewTransition || HAND_TO[rec.kind] !== PAGE || Date.now() - rec.t > 5000) return;
    if ((location.hash && location.hash !== '#') || Math.abs(rec.w - innerWidth) > 1 || Math.abs(rec.h - innerHeight) > 1) return;
    // The copy is the journey's own drawing (this site's storage), read inert and kept to drawing alone.
    const tpl = document.createElement('template'); tpl.innerHTML = rec.svg;
    const art = tpl.content.firstElementChild;
    if (!art || art.namespaceURI !== 'http://www.w3.org/2000/svg' || art.localName !== 'svg') return;
    for (const n of art.querySelectorAll('script, foreignObject, a, image, use[href^="http"], use[*|href^="http"]')) n.remove();
    for (const n of [art, ...art.querySelectorAll('*')]) for (const at of [...n.attributes]) if (/^on/i.test(at.name)) n.removeAttribute(at.name);
    const root = document.documentElement, cls = 'stg-hand-' + rec.kind, [x0, y0, w0, h0] = rec.box;
    const fly = document.createElement('div');
    fly.className = 'stg-hand'; fly.setAttribute('aria-hidden', 'true');
    fly.style.cssText = `left:${x0}px;top:${y0}px;width:${w0}px;height:${h0}px`;
    const ink = fly.appendChild(document.importNode(art, true));
    // The copy comes as dim as the journey showed it (a card's dim, the traveller's lantern); the page's own is at full
    // strength when the flight starts, so the copy brightens as it flies.
    const a0 = ink.style.opacity === '' ? 1 : Math.min(1, Math.max(0, +ink.style.opacity || 0));
    root.appendChild(fly); root.classList.add(cls);
    // The page's own drawing, once it is placed and shown: the box of its arms or ring, in the window.
    const target = () => {
      const el = document.querySelector(HAND_EL[rec.kind]), part = el && el.querySelector(HAND_PART[rec.kind]);
      if (!part) return null;
      let o = 1; for (let n = el; n && n.nodeType === 1; n = n.parentElement) { const s = getComputedStyle(n); if (s.display === 'none') return null; o *= +s.opacity; }
      const r = part.getBoundingClientRect();
      return o > .99 && r.width > 2 && r.height > 2 ? [r.left, r.top, r.width, r.height] : null;
    };
    const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const t0 = performance.now();
    let start = null, last = '', steady = 0, held = null;
    const land = () => {
      root.classList.remove(cls);
      fly.animate([{ opacity: 1 }, { opacity: 0 }], { duration: HAND_FADE, easing: 'linear', fill: 'forwards' }).finished.then(() => fly.remove(), () => fly.remove());
    };
    const frame = now => {
      let b = target();
      if (!start) {
        // Wait for the page's own drawing to hold still for two frames (Work places its compass a few frames in).
        const k = b ? b.map(v => v.toFixed(1)).join() : '';
        steady = b && k === last ? steady + 1 : 0; last = k;
        if (steady < 2) { if (now - t0 < HAND_WAIT) requestAnimationFrame(frame); else land(); return; }
        start = now;
      }
      // Mid-flight the page's own drawing may go (a press, a resize): the copy finishes on the last place it had.
      if (b) held = b; else b = held;
      const p = ease(Math.min(1, (now - start) / HAND_MS));
      const tx = x0 + (b[0] - x0) * p, ty = y0 + (b[1] - y0) * p, sx = (w0 + (b[2] - w0) * p) / w0, sy = (h0 + (b[3] - h0) * p) / h0;
      fly.style.transform = `translate(${(tx - x0).toFixed(2)}px, ${(ty - y0).toFixed(2)}px) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
      if (a0 < 1) ink.style.opacity = (a0 + (1 - a0) * p).toFixed(3);
      if (p < 1) requestAnimationFrame(frame); else land();
    };
    requestAnimationFrame(frame);
  });
  // A page coming in from another staging page waits to show until it is parsed, so its header is there to meet
  // the old one (Work builds its header from script; the trench's comes late in its file). The block lifts when
  // parsing ends, as no element carries the id it waits for. A first visit paints as early as it always did.
  try {
    if (ACT && FROM_SITE && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
      const l = document.createElement('link');
      l.rel = 'expect'; l.href = '#stg-parsed'; l.setAttribute('blocking', 'render');
      document.head.appendChild(l);
    }
  } catch (_) { /* no Navigation API: the page shows as soon as it can */ }

  // Watch from the start, while the page is still being parsed. The parser hands mutations over before it runs
  // each script, so a header written in the HTML is upgraded before the page's own code first reads it (the hero's
  // entrance takes its list of links once, as its module starts).
  addStyle();
  observer.observe(document.documentElement, { childList: true, subtree: true });
  if (document.body) upgrade();

  // For the staging checks only: what this script did to the page.
  window.__staging = { page: PAGE, review: REVIEW, take: TAKE, pick: PICK, to, back: PAGE === 'journey' && FROM_SITE, open: () => sheet.open, view: () => sheet.dataset && sheet.dataset.view };
})();
