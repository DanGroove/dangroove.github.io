// 2026-12-07, NOTES-1207B: Dan's newer staging notes, by real input on dist/journey-joined.html (the frame-by-frame trace for
// N6 is tools/notes1207b-trace.mjs). N4: each leaf's popup above its own leaf, Interkom's leaf between Lennard's and HMC
// Connections' (1440x900, 390x844). N5: the flame wider and taller at each step, never cut by its clip, its foot inside the
// mouth (1440x900). N7: Toronto, the twelfth find (1440x900, 390x844). N8: the corner knots invert once every find and chest
// is found, in both orders and under reduced motion (1440x900). Cards: every stop's card box and picture as on v37n4.
// The finds other than Toronto are counted through found() (window.__g, added to a copy of the page) where a case needs them.
// Usage: node tools/notes1207b-test.mjs [dist folder] [frozen folder]
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
const S = '/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad', O = join(S, 'review1207b/test');
const root = resolve(process.argv[2] || 'dist'), frozen = resolve(process.argv[3] || join(S, 'crit37/v37n4'));
const require = createRequire(join(S, 'crit37/r1/integrity/s/lib.cjs')), { chromium } = require('playwright');
const clock = readFileSync(new URL('./sideways-test.mjs', import.meta.url), 'utf8').match(/const clock = (`[^\n]+`);/)[1];
const clockSource = Function('return ' + clock)();
mkdirSync(O, { recursive: true });
const fails = [], out = {}, errors = [];
const check = (v, m) => { if (!v) fails.push(m); };
const overlap = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
const PAPER = 'rgb(247, 246, 243)', INK = 'rgb(21, 19, 20)', WARM = '#FF8A4C';
function page(dir, tag) {
  let html = readFileSync(join(dir, 'journey-joined.html'), 'utf8'); const mark = '// ---- main.mjs ----', at = html.indexOf('</script>', html.indexOf(mark));
  html = html.slice(0, at) + '\nwindow.__g={FD,found,JOURNEY,TL};\n' + html.slice(at);
  const file = join(O, 'page-' + tag + '.html'); writeFileSync(file, html.replace('<head>', '<head><base href="file://' + dir + '/">')); return file;
}
const pages = { build: page(root, 'build'), frozen: page(frozen, 'v37n4') };
async function open(w, h, { rm = false, dpr = 1, which = 'build' } = {}) {
  const browser = await chromium.launch({ timeout: 60000, args: ['--enable-unsafe-swiftshader', '--disable-dev-shm-usage'] });
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, hasTouch: w < 641, isMobile: w < 641, reducedMotion: rm ? 'reduce' : 'no-preference' });
  await ctx.route(/^https?:/, r => r.abort()); await ctx.addInitScript(clockSource);
  const p = await ctx.newPage(); p.on('pageerror', e => errors.push(w + 'x' + h + ' ' + e.message));
  await p.goto('file://' + pages[which] + '?t'); await p.waitForFunction(() => window.__jm && window.__g, null, { timeout: 60000 });
  const adv = async ms => { for (let t = 0; t < ms; t += 50) await p.evaluate(m => __vc.advance(m), Math.min(50, ms - t)); await p.evaluate(() => __vc.present()); };
  await p.evaluate(() => document.fonts.ready); await adv(6000); await p.evaluate(() => __jm.go('map', { instant: true })); await adv(3000);
  // Real input at a screen point: a tap on phones, a click elsewhere.
  const press = async q => { if (w < 641) { const c = await ctx.newCDPSession(p); await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: q[0], y: q[1], id: 1 }] }); await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await c.detach(); } else await p.mouse.click(q[0], q[1]); await p.evaluate(() => __vc.present()); };
  const centre = sel => p.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, sel);
  return { browser, p, adv, press, centre };
}
const SIZES = [[1440, 900], [390, 844]];
// ONLY=N5,N7 (for example) runs just those parts, to re-run what failed while it is fixed.
const ONLY = process.env.ONLY?.split(','), want = k => !ONLY || ONLY.includes(k);

// N4. The overview marker drops the first leaf; five more real presses; after each landing the popup sits above its leaf.
if (want('N4')) for (const [w, h] of SIZES) {
  const key = w + 'x' + h, t = await open(w, h), { p, adv, press } = t;
  try {
    const read = () => p.evaluate(() => { const r = e => { if (!e) return null; const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; };
      const n = __jm.finds.state('ash').presses - 1, leaves = [...document.querySelectorAll('.ash-leaf')];
      return { stop: leaves[n]?.dataset.stop, leaf: r(leaves[n]), pop: r(document.querySelector('#pop.on .pop-in')), tail: r(document.querySelector('#pop.on .pop-tail')), go: r(document.querySelector('.go')), tl: r(document.querySelector('#tl')) }; });
    await press(await t.centre('#mk-ash')); await adv(5000); const rows = [await read()];
    for (let n = 0; n < 5; n++) { await press(await p.evaluate(() => __jm.finds.press('ash'))); await adv(2600); rows.push(await read()); if (n === 1 || n === 3 || n === 4) await p.screenshot({ path: join(O, `n4-${key}-leaf${n + 2}.png`) }); }
    for (const r of rows) {
      const k = 'N4 ' + key + ' ' + r.stop; if (!r.pop || !r.tail) { fails.push(k + ' no popup'); continue; }
      const mid = (r.tail[0] + r.tail[2]) / 2;
      check(mid >= r.leaf[0] && mid <= r.leaf[2], k + ' tail outside the leaf'); check(r.pop[3] < r.leaf[1], k + ' popup not above the leaf');
      check(r.pop[0] >= 0 && r.pop[1] >= 0 && r.pop[2] <= w && r.pop[3] <= h, k + ' popup outside the window'); check(!overlap(r.pop, r.go) && !overlap(r.pop, r.tl), k + ' popup over the step buttons or the timeline');
    }
    const leaves = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll('.ash-leaf')].map(e => { const b = e.getBoundingClientRect(); return [e.dataset.stop, [b.left, b.top, b.right, b.bottom]]; })));
    const ids = Object.keys(leaves); for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) check(!overlap(leaves[ids[i]], leaves[ids[j]]), `N4 ${key} leaves ${ids[i]} and ${ids[j]} overlap`);
    check(leaves.interkom[0] >= leaves.lennard[2] && leaves.interkom[2] <= leaves.hmc1[0], 'N4 ' + key + ' Interkom not between Lennard and HMC Connections');
    out['N4 ' + key] = rows.map(r => r.stop);
  } finally { await t.browser.close(); }
}

// N5. Four flame steps at 1440x900: the clip never cuts the flame, the foot stays inside the 11-unit mouth, both sizes grow.
if (want('N5')) { const t = await open(1440, 900, { dpr: 2 }), { p, adv, press } = t;
  try {
    const read = () => p.evaluate(() => {
      const fl = document.querySelector('.bc-flame'), m = fl.transform.baseVal.consolidate()?.matrix || new DOMMatrix(), L = fl.getTotalLength(), pts = [];
      for (let i = 0; i <= 200; i++) { const q = fl.getPointAtLength(L * i / 200); pts.push([m.a * q.x + m.c * q.y + m.e, m.b * q.x + m.d * q.y + m.f]); }
      const px = Math.hypot(fl.parentElement.getScreenCTM().a, fl.parentElement.getScreenCTM().b), half = parseFloat(getComputedStyle(fl).strokeWidth) / 2 / px;
      const xs = pts.map(q => q[0]), ys = pts.map(q => q[1]), foot = pts.filter(q => Math.abs(q[1] + 31) < .25).map(q => q[0]), c = document.querySelector('#beacon-flame-width rect');
      const B = __g.FD.list.beacon; return { level: B.level, wide: B.flameWide, size: B.flameSize, box: [Math.min(...xs) - half, Math.min(...ys) - half, Math.max(...xs) + half, Math.max(...ys) + half], foot: foot.length ? Math.max(...foot) - Math.min(...foot) + 2 * half : 0, clip: [+c.getAttribute('x'), +c.getAttribute('x') + +c.getAttribute('width')] }; });
    // The marker press glides to the beacon and then reads its first note (step 1): step 0 is read once the camera is still,
    // before that note.
    await press(await t.centre('#mk-beacon'));
    for (let k = 0, last = ''; k < 40; k++) { await adv(150); const now = await p.evaluate(() => { const m = document.querySelector('.bc-flame').parentElement.getScreenCTM(); return [m.a, m.e, m.f].map(v => v.toFixed(2)).join('/') + '|' + __g.FD.list.beacon.level; }); if (now === last && now.endsWith('|0')) break; last = now; }
    const steps = [await read()];
    await p.screenshot({ path: join(O, 'n5-step0.png'), clip: await p.evaluate(() => { const b = document.querySelector('#f-beacon .hit:not(.touch-hit)').getBoundingClientRect(); return { x: b.left - 10, y: b.top - 20, width: b.width + 20, height: b.height + 20 }; }) });
    for (let n = 1; n <= 3; n++) { if (n > 1) await press(await p.evaluate(() => __jm.finds.press('beacon'))); for (let k = 0; k < 40 && (await p.evaluate(() => __g.FD.list.beacon.level)) < n; k++) await adv(150); await adv(1200); steps.push(await read());
      await p.screenshot({ path: join(O, 'n5-step' + n + '.png'), clip: await p.evaluate(() => { const b = document.querySelector('#f-beacon .hit:not(.touch-hit)').getBoundingClientRect(); return { x: b.left - 10, y: b.top - 20, width: b.width + 20, height: b.height + 20 }; }) }); }
    steps.forEach((s, i) => { check(s.level === i, 'N5 step ' + i + ' level ' + s.level); check(s.clip[0] < s.box[0] && s.clip[1] > s.box[2], 'N5 step ' + i + ' clip cuts the flame'); check(s.foot <= 11, 'N5 step ' + i + ' foot ' + s.foot.toFixed(2) + ' wider than the mouth'); });
    for (let i = 1; i < 4; i++) check(steps[i].wide > steps[i - 1].wide && steps[i].size > steps[i - 1].size, 'N5 step ' + i + ' does not grow in both width and height');
    out.N5 = steps.map(s => ({ level: s.level, wide: +s.wide.toFixed(3), size: +s.size.toFixed(3), box: s.box.map(v => +v.toFixed(2)), foot: +s.foot.toFixed(2) }));
  } finally { await t.browser.close(); } }

// N7. Toronto: a real press lights it in place and counts 1/12; the hit is 44 px tall on a phone; Enter after Tab from the
// longship; the comet starts once, on the twelfth; reduced motion lights at once.
const tc = p => p.evaluate(() => { const L = [...document.querySelectorAll('.tc-lights .tc-w')], c = document.querySelector('#cam').getScreenCTM();
  return { lit: __jm.finds.state('toronto').lit, on: L.filter(e => +e.getAttribute('opacity') >= .3).length, all: L.length, glow: +document.querySelector('.tc-lights .tc-glow').getAttribute('opacity'), pods: [...document.querySelectorAll('.tc-lights .tc-pod')].map(e => +e.getAttribute('opacity')),
    fills: [...new Set([...document.querySelectorAll('.tc-lights [fill]')].map(e => e.getAttribute('fill').toUpperCase()).filter(f => !f.startsWith('URL')))], pill: document.querySelector('.tl-count')?.textContent.replace(/\s+/g, ''), say: __g.TL.say?.textContent, cam: [c.a, c.e, c.f], focus: __g.JOURNEY.focus, comets: document.querySelectorAll('.comet-head').length, landed: __g.FD.landed }; });
if (want('N7')) for (const [w, h] of SIZES) {
  const key = w + 'x' + h;
  { const t = await open(w, h, { dpr: 2 }), { p, adv, press } = t;
    try {
      const hit = await p.evaluate(() => { const r = document.querySelector('#f-toronto .tc-hit').getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; }), at = [hit[0] + hit[2] * .55, hit[1] + hit[3] * .6];
      if (w < 641) check(hit[3] >= 44, 'N7 ' + key + ' hit ' + hit[3].toFixed(1) + ' px tall'); check(await p.evaluate(q => !!document.elementFromPoint(...q)?.closest('#f-toronto'), at), 'N7 ' + key + ' the skyline does not take the press');
      const before = await tc(p), clip = { x: Math.max(0, hit[0] - 40), y: Math.max(0, hit[1] - 50), width: hit[2] + 80, height: hit[3] + 90 };
      await press(at); await adv(3500); const s = await tc(p);
      check(s.lit && s.on === s.all && s.glow === 1 && s.pods.every(v => v === 1), 'N7 ' + key + ' not lit: ' + JSON.stringify({ on: s.on, all: s.all, glow: s.glow }));
      check(s.pill.startsWith('1/12'), 'N7 ' + key + ' pill ' + s.pill); check(s.cam.every((v, i) => Math.abs(v - before.cam[i]) < 1e-6) && !s.focus, 'N7 ' + key + ' the camera moved');
      check(s.fills.every(f => f === '#F7F6F3' || f === WARM), 'N7 ' + key + ' colours ' + s.fills);
      await p.screenshot({ path: join(O, `n7-${key}-lit.png`), clip }); await p.screenshot({ path: join(O, `n7-${key}-overview.png`) });
      await press(at); await adv(250); check((await p.evaluate(() => [...document.querySelectorAll('.tc-lights .tc-tower')].some(e => +e.getAttribute('opacity') < .9))), 'N7 ' + key + ' a second press does not ripple');
      out['N7 ' + key] = { hit: hit.map(v => +v.toFixed(1)), pill: s.pill, say: s.say };
    } finally { await t.browser.close(); } }
  { const t = await open(w, h), { p, adv } = t;
    try {
      const order = await p.evaluate(() => [...document.querySelectorAll('.find')].filter(e => e.tabIndex === 0).map(e => e.id)); check(order.at(-1) === 'f-toronto', 'N7 ' + key + ' Toronto not last in the tab order');
      await p.evaluate(() => document.querySelector('#f-longship').focus()); await p.keyboard.press('Tab'); await adv(100);
      check(await p.evaluate(() => document.activeElement?.id === 'f-toronto' && getComputedStyle(document.querySelector('#f-toronto > .find-focus-ring')).stroke !== 'none'), 'N7 ' + key + ' Tab from the longship does not reach Toronto with its ring');
      check(await p.evaluate(() => document.querySelector('#f-toronto').getAttribute('aria-label')) === 'Toronto. Press to light it up.', 'N7 ' + key + ' aria label');
      await p.keyboard.press('Enter'); await adv(3500); const s = await tc(p); check(s.lit && s.on === s.all && s.pill.startsWith('1/12'), 'N7 ' + key + ' Enter does not light it');
    } finally { await t.browser.close(); } }
  { const t = await open(w, h), { p, adv, press } = t;
    try {
      await p.evaluate(() => ['wayfinder', 'hoards', 'ravens', 'serpent', 'beacon', 'runestone', 'hammer', 'mist', 'horn', 'ash', 'longship'].forEach(f => __g.found(f)));
      for (let k = 0; k < 40 && (await p.evaluate(() => __g.FD.landed)) < 11; k++) await adv(500); await adv(2000);
      const a = await tc(p); check(a.landed === 11 && a.comets === 0, 'N7 ' + key + ' eleven: ' + JSON.stringify({ landed: a.landed, comets: a.comets }));
      await press(await t.centre('#f-toronto .tc-hit')); for (let k = 0; k < 40 && (await p.evaluate(() => __g.FD.landed)) < 12; k++) await adv(500); await adv(6000);
      const b = await tc(p); check(b.landed === 12 && b.comets === 1 && b.pill.startsWith('12/12') && b.say?.startsWith('All 12 found.'), 'N7 ' + key + ' twelve: ' + JSON.stringify({ landed: b.landed, comets: b.comets, pill: b.pill, say: b.say }));
      await press(await t.centre('#f-toronto .tc-hit')); await adv(6000); check((await tc(p)).comets === 1, 'N7 ' + key + ' the comet started again');
    } finally { await t.browser.close(); } }
  { const t = await open(w, h, { rm: true }), { p, adv, press } = t;
    try {
      await press(await t.centre('#f-toronto .tc-hit')); await adv(100); const s = await tc(p);
      check(s.lit && s.on === s.all && s.glow === 1 && s.pods.every(v => v === 1), 'N7 ' + key + ' reduced motion does not light at once');
      await press(await t.centre('#f-toronto .tc-hit')); await adv(200); check(await p.evaluate(() => [...document.querySelectorAll('.tc-lights .tc-tower')].every(e => +(e.getAttribute('opacity') ?? 1) === 1)), 'N7 ' + key + ' reduced motion ripples');
    } finally { await t.browser.close(); } }
}

// N8. The knots at 1440x900: chests by real Enter presses on their focus, then the finds; both orders; reduced motion.
const CHESTS = ['hoard-laurier', 'hoard-hmc1', 'hoard-hmc2', 'hoard-interkom', 'hoard-lennard'], OTHERS = ['wayfinder', 'ravens', 'serpent', 'beacon', 'runestone', 'hammer', 'mist', 'horn', 'ash', 'longship'], ORDER = [0, 1, 3, 2];
const knots = p => p.evaluate(() => [...document.querySelectorAll('.chart-knot')].map(k => { const s = [...k.children].map(e => getComputedStyle(e)); return { inv: k.classList.contains('knot-inv'), turn: +((k.getAttribute('transform') || '').match(/rotate\(([-\d.e]+)/)?.[1] || 0), band: s[0].stroke, line: s[1].stroke, dot: s.at(-1).fill }; }));
async function chest(t, id) {
  const { p, adv } = t;
  for (let i = 0; i < 8 && !(await p.evaluate(id => __jm.finds.state(id).open, id)); i++) { await p.evaluate(id => document.querySelector('#f-' + id).focus(), id); await p.keyboard.press('Enter'); await adv(1400); }
  check(await p.evaluate(id => __jm.finds.state(id).open, id), 'N8 ' + id + ' did not open');
}
const release = async t => { await t.adv(1500); for (let i = 0; i < 3; i++) { await t.p.keyboard.press('Escape'); await t.adv(300); } };
const inverted = (ks, tag) => check(ks.every(k => k.inv && k.band === PAPER && k.line === INK && k.dot === INK), 'N8 ' + tag + ' colours ' + JSON.stringify(ks.map(k => [k.band, k.line, k.dot])));
if (want('N8')) { const t = await open(1440, 900, { dpr: 2 }), { p, adv, press } = t;
  try {
    const shot = async name => { const r = await p.evaluate(() => { const b = document.querySelector('.chart-knot').getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; }); await p.screenshot({ path: join(O, 'n8-corner-' + name + '.png'), clip: { x: r[0] - 14, y: r[1] - 14, width: r[2] + 28, height: r[3] + 28 } }); };
    await shot('before');
    for (const id of CHESTS) { await chest(t, id); await release(t); }
    await p.evaluate(o => o.forEach(f => __g.found(f)), OTHERS); for (let k = 0; k < 40 && (await p.evaluate(() => __g.FD.landed)) < 11; k++) await adv(500); await adv(1000);
    check((await knots(p)).every(k => !k.inv), 'N8 chests first: inverted before the twelfth find');
    await press(await t.centre('#f-toronto .tc-hit')); const seen = [null, null, null, null], turn = [null, null, null, null];
    for (let ms = 0; ms < 14000 && seen.some(v => v === null); ms += 50) { (await knots(p)).forEach((k, i) => { if (k.inv && seen[i] === null) seen[i] = ms; if (k.turn > .01 && turn[i] === null) turn[i] = ms; }); await adv(50); }
    check(seen.every(v => v !== null), 'N8 chests first: not all inverted ' + seen); check(ORDER.every((k, i) => !i || seen[k] >= seen[ORDER[i - 1]]), 'N8 chests first: out of the comet\'s order ' + seen);
    check(seen.every((v, i) => turn[i] !== null && Math.abs(v - turn[i]) <= 100), 'N8 chests first: not with the turn ' + seen + ' / ' + turn);
    await adv(3000); await p.waitForTimeout(800); inverted(await knots(p), 'chests first'); await shot('after'); await adv(20000); check((await knots(p)).every(k => k.inv), 'N8 knots did not stay');
    out.N8a = { seen, turn };
  } finally { await t.browser.close(); } }
if (want('N8')) { const t = await open(1440, 900), { p, adv, press } = t;
  try {
    for (const id of CHESTS.slice(0, 4)) { await chest(t, id); await release(t); }
    await p.evaluate(o => o.forEach(f => __g.found(f)), OTHERS); for (let k = 0; k < 40 && (await p.evaluate(() => __g.FD.landed)) < 11; k++) await adv(500); await adv(1000);
    await press(await t.centre('#f-toronto .tc-hit')); await adv(14000); check(await p.evaluate(() => __g.FD.all.done) && (await knots(p)).every(k => !k.inv), 'N8 twelfth first: inverted with a chest still shut');
    await chest(t, CHESTS[4]); await release(t); const seen = [null, null, null, null];
    for (let ms = 0; ms < 15000 && seen.some(v => v === null); ms += 50) { (await knots(p)).forEach((k, i) => { if (k.inv && seen[i] === null) seen[i] = ms; }); await adv(50); }
    const s = ORDER.map(k => seen[k]); check(seen.every(v => v !== null) && s.every((v, i) => !i || v > s[i - 1]) && s[3] - s[0] >= 400 && s[3] - s[0] <= 1000, 'N8 twelfth first: not one after another over about a second ' + seen);
    await adv(3000); await p.waitForTimeout(800); inverted(await knots(p), 'twelfth first'); out.N8b = { seen };
  } finally { await t.browser.close(); } }
if (want('N8')) { const t = await open(1440, 900, { rm: true }), { p, adv, press } = t;
  try {
    for (const id of CHESTS) { await chest(t, id); await release(t); }
    await p.evaluate(o => o.forEach(f => __g.found(f)), OTHERS); await adv(1000); await press(await t.centre('#f-toronto .tc-hit'));
    let first = null, all = null; for (let ms = 0; ms < 6000 && all === null; ms += 50) { const k = await knots(p); if (first === null && k.some(q => q.inv)) first = ms; if (k.every(q => q.inv)) all = ms; await adv(50); }
    check(all !== null && all === first, 'N8 reduced motion not at once ' + first + ' ' + all); out.N8rm = { first, all };
  } finally { await t.browser.close(); } }

// Cards: every stop's card box and picture as on v37n4, at both sizes (no card change is expected).
if (want('cards')) for (const [w, h] of SIZES) for (const stop of ['laurier', 'hmc1', 'mohawk', 'hmc2', 'interkom', 'lennard']) {
  const shots = [];
  for (const which of ['frozen', 'build']) { const t = await open(w, h, { which }); try { await t.p.evaluate(s => __jm.go(s, { instant: true }), stop); await t.adv(4000);
    // 2026-12-07: the one card change since v37n4 is HMC, again's took line, 26 to 28 pages (Dan's pick on staging's card). v37n4's card
    // gets that same text before its picture, so every other pixel must still match; the build must read 28 once and 26 nowhere.
    if (stop === 'hmc2') { const n = await t.p.evaluate(swap => { let a = 0, b = 0; const k = document.querySelector('#stop-hmc2 .c-card'), tw = document.createTreeWalker(k, NodeFilter.SHOW_TEXT);
      while (tw.nextNode()) { const d = tw.currentNode; if (swap && d.data.includes('26-page')) d.data = d.data.replace('26-page', '28-page'); a += d.data.split('28-page').length - 1; b += d.data.split('26-page').length - 1; } return [a, b]; }, which === 'frozen');
      check(n[0] === 1 && n[1] === 0, `cards ${w}x${h} ${which} hmc2 took line reads 28 ${n[0]}x, 26 ${n[1]}x`); await t.adv(100); }
    const box = await t.p.evaluate(() => { const c = [...document.querySelectorAll('.c-card')].find(e => getComputedStyle(e).visibility !== 'hidden' && e.getBoundingClientRect().width > 0); if (!c) return null; const r = c.getBoundingClientRect(); return [r.left, r.top, r.width, r.height]; });
    shots.push({ box, png: box ? await t.p.screenshot({ clip: { x: box[0], y: box[1], width: box[2], height: box[3] } }) : null }); } finally { await t.browser.close(); } }
  const [a, b] = shots; check(a.box && b.box && a.box.every((v, i) => Math.abs(v - b.box[i]) < .01), `cards ${w}x${h} ${stop} box ${JSON.stringify(a.box)} -> ${JSON.stringify(b.box)}`);
  check(a.png && b.png && a.png.equals(b.png), `cards ${w}x${h} ${stop} picture differs`); if (a.png && b.png && !a.png.equals(b.png)) { writeFileSync(join(O, `card-${w}-${stop}-v37n4.png`), a.png); writeFileSync(join(O, `card-${w}-${stop}-build.png`), b.png); }
}
check(!errors.length, 'page errors: ' + errors.join('; '));
writeFileSync(join(O, 'notes1207b-test.json'), JSON.stringify({ out, fails, errors }, null, 1));
console.log(JSON.stringify(out)); console.log(fails.length ? 'FAIL\n' + fails.join('\n') : 'ok: ' + (ONLY ? ONLY.join(', ') + ' only' : 'N4 leaf popups, N5 flame steps, N7 Toronto, N8 knots in both orders and reduced motion, cards as on v37n4'));
if (fails.length) process.exitCode = 1;
