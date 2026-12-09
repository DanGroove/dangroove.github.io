// 2026-12-09 (Dan: "lets add another button next to set out "explore the map" and anything that would entail"): Explore the
// map beside Set out, by real input on dist/journey-joined.html. M1: at rest on the Set out beat it stands 12 px right of
// Set out on the same line, the row inside the window and clear of the legend, the timeline and the count; pressed, the map
// is explored whole (explore opened at the end, the Back button reads Back to the map, the words read out say so, Set out
// and Explore the map away) while the kept beat stays the Set out beat; Back returns to the map as it was (the Set out beat,
// the trail not walked, both buttons back, nothing explored); a reload while exploring opens on the Set out beat (1440x900,
// 390x844, 844x390). M2: keys: Enter on Explore the map opens it, Escape and 0 return with Explore the map focused, and Back
// to the top leaves for the top (1440x900). M3: away from the Set out beat it is not there, and explore at the end still
// returns to the end (1440x900). M4: reduced motion has no steps, so no Explore the map (1440x900).
// Usage: node tools/explore-map-test.mjs [dist folder]; ONLY=M1,M3 runs just those parts.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
const S = '/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad', O = join(S, 'explore-map/test');
const root = resolve(process.argv[2] || 'dist');
const require = createRequire(join(S, 'crit37/r1/integrity/s/lib.cjs')), { chromium } = require('playwright');
const clock = readFileSync(new URL('./sideways-test.mjs', import.meta.url), 'utf8').match(/const clock = (`[^\n]+`);/)[1];
const clockSource = Function('return ' + clock)();
mkdirSync(O, { recursive: true });
const fails = [], out = {}, errors = [];
const check = (v, m) => { if (!v) fails.push(m); };
const overlap = (a, b) => a && b && a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
const file = join(O, 'page.html'); writeFileSync(file, readFileSync(join(root, 'journey-joined.html'), 'utf8').replace('<head>', '<head><base href="file://' + root + '/">'));
const ONLY = process.env.ONLY?.split(','), want = k => !ONLY || ONLY.includes(k);
const browser = await chromium.launch({ timeout: 60000, args: ['--enable-unsafe-swiftshader', '--disable-dev-shm-usage'] });
async function open(w, h, { rm = false, query = '?t&keep' } = {}) {
  const touch = w < 641 || h <= 440;
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: touch, isMobile: touch, reducedMotion: rm ? 'reduce' : 'no-preference' });
  await ctx.route(/^https?:/, r => r.abort()); await ctx.addInitScript(clockSource);
  const p = await ctx.newPage(), key = w + 'x' + h + (rm ? ' rm' : '');
  p.on('pageerror', e => errors.push(key + ' ' + e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning' && !/GL Driver|GPU stall/.test(m.text())) errors.push(key + ' console ' + m.text()); });
  const adv = async ms => { for (let t = 0; t < ms; t += 50) await p.evaluate(m => __vc.advance(m), Math.min(50, ms - t)); await p.evaluate(() => __vc.present()); };
  const boot = async () => { await p.waitForFunction(() => window.__jm?.finds, null, { timeout: 60000 }); await p.evaluate(() => document.fonts.ready); await adv(6000); };
  // A held press, as a hand makes one (a touch on a touch screen), on the middle of what the selector names.
  const press = async sel => { const q = await p.evaluate(s => { const e = document.querySelector(s); if (!e || e.hidden || !e.getBoundingClientRect().width) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, sel);
    if (!q) return false;
    if (touch) { const c = await ctx.newCDPSession(p); await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: q[0], y: q[1], id: 1 }] }); await adv(100); await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await c.detach(); }
    else { await p.mouse.move(q[0], q[1], { steps: 3 }); await adv(200); await p.mouse.down(); await adv(150); await p.mouse.up(); }
    await p.evaluate(() => __vc.present()); return true; };
  await p.goto('file://' + file + query); await boot();
  return { ctx, p, adv, boot, press, key };
}
const state = p => p.evaluate(() => { const r = document.documentElement, go = document.getElementById('go'), b = s => { const e = go.querySelector(s); if (!e || e.hidden || e.inert || getComputedStyle(e).display === 'none') return null; const x = e.getBoundingClientRect(); return [x.left, x.top, x.right, x.bottom]; };
  let saved = null; try { saved = JSON.parse(localStorage.getItem('jm-progress'))?.beat ?? null; } catch {}
  return { P: __jm.P, beat: r.dataset.beat, explore: r.classList.contains('jm-explore'), from: __jm.exploreFrom, moving: __jm.moving, say: document.getElementById('go-say').textContent,
    back: go.querySelector('.go-back').getAttribute('aria-label'), next: b('.go-next'), wide: b('.go-explore'), top: b('.go-top'), label: go.querySelector('.go-t').textContent, saved,
    focus: document.activeElement?.className || document.activeElement?.tagName, mapP: __jm.beats.find(x => x.id === 'map').P, endP: __jm.beats.at(-1).P }; });
const boxes = p => p.evaluate(() => { const r = e => { if (!e) return null; const x = e.getBoundingClientRect(); return x.width ? [x.left, x.top, x.right, x.bottom] : null; };
  const legend = [...document.querySelectorAll('.legend-symbol, .lg')].map(r).filter(Boolean);
  return { row: [...document.querySelectorAll("#go > button")].filter(e => !e.hidden).map(r).filter(Boolean), legend, tl: r(document.querySelector('.tl-rows')), count: r(document.querySelector('.tl-count-screen')) }; });
const atMap = (s, key, when) => {
  check(Math.abs(s.P - s.mapP) < 1e-6 && s.beat === 'map' && !s.explore && s.from === null && !s.moving, `${key} ${when}: not resting on the Set out beat: ${JSON.stringify(s)}`);
  check(s.wide && s.next && s.label === 'Set out', `${key} ${when}: Set out and Explore the map are not both there: ${JSON.stringify(s)}`);
};

// M1. Press Explore the map, Back, and a reload while exploring.
if (want('M1')) for (const [w, h] of [[1440, 900], [390, 844], [844, 390]]) {
  const t = await open(w, h), { p, adv, press, key } = t;
  try {
    await p.evaluate(() => __jm.go('map', { instant: true })); await adv(3000);
    let s = await state(p); atMap(s, 'M1 ' + key, 'opened');
    if (s.wide && s.next) {
      check(Math.abs(s.wide[0] - s.next[2] - 12) < 1 && Math.abs(s.wide[1] - s.next[1]) < 1 && Math.abs(s.wide[3] - s.next[3]) < 1, `M1 ${key} Explore the map is not 12 px right of Set out on its line: ${s.next} ${s.wide}`);
      const b = await boxes(p);
      for (const r of b.row) check(r[0] >= 16 && r[2] <= w - 16 && r[3] <= h, `M1 ${key} a step button leaves the window: ${r}`);
      for (const r of b.row) for (const o of [...b.legend, b.tl, b.count]) check(!overlap(r, o), `M1 ${key} a step button ${r.map(Math.round)} meets ${o?.map(Math.round)}`);
      out['M1 ' + key] = { row: b.row.map(r => r.map(Math.round)) };
    }
    await p.screenshot({ path: join(O, `m1-${w}-map.png`) });
    check(await press('.go-explore'), `M1 ${key} Explore the map could not be pressed`); await adv(3000);
    s = await state(p);
    check(s.explore && s.from === 'map' && Math.abs(s.P - s.endP) < 1e-6 && s.beat === 'end', `M1 ${key} pressing Explore the map did not open explore: ${JSON.stringify(s)}`);
    check(s.back === 'Back to the map' && s.say === 'Exploring the map. Back returns to the whole map.' && !s.next && !s.wide && s.top, `M1 ${key} explore's buttons and words: ${JSON.stringify(s)}`);
    check(s.saved === 'map', `M1 ${key} the kept beat while exploring is ${s.saved}, not the Set out beat`);
    await p.screenshot({ path: join(O, `m1-${w}-explore.png`) });
    check(await press('.go-back'), `M1 ${key} Back to the map could not be pressed`); await adv(3000);
    s = await state(p); atMap(s, 'M1 ' + key, 'after Back');
    check(s.saved === 'map', `M1 ${key} the kept beat after Back is ${s.saved}`);
    const trail = await p.evaluate(() => [...document.querySelectorAll('.tl-block')].filter(e => +getComputedStyle(e).opacity > 0).length);
    check(trail === 0, `M1 ${key} after Back the timeline shows ${trail} stops walked`);
    await p.screenshot({ path: join(O, `m1-${w}-back.png`) });
    await press('.go-explore'); await adv(3000);
    await p.reload(); await t.boot();
    s = await state(p); atMap(s, 'M1 ' + key, 'reloaded while exploring');
  } finally { await t.ctx.close(); }
}

// M2. Keys.
if (want('M2')) {
  const t = await open(1440, 900), { p, adv, press, key } = t;
  try {
    await p.evaluate(() => __jm.go('map', { instant: true })); await adv(3000);
    await p.evaluate(() => document.querySelector('.go-explore').focus()); await p.keyboard.press('Enter'); await adv(3000);
    let s = await state(p);
    check(s.explore && s.from === 'map' && s.focus === 'go-back', `M2 ${key} Enter on Explore the map: ${JSON.stringify(s)}`);
    for (const k of ['Escape', '0']) {
      await p.keyboard.press(k); await adv(3000);
      s = await state(p); atMap(s, 'M2 ' + key, k);
      check(s.focus.split(' ').includes('go-explore'), `M2 ${key} after ${k} the focus is on ${s.focus}, not Explore the map`);
      await p.keyboard.press('Enter'); await adv(3000);
      s = await state(p); check(s.explore && s.from === 'map', `M2 ${key} Enter after ${k} did not explore again: ${JSON.stringify(s)}`);
    }
    await press('.go-top'); await adv(6000);
    s = await state(p);
    check(s.P === 0 && !s.explore && s.from === null && s.beat === 'top', `M2 ${key} Back to the top: ${JSON.stringify(s)}`);
  } finally { await t.ctx.close(); }
}

// M3. Only on the Set out beat; explore at the end is unchanged.
if (want('M3')) {
  const t = await open(1440, 900), { p, adv, press, key } = t;
  try {
    for (const id of ['laurier', 'x', 'end']) {
      await p.evaluate(i => __jm.go(i, { instant: true }), id); await adv(3000);
      const s = await state(p); check(!s.wide, `M3 ${key} Explore the map shows at ${id}`);
    }
    check(await press('.go-next'), `M3 ${key} the end's Explore the map could not be pressed`); await adv(3000);
    let s = await state(p);
    check(s.explore && s.from === null && s.back === 'Back to the end', `M3 ${key} explore at the end: ${JSON.stringify(s)}`);
    await press('.go-back'); await adv(3000);
    s = await state(p);
    check(!s.explore && s.beat === 'end' && !s.wide && s.label === 'Explore the map', `M3 ${key} Back to the end: ${JSON.stringify(s)}`);
  } finally { await t.ctx.close(); }
}

// M4. Reduced motion.
if (want('M4')) {
  const t = await open(1440, 900, { rm: true }), { p, key } = t;
  try {
    const shown = await p.evaluate(() => { const e = document.querySelector('.go-explore'); return !!e && !document.getElementById('go').hidden && !e.hidden && !!e.getBoundingClientRect().width; });
    check(!shown, `M4 ${key} Explore the map shows in reduced motion`);
  } finally { await t.ctx.close(); }
}
await browser.close();
writeFileSync(join(O, 'result.json'), JSON.stringify({ fails, errors, out }, null, 1));
console.log(JSON.stringify(out, null, 1));
if (errors.length) console.log('page errors:\n' + errors.join('\n'));
console.log(fails.length || errors.length ? 'FAIL\n' + fails.join('\n') : 'PASS');
process.exit(fails.length || errors.length ? 1 : 0);
