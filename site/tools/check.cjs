// Staging checks, after assemble: node site/tools/check.cjs [--only=files,cover,hero,panel,map,cases,work,review]
// Real clicks, keys and taps in Chromium (WebGL by SwiftShader), on the local server, at 1440x900 and 390x844.
// A followed join is caught as its request and answered 204, so the page stays put and the run goes on.
// Writes site/dist/check/report.json and screenshots beside it. Exit code 1 if any check fails.
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { spawn } = require('child_process');
const { chromium } = require('playwright');

const arg = (k, d) => { const a = process.argv.find(x => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const SITE = path.resolve(__dirname, '..'), DIST = path.join(SITE, 'dist'), PUB = path.join(DIST, 'publish'), OUT = path.join(DIST, arg('out', 'check'));
const PORT = +arg('port', 8802), BASE = `http://127.0.0.1:${PORT}/`;
const build = JSON.parse(fs.readFileSync(path.join(DIST, 'build.json'), 'utf8'));
const cfg = JSON.parse(fs.readFileSync(path.join(SITE, 'site.json'), 'utf8'));
const ONLY = (process.argv.find(a => a.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean);
const want = k => !ONLY.length || ONLY.includes(k);
const EMAIL = 'danialendrawes@gmail.com', LINKEDIN = 'https://www.linkedin.com/in/DanialEnd';
const results = [];
const ok = (area, name, pass, detail = '') => { results.push({ area, name, pass: !!pass, detail }); console.log(`${pass ? 'ok  ' : 'FAIL'} ${area}: ${name}${detail ? ` (${detail})` : ''}`); };
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const sleep = ms => new Promise(r => setTimeout(r, ms));
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });

// ---------- Files ----------
function checkFiles() {
  for (const p of build.pages) {
    const orig = fs.readFileSync(path.join(DIST, 'orig', `${p.key}.html`)), out = fs.readFileSync(path.join(PUB, p.out));
    const expect = Buffer.concat([orig.subarray(0, p.injectedAt), Buffer.from(p.line), orig.subarray(p.injectedAt)]);
    ok('files', `${p.name} is its source plus one kit line`, out.equals(expect), `${orig.length} + ${p.line.length} bytes`);
    ok('files', `${p.name} source matches its pin`, sha(orig) === p.sha256);
  }
  const sources = { 'site/work/media/': cfg.pages.find(p => p.key === 'work').recipe.media, 'site/case-studies/media/': cfg.pages.find(p => p.key === 'case-studies').recipe.media };
  for (const [dir, src] of Object.entries(sources)) {
    const mine = build.files.filter(f => f.path.startsWith(dir));
    const bad = mine.filter(f => sha(fs.readFileSync(path.join(src, f.path.slice(dir.length)))) !== f.sha256);
    ok('files', `${dir} copies its sources byte for byte`, mine.length && !bad.length, `${mine.length} files${bad.length ? `, differ: ${bad.slice(0, 3).map(f => f.path).join(', ')}` : ''}`);
  }
  ok('files', 'within the preview limits', build.totals.files <= build.limits.versionFiles && build.totals.bytes <= build.limits.versionBytes, `${build.totals.files} files, ${(build.totals.bytes / 2 ** 20).toFixed(1)} MB`);
  ok('files', 'every publish batch within one publish', build.batches.every(b => b.files.length + 1 <= build.limits.publishFiles && b.bytes <= build.limits.publishBytes), build.batches.map(b => b.files.length + 1).join(' + ') + ' files');
  const kit = fs.readFileSync(path.join(PUB, 'site/staging-kit/joins.js'), 'utf8');
  ok('files', 'the kit links only within the site (relative) or to LinkedIn', !/["'`]\/(?!\/)/.test(kit.replace(/<\/?[a-z][^>]*>/gi, '')) && !/https?:\/\/(?!www\.linkedin\.com)/.test(kit.replace(/http:\/\/www\.w3\.org/g, '')));
  const cover = fs.readFileSync(path.join(PUB, 'index.html'), 'utf8');
  const hrefs = [...cover.matchAll(/(?:href|src|url)\s*[=(]\s*"([^"]+)"/g)].map(m => m[1]);
  const missing = hrefs.filter(h => !/^(#|https?:)/.test(h)).map(h => h.split(/[?#]/)[0]).map(h => h.endsWith('/') ? h + 'index.html' : h).filter(h => !fs.existsSync(path.join(PUB, h)));
  ok('files', 'every cover link reaches a file in the build', !missing.length, missing.join(', '));
  ok('files', 'pictures and clips still carrying the preview label (fine for staging, refused at launch)', true, `${build.labelled.files} of ${build.labelled.of}`);
}

// ---------- Browser helpers ----------
let browser;
async function open(url, { w = 1440, h = 900, motion = 'no-preference', ctxOpts = {} } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: motion, ...ctxOpts });
  const errors = [], nav = { on: false, urls: [], full: [] }, popups = [], outward = [];
  // Leaving for LinkedIn: caught as its request (a tab opened without an opener is not always reported as a page).
  await ctx.route(/linkedin\.com/, r => { outward.push(r.request().url()); r.fulfill({ status: 204 }); });
  const page = await ctx.newPage();
  // A request carries no #fragment; the protocol's own event has it, so a join's whole address can be checked.
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Network.enable');
  cdp.on('Network.requestWillBeSent', e => { if (nav.on && e.type === 'Document') nav.full.push(e.request.url + (e.request.urlFragment || '')); });
  page.on('pageerror', e => errors.push('uncaught: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  ctx.on('page', p => { if (p !== page) { popups.push(p.url()); p.on('framenavigated', f => { if (f === p.mainFrame()) popups.push(f.url()); }); setTimeout(() => p.close().catch(() => {}), 300); } });
  await page.route('**/*', r => {
    const q = r.request();
    if (nav.on && q.isNavigationRequest() && q.frame() === page.mainFrame()) { nav.urls.push(q.url()); return r.fulfill({ status: 204 }); }
    return r.continue();
  });
  await page.goto(BASE + url, { waitUntil: 'load' });
  return { ctx, page, errors, nav, popups, outward };
}
const center = async (page, h) => { const b = await h.boundingBox(); return b && [b.x + b.width / 2, b.y + b.height / 2]; };
async function clickHandle(page, h) { const c = await center(page, h); if (!c) return false; await page.mouse.click(c[0], c[1]); return true; }
// Click and report where the page tried to go (or that it did not).
async function follow(s, h, { wait = 600 } = {}) {
  s.nav.urls = []; s.nav.full = []; s.nav.on = true;
  const clicked = await clickHandle(s.page, h);
  await s.page.waitForTimeout(wait);
  s.nav.on = false;
  return clicked ? (s.nav.full[0] || s.nav.urls[0] || '').replace(BASE, '/') : 'not clickable';
}
const panel = page => page.evaluate(() => {
  const host = document.getElementById('stg-panel'), d = host && host.shadowRoot.querySelector('dialog');
  if (!d) return { open: false };
  const a = host.shadowRoot.activeElement;
  return { open: d.open, view: d.dataset.view || '', focus: a ? (a.id || a.textContent.trim().slice(0, 20) || a.tagName) : '', modal: d.matches(':modal') };
});
const activeText = page => page.evaluate(() => (document.activeElement && document.activeElement.textContent || '').trim());
async function visible(page, selector, { text } = {}) {
  return page.evaluateHandle(([selector, text]) => {
    for (const el of document.querySelectorAll(selector)) {
      if (text && !el.textContent.trim().toLowerCase().startsWith(text.toLowerCase())) continue;
      const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
      let op = 1; for (let e = el; e; e = e.parentElement) op *= +getComputedStyle(e).opacity;
      if (r.width && r.height && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth && cs.visibility === 'visible' && op > 0.6) {
        const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        if (hit && (el === hit || el.contains(hit))) return el;
      }
    }
    return null;
  }, [selector, text]).then(h => h.asElement());
}
async function shot(page, name) { await page.screenshot({ path: path.join(OUT, name + '.png') }); }

// The panel, opened from `opener` on a page: focus, keys, copy, Escape, backdrop, and nothing underneath hears a key.
async function checkPanel(s, opener, area, { underneath, keys = ['ArrowDown', 'PageDown', 'Space', 'ArrowRight', 'End'] } = {}) {
  const { page } = s;
  const before = underneath ? await underneath() : null;
  await clickHandle(page, opener);
  await page.waitForTimeout(400);
  let p = await panel(page);
  ok(area, 'Contact opens the Let’s talk panel as a modal dialog', p.open && p.view === 'talk' && p.modal, JSON.stringify(p));
  ok(area, 'focus moves to the panel title', p.focus === 'stg-t', p.focus);
  await shot(page, `${area}-panel`);
  for (const k of keys) { await page.keyboard.press(k); await page.waitForTimeout(250); }
  await page.mouse.wheel(0, 600); await page.waitForTimeout(400);
  if (underneath) { const after = await underneath(); ok(area, 'keys and the wheel inside the panel leave the page alone', JSON.stringify(after) === JSON.stringify(before), `${JSON.stringify(before)} -> ${JSON.stringify(after)}`); }
  p = await panel(page);
  ok(area, 'the panel stays open through those keys', p.open);
  // Tab around: Close, Copy, LinkedIn, and back to Close (the page is inert).
  await page.evaluate(() => document.getElementById('stg-panel').shadowRoot.getElementById('stg-t').focus());
  // Past the last control, focus may leave for the browser's own bar (the page itself is inert); it never lands on the page.
  const seen = [];
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press('Tab');
    const f = await page.evaluate(() => { const a = document.activeElement; if (a && a.id === 'stg-panel') { const s = a.shadowRoot.activeElement; return s ? (s.textContent.trim().slice(0, 14) || s.tagName) : 'panel'; } return !a || a === document.body ? 'browser' : 'PAGE:' + (a.textContent.trim().slice(0, 14) || a.tagName); });
    seen.push(f);
  }
  ok(area, 'Tab moves through the panel and never onto the page', seen.every(f => !f.startsWith('PAGE:')) && seen.filter(f => f !== 'browser').length >= 4, seen.join(' > '));
  // Copy: press the pill with a real click.
  const copy = await page.evaluateHandle(() => document.getElementById('stg-panel').shadowRoot.querySelector('[data-act="copy"]'));
  await clickHandle(page, copy.asElement()); await page.waitForTimeout(300);
  const copied = await page.evaluate(() => document.getElementById('stg-panel').shadowRoot.querySelector('[data-act="copy"]').textContent);
  const clip = await page.evaluate(() => navigator.clipboard.readText().catch(e => 'read failed: ' + e.message));
  ok(area, 'Copy puts the email on the clipboard and says so', copied === 'Copied' && clip === EMAIL, `${copied}, clipboard "${clip}"`);
  await page.keyboard.press('Escape'); await page.waitForTimeout(300);
  p = await panel(page);
  const back = await activeText(page);
  ok(area, 'Escape closes it and focus returns to what opened it', !p.open && back.toLowerCase().includes((await opener.textContent()).trim().toLowerCase().slice(0, 6)), `focus on "${back.slice(0, 24)}"`);
  await clickHandle(page, opener); await page.waitForTimeout(300);
  await page.mouse.click(8, page.viewportSize().height - 8); await page.waitForTimeout(300);
  ok(area, 'a press outside the panel closes it', !(await panel(page)).open);
}

// ---------- Cover ----------
async function checkCover() {
  for (const [w, h] of [[1440, 900], [390, 844], [320, 640]]) {
    const s = await open('', { w, h });
    await s.page.waitForTimeout(500);
    const sw = await s.page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
    ok('cover', `no sideways scroll at ${w}`, sw[0] <= sw[1], sw.join(' <= '));
    const font = await s.page.evaluate(() => document.fonts.check('600 16px Outfit') && [...document.fonts].some(f => f.family.replace(/"/g, '') === 'Outfit' && f.status === 'loaded'));
    ok('cover', `Outfit loads from the kit at ${w}`, font);
    await shot(s.page, `cover-${w}`);
    if (w === 1440) {
      for (const [text, expect] of [['Open the site', '/site/'], ['Open with draft marks', '/site/?review']]) {
        const el = await visible(s.page, 'a.door', { text });
        ok('cover', `"${text}" opens ${expect}`, (await follow(s, el)) === expect);
      }
      const tiles = await s.page.$$('.tile');
      for (const [i, p] of build.pages.entries()) {
        const a = await tiles[i].$('h3 a');
        await a.scrollIntoViewIfNeeded(); await s.page.waitForTimeout(150);
        const expect = '/' + p.out.replace(/index\.html$/, '') + (p.hash || '');
        ok('cover', `${p.name} tile opens ${expect}`, (await follow(s, a)) === expect);
      }
    }
    ok('cover', `no console errors at ${w}`, !s.errors.length, s.errors.slice(0, 3).join(' | '));
    await s.ctx.close();
  }
}

// ---------- Journey: the hero's header ----------
const heroLinks = page => page.evaluate(() => [...document.querySelectorAll('.hero-links a')].map(a => { const r = a.getBoundingClientRect(); return { t: a.textContent.trim(), x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), shown: r.width > 0, color: getComputedStyle(a).color }; }));
async function heroReady(page) {
  await page.waitForFunction(() => { const h = document.querySelector('.hero'); const a = document.querySelector('.hero-links a'); return h && !h.classList.contains('is-loading') && a && !a.style.transform; }, null, { timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(1200);
}
async function checkHero() {
  for (const [w, h, markX, markY, markH] of [[1440, 900, 64, 32, 44], [1024, 768, 40, 32, 44], [390, 844, 16, 16, 32]]) {
    const s = await open('site/', { w, h, ctxOpts: { permissions: ['clipboard-read', 'clipboard-write'] } });
    const area = `hero ${w}`;
    // The entrance: the added links rise with Case studies.
    const trace = [];
    for (let t = 0; t < 9000; t += 80) {
      const l = await heroLinks(s.page).catch(() => []);
      if (l.length === 4) trace.push(l);
      await s.page.waitForTimeout(80);
    }
    const byText = (l, t) => l.find(x => x.t === t);
    const rideTogether = trace.every(l => ['Work', 'Contact'].every(t => !byText(l, t).shown || !byText(l, 'Case studies').shown || byText(l, t).y === byText(l, 'Case studies').y || byText(l, t).y === byText(l, 'Journey').y));
    ok(area, 'during the entrance the added links rise with the hero’s own', trace.length > 20 && rideTogether, `${trace.length} samples`);
    await heroReady(s.page);
    const links = await heroLinks(s.page);
    const shown = links.filter(l => l.shown);
    ok(area, 'header reads Journey, Case studies, Work, Contact (phones: Journey, Contact)', shown.map(l => l.t).join(',') === (w >= 720 ? 'Journey,Case studies,Work,Contact' : 'Journey,Contact'), shown.map(l => l.t).join(','));
    ok(area, 'header links share one line', new Set(shown.map(l => l.y)).size === 1, shown.map(l => l.y).join(','));
    ok(area, 'Journey shows as the current page (red), the rest grey', shown.every(l => (l.t === 'Journey') === (l.color === 'rgb(240, 72, 79)')), shown.map(l => l.color).join(' '));
    const mk = await s.page.evaluate(() => { const r = document.querySelector('a.hero-mark').getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.height)]; });
    ok(area, `mark sits ${markX} in, ${markY} down, ${markH} tall`, mk.join() === [markX, markY, markH].join(), mk.join(','));
    await shot(s.page, `hero-${w}`);
    for (const [text, expect] of [['Case studies', '/site/case-studies/'], ['Work', '/site/work/#winds'], ['Journey', '/site/']]) {
      const el = await visible(s.page, '.hero-links a', { text });
      if (!el) { ok(area, `${text} in the header`, w < 720 && text !== 'Journey', 'not shown'); continue; }
      ok(area, `${text} opens ${expect}`, (await follow(s, el)) === expect);
    }
    ok(area, 'the mark opens the journey', (await follow(s, await s.page.$('a.hero-mark'))) === '/site/');
    const contact = await visible(s.page, '.hero-links a', { text: 'Contact' });
    await checkPanel(s, contact, area, { underneath: () => s.page.evaluate(() => [scrollY, document.querySelector('.hero').className, document.documentElement.className]) });
    ok(area, 'no console errors', !s.errors.length, s.errors.slice(0, 3).join(' | '));
    await s.ctx.close();
  }
}

// ---------- Journey: the map's hand-offs ----------
const STOP_TARGETS = { laurier: null, hmc1: ['See it in Work', '/site/work/#winds'], mohawk: ['See it in Work', '/site/work/#winds'], hmc2: ['See the case study', '/site/case-studies/#hmc-report'], interkom: ['See it in Work', '/site/work/#winds'], lennard: ['See it in Work', '/site/work/#winds'] };
const CHEST_TARGETS = { Laurier: '/site/case-studies/#buildings', 'HMC Connections': '/site/work/#winds', 'HMC, again': '/site/case-studies/#hmc-report', Interkom: '/site/work/#winds', Lennard: '/site/work/#winds' };
async function checkMap() {
  const s = await open('site/?t', { w: 1440, h: 900, ctxOpts: { permissions: ['clipboard-read', 'clipboard-write'] } });
  const { page } = s, area = 'map';
  await page.waitForTimeout(2500);
  await clickHandle(page, await page.$('button.jm-start'));
  await page.waitForTimeout(1500);
  const done = new Set(), chests = new Set();
  const stopNow = () => page.evaluate(() => {
    for (const h of document.querySelectorAll('.c-card h2.c-h')) { const r = h.getBoundingClientRect(); let op = 1; for (let e = h; e; e = e.parentElement) op *= +getComputedStyle(e).opacity; if (r.width && r.top > 0 && r.bottom < innerHeight && op > 0.9) return h.id.slice(2); }
    return '';
  });
  // Any chest on screen that is not open yet: close a card that covers it, dig three times, open it, follow its button.
  // Its label reads "A scratch in the ground near <stop>. <hint>", the hint changing as it is dug and opened.
  const hoardSel = '[aria-label^="A scratch in the ground near"]';
  const tries = {};
  const tryChests = async () => {
    // A stop's card can cover its chest: close it first.
    const close = await visible(page, 'button.c-close');
    if (close) { await clickHandle(page, close); await page.waitForTimeout(900); }
    const list = await page.evaluate(sel => [...document.querySelectorAll(sel)].map(g => {
      const r = g.getBoundingClientRect();
      return { name: g.getAttribute('aria-label').split('. ')[0].replace(/^A scratch in the ground near /, ''), on: r.width > 0 && r.top > 40 && r.bottom < innerHeight - 140 && r.left > 0 && r.right < innerWidth };
    }), hoardSel);
    for (const { name } of list.filter(x => x.on && !chests.has(x.name) && CHEST_TARGETS[x.name])) {
      const hoard = await page.evaluateHandle(([sel, n]) => [...document.querySelectorAll(sel)].find(g => g.getAttribute('aria-label').split('. ')[0].endsWith(' ' + n)), [hoardSel, name]).then(h => h.asElement());
      for (let i = 0; i < 7; i++) {
        if (await visible(page, 'button.pop-link')) break;
        const c = await center(page, hoard); if (!c) break;
        const covered = await page.evaluate(([x, y, sel]) => { const hit = document.elementFromPoint(x, y); return !(hit && hit.closest(sel)); }, [c[0], c[1], hoardSel]);
        if (covered) { const close = await visible(page, 'button.c-close'); if (close) { await clickHandle(page, close); await page.waitForTimeout(800); continue; } }
        await page.mouse.click(c[0], c[1]); await page.waitForTimeout(900);
      }
      const pop = await visible(page, 'button.pop-link');
      if (!pop) { tries[name] = await hoard.getAttribute('aria-label'); continue; }
      chests.add(name);
      await shot(page, `map-chest-${name.replace(/\W+/g, '-').toLowerCase()}`);
      const label = (await pop.textContent()).trim(), expect = CHEST_TARGETS[name], words = expect.includes('case') ? 'See the case study' : 'See it in Work';
      ok(area, `${name} chest button says "${words}"`, label === words, label);
      ok(area, `${name} chest opens ${expect}`, (await follow(s, pop)) === expect);
      // Back to the trail, where stepping goes on.
      await page.keyboard.press('Escape'); await page.waitForTimeout(600);
      const back = await visible(page, 'button', { text: 'Back to the trail' });
      if (back) { await clickHandle(page, back); await page.waitForTimeout(1200); }
    }
  };
  let atEnd = false;
  for (let step = 0; step < 45 && !(done.size === 6 && chests.size === 5) && !atEnd; step++) {
    await page.keyboard.press('ArrowDown');
    await page.waitForTimeout(2600);
    atEnd = !!(await visible(page, 'button.ft-talk'));
    const stop = await stopNow();
    if (stop && !done.has(stop)) {
      done.add(stop);
      await shot(page, `map-${stop}`);
      const t = STOP_TARGETS[stop];
      const card = await page.evaluateHandle(id => document.getElementById('h-' + id).closest('.c-card'), stop);
      const btn = await card.asElement().$('button.c-btn');
      const shownBtn = await btn.evaluate(b => b.offsetParent !== null && getComputedStyle(b).display !== 'none');
      if (!t) ok(area, `${stop} card has no button`, !shownBtn);
      else {
        const label = (await btn.textContent()).trim();
        ok(area, `${stop} card button says "${t[0]}"`, label === t[0], label);
        ok(area, `${stop} card button opens ${t[1]}`, (await follow(s, btn)) === t[1]);
      }
    }
    // Chests are tried where a stop's card is up (the trail has started there), and on every step after the last stop.
    if (!atEnd && (stop || done.has('lennard'))) await tryChests();
  }
  ok(area, 'reached every stop with a card', done.size === 6, [...done].join(','));
  ok(area, 'opened every chest', chests.size === 5, ([...chests].join(', ') || 'none') + (Object.keys(tries).length ? ` | last hint where one stayed shut: ${JSON.stringify(tries)}` : ''));
  // The end: step on until the footer shows.
  let talk = atEnd ? await visible(page, 'button.ft-talk') : null;
  for (let i = 0; i < 20 && !talk; i++) { await page.keyboard.press('ArrowDown'); await page.waitForTimeout(2200); talk = await visible(page, 'button.ft-talk'); }
  ok(area, 'the journey’s end shows its footer', !!talk);
  if (talk) {
    await page.waitForTimeout(1500);
    await shot(page, 'map-end');
    for (const [text, expect] of [['Case studies', '/site/case-studies/'], ['Work', '/site/work/#winds']]) {
      const el = await visible(page, '.ft-big .ft-link', { text });
      ok(area, `end ${text} opens ${expect}`, el && (await follow(s, el)) === expect);
    }
    const li = await visible(page, '.ft-small .ft-link', { text: 'LinkedIn' });
    s.outward.length = 0;
    if (li) await clickHandle(page, li);
    await page.waitForTimeout(800);
    ok(area, 'end LinkedIn opens the profile in a new tab, the map staying put', s.outward.some(u => u.startsWith(LINKEDIN)) && !!(await visible(page, 'button.ft-talk')), s.outward.join(' ') || 'nothing opened');
    const resume = await page.evaluate(() => [...document.querySelectorAll('.ft-small .ft-link')].some(b => b.textContent.trim() === 'RESUME' && b.offsetParent !== null));
    ok(area, 'no Resume link at the end', !resume);
    const email = await visible(page, '.ft-small .ft-link', { text: 'Email' });
    if (email) { await clickHandle(page, email); await page.waitForTimeout(400); const p = await panel(page); ok(area, 'end Email opens the Let’s talk panel', p.open && p.view === 'talk'); await page.keyboard.press('Escape'); await page.waitForTimeout(300); }
    talk = await visible(page, 'button.ft-talk');
    // At the end, only keys that step back could move the map; the footer would fade if one got through.
    const endState = () => page.evaluate(() => { const t = document.querySelector('button.ft-talk'); let op = 1; for (let e = t; e; e = e.parentElement) op *= +getComputedStyle(e).opacity; return [document.documentElement.className, getComputedStyle(t).visibility, op > 0.5]; });
    await checkPanel(s, talk, 'map end', { underneath: endState, keys: ['ArrowUp', 'PageUp', 'ArrowLeft', 'Home', 'Shift+Space', 'Backspace'] });
  }
  ok(area, 'no console errors', !s.errors.length, s.errors.slice(0, 3).join(' | '));
  await s.ctx.close();
}

// ---------- Case studies ----------
async function headerRects(page, sel) {
  return page.evaluate(sel => [...document.querySelectorAll(sel)].filter(e => e.getBoundingClientRect().width).map(e => { const r = e.getBoundingClientRect(); return `${e.textContent.trim() || 'mark'}@${Math.round(r.left)},${Math.round(r.top)},${Math.round(r.width)}x${Math.round(r.height)}`; }), sel);
}
async function checkCases() {
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const area = `cases ${w}`;
    const orig = await open('site/case-studies/__orig.html', { w, h });
    await orig.page.waitForTimeout(1500);
    const before = await headerRects(orig.page, '.hdr .hdr-mark, .hdr-links > *');
    await orig.ctx.close();
    const s = await open('site/case-studies/', { w, h, ctxOpts: { permissions: ['clipboard-read', 'clipboard-write'] } });
    await s.page.waitForTimeout(1500);
    const after = await headerRects(s.page, '.hdr .hdr-mark, .hdr-links > *');
    ok(area, 'header looks exactly as before (same boxes)', JSON.stringify(before) === JSON.stringify(after), `${before.join(' ')} | ${after.join(' ')}`);
    await shot(s.page, `cases-${w}`);
    const targets = w >= 720 ? [['Journey', '/site/'], ['Case studies', '/site/case-studies/'], ['Work', '/site/work/#winds']] : [];
    for (const [text, expect] of targets) {
      const el = await visible(s.page, '.hdr-links > *', { text });
      ok(area, `header ${text} opens ${expect}`, el && (await follow(s, el)) === expect);
    }
    ok(area, 'the mark opens the journey', (await follow(s, await visible(s.page, '.hdr-mark'))) === '/site/');
    if (w >= 720) {
      await checkPanel(s, await visible(s.page, '.hdr-links > *', { text: 'Contact' }), area, { underneath: () => s.page.evaluate(() => [scrollX, scrollY, location.hash]) });
    } else {
      const menu = await visible(s.page, '.hdr-links > *', { text: 'Menu' });
      await clickHandle(s.page, menu); await s.page.waitForTimeout(400);
      const p = await panel(s.page);
      ok(area, 'Menu opens the stand-in menu', p.open && p.view === 'menu', JSON.stringify(p));
      await shot(s.page, `${area}-menu`);
      const items = await s.page.evaluate(() => [...document.getElementById('stg-panel').shadowRoot.querySelectorAll('.menu a, .menu button')].map(a => `${a.textContent}${a.getAttribute('aria-current') ? '*' : ''}:${a.getAttribute('href') || ''}`));
      ok(area, 'the menu lists Journey, Case studies (current), Work, Contact', items.join('|') === 'Journey:../|Case studies*:../case-studies/|Work:../work/#winds|Contact:', items.join(' | '));
      const j = await s.page.evaluateHandle(() => document.getElementById('stg-panel').shadowRoot.querySelector('.menu a'));
      ok(area, 'menu Journey opens /site/', (await follow(s, j.asElement())) === '/site/');
      const c = await s.page.evaluateHandle(() => document.getElementById('stg-panel').shadowRoot.querySelector('.menu button'));
      await clickHandle(s.page, c.asElement()); await s.page.waitForTimeout(300);
      ok(area, 'menu Contact turns the panel into Let’s talk', (await panel(s.page)).view === 'talk');
      await s.page.keyboard.press('Escape'); await s.page.waitForTimeout(300);
      ok(area, 'Escape closes it and focus returns to Menu', !(await panel(s.page)).open && (await activeText(s.page)) === 'Menu');
    }
    // Bedrock's stubs, at the bottom of the trench.
    const stubs = await s.page.$$('button.a-stub');
    if (stubs.length) {
      await stubs[0].evaluate(b => b.scrollIntoView({ block: 'center' })); await s.page.waitForTimeout(800);
      const work = await visible(s.page, 'button.a-stub', { text: 'Work' });
      ok(area, 'bedrock Work opens /site/work/#winds', work && (await follow(s, work)) === '/site/work/#winds');
      const talk = await visible(s.page, 'button.a-stub', { text: 'Let' });
      if (talk) { await clickHandle(s.page, talk); await s.page.waitForTimeout(400); const p = await panel(s.page); ok(area, 'bedrock Let’s talk opens the panel', p.open && p.view === 'talk'); await s.page.keyboard.press('Escape'); }
      else ok(area, 'bedrock Let’s talk opens the panel', false, 'not visible');
    } else ok(area, 'bedrock stubs found', false);
    ok(area, 'no console errors', !s.errors.length, s.errors.slice(0, 3).join(' | '));
    await s.ctx.close();
  }
}

// ---------- Work ----------
async function checkWork() {
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const area = `work ${w}`;
    const s = await open('site/work/#winds', { w, h, ctxOpts: { permissions: ['clipboard-read', 'clipboard-write'] } });
    await s.page.waitForTimeout(2000);
    await shot(s.page, `work-${w}`);
    const links = await headerRects(s.page, '.wk-header-links a');
    ok(area, 'header reads Journey, Case studies, Work, Contact (phones without Contact)', links.map(l => l.split('@')[0]).join(',') === (w >= 720 ? 'Journey,Case studies,Work,Contact' : 'Journey,Case studies,Work'), links.join(' '));
    ok(area, 'header links share one line', new Set(links.map(l => l.split(',')[1])).size === 1);
    for (const [text, expect] of [['Journey', '/site/'], ['Case studies', '/site/case-studies/'], ['Work', '/site/work/#winds']]) {
      const el = await visible(s.page, '.wk-header-links a', { text });
      ok(area, `header ${text} opens ${expect}`, el && (await follow(s, el)) === expect);
    }
    ok(area, 'the mark opens the journey', (await follow(s, await visible(s.page, 'button.wk-header-mark'))) === '/site/');
    if (w >= 720) await checkPanel(s, await visible(s.page, '.wk-header-links a', { text: 'Contact' }), area, { underneath: () => s.page.evaluate(() => [scrollY, location.hash, document.querySelectorAll('.wk-open').length]) });
    // An opened piece with a case study: its button goes to that case study. Cards at the crossroads first,
    // then down each road, until two such pieces have been tried.
    const JOBS = [['LennieTV', 'lennietv'], ['Make the Move animations', 'move'], ["Toronto's Notable Building Series", 'buildings'], ['39 Spadina Road', 'spadina'], ['HMC website redesign', 'hmc-website'], ['HMC 2020/21 Annual Report', 'hmc-report'], ['OneBurlington logo redesign', 'oneburlington']];
    let tried = 0;
    for (const [title, id] of JOBS) {
      if (tried >= 2) break;
      // Through a blank page: a goto that only differs by its #fragment would not reload.
      const fresh = async () => { await s.page.goto('about:blank'); await s.page.goto(BASE + 'site/work/#winds'); await s.page.waitForTimeout(1800); };
      await fresh();
      let c = await visible(s.page, `button.w-card[aria-label^="${title} - "]`);
      for (const road of ['Video', 'Motion', 'Screen', 'Print']) {
        if (c) break;
        const sign = await visible(s.page, 'button.w-sign', { text: road });
        if (!sign) continue;
        await clickHandle(s.page, sign); await s.page.waitForTimeout(2200);
        c = await visible(s.page, `button.w-card[aria-label^="${title} - "]`);
        if (!c) await fresh();
      }
      if (!c) continue;
      const label = await c.getAttribute('aria-label');
      await clickHandle(s.page, c); await s.page.waitForTimeout(2000);
      let link = await visible(s.page, 'button.wk-case-link');
      // A card at the crossroads first opens its road with that piece in front; pressing it again opens it.
      if (!link) {
        const again = await visible(s.page, `button.w-card[aria-label^="${title} - "]`);
        if (again) { await clickHandle(s.page, again); await s.page.waitForTimeout(2000); link = await visible(s.page, 'button.wk-case-link'); }
      }
      // On a phone the opened piece scrolls; bring its button into view.
      if (!link) {
        const any = await s.page.$('button.wk-case-link');
        if (any) { await any.evaluate(b => b.scrollIntoView({ block: 'center' })); await s.page.waitForTimeout(600); link = await visible(s.page, 'button.wk-case-link'); }
      }
      await shot(s.page, `${area}-open-${id}`);
      tried++;
      ok(area, `"${label}" opens with its case study button, which opens /site/case-studies/#${id}`, link && (await follow(s, link)) === `/site/case-studies/#${id}`, link ? '' : 'button not visible');
    }
    ok(area, 'found two pieces with a case study to try', tried >= 2, `${tried}`);
    ok(area, 'no console errors', !s.errors.length, s.errors.slice(0, 3).join(' | '));
    await s.ctx.close();
  }
}

// ---------- The review flag ----------
async function checkReview() {
  const s = await open('site/?review&t', { w: 1440, h: 900 });
  await s.page.waitForTimeout(2500);
  const cs = await s.page.$('.hero-links a.stg-wide');
  const to = await cs.getAttribute('href');
  ok('review', 'with ?review, the journey’s joins carry it', to === './case-studies/?review', to);
  await s.ctx.close();
  const c = await open('site/case-studies/?review', { w: 1440, h: 900 });
  await c.page.waitForTimeout(1500);
  const marks = await c.page.evaluate(() => ({ nodraft: !!document.querySelector('.nodraft'), work: document.querySelector('.hdr-links a[href*="work"]') && document.querySelector('.hdr-links a[href*="work"]').getAttribute('href') }));
  ok('review', 'case studies with ?review shows its draft marks and keeps the flag', !marks.nodraft && marks.work === '../work/?review#winds', JSON.stringify(marks));
  await shot(c.page, 'review-cases');
  await c.ctx.close();
  const v = await open('site/case-studies/', { w: 1440, h: 900 });
  await v.page.waitForTimeout(1500);
  ok('review', 'case studies without it hides them', await v.page.evaluate(() => !!document.querySelector('.nodraft')));
  await v.ctx.close();
}

// ---------- The sketches: talk=a|b and menu=a|b, tried from the cover ----------
const inPanel = (page, sel) => page.evaluateHandle(sel => { const h = document.getElementById('stg-panel'); return h ? h.shadowRoot.querySelector(sel) : null; }, sel).then(h => h.asElement());
const sketchGeo = page => page.evaluate(() => {
  const root = document.getElementById('stg-panel').shadowRoot, d = root.querySelector('dialog');
  const box = el => { if (!el) return null; const b = el.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom, cy: b.top + b.height / 2 }; };
  const ink = el => { if (!el) return null; const g = document.createRange(); g.selectNodeContents(el); const b = g.getBoundingClientRect(); return { l: b.left, r: b.right, cy: b.top + b.height / 2 }; };
  const big = root.querySelector('.big .addr');
  return { take: d.dataset.take, view: d.dataset.view, open: d.open, modal: d.matches(':modal'), focus: root.activeElement ? root.activeElement.id || root.activeElement.textContent.trim().slice(0, 16) : '',
    dialog: box(d), mark: box(root.querySelector('.rep-mark')), close: ink(root.querySelector('.rep-close')), name: ink(root.querySelector('.rep-page')), big: big ? Math.max(...[...big.querySelectorAll('.l')].map(l => l.getBoundingClientRect().left + l.scrollWidth)) : null,
    vw: innerWidth, vh: innerHeight };
});
const near = (a, b, d = 1.5) => a != null && b != null && Math.abs(a - b) <= d;
const pageBox = (page, sel, text) => page.evaluate(([sel, text]) => {
  const el = [...document.querySelectorAll(sel)].find(e => !text || e.textContent.trim().toLowerCase() === text);
  if (!el) return null;
  const g = document.createRange(); g.selectNodeContents(el); const t = g.getBoundingClientRect(), b = el.getBoundingClientRect();
  return { l: b.left, t: b.top, r: b.right, b: b.bottom, h: b.height, tl: t.left, tr: t.right, cy: t.top + t.height / 2 };
}, [sel, text]);

async function tryCopy(s, area, sel, said) {
  const btn = await inPanel(s.page, sel);
  await clickHandle(s.page, btn); await s.page.waitForTimeout(300);
  const shown = await s.page.evaluate(said => { const r = document.getElementById('stg-panel').shadowRoot; return (r.querySelector(said) || {}).textContent || ''; }, said);
  const clip = await s.page.evaluate(() => navigator.clipboard.readText().catch(e => 'read failed: ' + e.message));
  ok(area, 'Copy puts the email on the clipboard and says so', /^Copied/.test(shown) && clip === EMAIL, `${shown}, clipboard "${clip}"`);
}
async function tabInside(s, area) {
  await s.page.evaluate(() => document.getElementById('stg-panel').shadowRoot.getElementById('stg-t').focus());
  const seen = [];
  for (let i = 0; i < 7; i++) {
    await s.page.keyboard.press('Tab');
    seen.push(await s.page.evaluate(() => { const a = document.activeElement; if (a && a.id === 'stg-panel') { const x = a.shadowRoot.activeElement; return x ? (x.textContent.trim().slice(0, 14) || x.tagName) : 'panel'; } return !a || a === document.body ? 'browser' : 'PAGE:' + (a.textContent.trim().slice(0, 14) || a.tagName); }));
  }
  ok(area, 'Tab moves through the panel and never onto the page', seen.every(f => !f.startsWith('PAGE:')), seen.join(' > '));
}
async function escapeBack(s, area, opener, word) {
  await s.page.keyboard.press('Escape'); await s.page.waitForTimeout(600);
  const g = await panel(s.page), back = await activeText(s.page);
  ok(area, 'Escape closes it the way it came and focus returns to ' + word, !g.open && back.toLowerCase().startsWith(word.toLowerCase()), `open ${g.open}, focus on "${back.slice(0, 20)}"`);
}

async function checkTakes() {
  const perms = { permissions: ['clipboard-read', 'clipboard-write'] };
  for (const take of ['a', 'b']) for (const [w, h] of [[1440, 900], [390, 844]]) {
    const area = `talk ${take.toUpperCase()} ${w}`;
    const s = await open(`site/?talk=${take}`, { w, h, ctxOpts: perms });
    await heroReady(s.page);
    const contact = await visible(s.page, '.hero-links a', { text: 'Contact' });
    const at = await pageBox(s.page, '.hero-links a', 'contact');
    const mk = await pageBox(s.page, 'a.hero-mark');
    await clickHandle(s.page, contact); await s.page.waitForTimeout(900);
    const g = await sketchGeo(s.page);
    ok(area, `Contact opens take ${take.toUpperCase()} as a modal dialog, focus on its title`, g.open && g.view === 'talk' && g.take === take && g.modal && g.focus === 'stg-t', `${g.view} ${g.take} ${g.modal} ${g.focus}`);
    await shot(s.page, `takes-talk-${take}-${w}`);
    if (take === 'a' && w >= 720) ok(area, 'the card hangs under Contact, right edges together', near(g.dialog.r, at.r) && near(g.dialog.t, at.b + 18), `card ${g.dialog.r.toFixed(1)},${g.dialog.t.toFixed(1)}; Contact ${at.r.toFixed(1)},${at.b.toFixed(1)}`);
    if (take === 'a' && w < 720) ok(area, 'the card sits 12 px in from the phone’s sides and bottom', near(g.dialog.l, 12) && near(g.dialog.r, w - 12) && near(g.dialog.b, h - 12), `${g.dialog.l},${g.dialog.r},${g.dialog.b}`);
    if (take === 'b') {
      ok(area, 'the mark is drawn again exactly where the page has it', near(g.mark.l, mk.l, .6) && near(g.mark.t, mk.t, .6) && near(g.mark.b, mk.b, .6), `${g.mark.l},${g.mark.t},${g.mark.b} vs ${mk.l},${mk.t},${mk.b}`);
      ok(area, 'Close takes Contact’s place: same right edge and line', near(g.close.r, at.tr) && near(g.close.cy, at.cy), `Close ${g.close.r.toFixed(1)},${g.close.cy.toFixed(1)}; Contact ${at.tr.toFixed(1)},${at.cy.toFixed(1)}`);
      ok(area, 'the big address fits the width', g.big <= g.vw - g.mark.l + 1, `ends at ${g.big && g.big.toFixed(1)} of ${g.vw}`);
    }
    await tabInside(s, area);
    await tryCopy(s, area, '[data-act="copy"]', take === 'a' ? '.pill' : '.hint');
    const li = await inPanel(s.page, 'a[href*="linkedin"]');
    s.outward.length = 0; await clickHandle(s.page, li); await s.page.waitForTimeout(500);
    ok(area, 'LinkedIn opens the profile in a new tab', s.outward.some(u => u.startsWith(LINKEDIN)) && (await panel(s.page)).open, s.outward[0] || 'no tab');
    await escapeBack(s, area, contact, 'Contact');
    if (take === 'a') {
      await clickHandle(s.page, contact); await s.page.waitForTimeout(700);
      await s.page.mouse.click(w < 720 ? w / 2 : 40, w < 720 ? 120 : h - 40); await s.page.waitForTimeout(600);
      ok(area, 'a press outside the card closes it', !(await panel(s.page)).open);
    } else {
      await clickHandle(s.page, contact); await s.page.waitForTimeout(700);
      await clickHandle(s.page, await inPanel(s.page, '.rep-close')); await s.page.waitForTimeout(600);
      ok(area, 'Close closes it', !(await panel(s.page)).open);
    }
    const cs = await s.page.$eval('.hero-links a.stg-wide', a => a.getAttribute('href')).catch(() => '');
    if (w >= 720) ok(area, 'the take rides along the joins', cs === `./case-studies/?talk=${take}`, cs);
    ok(area, 'no console errors', !s.errors.length, s.errors.slice(0, 3).join(' | '));
    await s.ctx.close();
  }
  for (const take of ['a', 'b']) {
    const area = `menu ${take.toUpperCase()} 390`;
    const s = await open(`site/case-studies/?menu=${take}`, { w: 390, h: 844, ctxOpts: { ...perms, isMobile: true, hasTouch: true } });
    await s.page.waitForTimeout(1500);
    const menu = await visible(s.page, '.hdr-links > *', { text: 'Menu' });
    const at = await pageBox(s.page, '.hdr-links > *', 'menu');
    const here = await pageBox(s.page, '.hdr-links [aria-current]');
    const mk = await pageBox(s.page, '.hdr-mark');
    await clickHandle(s.page, menu); await s.page.waitForTimeout(900);
    const g = await sketchGeo(s.page);
    ok(area, `Menu opens take ${take.toUpperCase()} as a modal dialog, focus on its title`, g.open && g.view === 'menu' && g.take === take && g.modal && g.focus === 'stg-t', `${g.view} ${g.take} ${g.modal} ${g.focus}`);
    await shot(s.page, `takes-menu-${take}`);
    ok(area, 'the header is drawn again in place: mark, page name, and Close where Menu was',
      near(g.mark.l, mk.l, .6) && near(g.mark.t, mk.t, .6) && near(g.name.l, here.tl) && near(g.name.cy, here.cy) && near(g.close.r, at.tr) && near(g.close.cy, at.cy),
      `mark ${g.mark.l},${g.mark.t} vs ${mk.l},${mk.t}; name ${g.name.l.toFixed(1)},${g.name.cy.toFixed(1)} vs ${here.tl.toFixed(1)},${here.cy.toFixed(1)}; Close ${g.close.r.toFixed(1)},${g.close.cy.toFixed(1)} vs ${at.tr.toFixed(1)},${at.cy.toFixed(1)}`);
    const items = await s.page.evaluate(() => [...document.getElementById('stg-panel').shadowRoot.querySelectorAll('nav a')].map(a => `${a.textContent.replace(/^0\d/, '')}${a.getAttribute('aria-current') ? '*' : ''}:${a.getAttribute('href')}`));
    ok(area, 'it lists Journey, Case studies (here), Work, each keeping the take', items.join('|') === `Journey:../?menu=${take}|Case studies*:../case-studies/?menu=${take}|Work:../work/?menu=${take}#winds`, items.join(' | '));
    const j = await inPanel(s.page, 'nav a');
    ok(area, 'Journey opens /site/ with the take', (await follow(s, j)) === `/site/?menu=${take}`);
    await tabInside(s, area);
    if (take === 'a') {
      await clickHandle(s.page, await inPanel(s.page, '.mtalk')); await s.page.waitForTimeout(500);
      const p = await panel(s.page);
      ok(area, 'Let’s talk turns the sheet into the Let’s talk panel', p.open && p.view === 'talk', JSON.stringify(p));
      await escapeBack(s, area, menu, 'Menu');
      await clickHandle(s.page, menu); await s.page.waitForTimeout(700);
      await s.page.mouse.click(195, 780); await s.page.waitForTimeout(600);
      ok(area, 'a press below the sheet closes it', !(await panel(s.page)).open);
    } else {
      await tryCopy(s, area, '[data-act="copy"]', '.pill');
      await escapeBack(s, area, menu, 'Menu');
    }
    ok(area, 'no console errors', !s.errors.length, s.errors.slice(0, 3).join(' | '));
    await s.ctx.close();
  }
  // Reduced motion: the sketches open and close at once.
  const r = await open('site/case-studies/?talk=b', { w: 1440, h: 900, motion: 'reduce' });
  await r.page.waitForTimeout(1200);
  const c = await visible(r.page, '.hdr-links > *', { text: 'Contact' });
  await clickHandle(r.page, c); await r.page.waitForTimeout(150);
  const open1 = (await panel(r.page)).open;
  await r.page.keyboard.press('Escape'); await r.page.waitForTimeout(60);
  ok('takes', 'with reduced motion they open and close at once', open1 && !(await panel(r.page)).open);
  await r.ctx.close();
  // The cover: pictures load, the try-it links and the pair picker lead where they say.
  const v = await open('', { w: 1440, h: 900 });
  await v.page.waitForTimeout(800);
  const imgs = await v.page.evaluate(async () => { const a = [...document.querySelectorAll('.pic img')]; for (const i of a) { i.loading = 'eager'; try { await i.decode(); } catch (_) {} } return a.map(i => i.naturalWidth > 0); });
  ok('takes', 'the cover shows a picture of every sketch', imgs.length === 8 && imgs.every(Boolean), `${imgs.filter(Boolean).length} of ${imgs.length}`);
  const tries = await v.page.evaluate(() => [...document.querySelectorAll('.take .ways a')].map(a => a.getAttribute('href')));
  ok('takes', 'each take’s link opens its page with the take named', tries.join('|') === 'site/?talk=a|site/?talk=b|site/case-studies/?menu=a|site/case-studies/?menu=b', tries.join(' | '));
  await v.page.$eval('#mix', el => el.scrollIntoView({ block: 'center' })); await v.page.waitForTimeout(200);
  await clickHandle(v.page, await v.page.$('input[name=talk][value=b]'));
  await clickHandle(v.page, await v.page.$('input[name=menu][value=b]'));
  const pair = await v.page.$eval('#pair', a => a.getAttribute('href'));
  ok('takes', 'the pair picker opens Case studies with both takes', pair === 'site/case-studies/?talk=b&menu=b', pair);
  ok('takes', 'the pair link goes there', (await follow(v, await v.page.$('#pair'))) === '/site/case-studies/?talk=b&menu=b');
  await v.ctx.close();
}

(async () => {
  const server = spawn(process.execPath, [path.join(__dirname, 'serve.cjs'), String(PORT)], { stdio: 'ignore' });
  await sleep(500);
  try {
    if (want('files')) checkFiles();
    browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
    if (want('cover')) await checkCover();
    if (want('hero')) await checkHero();
    if (want('cases')) await checkCases();
    if (want('work')) await checkWork();
    if (want('review')) await checkReview();
    if (want('takes')) await checkTakes();
    if (want('map')) await checkMap();
  } catch (e) { ok('run', 'checks ran to the end', false, e.stack.split('\n').slice(0, 3).join(' ')); }
  finally { if (browser) await browser.close(); server.kill(); }
  const failed = results.filter(r => !r.pass);
  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify({ build: build.build, at: new Date().toISOString(), passed: results.length - failed.length, failed: failed.length, results }, null, 2) + '\n');
  console.log(`\n${results.length - failed.length} of ${results.length} checks passed`);
  process.exitCode = failed.length ? 1 : 0;
})();
