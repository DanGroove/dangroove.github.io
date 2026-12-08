// 2026-12-08 (staging, the jury's fix 7, Dan's pick "Before launch"): window.__jm.handOff by real input on
// dist/journey-joined.html, without the test clock.
// H1: at the map, the X and the end beats (1440x900, 390x844, 844x390), a drawing that shows whole and uncovered is handed
// over: its box inside the window, one standalone svg (viewBox at the box's shape, overflow visible, paint inline, filters in
// its own defs, no ids or classes from the page); the page's own copy leaves every layer; the svg laid over the page at its
// box gives back the picture as it was; a second call answers null. At the end, the X at the star's centre, the same svg as
// at the X beat. Back through the back/forward cache shows it again, and it can be handed over again.
// H2: at the stops, an open card's dim is the svg's opacity, and nothing a card or the map's own controls cover is handed.
// H3: while the camera moves (Next from the map; Next from the X through the rush, the blast and the settle) every call
// answers null and nothing is hidden; at rest at the end, a call answers with the X at the star.
// 2026-12-08, follow-up (staging): at the end the compass too, at the star, as at the map beat (its size, the same svg, the
// needle at rest though the pointer over its hidden place turns the page's own); and staging taking the class off (its header
// near the box) shows the drawing again, and a later call hands it over again. H3 also runs Next from the X for the compass.
// Usage: node tools/handoff-test.mjs [dist folder]; ONLY=H1,H3 runs just those parts.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
const S = '/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad', O = join(S, 'handoff/test');
const root = resolve(process.argv[2] || 'dist');
const require = createRequire(join(S, 'crit37/r1/integrity/s/lib.cjs')), { chromium } = require('playwright');
mkdirSync(O, { recursive: true });
const file = join(O, 'page.html'), away = join(O, 'away.html');
writeFileSync(file, readFileSync(join(root, 'journey-joined.html'), 'utf8').replace('<head>', '<head><base href="file://' + root + '/">'));
writeFileSync(away, '<!doctype html><title>away</title><p>away</p>');
const fails = [], out = {}, errors = [];
const check = (v, m) => { if (!v) fails.push(m); };
const ONLY = process.env.ONLY?.split(','), want = k => !ONLY || ONLY.includes(k);
const browser = await chromium.launch({ timeout: 60000, args: ['--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--disable-dev-shm-usage'] });
async function open(w, h, query) {
  const phone = Math.min(w, h) < 641, ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: phone, isMobile: phone });
  await ctx.route(/^https?:/, r => r.abort());
  const p = await ctx.newPage(), key = w + 'x' + h;
  p.on('pageerror', e => errors.push(key + ' ' + e.message)); p.on('console', m => { if (m.type() === 'error') errors.push(key + ' console ' + m.text()); });
  await p.goto('file://' + file + query);
  await settled(p); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(1000);
  return { ctx, p, key };
}
const settled = p => p.waitForFunction(() => window.__jm?.finds && !/jm-moving|jm-flying|jm-open/.test(document.documentElement.className), null, { timeout: 90000 });
// Frames held (requestAnimationFrame queued, not run) so a picture before and after a hand-off show the same moment.
const hold = p => p.evaluate(async () => { window.__q = []; window.__raf ??= window.requestAnimationFrame; window.requestAnimationFrame = f => (window.__q.push(f), 0); await new Promise(r => setTimeout(r, 150)); });
const release = p => p.evaluate(() => { const q = window.__q || []; window.requestAnimationFrame = window.__raf; q.forEach(f => window.__raf(f)); window.__q = []; });
// The drawing's own elements, for whether the page still shows them: the X's strokes and sprite; the compass's rings, needle.
const own = { x: ['#fxg path', '#nova-exact'], compass: ['#f-wayfinder > g circle.o', '[data-anim-source="f-wayfinder"] .wf-needle'] };
const vis = (p, kind) => p.evaluate(sels => sels.flatMap(s => [...document.querySelectorAll(s)]).map(e => getComputedStyle(e).visibility), own[kind]);
// The svg's shape, read in the page as staging would read it.
const shape = (p, r) => p.evaluate(({ box, svg }) => {
  const doc = new DOMParser().parseFromString(svg, 'image/svg+xml'), s = doc.documentElement;
  const vb = (s.getAttribute('viewBox') || '').split(' ').map(Number), all = [...s.querySelectorAll('*')];
  const ids = new Set(all.filter(e => e.closest('defs')).map(e => e.id).filter(Boolean));
  return { parsed: !doc.querySelector('parsererror') && s.tagName === 'svg' && s.namespaceURI === 'http://www.w3.org/2000/svg', vb, w: +s.getAttribute('width'), h: +s.getAttribute('height'),
    overflow: s.getAttribute('overflow'), opacity: +(/opacity:([\d.]+)/.exec(s.getAttribute('style') || '')?.[1] ?? 1), n: all.length,
    pageIds: all.filter(e => e.id && !/^jm-hand-\d+-/.test(e.id)).map(e => e.id), classes: all.filter(e => e.hasAttribute('class')).length,
    clash: all.filter(e => e.id && document.getElementById(e.id)).length, filters: all.filter(e => e.hasAttribute('filter')).map(e => e.getAttribute('filter')),
    filterOk: all.filter(e => e.hasAttribute('filter')).every(e => ids.has(/url\(#([^)]+)\)/.exec(e.getAttribute('filter'))?.[1])),
    unpainted: all.filter(e => !['defs', 'filter'].includes(e.tagName) && !e.closest('defs') && !/stroke:/.test(e.getAttribute('style') || '')).length,
    stroke: all.filter(e => e.tagName === 'path').map(e => /stroke-width:([^;]+)/.exec(e.getAttribute('style'))?.[1]),
    inside: box[0] >= -.5 && box[1] >= -.5 && box[0] + box[2] <= innerWidth + .5 && box[1] + box[3] <= innerHeight + .5 };
}, r);
const lay = (p, r) => p.evaluate(({ box, svg }) => { const d = document.createElement('div'); d.id = 'hand-test'; d.style.cssText = `position:fixed;left:${box[0]}px;top:${box[1]}px;width:${box[2]}px;height:${box[3]}px;z-index:2147483647;pointer-events:none`; d.innerHTML = svg; d.firstElementChild.style.display = 'block'; document.body.appendChild(d); }, r);
const unlay = p => p.evaluate(() => document.getElementById('hand-test')?.remove());
let helper;
const pixels = async (shots, [l, t, w, h]) => {
  helper ??= await (await browser.newContext()).newPage();
  return helper.evaluate(async ({ shots, l, t, w, h }) => Promise.all(shots.map(async s => { const bm = await createImageBitmap(await (await fetch('data:image/png;base64,' + s)).blob()), c = new OffscreenCanvas(bm.width, bm.height), x = c.getContext('2d'); x.drawImage(bm, 0, 0); return [...x.getImageData(l, t, w, h).data]; })), { shots: shots.map(b => b.toString('base64')), l, t, w, h });
};
// Two screenshots over a region: the mean of each pixel's largest channel difference, and the share above 48 levels.
async function diff(a, b, reg) {
  const [A, B] = await pixels([a, b], reg); let sum = 0, big = 0, n = reg[2] * reg[3];
  for (let i = 0; i < A.length; i += 4) { const d = Math.max(Math.abs(A[i] - B[i]), Math.abs(A[i + 1] - B[i + 1]), Math.abs(A[i + 2] - B[i + 2])); sum += d; if (d > 48) big++; }
  return { mean: +(sum / n).toFixed(2), big: +(big / n).toFixed(4) };
}
// A drawing's ink in a picture: each pixel's largest channel difference from the picture without it, above 20 levels; its
// sum and its centre. The page draws its layers on whole pixels, so the copy may sit a fraction of a pixel off.
async function ink(shots, empty, reg) {
  const [E, ...P] = await pixels([empty, ...shots], reg);
  return P.map(A => { let s = 0, x = 0, y = 0; for (let i = 0; i < A.length; i += 4) { const d = Math.max(Math.abs(A[i] - E[i]), Math.abs(A[i + 1] - E[i + 1]), Math.abs(A[i + 2] - E[i + 2])); if (d <= 20) continue; const j = i / 4; s += d; x += d * (reg[0] + j % reg[2] + .5); y += d * (reg[1] + Math.floor(j / reg[2]) + .5); } return s ? { s, x: x / s, y: y / s } : { s: 0 }; });
}
const region = ([l, t, w, h], W, H) => { const pad = Math.max(8, .2 * Math.max(w, h)), x0 = Math.max(0, Math.floor(l - pad)), y0 = Math.max(0, Math.floor(t - pad)); return [x0, y0, Math.min(W, Math.ceil(l + w + pad)) - x0, Math.min(H, Math.ceil(t + h + pad)) - y0]; };
const norm = svg => svg.replace(/jm-hand-\d+-/g, 'jm-hand-N-').replace(/^(<svg[^>]*?style="overflow:visible);opacity:[\d.]+/, '$1');

// One hand-off at rest, frames held: its svg, the page after, the picture laid back. Null if the call answered null. At the
// end the frames run (held, the star's canvas shows empty in a screenshot), and the star is read on its canvas instead.
const star = (p, box) => p.evaluate(([l, t, w, h]) => [...document.getElementById('nova').getContext('2d').getImageData(Math.round(l + w / 2) - 1, Math.round(t + h / 2) - 1, 3, 3).data].filter((v, i) => i % 4 === 3).reduce((a, b) => Math.min(a, b)), box);
async function handTry(p, kind, tag, rec, [w, h], end = false) {
  if (!end) await hold(p);
  const dim = await p.evaluate(k => { let a = 1; for (let n = document.querySelector(k === 'x' ? '#fxg' : '#f-wayfinder > g'); n && n.nodeType === 1; n = n.parentElement) a *= +getComputedStyle(n).opacity; return a; }, kind);
  const shown = await vis(p, kind), before = await p.screenshot(), r = await p.evaluate(k => window.__jm.handOff(k), kind);
  rec.box = r?.box ?? null;
  if (!r) { rec.why = await p.evaluate(k => { const e = k === 'x' ? document.querySelector('#fxg') : document.querySelector('#f-wayfinder > g circle.o'); const b = e?.getBoundingClientRect(); return b && [b.left, b.top, b.width, b.height].map(v => Math.round(v)); }, kind); if (!end) await release(p); return null; }
  const s = rec.shape = await shape(p, r), after = await p.screenshot();
  check(s.parsed && s.n > 1, tag + ': the svg does not parse as one svg with shapes');
  check(s.inside, tag + ': box outside the window ' + JSON.stringify(r.box));
  check(Math.abs(s.w - r.box[2]) < .02 && Math.abs(s.h - r.box[3]) < .02 && Math.abs(s.vb[2] / s.vb[3] - r.box[2] / r.box[3]) < .005, tag + ': viewBox or size off the box ' + JSON.stringify([s.vb, s.w, s.h, r.box]));
  check(s.overflow === 'visible', tag + ': overflow not visible');
  check(!s.pageIds.length && !s.classes && !s.clash, tag + ': ids or classes from the page ' + JSON.stringify([s.pageIds, s.classes, s.clash]));
  check(s.filterOk, tag + ': a filter outside its own defs ' + JSON.stringify(s.filters));
  check(!s.unpainted, tag + ': shapes without inline paint: ' + s.unpainted);
  if (kind === 'x') check(s.filters.length > 0, tag + ': the X lost its rough filter');
  check(await p.evaluate(k => document.documentElement.classList.contains('jm-hand-' + k), kind), tag + ': no jm-hand class');
  const v = rec.vis = await vis(p, kind);
  check(v.length && v.every(x => x === 'hidden'), tag + ': the page still shows its own copy ' + JSON.stringify(v));
  check(await p.evaluate(k => window.__jm.handOff(k), kind) === null, tag + ': a second call answered');
  await lay(p, r); const laid = await p.screenshot(); await unlay(p);
  const reg = rec.region = region(r.box, w, h);
  rec.gone = await diff(before, after, reg); rec.laid = await diff(before, laid, reg);
  const [i0, i1] = await ink([before, laid], after, reg); rec.ink = i0.s && i1.s ? { ratio: +(i1.s / i0.s).toFixed(3), dx: +(i1.x - i0.x).toFixed(2), dy: +(i1.y - i0.y).toFixed(2) } : null;
  for (const [n, b] of [['before', before], ['after', after], ['laid', laid]]) writeFileSync(join(O, tag.replace(/ /g, '-') + '-' + n + '.png'), b);
  // Under the lantern's darkness (a soft gradient on the page, its mean as the svg's opacity) only the ink's sum is compared.
  rec.dark = +(1 - s.opacity / dim).toFixed(3);
  if (!end) {
    check(rec.gone.big > .01, tag + ': the drawing did not leave the page ' + JSON.stringify(rec.gone));
    check(rec.ink && Math.abs(rec.ink.ratio - 1) < .08 && (rec.dark > .01 || Math.abs(rec.ink.dx) < .75 && Math.abs(rec.ink.dy) < .75), tag + ': the svg at its box does not give back the picture ' + JSON.stringify([rec.ink, rec.laid, rec.dark]));
  } else {
    await p.waitForTimeout(300); rec.star = await star(p, r.box);
    check(rec.star > 200, tag + ': the star does not stay at the X\'s place ' + rec.star);
  }
  if (!end) await release(p);
  return { r, s, shown };
}

// H1. Hand-offs at rest, their svgs, the page after, the picture, the second call, the return.
const xSvg = {}, compassRef = {}, mapRing = {}, endCompass = {};
const ringRect = p => p.evaluate(() => { const b = document.querySelector('#f-wayfinder > g circle.o').getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2, b.width]; });
if (want('H1')) for (const [w, h] of [[1440, 900], [390, 844], [844, 390]]) for (const beat of ['map', 'x', 'end']) for (const kind of ['compass', 'x']) {
  const { ctx, p, key } = await open(w, h, '?t&beat=' + beat), tag = key + ' ' + beat + ' ' + kind, rec = out[tag] = {};
  try {
    if (beat === 'map' && kind === 'compass') mapRing[key] = (await ringRect(p))[2];
    // At the end on a desktop the pointer over the hidden compass's place turns the page's own needle.
    if (beat === 'end' && kind === 'compass' && key === '1440x900') {
      const c = await ringRect(p);
      await p.mouse.move(c[0], c[1] + c[2] * .4, { steps: 5 }); await p.waitForTimeout(900);
      rec.needle = await p.evaluate(() => document.querySelector('[data-anim-source="f-wayfinder"] .wf-needle').getAttribute('transform'));
      check(rec.needle && rec.needle !== 'rotate(0)', tag + ': the pointer did not turn the hidden needle ' + rec.needle);
    }
    const got = await handTry(p, kind, tag, rec, [w, h], beat === 'end');
    if (!got) {
      // The map beat's compass for the end: where its own marker covers it (a landscape phone), read with the markers hidden.
      if (beat === 'map' && kind === 'compass') compassRef[key] = await p.evaluate(() => { const m = [...document.querySelectorAll('.marker-layer')]; m.forEach(e => e.style.display = 'none'); const r = window.__jm.handOff('compass'); m.forEach(e => e.style.display = ''); return r; });
      continue;
    }
    const { r, s, shown } = got;
    if (beat === 'end') {
      const c = await p.evaluate(() => { const b = document.getElementById('fxg').getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; });
      check(Math.abs(r.box[0] + r.box[2] / 2 - c[0]) < .02 && Math.abs(r.box[1] + r.box[3] / 2 - c[1]) < .02, tag + ': not at the star\'s centre ' + JSON.stringify([r.box, c]));
      if (kind === 'x') check(s.stroke.every(x => x === '3.6px'), tag + ': stroke not the X beat\'s ' + JSON.stringify(s.stroke));
      else endCompass[key] = r;
    }
    if (beat === 'map' && kind === 'compass') compassRef[key] = r;
    if (kind === 'x' && beat !== 'map') xSvg[key + ' ' + beat] = r;
    // Staging takes the class off when the box nears its header: the drawing shows again, and a later call hands it over again.
    await p.evaluate(k => document.documentElement.classList.remove('jm-hand-' + k), kind);
    check(JSON.stringify(await vis(p, kind)) === JSON.stringify(shown), tag + ': class taken off, the drawing does not show again');
    const re = await p.evaluate(k => window.__jm.handOff(k), kind);
    check(!!re && re.box.every((v, i) => Math.abs(v - r.box[i]) < .5), tag + ': class taken off, not handed over again ' + JSON.stringify(re?.box));
    // Back: through the back/forward cache when the browser keeps the page; if it loads the page afresh instead, the hand-off
    // is made again there and the cache's own event (pageshow, persisted) is played to it.
    await p.evaluate(() => { window.__shows = []; addEventListener('pageshow', e => window.__shows.push(e.persisted)); });
    await p.goto('file://' + away); await p.goBack(); await p.waitForTimeout(400);
    let how = 'cache';
    if (!(await p.evaluate(() => window.__shows?.includes(true)))) {
      how = 'played'; await settled(p); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(1000);
      check(!!(await p.evaluate(k => window.__jm.handOff(k), kind)), tag + ': loaded again, no hand-off');
      check((await vis(p, kind)).every(x => x === 'hidden'), tag + ': loaded again, the page still shows its own copy');
      await p.evaluate(() => window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })));
    }
    rec.back = how;
    check(!(await p.evaluate(() => /jm-hand-/.test(document.documentElement.className))), tag + ': back (' + how + '), still handed over');
    const shownBack = await vis(p, kind);
    check(JSON.stringify(shownBack) === JSON.stringify(shown), tag + ': back (' + how + '), the drawing does not show as before ' + JSON.stringify([shown, shownBack]));
    await p.waitForTimeout(300);
    const again = await p.evaluate(k => window.__jm.handOff(k), kind);
    check(!!again && again.svg.length > 100, tag + ': back (' + how + '), it cannot be handed over again');
  } finally { await ctx.close(); }
}
if (want('H1')) for (const k of ['1440x900', '390x844', '844x390']) {
  const a = xSvg[k + ' x'], b = xSvg[k + ' end'];
  if (!a || !b) { fails.push(k + ': no X at the X beat and the end to compare'); continue; }
  check(Math.abs(a.box[2] - b.box[2]) < .02 && Math.abs(a.box[3] - b.box[3]) < .02, k + ': the end X is not the X beat\'s size ' + JSON.stringify([a.box, b.box]));
  check(norm(a.svg) === norm(b.svg), k + ': the end X is not the X beat\'s svg');
  const m = compassRef[k], e = endCompass[k];
  if (!m || !e) { fails.push(k + ': no compass at the map beat and the end to compare'); continue; }
  check(Math.abs(e.box[2] - mapRing[k]) < .02 && Math.abs(e.box[3] - mapRing[k]) < .02, k + ': the end compass is not the map beat\'s size ' + JSON.stringify([e.box, mapRing[k]]));
  check(norm(m.svg) === norm(e.svg), k + ': the end compass is not the map beat\'s svg');
}

// H2. The stops: what is handed over shows as on the page (the card's dim, the lantern's dark) and nothing under a cover.
const COVERS = '.c-card, .pop.on .pop-in, .sheet.on, #go button, .tl, #mini, .jm-review', WORDS = '#ft .ft-r, .find-hint';
if (want('H2')) for (const [w, h] of [[1440, 900], [390, 844]]) for (const beat of ['laurier', 'hmc1', 'mohawk', 'hmc2', 'interkom', 'lennard']) {
  const { ctx, p, key } = await open(w, h, '?t&beat=' + beat), tag = key + ' ' + beat;
  try {
    for (const kind of ['compass', 'x']) {
      const look = await p.evaluate(([k, covers, words]) => {
        const shows = e => { if (getComputedStyle(e).visibility !== 'visible') return false; let a = 1; for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const c = getComputedStyle(n); if (c.display === 'none') return false; a *= +c.opacity; } return a > .01; };
        const range = document.createRange(), rects = e => { range.selectNodeContents(e); return [...range.getClientRects()]; };
        const over = [...[...document.querySelectorAll(covers)].filter(shows).map(e => e.getBoundingClientRect()), ...[...document.querySelectorAll(words)].filter(shows).flatMap(rects)].map(b => [b.left, b.top, b.width, b.height]);
        const marks = [...document.querySelectorAll('.marker-layer .mk')].filter(shows).map(e => e.getBoundingClientRect()).map(b => [b.left + b.width / 2, b.top + b.height / 2, b.width / 2]);
        let dim = 1; for (let n = document.querySelector(k === 'x' ? '#fxg' : '#f-wayfinder > g'); n && n.nodeType === 1; n = n.parentElement) dim *= +getComputedStyle(n).opacity;
        return { over, marks, dim, card: [...document.querySelectorAll('.c-card')].some(shows) };
      }, [kind, COVERS, WORDS]);
      const rec = out[tag + ' ' + kind] = { dim: +look.dim.toFixed(3), card: look.card }, got = await handTry(p, kind, tag + ' ' + kind, rec, [w, h]);
      if (!got) continue;
      const [l, t, bw, bh] = got.r.box;
      check(!look.over.some(([x, y, ow, oh]) => Math.min(x + ow, l + bw) - Math.max(x, l) > .5 && Math.min(y + oh, t + bh) - Math.max(y, t) > .5), tag + ' ' + kind + ': handed over under a cover ' + JSON.stringify(got.r.box));
      check(!look.marks.some(([x, y, k]) => kind === 'compass' ? Math.hypot(x - l - bw / 2, y - t - bh / 2) < bw / 2 + k : Math.abs(x - l - bw / 2) < bw / 2 + k && Math.abs(y - t - bh / 2) < bh / 2 + k), tag + ' ' + kind + ': handed over under a find\'s marker');
      check(got.s.opacity <= look.dim + .002, tag + ' ' + kind + ': the svg brighter than the map\'s dim ' + JSON.stringify([got.s.opacity, look.dim]));
    }
  } finally { await ctx.close(); }
}

// H3. Moves: Next from the map (a glide) and Next from the X (the rush, the blast and the settle to the end).
if (want('H3')) for (const [w, h] of [[1440, 900], [390, 844]]) for (const [beat, kind] of [['map', 'compass'], ['map', 'x'], ['x', 'x'], ['x', 'compass']]) {
  const { ctx, p, key } = await open(w, h, '?t&beat=' + beat), tag = key + ' ' + beat + ' Next ' + kind;
  try {
    await p.evaluate(k => {
      window.__rec = { k, frames: [], seen: false, done: false };
      const tick = () => {
        const R = window.__rec, moving = window.__jm.moving || /jm-moving|jm-flying/.test(document.documentElement.className);
        if (moving) R.seen = true;
        if (R.seen && !R.done) { const r = window.__jm.handOff(k); R.frames.push({ moving, got: !!r, hidden: /jm-hand-/.test(document.documentElement.className) && !r }); if (r) { R.done = true; R.r = r; } }
        if (!R.done && R.frames.length < 3000) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, kind);
    await p.click('.go-next');
    await settled(p); await p.waitForFunction(() => window.__rec.done || window.__rec.frames.length >= 3000 || !window.__jm.moving && window.__rec.frames.length > 240, null, { timeout: 60000 });
    const R = await p.evaluate(() => window.__rec), during = R.frames.filter(f => f.moving);
    const row = out[tag] = { frames: R.frames.length, moving: during.length, got: R.frames.findIndex(f => f.got), early: R.frames.filter(f => f.hidden).length };
    check(R.seen && during.length > 5, tag + ': no move seen');
    check(!during.some(f => f.got), tag + ': handed over while moving');
    check(!row.early, tag + ': hidden without a hand-off');
    if (beat === 'x') {
      check(!!R.r, tag + ': nothing handed over at rest at the end');
      if (R.r) {
        const ref = kind === 'x' ? xSvg[key + ' x'] : compassRef[key], c = await p.evaluate(() => { const b = document.getElementById('fxg').getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; });
        check(Math.abs(R.r.box[0] + R.r.box[2] / 2 - c[0]) < .02 && Math.abs(R.r.box[1] + R.r.box[3] / 2 - c[1]) < .02, tag + ': not at the star\'s centre');
        if (ref) check(norm(ref.svg) === norm(R.r.svg), tag + (kind === 'x' ? ': not the X beat\'s X' : ': not the map beat\'s compass'));
        row.box = R.r.box;
      }
    }
  } finally { await ctx.close(); }
}

await browser.close();
for (const e of errors) fails.push('error: ' + e);
writeFileSync(join(O, 'result.json'), JSON.stringify({ fails, out }, null, 1));
for (const [k, v] of Object.entries(out)) console.log(k, JSON.stringify({ box: v.box, why: v.why, ink: v.ink, gone: v.gone?.big, back: v.back, dim: v.dim, card: v.card, frames: v.frames, moving: v.moving, got: v.got, op: v.shape?.opacity }));
if (fails.length) { console.log('FAIL\n - ' + fails.join('\n - ')); process.exit(1); }
console.log('ok: H1 hand-offs at rest (1440x900, 390x844, 844x390: the map, the X, the end), their svgs, the page after, the picture laid back, the second call, the class taken off and handed again, the end X as at the X beat and the end compass as at the map beat (needle at rest under the pointer), back again; H2 the stops: dim as opacity, nothing under a cover; H3 null through every move, the X and the compass at the star once the end rests');
