// 2026-12-22: the comet that crosses the map once everything is found (comet.mjs, findall.mjs), by its plan and by its pixels on
// dist/journey-joined.html, on a stepped clock. Dan: it "just doesnt look good", then "the stars should come out single file
// first then go into becoming a comet" and "have the comet shoot at a nicer arc".
// 2026-12-23, Dan: "Can you make it more dramatic?", "Not just the flight, but the whole animation": the dark, the pull, the
// launch and the last light are looked at too. Then: "Love it, just remove the part that goes around the edge of the map".
// A1, at eleven window sizes, a lap left from the last visit: one canvas the size of the window that takes no press; the dark
// comes down over all of the page, its buttons too, and is deepest as the comet goes; the stars start at the count's own star,
// twelve of them, one behind the other and apart from each other in the picture; all of them are in the light when it is held;
// it draws back a little, once, and is let go; the way is one arc that bends one way only, tops where the data says and leaves
// by the left side; the light never jumps, and turns back only while it is held; nothing is lit along the map's frame, on the way
// or after it; the frame takes its brightness in the dark, before the last light; that light reaches every find while the comet is
// gone, each find answers it, the corner knots turn over as it passes them, the nearest first, and no dark is left behind it;
// nothing is cut off at the end, and afterwards the canvas is gone and the frame stays brighter.
// A2: a window resized during a lap: the drawing stays on the map (its star is where the map says) and the dark lifts. A3: reduced motion turned on during a lap
// ends it, with the knots turned over and the frame lit. A4: Set out pressed during a lap: the dark lifts at once, the cards and
// buttons are in front again, the map grows, the comet fades with it and the lap ends. A5: a hidden tab (the clock jumps past
// the end) ends the lap. A6: explore's glide out stopped by the wheel with the map only partly in view: the comet crosses on its
// own and brings no dark.
// Usage: node tools/comet-test.mjs [dist folder]   ONLY=A1,A3 and SIZES=1440x900,390x844 run parts of it.
import { createRequire } from 'node:module';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { FIND_PLAY } from '../data.mjs';
const S = '/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad', O = join(S, 'comet/test'), root = resolve(process.argv[2] || 'dist'), K = FIND_PLAY.all.comet;
const require = createRequire(join(S, 'crit37/r1/integrity/s/lib.cjs')), { chromium } = require('playwright');
const clock = Function('return ' + readFileSync(new URL('./sideways-test.mjs', import.meta.url), 'utf8').match(/const clock = (`[^\n]+`);/)[1])();
mkdirSync(O, { recursive: true });
const fails = [], out = {}, errors = [], check = (v, m) => { if (!v) fails.push(m); }, ONLY = process.env.ONLY?.split(','), want = k => !ONLY || ONLY.includes(k);
const SIZES = (process.env.SIZES || '2048x1065,1920x950,1440x900,1366x650,1024x768,3440x1440,820x1180,844x390,412x780,390x844,320x568').split(',').map(s => s.split('x').map(Number));
let html = readFileSync(join(root, 'journey-joined.html'), 'utf8'); const at = html.indexOf('</script>', html.indexOf('// ---- main.mjs ----'));
html = html.slice(0, at) + '\nwindow.__g={FD,found,JOURNEY,VIEW,COMET,EX:{on:()=>exploreActive()}};\n' + html.slice(at);
const file = join(O, `page-${process.pid}.html`); writeFileSync(file, html.replace('<head>', '<head><base href="file://' + root + '/">'));
const FINDS = ['wayfinder', 'hoards', 'ravens', 'serpent', 'beacon', 'runestone', 'hammer', 'mist', 'horn', 'ash', 'longship', 'toronto'], CHESTS = ['hoard-laurier', 'hoard-hmc1', 'hoard-hmc2', 'hoard-interkom', 'hoard-lennard'];
const saved = (all = null, found = FINDS) => ({ v: 1, beat: 'map', found, finds: found.includes('toronto') ? { toronto: { lit: 1 } } : {}, chests: Object.fromEntries(CHESTS.map((id, i) => [id, { d: 3, o: 1, n: i + 1 }])), all });
const browser = await chromium.launch({ timeout: 60000, args: ['--enable-unsafe-swiftshader', '--disable-dev-shm-usage'] });
async function open(w, h, save = saved()) {
  const phone = w < 641, ctx = await browser.newContext({ viewport: { width: w, height: h }, hasTouch: phone, isMobile: phone }), p = await ctx.newPage(), key = w + 'x' + h;
  await ctx.route(/^https?:/, r => r.abort()); await ctx.addInitScript(clock); await ctx.addInitScript(s => { if (!sessionStorage.getItem('jm-seeded')) { sessionStorage.setItem('jm-seeded', '1'); localStorage.setItem('jm-progress', s); } }, JSON.stringify(save));
  // (the hero's own, when reduced motion comes on before its first drawing: this page's clock hardly runs while it loads)
  p.on('pageerror', e => { if (!/'layout\.metrics'/.test(e.message)) errors.push(key + ' ' + e.message); });
  const adv = (ms, step = 50) => p.evaluate(async ([ms, step]) => { for (let t = 0; t < ms - .001; t += step) await __vc.advance(Math.min(step, ms - t)); }, [ms, step]);
  await p.goto('file://' + file + '?t&keep'); await p.waitForFunction(() => window.__jm?.finds && window.__g, null, { timeout: 60000 }); await p.evaluate(() => document.fonts.ready);
  // Steps until a lap is up (its canvas), then to a moment of it, in seconds from its start.
  const lap = async (max = 20000) => { for (let t = 0; t < max; t += 50) { if (await p.evaluate(() => !!__g.COMET.plan)) return true; await adv(50); } return false; };
  const to = async s => { const now = await p.evaluate(() => __g.FD.all.ts === null ? null : performance.now() / 1000 - __g.FD.all.ts); if (now === null) return false; if (s > now) await adv((s - now) * 1000); return true; };
  return { ctx, p, adv, lap, to, key };
}
const plan = p => p.evaluate(() => { const P = __g.COMET.plan, rect = e => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; }, cv = __g.COMET.cv, s = getComputedStyle(cv), star = document.querySelector('.tl-count svg').getBoundingClientRect();
  const way = []; for (let d = 0; d <= P.way.len; d += 8) { const q = P.way.at(d); way.push([q.x, q.y, q.dx, q.dy]); }
  const move = []; for (let t = 0; t <= P.go + 3.2; t += 1 / 240) move.push([t, P.dist(t)]);
  const line = document.querySelector('#b-rest-detail rect[x="18"][y="18"], rect[x="18"][y="18"]'), mid = r => [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2];
  const knots = [...document.querySelectorAll('.chart-knot')].map(k => mid(rect(k)));
  return { u: P.u, from: P.from, set: P.set, full: P.full, go: P.go, end: P.end, land: P.land, exit: P.exit, n: P.n, gap: P.gap, whole: !!P.view, swell: P.swell, out: P.out, answers: P.answers.map(a => a.t), in: P.file(P.full) - P.n * P.gap - P.dist(P.full), way, move, knots, frame: rect(line),
    count: [star.left + star.width / 2, star.top + star.height / 2], canvases: document.querySelectorAll('.comet').length, hidden: cv.getAttribute('aria-hidden'), press: s.pointerEvents, box: rect(cv), size: [innerWidth, innerHeight], cam: [__g.FD.st.cam.s, __g.FD.st.cam.tx, __g.FD.st.cam.ty] }; });
// The canvas's own pixels: how much light (0 to 255) there is at places given in px of the window, how much of the page it
// covers there (the dark), and how much it covers at most anywhere.
const light = (p, spots, r = 0) => p.evaluate(([spots, r]) => { const { cv, c } = __g.COMET, k = cv.width / innerWidth, d = c.getImageData(0, 0, cv.width, cv.height).data, at = (x, y, of) => { let m = 0; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const X = Math.round(x * k) + i, Y = Math.round(y * k) + j, o = (Y * cv.width + X) * 4; if (X >= 0 && Y >= 0 && X < cv.width && Y < cv.height) m = Math.max(m, of(o)); } return Math.round(m); };
  let most = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > most) most = d[i]; return { spots: spots.map(q => at(...q, o => Math.max(d[o], d[o + 1], d[o + 2]) * d[o + 3] / 255)), cover: spots.map(q => at(...q, o => d[o + 3])), most }; }, [spots, r]);

// Is the canvas in front of the clouds, the markers, the cards and the row of buttons?
const order1 = p => p.evaluate(() => { const cv = __g.COMET.cv, z = e => +getComputedStyle(e).zIndex || 0, on = (a, b) => !a || !b || z(a) > z(b) || z(a) === z(b) && !!(b.compareDocumentPosition(a) & 4), q = s => document.querySelector(s); return [on(cv, q('#sky > svg')), on(cv, q('.marker-layer')), on(cv, q('.ov')), on(cv, q('.go'))]; });
if (want('A1')) for (const [w, h] of SIZES) {
  const t = await open(w, h), { p, key } = t, bad = m => 'A1 ' + key + ' ' + m;
  try {
    if (!(await t.lap())) { fails.push(bad('no lap')); continue; }
    const P = await plan(p), one = P.set && P.frame[2] + K.beside * P.u < w ? 0 : 1;
    check(P.canvases === 1 && P.hidden === 'true' && P.press === 'none' && P.box.every((v, i) => Math.abs(v - [0, 0, w, h][i]) < 1), bad('canvas ' + JSON.stringify([P.canvases, P.hidden, P.press, P.box])));
    check(P.from && Math.hypot(P.from[0] - P.count[0], P.from[1] - P.count[1]) < 1.5 && P.n === 11, bad('the stars do not start at the count ' + P.from + ' / ' + P.count));
    // The arc: from the count, always bending the same way, its top where the data says, out by the left side.
    // (in every 48 px of it, in degrees: a stretch that does not turn would be a straight one)
    const turn = P.way.slice(6).map((q, i) => Math.asin(P.way[i][3] * q[2] - P.way[i][2] * q[3]) * 180 / Math.PI), seen = P.way.filter(q => q[0] >= 0), top = P.way.reduce((a, b) => b[1] < a[1] ? b : a), aim = [K.top[one][0] * P.cam[0] + P.cam[1], K.top[one][1] * P.cam[0] + P.cam[2]];
    check(Math.hypot(P.way[0][0] - P.from[0], P.way[0][1] - P.from[1]) < .1 && turn.slice(0, seen.length - 6).every(v => v > .4), bad('the way is not one arc ' + Math.min(...turn.slice(0, seen.length - 6)).toFixed(2))); check(Math.abs(top[1] - aim[1]) < 1.5, bad('the arc tops at ' + top + ', not ' + aim));
    check(seen.every(q => q[1] < h && q[1] > 0 && q[0] < w) && P.way.at(-1)[0] < -60 * P.u, bad('the arc leaves the window other than by its left side'));
    const steps = P.move.slice(1).map((v, i) => [v[0], v[1] - P.move[i][1]]), most = Math.max(...steps.map(v => v[1])), held = steps.filter(v => v[0] > P.full && v[0] <= P.go), back = held.map(v => Math.sign(Math.round(v[1] * 1e4)));
    check(steps.every(v => v[1] >= -1e-9 || v[0] > P.full && v[0] < P.go + .01) && steps.slice(1).every((v, i) => Math.abs(v[1] - steps[i][1]) < most * .06), bad('the light jumps or turns back ' + Math.max(...steps.slice(1).map((v, i) => Math.abs(v[1] - steps[i][1]) / most)).toFixed(3)));
    check(back.filter((v, i) => i && v && v !== back.slice(0, i).reverse().find(Boolean)).length <= 1, bad('the held star goes to and fro')); check(Math.abs(P.in) < .5 && P.set < P.full && P.full < P.go, bad('the stars are not all in when it is held ' + P.in));
    // The dark: over all of the page by the time the stars are out, deeper as it goes.
    const edge = [[4, 4], [w - 4, 4], [4, h - 4], [w * .5, h - 6]];
    // Single file: when the last star is out, each one is bright and there is a gap to the next.
    await t.to(P.set); const file = await p.evaluate(() => { const P = __g.COMET.plan, t = performance.now() / 1000 - __g.FD.all.ts, S = P.file(t), q = []; for (let i = 0; i <= P.n; i++) { const d = i ? S - i * P.gap : P.dist(t); const a = P.way.at(d), b = P.way.at(d - P.gap * .5); q.push([a.x, a.y], [b.x + b.dy * 4 * P.u, b.y - b.dx * 4 * P.u]); } return { q, over: __g.COMET.cv.classList.contains('over') }; }), lit = (await light(p, file.q, 1)).spots;
    const dark = (await light(p, edge)).cover;
    check(dark.every(v => Math.abs(v - 255 * K.dark[0]) < 26), bad('the dark is not down when the stars are out ' + dark)); const on = lit.filter((_, i) => !(i % 2)).slice(0, 11), off = lit.filter((_, i) => i % 2).slice(0, 11); check(on.every(v => v > 215) && off.every(v => v < 90), bad('not a single file: stars ' + on + ', between them ' + off)); check(file.over, bad('the file is not over the count'));
    if (key === '1440x900' || key === '390x844') await p.screenshot({ path: join(O, 'a1-' + key + '-file.png') });
    await t.to(P.go - .02); const deep = await light(p, edge); check(deep.cover.every(v => v > 255 * K.dark[0] + 20) && deep.spots.every(v => v < 24), bad('the dark is not deepest as it goes ' + deep.cover + ' / ' + deep.spots));
    if (key === '1440x900' || key === '390x844') await p.screenshot({ path: join(O, 'a1-' + key + '-held.png') });
    // The comet on its way: light where it is, less and less behind it, none ahead of it.
    await t.to(P.go + K.time[one] * .42); const spots = await p.evaluate(() => { const P = __g.COMET.plan, D = P.dist(performance.now() / 1000 - __g.FD.all.ts); return [0, -12, -60, -200, 90].map(v => { const q = P.way.at(D + v * P.u); return [q.x, q.y]; }); }), fly = (await light(p, spots, 3)).spots;
    if (spots[0][0] > 0) check(fly[0] > 240 && fly[1] > 200 && fly[2] > 120 && fly[4] < 90, bad('the light and its tail are apart: ' + fly));
    // Nothing runs round the map: its lower edges stay dark while the comet crosses and after it (a spark may fall over a spot).
    const [fx0, fy0, fx1, fy1] = P.frame, rim = [...[.1, .2, .3, .4, .5, .6, .7, .8, .9].map(q => [fx0 + (fx1 - fx0) * q, fy1]), ...[.6, .7, .8, .9].flatMap(q => [[fx0, fy0 + (fy1 - fy0) * q], [fx1, fy0 + (fy1 - fy0) * q]])], quiet = async what => { const v = (await light(p, rim, 1)).spots; check(v.filter(q => q > 60).length <= 1, bad('something is lit along the frame ' + what + ' ' + v)); };
    await quiet('as the comet crosses');
    // In front of everything on the page (z-index, then place in the page).
    const order = await order1(p); check(order.every(Boolean), bad('the comet and its dark are not in front of the page ' + order));
    if (key === '1440x900' || key === '390x844') await p.screenshot({ path: join(O, 'a1-' + key + '-comet.png') });
    // The last light: it starts when the comet is out of sight, reaches every find, and leaves no dark behind it.
    check(P.move.find(v => v[1] > P.out)[0] < P.swell && P.answers.length === 12 && P.answers.every(v => v > P.swell && v < P.swell + K.sweep), bad('the last light and the finds ' + P.answers.map(v => (v - P.swell).toFixed(2))));
    await t.to(P.go + K.time[one] * .8); await quiet('as the comet falls away');
    const map = () => p.evaluate(() => ({ t: performance.now() / 1000 - __g.FD.all.ts, frame: +document.querySelector('rect[x="18"][y="18"]').getAttribute('stroke-opacity'), inv: [...document.querySelectorAll('.chart-knot')].map(k => k.classList.contains('knot-inv')) }));
    await t.to(P.swell); await t.adv(17); await quiet('before the last light'); const still = await map(); check(still.frame === FIND_PLAY.all.frameAlpha && !still.inv.some(Boolean), bad('the frame and the knots before the last light ' + JSON.stringify(still)));
    const by = P.knots.map(k => Math.hypot(k[0] - P.exit[0], k[1] - P.exit[1])); check(P.land.every((v, i) => v > P.swell && v < P.swell + K.sweep && P.land.every((q, j) => by[i] >= by[j] - 1 || v < q)), bad('the last light and the knots ' + P.land.map(v => (v - P.swell).toFixed(2)) + ' / ' + by.map(Math.round)));
    for (const v of P.land) { await t.to(v + .06); const q = await map(); check(q.inv.every((on, i) => Math.abs(P.land[i] - q.t) < .055 || on === P.land[i] < q.t), bad('the knots do not turn as the light passes ' + JSON.stringify([q, P.land]))); }
    await t.to(P.swell + K.sweep + .05); const after = await p.evaluate(() => __g.COMET.plan?.answers.filter(a => a.heard).length), gone = (await light(p, [[w - 4, 4], [w - 4, h - 4], [w * .5, h - 6]])).cover; check(after === 12 && gone.every(v => v <= 40), bad('after the last light: ' + after + ' finds answered, dark left ' + gone));
    if (key === '1440x900' || key === '390x844') await p.screenshot({ path: join(O, 'a1-' + key + '-after.png') });
    await t.to(P.end - .06); const end = await p.evaluate(() => !!__g.COMET.cv) ? (await light(p, [])).most : null; check(end !== null && end <= 12, bad('something is cut off at the end: ' + end));
    await t.adv(300); const z = await p.evaluate(() => ({ up: document.querySelectorAll('.comet').length, busy: __g.FD.all.busy(), frame: +document.querySelector('rect[x="18"][y="18"]').getAttribute('stroke-opacity'), inv: document.querySelectorAll('.chart-knot.knot-inv').length })); check(!z.up && !z.busy && z.frame === FIND_PLAY.all.frameAlpha && z.inv === 4, bad('after the lap ' + JSON.stringify(z)));
    out['A1 ' + key] = { go: +P.go.toFixed(2), end: +P.end.toFixed(2), land: P.land.map(v => +v.toFixed(2)), fly, end0: end, turn: [Math.min, Math.max].map(f => +f(...turn.slice(0, seen.length - 6)).toFixed(2)) };
  } finally { await t.ctx.close(); }
}
const now = p => p.evaluate(F => { const P = __g.COMET.plan, c = __g.FD.st.cam, line = document.querySelector('rect[x="18"][y="18"]').getBoundingClientRect(), m = P && P.view ? (q => [(q[0] - P.view.tx) * c.s / P.view.s + c.tx, (q[1] - P.view.ty) * c.s / P.view.s + c.ty]) : null;
  return { up: document.querySelectorAll('.comet').length, seen: __g.COMET.cv ? +(__g.COMET.cv.style.opacity || 1) : null, px: __g.COMET.cv && [__g.COMET.cv.width, __g.COMET.cv.height], star: m && (q => m([q.x, q.y]))(P.way.at(P.dist(performance.now() / 1000 - __g.FD.all.ts))), lit: m && [[F[0], F[1]], [F[0] + F[2], F[1] + F[3]]].flatMap(q => m([q[0] * P.view.s + P.view.tx, q[1] * P.view.s + P.view.ty])), line: [line.left, line.top, line.right, line.bottom], s: c.s, busy: __g.FD.all.busy(), frame: +document.querySelector('rect[x="18"][y="18"]').getAttribute('stroke-opacity'), inv: document.querySelectorAll('.chart-knot.knot-inv').length }; }, FIND_PLAY.all.frame);
const on = q => q.lit && q.lit.every((v, i) => Math.abs(v - q.line[i]) < 1.5), done = q => !q.up && !q.busy && q.frame === FIND_PLAY.all.frameAlpha && q.inv === 4;
if (want('A2')) { const t = await open(1440, 900); try { await t.lap(); await t.to(2.9); const a = await now(t.p); await t.p.setViewportSize({ width: 1100, height: 760 }); await t.adv(500); const b = await now(t.p), star = (await light(t.p, [b.star], 2)).spots[0]; check(star > 200, 'A2 after a resize the star is not where the map says ' + b.star + ' / ' + star); const lifted = (await light(t.p, [[4, 4], [1096, 756]])).cover; check(lifted.every(v => v < 12), 'A2 the dark stays after a resize ' + lifted); await t.p.screenshot({ path: join(O, 'a2-resized.png') }); await t.adv(8000); const z = await now(t.p);
  check(on(a) && on(b) && b.px[0] === 1100 && b.px[1] === 760, 'A2 after a resize the drawing is off the map ' + JSON.stringify([a.lit, a.line, b.lit, b.line, b.px])); check(done(z), 'A2 the lap did not end ' + JSON.stringify(z)); out.A2 = { s: [a.s, b.s] }; } finally { await t.ctx.close(); } }
if (want('A3')) { const t = await open(1440, 900); try { await t.lap(); await t.to(2.2); const a = await now(t.p); await t.p.emulateMedia({ reducedMotion: 'reduce' }); for (let i = 0; i < 60 && !(await t.p.evaluate(() => __vc.present().then(() => __g.FD.rm))); i++); await t.adv(200); const z = await now(t.p); check(a.up === 1 && done(z), 'A3 reduced motion did not end the lap ' + JSON.stringify([a.up, z])); } finally { await t.ctx.close(); } }
if (want('A4')) for (const [w, h] of [[1440, 900], [390, 844]]) { const t = await open(w, h), { p } = t; try { await t.lap(); await t.to(2.8); const c = await p.evaluate(() => { const r = document.querySelector('.go-next').getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); if (w < 641) await p.touchscreen.tap(...c); else await p.mouse.click(...c);
  const rows = []; for (let i = 0; i < 90; i++) { await t.adv(100); rows.push(await now(p)); if (i === 9 && rows[i].up) { const cover = (await light(p, [[4, 4], [w - 4, 4], [4, h - 4]])).cover, order = await order1(p); check(cover.every(v => v < 12), `A4 ${w}x${h} the dark stays after a press ` + cover); check(order[0] && order[1] && !order[2] && !order[3], `A4 ${w}x${h} the comet is still in front of the cards ` + order); } } const during = rows.filter(r => r.up), z = rows.at(-1); check(during.length > 3 && during.every(on), `A4 ${w}x${h} the comet left the map as it grew`); check(during.every((r, i) => !i || r.s < during[i - 1].s || r.seen <= during[i - 1].seen + 1e-6), `A4 ${w}x${h} the comet does not fade as the map grows`); check(during.filter(r => r.s > rows[0].s * K.leave[1]).every(r => r.seen === 0), `A4 ${w}x${h} the comet still shows on the grown map`); check(done(z), `A4 ${w}x${h} the lap did not end ` + JSON.stringify(z)); out['A4 ' + w] = { frames: during.length, seen: during.map(r => +r.seen.toFixed(2)).slice(0, 14) }; } finally { await t.ctx.close(); } }
if (want('A5')) { const t = await open(1440, 900); try { await t.lap(); await t.to(1); await t.p.evaluate(async () => { const n = performance.now(); Object.defineProperty(performance, 'now', { value: () => n + 60000, configurable: true }); }).catch(() => {}); await t.adv(12000, 50); const z = await now(t.p); check(done(z), 'A5 the lap did not end ' + JSON.stringify(z)); } finally { await t.ctx.close(); } }
if (want('A6')) { const t = await open(1440, 900, saved(null, FINDS.filter(f => f !== 'toronto'))), { p } = t; try {
  await t.adv(4000); await p.evaluate(() => __jm.go('end', { instant: true })); await t.adv(4000); await p.evaluate(() => document.querySelector('.go-next').click()); await t.adv(3000); await p.mouse.move(860, 620); for (let i = 0; i < 3; i++) { await p.mouse.wheel(0, -500); await p.evaluate(() => __vc.present()); await t.adv(800); }
  const q = await p.evaluate(() => { const r = document.querySelector('#f-toronto .tc-hit').getBoundingClientRect(); return [r.left + r.width * .55, r.top + r.height * .6]; }); await p.mouse.click(...q);
  for (let i = 0; i < 160 && await p.evaluate(() => __g.FD.all.phase !== 'out'); i++) await t.adv(50); await t.adv(250); await p.mouse.wheel(0, 1); await p.evaluate(() => __vc.present());
  check(await t.lap(4000), 'A6 no lap'); const P = await plan(p), a = await now(p); await t.to(P.go + 1); await p.screenshot({ path: join(O, 'a6-part.png') }); const { most, cover } = await light(p, [[4, 4], [4, 896]]); check(cover.every(v => v < 12), 'A6 the dark came down on a reader who holds the map ' + cover); await t.adv(7000); const z = await now(p);
  check(!P.whole && most > 200, 'A6 the comet did not cross on its own ' + JSON.stringify([P.whole, most, P.cam, a.line])); check(done(z), 'A6 the lap did not end ' + JSON.stringify(z)); out.A6 = { line: a.line.map(Math.round), most }; } finally { await t.ctx.close(); } }
check(!errors.length, 'page errors: ' + errors.join('; ')); await browser.close();
writeFileSync(join(O, 'comet-test.json'), JSON.stringify({ out, fails, errors }, null, 1)); console.log(JSON.stringify(out)); console.log(fails.length ? 'FAIL\n' + fails.join('\n') : 'ok: ' + (ONLY ? ONLY.join(', ') + ' only' : 'A1 the file, the arc, the last light and a frame left alone at ' + SIZES.length + ' sizes, A2 resize, A3 reduced motion, A4 Set out during a lap, A5 a hidden tab, A6 a map partly in view')); if (fails.length) process.exitCode = 1;
