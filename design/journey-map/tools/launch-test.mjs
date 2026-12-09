// 2026-12-08, NOTES-1208 part 2: the phone step control in its desktop form (Dan), the hovers (staging's launch spec B) and
// the jury's fixes 3, 4, 6, 9 and 14 (spec D), by real input on dist/journey-joined.html, without the test clock.
// L1: on a phone the back button and a 200 px pill float, centred, 14 px above the bottom edge, gap 12, round ends, no band;
// the timeline sits 12 px above them (390x844, 360x640, 320x568; a stop and the map). Since 2026-12-09 (Dan: "lets add another
// button next to set out "explore the map""), on the map's Set out beat Explore the map stands 12 px right of the pill, the
// three centred together across the width less 16 px a side: the pill keeps 200 px while Explore has at least 86 px (so 200
// from 390 px wide, 170 at 360, 130 at 320), Explore takes the rest up to 150 px, its words inside it; at a stop it is not there.
// L2: a real pointer: the cream pill floods red (posterRed) with Paper words and its arrow moves 6 px; the round back button
// and the outlined top pill fill Paper with Ink; Let's chat and Start the journey answer (since the jury's first screen, Start
// is a cream pill that floods red like Next); leaving restores; a moving pill does not answer; reduced motion keeps the
// colours and drops the move; a phone tap leaves no hover colour.
// L3: one h1 (the hero's name; the map's title is an h2), Pause's box at least 24 px tall with its word 8 px in, empty find
// hints without height.
// L4: reduced motion: no loader, the words shown from the start, no hidden texts and no h1 to spare once the page settles.
// L5 (since 2026-12-08 22:39Z, Dan's pick "the name after the loader", which withdrew the jury's fix 3): under motion the name
// and the intro stay hidden behind the loader until its burst and type in after it; the hero never takes name-first; at rest
// the name is whole, with no mask (1440x900 and 390x844).
// L6: the hero's loop and stars draw nothing while the tab is hidden (played to the page: headless Chromium never hides a
// page) or once the map is open, and draw again on return.
// L7 (2026-12-08, the build 50 jury's first screen, Dan: "ok approved"): Start the journey is the cream pill under the intro
// (26 px under it, 18 below 720 px wide; on its left edge; 230 x 44, 200 x 48 up to 640 px wide), before the crafts in the Tab
// order, with a focus ring, and a press at its centre reaches it; on short screens (landscape up to 679 px tall, portrait
// phones under 630) it stands in the foot row beside Pause instead, clear of the crafts (under the picture's column at 369 px
// tall or less); the corner's words stand down but keep the foot's 44 px row, so Pause keeps its place; the dotted trail runs
// along the lower edge to its red X and never within 8 px of the crafts (it stands down where it would be: the short
// screens); held by the hero's entrance hold, the pill rises after the intro and the trail wipes in with the foot. Reduced
// motion: neither, and the corner's words.
// L8 (2026-12-08, the build 50 jury's item 2, Dan: "ok lets fix"; with staging): back on the journey from another page (the
// staging kit's return switch as joins.js has it: skip-loader before the first paint and its __ready setter, with staging's
// narrowed wait, only the picture unseen until ready), at the map's top: the name shows by the second frame that has the hero
// (reduced motion: before ready), never hides again, and the name's lines, the intro, the pill, the crafts and Pause never
// move, through the move into the stage, ready and the picture's fade; no entrance piece is ever made; the picture and the
// trail are unseen until ready and whole after; the hero has ended its loading itself when the kit looks (1440x900, 390x844,
// 844x390; reduced motion 1440x900). A return to a kept stop and a review time (?t) keep their own paths (no jm-back-top).
// Usage: node tools/launch-test.mjs [dist folder]; ONLY=L1,L3 runs just those parts.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
const S = '/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad', O = join(S, 'launch/test');
const root = resolve(process.argv[2] || 'dist');
const require = createRequire(join(S, 'crit37/r1/integrity/s/lib.cjs')), { chromium } = require('playwright');
mkdirSync(O, { recursive: true });
const file = join(O, 'page.html');
writeFileSync(file, readFileSync(join(root, 'journey-joined.html'), 'utf8').replace('<head>', '<head><base href="file://' + root + '/">'));
const fails = [], out = {}, errors = [];
const check = (v, m) => { if (!v) fails.push(m); };
const near = (a, b, d = 0.6) => Math.abs(a - b) <= d;
const ONLY = process.env.ONLY?.split(','), want = k => !ONLY || ONLY.includes(k);
const browser = await chromium.launch({ timeout: 60000, args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'] });
async function open(w, h, { rm = false, query = '', init = null, phone = w < 641, page = file } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: phone, isMobile: phone, reducedMotion: rm ? 'reduce' : 'no-preference' });
  await ctx.route(/^https?:/, r => r.abort()); if (init) await ctx.addInitScript(init);
  const p = await ctx.newPage(), key = w + 'x' + h + (rm ? ' rm' : '');
  p.on('pageerror', e => errors.push(key + ' ' + e.message)); p.on('console', m => { if (m.type() === 'error') errors.push(key + ' console ' + m.text()); });
  await p.goto('file://' + page + query);
  return { ctx, p, key };
}
const box = (p, sel) => p.evaluate(s => { const e = document.querySelector(s); if (!e || e.hidden || getComputedStyle(e).display === 'none') return null; const r = e.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height }; }, sel);
const settled = p => p.waitForFunction(() => window.__jm?.finds && !/jm-moving|jm-flying|jm-open/.test(document.documentElement.className), null, { timeout: 90000 });
// Colours and the arrow's offset once every transition on the element and its arrow has ended.
const look = (p, sel) => p.evaluate(async s => {
  const e = document.querySelector(s); if (!e) return null; const a = e.querySelector('.arr');
  for (let i = 0; i < 100 && [e, a].some(x => x?.getAnimations().some(n => n.playState === 'running')); i++) await new Promise(r => setTimeout(r, 30));
  const c = getComputedStyle(e), m = a && new DOMMatrixReadOnly(getComputedStyle(a).transform === 'none' ? undefined : getComputedStyle(a).transform);
  return { bg: c.backgroundColor, fg: c.color, bd: c.borderTopColor, dx: m ? Math.round(m.m41 * 10) / 10 : null };
}, sel);
const centre = async (p, sel) => { const b = await box(p, sel); return [b.l + b.w / 2, b.t + b.h / 2]; };
const RED = 'rgb(192, 38, 46)', PAPER = 'rgb(247, 246, 243)', INK = 'rgb(21, 19, 20)', CREAM_REST = c => c.bg !== RED;

// L1. The phone control.
if (want('L1')) for (const [w, h] of [[390, 844], [360, 640], [320, 568]]) for (const beat of ['map', 'laurier']) {
  const { ctx, p, key } = await open(w, h, { query: '?t&beat=' + beat });
  try {
    await settled(p); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(800);
    const back = await box(p, '.go-back'), next = await box(p, '.go-next'), tl = await box(p, '.tl'), go = await box(p, '.go'), wide = await box(p, '.go-explore');
    const s = await p.evaluate(() => { const n = document.querySelector('.go-next'), b = document.querySelector('.go-back'), g = document.querySelector('.go');
      const t = [], walk = document.createTreeWalker(n, NodeFilter.SHOW_TEXT), words = document.createRange();
      while (walk.nextNode()) { if (!walk.currentNode.data.trim()) continue; words.selectNodeContents(walk.currentNode); t.push(...[...words.getClientRects()].filter(r => r.width)); }
      const e = document.querySelector('.go-explore'), ew = document.createRange(); ew.selectNodeContents(e); const x = [...ew.getClientRects()].filter(r => r.width);
      return { nr: parseFloat(getComputedStyle(n).borderTopLeftRadius), br: parseFloat(getComputedStyle(b).borderTopLeftRadius), goBg: getComputedStyle(g).backgroundColor,
        wl: Math.min(...t.map(r => r.left)), wr: Math.max(...t.map(r => r.right)), wt: Math.min(...t.map(r => r.top)), wb: Math.max(...t.map(r => r.bottom)), lines: t.length,
        xl: Math.min(...x.map(r => r.left)), xr: Math.max(...x.map(r => r.right)), xt: Math.min(...x.map(r => r.top)), xb: Math.max(...x.map(r => r.bottom)) }; });
    out['L1 ' + key + ' ' + beat] = { back, next, wide, tl, go, ...s };
    const tag = 'L1 ' + key + ' ' + beat, map = beat === 'map', room = w - 56 - 48, pill = map ? Math.min(200, room - 86) : 200, right = map ? wide?.r : next?.r;
    check(next && near(next.w, pill) && near(next.h, 48), tag + ' the pill is not ' + pill + ' x 48: ' + JSON.stringify(next));
    if (map) check(wide && near(wide.w, Math.min(150, room - pill)) && near(wide.h, 48) && near(wide.l - next.r, 12) && near(wide.t, next.t) && s.xl >= wide.l + 8 && s.xr <= wide.r - 8 && s.xt >= wide.t && s.xb <= wide.b, tag + ' Explore the map is off: ' + JSON.stringify(wide) + ' ' + [s.xl, s.xr, s.xt, s.xb]);
    else check(!wide || wide.w < .5, tag + ' Explore the map shows at a stop: ' + JSON.stringify(wide));
    if (map) check(s.lines === 1, tag + ' Set out wraps: ' + s.lines + ' lines');
    check(back && near(back.w, 48) && near(back.h, 48), tag + ' the back button is not 48 round: ' + JSON.stringify(back));
    check(s.nr >= 24 && s.br >= 24, tag + ' ends are not round: ' + s.nr + ', ' + s.br);
    check(back && next && near(next.l - back.r, 12) && near(back.t, next.t), tag + ' gap or row off');
    check(back && right && near(back.l, w - right, 1), tag + ' not centred: ' + back?.l + ' / ' + (w - right));
    check(next && near(h - next.b, 14), tag + ' not 14 px above the bottom: ' + (h - next?.b));
    check(s.goBg === 'rgba(0, 0, 0, 0)' && go.w < w - 2 * (map ? 16 : 20) + .6, tag + ' a band behind the buttons: ' + s.goBg + ' ' + go.w);
    check(tl && next && near(next.t - tl.b, 12), tag + ' the timeline is not 12 px above the control: ' + (next?.t - tl?.b));
    check(s.wl >= next.l + 8 && s.wr <= next.r - 8 && s.wt >= next.t && s.wb <= next.b, tag + ' the words leave the pill');
  } finally { await ctx.close(); }
}

// L2. Hovers by a real pointer.
if (want('L2')) {
  { const { ctx, p } = await open(1440, 900, { query: '?t&beat=laurier' });
    try {
      await settled(p); await p.waitForTimeout(600);
      check(await p.evaluate(() => matchMedia('(hover: hover) and (pointer: fine)').matches), 'L2 desktop has no hover media');
      await p.mouse.move(5, 450); const nextRest = await look(p, '.go-next'), backRest = await look(p, '.go-back');
      await p.mouse.move(...await centre(p, '.go-next'), { steps: 4 }); const nextHover = await look(p, '.go-next');
      await p.mouse.move(...await centre(p, '.go-back'), { steps: 4 }); const backHover = await look(p, '.go-back'), nextLeft = await look(p, '.go-next');
      await p.mouse.move(5, 450); const backLeft = await look(p, '.go-back');
      Object.assign(out, { L2: { nextRest, nextHover, nextLeft, backRest, backHover, backLeft } });
      check(CREAM_REST(nextRest) && nextRest.dx === 0, 'L2 pill at rest: ' + JSON.stringify(nextRest));
      check(nextHover.bg === RED && nextHover.fg === PAPER && nextHover.dx === 6, 'L2 pill hover: ' + JSON.stringify(nextHover));
      check(nextLeft.bg === nextRest.bg && nextLeft.fg === nextRest.fg && nextLeft.dx === 0, 'L2 pill after leaving: ' + JSON.stringify(nextLeft));
      check(backHover.bg === PAPER && backHover.fg === INK && backHover.bd === PAPER, 'L2 back hover: ' + JSON.stringify(backHover));
      check(backLeft.bg === backRest.bg && backLeft.fg === backRest.fg, 'L2 back after leaving: ' + JSON.stringify(backLeft));
      // A press starts a move: the pill under the pointer does not answer while it moves.
      const at = await centre(p, '.go-next'); await p.mouse.move(...at); await p.mouse.down(); await p.mouse.up();
      await p.waitForFunction(() => /jm-moving|jm-flying/.test(document.documentElement.className), null, { timeout: 5000 });
      const moving = await p.evaluate(() => { const e = document.querySelector('.go-next'), c = getComputedStyle(e); return { bg: c.backgroundColor, moving: /jm-moving|jm-flying/.test(document.documentElement.className) }; });
      out.L2.moving = moving; check(!moving.moving || moving.bg !== RED, 'L2 the pill answers while moving: ' + JSON.stringify(moving));
    } finally { await ctx.close(); } }
  { const { ctx, p } = await open(1440, 900, { query: '?t&beat=end' });
    try {
      await settled(p); await p.waitForTimeout(800);
      for (const sel of ['.ft-talk', '.go-top']) {
        await p.mouse.move(5, 5); const rest = await look(p, sel); await p.mouse.move(...await centre(p, sel), { steps: 3 }); const hover = await look(p, sel);
        out.L2[sel] = { rest, hover };
        if (sel === '.ft-talk') check(hover.bg === RED && hover.fg === PAPER && hover.dx === 6 && rest.dx === 0, 'L2 Let\'s chat hover: ' + JSON.stringify({ rest, hover }));
        else check(hover.bg === PAPER && hover.fg === INK, 'L2 top pill hover: ' + JSON.stringify({ rest, hover }));
      }
    } finally { await ctx.close(); } }
  { const { ctx, p } = await open(1440, 900);
    try {
      await p.waitForFunction(() => window.__hero && !window.__hero.loading && window.__hero.entering === null, null, { timeout: 90000 });
      await p.mouse.move(5, 450); const rest = await look(p, '.jm-start'); await p.mouse.move(...await centre(p, '.jm-start'), { steps: 3 }); const hover = await look(p, '.jm-start');
      // 2026-12-08, the jury's first screen: Start the journey is a cream pill now and floods red like Next.
      out.L2.start = { rest, hover }; check(rest.bg === PAPER && rest.fg === INK && rest.dx === 0 && hover.bg === RED && hover.fg === PAPER && hover.dx === 6, 'L2 Start the journey hover: ' + JSON.stringify({ rest, hover }));
    } finally { await ctx.close(); } }
  { const { ctx, p } = await open(1440, 900, { rm: true });
    try {
      await p.waitForFunction(() => window.__ready && window.__jm?.finds, null, { timeout: 90000 });
      await p.locator('.ft-talk').first().scrollIntoViewIfNeeded(); await p.waitForTimeout(600);
      await p.mouse.move(5, 5); const rest = await look(p, '.ft-talk'); await p.mouse.move(...await centre(p, '.ft-talk'), { steps: 3 }); const hover = await look(p, '.ft-talk');
      out.L2.rm = { rest, hover }; check(hover.bg === RED && hover.fg === PAPER && hover.dx === 0, 'L2 reduced motion Let\'s chat: ' + JSON.stringify({ rest, hover }));
    } finally { await ctx.close(); } }
  { const { ctx, p } = await open(390, 844, { query: '?t&beat=laurier' });
    try {
      await settled(p); await p.waitForTimeout(600);
      check(!(await p.evaluate(() => matchMedia('(hover: hover) and (pointer: fine)').matches)), 'L2 the phone matches hover media');
      await p.locator('.go-next').first().tap(); await settled(p); await p.waitForTimeout(600);
      const after = await look(p, '.go-next'); out.L2.phoneTap = after; check(after.bg !== RED && after.dx === 0, 'L2 a tap left a hover: ' + JSON.stringify(after));
    } finally { await ctx.close(); } }
}

// L3. One h1, Pause's box, empty hints.
if (want('L3')) for (const [w, h] of [[1440, 900], [390, 844]]) {
  const { ctx, p, key } = await open(w, h);
  try {
    await p.waitForFunction(() => window.__ready && window.__jm?.finds, null, { timeout: 90000 });
    const r = await p.evaluate(() => { const pause = document.querySelector('.hero-pause'), pr = pause.getBoundingClientRect(), range = document.createRange(); range.selectNodeContents(pause);
      const t = [...range.getClientRects()].filter(x => x.width)[0];
      return { h1: [...document.querySelectorAll('h1')].map(e => e.className), title: document.querySelector('#jm .sr, main .sr')?.tagName, pause: { h: pr.height, w: pr.width, in: t ? t.top - pr.top : null, left: t ? t.left - pr.left : null },
        hints: [...document.querySelectorAll('.find-hint')].filter(e => !e.textContent.trim()).map(e => e.getBoundingClientRect().height) }; });
    out['L3 ' + key] = r;
    check(r.h1.length === 1 && /hero-name/.test(r.h1[0]), 'L3 ' + key + ' h1s: ' + JSON.stringify(r.h1));
    check(r.title === 'H2', 'L3 ' + key + ' the map title is ' + r.title);
    check(r.pause.h >= 24 && near(r.pause.in, 8, 1) && near(r.pause.left, 8, 1), 'L3 ' + key + ' Pause box: ' + JSON.stringify(r.pause));
    check(r.hints.every(x => x === 0), 'L3 ' + key + ' an empty hint has height: ' + JSON.stringify(r.hints));
  } finally { await ctx.close(); }
}

// L4. Reduced motion, the jury's pass: no loader, nothing hidden that should read.
if (want('L4')) {
  const { ctx, p } = await open(1440, 900, { rm: true, init: () => { window.__first = null; const seen = () => { const n = document.querySelector('.hero-name'); if (!n) return requestAnimationFrame(seen);
    const c = getComputedStyle(n), l = document.querySelector('.hero-loader'); window.__first = { vis: c.visibility, op: c.opacity, loader: l ? getComputedStyle(l).display : 'none' }; }; requestAnimationFrame(seen); } });
  try {
    await p.waitForEvent('load').catch(() => {}); await p.waitForFunction(() => window.__ready, null, { timeout: 90000 }); await p.waitForTimeout(2500);
    const r = await p.evaluate(() => ({ first: window.__first, hidden: [...document.querySelectorAll('h1,h2,h3,p,a')].filter(e => { const c = getComputedStyle(e), b = e.getBoundingClientRect(); return b.height > 0 && (c.visibility === 'hidden' || +c.opacity < 0.05) && !e.closest('[hidden],.sr'); }).map(e => e.tagName + '.' + e.className),
      loader: getComputedStyle(document.querySelector('.hero-loader') || document.body).display, h1: document.querySelectorAll('h1').length, sayMask: getComputedStyle(document.querySelector('.hero-say')).maskImage }));
    out.L4 = r;
    check(r.first && r.first.vis === 'visible' && +r.first.op === 1 && r.first.loader === 'none', 'L4 first frame: ' + JSON.stringify(r.first));
    check(r.hidden.length === 0, 'L4 hidden texts: ' + JSON.stringify(r.hidden));
    check(r.h1 === 1 && r.sayMask === 'none', 'L4 h1 count or a mask left: ' + JSON.stringify(r));
  } finally { await ctx.close(); }
}

// L5. The name and the intro at once, over the loader.
if (want('L5')) for (const [w, h] of [[1440, 900], [390, 844]]) {
  const { ctx, p, key } = await open(w, h, { init: () => {
    window.__lcp = []; new PerformanceObserver(l => { for (const e of l.getEntries()) window.__lcp.push({ t: e.startTime, say: !!e.element?.closest?.('.hero-say'), el: e.element?.tagName + '.' + e.element?.className }); }).observe({ type: 'largest-contentful-paint', buffered: true });
    const L = window.__l5 = { frames: 0, loadingFrames: 0, shownWhileLoading: [], nameFirst: false, burstAt: null, typingAtBurst: null, landedAt: null, clips: [] };
    const tick = () => {
      const hero = document.querySelector('.hero'), n = hero?.querySelector('.hero-name'), lede = hero?.querySelector('.hero-lede');
      if (hero && n && lede) {
        L.frames++;
        if (hero.classList.contains('name-first')) L.nameFirst = true;
        const loading = hero.classList.contains('is-loading'), bursting = hero.classList.contains('is-bursting');
        if (bursting && L.burstAt === null) L.burstAt = L.frames;
        if (loading && !bursting) {
          L.loadingFrames++;
          for (const e of [n, lede]) if (getComputedStyle(e).visibility !== 'hidden' && L.shownWhileLoading.length < 5) L.shownWhileLoading.push(L.frames + ' ' + e.className);
        }
        // The entrance clips each name line from its measure on (has-entrance) and its letters rise into it one by one after
        // the burst (entrance.mjs: each .entrance-letter's translateY falls to none).
        const typing = !!n.querySelector('.name-line.has-entrance'), letter = n.querySelector('.entrance-letter');
        if (L.burstAt === L.frames) L.typingAtBurst = typing;
        if (L.burstAt !== null && letter) { const c = letter.style.transform || 'none'; if (L.clips.at(-1) !== c && L.clips.length < 400) L.clips.push(c); }
        if (L.burstAt !== null && !typing && L.landedAt === null) L.landedAt = L.frames;
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick); } });
  try {
    await p.waitForFunction(() => window.__hero && !window.__hero.loading && window.__hero.entering === null, null, { timeout: 90000 }); await p.waitForTimeout(300);
    const r = await p.evaluate(() => ({ l5: window.__l5, lcp: window.__lcp,
      rest: (() => { const hero = document.querySelector('.hero'), n = document.querySelector('.hero-name'), c = getComputedStyle(n); return { vis: c.visibility, op: c.opacity, mask: c.maskImage, typing: !!n.querySelector('.has-entrance'), nameFirst: hero.classList.contains('name-first') }; })() }));
    out['L5 ' + key] = r;
    const l = r.l5;
    check(!l.nameFirst && !r.rest.nameFirst, 'L5 ' + key + ' the hero took name-first under motion');
    check(l.loadingFrames > 0 && l.shownWhileLoading.length === 0, 'L5 ' + key + ' the words show before the burst: ' + JSON.stringify(l));
    check(l.burstAt !== null && l.typingAtBurst === true && l.landedAt > l.burstAt && l.clips.length >= 3, 'L5 ' + key + ' the name does not type in after the burst: ' + JSON.stringify({ ...l, clips: l.clips.length }));
    check(r.rest.vis === 'visible' && +r.rest.op === 1 && r.rest.mask === 'none' && !r.rest.typing, 'L5 ' + key + ' the name at rest: ' + JSON.stringify(r.rest));
  } finally { await ctx.close(); }
}

// L6. The hero's loop and stars rest while the tab is hidden or the map is open.
if (want('L6')) {
  const { ctx, p } = await open(1440, 900, { init: () => {
    const c = window.__pt = { gl: 0, raf: 0 };
    for (const P of [WebGLRenderingContext.prototype, WebGL2RenderingContext.prototype]) for (const m of ['drawArrays', 'drawElements', 'drawArraysInstanced', 'drawElementsInstanced']) {
      const f = P[m]; if (!f) continue; P[m] = function (...a) { if (this.canvas?.classList?.contains('hero-art')) c.gl++; return f.apply(this, a); };
    }
    const raf = window.requestAnimationFrame.bind(window); window.requestAnimationFrame = cb => raf(t => { c.raf++; cb(t); });
  } });
  const snap = () => p.evaluate(() => ({ t: window.__hero.t, gl: window.__pt.gl, raf: window.__pt.raf }));
  const span = async ms => { const a = await snap(); await p.waitForTimeout(ms); const b = await snap(); return { dt: +(b.t - a.t).toFixed(3), gl: b.gl - a.gl, raf: b.raf - a.raf }; };
  const hide = on => p.evaluate(on => {
    if (on) { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => 'hidden' }); }
    else { delete document.hidden; delete document.visibilityState; }
    document.dispatchEvent(new Event('visibilitychange'));
  }, on);
  try {
    await p.waitForFunction(() => window.__hero && !window.__hero.loading && window.__hero.entering === null, null, { timeout: 90000 }); await p.waitForTimeout(800);
    const r = { shown: await span(1500) }; await hide(true); await p.waitForTimeout(200); r.hidden = await span(1500); await hide(false); await p.waitForTimeout(400); r.back = await span(1500);
    await p.mouse.click(...await centre(p, '.jm-start'));
    await p.waitForFunction(() => document.documentElement.dataset.beat === 'map' && !/jm-moving|jm-flying/.test(document.documentElement.className), null, { timeout: 60000 }); await p.waitForTimeout(800);
    r.map = await span(1500); await hide(true); await p.waitForTimeout(200); r.mapHidden = await span(1500); await hide(false);
    out.L6 = r;
    check(r.shown.gl > 0 && r.shown.dt > 0, 'L6 the hero does not draw while shown: ' + JSON.stringify(r.shown));
    check(r.hidden.gl === 0 && r.hidden.dt === 0, 'L6 the hero draws in a hidden tab: ' + JSON.stringify(r.hidden));
    check(r.back.gl > 0 && r.back.dt > 0, 'L6 the hero does not come back: ' + JSON.stringify(r.back));
    check(r.map.gl === 0 && r.map.dt === 0, 'L6 the hero draws under the open map: ' + JSON.stringify(r.map));
    check(r.mapHidden.gl === 0 && r.mapHidden.raf === 0, 'L6 frames run in a hidden tab on the map: ' + JSON.stringify(r.mapHidden));
  } finally { await ctx.close(); }
}

// L7. The jury's first screen.
if (want('L7')) {
  const sizes = [[1440, 900, 'on'], [1280, 720, 'any'], [390, 844, 'on'], [360, 640, 'any'], [844, 390, 'off'], [667, 340, 'off'], [320, 568, 'off']];
  for (const [w, h, trailWant] of sizes) {
    const { ctx, p, key } = await open(w, h);
    try {
      await p.waitForFunction(() => window.__hero && !window.__hero.loading && window.__hero.entering === null, null, { timeout: 90000 });
      await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(400);
      const r = await p.evaluate(() => {
        const q = s => document.querySelector(s), R = e => { const b = e.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom, w: b.width, h: b.height }; };
        const crafts = q('.hero-crafts'), li = crafts.lastElementChild, btn = li.querySelector('button'), cue = q('[data-cue]'), trail = q('.jm-trail');
        const words = crafts.getBoundingClientRect().bottom - (parseFloat(getComputedStyle(li).borderBottomWidth) ? 0 : parseFloat(getComputedStyle(btn).paddingBottom));
        const shown = getComputedStyle(trail).display !== 'none', tb = trail.getBoundingClientRect(), k = shown ? tb.width / trail.viewBox.baseVal.width : 1;
        const cr = crafts.getBoundingClientRect(), dots = (q('.jm-trail-dots')?.getAttribute('d') || '').slice(1).split('L').map(xy => xy.split(' ').map(Number));
        const x = q('.jm-trail-x')?.getAttribute('d').match(/^M(-?[\d.]+) (-?[\d.]+)/)?.slice(1).map(Number);
        let high = Infinity; // the trail's highest ink over the crafts, on screen
        for (const [px, py] of dots) { const sx = tb.left + px * k; if (sx >= cr.left - 8 && sx <= cr.right + 8) high = Math.min(high, tb.top + py * k); }
        if (x && tb.left + (x[0] + 16) * k >= cr.left - 8 && tb.left + (x[0] - 0) * k <= cr.right + 8) high = Math.min(high, tb.top + x[1] * k);
        const hit = (b => { const e = document.elementFromPoint(b.left + b.width / 2, b.top + b.height / 2); return !!e && q('.jm-start').contains(e); })(q('.jm-start').getBoundingClientRect());
        return { lede: R(q('.hero-lede')), pill: R(q('.jm-start')), first: R(crafts.firstElementChild), crafts: R(crafts), box: R(q('.hero-box')), cue: { ...R(cue), vis: getComputedStyle(cue).visibility }, pause: R(q('.hero-pause')),
          words, shown, high, hit, end: x ? tb.left + x[0] * k : null, pillStyle: (c => ({ bg: c.backgroundColor, fg: c.color, r: c.borderTopLeftRadius }))(getComputedStyle(q('.jm-start'))) };
      });
      out['L7 ' + key] = r;
      const phone = w < 720, small = w <= 640, foot = (w > h && h <= 679) || (w < h && w <= 719 && h <= 629);
      check(near(r.pill.h, small ? 48 : 44) && (small ? near(r.pill.w, 200) : r.pill.w >= 230 - 0.5) && r.hit, 'L7 ' + key + ' the pill size or a press misses it: ' + JSON.stringify(r.pill));
      check(r.pillStyle.bg === PAPER && r.pillStyle.fg === INK, 'L7 ' + key + ' the pill colours: ' + JSON.stringify(r.pillStyle));
      if (!foot) check(near(r.pill.l, r.lede.l, 1) && near(r.pill.t - r.lede.b, phone ? 18 : 26, 1) && r.pill.b <= r.first.t - 4, 'L7 ' + key + ' the pill under the intro: ' + JSON.stringify({ pill: r.pill, lede: r.lede, first: r.first }));
      // Short screens: in the foot row beside Pause, clear of the crafts (under the picture's column at 369 px tall or less).
      else check(near(r.pill.t + r.pill.h / 2, r.pause.t + r.pause.h / 2, 1) && r.pill.r <= r.pause.l - 6 && (r.pill.t >= r.words + 4 || r.pill.l >= r.crafts.r + 8) && near(r.pill.l, w > h && h <= 369 ? r.box.l : r.lede.l, 1),
        'L7 ' + key + ' the pill in the foot row: ' + JSON.stringify({ pill: r.pill, pause: r.pause, words: r.words, crafts: r.crafts, box: r.box, lede: r.lede }));
      check(r.cue.vis === 'hidden' && near(r.cue.h, 44) && near(r.cue.t + r.cue.h / 2, r.pause.t + r.pause.h / 2, 1), 'L7 ' + key + ' the foot row: ' + JSON.stringify({ cue: r.cue, pause: r.pause }));
      check(trailWant === 'any' || r.shown === (trailWant === 'on'), 'L7 ' + key + ' the trail is ' + (r.shown ? 'shown' : 'off') + ', expected ' + trailWant);
      check(!r.shown || r.high >= r.words + 8 - 0.5, 'L7 ' + key + ' the trail crosses the crafts: ' + JSON.stringify({ high: r.high, words: r.words }));
      check(!r.shown || r.end < r.pause.l - 8, 'L7 ' + key + ' the X reaches Pause: ' + JSON.stringify({ end: r.end, pause: r.pause }));
      if (w === 1440) {
        // The Tab order: the pill after the hero's links and before the crafts, with a ring. The packed page strips the hero
        // links' addresses (staging gives them back), so here the pill is the first stop: the links are checked by their place
        // in the page instead, which is the order Tab follows once they have addresses.
        await p.mouse.click(5, h / 2); const order = [];
        for (let i = 0; i < 12; i++) { await p.keyboard.press('Tab'); order.push(await p.evaluate(() => { const e = document.activeElement; return { c: String(e.className), craft: !!e.closest('.hero-crafts'), link: !!e.closest('.hero-nav'), ring: getComputedStyle(e).outlineStyle !== 'none' }; })); }
        const at = order.findIndex(o => /jm-start/.test(o.c)), craft = order.findIndex(o => o.craft);
        const afterNav = await p.evaluate(() => { const nav = document.querySelector('.hero-nav'), pill = document.querySelector('.jm-start'); return !!nav && !!(nav.compareDocumentPosition(pill) & Node.DOCUMENT_POSITION_FOLLOWING); });
        out['L7 tab'] = { order, afterLinks: afterNav };
        check(at >= 0 && order[at].ring && afterNav && !order.slice(0, at).some(o => o.craft) && craft === at + 1, 'L7 the Tab order or ring: ' + JSON.stringify({ order, afterLinks: afterNav }));
        // The entrance held: the pill hidden until the intro has landed, the trail with the foot.
        const held = [];
        for (const t of [2.0, 2.7, 3.4, 3.9, 4.6]) {
          await p.evaluate(t => window.__hero.entrance(t), t); await p.waitForTimeout(120);
          held.push(await p.evaluate(t => { const row = document.querySelector('.jm-start-row').getBoundingClientRect(), b = document.querySelector('.jm-start').getBoundingClientRect(), tr = document.querySelector('.jm-trail');
            return { t, below: b.top >= row.bottom - 0.5, landed: Math.abs(b.top - row.top) < 0.5, clip: tr.style.clipPath }; }, t));
        }
        await p.evaluate(() => window.__hero.entrance(null)); await p.waitForTimeout(120);
        const after = await p.evaluate(() => ({ clip: document.querySelector('.jm-start-row').style.clipPath, tf: document.querySelector('.jm-start').style.transform, trail: document.querySelector('.jm-trail').style.clipPath }));
        out['L7 held'] = { held, after };
        check(held[0].below && held[1].below && held[2].landed && held[3].clip === 'inset(0px 100% 0px 0px)' && held[4].clip === '', 'L7 the entrance: ' + JSON.stringify(held));
        check(!after.clip && !after.tf && !after.trail, 'L7 the entrance leaves styles: ' + JSON.stringify(after));
      }
    } finally { await ctx.close(); }
  }
  const { ctx, p } = await open(1440, 900, { rm: true });
  try {
    await p.waitForFunction(() => window.__ready, null, { timeout: 90000 }); await p.waitForTimeout(600);
    const r = await p.evaluate(() => ({ row: getComputedStyle(document.querySelector('.jm-start-row')).display, trail: getComputedStyle(document.querySelector('.jm-trail')).display,
      cue: (e => ({ vis: getComputedStyle(e).visibility, text: e.textContent.trim(), h: e.getBoundingClientRect().height }))(document.querySelector('[data-cue]')) }));
    out['L7 rm'] = r;
    check(r.row === 'none' && r.trail === 'none' && r.cue.vis === 'visible' && r.cue.text.length > 0, 'L7 reduced motion: ' + JSON.stringify(r));
  } finally { await ctx.close(); }
}

// L8. Back from another page, at the map's top: the words at once.
if (want('L8')) {
  const KIT = `<script>(function () {
  var root = document.documentElement, ready, shown = false;
  root.classList.add('skip-loader', 'stg-back', 'stg-back-wait');
  var show = function () { if (!shown) { shown = true; root.classList.remove('stg-back-wait'); } };
  Object.defineProperty(window, '__ready', { configurable: true, enumerable: true, get: function () { return ready; }, set: function (v) {
    ready = v; if (!v) return; window.__kitFound = !!(window.__hero && window.__hero.loading);
    try { if (window.__hero && window.__hero.loading) window.__hero.entrance(null); } catch (e) {} show(); } });
  setTimeout(show, 4000);
  window.__frames = [];
  var box = function (e) { if (!e) return null; var r = e.getBoundingClientRect(), op = 1; for (var a = e; a && a.nodeType === 1; a = a.parentElement) op *= +getComputedStyle(a).opacity;
    return [r.left, r.top, r.width, r.height, getComputedStyle(e).visibility, op]; };
  var rec = function () {
    var h = document.querySelector('[data-hero]'), f = { hero: !!h, ready: !!ready };
    if (h) { var all = function (s) { return [].slice.call(h.querySelectorAll(s)).map(box); };
      f.name = box(h.querySelector('.hero-name')); f.lines = all('.name-line'); f.lede = box(h.querySelector('.hero-lede')); f.pill = box(h.querySelector('.jm-start'));
      f.crafts = all('.hero-crafts li'); f.pause = box(h.querySelector('.hero-pause')); f.art = box(h.querySelector('.hero-art')); f.trail = box(h.querySelector('.jm-trail'));
      f.pieces = h.querySelectorAll('.entrance-craft-mask, .entrance-letter, .entrance-word').length; f.top = root.classList.contains('jm-back-top'); }
    window.__frames.push(f); requestAnimationFrame(rec);
  };
  requestAnimationFrame(rec);
})();</script>
<style>html.stg-back .hero > :is(.hero-art, .hero-box) { transition: opacity 280ms cubic-bezier(0, 0, .2, 1); }
html.stg-back-wait .hero > :is(.hero-art, .hero-box) { opacity: 0 !important; transition: none !important; }
html.stg-back .hero.is-entering :is(.hero-mark, .hero-links a) { visibility: visible !important; }</style>`;
  const back = join(O, 'page-back.html');
  writeFileSync(back, readFileSync(file, 'utf8').replace('<meta charset="utf-8">', '<meta charset="utf-8">\n' + KIT));
  const shown = f => !!f.name && f.name[4] === 'visible' && f.name[5] === 1;
  const moved = (a, b) => !a || !b ? (a === b ? 0 : Infinity) : Math.max(...[0, 1, 2, 3].map(i => Math.abs(a[i] - b[i])));
  for (const [w, h, rm] of [[1440, 900], [390, 844], [844, 390], [1440, 900, true]]) {
    const { ctx, p, key } = await open(w, h, { rm, page: back });
    try {
      await p.waitForFunction(() => window.__ready, null, { timeout: 90000, polling: 100 }); await p.waitForTimeout(1500);
      const r = await p.evaluate(() => ({ frames: window.__frames, kitFound: window.__kitFound, loading: window.__hero.loading, first: document.querySelector('[data-hero]').classList.contains('name-first') }));
      const F = r.frames, hero = F.findIndex(f => f.hero), at = F.findIndex(shown), ready = F.findIndex(f => f.ready), end = F.at(-1);
      let move = 0, hidden = 0;
      if (at >= 0) for (const f of F.slice(at)) {
        if (!shown(f)) hidden++;
        for (const k of ['name', 'lede', 'pill', 'pause']) move = Math.max(move, moved(F[at][k], f[k]));
        for (const k of ['lines', 'crafts']) F[at][k].forEach((b, i) => { move = Math.max(move, moved(b, f[k][i])); });
      }
      const before = F.slice(hero, ready).filter(f => f.hero);
      out['L8 ' + key] = { frames: F.length, hero, at, ready, move, hidden, kitFound: r.kitFound, loading: r.loading, at0: F[at], end };
      check(F[hero]?.top && at >= 0 && (rm ? at < ready : at - hero <= 1), 'L8 ' + key + ' the name shows at once: ' + JSON.stringify({ hero, at, ready }));
      check(hidden === 0 && move <= 0.01, 'L8 ' + key + ' the words hide again or move: ' + JSON.stringify({ hidden, move }));
      check(!F.some(f => f.pieces), 'L8 ' + key + ' an entrance piece was made');
      check(before.every(f => f.art[5] === 0 && (rm || f.trail[5] === 0)) && end.art[5] === 1 && (rm || end.trail[5] === 1), 'L8 ' + key + ' the picture or the trail: ' + JSON.stringify({ before: before.slice(-1), end: [end.art, end.trail] }));
      check(r.kitFound === false && r.loading === false && r.first, 'L8 ' + key + ' the loading was not ended by the hero: ' + JSON.stringify({ kitFound: r.kitFound, loading: r.loading, first: r.first }));
    } finally { await ctx.close(); }
  }
  // A return to a kept stop opens there, as before: no jm-back-top and no word of the hero shown.
  {
    const { ctx, p } = await open(1440, 900, { page: back, init: () => { try { localStorage.setItem('jm-progress', JSON.stringify({ v: 1, beat: 'laurier' })); } catch (e) {} } });
    try {
      await p.waitForFunction(() => window.__ready && window.__jm?.finds, null, { timeout: 90000, polling: 100 }); await p.waitForTimeout(1500);
      const r = await p.evaluate(() => ({ top: window.__frames.some(f => f.top), shown: window.__frames.some(f => f.name && f.name[4] === 'visible' && f.name[5] === 1), beat: document.documentElement.dataset.beat }));
      out['L8 kept'] = r;
      check(!r.top && !r.shown && r.beat === 'laurier', 'L8 a return to a kept stop: ' + JSON.stringify(r));
    } finally { await ctx.close(); }
  }
  // A review time keeps its own path: no jm-back-top, and the words wait for the boot as before.
  {
    const { ctx, p } = await open(1440, 900, { query: '?t=3' });
    try {
      await p.waitForFunction(() => window.__ready, null, { timeout: 90000, polling: 100 });
      const r = await p.evaluate(() => ({ top: document.documentElement.classList.contains('jm-back-top'), first: document.querySelector('[data-hero]').classList.contains('name-first') }));
      out['L8 t'] = r;
      check(!r.top && !r.first, 'L8 a review time: ' + JSON.stringify(r));
    } finally { await ctx.close(); }
  }
}

await browser.close();
for (const e of errors) fails.push('error: ' + e);
writeFileSync(join(O, 'result.json'), JSON.stringify({ fails, out }, null, 1));
if (fails.length) { console.log('FAIL\n - ' + fails.join('\n - ')); process.exit(1); }
console.log('ok: L1 phone control floats (200 px pill, 48 round back, gap 12, 14 px up, timeline 12 px above; on the Set out beat Explore the map beside the pill, the three centred) at 390x844, 360x640, 320x568; L2 hovers by a real pointer (pill red with Paper and 6 px, back and top pill Paper with Ink, Let\'s chat, Start the journey, none while moving, reduced motion no move, no hover after a tap); L3 one h1, Pause 24 px with its word 8 px in, empty hints flat; L4 reduced motion: no loader, words at once, no hidden texts; L5 under motion the name waits behind the loader and types in after its burst (no name-first); L6 the hero rests while hidden or under the open map; L7 the jury\'s first screen: the pill under the intro, Tab order and ring, the foot row kept, the trail clear of the crafts (off on a landscape phone), the entrance held, reduced motion neither; L8 back from another page at the top: the words at once and still, no entrance, the picture and trail after ready, kept stop and ?t unchanged');
