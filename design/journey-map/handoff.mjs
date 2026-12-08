// 2026-12-08 (staging, the jury's fix 7, Dan's pick "Before launch"; NOTES-1208C-BUILD.md): window.__jm.handOff('x' or
// 'compass'), called by staging as the page is left (pageswap), flies the X into the case studies' X and the compass into
// Work's compass. Null unless the drawing shows whole in the window, uncovered and at rest; else { box, svg }: its box in
// viewport px (the X's arm ends, the compass's outer ring r 42) and one standalone svg of it as it shows (paint inline, the dim
// and the lantern's dark as its opacity), and the page's own copy hides (map.css) while html has jm-hand-x or jm-hand-compass.
// 2026-12-08, follow-up (staging): that class is the hand-off. Back from the cache takes it off, and so does staging when the
// box nears its header; with it off the drawing shows and can be handed over again. At the end, where the supernova has
// taken the X's place and the map lies hidden under it, each as it looked at its own beat (the X at the X beat, the compass
// at the map beat), at the star's centre.
import { CRAFTS, FIND_PLAY } from './data.mjs';
import { FD } from './findkit.mjs';
import { JOURNEY, stepsFocusNow } from './steps.mjs';
import { tripXCamera, tripState } from './trip.mjs';
import { footerHandX } from './footer.mjs';

const HAND = { n: 0, back: false };
// The map's own overlays, drawn over its drawings: a card, a popup, a sheet, the step control, the timeline, the mini-map and
// the preview switch by their boxes; the end's words and a hint by their words' own; a find's numbered marker by its ring
// (on a landscape phone the compass's own sits on it). A drawing any of them overlaps stays.
const HAND_COVERS = '.c-card, .pop.on .pop-in, .sheet.on, #go button, .tl, #mini, .jm-review', HAND_WORDS = '#ft .ft-r, .find-hint';
// Every painted property the map's styles give a shape, written inline on its copy.
const HAND_PAINT = ['fill', 'fill-opacity', 'fill-rule', 'stroke', 'stroke-width', 'stroke-opacity', 'stroke-linecap', 'stroke-linejoin', 'stroke-miterlimit', 'stroke-dasharray', 'stroke-dashoffset', 'opacity', 'vector-effect', 'paint-order'];
// The opacity an element shows at: its own times every ancestor's; 0 if it or an ancestor is not displayed.
function handAlpha(el) {
  let a = 1;
  for (let n = el; n && n.nodeType === 1; n = n.parentElement) { const c = getComputedStyle(n); if (c.display === 'none') return 0; a *= +c.opacity; }
  return a;
}
const handShows = el => !!el && getComputedStyle(el).visibility === 'visible' && handAlpha(el) > .01;
function handMoving() {
  const st = FD.st, f = stepsFocusNow();
  return JOURNEY.moving || document.documentElement.classList.contains('jm-flying') || !!(st && (st.gliding || st.exploreMoving)) || !!(f && (f.k > 0 && f.k < 1 || !f.swapped));
}
function handCovered([l, t, w, h], round) {
  const hit = r => Math.min(r.right, l + w) - Math.max(r.left, l) > .5 && Math.min(r.bottom, t + h) - Math.max(r.top, t) > .5, words = document.createRange();
  for (const e of document.querySelectorAll(HAND_COVERS)) if (handShows(e) && hit(e.getBoundingClientRect())) return true;
  for (const e of document.querySelectorAll(HAND_WORDS)) if (handShows(e)) { words.selectNodeContents(e); if ([...words.getClientRects()].some(hit)) return true; }
  for (const e of document.querySelectorAll('.marker-layer .mk')) {
    if (!handShows(e)) continue;
    const r = e.getBoundingClientRect(), k = r.width / 2, dx = r.left + k - l - w / 2, dy = r.top + r.height / 2 - t - h / 2;
    if (round ? Math.hypot(dx, dy) < w / 2 + k : Math.abs(dx) < w / 2 + k && Math.abs(dy) < h / 2 + k) return true;
  }
  return false;
}
// The traveller's lantern (and the mist) on canvas#air lie over the map's drawings (depth.mjs): their mean alpha over the box,
// with the opacities between the canvas and the drawing's own layers, so the copy shows as dark as the drawing under them.
function handAir([l, t, w, h], el) {
  const air = document.getElementById('air');
  if (!air?.width || !handShows(air)) return 0;
  let a = 1;
  for (let n = air; n && !n.contains(el); n = n.parentElement) a *= +getComputedStyle(n).opacity;
  const r = air.getBoundingClientRect(), sx = air.width / r.width, sy = air.height / r.height;
  const x0 = Math.max(0, Math.floor((l - r.left) * sx)), y0 = Math.max(0, Math.floor((t - r.top) * sy)), x1 = Math.min(air.width, Math.ceil((l + w - r.left) * sx)), y1 = Math.min(air.height, Math.ceil((t + h - r.top) * sy));
  if (x1 <= x0 || y1 <= y0) return 0;
  const px = air.getContext('2d').getImageData(x0, y0, x1 - x0, y1 - y0).data; let sum = 0;
  for (let i = 3; i < px.length; i += 4) sum += px[i];
  return a * sum / (px.length / 4) / 255;
}
// Copies of the drawing's shapes with their paint inline. A filter they use is copied into the svg's own defs under a new id.
// fix(shape, copy) may set a copy's transform (the compass at rest).
function handCopy(sources, defs, width = null, fix = null) {
  const out = [], made = new Map();
  const copy = (src, dst) => {
    for (const a of [...dst.attributes]) if (/^(id|class|style|role|tabindex|pointer-events|filter|data-|aria-)/.test(a.name)) dst.removeAttribute(a.name);
    const c = getComputedStyle(src), style = HAND_PAINT.map(k => k + ':' + (k === 'stroke-width' && width && src.tagName !== 'g' ? width + 'px' : c.getPropertyValue(k))).join(';');
    dst.setAttribute('style', style);
    const ref = /url\(["']?#([^"')]+)["']?\)/.exec(c.filter || '')?.[1], filter = ref && document.getElementById(ref);
    if (filter && !made.has(ref)) { const f = filter.cloneNode(true); f.id = 'jm-hand-' + (++HAND.n) + '-' + ref; defs.appendChild(f); made.set(ref, f.id); }
    if (filter) dst.setAttribute('filter', 'url(#' + made.get(ref) + ')');
    fix?.(src, dst);
    [...src.children].forEach((k, i) => copy(k, dst.children[i]));
  };
  for (const src of sources) { const dst = src.cloneNode(true); copy(src, dst); out.push(dst); }
  return out;
}
function handSvg(viewBox, box, alpha, shapes, defs) {
  const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', [viewBox.x, viewBox.y, viewBox.width, viewBox.height].map(v => +v.toFixed(4)).join(' '));
  svg.setAttribute('width', +box[2].toFixed(2)); svg.setAttribute('height', +box[3].toFixed(2)); svg.setAttribute('overflow', 'visible');
  svg.setAttribute('style', 'overflow:visible' + (alpha < .999 ? ';opacity:' + +alpha.toFixed(3) : ''));
  if (defs.children.length) svg.appendChild(defs);
  shapes.forEach(s => svg.appendChild(s));
  return new XMLSerializer().serializeToString(svg);
}
// A box of the drawing's local shape at scale k, centred on a rect's centre (at the end, the X's own: the star's).
const handBox = (r, local, k) => { const w = local.width * k, h = local.height * k; return [r.left + r.width / 2 - w / 2, r.top + r.height / 2 - h / 2, w, h]; };
// The X: the map's, while it shows; at the end the X as it looked at the X beat (its scale, its full stroke), at the star.
function handX() {
  const g = document.getElementById('fxg'), x = g && footerHandX();
  if (!x) return null;
  const star = x.star, nova = document.getElementById('nova'), keyEl = star ? nova : g.querySelector('path');
  if (!handShows(keyEl)) return null;
  const r = g.getBoundingClientRect(), local = g.getBBox(), k = star ? tripXCamera().s : r.width / local.width;
  const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
  return { box: handBox(r, local, k), local, el: g, star, alpha: handAlpha(star ? nova : g), shapes: handCopy([...g.children], defs, star ? x.width : null), defs };
}
// The compass: its rings and short arms in the finds layer, its runes, arms, needle and hub in their own; not its words, its
// marker or its lines. At the end, with the map hidden, as at the map beat: at its scale, the needle at rest on the craft
// picked (on all four, where its spin is; with none, at north), the arms and the ring unpulsed.
function handCompass() {
  const base = document.querySelector('#f-wayfinder > g'), ring = base?.querySelector('circle.o:not(.wf-hub)'), ink = document.querySelector('[data-anim-source="f-wayfinder"] > g');
  if (!ring) return null;
  const nova = document.getElementById('nova'), star = !handShows(ring) && !!footerHandX()?.star;
  if (star ? !handShows(nova) : !handShows(ring) || ink && !handShows(ink.querySelector('.wf-needle'))) return null;
  const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs'), shapes = [...base.children, ...(ink ? ink.children : [])].filter(e => !e.matches('.hit')), local = ring.getBBox();
  if (!star) return { box: (r => [r.left, r.top, r.width, r.height])(ring.getBoundingClientRect()), local, el: base, alpha: handAlpha(base), shapes: handCopy(shapes, defs), defs };
  const o = FD.list.wayfinder, n = CRAFTS.length, a = o?.craft >= 0 && o.craft < n ? o.craft * FIND_PLAY.kit.turn / n : o?.craft === n ? o.angle : 0;
  const rest = (src, dst) => {
    if (src.matches('.wf-needle')) dst.setAttribute('transform', 'rotate(' + +(Math.round(a / .05) * .05).toFixed(2) + ')');
    else if (src.matches('.wf-arm, .wf-all') && dst.hasAttribute('transform')) dst.setAttribute('transform', dst.getAttribute('transform').replace(/scale\([^)]*\)/, 'scale(1)'));
  };
  const k = tripState(JOURNEY.beats.find(b => b.id === 'map').P).cam.s;
  return { box: handBox(document.getElementById('fxg').getBoundingClientRect(), local, k), local, el: base, star, alpha: handAlpha(nova), shapes: handCopy(shapes, defs, null, rest), defs };
}
// Back from the next page through the back/forward cache: as if nothing had been handed over, so it can be handed over again.
function handBack(e) { if (e.persisted) document.documentElement.classList.remove('jm-hand-x', 'jm-hand-compass'); }
export function handOff(kind) {
  try {
    const html = document.documentElement, handed = 'jm-hand-' + kind;
    if (!['x', 'compass'].includes(kind) || html.classList.contains(handed) || handMoving()) return null;
    const d = kind === 'x' ? handX() : handCompass();
    if (!d) return null;
    const [l, t, w, h] = d.box;
    if (!(w > 0 && h > 0 && l >= -.5 && t >= -.5 && l + w <= innerWidth + .5 && t + h <= innerHeight + .5) || handCovered(d.box, kind === 'compass')) return null;
    // At the star a drawing shows as at its own beat, not under the end's air.
    const svg = handSvg(d.local, d.box, d.alpha * (d.star ? 1 : 1 - handAir(d.box, d.el)), d.shapes, d.defs);
    html.classList.add(handed);
    if (!HAND.back) { HAND.back = true; window.addEventListener('pageshow', handBack); }
    return { box: d.box.map(v => +v.toFixed(2)), svg };
  } catch { return null; }
}
