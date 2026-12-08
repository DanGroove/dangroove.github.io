// The timeline bar: a quiet instrument pinned to the bottom; in the footer it becomes the rule under the name.
import { STOPS, PALETTES, COPY, FIND_PLAY, C, FINDS } from './data.mjs';
import { yearOf, DATE_NOW, progressForStop, progressForDate, holdStart, VIEW, smooth, lerp, easeIO } from './trip.mjs';

export const TL = { el: null, track: null, head: null, rows: null, fades: [], blocks: [], tip: null, count: null, trackW: 1, viewW: 1, sx: 1, dx: 0, dy: 0, ox: 0, oy: 0, val: '', drag: null, off: 0, rm: false };
const tlWrites = new WeakMap();
function tlStyle(el, key, value) {
  const text = String(value), cache = tlWrites.get(el) || {}, old = cache[key];
  if (old?.text === text && el.style[key] === old.value) return;
  el.style[key] = value; cache[key] = { text, value: el.style[key] }; tlWrites.set(el, cache);
}
// CRIT37-R1 A2: keep progress readable.
const TL_DIM = .06; let TL_SHRINK = .45;
const Y0 = 2016;
const xOf = d => (d - Y0) / (DATE_NOW - Y0);
const fmt = (s, o) => s.replace(/\{(\w+)\}/g, (m, k) => o[k]);

export function tlBuild(el, hooks, rm) {
  TL.el = el; TL.hooks = hooks; TL.rm = rm;
  const jump = i => { window.dispatchEvent(new Event('jm-destination')); TL.hooks.jump(i); };
  let ticks = ''; for (let y = Y0; y <= Math.floor(DATE_NOW); y++) ticks += `<i class="tl-tick" style="left:${(xOf(y) * 100).toFixed(3)}%"><b>'${String(y % 100).padStart(2, '0')}</b></i>`;
  let blocks = { school: '', work: '' };
  STOPS.forEach((s, i) => s.spans.forEach(sp => { const a = xOf(yearOf(sp[0])), b = xOf(yearOf(sp[1], 1)); blocks[s.track] += `<span class="tl-blk" data-i="${i}" style="left:${(a * 100).toFixed(3)}%;width:${((b - a) * 100).toFixed(3)}%;--mk:${s.palette === 'interkom' ? PALETTES[s.palette].shield[1] : PALETTES[s.palette].shield[0]};--mk2:${s.palette === 'interkom' ? PALETTES[s.palette].shield[0] : PALETTES[s.palette].shield[1]}"><em></em></span>`; }));
  el.innerHTML = `<div class="tl-bg tl-f"></div><div class="tl-view"><div class="tl-track"><div class="tl-ticks tl-f">${ticks}</div><div class="tl-rows tl-f"><div class="tl-row">${blocks.school}</div><div class="tl-row">${blocks.work}</div></div><div class="tl-head"><svg viewBox="-8 -8 16 16" aria-hidden="true"><path d="M0 -7Q0 0 7 0Q0 0 0 7Q0 0 -7 0Q0 0 0 -7Z"/></svg></div></div></div><div class="tl-base"></div><span class="tl-count tl-f" aria-hidden="true"></span><div class="tl-tip" aria-hidden="true"></div>`;
  el.setAttribute('role', 'slider'); el.tabIndex = 0; el.setAttribute('aria-label', COPY.timeline);
  el.setAttribute('aria-valuemin', rm ? 0 : Y0); el.setAttribute('aria-valuemax', rm ? STOPS.length : Math.floor(DATE_NOW));
  TL.track = el.querySelector('.tl-track'); TL.head = el.querySelector('.tl-head'); TL.rows = el.querySelector('.tl-rows');
  TL.fades = [...el.querySelectorAll('.tl-f')]; TL.tip = el.querySelector('.tl-tip'); TL.count = el.querySelector('.tl-count');
  TL.countHome = el.closest?.('.ov');
  if (TL.countHome) { TL.countSpace = document.createElement('span'); TL.countSpace.className = 'tl-count-space'; TL.countSpace.setAttribute('aria-hidden','true'); el.insertBefore(TL.countSpace, TL.count); TL.countHome.appendChild(TL.count); TL.count.classList.add('tl-count-screen'); }
  if (hooks.reset) tlResetWire();
  TL.say = document.createElement?.('span'); if (TL.say && el.after) { TL.say.className = 'sr'; TL.say.setAttribute('aria-live', 'polite'); el.after(TL.say); }
  TL.blocks = [...el.querySelectorAll('.tl-blk')].map(b => ({ el: b, em: b.firstChild, i: +b.dataset.i }));
  TL.view = el.querySelector('.tl-view'); TL.base = el.querySelector('.tl-base');
  TL.blocks.forEach(b => {
    b.el.addEventListener('pointerenter', () => tipFor(b.i, b.el));
    b.el.addEventListener('pointerleave', () => TL.tip.classList.remove('on'));
  });
  el.addEventListener('focus', () => { const i = currentStop(TL.lastP || 0); if (i >= 0) tipFor(i, null); });
  el.addEventListener('blur', () => TL.tip.classList.remove('on'));
  el.addEventListener('keydown', e => {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End'].includes(e.key)) return; e.preventDefault();
    // 2026-12-06, NOTES-1206 N1: only navigation keys are locked; Tab and Escape retain their usual paths.
    if (e.repeat || TL.hooks.moving?.()) return;
    if (e.key === 'Home' || e.key === 'End') { TL.pending = e.key === 'Home' ? (TL.rm ? -1 : 0) : STOPS.length - 1; jump(TL.pending); return; }
    const P = TL.lastP || 0, cur = currentStop(P), on = TL.hooks.moving?.() && TL.pending != null;
    let i = on ? TL.pending + (['ArrowRight', 'ArrowDown', 'PageDown'].includes(e.key) ? 1 : -1) : ['ArrowRight', 'ArrowDown', 'PageDown'].includes(e.key) ? cur + 1 : (P > progressForStop(Math.max(cur, 0)) + 1 ? cur : cur - 1);
    i = Math.max(TL.rm ? -1 : 0, Math.min(STOPS.length - 1, i)); TL.pending = i; jump(i);
  });
  el.addEventListener('pointerdown', e => {
    // 2026-12-06, NOTES-1206 N1: no drag, focus or pending destination during travel.
    if (TL.hooks.moving?.()) { e.preventDefault(); return; }
    e.preventDefault();
    el.focus({ preventScroll: true });
    // B1: lock a fitted drag to absolute dates.
    TL.drag = { fitted: TL.trackW === TL.viewW, x: e.clientX, moved: false, P: TL.lastP || 0, blk: e.target.closest('.tl-blk') };
    el.setPointerCapture(e.pointerId);
  });
  el.addEventListener('pointermove', e => {
    const d = TL.drag; if (!d || TL.rm) return;
    if (!d.moved && Math.abs(e.clientX - d.x) < 4) return; d.moved = true;
    if (!d.started) { d.started = true; TL.dateStart = TL.lastDate; }
    const r = TL.viewRect; let date;
    if (VIEW.phone && !d.fitted) date = TL.dateStart - (e.clientX - d.x) / TL.trackW * (DATE_NOW - Y0);
    else date = Y0 + (e.clientX - r.left) / TL.trackW * (DATE_NOW - Y0);
    TL.hooks.scrub(progressForDate(Math.max(Y0, Math.min(DATE_NOW, date))));
  });
  // CRIT37-R1 A2/A11: make the quiet strip clickable.
  const end = e => {
    const d = TL.drag; TL.drag = null; if (!d) return;
    if (d.moved) { TL.hooks.scrubEnd?.(); return; }
    if (d.blk) { jump(+d.blk.dataset.i); return; }
    const x = e.clientX - TL.viewRect.left - TL.off;
    const nearest = TL.blocks.reduce((a,b) => Math.abs(x - (b.el.offsetLeft + b.el.offsetWidth/2)) < Math.abs(x - (a.el.offsetLeft + a.el.offsetWidth/2)) ? b : a);
    jump(nearest.i);
  };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', () => { TL.drag = null; });
}
function tipFor(i, blk) {
  const s = STOPS[i]; TL.tip.textContent = fmt(COPY.timelineValue, { name: s.name, dates: s.dates });
  const r = blk ? blk.getBoundingClientRect() : null, er = TL.el.getBoundingClientRect(), width=TL.tip.getBoundingClientRect().width;
  TL.tip.style.transform = `translateX(${Math.max(8, Math.min(er.width-width-8, (r ? r.left - er.left : TL.headX + TL.viewRect.left - er.left) - 10)).toFixed(0)}px)`;
  TL.tip.classList.add('on');
}
const currentStop = P => { if (TL.rm) return TL.current ?? 0; let c = -1; STOPS.forEach((s, i) => { if (P >= holdStart(i)) c = i; }); return c; };
// 2026-12-06, NOTES-1206 N3: independent icon counts share the existing pill and live region.
export function tlSetCount(n, t, chests = TL.chests || 0) {
  TL.found = n; TL.total = t; TL.chests = chests;
  // 2026-12-06, NOTES-1206 N3: the tenth find already needs the extra digit's phone clearance.
  TL.count.classList.toggle('tl-count-wide', n >= 10);
  tlCountPaint();
  if (TL.say) TL.say.textContent = fmt(n === t ? COPY.countAllSpoken : COPY.countSpoken, {n,t}) + ' ' + fmt(chests === 5 ? COPY.chestCountAll : COPY.chestCount, {n:chests,t:5});
}
// 2026-12-08 (Dan: "there should be a reset map button"): Reset map sits in the count once something is found (keep.mjs
// does the reset). A press asks first, Cancel focused; Escape, Cancel or a press anywhere else puts the count back.
const TL_RESET_ICON = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.6 9.6A4.6 4.6 0 1 0 4.9 4.6"/><path d="M4.7 1.9V4.8H7.6"/></svg>';
function tlCountPaint() {
  const n = TL.found || 0, t = TL.total || FINDS.length, chests = TL.chests || 0, reset = !!TL.hooks?.reset && (n > 0 || chests > 0);
  // An open question stays open (and keeps its focus) through a count that changes under it.
  const pop = TL.asking && reset ? TL.count.querySelector('.tl-ask-pop') : null, held = pop?.contains(document.activeElement) ? document.activeElement : null;
  TL.count.classList.toggle('tl-count-reset', reset);
  TL.count.innerHTML =`<span class="tl-count-group"><svg viewBox="-8 -8 16 16"><path d="M0 -7Q0 0 7 0Q0 0 0 7Q0 0 -7 0Q0 0 0 -7Z"/></svg><span class="${n === t ? 'complete' : ''}">${n}/${t}</span></span><span class="tl-count-group"><svg viewBox="0 0 16 14"><path d="M1 6V4Q1 1 4 1H12Q15 1 15 4V6ZM1 6H15V13H1ZM5 1V13M11 1V13M7 6V9H9V6"/></svg><span class="${chests === 5 ? 'complete' : ''}">${chests}/5</span></span>`
    + (reset ? `<button class="tl-reset" type="button" aria-label="${COPY.reset.label}" title="${COPY.reset.label}">${TL_RESET_ICON}</button>` : '');
  if (pop) { TL.count.appendChild(pop); held?.focus({ preventScroll: true }); } else { TL.asking = false; TL.count.classList.remove('tl-asking'); }
}
// The question is a small bubble above the count (below it on a phone while the count sits at the top), so it covers no
// part of the timeline and the count does not change width.
function tlAsk(on) {
  const pop = TL.count.querySelector('.tl-ask-pop');
  if (!on) { pop?.remove(); TL.asking = false; TL.count.classList.remove('tl-asking'); return; }
  if (pop) return;
  const R = COPY.reset; TL.asking = true; TL.count.classList.add('tl-asking');
  TL.count.insertAdjacentHTML('beforeend', `<span class="tl-ask-pop" role="group" aria-labelledby="tl-ask"><span class="tl-ask" id="tl-ask">${R.ask}</span><button class="tl-ask-btn tl-ask-yes" type="button" data-reset="yes">${R.yes}</button><button class="tl-ask-btn" type="button" data-reset="no">${R.no}</button></span>`);
  TL.count.querySelector('[data-reset="no"]').focus({ preventScroll: true });
}
function tlResetWire() {
  const back = () => { tlAsk(false); TL.count.querySelector('.tl-reset')?.focus({ preventScroll: true }); };
  TL.count.addEventListener('click', e => {
    const b = e.target.closest?.('button'); if (!b || !TL.count.contains(b)) return;
    e.stopPropagation();
    if (b.classList.contains('tl-reset')) { if (TL.asking) back(); else tlAsk(true); } else if (b.dataset.reset === 'yes') TL.hooks.reset(); else if (b.dataset.reset === 'no') back();
  });
  TL.count.addEventListener('keydown', e => { if (e.key === 'Escape' && TL.asking) { e.preventDefault(); e.stopPropagation(); back(); } });
  // A press anywhere else, or a move to another beat, puts the question away.
  window.addEventListener('pointerdown', e => { if (TL.asking && !TL.count.contains(e.target)) tlAsk(false); }, true);
  window.addEventListener('jm-destination', () => { if (TL.asking) tlAsk(false); });
}
// 2026-12-07, NOTES-1207B N7: before the first count, the total is the finds' own (twelve).
export const tlSetChests = n => tlSetCount(TL.found || 0, TL.total || FINDS.length, n);
export const tlSetCraft = mask => TL.blocks.forEach(b => { b.el.classList.toggle('craft-lit', !!mask?.[b.i]); b.el.style.opacity = mask && !mask[b.i] ? FIND_PLAY.way.timelineDim : 1; });

// CRIT37-R1 A2: show all dates.
export function tlStop(on) {
  if (!TL.track || TL.rm) return;
  const width = TL.viewW * (VIEW.phone && !on ? 2.4 : 1);
  if (width !== TL.trackW) { TL.trackW = width; TL.track.style.width = width + 'px'; }
}
export function tlResize(ruleRect) {
  // D3: retain the desktop pose while phone bars retain enough area for the luminance comparison.
  TL_SHRINK = VIEW.phone ? .1 : .45; TL.el.style.setProperty('--mid',VIEW.phone?C.tlMid:C.mid);
  const el = TL.el; el.style.transform = 'none';
  TL.viewRect = TL.view.getBoundingClientRect(); TL.viewW = TL.viewRect.width;
  TL.trackW = VIEW.phone ? TL.viewW * 2.4 : TL.viewW; TL.track.style.width = TL.trackW + 'px';
  if (TL.rm) tlCurrent(TL.current ?? -1, true);
  if (ruleRect) {
    const b = TL.base.getBoundingClientRect(), er = el.getBoundingClientRect();
    TL.ox = b.left - er.left; TL.oy = b.top - er.top; el.style.transformOrigin = `${TL.ox}px ${TL.oy}px`;
    // B6: allow ink rounding.
    TL.sx = (ruleRect.width + +matchMedia('(pointer:fine)').matches) / b.width; TL.dx = ruleRect.left - b.left; TL.dy = ruleRect.top - b.top;
  }
}
export function tlFrame(st) {
  TL.lastP = st.P; TL.lastDate = st.date;
  if (TL.rm) return;
  const show = easeIO(smooth(0, .4, st.overviewT));
  const m = easeIO(smooth(.3, .85, st.settleT)), fade = (1 - st.cardOpen * TL_DIM) * (1 - smooth(0, .6, st.rushT));
  const sx = lerp(1, TL.sx, m);
  // B6: reuse the pose.
  TL.pose = `translate(${(TL.dx * m).toFixed(2)}px,${(TL.dy * m + (1 - show) * 80).toFixed(2)}px) scaleX(${sx.toFixed(4)})`;
  tlStyle(TL.el, 'opacity', show);
  const count = st.exploreK >= 1 ? show : st.exploreK > 0 || (st.kind === 'rush' && TL.hooks?.moving?.()) || st.rushT > 0 || st.blastT > 0 ? 0 : show;
  TL.fades.forEach(f => tlStyle(f, 'opacity', f === TL.count ? count : fade));
  tlStyle(TL.base, 'opacity', st.exploreK > 0 ? st.exploreFooter ?? 1 - st.exploreK : st.rushT === 0 ? 1 : Math.max(fade, m));
  tlStyle(TL.rows, 'transform', `scaleY(${(1 - st.cardOpen * TL_SHRINK).toFixed(3)})`);
  // The track and the head are layers of their own (map.css), drawn once and moved: their moves snap to device pixels, so
  // the years and the head never come to rest half a pixel off and resampled soft.
  const dpr = devicePixelRatio || 1, snap = v => Math.round(v * dpr) / dpr;
  const hx = snap(xOf(st.date) * TL.trackW); TL.headX = hx;
  TL.off = VIEW.phone ? snap(Math.max(TL.viewW - TL.trackW, Math.min(0, TL.viewW / 2 - hx))) : 0;
  tlStyle(TL.track, 'transform', `translateX(${TL.off.toFixed(2)}px)`);
  TL.headX = hx + TL.off;
  tlStyle(TL.head, 'transform', `translateX(${hx.toFixed(2)}px) scaleX(${(1 / sx).toFixed(4)})`);
  TL.blocks.forEach(b => tlStyle(b.em, 'opacity', st.visited[b.i] ? 1 : 0));
  const i = currentStop(st.P), v = i < 0 ? COPY.timelineStart : fmt(COPY.timelineValue, { name: STOPS[i].name, dates: STOPS[i].dates });
  const now = Math.floor(st.date); if (!TL.hooks?.moving?.()) TL.pending = null;
  if (v !== TL.val) { TL.val = v; TL.el.setAttribute('aria-valuetext', v); if (document.activeElement === TL.el && i >= 0) queueMicrotask(() => tipFor(i, null)); }
  if (now !== TL.now) { TL.now = now; TL.el.setAttribute('aria-valuenow', now); }
}

export function tlReduced(on) { TL.rm = on; TL.now = null; TL.val = ''; TL.el.setAttribute('aria-valuemin', on ? 0 : Y0); TL.el.setAttribute('aria-valuemax', on ? STOPS.length : Math.floor(DATE_NOW)); if (TL.countHome) { if (on) TL.el.insertBefore(TL.count, TL.countSpace); else TL.countHome.appendChild(TL.count); TL.count.classList.toggle('tl-count-screen', !on); } if (on) { tlStyle(TL.count, 'opacity', 1); tlStyle(TL.base, 'opacity', 1); tlCurrent(TL.current ?? -1); } }
export function tlCurrent(i, force = false) {
  const changed=TL.current!==i || !TL.val; TL.current = i; const s = STOPS[i]; if (!TL.rm || !changed&&!force) return;
  if (!s) { TL.view.scrollLeft=0; TL.val=COPY.timelineStart; TL.tip.classList.remove('on'); TL.el.querySelectorAll('.tl-blk').forEach(b=>b.classList.remove('current')); TL.el.setAttribute('aria-valuenow', 0); TL.el.setAttribute('aria-valuetext', COPY.timelineStart); return; }
  TL.val=fmt(COPY.timelineValue,{name:s.short,dates:s.dates});
  TL.el.setAttribute('aria-valuenow', i + 1); TL.el.setAttribute('aria-valuetext', fmt(COPY.timelineValue, { name: s.short, dates: s.dates }));
  TL.el.querySelectorAll('.tl-blk').forEach(b => b.classList.toggle('current', +b.dataset.i === i));
  const b = TL.blocks.find(b => b.i === i)?.el; if (TL.rm && b) TL.view.scrollLeft = Math.max(0, b.offsetLeft - TL.viewW / 2);
  if (document.activeElement===TL.el) queueMicrotask(()=>tipFor(i,b));
}

