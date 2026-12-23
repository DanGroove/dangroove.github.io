// A single completion accent, started by the last count landing (the twelfth since 2026-12-07, NOTES-1207B N7).
// 2026-12-07, map note 9 (Dan: "fully zoom out to show the comet then go back"): a lap glides out to the whole chart, runs
// the comet there and glides back. The twelfth find runs one, a fifth chest after it one more (with the knots). Input hands
// the camera back at once. RM: no camera or comet; the knots invert at once.
// 2026-12-22 (Dan: the comet "just doesnt look good"): the comet is comet.mjs's, drawn on a canvas of its own. Its plan says when
// its last light comes and when that passes each knot, marker and find; what the map does of it is done here.
// 2026-12-23 (Dan: "remove the part that goes around the edge of the map"): no light runs round the frame any more. It takes its
// lasting brightness in the dark, before the last light shows it, and the knots turn as that light passes them.
import { FINDS, FIND_PLAY } from './data.mjs';
import { clamp01, lerp, smooth, VIEW, TRIP_EL } from './trip.mjs';
import { JOURNEY, stepsFocus, stepsRelease, stepsCanFocus, stepsFocusNow } from './steps.mjs';
import { exploreActive, exploreWide, exploreWiding, exploreHold, exploreCalm } from './explore.mjs';
import { FD, attr, ease, findPlace } from './findkit.mjs';
import { cardsClose, cardsReopen, cardsFolding } from './cards.mjs';
import { cometStart, cometDraw, cometEnd } from './comet.mjs';

export function findAll(svg) {
  const A = FIND_PLAY.all, frame = svg.querySelector('rect[x="18"][y="18"]'), knots = [...svg.querySelectorAll('.chart-knot')], markers = FINDS.filter(f => f.n).map(f => ({ el: svg.querySelector('#mk-' + f.id), at: f.mark }));
  // phase: null, 'fold' (an open stop card folds first), 'out' (camera going out) or 'lap'; cam: 'steps' or 'explore'.
  const o = { done: false, ts: null, knotAt: null, inv: 0, phase: null, cam: null, back: null, taken: false, card: -1, reopen: -1, plan: null };
  // 2026-12-07, NOTES-1207B N8: the knots invert (.knot-inv) for the visit as the comet's last light reaches each, once all chests are open.
  o.invert = () => {
    if (o.knotAt || !FD.list.hoards?.items.every(h => h.open)) return;
    o.knotAt = knots.map((_, i) => FD.rm || o.ts === null ? 0 : o.ts + o.plan.land[i]);
  };
  // A lap left over from the last visit waits for the page to have faded in (main.mjs mainOpened).
  o.ready = () => FD.rm || !!FD.st && !FD.st.gliding && !FD.st.exploreMoving && !/jm-open/.test(document.documentElement.className) && (exploreActive() ? exploreCalm() : stepsCanFocus());
  o.busy = () => o.phase !== null;
  o.start = () => {
    if (o.done) return; o.done = true;
    if (FD.rm) attr(frame, 'stroke-opacity', FIND_PLAY.all.frameAlpha);
    o.lap();
  };
  o.lap = () => {
    o.cam = null; o.back = null; o.taken = false;
    if (FD.rm) { o.invert(); return; }
    if (!exploreActive() && cardsClose()) { o.card = cardsFolding(); o.phase = 'fold'; return; }
    o.out();
  };
  o.out = () => {
    const Q = FIND_PLAY.all; o.phase = 'out';
    if (exploreActive()) { o.back = exploreWide(null, Q.zoom[0]); if (o.back?.t) o.cam = 'explore'; }
    else {
      // The overview camera, as a focus view.
      const c = FD.st.cam, F = FIND_PLAY.focus, view = [(F.at[0] * VIEW.w - VIEW.ox) / VIEW.s0, (F.at[1] * VIEW.h - VIEW.oy) / VIEW.s0, 1e4, 0];
      const there = Math.abs(c.s / VIEW.s0 - 1) < 1e-3 && Math.abs(c.tx - VIEW.ox) < 1 && Math.abs(c.ty - VIEW.oy) < 1;
      if (!there) { TRIP_EL.focusAim = { id: 'all-found', view, serial: (TRIP_EL.focusAim?.serial || 0) + 1 }; if (stepsFocus('all-found', view, Q.zoom)) o.cam = 'steps'; }
    }
    if (!o.cam) o.go();
  };
  // Like a star's flight (findkit.mjs), a lap measures the count between frames, never in one.
  o.go = () => { if (o.phase !== 'out') return; o.phase = 'lap'; queueMicrotask(run); };
  o.frame = () => {
    // Folded (or opened again by the reader: it then fades with the camera), the camera goes out; a new stop's card folds too.
    if (o.phase === 'fold') {
      if (JOURNEY.moving || JOURNEY.focus || !o.ready()) return;
      const open = exploreActive() ? -1 : FD.st.cardK.findIndex(k => k > 0);
      if (open >= 0 && open !== o.card && cardsClose(open)) { o.card = open; return; }
      if (open < 0 || cardsFolding() !== o.card) { o.reopen = open < 0 ? o.card : -1; o.out(); }
      return;
    }
    if (o.reopen >= 0 && !stepsFocusNow()) { cardsReopen(o.reopen); o.reopen = -1; }
    if (o.phase !== 'out') return;
    const ours = o.cam !== 'steps' || JOURNEY.focus === 'all-found', still = !FD.st.gliding && !FD.st.exploreMoving;
    if (o.taken || !ours || still && (o.cam === 'explore' ? !exploreWiding() : stepsFocusNow()?.k === 1)) o.go();
  };
  o.home = () => {
    const cam = o.cam; o.phase = null; o.cam = null;
    if (cam === 'steps' && JOURNEY.focus === 'all-found') queueMicrotask(stepsRelease);
    else if (cam === 'explore' && !o.taken) exploreWide(o.back.from, FIND_PLAY.all.zoom[1]);
  };
  const run = () => {
    o.ts = FD.now;
    // The comet's stars leave the found count, if it is shown (timeline.mjs writes its opacity; a fade in may still be running).
    const star = FD.count.querySelector('svg')?.getBoundingClientRect(), shown = star?.width > 0 && +FD.count.style.opacity > .5;
    const plan = o.plan = cometStart(FD.st.cam, shown ? [star.left + star.width / 2, star.top + star.height / 2] : null, FINDS.map(f => [f.id, findPlace(f.id)]));
    markers.forEach(m => { m.pass = plan.reach(m.at); }); o.dim = +frame.getAttribute('stroke-opacity'); o.playing = true;
    if (shown) FD.bump = FD.now;
    o.invert();
  };
  // Explore stops a comet glide where it is; on the trail the input acts first, then the comet's camera, if still held, goes.
  const hand = e => {
    if (FD.rm || e.type === 'keydown' && /^(Shift|Control|Alt|Meta|CapsLock)$/.test(e.key)) return;
    if (e.type !== 'click' && exploreActive()) { exploreHold(); if (o.phase) o.taken = true; }
    if (e.type !== 'pointerdown' && JOURNEY.focus === 'all-found') setTimeout(() => { if (JOURNEY.focus === 'all-found') stepsRelease(); });
  };
  for (const type of ['pointerdown', 'click', 'wheel', 'keydown', 'resize']) window.addEventListener(type, hand, { capture: true, passive: true });
  // 2026-12-08 (Dan: "the map should remember progress"): keep.mjs saves the laps run: the first leaves the brighter frame,
  // the chests' lap the inverted knots, and neither runs again.
  o.keep = () => o.done ? { k: o.knotAt ? 1 : 0 } : null;
  o.restore = d => { o.done = true; attr(frame, 'stroke-opacity', A.frameAlpha); if (d.k) { o.knotAt = knots.map(() => 0); knots.forEach(k => { k.inv = true; k.classList.add('knot-inv'); }); o.inv = knots.length; } };
  o.tick = t => {
    if (o.knotAt && o.inv < knots.length) knots.forEach((k, i) => { if (!k.inv && (FD.rm || t >= o.knotAt[i])) { k.inv = true; o.inv++; k.classList.add('knot-inv'); } });
    if (o.ts === null) return;
    // Reduced motion turned on during a lap ends it where it was going.
    const Q = FIND_PLAY.all, plan = o.plan, age = FD.rm ? Infinity : t - o.ts;
    // In steps too small to see, so the map's own svg is drawn again about ten times for it, not on every frame.
    attr(frame, 'stroke-opacity', Math.round(lerp(o.dim, Q.frameAlpha, smooth(plan.swell - Q.fade, plan.swell, age)) * 50) / 50);
    knots.forEach((knot, i) => { const q = clamp01((age - plan.land[i]) / Q.knotTime), at = Q.knots[i]; attr(knot, 'transform', `translate(${at[0]} ${at[1]}) rotate(${FIND_PLAY.kit.turn * ease(q)})`); });
    markers.forEach(m => { const p = m.at, pulse = Math.sin(Math.PI * clamp01((age - m.pass) / Q.markerTime)); attr(m.el, 'transform', `translate(${p[0]} ${p[1]}) scale(${1 + (Q.markerScale - 1) * pulse}) translate(${-p[0]} ${-p[1]})`); });
    // The finds answer the last light as it passes them, the way they answer the horn; not for a reader who has moved on.
    for (const a of plan.answers) if (!a.heard && age >= a.t && age < plan.end) { a.heard = true; if (plan.left === null) queueMicrotask(() => FD.list[a.id]?.hear?.()); }
    if (age < plan.end) cometDraw(age, FD.st.cam);
    else { o.ts = o.plan = null; o.playing = false; cometEnd(); o.home(); }
  };
  return o;
}
