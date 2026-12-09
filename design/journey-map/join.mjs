// The joined page: Dan's real hero (hero-copy/) sits in the map's sticky stage. Through the hero act its content rises with
// the scroll and its stars stay as the sky; over the last vh of that act the map's star canvas takes the same stars over,
// then the hero goes away and the fall (the handoff act) carries every one of them onto the map.
import { ACTS, COPY, COMB } from './data.mjs';
import { smooth, VIEW } from './trip.mjs';
import { starsJoin } from './stars.mjs';
import { JOIN } from './main.mjs';
import { JOURNEY, stepsProgress, stepsHoldTop } from './steps.mjs';

const JN = {
  hero: document.querySelector('[data-hero]'), stage: document.getElementById('stage'), cv: document.getElementById('stars'),
  api: null, away: null, op: '', lastP: -1, dirty: true, lift: null,
  rm: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
};
if (JN.rm) VIEW.mapReady = false;
JN.base = document.getElementById('map-base'); JN.svg = document.getElementById('map-stack') || document.getElementById('map'); JN.hit = document.getElementById('nova-hit'); JN.ov = JN.stage.querySelector('.ov');
// vh of scroll: the leave ends at the end of the hero act; the canvas fades in over its last JOIN_OVERLAP vh
const LEAVE_END = ACTS.hero, JOIN_OVERLAP = COMB.handoverOverlap;

// the hero's box is the stage's box: first in the stage (so it comes first in the tab order), above the map, under the canvas
JN.stage.prepend(JN.hero);
document.documentElement.classList.add('jm-joined');
JOIN.heroStart = true;
// Part 17s-b: prevent intermediate SVG rasters while the hidden frame is sliced.
if (JN.ov.style.visibility === 'hidden') {
  const root = document.getElementById('jm'); root.setAttribute('data-building', '');
  const mask = new MutationObserver(() => {
    if (JN.ov.style.visibility === 'hidden') return;
    root.removeAttribute('data-building'); mask.disconnect();
  });
  mask.observe(JN.ov, { attributes: true, attributeFilter: ['style'] });
}
// 2026-12-08 (Dan: "some map elements pop in and out when clicking on journey"): the map stays unseen until the hero's art
// covers it. Back from another page the hero skips its loader and its art waits unseen, then fades in; the map's finds,
// lights and compass showed through that wait for about 2.5 s and faded out under the art. Starting the journey (or 15 s)
// lets the map show at once.
if (!new URLSearchParams(location.search).has('t')) {
  const root = document.getElementById('jm'), art = JN.hero.querySelector('.hero-art'), t0 = performance.now();
  const up = () => !art || JN.lift > 0 || !!JN.away || performance.now() - t0 > 15000 || !!JN.api && getComputedStyle(art).opacity === '1';
  const lift = () => { if (up()) root.removeAttribute('data-under'); else requestAnimationFrame(lift); };
  root.setAttribute('data-under', ''); requestAnimationFrame(lift);
}
JOIN.reduce = on => { JN.rm = on; JN.dirty = true; };
// Nothing leaves the hero while its loader runs: input at the top waits for the hero (its handle, then the end of its loader).
// If the hero never answers, input is let through after 15 s rather than held for good.
stepsHoldTop(() => { const held = JN.api ? window.__hero?.loading === true : performance.now() < 15000; if (!held) JOIN.finish?.(); return held; });

// Run before the hero's own entry script, without changing the copied hero files.
// Replace the hero's scroll cue before its entry runs.
JN.cue = JN.hero.querySelector('[data-cue]');
// 2026-12-08, the build 50 jury's first screen (Dan: "ok approved", 23:41Z): the page's own pill under the intro
// (pack-joined.mjs) is the way in, the map's cream pill; reduced motion, which scrolls, keeps the corner's words instead
// (join.css). A page without the pill keeps the corner button.
JN.pill = JN.hero.querySelector('[data-start] .jm-start');
function joinStart() {
  if (JN.pill) { if (!JN.pill.dataset.wired) { JN.pill.dataset.wired = '1'; JN.pill.addEventListener('click', () => JOURNEY.next()); } return; }
  if (JN.rm || !JN.cue) return;
  const button = document.createElement('button'); button.type = 'button'; button.className = 'jm-start'; button.innerHTML = COPY.steps.start + '<svg class="arr" viewBox="0 0 14 10" aria-hidden="true"><path d="M1 5h11M8 1l4 4l-4 4"/></svg>';
  button.addEventListener('click', () => JOURNEY.next()); JN.cue.replaceChildren(button);
}
joinStart();
// The map's trail along the hero's lower edge, dotted like the walked trail, ending at its red X short of Pause; drawn for
// the hero's width (each resize) and wiped in with the foot by the hero's entrance.
JN.trail = JN.hero.querySelector('[data-trail]');
JN.crafts = JN.hero.querySelector('[data-crafts]');
function joinTrail() {
  const W = Math.round(JN.hero.getBoundingClientRect().width);
  if (!JN.trail || !W) return;
  if (W !== JN.trailW) {
    JN.trailW = W;
    const phone = W < 720, H = phone ? 64 : 84, y = H - (phone ? 26 : 34), end = W - (phone ? 110 : 280), a = phone ? 70 : 140, b = phone ? 31 : 53;
    JN.trailPts = [];
    for (let x = -10; x <= end; x += 8) JN.trailPts.push([x, +(y - 10 * Math.sin(x / a) - 6 * Math.sin(x / b)).toFixed(1)]);
    const [ex, ey] = JN.trailPts.at(-1);
    JN.trail.setAttribute('viewBox', `0 0 ${W} ${H}`);
    JN.trail.innerHTML = `<path class="jm-trail-dots" d="M${JN.trailPts.map(p => p.join(' ')).join('L')}"/><path class="jm-trail-x" d="M${ex + 10} ${+(ey - 8).toFixed(1)}l16 16m0 -16l-16 16"/>`;
  }
  // 2026-12-08: never across the crafts or the pill. Where the hero is too short for the trail to pass at least 8 px below the
  // crafts (their closing rule on a wide screen, their last row's words on a phone, where the rows have no rules) and the pill,
  // it stands down: a landscape phone or the smallest phone, where the pill sits in the foot row. Measured in the trail's own
  // units (one per pixel), which share the say block's lift.
  const li = JN.crafts?.lastElementChild, button = li?.querySelector('button');
  JN.trail.classList.remove('is-off');
  const r = JN.crafts?.getBoundingClientRect(), t = JN.trail.getBoundingClientRect(), pill = JN.pill?.getBoundingClientRect();
  if (!button || !t.height) return; // reduced motion draws no trail; a switch to motion measures again
  const [ex, ey] = JN.trailPts.at(-1);
  const clear = (box, ink) => {
    const left = box.left - t.left - 8, right = box.right - t.left + 8;
    let top = ex + 26 >= left && ex + 10 <= right ? ey - 8 : Infinity;
    for (const [x, y] of JN.trailPts) if (x >= left && x <= right) top = Math.min(top, y);
    return t.top + top - 8 >= ink;
  };
  const words = r.bottom - (parseFloat(getComputedStyle(li).borderBottomWidth) ? 0 : parseFloat(getComputedStyle(button).paddingBottom));
  JN.trail.classList.toggle('is-off', !clear(r, words) || !!pill?.height && !clear(pill, pill.bottom));
}
joinTrail();
if (JN.trail) { const watch = new ResizeObserver(joinTrail); watch.observe(JN.hero); watch.observe(JN.hero.querySelector('.hero-say')); }

const unit = () => window.innerHeight / 100;
// The hero is present until the end of the leave, away from then on. Present, it takes every pointer and key and the map
// is inert; away, it is hidden, takes nothing, and draws nothing.
function place(P = stepsProgress()) {
  const away = P >= LEAVE_END, api = JN.api;
  if (api) {
    if (!away) api.setAway(false);
    const lift = Math.min(P, LEAVE_END) * unit();
    if (lift !== JN.lift) {
      JN.lift = lift; api.setLeave(lift);
      if (JOURNEY.mode === 'steps') window.dispatchEvent(new Event('scroll'));
    }
    if (away) api.setAway(true);
  }
  if (away !== JN.away) {
    JN.away = away;
    JN.hero.classList.toggle('jm-away', away);
    JN.svg.inert = !away; JN.ov.inert = !away; if (JN.base) JN.base.inert = !away;
    if (JN.hit) JN.hit.inert = !away;
    JN.dirty = true;
  }
}
const setOp = v => { const s = String(v); if (s !== JN.op) { JN.op = s; JN.cv.style.opacity = s; } };

JOIN.leave = place;
JOIN.frame = (st, moved, P) => {
  const a = smooth(LEAVE_END - JOIN_OVERLAP, LEAVE_END, P);
  if (!JN.rm) {
    if (P >= LEAVE_END) { setOp(st.dim); return undefined; }
    setOp(a);
    // the canvas is opaque while the hero is behind it, so its stars replace the hero's rather than adding to them
    return a > 0 && JN.api ? { ink: 1 } : false;
  }
  const mapAlpha = Math.max(0, Math.min(1, (P-LEAVE_END)/ACTS.handoff));
  VIEW.mapReady = mapAlpha === 1;
  if (JN.mapAlpha !== mapAlpha) { JN.mapAlpha = mapAlpha; document.documentElement.style.setProperty('--joined-map-alpha', mapAlpha); document.documentElement.classList.toggle('jm-rm-map', VIEW.mapReady); }
  const timeline = document.getElementById('tl'); if (timeline.inert !== !VIEW.mapReady) timeline.inert = !VIEW.mapReady;
  // reduced motion: the leave as above, then the fall is a cross-fade from the sky to the map's own still
  if (P === JN.lastP && !JN.dirty) return null;
  JN.lastP = P; JN.dirty = false;
  if (P < LEAVE_END) { setOp(a); return a > 0 && JN.api ? { ink: 1, sky: 1, map: 0 } : false; }
  setOp(1);
  const k = Math.min(1, (P - LEAVE_END) / ACTS.handoff);
  return JN.api && k < 1 ? { ink: 1 - k, sky: 1 - k, map: k } : { map: 1 };
};
JOIN.resize = (w, h) => {
  // reduced motion keeps the stage sticky through the leave and the cross-fade
  if (JN.rm) document.getElementById('trip').style.height = ((ACTS.hero + ACTS.handoff) * h / 100 + h) + 'px';
  JN.dirty = true; place();
};
window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', e => { JN.rm = e.matches; JN.dirty = true; if (!JN.rm && !JN.pill && !JN.cue?.querySelector('.jm-start')) joinStart(); joinTrail(); JOIN.resize(window.innerWidth, window.innerHeight); });
window.addEventListener('scroll', () => { if (JN.rm) place(); }, { passive: true });
place();

// the hero's script has a top-level await: wait for its handle
(function wait() {
  const api = window.__heroJoin;
  if (!api) { setTimeout(wait, 50); return; }
  JN.api = api; starsJoin(api.stars); JN.dirty = true; place();
})();
