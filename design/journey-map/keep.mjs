// 2026-12-08 (Dan: "the map should remember progress and there should be a reset map button"). The map keeps, in this
// browser's local storage, what was found (each find's own state, the chests, the comet's laps) and the beat it rests at,
// and opens there again: back from another page, after a reload, or on a later visit. Each find saves and restores its
// own state (o.keep / o.restore in its module) and comes back settled, with no flights, popups or camera. Reset map, in the
// found count (timeline.mjs), clears it all (the hammer game's best too) and starts over from the top.
// An address with the test clock (?t) or a beat (?beat=, the tests' and reviews' fixed openings) keeps nothing, neither
// reading nor saving, unless ?keep is given too; then ?beat= still wins over the saved beat.
import { FINDS, HAMMER } from './data.mjs';
import { FD } from './findkit.mjs';
import { tlSetCount } from './timeline.mjs';

const KEEP_KEY = 'jm-progress', KEEP_V = 1, KEEP_QUERY = new URLSearchParams(location.search);
export const KEEP = { on: KEEP_QUERY.has('keep') || !KEEP_QUERY.has('t') && !KEEP_QUERY.has('beat'), saved: undefined, last: '', place: null, timer: 0, off: false };
const keepObject = q => !!q && typeof q === 'object' && !Array.isArray(q);

function keepRead() {
  if (KEEP.saved !== undefined) return KEEP.saved;
  KEEP.saved = null;
  if (!KEEP.on) return null;
  try { const text = localStorage.getItem(KEEP_KEY), d = text && JSON.parse(text); if (keepObject(d) && d.v === KEEP_V) { KEEP.saved = d; KEEP.last = text; } } catch {}
  return KEEP.saved;
}
// The beat to open at (the steps check it is one), or null for the page's own start.
export const keepBeat = () => { const b = keepRead()?.beat; return typeof b === 'string' && b && b !== 'top' ? b : null; };

function keepState() {
  const finds = {}, chests = {};
  for (const o of Object.values(FD.list)) if (o.id !== 'hoards') { const d = o.keep?.(); if (d) finds[o.id] = d; }
  for (const h of FD.list.hoards?.items || []) { const d = h.keep?.(); if (d) chests[h.id] = d; }
  const place = KEEP.place?.(), beat = typeof place === 'string' && place ? place : KEEP.saved?.beat || null;
  return { v: KEEP_V, beat, found: [...FD.found], finds, chests, all: FD.all?.keep?.() || null };
}
export function keepSave() {
  clearTimeout(KEEP.timer); KEEP.timer = 0;
  if (!KEEP.on || KEEP.off || !FD.list.hoards) return;
  const d = keepState(), empty = !d.found.length && !Object.keys(d.finds).length && !Object.keys(d.chests).length && !d.all && (!d.beat || d.beat === 'top');
  const text = empty ? '' : JSON.stringify(d);
  if (text === KEEP.last) return;
  try { if (empty) localStorage.removeItem(KEEP_KEY); else localStorage.setItem(KEEP_KEY, text); KEEP.last = text; KEEP.saved = empty ? null : d; } catch {}
}
// At most one save each 0.4 s while a find is played (a mist wipe calls it on every move).
const keepSoon = () => { if (!KEEP.timer && !KEEP.off) KEEP.timer = setTimeout(keepSave, 400); };

// After the finds are built and before the first frame: each find, then the count (no flights), then the laps.
export function keepRestore() {
  const d = keepRead(); if (!d) return false;
  const safe = run => { try { run(); } catch (e) { console.warn('Journey map: a saved find was left as new.', e); } };
  if (keepObject(d.finds)) for (const [id, q] of Object.entries(d.finds)) { const o = FD.list[id]; if (o && id !== 'hoards' && keepObject(q)) safe(() => o.restore?.(q)); }
  if (keepObject(d.chests)) for (const [id, q] of Object.entries(d.chests)) { const h = FD.list.hoards?.items.find(h => h.id === id); if (h && keepObject(q)) safe(() => h.restore?.(q)); }
  const ids = new Set(FINDS.map(f => f.id));
  for (const id of Array.isArray(d.found) ? d.found : []) if (ids.has(id) && !FD.found.has(id)) { FD.found.add(id); document.getElementById('mk-' + id)?.classList.add('found'); }
  FD.landed = FD.found.size; tlSetCount(FD.landed, FINDS.length, FD.list.hoards?.items.filter(h => h.open).length || 0);
  if (keepObject(d.all)) safe(() => FD.all?.restore?.(d.all));
  else if (FD.found.size === FINDS.length) FD.allPending = true; // left before the first lap ran: it runs now
  return true;
}

// place() names the beat the map rests at (null between beats keeps the last one).
export function keepStart(place) {
  KEEP.place = place;
  if (!KEEP.on) return;
  FD.keep = keepSoon;
  window.addEventListener('pagehide', keepSave);
  document.addEventListener('visibilitychange', () => { if (document.hidden) keepSave(); });
  window.addEventListener('jm-arrival', keepSoon);
  // A state a find changes without counting (a note read, a dig, a clink) is caught here if the page is never hidden.
  setInterval(() => { if (!document.hidden) keepSave(); }, 5000);
}

// Reset map: forget everything, fade to the page's ink and load the page again from the top.
export function keepReset() {
  KEEP.off = true; clearTimeout(KEEP.timer);
  try { localStorage.removeItem(KEEP_KEY); localStorage.removeItem(HAMMER.ui.bestKey); } catch {}
  const veil = document.createElement('div'); veil.className = 'jm-reset-veil'; veil.setAttribute('aria-hidden', 'true'); document.body.appendChild(veil);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { location.reload(); return; }
  veil.getBoundingClientRect(); veil.classList.add('on'); setTimeout(() => location.reload(), 300);
}
