// Tries a domain tree the way a visitor does, for what the code review of 2026-12-22 found broken. Fingers, keys, the
// wheel and the browser's own Back, in a real browser at desktop and phone size; nothing is pressed by script.
//   back      Back closes Look closer and leaves the page as it was; Back again leaves the page
//   swipe     one swipe moves one picture, also after Next and Back
//   zoom      two fingers zoom Look closer and one finger then looks around it; Ctrl with the wheel stays the browser's
//   keys      Alt or Cmd with an arrow stays the browser's, and a plain arrow is still the page's
//   pictures  a picture that didn't arrive is asked for again
//   links     a link off the site opens the address it names in a new tab and leaves the page alone; Let's chat opens the card
//   header    the header stands at the same place on every page, whether or not a scroll bar takes room from the page, and
//             what it opens stands under it
//   start     with motion reduced, nothing of the home page's picture shows before the picture does
//   hammer    the game's own rules, as they stand in the page: the pack never drops row after row
//
//   node site/tools/input-check.cjs --tree=<dir> [--only=back,zoom] [--port=8921]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const arg = (name, or) => { const a = process.argv.find(a => a.startsWith(`--${name}=`)); return a ? a.slice(name.length + 3) : or; };
const TREE = path.resolve(arg('tree', path.join(__dirname, '..', 'dist', 'domain'))), PORT = +arg('port', 8921), base = `http://127.0.0.1:${PORT}`;
const ONLY = arg('only', '').split(',').filter(Boolean);
const PIECE = '/work/print/magdalena-mockups/', CASE = '/case-studies/hmc-annual-report/';
const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', mp4: 'video/mp4', json: 'application/json', woff2: 'font/woff2' };
const SIZES = { desktop: { viewport: { width: 1440, height: 900 } }, phone: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } };
const wait = ms => new Promise(done => setTimeout(done, ms));

const server = http.createServer((q, r) => {
  let file = path.join(TREE, decodeURIComponent(new URL(q.url, base).pathname));
  if (!file.startsWith(TREE)) { r.writeHead(403); return r.end(); }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  if (!fs.existsSync(file)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': TYPES[path.extname(file).slice(1)] || 'application/octet-stream' }); r.end(fs.readFileSync(file));
});

// In the page or the contact card: the middle of the first match that is on the glass, drawn and on top.
const spot = ([selector, words]) => {
  const v = visualViewport, card = document.getElementById('stg-panel')?.shadowRoot;
  for (const e of [...document.querySelectorAll(selector), ...(card ? card.querySelectorAll(selector) : [])]) {
    if (words && !new RegExp(words, 'i').test((e.getAttribute('aria-label') || '') + ' ' + e.textContent)) continue;
    const r = e.getBoundingClientRect(), x = r.x + r.width / 2 - v.offsetLeft, y = r.y + r.height / 2 - v.offsetTop;
    if (r.width < 4 || x < 0 || y < 0 || x > v.width || y > v.height || !e.contains(e.getRootNode().elementFromPoint(x + v.offsetLeft, y + v.offsetTop))) continue;
    let seen = 1; for (let n = e; n; n = n.parentElement) seen *= getComputedStyle(n).opacity;
    if (seen > .6) return [x, y];
  }
  return null;
};

class Visitor {
  constructor(page, cdp, touch) { Object.assign(this, { page, cdp, touch, errors: [] }); page.on('pageerror', e => this.errors.push(e.message)); }
  at() { return this.page.evaluate(() => location.pathname); }
  see(selector) { return this.page.evaluate(s => document.querySelectorAll(s).length, selector); }
  scale() { return this.page.evaluate(() => visualViewport.scale); }
  async press(selector, words, rest = 1300) {
    let last = null;
    for (const end = Date.now() + 15000; ; await wait(120)) {
      const now = await this.page.evaluate(spot, [selector, words || '']);
      if (now && last && Math.hypot(now[0] - last[0], now[1] - last[1]) < 1) break;   // standing still
      last = now; if (Date.now() > end) throw Error(`nothing to press: ${selector} ${words || ''} at ${await this.at()}`);
    }
    if (this.touch) await this.page.touchscreen.tap(...last); else await this.page.mouse.click(...last);
    await wait(rest);
  }
  async back(rest = 1600) { await this.page.goBack({ waitUntil: 'commit' }); await wait(rest); }
  // Fingers at places on the glass, one list for each moment. The browser multiplies what it is sent by the zoom.
  async fingers(moments, rest = 900) {
    const send = async (type, points) => { const k = await this.scale(); await this.cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points.map(([x, y], id) => ({ x: x / k, y: y / k, id })) }); };
    for (let n = 1; n <= moments[0].length; n++) await send('touchStart', moments[0].slice(0, n));
    for (const m of moments.slice(1)) { await send('touchMove', m); await wait(16); }
    await send('touchEnd', []); await wait(rest);
  }
  swipe(x0, y0, x1, y1, rest) { return this.fingers(Array.from({ length: 13 }, (_, i) => [[x0 + (x1 - x0) * i / 12, y0 + (y1 - y0) * i / 12]]), rest); }
  // Thumb and finger, slanted, one moving more than the other and both drifting a little, as a hand does it.
  pinch(from, to) { return this.fingers(Array.from({ length: 11 }, (_, i) => { const d = from + (to - from) * i / 10, a = d * .62, b = d * .78, y = 430 - 2 * i; return [[195 - a, y + a], [195 + d * .62, y - b]]; })); }
  // To the first picture of the case study that opens in Look closer.
  async toPicture() { for (let i = 0; i < 6 && !await this.page.evaluate(spot, ['.w-sheet.zm-it', '']); i++) await this.press('.go-next', '', 1700); }
  async lookCloser() { if ((await this.at()).startsWith('/work/')) await this.press('.wk-stage-controls .wk-pill', 'look closer'); else { await this.toPicture(); await this.press('.w-sheet.zm-it'); } }
}
const OPEN = '.wk-zoom, .zm-open';
const COUNTER = "(() => { window.pages = 1; const push = history.pushState; history.pushState = function (...a) { push.apply(this, a); pages++; }; addEventListener('popstate', () => pages++); })()";

(async () => {
  await new Promise(done => server.listen(PORT, '127.0.0.1', done));
  // With the scroll bars Windows draws, which take room from a page. Playwright hides them unless told not to.
  const browser = await chromium.launch({ ignoreDefaultArgs: ['--hide-scrollbars'] }), bad = [], jobs = [];
  const check = (area, name, size, run) => { if (!ONLY.length || ONLY.includes(area)) jobs.push(async () => {
    const context = await browser.newContext(SIZES[size]), page = await context.newPage();
    const say = what => bad.push(`${area}, ${name}, ${size}: ${what}`), is = (what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) say(`${what}: ${JSON.stringify(got)}, not ${JSON.stringify(want)}`); };
    // No visit reaches the visitor counter: a stand-in counts in its place, a page for each new address in the history.
    await context.route(u => u.hostname !== '127.0.0.1', r => /cloudflareinsights/.test(r.request().url()) ? r.fulfill({ status: 200, contentType: 'text/javascript', body: COUNTER }) : r.abort());
    const v = new Visitor(page, await context.newCDPSession(page), size === 'phone');
    v.open = async at => { await page.goto(base + at, { waitUntil: 'load' }); await wait(2500); };
    try { await run(v, is, say, context); for (const e of v.errors) say('error: ' + e); } catch (e) { say(e.message.split('\n')[0]); }
    await context.close();
  }); };

  for (const size of ['desktop', 'phone']) for (const [name, list, at] of [['Work', '/work/print/', PIECE], ['case studies', '/case-studies/', CASE]]) {
    check('back', name, size, async (v, is) => {
      await v.open(list); await v.open(at); await v.lookCloser();
      is('Look closer opens', await v.see(OPEN), 1);
      await v.back(); is('Back closes it and stays', [await v.see(OPEN), await v.at()], [0, at]);
      await v.lookCloser(); await v.press('.wk-zoom, .zm-x'); is('closed by a press', [await v.see(OPEN), await v.at()], [0, at]);
      is('pages counted', await v.page.evaluate(() => window.pages), 1);
      await v.back(2500); is('then one Back leaves', await v.at(), list);
    });
  }
  for (const [name, at] of [['Work', PIECE], ['case studies', CASE]]) {
    check('zoom', name, 'phone', async (v, is, say) => {
      await v.open(at); await v.lookCloser(); await v.pinch(35, 150);
      const k = await v.scale(), x = () => v.page.evaluate(() => { const i = document.querySelector('.wk-zoom-view img, .zm-open .zm-on img').getBoundingClientRect(); return i.x - visualViewport.offsetLeft; });
      if (k < 1.5) say(`two fingers zoom to ${k}`);
      is('it stays open', await v.see(OPEN), 1);
      const a = await x(); await v.swipe(100, 420, 300, 420); if (!(await x() > a + 20)) say('one finger does not move around it'); is('and open', await v.see(OPEN), 1);
    });
    check('zoom', name, 'desktop', async (v, is, say) => {
      await v.page.addInitScript(() => addEventListener('wheel', e => setTimeout(() => { window.taken = e.defaultPrevented; }), { capture: true, passive: true }));
      await v.open(at); await v.lookCloser(); await v.page.mouse.move(720, 450);
      await v.page.keyboard.down('Control'); await v.page.mouse.wheel(0, -100); await v.page.keyboard.up('Control'); await wait(300);
      if (await v.page.evaluate(() => window.taken) !== false) say('Ctrl with the wheel is taken');
    });
  }
  for (const trips of [0, 2]) check('swipe', `after Next and Back ${trips} times`, 'phone', async (v, is) => {
    const on = () => v.page.evaluate(() => [...document.querySelectorAll('.wk-thumbs button')].filter(b => !b.closest('.wk-ghost')).findIndex(b => b.getAttribute('aria-pressed') === 'true'));
    await v.open(PIECE); for (let i = 0; i < trips; i++) { await v.press('button.wk-next'); await v.press('button.wk-back'); }
    const a = await on(), way = a > 3 ? -1 : 1, seen = [], y = await v.page.evaluate(() => { const r = document.querySelector('.wk-stage-main').getBoundingClientRect(); return r.y + r.height / 2; });
    for (let i = 0; i < 3; i++) { await v.swipe(way < 0 ? 110 : 300, y, way < 0 ? 300 : 110, y, 1300); seen.push((await on() - a) * way); }
    is('three swipes move', seen, [1, 2, 3]);
  });
  // A listener set before any of the page's own sees what becomes of each key.
  for (const [name, at, closer] of [['home', '/', 0], ['a Work road', '/work/print/', 0], ['a piece', PIECE, 0], ['a piece, Look closer', PIECE, 1], ['a case study', CASE, 0], ['a case study, Look closer', CASE, 1]]) check('keys', name, 'desktop', async (v, is) => {
    await v.page.addInitScript(() => addEventListener('keydown', e => setTimeout(() => { if (e.key.startsWith('Arrow')) (window.keys ||= []).push(e.defaultPrevented); }), true));
    await v.open(at); if (closer) await v.lookCloser();
    for (const k of ['Alt+ArrowLeft', 'Alt+ArrowRight', 'Meta+ArrowLeft']) await v.page.keyboard.press(k);
    await wait(500); is('taken', await v.page.evaluate(() => window.keys), [false, false, false]); is('the page stays', [await v.at(), await v.see(OPEN)], [at, closer]);
    if (name === 'a Work road') { await v.page.keyboard.press('ArrowRight'); await wait(200); is('a plain arrow is taken', await v.page.evaluate(() => window.keys.pop()), true); }
  });
  // The first answer for each picture is lost. Work shows a small copy (292 px) until the picture is there, the others nothing.
  for (const [name, at, file, among, least] of [
    ['Work', PIECE, /\/work\/media\/magdalena-mockups\./, '.wk-stage .wk-object img', 400],
    ['case studies', '/case-studies/', /\/case-studies\/.*\.webp$/, 'img', 1],
    ['About', '/about/', /\/danial-endrawes/, 'main img', 1],
    ['Current projects', '/projects/', /\/media\/fizzlings-/, '.pic img', 1],
  ]) for (const size of ['desktop', 'phone']) check('pictures', name, size, async (v, is, say, context) => {
    const asked = {}; await context.route(u => u.hostname === '127.0.0.1' && file.test(u.pathname), r => { const u = r.request().url(); asked[u] = (asked[u] || 0) + 1; return asked[u] === 1 ? r.abort('connectionreset') : r.continue(); });
    await v.open(at); if (name === 'case studies') await v.press('.go-next', 'dig here', 2600);
    if (name === 'Current projects') await v.page.evaluate(among => document.querySelector(among).scrollIntoView({ block: 'center' }), among);   // under the first screen on a phone
    await wait(4000);
    const there = await v.page.evaluate(([among, least]) => [...document.querySelectorAll(among)].filter(i => { const r = i.getBoundingClientRect(); return i.getAttribute('src') && r.width > 60 && r.right > 0 && r.x < innerWidth && r.bottom > 0 && r.y < innerHeight && getComputedStyle(i).opacity > .1; }).map(i => i.naturalWidth >= least), [among, least]);
    if (!there.length || there.includes(false)) say(`pictures on screen that are there: ${JSON.stringify(there)}`); if (!Object.keys(asked).length) say('no picture was asked for');
  });
  // Every link in the page that leads off the site is pressed, with a stand-in for the other site; then the contact card's.
  for (const [name, at] of [['Current projects', '/projects/'], ['About', '/about/']]) for (const size of ['desktop', 'phone']) check('links', name, size, async (v, is, say, context) => {
    await context.route(u => u.hostname !== '127.0.0.1', r => r.fulfill({ contentType: 'text/html', body: 'Another site' }));
    await context.route('**/*.pdf', r => r.fulfill({ contentType: 'text/html', body: 'The resume' }));
    const card = () => v.page.evaluate(() => [...document.querySelectorAll('*')].some(e => e.shadowRoot && e.shadowRoot.querySelector('dialog[open]'))), show = s => v.page.evaluate(s => document.querySelector(s).scrollIntoView({ block: 'center' }), s);
    const arrive = async () => { await v.open(at); return v.page.evaluate(() => [...document.querySelectorAll('main a')].filter(a => a.origin !== location.origin).map((a, n) => { a.dataset.out = n; return a.href; })); };
    const out = await arrive(); if (!out.length) say('no link leads off the site');
    const press = async (link, what, to, open) => {
      const opens = context.waitForEvent('page', { timeout: 5000 }).catch(() => null);
      await v.press(link); const tab = await opens; if (tab) await tab.waitForLoadState().catch(() => {});
      is(`${what}: the new tab, the page, the card`, [tab && tab.url(), await v.at(), await card()], [to, at, open]);
      if (tab) await tab.close(); return !!tab;
    };
    for (const [n, to] of out.entries()) { const link = `[data-out="${n}"]`; await show(link); if (!await press(link, `link ${n + 1}`, to, false)) await arrive(); }
    // Let's chat in the page, or Contact in the header where the page has no room for it.
    const chat = await v.page.evaluate(() => document.querySelector('main button[aria-haspopup]').getClientRects().length) ? 'main button[aria-haspopup]' : '[data-stg="talk"]';
    await show(chat); await v.press(chat, 'chat|contact'); is('the card opens', await card(), true);
    await press('dialog[open] a[href*="linkedin"]', 'LinkedIn in the card', 'https://www.linkedin.com/in/danialend/', true);
    await press('dialog[open] a[href$=".pdf"]', 'the resume in the card', `${base}/Danial-Endrawes-Resume.pdf`, true);
  });
  // The mark and the end of each word, on pages that scroll and pages that don't, against Work's, which never does. The home
  // page scrolls when motion is reduced. What a page lines up under the header's end has to end there too.
  const LEVEL = { '/case-studies/': '.h-rail', [CASE]: '.a-in', '/projects/': '.it:last-child figure', '/about/': 'main figure' };
  for (const [w, h] of [[2048, 1065], [1024, 640], [500, 800]]) check('header', `${w} x ${h}`, 'desktop', async (v, is, say) => {
    await v.page.setViewportSize({ width: w, height: h }); let first = null, bars = 0;
    for (const [at, motion] of [['/work/'], ['/'], ['/', 'reduce'], ['/case-studies/'], [CASE], ['/work/print/'], [PIECE], ['/projects/'], ['/about/']]) {
      await v.page.emulateMedia({ reducedMotion: motion || null }); await v.open(at);
      const look = () => v.page.evaluate(level => {
        const shown = [...document.querySelectorAll('[data-stg-mark], [data-stg-links] > *')].filter(e => e.getClientRects().length && getComputedStyle(e).visibility === 'visible').map(e => [e, e.getBoundingClientRect()]);
        const edge = level && document.querySelector(level), scroller = document.querySelector('.a-scroll:not([hidden])') || document.documentElement;
        return { places: shown.map(([e, r]) => [e.matches('[data-stg-mark]') ? r.x : r.right, r.y]).flat(), end: edge ? edge.getBoundingClientRect().right : null, bar: (scroller === document.documentElement ? innerWidth : scroller.offsetWidth) - scroller.clientWidth };
      }, LEVEL[at]);
      const off = now => now.places.length !== first.places.length ? NaN : Math.max(...now.places.map((n, i) => Math.abs(n - first.places[i])));
      let now = await look(); first ||= now; if (now.bar) bars++;
      for (let i = 0; i < 75 && !(off(now) < .3); i++) { await wait(200); now = await look(); }   // the home page's entrance brings the header in
      const what = `${at}${motion ? ', reduced motion' : ''}`, end = Math.max(...now.places.filter((n, i) => i % 2 === 0));
      if (!(off(now) < .3)) say(`${what}: the header stands ${off(now).toFixed(1)} px from where it is on Work`);
      if (now.end !== null && Math.abs(now.end - end) > .3) say(`${what}: ${LEVEL[at]} ends ${(now.end - end).toFixed(1)} px from the header's end`);
      if (at === PIECE) continue;   // an open piece lies over the header on purpose
      // The contact card ends where the word Contact ends; in a narrow window the menu's X stands where Menu stood.
      const from = w < 720 ? '.stg-burger-btn' : '[data-stg-links] > [data-stg="talk"]'; await v.press(from, '', 800);
      const open = () => v.page.evaluate(([from, part]) => {
        const sheet = document.getElementById('stg-panel').shadowRoot.querySelector('dialog[open]'), word = [...document.querySelectorAll(from)].find(e => e.getClientRects().length);
        return sheet ? [sheet.querySelector(part).getBoundingClientRect().right - word.getBoundingClientRect().right, Math.max(innerHeight - document.documentElement.clientHeight, sheet.offsetHeight - sheet.clientHeight)] : [NaN, 0];
      }, [from, w < 720 ? '.rep-close .burger' : '.card']);
      let [apart, sideways] = await open(); for (let i = 0; i < 20 && !(Math.abs(apart) < .3); i++) { await wait(150); [apart, sideways] = await open(); }   // the card grows a little as it comes
      if (!(Math.abs(apart) < .3)) say(`${what}: ${w < 720 ? "the menu's X" : 'the contact card'} ends ${apart.toFixed(1)} px from the word that opens it`);
      if (sideways > 2) say(`${what}: a sideways scroll bar, ${sideways} px high`);
    }
    if (!bars) say('no page had a scroll bar, so this shows nothing');
  });
  // With motion reduced the home page has no loader: its words are there at once, and the picture comes when it is built. Its
  // callouts have no place until then. Looked at right after each painted frame, from the first one on.
  for (const size of ['desktop', 'phone']) check('start', 'home, reduced motion', size, async (v, is, say) => {
    await v.page.emulateMedia({ reducedMotion: 'reduce' });
    await v.page.addInitScript(() => {
      const seen = e => { const s = getComputedStyle(e); return !!e.getClientRects().length && s.visibility === 'visible' && +s.opacity > 0; };
      const callouts = window.callouts = () => { const box = document.querySelector('[data-callouts]'); return box && seen(box) ? [...box.querySelectorAll('span, rect')].filter(seen).map(e => [e.textContent || 'a mark', e.getBoundingClientRect().x, e.getBoundingClientRect().y]) : []; };
      const painted = new MessageChannel(), frame = () => { painted.port2.postMessage(0); requestAnimationFrame(frame); };
      window.early = new Set(); window.looks = 0; requestAnimationFrame(frame);
      painted.port1.onmessage = () => { const art = document.querySelector('.hero-art'); if (art && !seen(art) && document.querySelector('[data-callouts]')) { looks++; for (const [what] of callouts()) early.add(what); } };
    });
    await v.open('/'); await v.page.waitForFunction(() => getComputedStyle(document.querySelector('.hero-art')).visibility === 'visible', null, { timeout: 20000 });
    is('shown before the picture', await v.page.evaluate(() => [...early]), []);
    if (await v.page.evaluate(() => looks) < 5) say('the picture was there at once, so this shows nothing');
    await v.press('[data-craft]', 'video'); const places = await v.page.evaluate(() => callouts());
    if (!places.length || places.some(([, x, y]) => x < 20 && y < 20)) say(`Video's callouts beside the picture: ${JSON.stringify(places)}`);
  });
  if (!ONLY.length || ONLY.includes('hammer')) jobs.push(async () => {
    const page = fs.readFileSync(path.join(TREE, 'index.html'), 'utf8');
    const { HAMMER } = JSON.parse(/<script[^>]*id="map-data"[^>]*>([\s\S]*?)<\/script>/.exec(page)[1]), rules = /\/\/ ---- hammer\.mjs ----\n([\s\S]*?)\n\/\/ ---- /.exec(page)[1];
    const game = new Function('HAMMER', rules + '\nreturn { hammerStart, hammerStep, hammerPick };')(HAMMER);
    let dropped = 0;
    for (let seed = 1; seed <= 60; seed++) {
      const s = game.hammerStart(seed); let wave = s.wave, low = s.descent, row = 0;
      while (s.phase !== 'end') {
        if (s.phase === 'runes') { game.hammerPick(s, Math.max(0, s.choices.findIndex(c => c >= 0))); low = s.descent; continue; }
        // stands under the lowest and nearest of the pack and throws whenever the hammer is back
        let to = null; for (const f of s.foes) if (f.live && (!to || f.y > to.y + 4 || Math.abs(f.y - to.y) <= 4 && Math.abs(f.x - s.x) < Math.abs(to.x - s.x))) to = f;
        game.hammerStep(s, { target: to ? to.x : s.x, throw: s.hammer.mode === 'held' }, HAMMER.step);
        if (s.wave !== wave) { wave = s.wave; row = 0; } else row = s.descent > low ? row + 1 : 0;
        low = s.descent; if (row > 3) { dropped++; break; }
      }
      await wait(0);
    }
    if (dropped) bad.push(`hammer: in ${dropped} of 60 games the pack drops to the bridge at once`);
  });

  const total = jobs.length;
  await Promise.all(Array.from({ length: 4 }, async () => { while (jobs.length) await jobs.shift()(); }));
  await browser.close(); server.close();
  for (const line of bad) console.log(line);
  console.log(`${total} checks, ${bad.length} problems`); process.exit(bad.length ? 1 : 0);
})();
