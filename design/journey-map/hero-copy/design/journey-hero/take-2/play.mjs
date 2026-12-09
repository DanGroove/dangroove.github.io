import { sceneEnvelope } from './view.mjs';
// The second take in the built hero's layout. One clock also supports held review frames.
import { makeCamera, dot } from '../../../public/journey/hero/engine.mjs';
import { createRenderer } from './sq.mjs';
import { corners } from './kit.mjs';
import { makeAtlas, fontsReady } from './art.mjs';
import { SHOW, LOOP, SCENES, BLOCK, POOL, sceneAt, frameAt, calloutsAt, buildingLastState, exitBursts, popBursts } from './stage.mjs';
import { createCallouts } from './labels.mjs';
import { createPageLayout } from './page-layout.mjs';
import { ENTRANCE, entranceAt, screenPlane, floorReach, liftPieces, settleView, createEntranceView, loaderAt, createLoaderView } from './entrance.mjs';
import { createNameReact } from './name-react.mjs';
import { createStars, starReach } from './stars.mjs';
import { createCraftWipe } from './craft-wipe.mjs';
import { sparkFrame, kickExportBursts } from './export-sparks.mjs';

const query = new URLSearchParams(location.search);
const num = (key, fallback) => query.has(key) && Number.isFinite(+query.get(key)) ? +query.get(key) : fallback;
const hero = document.querySelector('[data-hero]');
const canvas = hero.querySelector('[data-art]'), stage = hero.querySelector('[data-stage-box]');
const crafts = [...hero.querySelectorAll('[data-craft]')], pause = hero.querySelector('[data-pause]');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
// LOAD: GL setup is prepared in boot slices after all event/state closures exist.
const renderer = createRenderer(canvas, { defer: true }), cam = makeCamera(num('yaw', 0), num('pitch', 0));
const callouts = createCallouts(hero);
const layout = createPageLayout(hero, stage, callouts);
const starts = SHOW.map((_, i) => SHOW.slice(0, i).reduce((sum, scene) => sum + scene.len, 0));
// LOAD: pose metadata is filled in order before fonts/atlas/frame readiness can be published.
const stills = [2, 3, 4, 5], bursts = [];

const need = sceneEnvelope(SCENES, corners, dot, cam);
const wrap = t => ((t % LOOP) + LOOP) % LOOP;
let t = query.has('t') ? wrap(num('t', 0)) : reduced.matches ? starts[2] + SHOW[2].still : 0;
let stopped = query.has('t'), visible = true, ready = false, request = 0, previous = null, lastView;
// Round 6: the entrance plays once per load. intro is its clock while it shows; held is a review hold (__hero.entrance).
// first keeps Photoshop's own shell on the first pass, until the loop first wraps or is moved.
let intro = null, held = false, first = false;
// JOIN: lift is how far the map's scroll has carried the hero's content up (CSS px); away is set once the map has taken the stars.
let lift = 0, away = false;
const entrance = createEntranceView(hero, { shown: () => hero.classList.contains('name-first') }); // JURY: shown
// JURY (2026-12-08, the jury's item 2, with staging): back from another page at the joined page's top, its head marks the return
// jm-back-top (under the kit's skip-loader) and its early script paints the name, the intro and the crafts in place at once
// (name-first). No entrance is shown then: it is neither measured (that would wrap the crafts in masks for the boot's last
// frames) nor left to the kit; the hero ends its hidden loader itself when it is ready.
const backTop = document.documentElement.classList.contains('jm-back-top');
const loader = createLoaderView(hero, { sample: () => stars?.sample }), boot = {};
let loading = !query.has('t');
let loaderStart = null;
if (!loading) loader.clear();
// JURY: under reduced motion there is no loader (the map's join.css), and the name and the intro wait only for Outfit and their
// measured place (the name's ink shift, the say block's rise); then the hero takes name-first, which lifts the mask over the say
// block and keeps their entrance off (staging's launch spec D, the jury's fix 6). Until 2026-12-08 this ran under motion too, so
// the words showed over the loader (the jury's fix 3); Dan chose the name after the loader instead ("im def going with 2",
// 22:39Z), so under motion they wait behind the loader and type in after its burst, as they did before.
if (reduced.matches) Promise.all(['800 64px Outfit', '400 16px Outfit'].map(f => document.fonts.load(f))).then(() => document.fonts.ready).then(() => {
  if (!ready) layout.measure({ callouts: false });
  hero.classList.add('name-first');
});
function loaderState(now) {
  if (loader.state) return loader.state(now);
  // Boot may block the main thread before its first paint. Start the visible clock on rAF, so that work cannot
  // consume the loader's minimum duration unseen. Milestones already complete then belong to time zero.
  const time = loaderStart === null ? 0 : Math.max(0, now - loaderStart);
  const progress = Object.fromEntries(Object.entries(boot).map(([key, at]) => [key, loaderStart === null ? 0 : Math.max(0, at - loaderStart)]));
  return loaderAt(time, progress, { reduced: reduced.matches });
}
function bootDone(key) {
  const now = performance.now() / 1000;
  boot[key] = now;
  loader.boot?.(key);
  if (loading) loader.apply(loaderState(now));
}
const frameNow = () => frameAt(t, first && t < 0.5 ? { first: true } : {});
// Round 8: the name reacts once the entrance has ended (N1); the star field (B1, B2) is drawn first in every frame and takes
// the pointer once the loader burst lands (entrance zero). Neither stops with Pause, and neither moves the loop.
const nameReact = createNameReact(hero, { reduced });
// Round 14 (K1, replacing round 12's selection box): the craft list's letters roll from the old row to the new on its own
// clock; the entrance sets it, so the current row appears lit as its row cuts in.
const craftWipe = createCraftWipe(hero, { reduced });
const nameOn = () => nameReact.setLive(ready && !loading && !intro && !held && !reduced.matches);
const stars = query.get('stars') === '0' ? null : createStars(hero, { reduced, draw, running, /* JOIN: away and lift */ available: () => ready && !loading && visible && !document.hidden && !away, lift: () => lift, open: () => !loading && (!intro || intro.time >= ENTRANCE.starPointer - 1e-12) });

function draw() {
  if (away) return; // JOIN: nothing draws while away
  const { h, b } = layout.metrics;
  if (!b.width || !b.height || !h.width || !h.height) return;
  const W = h.width, H = h.height, dpr = Math.min(2, devicePixelRatio || 1, Math.sqrt(5.2e6 / (W * H)));
  const base = layout.view(need, cam, dpr);
  layout.cover(base, need);
  const floor = { ...POOL, radius: num('pool', 4.8) }, state = (intro || (loading && !reduced.matches)) && entranceAt(intro?.time ?? 0, { ledeLines: entrance.lines });
  // Coverage stays at the home fit. Only the world turns; stars remain in screen space.
  const view = state ? settleView(base, state.camera, num('yaw', 0), num('pitch', 0)) : base;
  const pieces = state ? liftPieces(frameNow(), state.screen) : frameNow();
  lastView = view;
  if (state) floor.reveal = floorReach(state.floor, floor.radius);
  const centre = [b.left - h.left + b.width / 2, b.top - h.top + b.height / 2];
  const field = stars?.frame(state ? starReach(state.stars, centre, W, H) : null, centre);
  // JOIN: the scene and its labels are drawn from a copy of the view, lifted; the cached view stays as it was.
  const shown = lift ? { ...view, cy: view.cy - lift } : view;
  renderer.draw(pieces, shown, { outline: 0, floor, reveal: state ? screenPlane(state.screen) : null, stars: loading ? null : field,
    sparks: loading || intro || reduced.matches ? null : sparkFrame(first ? bursts.filter(b => b.at <= t) : bursts, t, LOOP, view) });
  callouts.draw(calloutsAt(t), pieces, shown, t, reduced.matches);
  if (state) entrance.apply(state);
  hero.classList.remove('is-entering');
  const { scene } = sceneAt(t);
  crafts.forEach((c, i) => i === scene.craft ? c.setAttribute('aria-current', 'true') : c.removeAttribute('aria-current'));
  craftWipe.follow(scene.craft, { cut: !!intro });
  // LIVE (2026-12-09): written only on a change; rewritten every frame, it lost held mouse clicks (CHANGES.md).
  const word = stopped || reduced.matches ? 'Play' : 'Pause';
  if (pause.textContent !== word) pause.textContent = word;
  const at = [BLOCK.x0, BLOCK.x1].flatMap(x => [BLOCK.z0, BLOCK.z1].flatMap(z => [0, BLOCK.up].map(y => [h.left + view.cx + view.S * dot(view.cam.r, [x, y, z]), h.top + view.cy - view.S * dot(view.cam.u, [x, y, z])])));
  const lay = [Math.min(...at.map(p => p[0])), Math.min(...at.map(p => p[1])), Math.max(...at.map(p => p[0])), Math.max(...at.map(p => p[1]))].map(Math.round);
  window.__need = { ...need, S: view.S, box: [Math.round(b.width), Math.round(b.height)], lay };
  stars?.after();
  if (loading && boot.frame === undefined) bootDone('frame');
}

function running() { return !away /* JOIN */ && visible && !document.hidden && (loading || (ready && !stopped && !held && !reduced.matches)); }
function tick(now) {
  request = 0;
  if (!running()) { previous = null; return; }
  if (loading) {
    if (loaderStart === null) loaderStart = now / 1000;
    const state = loaderState(now / 1000);
    loader.apply(state);
    if (!reduced.matches && state.entranceTime !== null) {
      if (!intro) { first = true; startEntrance(state.entranceTime, false); }
      else intro.time = state.entranceTime;
      t = Math.max(0, intro.time - ENTRANCE.screen[1]);
    }
    if (state.done) {
      loading = false;
      // Draw the field's homes before removing its canvas copy, in this same main-thread frame.
      nameOn(); draw(); loader.clear(); previous = now;
    } else if (intro) draw();
    if (running()) request = requestAnimationFrame(tick);
    return;
  }
  if (previous !== null) {
    const step = Math.min(0.1, (now - previous) / 1000);
    if (intro) {
      const next = intro.time + step;
      // Repeated frame steps can land a few ulps below the endpoint; do not add a frame to the entrance.
      intro.time = next >= ENTRANCE.end - 1e-12 ? ENTRANCE.end : next;
      t = Math.max(0, intro.time - ENTRANCE.screen[1]);
    }
    else { const next = wrap(t + step); if (next < t) first = false; t = next; kickExportBursts(bursts, t, step, LOOP, lastView, stars?.field); }
  }
  previous = now;
  if (intro && intro.time >= ENTRANCE.end) endEntrance();
  draw(); request = requestAnimationFrame(tick);
}
function startEntrance(time, remeasure = true) {
  intro = { time };
  if (remeasure || !entrance.lines) { entrance.clear(); entrance.measure(layout.metrics?.nameLines); }
  nameOn();
}
// Ends the entrance at once, everything shown; the caller then does what it was asked to.
function endEntrance() {
  if (!intro && !held && !(loading && ready)) return;
  if (loading && ready) { loading = false; loader.clear(); }
  intro = null; held = false; entrance.clear(); nameOn();
}
function hold(time) {
  if (time === null) { endEntrance(); if (ready) { draw(); schedule(); } return; }
  if (!Number.isFinite(time)) throw new TypeError('time must be finite or null');
  if (!ready || reduced.matches) return;
  if (loading) { loading = false; loader.clear(); }
  const at = Math.min(ENTRANCE.end, Math.max(0, time));
  held = true; first = true; startEntrance(at);
  t = Math.max(0, at - ENTRANCE.screen[1]);
  schedule(); draw();
}
function schedule() {
  previous = null;
  if (request) cancelAnimationFrame(request);
  request = running() ? requestAnimationFrame(tick) : 0;
}
function seek(time) {
  if (!Number.isFinite(time)) throw new TypeError('time must be finite');
  endEntrance(); first = false;
  stopped = true; t = wrap(time); schedule();
  if (ready) draw();
}
// LOAD: install building lastState after deferred renderer preparation below.
window.__hero = { buildings: renderer.buildings, seek, measure, entrance: hold, get loading() { return loading; }, get entering() { return intro ? intro.time : null; }, get t() { return t; }, get callouts() { return callouts.layout; }, get view() { return lastView; }, get pieces() { const pieces = frameNow(); return intro || (loading && !reduced.matches) ? liftPieces(pieces, entranceAt(intro?.time ?? 0).screen) : pieces; }, get layout() { return layout.metrics; }, crafts: p => craftWipe.hold(p), get craftWipe() { return craftWipe.state; }, get name() { return { live: nameReact.live, open: nameReact.open, lift: nameReact.letters.map(l => l.y) }; }, get stars() { return stars && { holding: stars.holding, radius: stars.radius, fraction: stars.fraction, awake: stars.field?.awake ?? false, count: stars.field?.stars.length ?? 0, offsets: stars.field && Array.from(stars.field.offsets), flags: stars.field && Array.from(stars.field.flags), weights: stars.field && Array.from(stars.field.weights), alpha: stars.field && Array.from(stars.field.alpha), mixes: stars.field && Array.from(stars.field.mixes), mark: stars.mark }; }, LOOP, SHOW };

function choose(craft) {
  endEntrance(); first = false;
  const i = reduced.matches || stopped ? stills[craft] : SHOW.findIndex(s => s.craft === craft);
  t = starts[i] + (reduced.matches || stopped ? SHOW[i].still : 0);
  previous = null; draw();
}
crafts.forEach((button, i) => button.addEventListener('click', () => choose(i)));
// B2: a hold on the stage gathers stars; only a short, still press is a click that changes the craft.
stage.addEventListener('click', () => { if (stars?.swallowClick()) return; choose((sceneAt(t).scene.craft + 1) % 4); });
pause.addEventListener('click', () => {
  if (reduced.matches) return;
  endEntrance();
  stopped = !stopped; draw(); schedule();
});
reduced.addEventListener('change', () => {
  if (loading) {
    loader.motion?.(reduced.matches);
    if (reduced.matches) intro = null;
    first = !reduced.matches;
    t = reduced.matches ? starts[2] + SHOW[2].still : 0;
    entrance.clear();
    nameOn(); if (ready) draw(); schedule(); return;
  }
  endEntrance(); nameOn();
  if (reduced.matches) choose(sceneAt(t).scene.craft);
  draw(); schedule();
});
document.addEventListener('visibilitychange', schedule);
new IntersectionObserver(entries => {
  visible = entries[0].isIntersecting;
  schedule();
}, { threshold: 0 }).observe(hero);
// The entrance's transforms and clips come off during measurement, then resume from fresh geometry.
function measure() {
  if (!ready) return;
  hero.style.setProperty('--leave', '0px'); // JOIN: geometry is read unlifted
  if (intro || loading) entrance.clear();
  layout.measure();
  if (intro || loading) entrance.measure(layout.metrics.nameLines);
  stars?.measure(layout.metrics.h); loader.measure?.(layout.metrics.h); // JOIN: unlifted too, so the stars' homes keep off the labels' resting places
  hero.style.setProperty('--leave', lift + 'px'); // JOIN: and the lift goes back on, before the name's reaction reads its own place (its circle is set in viewport px)
  nameReact.measure(); craftWipe.measure();
  if (visible && !document.hidden) draw();
}
new ResizeObserver(measure).observe(hero);
document.fonts.addEventListener('loadingdone', measure);
const name = hero.querySelector('[data-name]');
name.addEventListener('animationend', measure);
// Catch an entrance already in progress when fonts finish, as well as a fresh animationstart.
let weighing = false;
function watchName() {
  if (weighing || !name.getAnimations?.().some(a => a.playState === 'running')) return;
  weighing = true;
  const weigh = () => {
    measure();
    if (name.getAnimations().some(a => a.playState === 'running')) requestAnimationFrame(weigh);
    else weighing = false;
  };
  requestAnimationFrame(weigh);
}
name.addEventListener('animationstart', watchName);

schedule();
// LOAD: preserve the boot gates and clocks; only the work between them yields to browser tasks.
await renderer.prepare?.();
if (renderer.buildings) renderer.buildings.lastState = id => renderer.buildings.readPlan(buildingLastState(id));
const bootYield = renderer.prepare ? () => new Promise(resolve => setTimeout(resolve, 0)) : null;
// JURY: reduced motion never draws sparks, so it gathers their bursts only once the hero shows (a later switch to motion still
// finds them), which shortens its boot (staging's launch spec D, the jury's fix 6).
const gatherBursts = async () => bursts.push(...await exitBursts({ yieldFrame: bootYield }), ...await popBursts({ yieldFrame: bootYield }));
const burstsLater = reduced.matches;
if (!burstsLater) await gatherBursts();
await fontsReady();
await document.fonts.ready;
// The review/reduced page says Play. Measure that actual label before creating any homes.
pause.textContent = stopped || reduced.matches ? 'Play' : 'Pause';
bootDone('fonts');
// LOAD (2026-12-08, Dan: "why does it take soooooo long for it to burst on phone??"): while the loader's stars paint in their
// own worker, the main thread has nothing of its own to animate, so the sliced boot steps below (the mark's samples, the picture
// sheet, the callouts' words) take 16 ms bites between frames instead of 3 ms. On the slow phone test (4x CPU, slow 4G) the
// burst came about 1.7 s sooner (medians of 9 and 4 runs: 10.2 s and 11.9 s) and the blocking time did not rise, since a bite
// stays far below the 50 ms long-task line; a 40 ms bite gained nothing more and raised it. (A fast device is held by the
// loader's own clock instead: its stars take 2.4 s to form.) A return from another page boots with the loader's worker too
// (hidden), so it takes 16 ms bites as well; a loader painted on the main thread, and a review time (?t, no loader), keep 3 ms.
const yieldFrame = Object.assign(() => renderer.warm ? new Promise(resolve => requestAnimationFrame(() => setTimeout(resolve, 0))) : Promise.resolve(),
  { bite: loading && window.__loaderStars?.mode === 'worker' ? 16 : 3 });
await stars?.prepare?.(yieldFrame);
await renderer.setAtlas(await makeAtlas({ yieldFrame }), { yieldFrame });
bootDone('atlas');
layout.measure({ callouts: false }); await yieldFrame();
await callouts.measure({ yieldFrame }); await yieldFrame();
loader.measure?.(layout.metrics.h); await yieldFrame();
stars?.measure(layout.metrics.h); craftWipe.measure(); await yieldFrame();
if (loading && !reduced.matches) { first = true; if (!backTop) entrance.measure(layout.metrics.nameLines); } // JURY: backTop
if (loading && !reduced.matches && renderer.warm) {
  await yieldFrame();
  const h = layout.metrics.h, dpr = Math.min(2, devicePixelRatio || 1, Math.sqrt(5.2e6 / (h.width * h.height)));
  renderer.warm(frameNow(), layout.view(need, cam, dpr), stars?.frame(), { ...POOL, radius: num('pool', 4.8) });
  // Restore the entrance's first frame under the same opaque loader; do not advance either visible clock.
  await yieldFrame();
}
ready = true;
// A resize/scroll can arrive between boot slices while the normal observer is held back by !ready.
const bootBox = hero.getBoundingClientRect();
if (['left', 'top', 'width', 'height'].some(key => bootBox[key] !== layout.metrics.h[key])) measure();
if (backTop) { hero.classList.add('name-first'); endEntrance(); } // JURY: placed by the boot's measure if the early script could not
nameOn(); document.fonts.ready.then(() => nameReact.measure());
draw(); window.__ready = true; schedule(); watchName();
if (burstsLater) gatherBursts(); // JURY
// JOIN: the one handle the journey map's join uses. setLeave lifts everything but the stars; setAway stops the hero altogether.
function setLeave(px) {
  px = Math.max(0, +px || 0);
  if (px === lift) return;
  if (px > 0) { endEntrance(); stars?.letGo(); }
  lift = px; hero.style.setProperty('--leave', px + 'px');
  if (!running()) draw();
}
function setAway(on) {
  on = !!on;
  if (on === away) return;
  away = on;
  schedule();
  if (!away && !running()) draw();
}
window.__heroJoin = { setLeave, setAway, stars: { get count() { return stars?.field?.stars.length ?? 0; }, drawn: (i, out) => stars.drawn(i, out), look: i => stars.look(i) } };
