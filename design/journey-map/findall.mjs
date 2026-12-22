// A single completion accent, started by the last count landing (the twelfth since 2026-12-07, NOTES-1207B N7).
// 2026-12-07, map note 9 (Dan: "fully zoom out to show the comet then go back"): a lap glides out to the whole chart, runs
// the comet there and glides back. The twelfth find runs one, a fifth chest after it one more (with the knots). Input hands
// the camera back at once. RM: no camera or comet; the knots invert at once.
import { FINDS, FIND_PLAY, C } from './data.mjs';
import { clamp01, VIEW, TRIP_EL } from './trip.mjs';
import { JOURNEY, stepsFocus, stepsRelease, stepsCanFocus, stepsFocusNow } from './steps.mjs';
import { exploreActive, exploreWide, exploreWiding, exploreHold, exploreCalm } from './explore.mjs';
import { FD, attr, ease, findSvg } from './findkit.mjs';
import { cardsClose, cardsReopen, cardsFolding } from './cards.mjs';
import { cometPlan, cometDraw, cometEnd } from './comet.mjs';

export function findAll(svg) {
  const A = FIND_PLAY.all, frame = svg.querySelector('rect[x="18"][y="18"]'), knots = [...svg.querySelectorAll('.chart-knot')], markers = FINDS.filter(f => f.n).map(f => ({ el: svg.querySelector('#mk-' + f.id), at: f.mark }));
  const comet = findSvg('rect', { class: 'l', x: A.frame[0], y: A.frame[1], width: A.frame[2], height: A.frame[3], pathLength: A.length, 'stroke-dasharray': A.dash.join(' '), 'stroke-dashoffset': A.length, 'pointer-events': 'none', opacity: 0 }); comet.style.strokeWidth = A.width; svg.querySelector('#finds').appendChild(comet);
  // phase: null, 'fold' (an open stop card folds first), 'out' (camera going out) or 'lap'; cam: 'steps' or 'explore'.
  const o = { done: false, ts: null, knotAt: null, inv: 0, phase: null, cam: null, back: null, taken: false, card: -1, reopen: -1, anims: [] };
  // 2026-12-07, NOTES-1207B N8: the knots invert (.knot-inv) for the visit as the comet reaches each, once all chests are open.
  o.invert = () => {
    if (o.knotAt || !FD.list.hoards?.items.every(h => h.open)) return; const Q = FIND_PLAY.all, P = 2 * (Q.frame[2] + Q.frame[3]);
    o.knotAt = Q.corners.map(c => FD.rm || o.ts === null ? 0 : o.ts + Q.time * c / P);
  };
  o.ready = () => FD.rm || !!FD.st && !FD.st.gliding && !FD.st.exploreMoving && (exploreActive() ? exploreCalm() : stepsCanFocus());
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
  o.go = () => { if (o.phase !== 'out') return; o.phase = 'lap'; o.ts = FD.now; o.invert(); run(); };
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
  const runToday = () => {
    const Q = FIND_PLAY.all;
    o.anims.forEach(a => a.cancel());
    if (!o.head) {
      // D5: a soft paper sprite underlays the dash, keeping the particle pool last; native motion needs no frame writer.
      // F4: brighten the core; short windows retain clearance.
      const gradient=findSvg('radialGradient',{id:'comet-glow'});gradient.innerHTML='<stop stop-color="'+C.paper+'"/><stop offset=".35" stop-color="'+C.paper+'"/><stop offset="1" stop-color="'+C.paper+'" stop-opacity="0"/>';svg.querySelector('defs').append(gradient);
      const head=findSvg('circle',{class:'comet-head',r:(VIEW.h>720?10:4.5)/VIEW.s0,fill:'url(#comet-glow)',opacity:0,'pointer-events':'none'});comet.parentElement.prepend(head);o.head=head;const[x,y,w,h]=Q.frame;head.style.offsetPath='path("M'+x+' '+y+'h'+w+'v'+h+'h-'+w+'Z")';head.style.offsetRotate='0deg';head.style.willChange='offset-distance,opacity';
      frame.animate([{ strokeOpacity: frame.getAttribute('stroke-opacity') }, { strokeOpacity: Q.frameAlpha }], { delay: Q.time * 1000, duration: Q.fade * 1000, fill: 'forwards' });
    }
    o.anims = [
      o.head.animate([{offsetDistance:Q.dash[0]+'%'},{offsetDistance:(100+Q.dash[0])+'%'}],{duration:Q.time*1000,easing:'linear',fill:'forwards'}),
      o.head.animate([{opacity:1,offset:0},{opacity:1,offset:Q.time/(Q.time+Q.fade)},{opacity:0,offset:1}],{duration:(Q.time+Q.fade)*1000,easing:'linear',fill:'forwards'}),
      comet.animate([{ strokeDashoffset: Q.length }, { strokeDashoffset: 0 }], { duration: Q.time * 1000, fill: 'forwards' })];
  };
  // SKETCH: the plan knows when each corner is reached. window.__comet picks the drawing, window.__cometPlay runs it again.
  const run = () => {
    o.plan = null; if (window.__comet === 'today') { runToday(); return; }
    const Q = FIND_PLAY.all, cam = FD.st.cam, at = p => [p[0] * cam.s + cam.tx, p[1] * cam.s + cam.ty], count = document.querySelector('.tl-count'), star = count?.querySelector('svg')?.getBoundingClientRect();
    const seen = star && star.width > 0 && +getComputedStyle(count).opacity > .5;
    o.plan = cometPlan(window.__comet || 'a', cam, Q.knots.map(at), seen ? [star.left + star.width / 2, star.top + star.height / 2] : null);
    o.land = o.plan.land.map(v => o.ts + v); o.markAt = markers.map(m => o.ts + o.plan.passes(at(m.at)));
    if (o.knotAt) o.knotAt = o.land.slice(); o.playing = o.fresh = true; if (seen && (window.__comet || 'a') === 'a') FD.bump = FD.now;
    o.anims = [frame.animate([{ strokeOpacity: frame.getAttribute('stroke-opacity') }, { strokeOpacity: Q.frameAlpha }], { delay: o.plan.out * 1000, duration: 500, fill: 'forwards' })];
  };
  const rest = frame.getAttribute('stroke-opacity');
  window.__cometPlay = kind => {
    if (o.phase === 'fold' || o.phase === 'out') return false; if (o.phase === 'lap') { cometEnd(); o.home(); }
    window.__comet = kind; o.anims.forEach(a => a.cancel()); o.anims = []; comet.setAttribute('opacity', 0); attr(frame, 'stroke-opacity', rest);
    knots.forEach((k, i) => { k.inv = false; k.classList.remove('knot-inv'); attr(k, 'transform', `translate(${A.knots[i][0]} ${A.knots[i][1]})`); }); o.inv = 0; o.knotAt = null; o.ts = null; o.playing = false; o.done = true;
    o.lap(); return true;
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
    if (o.knotAt && o.inv < knots.length) knots.forEach((k, i) => { if (!k.inv && t >= o.knotAt[i]) { k.inv = true; o.inv++; k.classList.add('knot-inv'); } });
    if (o.ts === null || FD.rm) return;
    if (o.plan) {
      // A press can come after a quiet spell: the flight starts on the first frame drawn, not on the last one before it.
      if (o.fresh) { const late = t - o.ts; o.fresh = false; o.ts = t; for (const list of [o.land, o.markAt, o.knotAt || []]) list.forEach((v, i) => { list[i] = v + late; }); }
      const Q = FIND_PLAY.all, age = t - o.ts; cometDraw(age, FD.st.cam);
      knots.forEach((knot, i) => { const q = clamp01((t - o.land[i]) / Q.knotTime), at = Q.knots[i]; attr(knot, 'transform', `translate(${at[0]} ${at[1]}) rotate(${FIND_PLAY.kit.turn * ease(q)})`); });
      markers.forEach((m, i) => { const p = m.at, pulse = Math.sin(Math.PI * clamp01((t - o.markAt[i]) / Q.markerTime)); attr(m.el, 'transform', `translate(${p[0]} ${p[1]}) scale(${1 + (Q.markerScale - 1) * pulse}) translate(${-p[0]} ${-p[1]})`); });
      if (age >= o.plan.end) { o.ts = null; o.playing = false; cometEnd(); o.home(); } return;
    }
    const Q = FIND_PLAY.all, age = t - o.ts, perimeter = 2 * (Q.frame[2] + Q.frame[3]);
    attr(comet, 'opacity', age < 0 ? 0 : age <= Q.time ? 1 : 1 - clamp01((age - Q.time) / Q.fade));
    knots.forEach((knot, i) => { const q = clamp01((age - Q.time * Q.corners[i] / perimeter) / Q.knotTime), at = Q.knots[i]; attr(knot, 'transform', `translate(${at[0]} ${at[1]}) rotate(${FIND_PLAY.kit.turn * ease(q)})`); });
    const pulse = Math.sin(Math.PI * clamp01(age / Q.markerTime)); markers.forEach(m => { const p = m.at; attr(m.el, 'transform', `translate(${p[0]} ${p[1]}) scale(${1 + (Q.markerScale - 1) * pulse}) translate(${-p[0]} ${-p[1]})`); });
    if (age >= Q.time + Math.max(Q.fade, Q.knotTime)) { o.ts = null; o.home(); }
  };
  return o;
}
