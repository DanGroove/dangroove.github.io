// 2026-12-08, NOTES-1208: the map remembers progress (keep.mjs) and Reset map forgets it, by real input on
// dist/journey-joined.html. K1: a find, a chest dug and opened and a step on, by presses, come back after a reload at the
// same beat with the same count; Reset map asks in a bubble above the count (Cancel focused, inside the window, over no
// button or timeline), Cancel puts it away, Reset loads the page fresh with nothing kept (1440x900, 390x844). K2: a save of
// every find in its last state, and one part-way, comes back and saves again unchanged. K3: reduced motion opens at the kept
// stop and saves a find. K4: ?t or ?beat= alone keeps nothing, with ?keep ?beat= wins, a broken or older save starts
// fresh. K5: opened at a kept stop without the test clock, the page stays unseen until the map is built, then shows whole
// (traced, not timed).
// Usage: node tools/keep-test.mjs [dist folder]
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
const S = '/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad', O = join(S, 'keep/test');
const root = resolve(process.argv[2] || 'dist');
const require = createRequire(join(S, 'crit37/r1/integrity/s/lib.cjs')), { chromium } = require('playwright');
const clock = readFileSync(new URL('./sideways-test.mjs', import.meta.url), 'utf8').match(/const clock = (`[^\n]+`);/)[1];
const clockSource = Function('return ' + clock)();
mkdirSync(O, { recursive: true });
const fails = [], out = {}, errors = [];
const check = (v, m) => { if (!v) fails.push(m); };
const overlap = (a, b) => a && b && a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
let html = readFileSync(join(root, 'journey-joined.html'), 'utf8'); const mark = '// ---- main.mjs ----', at = html.indexOf('</script>', html.indexOf(mark));
html = html.slice(0, at) + '\nwindow.__g={FD,found,JOURNEY,TL,VIEW};\n' + html.slice(at);
const file = join(O, 'page.html'); writeFileSync(file, html.replace('<head>', '<head><base href="file://' + root + '/">'));
// ONLY=K1,K3 (for example) runs just those parts, to re-run what failed while it is fixed.
const ONLY = process.env.ONLY?.split(','), want = k => !ONLY || ONLY.includes(k);
const browser = await chromium.launch({ timeout: 60000, args: ['--enable-unsafe-swiftshader', '--disable-dev-shm-usage'] });
// A fresh browser profile; seed, when given, is put in local storage before the first load only.
async function open(w, h, { rm = false, query = '?t&keep', seed, clock = true } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: w < 641, isMobile: w < 641, reducedMotion: rm ? 'reduce' : 'no-preference' });
  await ctx.route(/^https?:/, r => r.abort()); if (clock) await ctx.addInitScript(clockSource);
  if (seed !== undefined) await ctx.addInitScript(s => { if (!sessionStorage.getItem('jm-seeded')) { sessionStorage.setItem('jm-seeded', '1'); localStorage.setItem('jm-progress', s); } }, typeof seed === 'string' ? seed : JSON.stringify(seed));
  const p = await ctx.newPage(), key = w + 'x' + h + (rm ? ' rm' : '');
  p.on('pageerror', e => errors.push(key + ' ' + e.message)); p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning' && !/GL Driver|GPU stall/.test(m.text())) errors.push(key + ' console ' + m.text()); });
  const adv = async ms => { for (let t = 0; t < ms; t += 50) await p.evaluate(m => __vc.advance(m), Math.min(50, ms - t)); await p.evaluate(() => __vc.present()); };
  const boot = async () => { await p.waitForFunction(() => window.__jm?.finds && window.__g, null, { timeout: 60000 }); await p.evaluate(() => document.fonts.ready); if (clock) await adv(6000); };
  const press = async q => { if (w < 641) { const c = await ctx.newCDPSession(p); await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: q[0], y: q[1], id: 1 }] }); await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await c.detach(); } else await p.mouse.click(q[0], q[1]); if (clock) await p.evaluate(() => __vc.present()); };
  const centre = sel => p.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, sel);
  await p.goto('file://' + file + query); await boot();
  return { ctx, p, adv, boot, press, centre, key };
}
const state = p => p.evaluate(() => { const ch = __g.FD.list.hoards.items[0];
  return { P: __jm.P, beat: document.documentElement.dataset.beat, found: __jm.finds.found().sort(), count: document.querySelector('.tl-count')?.textContent.replace(/\s+/g, ''), reset: !!document.querySelector('.tl-reset'),
    toronto: __jm.finds.state('toronto').lit, chest: { digs: ch.digs, open: ch.open, stage: ch.stage }, saved: localStorage.getItem('jm-progress'), best: localStorage.getItem('jm-hammer-best') }; });
const rect = (p, sel) => p.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; }, sel);

// K1. Presses, a reload, then Reset map.
if (want('K1')) for (const [w, h] of [[1440, 900], [390, 844]]) {
  const t = await open(w, h), { p, adv, press, centre, key } = t;
  try {
    check(!(await state(p)).reset, 'K1 ' + key + ' Reset map shows before anything is found');
    await p.evaluate(() => __jm.go('map', { instant: true })); await adv(3000);
    await press(await p.evaluate(() => { const r = document.querySelector('#f-toronto .tc-hit').getBoundingClientRect(); return [r.left + r.width * .55, r.top + r.height * .6]; })); await adv(3500);
    for (let i = 0; i < 8 && !(await state(p)).chest.open; i++) { await press(await p.evaluate(() => __jm.finds.press('hoards'))); await adv(2500); }
    await adv(1500); await p.keyboard.press('Escape'); await adv(1500);
    await press(await centre('.go-next')); await adv(6000);
    const before = await state(p);
    check(before.beat === 'laurier' && before.found.join() === 'hoards,toronto' && before.chest.open && before.toronto, 'K1 ' + key + ' the presses did not play: ' + JSON.stringify(before));
    await p.reload(); await t.boot();
    const after = await state(p);
    for (const k of ['P', 'beat', 'count', 'toronto']) check(after[k] === before[k], `K1 ${key} ${k} after the reload: ${after[k]}, was ${before[k]}`);
    check(after.found.join() === before.found.join() && after.chest.open && after.chest.digs === 3 && after.chest.stage === 'open' && after.reset, 'K1 ' + key + ' not kept: ' + JSON.stringify(after));
    await p.screenshot({ path: join(O, `k1-${w}-reloaded.png`) });
    await p.evaluate(() => localStorage.setItem('jm-hammer-best', '9'));
    await press(await centre('.tl-reset')); await adv(300);
    const pop = await rect(p, '.tl-ask-pop'), count = await rect(p, '.tl-count-screen'), go = await rect(p, '.go'), tl = await rect(p, '.tl-rows'), card = await rect(p, '.stop[data-state="open"] .face');
    check(!!pop && await p.evaluate(() => document.activeElement?.dataset.reset === 'no'), 'K1 ' + key + ' the question did not open with Cancel focused');
    if (pop) { check(pop[0] >= 0 && pop[1] >= 0 && pop[2] <= w && pop[3] <= h, 'K1 ' + key + ' the question leaves the window ' + pop); check(!overlap(pop, count) && !overlap(pop, go) && !overlap(pop, tl) && !overlap(pop, card), 'K1 ' + key + ' the question covers the count, the step buttons, the timeline or the card'); }
    out['K1 ' + key] = { pop: pop?.map(v => Math.round(v)), count: count?.map(v => Math.round(v)), card: !!card };
    await p.screenshot({ path: join(O, `k1-${w}-ask.png`) });
    await press(await centre('[data-reset="no"]')); await adv(300);
    check(!(await rect(p, '.tl-ask-pop')) && await p.evaluate(() => document.activeElement?.classList.contains('tl-reset')), 'K1 ' + key + ' Cancel did not put the question away and focus Reset map');
    check((await state(p)).saved === after.saved, 'K1 ' + key + ' Cancel changed the save');
    await press(await centre('.tl-reset')); await adv(300);
    const gone = p.waitForEvent('load', { timeout: 30000 });
    await press(await centre('[data-reset="yes"]')); for (let i = 0; i < 12; i++) await p.evaluate(() => __vc.advance(50)).catch(() => {});
    await gone; await t.boot();
    const fresh = await state(p);
    check(fresh.P === 0 && fresh.found.length === 0 && !fresh.toronto && !fresh.chest.digs && !fresh.reset && fresh.saved === null && fresh.best === null, 'K1 ' + key + ' Reset left something: ' + JSON.stringify(fresh));
  } finally { await t.ctx.close(); }
}

// K2. Every find saved in its last state, and part-way, comes back and saves again unchanged.
if (want('K2')) { const t = await open(1440, 900), { p } = t;
  const ids = await p.evaluate(() => ({ finds: Object.keys(__g.FD.list), chests: __g.FD.list.hoards.items.map(h => h.id), notes: __g.FD.list.beacon.read.length, cells: __g.FD.list.mist.cleared.length }));
  await t.ctx.close();
  const all = { v: 1, beat: 'map', found: ids.finds, finds: { toronto: { lit: 1 }, mist: { l: 1 }, ash: { n: 6 }, longship: { p: 1 }, horn: { s: 2 }, beacon: { r: '1'.repeat(ids.notes) }, runestone: { s: 1 }, hammer: { k: 1 }, ravens: { t: 6, n: 0 }, serpent: { r: 1, p: 5, s: 1 }, wayfinder: { p: [0, 1, 2, 3] } }, chests: Object.fromEntries(ids.chests.map((c, i) => [c, { d: 3, o: 1, n: i + 1 }])), all: { k: 1 } };
  const part = { v: 1, beat: 'map', found: [], finds: { mist: { c: '01'.repeat(ids.cells / 2) }, ash: { n: 3 }, ravens: { t: 2, n: 1 }, serpent: { r: 0, p: 2, s: 0 }, wayfinder: { p: [2, 0] }, beacon: { r: '1' + '0'.repeat(ids.notes - 1) } }, chests: { [ids.chests[1]]: { d: 2, o: 0, n: 0 } }, all: null };
  for (const [name, save] of [['all', all], ['part', part]]) {
    const t2 = await open(1440, 900, { seed: save }), { p: q, adv } = t2;
    try {
      await adv(3000);
      const s = await q.evaluate(() => ({ count: document.querySelector('.tl-count').textContent.replace(/\s+/g, ''), comets: document.querySelectorAll('.comet-head').length, all: { done: __g.FD.all.done, inv: __g.FD.all.inv }, serpent: __jm.finds.state('serpent').stage, chest: __g.FD.list.hoards.items.map(h => h.stage).join() }));
      if (name === 'all') check(s.count === '12/125/5' && !s.comets && s.all.done && s.all.inv === 4 && s.serpent === 'asleep' && s.chest === 'open,open,open,open,open', 'K2 all not all back: ' + JSON.stringify(s));
      else check(s.count === '0/120/5' && !s.all.done && s.serpent === 'ready', 'K2 part: ' + JSON.stringify(s));
      await q.evaluate(() => window.dispatchEvent(new Event('pagehide')));
      const back = await q.evaluate(() => JSON.parse(localStorage.getItem('jm-progress')));
      for (const k of Object.keys(save.finds)) check(JSON.stringify(back.finds[k]) === JSON.stringify(save.finds[k]), `K2 ${name} ${k} saved again as ${JSON.stringify(back.finds[k])}`);
      for (const k of Object.keys(save.chests)) check(JSON.stringify(back.chests[k]) === JSON.stringify(save.chests[k]), `K2 ${name} ${k} saved again as ${JSON.stringify(back.chests[k])}`);
      check(JSON.stringify(back.all) === JSON.stringify(save.all) && back.found.sort().join() === save.found.sort().join(), `K2 ${name} the laps or the found list changed`);
      await q.screenshot({ path: join(O, `k2-${name}.png`) }); out['K2 ' + name] = s;
    } finally { await t2.ctx.close(); }
  }
}

// K3. Reduced motion: opens at the kept stop with the find back; a find pressed there is saved.
if (want('K3')) for (const [w, h] of [[1440, 900], [390, 844]]) {
  const t = await open(w, h, { rm: true, seed: { v: 1, beat: 'hmc1', found: ['toronto'], finds: { toronto: { lit: 1 } }, chests: {}, all: null } }), { p, key } = t;
  try { const s = await state(p); check(s.beat === 'hmc1' && s.toronto && s.count === '1/120/5', 'K3 ' + key + ' not at the kept stop: ' + JSON.stringify(s)); }
  finally { await t.ctx.close(); }
}
if (want('K3')) { const t = await open(1440, 900, { rm: true }), { p, adv } = t;
  try {
    await p.evaluate(() => __jm.go('map')); await adv(1500);
    check(await p.evaluate(() => { const e = document.querySelector('#f-toronto'); e.focus(); return document.activeElement === e; }), 'K3 reduced motion: Toronto takes no focus at the map');
    await p.keyboard.press('Enter'); await adv(1000); await p.evaluate(() => window.dispatchEvent(new Event('pagehide')));
    const d = JSON.parse((await state(p)).saved || 'null'); check(d?.finds?.toronto?.lit === 1 && d.found.includes('toronto'), 'K3 reduced motion did not save Toronto: ' + JSON.stringify(d));
  } finally { await t.ctx.close(); }
}

// K4. The test clock or a beat in the address alone keeps nothing; with ?keep, ?beat= wins; a broken or older save starts fresh.
if (want('K4')) { const seed = { v: 1, beat: 'hmc1', found: ['toronto'], finds: { toronto: { lit: 1 } }, chests: {}, all: null };
  const runs = [['?t', seed, s => s.P === 0 && !s.toronto && !s.found.length], ['?t&keep&beat=interkom', seed, s => s.beat === 'interkom' && s.toronto], ['?t&keep', '{broken', s => s.P === 0 && !s.found.length], ['?t&keep', { ...seed, v: 2 }, s => s.P === 0 && !s.found.length]];
  for (const [query, save, ok] of runs) { const t = await open(1440, 900, { query, seed: save }); try { const s = await state(t.p); check(ok(s), `K4 ${query} ${typeof save === 'string' ? save : 'v' + save.v}: ${JSON.stringify(s)}`); } finally { await t.ctx.close(); } }
  // The test clock with nothing found and nothing kept saves nothing.
  const t = await open(1440, 900, { query: '?t' }); try { await t.p.evaluate(() => __jm.go('map', { instant: true })); await t.adv(3000); await t.p.evaluate(() => window.dispatchEvent(new Event('pagehide'))); check((await state(t.p)).saved === null, 'K4 ?t saved'); } finally { await t.ctx.close(); }
  // An address that names a beat, without ?keep and on the real clock, opens at that beat and neither reads nor writes the
  // kept progress (the comb fixtures load ?beat= pages one after another in one browser).
  const b = await open(1440, 900, { query: '?beat=interkom', clock: false, seed });
  try { await b.p.waitForFunction(() => document.documentElement.dataset.beat === 'interkom' && !/jm-open/.test(document.documentElement.className), null, { timeout: 30000 });
    await b.p.evaluate(() => window.dispatchEvent(new Event('pagehide'))); const s = await state(b.p);
    check(!s.toronto && !s.found.length && s.saved === JSON.stringify(seed), 'K4 ?beat= alone: ' + JSON.stringify(s)); } finally { await b.ctx.close(); }
}

// K5. Opened at a kept stop on the real clock: unseen (jm-opening) until the map's build is done, then shown whole.
if (want('K5')) for (const [w, h] of [[1440, 900], [390, 844]]) {
  const t = await open(w, h, { query: '', clock: false, seed: { v: 1, beat: 'hmc1', found: [], finds: {}, chests: {}, all: null } }), { p, key } = t;
  try {
    // the trace is set up by an init script on a second load, so it sees the first frames
    await t.ctx.addInitScript(() => { window.__open = []; const log = m => window.__open.push(m); new MutationObserver(() => { const r = document.documentElement, jm = document.getElementById('jm');
      if (!r) return; const k = (r.classList.contains('jm-opening') ? 'O' : '-') + (jm?.hasAttribute('data-building') ? 'B' : '-'); if (window.__open.at(-1) !== k) log(k); }).observe(document, { attributes: true, childList: true, subtree: true, attributeFilter: ['class', 'data-building'] }); });
    await p.reload(); await p.waitForFunction(() => window.__jm && !document.documentElement.classList.contains('jm-opening') && !document.documentElement.classList.contains('jm-opened'), null, { timeout: 30000 });
    const s = await p.evaluate(() => ({ trace: window.__open, beat: document.documentElement.dataset.beat, jm: getComputedStyle(document.getElementById('jm')).opacity }));
    const firstShown = s.trace.findIndex((k, i) => k[0] === '-' && s.trace.slice(0, i).some(x => x[0] === 'O'));
    check(s.trace.includes('OB') && firstShown > 0 && !s.trace.slice(firstShown).some(k => k[1] === 'B'), 'K5 ' + key + ' shown before the map was built: ' + s.trace.join(' '));
    check(s.beat === 'hmc1' && s.jm === '1', 'K5 ' + key + ' ' + JSON.stringify(s));
    out['K5 ' + key] = s.trace.join(' ');
  } finally { await t.ctx.close(); }
}
await browser.close();
writeFileSync(join(O, 'result.json'), JSON.stringify({ fails, errors, out }, null, 1));
console.log(JSON.stringify(out, null, 1));
if (errors.length) console.log('page errors:\n' + errors.join('\n'));
console.log(fails.length || errors.length ? 'FAIL\n' + fails.join('\n') : 'PASS');
process.exit(fails.length || errors.length ? 1 : 0);
