// 2026-12-04, CRIT37-CONTENT: re-record only approved data copy/media; all behavior assertions retained.
// 2026-12-03, CRIT37-DAN: re-record authorized trip/data source pins; all drawing and behavior assertions retained.
// COMB-T, 2026-11-27: re-record full-source and wolf-lag pins; retain all unaffected art pins.
// Node-only geometry and source-preservation gates for FINDS Part A.
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { bigMap, rubbingRunes, pieceIcon } from '../art.mjs';
import { STARS, DEPTH, NOVA, FINDS, FIND_PLAY, FIND_COPY, STOPS, HAMMER, RAVEN_RIG, FOOT_NAME } from '../data.mjs';
import { tripFocus, tripState, tripResize, tripBuild, tripApply, toScreen, VIEW, SEQ, WATER, pointAt, longshipPoint } from '../trip.mjs';
import { BEATS } from '../pace.mjs';
import { wayAllStops } from '../findhoards.mjs';
import { mapDefs } from '../art.mjs';
import { tlBuild, TL } from '../timeline.mjs';
import { JOURNEY, stepsBuild, stepsFrame, stepsFocus, stepsFocusNow, stepsRelease } from '../steps.mjs';
import { findsBuild, findsFrame } from '../finds.mjs';
import { FD, closeSheet, closePop, findReady, findView, attr, fEsc } from '../findkit.mjs';
import { findRavens } from '../findcreatures.mjs';
import { findHoards } from '../findhoards.mjs';
import { hammerBestRead, hammerBestWrite } from '../findhammer.mjs';
import { footnameBuild, footnameMeasure, footnameReveal, footnameFrame } from '../footname.mjs';



const digest = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const close = (a, b, label, tolerance = 0.000001) => assert.ok(Math.abs(a - b) <= tolerance, `${label}: ${a} != ${b}`);
const chart = bigMap();
assert.ok(!/undefined|\{\{/.test(chart.finds), 'all live drawing tokens must resolve');
// COMB-B records the surfaced serpent drawing; fill and coasts retain their earlier baselines.
// COMB-N (2026-11-26): sky wolves/local SVGs and held map/trail writer re-record their source/data pins.
// The pinch recheck (2026-11-27) moves the sea speckles' alpha from opacity to stroke-opacity (206 x 'stroke-', the same
// pixels without an offscreen layer per batch); the sea pin is re-recorded for it (was 92983, 2278239991). The Set out recheck
// (2026-11-27) draws each speckle as its own path, in the batches' order, and the serpent's underwater fill with fill-opacity:
// every GPU tile drew every batch, which made Set out's zoom steps 50-220 ms frames on the PC (was 94425, 1214623963).
const original = { sea: [231869, 2926490185], fill: [12999, 2682309966], coast: [4401, 2408021381] };
for (const [key, [length, hash]] of Object.entries(original)) { assert.equal(chart[key].length, length); assert.equal(digest(chart[key]), hash); }
console.log('ok: COMB-D body/stipple sea digest recorded; coast and fill unchanged');
// D3 adds NOVA.build; the full data digest is re-recorded for that authorized table (and again for the continuous pull, 2026-11-23,
// and for polish round 1: the held breath's white cross and halo, the softer cloud deck, the traveller's size at the overview
// and the gather ring's spread).
// WHIRL2 adds only STARS.supply; DEPTH and NOVA remain unchanged.
assert.equal(digest(JSON.stringify([STARS, DEPTH, NOVA])), 3835301954); // COMB-P removes eclipse-only sky keys.
// D10: restore only the moved cloud to verify all other sky data.
const beforeD = structuredClone(DEPTH); beforeD.clouds.list[9][0] = 330; beforeD.dpr=2; beforeD.field.sprite=128;const beforeFStars=structuredClone(STARS);beforeFStars.dprCap=2;delete beforeFStars.fall;
assert.equal(digest(JSON.stringify([beforeFStars,beforeD,NOVA])),3087500151);
console.log('ok: D10 cloud pin recorded; restoring that cloud verifies original STARS/DEPTH/NOVA');
// D4 authorizes the pure rest-to-rest glide in trip. Depth remains protected.
// Line endings are evened out so the numbers are the same on Windows and in the cloud.
// COMB-R, 2026-11-27: raster/legend source and the requested find data only.
const sourceDigest = name => digest(readFileSync(new URL('../' + name, import.meta.url), 'utf8').replace(/\r\n/g, '\n'));
// Polish round 1 (2026-11-23) re-records both: trip.mjs for the X view on phones and portrait tablets and the map title's fade,
// depth.mjs for the lantern's darkness the nova canvas holds through the rush; its second batch re-records trip.mjs for the
// labels that give way, the coasts' draw-on, the X's fade-in with the sea and the mini-map's targets.
// FRAMES: compositor camera writer and label recovery only; geometry/score remain pinned by the motion tests.
// Part 8 cloud fixes: explore keeps the map promoted while its camera moves, and releases it at rest after a zoom (F10 lag).
// Part 10b cloud fixes: the held base on whole device pixels with a margin (blur), and the find press fades on each name, not its group.
// COMB-M2 (2026-11-26): N2 changes only the old longship line and ship kit keys; the M2 scope test pins the exact edits.
// COMB-S, 2026-11-27: the shared current-camera scheduler and bounded trail raster scales re-record this source pin.
// Part 17 (lag), 2026-11-28: zoom-in journey glides draw ahead again, the lead narrows one side, the hidden veil waits for rest.
// Part 17b (lag), 2026-11-28: the hidden veil and lines are not moved with the camera while it moves.
// Part 17c (lag), 2026-11-28: the mini-map's view box and traveller are moved by CSS, so a move needs no SVG layout.
// Part 17d (lag spikes), 2026-11-28: a glide's ends and Bezier controls are worked out once per path table (glidePrep);
// every camera of every frame of five glides at 412 and 1920 is unchanged.
// Part 17e (lag spikes), 2026-11-28: the compass veil is a canvas drawn at the shown camera (tripVeil) and leaves the raster
// slots; at rest it matches the svg veil within 3/255 on every pixel (1920 and 412) when the old slot order is kept.
// Part 17f (lag spikes), 2026-11-28: the compass lines are drawn in the veil's canvas and leave the raster slots; at rest
// they match their svg within 3/255 at 1920 and within 5/255 at 416 x 912 on a 2.625 screen when the old slot order is kept.
// Part 17k (lag), 2026-11-29: a journey glide's due layer is drawn at the glide's end camera within its band and held, one
// due while the glide zooms out is drawn low enough to span its turn, and a layer drawn at the end while moving gets a 1 px
// invisible change at rest (Chrome kept the scale it was drawn at); the camera of every frame of the glides is unchanged.
// Part 17l (lag), 2026-11-29: only a glide's zoom-in lands a layer on its end camera while moving, and only a zoom-out that
// turns back in is drawn below the camera; a zoom-out with no turn (Back from the first stop) is drawn at the shown camera
// again, as before 17k (on a 60 Hz desktop its layers came to rest a touch soft in 17k).
// Part 17m (lag), 2026-11-30: while the camera zooms, each due map layer takes the shared raster slot in the latest frame
// it can be drawn in, one a frame, instead of losing it to the clouds until several are forced into one frame.
// Part 17n, 2026-11-30: base raster reuse preserves word-easing bookings and checks actual coverage.
// Part 17p, 2026-11-30: in desktop explore the unused solid trail and the emptied animation svg are hidden.
// Part 17r, 2026-11-30: temporary minimap paint hints and device-pixel traveller placement during forward dense-screen moves; no word split retained.
// DIPLOMA-B, 2026-11-30: remove the old note's -75 degree transform; all other trip source retained.
// Part 17t, 2026-12-01: desktop DPR >= 2 native word cameras, hard bands, independent rest work and cache release.
// Part 17t, after review, 2026-12-01: native name/words SVGs paint below map-live so halos stay under the dotted trail.
// Part 17t-b, 2026-12-01: quantized internal fades, the ninth X sub-line camera and zero-ink name covers; re-recorded after the trip source pin stopped (was 2676509251).
// CRIT37-R1, 2026-12-03: A1/A3 label visibility and A5/A6 short-screen label fitting; lag paths remain pinned separately.
// CRIT37-R1, 2026-12-03: re-record after the final short-caption fit; the trip source pin stopped again.
// 2026-12-03 CRIT37-R1 A2: the reserved phone timeline band changes trip source only.
// 2026-12-03 CRIT37-R1 A5: preserve the old stop and find scale outside the short overview.
// 2026-12-03, CRIT37-R2: re-record the stopped B4 resize-label pin; all six L guards remain byte-identical.
// 2026-12-03, CRIT37-R3: stopped C2/C3 resize-label pin; lag guards unchanged.
// 2026-12-04, CRIT37-SIDEWAYS: re-record the stopped trip.mjs pin; lag sections remain independently pinned.
// 2026-12-04, CRIT37-SIDEWAYS: stopped trip.mjs source pin; lag guards retained.
// 2026-12-04, CRIT37-SIDEWAYS: stopped trip.mjs source pin; lag guards retained.
// 2026-12-04, CRIT37-SIDEWAYS: stopped trip.mjs source pin; lag guards retained.
// 2026-12-04, CRIT37-SIDEWAYS: stopped trip.mjs source pin; lag guards retained.
// 2026-12-06, minimap view box (Dan's staging note): tripApply clips the box half a stroke inside the map; re-record the trip.mjs pin.
// 2026-12-07, NOTES-1207 N2 (Dan's staging note on the timeline star): STOP_DATES takes each stop's first unbroken run of spans; only that block changed, the L-guard sections are byte-identical; re-record the trip.mjs pin.
// 2026-12-09, minimap view box at 125% (Dan on the live site, "its still not accurate and its not attached"): tripApply sizes each strip from a 100 px box with edges on whole device pixels; re-record the trip.mjs pin.
assert.equal(sourceDigest('trip.mjs'), 2266369417, 'trip.mjs changed'); // COMB-P, the part 13 review fixes (2026-11-26), the edge fades on the clock and the pinch recheck's explore hold band and word fade clock (2026-11-27), then its held opening (labels eased through it) and no raster ahead in explore zoom holds; then the label warm-up's own path walk (pathWalk, the same points as the native calls, 2026-11-27).; L5 (2026-11-27): the names, trail and finds ride svg#map's raster camera in their own svgs, faded together in div#map-stack; CRIT37-DAN hand review (2026-12-04): tripXCamera's comment names D6's phone floor without the xBand cap (comment only).
// COMB-B re-records only drawing/view data and explore label placement. Protected depth stays pinned.
// Dan's notes, 2026-11-28: the compass tally's copy (wayTally) is gone, the needle's drag lead (FIND_PLAY.way.dragLag) is new,
// Mohawk's leaf is red with an orange stem and Interkom's leaf stem is its reddish pink (FIND_PLAY.ash.leaves).
// DIPLOMA-B, 2026-11-30: replace the diploma note with editable trail-note copy and geometry references.
// CRIT37-R1, 2026-12-03: A11 adds only the draft Between status line to COPY.steps.say.
// 2026-12-03, CRIT37-R2: re-record the stopped B7 phone-focus pin; other drawing data is unchanged.
// 2026-12-03, CRIT37-R3: stopped C5 comet-view constant pin; horn and wayfinder unchanged.
// 2026-12-04, CRIT37-SIDEWAYS: stopped data.mjs source pin; lag guards retained.
// 2026-12-04, CRIT37-SIDEWAYS: stopped data.mjs source pin; lag guards retained.
// 2026-12-04, CRIT37-R4: stopped data.mjs source pin; lag guards retained.
// 2026-12-06, NOTES-1206 N3/N5/N11-N15: pin the authorized count words, paper dimensions and five selected entries; then Claude's review: the Lennard caption shortened to fit the laptop card ("39 Spadina Road, 2025 to 2026") and two comments corrected.
// 2026-12-06: Dan's final card words from the staging sign-off (five lines), and the Lennard card's dates, map label and role.
// 2026-12-07, NOTES-1207: re-pin only the authorized independent step entrance numbers; all copy remains unchanged.
// 2026-12-07, NOTES-1207B: re-pin for Interkom's leaf spot (N4), the flame's widths and clip (N5), Toronto, the twelfth find, with its placeholder label and hint and its lights (N7), and the knots' step (N8).
// 2026-12-07: re-pin for one copy change only: the HMC, again card's took line counts the annual report as 28 pages, not 26 (Dan's pick on staging's card: cover to cover, as the case study's flip book shows).
// 2026-12-07, map note 9: re-pin for FIND_PLAY.all (zoom, the comet's glides out and back, replaces view, wait and knotStep) and
// for two comments only: Toronto's label and hint are final (Dan's OK on staging's page), so their PLACEHOLDER marks go; same words.
// 2026-12-08, NOTES-1208: re-pin for three copy changes only: the footer's button reads "Let's chat" (Dan), the Reset map
// words (COPY.reset) and the launch tab title (COPY.docTitle); no drawing data changed.
// 2026-12-08, NOTES-1208 part 2: re-pin for one entry only: STEPS.nav (Dan: phone step buttons like desktop) gains phone
// {h, w, up} and its bar becomes 74 (the timeline 12 px above the floating control); no copy or drawing data changed. Then one
// copy change: the tab title (COPY.docTitle) is Dan's own words, "Danial Endrawes | Portfolio" (staging's before and after page).
// 2026-12-09 (Dan: "lets add another button next to set out "explore the map""): re-pin for the words of explore opened
// from the Set out beat (COPY.explore backMap, sayMap) and STEPS.rowGlide (its button's glide); no drawing data changed.
// 2026-12-22 (Dan: the comet "just doesnt look good"): re-pin for FIND_PLAY.all only: the new comet's numbers (comet) replace the
// dash round the frame (length, width, dash, time, corners), and fade is the frame's own; no copy or drawing data changed.
// 2026-12-23 (Dan: "Can you make it more dramatic?"): re-pin for FIND_PLAY.all.comet only, the numbers of the new version.
assert.equal(sourceDigest('data.mjs'), 3867896745, 'data.mjs changed'); // 2026-12-22 and 12-23, NOTES-1222: the new comet's numbers (FIND_PLAY.all.comet). COMB-Q, the part 13b review's marker moves (2026-11-26), LABELS.edgeFade and FRAME_PERF.exploreMin/exploreMax (2026-11-27); Preview 28 notes: THE MARGINS moved, the crossing renamed, treeDrops and the pine off the skal (2026-11-27); COMB-R, then its review: the tankards' foam drip and the notes' phone gap (FIND_PLAY.horn.kept, FIND_PLAY.beacon.noteGap, 2026-11-27), and the pine that touched a round tree (MAP.treeNudges).
// Part 17b (lag), 2026-11-28: the live DEPTH check every 16th frame and the sea rings' path built without per-point arrays.
// Part 17s-b, 2026-11-30: ordered cloud-build slices and early boot properties; drawing/data pins unchanged.
// 2026-12-03, CRIT37-R1 hand review 3: re-record the stopped depth pin for resize cloud alpha; other depth paths remain byte-identical.
// 2026-12-04, CRIT37-SIDEWAYS: stopped depth.mjs source pin; lag guards retained.
// 2026-12-04, CRIT37-SIDEWAYS: stopped depth.mjs source pin; lag guards retained.
// 2026-12-04, CRIT37-SIDEWAYS: stopped depth.mjs source pin; lag guards retained.
// 2026-12-04, CRIT37-SIDEWAYS: stopped depth.mjs source pin; lag guards retained.
// 2026-12-04, CRIT37-SIDEWAYS: stopped depth.mjs source pin; lag guards retained.
// 2026-12-04, CRIT37-SIDEWAYS: stopped depth.mjs source pin; lag guards retained.
// 2026-12-22: depthAlphaColour is exported for the comet's sprites (comet.mjs); nothing else in depth.mjs changed.
assert.equal(sourceDigest('depth.mjs'), 2660550210, 'depth.mjs changed'); // COMB-P authorized changes and the part 13 review fixes (2026-11-26); Preview 28: Skoll and Hati chase across the full width at every size again (2026-11-27).
console.log('ok: COMB-D camera/labels/tripS digests recorded; depth source remains pinned');
const levels = [0, 0.1, 0.25, 0.5, 0.75, 1];
const mapP = BEATS.find(b => b.id === 'map').P, stopP = BEATS.find(b => b.id === STOPS[2].id).P, leg = SEQ.find(q => q.kind === 'leg' && q.i === 2), legP = leg.a + leg.len / 2;
for (const [w, h] of [[1440, 900], [390, 664]]) {
  tripResize(w, h, h > 800 ? 120 : 96);
  let cases = 0;
  for (const P of [mapP, stopP, legP]) {
    const base = tripState(P), chest = FIND_COPY.hoards[0], ship = longshipPoint(base.u), F = FIND_PLAY.focus;
    const views = [...FINDS.filter(f => f.view).map(f => f.view), [chest.x + F.chest[0], chest.y + F.chest[1], F.chest[2]], [ship[0] + F.ship[0], ship[1] + F.ship[1], F.ship[2]], F.wide];
    for (const view of views) {
      const zero = structuredClone(base); tripFocus(zero, view, 0); assert.deepEqual(zero, base);
      const least = view[3] ?? F.least, scale = Math.max(Math.max(VIEW.s0, least * VIEW.sT), Math.min((view.slice(0,3).every((v,i)=>v===FINDS.find(f=>f.id==='horn').view[i])?FINDS.find(f=>f.id==='horn').viewCap:F.most) * VIEW.sT, F.fill * Math.min(w, h) / (2 * view[2])));
      let previous = base.cam.s;
      for (const k of levels) {
        const st = structuredClone(base); tripFocus(st, view, k);
        assert.equal(st.P, P); assert.deepEqual(st.trav, base.trav);
        assert.ok(scale >= base.cam.s ? st.cam.s >= previous - 1e-9 : st.cam.s <= previous + 1e-9, 'focus scale must be monotone'); previous = st.cam.s;
        if (k === 1) { const p = toScreen(st, view); close(p[0], w * F.at[0], 'focus x', 0.01); close(p[1], h * F.at[1], 'focus y', 0.01); close(st.cam.s, scale, 'clamped focus scale'); assert.ok(st.cardK.every(v => v === 0)); assert.equal(st.cardOpen, 0); assert.equal(st.dim, 1); }
      }
      cases++;
    }
  }
  console.log(`ok ${w}x${h}: ${cases} views/cameras, k=0 deep-equal, k=1 centred/clamped/cards folded, monotone scale, P/traveller unchanged`);
}
for (const f of FINDS) {
  const tag = chart.finds.match(new RegExp(`<g\\b[^>]*id="f-${f.id}"[^>]*>`))?.[0];
  assert.ok(tag, `${f.id}: group missing`);
  for (const required of [...(f.id === 'hoards' ? ['role="group"'] : ['role="button"', 'tabindex="0"']), 'aria-label="', 'data-x="', 'data-y="']) assert.ok(tag.includes(required), `${f.id}: ${required}`);
}
assert.equal((chart.detail.match(/id="mk-[^"]+"/g) || []).length, 7);
assert.equal((chart.detail.match(/class="mk(?: legend-symbol)?"/g) || []).length, 8);
assert.ok(/class="mk legend-symbol"[^>]*data-x="140"/.test(chart.detail));
console.log('ok: twelve accessible find groups, seven marker ids and unnumbered legend id'); // 2026-12-07, NOTES-1207B N7: twelve with Toronto.
assert.deepEqual(STOPS.filter((s, i) => wayAllStops()[i]).map(s => s.id), ['lennard']);
assert.equal(rubbingRunes().map(r => r.letter).join(''), 'FIRSTSKETCHFINALCUT');
assert.equal(rubbingRunes().length, 19);
assert.ok(FIND_COPY.hoards.every(h => pieceIcon(h.kind).length));
console.log('ok: all-four mask derived from STOPS is Lennard alone; nineteen rune middles/letters; all piece icons available');

// A small recording DOM, not a browser: exercise state transitions and reject NaN writes/layout reads in frame callbacks.
class TestHammerContext {
  constructor() { this.commands = 0; this.clipPaths = []; this.strokePaths = []; }
  record(...args) { this.commands++; for (const a of args) if (typeof a === 'number') assert.ok(Number.isFinite(a), 'nonfinite canvas command'); }
  setTransform(...args) { this.record(...args); } scale(...args) { this.record(...args); } translate(...args) { this.record(...args); }
  rotate(...args) { this.record(...args); } fillRect(...args) { this.record(...args); } drawImage(...args) { this.record(...args); }
  stroke(...args) { this.record(...args); this.strokePaths.push(args[0]?.path || ''); } clip(...args) { this.record(...args); this.clipPaths.push(args[0].path); } fill(...args) { this.record(...args); } save() {} restore() {}
  // 2026-12-22: the calls the comet's canvas makes (comet.mjs), every number of them checked like the rest.
  createRadialGradient(...args) { this.record(...args); assert.ok(args[2] >= 0 && args[5] >= 0, 'a gradient with a negative radius'); return { addColorStop: at => { this.record(at); assert.ok(at >= 0 && at <= 1, 'a gradient stop out of range'); } }; }
  createLinearGradient(...args) { this.record(...args); return { addColorStop: at => this.record(at) }; }
  getImageData(x, y, w, h) { this.record(x, y, w, h); return { data: new Uint8ClampedArray(w * h * 4) }; } putImageData(image, ...args) { this.record(...args); }
  clearRect(...args) { this.record(...args); } transform(...args) { this.record(...args); } beginPath() {} moveTo(...args) { this.record(...args); } lineTo(...args) { this.record(...args); }
  arc(...args) { this.record(...args); } quadraticCurveTo(...args) { this.record(...args); }
}
const testObservers = new Set();
// Node recording implementation of the attribute MutationObserver protocol.
class TestMutationObserver {
  constructor(callback) { this.callback=callback;this.records=[]; }
  observe(target,options) { this.target=target;this.options=options;testObservers.add(this); }
  takeRecords() { const records=this.records;this.records=[];return records; }
  disconnect() { testObservers.delete(this); }
}
class TestNode {
  constructor(tag = 'div') { this.tagName = tag; this.textContent=''; this.attrs = {}; this.children = []; this.listeners = {}; this.nodeType = 1; this.style = { setProperty(k, v) { this[k] = v; } }; this.dataset = {}; this.hidden = false; this.classList = { add: (...xs) => xs.forEach(x => this.toggleClass(x, true)), remove: (...xs) => xs.forEach(x => this.toggleClass(x, false)), toggle: (x, force) => this.toggleClass(x, force), contains: x => this.className.split(/\s+/).includes(x) }; }
  get id() { return this.attrs.id || ''; } set id(v) { this.attrs.id = v; }
  get className() { return this.attrs.class || ''; } set className(v) { this.attrs.class = v; }
  get firstElementChild() { return this.children[0]; } get firstChild() { return this.children[0]; }
  get isConnected() { return true; }
  toggleClass(x, force) { const set = new Set(this.className.split(/\s+/).filter(Boolean)); const on = force ?? !set.has(x); if (on) set.add(x); else set.delete(x); this.className = [...set].join(' '); return on; }
  setAttribute(k, v) { assert.ok(!/NaN/.test(String(v)), `NaN attribute ${this.id}/${k}: ${v}`); for(const o of testObservers)if(o.target===this||o.options.subtree&&o.target.contains(this))o.records.push({target:this,attributeName:k,oldValue:this.getAttribute(k)});this.attrs[k] = String(v); if (k.startsWith('data-')) this.dataset[k.slice(5)] = String(v); }
  getAttribute(k) { return this.attrs[k] ?? null; }
  appendChild(node) { if (node.parentElement) node.parentElement.children = node.parentElement.children.filter(c => c !== node); this.children.push(node); node.parentElement = this; return node; }
  append(...nodes) { nodes.forEach(n => this.appendChild(n)); }
  replaceChildren(...nodes) { this.children.forEach(n=>n.parentElement=null);this.children=[];this.append(...nodes); }
  remove() { if (this.parentElement) this.parentElement.children = this.parentElement.children.filter(c => c !== this); this.parentElement = null; }
  prepend(...nodes) { nodes.reverse().forEach(n => { this.children.unshift(n); n.parentElement = this; }); }
  set innerHTML(html) {
    this.recordedHTML = String(html); this.children = []; const stack = [this];
    for (const token of String(html).matchAll(/<\/?([\w:-]+)([^>]*?)\/?\s*>/g)) {
      if (token[0].startsWith('</')) { if (stack.length > 1) stack.pop(); continue; }
      const node = new TestNode(token[1]);
      for (const a of token[2].matchAll(/([\w:-]+)(?:="([^"]*)"|='([^']*)')?/g)) { node.setAttribute(a[1], a[2] ?? a[3] ?? ''); if (a[1] === 'hidden') node.hidden = true; }
      stack[stack.length - 1].appendChild(node);
      if (!/\/\s*>$/.test(token[0]) && !['img', 'input', 'br', 'hr', 'meta', 'link'].includes(token[1])) stack.push(node);
    }
  }
  matches(selector) {
    if (selector.includes(':not([hidden])')) { if (this.hidden) return false; selector = selector.replace(':not([hidden])', ''); }
    const tag = selector.match(/^[\w-]+/); if (tag && this.tagName !== tag[0]) return false;
    for (const m of selector.matchAll(/#([\w-]+)/g)) if (this.id !== m[1]) return false;
    for (const m of selector.matchAll(/\.([\w-]+)/g)) if (!this.classList.contains(m[1])) return false;
    for (const m of selector.matchAll(/\[([\w-]+)(?:="([^"]*)")?\]/g)) if (!Object.hasOwn(this.attrs, m[1]) || m[2] !== undefined && this.attrs[m[1]] !== m[2]) return false;
    return true;
  }
  querySelectorAll(selector) {
    const results = [], nodes = []; const collect = node => node.children.forEach(c => { nodes.push(c); collect(c); }); collect(this);
    for (const node of nodes) {
      const matched = selector.split(',').some(choice => {
        const parts = choice.trim().split(/\s+/); let current = node;
        if (!current.matches(parts.pop())) return false;
        while (parts.length) {
          const part = parts.pop(); if (part === '>') { const parent = parts.pop(); current = current.parentElement; if (!current?.matches(parent)) return false; }
          else { do { current = current.parentElement; } while (current && !current.matches(part)); if (!current) return false; }
        }
        return true;
      });
      if (matched) results.push(node);
    }
    return results;
  }
  querySelector(selector) { return this.querySelectorAll(selector)[0] || null; }
  closest(selector) { for (let node = this; node; node = node.parentElement) if (selector.split(',').some(s => node.matches(s.trim()))) return node; return null; }
  contains(node) { for (let n = node; n; n = n.parentElement) if (n === this) return true; return false; }
  getContext() { return this.context ??= new TestHammerContext(); }
  addEventListener(type, fn, capture = false) { (this.listeners[type] ??= []).push({ fn, capture: capture === true }); }
  dispatchEvent(event) {
    event.target = this; const path = []; for (let p = this; p; p = p.parentElement) path.push(p);
    for (const node of path.slice().reverse()) for (const l of node.listeners[event.type] || []) { if (l.capture && !event.stopped) l.fn(event); }
    for (const node of path) { if (event.stopped) break; for (const l of node.listeners[event.type] || []) { if (event.immediate) break; if (!l.capture) l.fn(event); } if (!event.bubbles) break; }
    return !event.defaultPrevented;
  }
// 2026-12-04, CRIT37-SIDEWAYS: Dan's content replaced the placeholder this asserted.
  // The recording video exposes the native event protocol; its clock is driven only by each test's media samples.
  get src(){return this.getAttribute('src')||'';} set src(v){this.setAttribute('src',v);}
  play(){this.playCalls=(this.playCalls||0)+1;this.paused=false;return Promise.resolve();}
  pause(){this.paused=true;}
  getComputedTextLength(){return this.getBBox().width;}
  focus() { document.activeElement = this; }
  setPointerCapture() {}
  // COMB-T fixtures for bounded screen text and the compositor beam surface.
  getBBox(){const font=+this.getAttribute('font-size')||6.5;return{x:0,y:-font*.8,width:(this.textContent?.length||0)*font*.55,height:font};}
  cloneNode(deep=false){const n=new TestNode(this.tagName);for(const[k,v]of Object.entries(this.attrs))n.setAttribute(k,v);if(deep)this.children.forEach(c=>n.appendChild(c.cloneNode(true)));return n;}
  before(node){this.parentElement?.appendChild(node);}
  getAnimations() { return []; }
  animate() { return { cancel() {} }; }
  getBoundingClientRect() { assert.equal(testInFrame, false, 'layout read in frame callback'); const width = this.classList.contains('tl-count') ? 90 : 240, height = this.classList.contains('tl-count') ? 20 : 140; return { left: 30, top: 40, right: 30 + width, bottom: 40 + height, width, height }; }
}
class TestEvent {
  constructor(type, props = {}) { Object.assign(this, { type, bubbles: true, detail: 0, preventDefault() { this.defaultPrevented = true; }, stopPropagation() { this.stopped = true; }, stopImmediatePropagation() { this.stopped = this.immediate = true; } }, props); }
}
let testInFrame = false;
const htmlNode = new TestNode('html'), bodyNode = new TestNode('body'); htmlNode.appendChild(bodyNode);
const testDocument = new TestNode('document'); testDocument.appendChild(htmlNode);
Object.assign(testDocument, { documentElement: htmlNode, body: bodyNode, activeElement: bodyNode, createElement: tag => new TestNode(tag), createElementNS: (ns, tag) => new TestNode(tag), getElementById: id => htmlNode.querySelector('#' + id) });
const testWindow = new TestNode('window');
Object.assign(testWindow, { location: { search: '' }, innerWidth: 1440, innerHeight: 900, scrollY: 0, scrollTo() {}, matchMedia: () => ({ matches: true, addEventListener() {} }) });
let storageReads = 0, storageWrites = 0;
Object.assign(globalThis, { window: testWindow, document: testDocument, history: { scrollRestoration: 'auto' }, sessionStorage: { getItem() { return null; }, setItem() {} }, localStorage: { getItem() { storageReads++; throw Error('storage blocked'); }, setItem() { storageWrites++; throw Error('storage blocked'); } }, Path2D: class { constructor(path) { assert.ok(typeof path === 'string'); this.path = path; } }, matchMedia: testWindow.matchMedia, innerWidth: 1440, innerHeight: 900, Event: TestEvent, KeyboardEvent: TestEvent });
// 2026-12-04, CRIT37-SIDEWAYS: Dan's content replaced the placeholder this asserted.
// Metadata, arbitrary media positions and ended independently verify duration, progress and closing.
function mediaProgress(sheet,ratio=.37){const v=sheet.querySelector('video'),ring=sheet.querySelector('.ring-p'),tc=sheet.querySelector('.tc');assert.ok(v&&ring&&tc);assert.equal(v.muted,true);assert.equal(v.playsInline,true);v.duration=10.883333;v.currentTime=0;v.dispatchEvent(new TestEvent('loadedmetadata'));assert.equal(+ring.style.strokeDashoffset,FIND_PLAY.raven.reel.ring);v.currentTime=v.duration*ratio;v.dispatchEvent(new TestEvent('timeupdate'));close(+ring.style.strokeDashoffset,FIND_PLAY.raven.reel.ring*(1-ratio),'native media ring');const time=x=>{const n=Math.round(x);return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');};assert.equal(tc.textContent,time(v.currentTime)+FIND_PLAY.raven.reel.timeJoin+time(v.duration));return v;}
function mediaEnd(sheet){const v=mediaProgress(sheet,1);v.dispatchEvent(new TestEvent('ended'));}
async function testPlays() {
const testStage = new TestNode('div'), testSvg = new TestNode('svg'), testBase = new TestNode('g'), testPop = new TestNode('div'), testSheet = new TestNode('div'), testTl = new TestNode('div');
bodyNode.appendChild(testStage); testStage.append(testSvg, testPop, testSheet, testTl);
// 2026-12-22: the comet's canvas goes in right after the sky. Only this node has after(): the popups' leaving copies use it when it is there.
const testMarks=new TestNode('div');testMarks.id='sky';testStage.appendChild(testMarks);testMarks.after=node=>{testStage.appendChild(node);testStage.children.splice(testStage.children.indexOf(testMarks)+1,0,testStage.children.pop());};const testAnim=new TestNode('svg');testAnim.id='map-anim';testStage.appendChild(testAnim); testBase.id = 'b-all';
testSvg.innerHTML = '<g id="wf-lines"></g><g id="trail-pieces"></g>' + mapDefs() + '<g id="b-sea">' + chart.sea + '</g><g id="b-all">' + chart.detail + '</g><g id="finds">' + chart.finds + '</g>';
stepsBuild({ stage: testStage, rm: false, resize() {}, joinedTop: () => false });
tlBuild(testTl, { jump() {}, scrub() {} }, false);
findsBuild(testSvg, testPop, testSheet, testSvg.querySelector('#b-all'), false);
tripResize(1440, 900, 120); JOURNEY.set(mapP);
const dummy=()=>new TestNode();tripBuild({svg:testSvg,cam:dummy(),sea:dummy(),fill:dummy(),detail:testSvg.querySelector('#b-all'),finds:dummy(),coastG:dummy(),done:dummy(),mini:dummy(),caption:dummy(),cue:dummy()});
for(const k of [0,1,0]){const st=tripState(mapP);tripFocus(st,FINDS[0].view,k);tripApply(st);for(const selector of ['.map-tier1','.map-subs']){const el=testSvg.querySelector(selector),rows=el.querySelectorAll('.label-anchor');assert.ok(!el.style.opacity,'the group itself never fades: the fade rides on each label (cloud review of part 10b)');assert.equal(el.style.visibility,k?'hidden':'visible');assert.ok(rows.length>0);if(k)for(const row of rows)assert.equal(Number(row.style.opacity),0);else for(const row of rows)assert.notEqual(row.style.opacity,'0.000');}}
// The wayfinder and the all-found chart keep the names, also when one takes over straight from a find that hid them.
for(const id of ['wayfinder','all-found']){const other=tripState(mapP);tripFocus(other,FINDS[0].view,1);other.focusId='ravens';tripApply(other);assert.equal(testSvg.querySelector('.map-tier1').style.visibility,'hidden');const st=tripState(mapP);tripFocus(st,FINDS[0].view,1);st.focusId=id;tripApply(st);for(const selector of ['.map-tier1','.map-subs']){const el=testSvg.querySelector(selector);assert.equal(el.style.visibility,'visible',id+' keeps '+selector);for(const row of el.querySelectorAll('.label-anchor'))assert.notEqual(row.style.opacity,'0.000',id+' keeps every name');}}
{const st=tripState(mapP);tripApply(st);}
console.log('ok: D2 tier-1 and sub-line labels fade to exact zero at find focus and return (the fade rides on each label, the groups only hide); the wayfinder and all-found keep them');
let fadeWrites=0;for(const selector of ['.map-tier1','.map-subs']){const el=testSvg.querySelector(selector);el.style=new Proxy(el.style,{set(o,k,v){if(k==='opacity'||k==='visibility')fadeWrites++;o[k]=v;return true;}});}
for(const k of [.0001,.4,1,.3999,0,0]){const st=tripState(mapP);st.focusK=k;tripApply(st);}assert.equal(fadeWrites,4,'focus fade ignores sub-.01 changes, writes no still frame and snaps both endpoints (visibility only, never group opacity)');
let testClock = 1, testObserve = null;
async function tick(seconds) {
  const frames = Math.ceil(seconds / 0.016);
  for (let i = 0; i < frames; i++) {
    testClock += seconds / frames; const P = stepsFrame(testClock * 1000), st = tripState(P), focus = stepsFocusNow();
    if (focus) tripFocus(st, focus.view, focus.k);
    testInFrame = true; try { findsFrame(testClock, st); testObserve?.(st); } finally { testInFrame = false; }
    await Promise.resolve();
  }
}
function key(id, value = 'Enter') { testSvg.querySelector('#f-' + id).dispatchEvent(new TestEvent('keydown', { key: value })); }
await tick(0.1);
const fixedP = JOURNEY.P;
key('wayfinder', 'ArrowRight'); await tick(0.6);
key('wayfinder', 'ArrowRight'); key('wayfinder', 'ArrowRight'); key('wayfinder', 'ArrowRight'); await tick(0.6);
assert.equal(window.__jm.finds.state('wayfinder').unlocked, true);
key('wayfinder'); key('wayfinder'); await tick(0.6);
assert.equal(window.__jm.finds.state('wayfinder').stage, 'all-four');
for (let i = 0; i < 4; i++) { key('hoard-laurier'); await tick(1.1); }
assert.equal(window.__jm.finds.state('hoard-laurier').digs, 3); assert.equal(window.__jm.finds.state('hoard-laurier').open, true);
key('ravens'); await tick(4.1); assert.equal(window.__jm.finds.state('ravens').tally, 1);
key('ravens'); await tick(4.1); assert.equal(window.__jm.finds.state('ravens').stage, 'reel'); await tick(5.9); assert.equal(window.__jm.finds.state('ravens').stage, 'reel'); mediaProgress(testSheet); mediaEnd(testSheet); await tick(.6); assert.equal(window.__jm.finds.state('ravens').stage, 'rest');
const serpentState = () => window.__jm.finds.state('serpent');
// COMB-Q: the first press focuses, four revisions return a named file, the fifth ships (COMB-R, 2026-11-27).
assert.equal(serpentState().stage,'ready'); key('serpent'); await tick(2); assert.equal(serpentState().pokes,0);
for (const filename of ['final_v2.pdf','final_v2_FINAL.pdf','final_v3_FINAL.pdf','final_v3_FINAL_real.pdf']) { key('serpent'); await tick(4.5); assert.equal(serpentState().fileName,filename); assert.equal(serpentState().stage,'ready'); }
key('serpent'); await tick(1); assert.equal(serpentState().stage,'asleep'); assert.equal(serpentState().openAmount,1); assert.equal(serpentState().stamped,true);
assert.equal(testSvg.querySelector('.jg-eye').getAttribute('opacity'),'0'); assert.equal(testSvg.querySelector('.jg-shut').getAttribute('opacity'),'1'); // 2026-12-04, CRIT37-SIDEWAYS: Dan's content replaced the placeholder this asserted.
assert.equal(FD.popOwner,null); assert.equal(FD.say.textContent,FIND_COPY.serpentShippedHint); assert.equal(FD.say.getAttribute('role'),'status');
assert.equal([...FD.found].filter(id=>id==='serpent').length,1);
key('serpent'); await tick(1); assert.equal(serpentState().stage,'ready'); assert.equal(serpentState().round,1); assert.equal(serpentState().fileName,'final.mp4'); assert.equal(serpentState().openAmount,0);
for(let i=0;i<5;i++){key('serpent');await tick(4.5);}assert.equal(serpentState().stage,'asleep');
const eagle=testSvg.querySelector('.yg-eagle'), eagleRest=eagle.getAttribute('transform'); FD.list.ash.hear();await tick(1);assert.notEqual(eagle.getAttribute('transform'),eagleRest);assert.equal(FD.list.ash.playing,true);await tick(1.8);assert.equal(eagle.getAttribute('transform'),eagleRest);
console.log('ok: revision names, no shipped popup and live announcement, open loop, next file and one found count; eagle returns to perch');
for (let i = 0; i < 3; i++) { key('beacon'); await tick(1.9); }
assert.equal(window.__jm.finds.state('beacon').fire, 3);
key('runestone'); await tick(5);
assert.equal(window.__jm.finds.state('runestone').read, true); assert.equal(window.__jm.finds.state('runestone').controls, true);
assert.equal(JOURNEY.P, fixedP); assert.equal(JOURNEY.focus, 'runestone');
const copyState = window.__jm.finds.state('runestone'); copyState.rubbed[0] = false; assert.equal(window.__jm.finds.state('runestone').rubbed[0], true);
const beforeBack = JOURNEY.P; JOURNEY.back(); assert.equal(JOURNEY.P, beforeBack); assert.equal(JOURNEY.focus, null); await tick(0.7); assert.equal(stepsFocusNow(), null);
assert.equal(stepsFocus('horn', FIND_PLAY.focus.wide), true); await tick(0.8); assert.equal(JOURNEY.P, beforeBack); stepsRelease(); await tick(0.6);
assert.equal(window.__jm.finds.found().length, 6);
JOURNEY.set(mapP); await tick(0.1); key('ravens'); await tick(0.9); JOURNEY.back(); await tick(3.5); assert.equal(FD.popOwner, null); assert.equal(window.__jm.finds.state('ravens').tally, 1);
JOURNEY.set(0); assert.equal(stepsFocus('horn', FIND_PLAY.focus.wide), false); JOURNEY.set(mapP);
JOURNEY.go('lennard'); assert.equal(stepsFocus('horn', FIND_PLAY.focus.wide), false); await tick(0.7); JOURNEY.set(mapP);
console.log('ok: recording DOM runs six Part A plays, kept state, all-four unlock, reel, chase, three notes, rubbing, copied review state and Back focus rules; no NaN attributes or frame layout reads');
JOURNEY.set(mapP); await tick(0.1);
assert.equal(FD.found.has('hammer'), false); key('hammer'); await tick(1.2);
assert.equal(FD.sheetOwner.id, 'hammer'); assert.equal(FD.found.has('hammer'), true);
// 2026-12-04, CRIT37-SIDEWAYS: Dan's content replaced the placeholder this asserted.
assert.equal(testSheet.querySelector('.find-slot'),null);assert.ok(testSheet.querySelector('.hm-card').recordedHTML.includes('<p class="pop-t">'+fEsc(FIND_COPY.hammerFact)+'</p>')); assert.ok(document.activeElement === testSheet.querySelector('.hm-start'), 'focus remains on the expected control');
for (const k of [' ', 'Enter']) { const e = new TestEvent('keydown', { key: k }); testSheet.querySelector('.hm-start').dispatchEvent(e); assert.ok(!e.defaultPrevented, 'button activation stays native'); assert.equal(e.stopped, true); }
testSheet.querySelector('.hm-start').dispatchEvent(new TestEvent('click')); await tick(0.2);
const hammerFind = FD.list.hammer, game = hammerFind.game, field = testSheet.querySelector('.hm-canvas'), hammerP = JOURNEY.P;
assert.ok(document.activeElement === field, 'focus remains on the expected control'); assert.equal(field.getAttribute('tabindex'), '0'); assert.equal(field.getAttribute('role'), 'img'); assert.ok(field.getAttribute('aria-label').includes('T'));
for (const k of ['ArrowLeft', 'ArrowRight', 'a', 'd', ' ', 'ArrowUp', 'w', 'p', 'p', 't', '1', '2', '3', '0', '+', '-', '=', 'PageDown', 'Home', 'End', 'ArrowDown']) {
  const e = new TestEvent('keydown', { key: k }); field.dispatchEvent(e); assert.equal(e.defaultPrevented, true, `hammer key ${k} default`); assert.equal(e.stopped, true, `hammer key ${k} propagation`);
  field.dispatchEvent(new TestEvent('keyup', { key: k })); assert.equal(JOURNEY.P, hammerP);
}
assert.equal(hammerFind.auto, true); assert.equal(testSheet.querySelector('.hm-auto').getAttribute('aria-pressed'), 'true');
await tick(0.2); assert.ok(game.throwId > 0); assert.ok(field.context.commands > 0);
const shieldCell=game.cells.find(c=>c.live),cellGlyph=hammerFind.wallCells[game.cells.indexOf(shieldCell)];
assert.ok(field.context.strokePaths.some(p=>p.includes(cellGlyph)));field.context.strokePaths.length=0;shieldCell.live=false;await tick(.016);assert.ok(field.context.strokePaths.every(p=>!p.includes(cellGlyph)),'B7: destroyed cell removes its complete rim and boss');shieldCell.live=true;
const sprites = hammerFind.sprites; closeSheet(); assert.equal(FD.sheetClosing, true); const heldTime = game.time; await tick(0.25); assert.equal(game.paused, true); assert.equal(game.time, heldTime);
key('hammer'); assert.equal(hammerFind.game, game); assert.equal(hammerFind.sprites, sprites); assert.ok(testSheet.querySelector('.hm-resume'));
const resumeHammer = () => testSheet.querySelector('.hm-resume').dispatchEvent(new TestEvent('click'));
resumeHammer(); testWindow.dispatchEvent(new TestEvent('blur')); assert.equal(game.paused, true);
resumeHammer(); testDocument.hidden = true; testDocument.dispatchEvent(new TestEvent('visibilitychange')); assert.equal(game.paused, true); testDocument.hidden = false;
resumeHammer(); bodyNode.focus(); testSheet.querySelector('.hm-canvas').dispatchEvent(new TestEvent('focusout', { relatedTarget: bodyNode })); await new Promise(r => setTimeout(r, 0)); assert.equal(game.paused, true);
// Chrome and Edge also send focusout when the pressed button is removed (Start, a rune, Resume); focus that ends inside the sheet does not pause.
resumeHammer(); testSheet.querySelector('.hm-canvas').focus(); testSheet.querySelector('.hm-canvas').dispatchEvent(new TestEvent('focusout', { relatedTarget: null })); await new Promise(r => setTimeout(r, 0)); assert.equal(game.paused, false);
// A cleared formation opens three named, keyboard-pickable rune buttons and focuses the first.
game.foes.forEach(f => f.live = false); game.count = 0; await tick(0.1);
const runeButtons = testSheet.querySelectorAll('.hm-rune'); assert.equal(runeButtons.length, 3); assert.ok(document.activeElement === runeButtons[0], 'focus remains on the expected control');
runeButtons.forEach((b, i) => assert.ok(b.getAttribute('aria-label').startsWith(`${i + 1}.`)));
runeButtons[0].dispatchEvent(new TestEvent('keydown', { key: '1' })); assert.equal(game.wave, 2); assert.ok(document.activeElement === testSheet.querySelector('.hm-canvas'), 'focus remains on the expected control');
// Pointer input follows at the configured maximum speed, never jumps, and holds throw.
const playCanvas = testSheet.querySelector('.hm-canvas'), xBefore = game.x;
playCanvas.dispatchEvent(new TestEvent('pointerdown', { pointerType: 'touch', pointerId: 8, clientX: 265 })); await tick(0.05); assert.ok(Math.abs(game.x - xBefore) <= HAMMER.glove.follow * 0.05 + 1e-6); assert.equal(hammerFind.held, true);
playCanvas.dispatchEvent(new TestEvent('pointercancel', { pointerId: 8 })); assert.equal(hammerFind.held, false);
// Force a finished run to exercise the end-slot and storage write in the recording DOM.
Object.assign(game, { phase: 'end', reason: 'hearts', silver: 123, version: game.version + 1 }); game.events.end++; await tick(0.05);
assert.ok(testSheet.querySelector('.hm-end-close')); // 2026-12-04, CRIT37-SIDEWAYS: Dan's content replaced the placeholder this asserted.
assert.equal(testSheet.querySelector('.find-slot'),null);assert.ok(testSheet.querySelector('.hm-card').recordedHTML.includes('<p class="pop-t">'+fEsc(FIND_COPY.hammerFact)+'</p>')); assert.equal(hammerFind.best, 123);
assert.equal(hammerBestRead(123), 123); assert.equal(hammerBestWrite(111, 123), 123); assert.ok(storageReads > 0 && storageWrites > 0);
testSheet.querySelector('.hm-new').dispatchEvent(new TestEvent('click')); assert.equal(hammerFind.game.wave, 1); assert.notEqual(hammerFind.game.seed, game.seed);
testSheet.querySelector('.hm-canvas').dispatchEvent(new TestEvent('keydown', { key: 'Escape' })); await tick(.25); assert.ok(FD.sheetOwner === null); assert.equal(hammerFind.game.paused, true);
assert.ok(HAMMER.ui.w + FIND_PLAY.kit.sheet.edge * 2 <= 390); assert.ok(HAMMER.ui.h + FIND_PLAY.kit.sheet.edge * 2 <= 664);
console.log('ok: hammer press/found/sheet; start/end fact; real button/rune focus; every game/explore key isolated, P unchanged; auto throwing; pointer speed; close/blur/hidden/focusout pause; resume/new seed; cached sprites; throwing storage reads/writes survive');
const autoState = tripState(mapP); autoState.trav = [154, 436]; findsFrame(testClock + 0.01, autoState); await Promise.resolve(); assert.ok(!FD.found.has('mist'));
key('mist'); key('mist'); key('mist'); await tick(2); assert.equal(window.__jm.finds.state('mist').lifted, true); assert.equal(window.__jm.finds.state('mist').stage, 'lifted');
// 2026-12-07, NOTES-1207B N7: the horn reaches twelve finds with Toronto (was eleven).
key('horn'); assert.equal(window.__jm.finds.state('horn').up, 1); key('horn'); await tick(5.5); assert.equal(window.__jm.finds.state('horn').heard.length, 12); assert.equal(window.__jm.finds.state('horn').up, 0);
// COMB-T, 2026-11-27: six place leaves replace the Norns and star batches.
for(let i=0;i<6;i++){key('ash');await tick(2.4);assert.equal(window.__jm.finds.state('ash').presses,i+1);assert.ok(testPop.recordedHTML.includes(STOPS[i].label.t));}
assert.equal(window.__jm.finds.state('ash').kept,true);
const shipOuter = testSvg.querySelector('.ls-ship'), shipTransform = shipOuter.getAttribute('transform');
for (let i = 0; i < 3; i++) { key('longship'); await tick(1); }
assert.equal(window.__jm.finds.state('longship').pennant, true); assert.equal(window.__jm.finds.state('longship').lamp, true); assert.equal(shipOuter.getAttribute('transform'), shipTransform);
// 2026-12-07, NOTES-1207B N7: Toronto lights where it stands: Enter counts it and leaves the camera alone, its windows are
// on once the scatter ends, and a second press sends the ripple through the towers.
{ const focus = JOURNEY.focus, lights = [...testSvg.querySelectorAll('#f-toronto .tc-w')]; key('toronto'); await tick(1.5);
  assert.equal(window.__jm.finds.state('toronto').lit, true); assert.equal(JOURNEY.focus, focus); assert.ok(lights.length > 100 && lights.every(w => +w.getAttribute('opacity') >= FIND_PLAY.toronto.flicker.low), 'Toronto: every window on');
  assert.equal(testSvg.querySelector('#f-toronto .tc-glow').getAttribute('opacity'), '1'); key('toronto'); assert.equal(window.__jm.finds.state('toronto').playing, true); await tick(1); }
// 2026-12-06, NOTES-1206 N3: the recording DOM retains markup, so pin both visible icon numbers and the full spoken count.
function assertFullCount(node) {
  const chests=FD.list.hoards.items.filter(h=>h.open).length;
  assert.equal(node.querySelectorAll('.tl-count-group').length,2);
  // 2026-12-07, NOTES-1207B N7: twelve finds with Toronto (was 11/11 and "All 11 found.").
  assert.ok(node.recordedHTML.includes('>12/12</span>'));
  assert.ok(node.recordedHTML.includes('>'+chests+'/5</span>'));
  assert.equal(TL.say.textContent,'All 12 found. '+(chests===5?'All 5 chests found.':chests+' of 5 chests found.'));
}
await tick(8); assert.equal(window.__jm.finds.found().length, 12); assert.equal(FD.landed, 12); assertFullCount(testTl.querySelector('.tl-count')); assert.equal(FD.all.done, false); stepsRelease(); closePop(); await tick(.3); assert.equal(FD.all.done, true);
// 2026-12-22: the lap puts up one canvas over the map, hidden from screen readers, draws it on every frame and takes it down.
// 2026-12-23: a lap is about ten seconds long now, so it is waited for longer below.
const testComet = testStage.querySelectorAll('.comet'), testCometDraws = testComet[0]?.context.commands; assert.equal(testComet.length, 1); assert.equal(testComet[0].getAttribute('aria-hidden'), 'true'); assert.ok(FD.all.playing);
assert.equal(testSvg.querySelector('#finds').children.at(-1).id, 'f-bits'); assert.equal(testSvg.querySelector('#hn-rings').getAttribute('pointer-events'), 'none'); assert.equal(testSvg.querySelector('.ash-effects').getAttribute('pointer-events'), 'none');
JOURNEY.set(mapP); await tick(0.2); key('horn'); key('horn'); await tick(0.7); assert.deepEqual(stepsFocusNow().view, FIND_PLAY.focus.wide); JOURNEY.back(); await tick(5); assert.equal(JOURNEY.focus, null);
await tick(4.5); assert.ok(testComet[0].context.commands > testCometDraws, 'the comet is drawn'); assert.equal(testStage.querySelectorAll('.comet').length, 0, 'the comet leaves with its lap'); assert.equal(FD.all.busy(), false); assert.equal(+testSvg.querySelector('rect[x="18"][y="18"]').getAttribute('stroke-opacity'), FIND_PLAY.all.frameAlpha);
key('horn'); closePop(); testSvg.querySelector('#f-horn').dispatchEvent(new TestEvent('pointerdown', { pointerId: 1 })); await tick(0.6); assert.equal(window.__jm.finds.state('horn').stage, 'sounding'); testSvg.querySelector('#f-horn').dispatchEvent(new TestEvent('pointerup')); JOURNEY.back(); await tick(5);
console.log('ok: traveller wipes without finding; three mist thirds; all twelve hear timed horn; hold sounds, wide view and release; six place leaves/pop; ship pennant/lamp; Toronto lit in place and its ripple; all-twelve landing/count/frame; overlays do not take pointers');

// C2 uses the actual SVG path points and transforms, with a fake clock and no layout engine.
const rig = RAVEN_RIG, ravenFind = FINDS.find(f => f.id === 'ravens'), savedRavens = FD.list.ravens, savedHoards = FD.list.hoards;
const mul = (a,b) => [a[0]*b[0]+a[2]*b[1],a[1]*b[0]+a[3]*b[1],a[0]*b[2]+a[2]*b[3],a[1]*b[2]+a[3]*b[3],a[0]*b[4]+a[2]*b[5]+a[4],a[1]*b[4]+a[3]*b[5]+a[5]];
const identity = [1,0,0,1,0,0], tx = (x,y=0)=>[1,0,0,1,x,y], point = (a,p)=>[a[0]*p[0]+a[2]*p[1]+a[4],a[1]*p[0]+a[3]*p[1]+a[5]];
const matrix = text => {
  let m=identity;
  for(const a of (text||'').matchAll(/(translate|rotate|scale|matrix)\(([^)]+)\)/g)) {
    const n=a[2].trim().split(/[ ,]+/).map(Number);let q;
    if(a[1]==='translate')q=tx(...n);
    if(a[1]==='scale')q=[n[0],0,0,n[1]??n[0],0,0];
    if(a[1]==='matrix')q=n;
    if(a[1]==='rotate'){const r=n[0]*Math.PI/180,c=Math.cos(r),s=Math.sin(r);q=[c,s,-s,c,0,0];if(n.length===3)q=mul(mul(tx(n[1],n[2]),q),tx(-n[1],-n[2]));}
    m=mul(m,q);
  }return m;
};
const pathCache = new Map();
function pathPoints(path) {
  if(pathCache.has(path))return pathCache.get(path);
  const tok=path.match(/[a-zA-Z]|[-+]?(?:\d*\.)?\d+(?:e[-+]?\d+)?/g),points=[];let i=0,cmd='',p=[0,0],home=p;
  const num=()=>Number(tok[i++]),pair=rel=>{const q=[num(),num()];return rel?q.map((v,k)=>v+p[k]):q;};
  while(i<tok.length){if(/[a-zA-Z]/.test(tok[i]))cmd=tok[i++];const rel=cmd===cmd.toLowerCase(),c=cmd.toUpperCase(),start=p.slice();
    if(c==='Z'){p=home.slice();points.push(p);cmd='';continue;}
    if(c==='M'||c==='L'){p=pair(rel);if(c==='M'){home=p.slice();cmd=rel?'l':'L';}points.push(p);}
    else if(c==='H'){p=[num()+(rel?p[0]:0),p[1]];points.push(p);}
    else if(c==='V'){p=[p[0],num()+(rel?p[1]:0)];points.push(p);}
    else if(c==='Q'||c==='C'){const a=pair(rel),b=c==='C'?pair(rel):null,end=pair(rel);for(let j=1;j<=24;j++){const t=j/24;points.push(start.map((v,k)=>c==='C'?(1-t)**3*v+3*(1-t)**2*t*a[k]+3*(1-t)*t*t*b[k]+t**3*end[k]:(1-t)**2*v+2*(1-t)*t*a[k]+t*t*end[k]));}p=end;}
    else throw Error('unexpected rig path command '+cmd);
  }pathCache.set(path,points);return points;
}
const birdPoints = (b, unturned=false) => b.g.querySelectorAll('path').flatMap(node=>{
  if(node.closest('.rv-item'))return [];
  let m=identity;
  for(let n=node;n&&n!==b.g.parentElement;n=n.parentElement){const a=n===b.g&&unturned?tx(...b.xy):matrix(n.getAttribute('transform'));m=mul(a,m);}
  return pathPoints(node.getAttribute('d')).map(p=>point(m,p));
});
const boxOf = p => [Math.min(...p.map(p=>p[0])),Math.min(...p.map(p=>p[1])),Math.max(...p.map(p=>p[0])),Math.max(...p.map(p=>p[1]))];
const overlap = (a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
const transformText = b=>b.g.getAttribute('transform');
const tracks = [], ravenGate = { gap: Infinity, step: 0 }, partFade = b => [b.g, ...b.g.querySelectorAll('*')].filter(n => !n.closest('.rv-item')).map(n => (n.getAttribute('opacity') ?? '') + (n.style.opacity ?? '')).join('');
for(const [w,h] of [[1440,900],[390,844]]) {
  closePop();closeSheet(true);JOURNEY.set(mapP);tripResize(w,h,w>640?120:96);globalThis.innerWidth=w;globalThis.innerHeight=h;
  const surface=new TestNode('svg');surface.innerHTML='<g id="finds">'+chart.finds+'</g>';
  const rv=FD.list.ravens=findRavens(surface), hd=FD.list.hoards=findHoards(surface);
  const pressFind=id=>surface.querySelector('#f-'+id).dispatchEvent(new TestEvent('keydown',{key:'Enter'}));
  // The tree is drawn before both birds and every filled part of a bird is opaque, so a bird in front of a bough hides it.
  assert.deepEqual(surface.querySelectorAll('#f-ravens .rv-tree, #f-ravens .rv-a, #f-ravens .rv-b').map(n=>n.className),['rv-tree','rv-a','rv-b'],'tree drawn before the birds');
  for(const b of rv.birds)for(const sel of ['.rv-body > path','.rv-far > path','.rv-near > path','.rv-head > path']){const fills=b.g.querySelectorAll(sel).filter(n=>!n.matches('.l')&&!n.matches('.t'));assert.ok(fills.length&&fills.every(n=>n.matches('.g')||n.matches('.o')),'opaque raven part '+sel);}
  await tick(.1);stepsFocus('ravens',ravenFind.view);pressFind('ravens');pressFind('ravens');
  assert.equal(rv.queued,true);await tick(.2);assert.equal(rv.stage,'rest');assert.equal(findReady('ravens'),false);
  const snapshots=[],featherTracks=new Map(),wingBox=boxOf(pathPoints(rig.WING)),wingScale=FIND_PLAY.raven.scale*FIND_PLAY.raven.birdScale;
  testObserve=st=>{
    snapshots.push({t:testClock,stage:rv.stage,cam:{...st.cam},birds:rv.birds.map(b=>({mode:b.mode,xy:b.xy.slice(),mirror:b.mirror,rotate:b.rotate,pose:structuredClone(b.pose),landTs:b.landTs,text:transformText(b),fade:partFade(b),points:birdPoints(b),local:birdPoints(b,true).map(p=>[p[0]-b.xy[0],p[1]-b.xy[1]])}))});
    for(const bit of FD.bits.filter(b=>b.live&&b.kind==='feather')){
      const points=pathPoints(bit.el.getAttribute('d')).map(p=>point(matrix(bit.el.getAttribute('transform')),p)),box=boxOf(points),owner=bit.x<ravenFind.x?0:1,other=boxOf(birdPoints(rv.birds[1-owner])).map((v,i)=>v*FIND_PLAY.raven.scale+(i%2?ravenFind.y:ravenFind.x));
      const track=featherTracks.get(bit.serial)||[];if(track.length)assert.ok(bit.y>track.at(-1).y,'quill drifts down every frame');
      else assert.ok((bit.x-ravenFind.x-rv.birds[owner].xy[0]*FIND_PLAY.raven.scale)*rv.birds[owner].side<0,'quill starts behind the bird');
      // Compare each dimension with the same rig wing opened at its uniform map scale.
      assert.ok(box[2]-box[0]<=(wingBox[2]-wingBox[0])*wingScale/3&&box[3]-box[1]<=(wingBox[3]-wingBox[1])*wingScale/3,'quill is at most a third of an open wing box');
      assert.ok(!overlap(box,other),'quill never overlaps the other bird');assert.ok(bit.life<=.8&&bit.age<.8);
      track.push({y:bit.y,t:testClock,age:bit.age});featherTracks.set(bit.serial,track);
    }
  };
  await tick(4.3);assert.equal(rv.tally,1);assert.equal(rv.thoughts,1);assert.equal(rv.stage,'rest');assert.equal(FD.popOwner,rv);
  const bRest=transformText(rv.birds[1]), land0=rv.birds[0].landTs;
  assert.ok(snapshots.filter(s=>['flight','landing'].includes(s.stage)).every(s=>s.birds[1].text===bRest));assert.equal(rv.birds[1].landTs,-Infinity);
  pressFind('ravens');assert.equal(FD.popOwner,null);await tick(3.6);assert.equal(rv.stage,'reel');assert.equal(rv.birds[0].landTs,land0);
  assert.equal(Number(rv.birds[1].item.getAttribute('opacity')),1,'Muninn keeps its frame while its reel is open');assert.equal(Number(rv.birds[0].item.getAttribute('opacity')),0,'Huginn\'s old strip stays faded while the reel is open');
  const aRest=transformText(rv.birds[0]), aHead=rv.birds[0].head.getAttribute('transform');await tick(1);
  assert.equal(transformText(rv.birds[0]),aRest);assert.notEqual(rv.birds[0].head.getAttribute('transform'),aHead,'resting head remains live during reel');
  assert.ok(document.documentElement.classList.contains('jm-sheet-open'));await tick(5);assert.equal(rv.stage,'reel');mediaEnd(testSheet);await tick(.6);
  assert.ok(snapshots.filter(s=>s.stage==='reel').every(s=>s.birds[0].text===aRest),'other bird stays perched for the whole reel');
  assert.equal(rv.stage,'rest');assert.ok(!document.documentElement.classList.contains('jm-sheet-open'));await tick(.3);
  const thoughtBefore=rv.thoughts,tallyBefore=rv.tally;pressFind('ravens');await tick(.5);FD.overlayEpoch++;await tick(3);
  assert.equal(rv.thoughts,thoughtBefore);assert.equal(rv.tally,tallyBefore);assert.equal(FD.popOwner,null);
  rv.hear();await tick(.3);assert.equal(rv.birds[1].mode,'sit');await tick(2.2);assert.equal(rv.stage,'rest');
  assert.ok(featherTracks.size>=8,'both takeoffs and staggered hear loops shed quills');assert.ok(FD.bits.every(b=>b.kind!=='feather'||!b.live),'all takeoff quills are gone by .8 s');
  for(const track of featherTracks.values())assert.ok(track.at(-1).t-track[0].t<=.8);
  testObserve=null;
  // The near pointer is on the trunk side. Only outward bough travel is allowed, at <= 1 unit/tick.
  const shyBird=rv.birds[0], shyPath=[];
  FD.pointer=[(ravenFind.x+rig.PERCHES[0][0]*FIND_PLAY.raven.scale+2)*FD.st.cam.s+FD.st.cam.tx,(ravenFind.y+rig.PERCHES[0][1]*FIND_PLAY.raven.scale)*FD.st.cam.s+FD.st.cam.ty];FD.pointerT=testClock;
  testObserve=()=>shyPath.push(shyBird.xy.slice());await tick(.3);
  assert.equal(shyBird.shy,FIND_PLAY.raven.shy);assert.ok(shyPath.every((p,i)=>!i||p[0]<=shyPath[i-1][0]+1e-8));
  FD.pointer=[-Infinity,-Infinity];await tick(.3);testObserve=null;assert.equal(shyBird.shy,0);
  shyPath.forEach((p,i)=>{if(i)assert.ok(Math.hypot(...p.map((v,k)=>v-shyPath[i-1][k]))<=1);assert.ok(p[0]<=rig.PERCHES[0][0]+1e-8);});
  for(let i=0;i<snapshots.length;i++)for(let j=0;j<2;j++){
    const s=snapshots[i],b=s.birds[j],prev=snapshots[i-1]?.birds[j];
    if(b.mode==='sit')assert.equal(b.rotate,0,'sit is level in the same frame');
    if(prev)assert.ok(Math.abs(b.mirror-prev.mirror)<=2*1.5*.016/rig.turn+1e-6,'continuous facing '+JSON.stringify({j,mode:b.mode,prev:prev.mode,t:s.t,dt:s.t-snapshots[i-1].t,a:prev.mirror,b:b.mirror}));
    if(prev&&snapshots[i+1]?.birds[j].mode===b.mode&&snapshots[i+1].birds[j].xy[1]<prev.xy[1]-.01&&['out','back','loop'].includes(b.mode)&&Math.abs(b.mirror)>.99)assert.ok(b.rotate*b.mirror<=1e-7,'climbing beak points up '+JSON.stringify({j,mode:b.mode,rotate:b.rotate,mirror:b.mirror,dy:b.xy[1]-prev.xy[1]}));
    const ownBox=boxOf(b.points);
    // One drawing per bird: no part fades, and the bird is never stretched (only the turn narrows it).
    assert.equal(b.fade,'','raven parts never change opacity');{const sc=b.text.match(/scale\(([-\d.e]+) ([-\d.e]+)\)$/);close(Number(sc[2]),FIND_PLAY.raven.birdScale,'raven scale');assert.ok(Math.abs(Number(sc[1]))<=FIND_PLAY.raven.birdScale+1e-9);}
    // The two birds' outlines stay at least 1 rig unit apart, whatever they are doing.
    if(!j){const A=s.birds[0].points,B=s.birds[1].points,a=boxOf(A),b2=boxOf(B);if(a[0]-2<b2[2]&&a[2]+2>b2[0]&&a[1]-2<b2[3]&&a[3]+2>b2[1]){let d=Infinity;for(const p of A)for(const q of B)d=Math.min(d,Math.hypot(p[0]-q[0],p[1]-q[1]));ravenGate.gap=Math.min(ravenGate.gap,d);assert.ok(d>=1,'raven outlines '+d.toFixed(2)+' apart at '+s.birds.map(x=>x.mode).join('/'));}}
    const mapBox=ownBox.map((v,k)=>v*FIND_PLAY.raven.scale+(k%2?ravenFind.y:ravenFind.x)),serpent=FINDS.find(f=>f.id==='serpent'),hit=FIND_PLAY.serpent.hit;
    assert.ok(!overlap(mapBox,[serpent.x+hit[0],serpent.y+hit[1],serpent.x+hit[0]+hit[2],serpent.y+hit[1]+hit[3]]),'raven clears serpent hit box');
    const screen=mapBox.map((v,k)=>v*s.cam.s+(k%2?s.cam.ty:s.cam.tx));assert.ok(screen[3]<(h-(w>640?56+14+44:52)),'raven clears stepper band');
    if(b.mode==='loop')assert.ok(mapBox[1]>=serpent.y+hit[1]+hit[3]+5,'hear loop 5 units below serpent');
    // The pose moves on in small steps: no point of the drawing jumps more than 9 rig units in one frame.
    if(prev){let m=0;b.local.forEach((p,k)=>{const q=prev.local[k];if(q)m=Math.max(m,Math.hypot(p[0]-q[0],p[1]-q[1]));});ravenGate.step=Math.max(ravenGate.step,m);assert.ok(m<=9,'pose step '+m.toFixed(2)+' from '+prev.mode+' to '+b.mode);}
  }
  // Count sign changes per contiguous leg, excluding zero at the edge-on instant.
  for(let j=0;j<2;j++) {let mode='',sign=0,changes=0;for(const s of snapshots){const b=s.birds[j];if(b.mode!==mode){mode=b.mode;sign=0;changes=0;}const next=Math.sign(b.mirror);if(sign&&next&&next!==sign)changes++;if(next)sign=next;assert.ok(changes<=(mode==='loop'?2:1),'facing reversals in '+mode);}}
  for(let j=0;j<2;j++) {
    let active=false,outside=0;const flights=[];
    for(const s of snapshots){const b=s.birds[j];if(b.mode==='crouch'&&!active){active=true;outside=0;}if(!active)continue;
      const bmap=boxOf(b.points).map((v,k)=>(v*FIND_PLAY.raven.scale+(k%2?ravenFind.y:ravenFind.x))*s.cam.s+(k%2?s.cam.ty:s.cam.tx)),visible=bmap[2]>=0&&bmap[0]<=w&&bmap[3]>=0&&bmap[1]<=h;
      if(b.mode==='crouch'||b.mode==='settle')assert.ok(visible,'takeoff and landing in view');if(!visible)outside+=.016;
      if(b.mode==='setdown'){flights.push(outside);active=false;}
    }flights.forEach(time=>assert.ok(time<=1.2,'out of view for '+time));
  }
  tracks.push(w+'x'+h+': '+snapshots.length+' raven ticks');
  // Fresh chest: five rapid presses during focus cannot skip to opening.
  const chest=hd.items[0];stepsFocus(chest.id,findView(chest.id));
  for(let i=0;i<5;i++){pressFind(chest.id);await tick(.06);assert.ok(chest.digs<=1);assert.equal(chest.open,false);}
  const chestFrames=[];testObserve=()=>chestFrames.push({t:testClock,openTs:chest.openTs,digs:chest.digs,stage:chest.stage,y:chest.y,lift:chest.lift,angle:chest.lidAngle,rock:chest.rock||0,pivot:chest.pivot||0,rx:Number(chest.hole.getAttribute('rx')),rattleTs:chest.rattleTs});
  await tick(1);assert.ok(chest.digs<=2);assert.equal(chest.open,false);assert.equal(chest.digs,1);assert.equal(chest.hintLine,FIND_COPY.hoardHints[1]);
  assert.ok(chest.y-45>Number(chest.hole.getAttribute('ry')),'first lid remains buried');
  pressFind(chest.id);await tick(.4);assert.equal(chest.hintLine,FIND_COPY.hoardHints[2]);
  pressFind(chest.id);await tick(1);assert.equal(chest.stage,'out');assert.equal(chest.hintLine,FIND_COPY.hoardHints[3]);pressFind(chest.id);await tick(.75);assert.equal(chest.stage,'open');assert.equal(chest.hintLine,FIND_COPY.hoardHints[4]);
  const popup=FD.popInner;assert.equal(FD.popOwner,chest);await tick(.3);assert.equal(FD.popBody.style.opacity,1);
  assert.equal((testPop.recordedHTML.match(/Piece to come/g)||[]).length,1);
  for(let i=0;i<4;i++){pressFind(chest.id);await tick(.32);assert.equal(FD.popInner,popup);assert.equal(FD.popBody.style.opacity,1);}
  for(let i=0;i<4;i++){pressFind(chest.id);await tick(.06);assert.equal(FD.popInner,popup);assert.equal(FD.popBody.style.opacity,1);}await tick(.6);
  testObserve=null;
  for(let i=0;i<chestFrames.length;i++){
    const s=chestFrames[i],p=chestFrames[i-1];
    if(s.digs<3||['rising','rattling','out'].includes(s.stage))assert.equal(s.angle,0);
    if(s.angle>0)assert.ok(s.t>=s.rattleTs+FIND_PLAY.hoard.rattle);
    if(p)assert.ok(Math.abs(s.angle-p.angle)<=25);assert.ok(s.angle<=118+1e-8);
    if(s.digs===3&&s.stage==='rising')assert.ok(s.rx>=FIND_PLAY.hoard.half+6);
    if(s.rock){const a=s.rock*Math.PI/180;for(const x of [-30,30])assert.ok(s.y+(x-s.pivot)*Math.sin(a)<=1e-8,'bottom corner above ground');}
    if(p&&s.stage==='rising'&&p.stage==='rising'&&s.digs===p.digs){const target=FIND_PLAY.hoard.travel*(1-FIND_PLAY.hoard.lift[s.digs-1]);assert.ok(s.y<=p.y+1e-8||s.y<=target,'rise reverses only after target');assert.ok(s.y>=target-1.2);}
  }
  close(chest.lidAngle,110,'lid at rest');
  const opening=chestFrames.filter(s=>s.stage==='opening'),first=opening[0],peak=opening.reduce((a,b)=>a.angle>b.angle?a:b);assert.ok(first.angle<2,'lid starts gently');assert.ok(Math.abs(peak.t-peak.openTs-.5)<=.016,'lid peaks at .5 s');assert.ok(peak.angle-FIND_PLAY.hoard.lidRest<=8);assert.ok(FIND_PLAY.hoard.lidTime===.5);
  const clipIds=surface.querySelectorAll('clipPath').map(n=>n.id);assert.equal(new Set(clipIds).size,6);
  assert.equal(clipIds.filter(id=>id.startsWith('clip-hoard-')).length,5);assert.ok(clipIds.includes('beacon-frame'),'E3 adds only the static map-frame beam clip');
  assert.equal(surface.querySelector('#f-hoards').tabIndex,-1);assert.equal(surface.querySelector('#f-hoards').getAttribute('role'),'group');assert.equal(surface.querySelector('#f-hoards').listeners.keydown,undefined);
  const under=hd.items[1];stepsFocus(under.id,findView(under.id));await tick(.7);assert.equal(under.hintLine,FIND_COPY.hoardHints[0]);
  for(const item of hd.items)item.setCraftLit(true);await tick(.1);hd.items.filter(item=>item.digs<3).forEach(item=>{assert.equal(item.glowAlpha,0);assert.equal(Number(item.glow.getAttribute('opacity')),0);assert.equal(item.scratch.style.strokeWidth,FIND_PLAY.hoard.scratchWidth);});
  closePop();stepsRelease();await tick(.6);
}
FD.list.ravens=savedRavens;FD.list.hoards=savedHoards;tripResize(1440,900,120);globalThis.innerWidth=1440;globalThis.innerHeight=900;
console.log('ok: C2 ravens (tree drawn first, opaque birds, one drawing each, flights out of frame and back, facing, landing, reel and its kept items, epoch, shy hop, hear loop; outlines at least '+ravenGate.gap.toFixed(2)+' units apart, largest pose step '+ravenGate.step.toFixed(2)+') and chests (staged dig, rattle, back lid, craft light, hints, kept popup): '+tracks.join('; '));
console.log('ok: D2 falling quills fit one third of an open wing, stay behind takeoff/clear the other bird and expire by .8 s; 16 ms lid steps <=25 degrees, gentle start, .5 s peak, <=8 degree overshoot');

const liveAttr=new TestNode();liveAttr.setAttribute('opacity','1');let attrWrites=0;const originalSet=liveAttr.setAttribute.bind(liveAttr);liveAttr.setAttribute=(k,v)=>{attrWrites++;originalSet(k,v);};
attr(liveAttr,'opacity',1);assert.equal(attrWrites,0);originalSet('opacity','0');attr(liveAttr,'opacity',1);assert.equal(attrWrites,1,'compare against live attribute after external mutation');
let observedWrites=0;const observer=new TestMutationObserver(records=>{
  records.forEach((record,i)=>{const next=records.slice(i+1).find(r=>r.target===record.target&&r.attributeName===record.attributeName),value=next?next.oldValue:record.target.getAttribute(record.attributeName);assert.notEqual(value,record.oldValue,'same-value attribute write '+record.target.id+'/'+record.attributeName);observedWrites++;});
});observer.observe(testSvg,{attributes:true,attributeOldValue:true,subtree:true});
for(const mode of ['stop','blast'])for(let ms=0;ms<2000;ms+=16){
  const P=mode==='stop'?stopP:SEQ.find(s=>s.kind==='blast').a+SEQ.find(s=>s.kind==='blast').len*Math.min(1,ms/1600);
  testClock+=.016;findsFrame(testClock,tripState(P));await Promise.resolve();observer.callback(observer.takeRecords());
}
observer.disconnect();assert.ok(observedWrites>0);console.log('ok: D3 live attribute equality skips stale/same values; attribute MutationObserver recording rejects every redundant write over 2 s at a stop and 2 s of blast ('+observedWrites+' writes)');

// Fresh nodes for a reduced-motion visit; no browser or pixel rendering is involved.
const rmSvg = new TestNode('svg'), rmPop = new TestNode('div'), rmSheet = new TestNode('div'), rmTl = new TestNode('div');
testStage.append(rmSvg, rmPop, rmSheet, rmTl); rmSvg.innerHTML = mapDefs() + '<g id="b-all">' + chart.detail + '</g><g id="finds">' + chart.finds + '</g>';
FD.found = new Set(); FD.list = {}; FD.bits = []; FD.flights = []; FD.flight = null;
stepsBuild({ stage: testStage, rm: true, resize() {}, joinedTop: () => false }); tlBuild(rmTl, { jump() {}, scrub() {} }, true);
findsBuild(rmSvg, rmPop, rmSheet, rmSvg.querySelector('#b-all'), true);
const rmCamera = tripState(mapP).cam;
async function rmTick(seconds = 0.05) { testClock += seconds; const st = tripState(mapP); testInFrame = true; try { findsFrame(testClock, st); } finally { testInFrame = false; } await Promise.resolve(); assert.deepEqual(st.cam, rmCamera); }
const rmKey = (id, key = 'Enter') => rmSvg.querySelector('#f-' + id).dispatchEvent(new TestEvent('keydown', { key }));
await rmTick(); rmKey('wayfinder', 'ArrowRight'); await rmTick();
for (let i = 0; i < 4; i++) { rmKey('hoard-hmc1'); await rmTick(); }
assert.equal(window.__jm.finds.state('hoard-hmc1').open, true);
rmKey('ravens'); await rmTick(); assert.equal(window.__jm.finds.state('ravens').tally, 1);
rmKey('ravens'); await rmTick(); await rmTick(0.1); assert.equal(window.__jm.finds.state('ravens').stage, 'reel'); await rmTick(5.1); assert.equal(window.__jm.finds.state('ravens').stage, 'reel');
// 2026-12-04, CRIT37-SIDEWAYS: Dan's content replaced the placeholder this asserted.
const rmVideo=rmSheet.querySelector('video'),rmPlay=rmSheet.querySelector('.reel-play'),rmStill=rmSheet.querySelector('img');assert.ok(rmStill.src.endsWith('media/ob-logo-end.jpg'));assert.equal(rmPlay.hidden,false);assert.equal(rmVideo.playCalls,undefined);assert.equal(rmVideo.src,'');rmPlay.dispatchEvent(new TestEvent('click'));assert.equal(rmPlay.hidden,true);assert.equal(rmVideo.playCalls,1);mediaProgress(rmSheet,.72);mediaEnd(rmSheet);await rmTick(.6);assert.equal(window.__jm.finds.state('ravens').stage, 'rest');
{ const b = FD.list.ravens.birds[0], before = b.g.getAttribute('transform'); FD.pointer = [(ravenFind.x + rig.PERCHES[0][0] * FIND_PLAY.raven.scale + 2) * rmCamera.s + rmCamera.tx, (ravenFind.y + rig.PERCHES[0][1] * FIND_PLAY.raven.scale) * rmCamera.s + rmCamera.ty]; for (let i = 0; i < 8; i++) { FD.pointerT = testClock; await rmTick(0.05); } assert.ok(FD.list.ravens.awake, 'pointer reaches Huginn'); assert.equal(b.shy, 0, 'no shy hop under reduced motion'); assert.equal(b.g.getAttribute('transform'), before); FD.pointer = [-Infinity, -Infinity]; }
for (let i = 0; i < 6; i++) { rmKey('serpent'); await rmTick(); }
assert.equal(window.__jm.finds.state('serpent').stage, 'asleep');
assert.ok(FD.list.serpent.swells.every(s=>!s.live));assert.equal(rmSvg.querySelector('.jg-eye').getAttribute('opacity'),'0');assert.equal(FD.list.serpent.tailOut,1);
const rmActors=['.yg-eagle','.yg-wings','.yg-rat','.yg-tail'].map(s=>rmSvg.querySelector(s)), rmTransforms=rmActors.map(n=>n.getAttribute('transform'));FD.list.ash.hear();await rmTick(3);assert.deepEqual(rmActors.map(n=>n.getAttribute('transform')),rmTransforms);
console.log('ok: reduced-motion serpent swaps names and ships with no swell; no shy hop; all tree actors stay still on hear');
for (let i = 0; i < 3; i++) { rmKey('beacon'); await rmTick(); }
assert.equal(window.__jm.finds.state('beacon').fire, 3);
rmKey('runestone'); await rmTick(); assert.equal(window.__jm.finds.state('runestone').read, true);
assert.ok(FD.bits.every(b => !b.live)); assert.equal(FD.flight, null); assert.equal(stepsFocus('horn', FIND_PLAY.focus.wide), false);
console.log('ok: reduced-motion Part A plays land immediately, memory remains readable for five seconds, no live bits/flights/focus, camera unchanged');
closeSheet(); rmKey('hammer'); rmSheet.querySelector('.hm-start').dispatchEvent(new TestEvent('click')); const rmHammer = FD.list.hammer; rmHammer.hear(); await rmTick(); assert.equal(rmHammer.game.reduced, true); assert.equal(rmSvg.querySelector('.hm-spark').getAttribute('opacity'), '0'); assert.equal(rmSvg.querySelector('.hm-lift').getAttribute('transform'), 'translate(0 0)'); assert.equal(rmHammer.game.sparks.some(p => p.live), false); closeSheet(); assert.equal(rmHammer.game.paused, true);
for (let i = 0; i < 3; i++) rmKey('mist'); rmKey('horn'); rmKey('horn');
for (let i = 0; i < 3; i++) { rmKey('ash'); await rmTick(); rmKey('longship'); await rmTick(); }
// 2026-12-07, NOTES-1207B N7: under reduced motion Toronto's lights are all on in the first frame, with no ripple; twelve finds.
rmKey('toronto'); await rmTick(); assert.ok([...rmSvg.querySelectorAll('#f-toronto .tc-w')].every(w => w.getAttribute('opacity') === '1'), 'Toronto lights at once'); assert.equal(rmSvg.querySelector('#f-toronto .tc-glow').getAttribute('opacity'), '1');
rmKey('toronto'); await rmTick(); assert.equal(window.__jm.finds.state('toronto').playing, false);
assert.equal(window.__jm.finds.state('mist').lifted, true); assert.equal(window.__jm.finds.state('ash').presses, 3); assert.equal(window.__jm.finds.state('longship').pennant, true); assert.equal(window.__jm.finds.state('horn').heard.length, 12);
assert.equal(FD.landed, 12); assert.equal(FD.allPending, true); closePop(); closeSheet(); await rmTick(); assert.equal(FD.all.done, true); assertFullCount(rmTl.querySelector('.tl-count')); assert.ok(FD.bits.every(b => !b.live)); assert.equal(FD.flight, null);
console.log('ok: reduced-motion hammer plays/pauses without map sparks/tremble/hop; mist, horn, ash leaves, pennant, Toronto lights and all-twelve feedback land immediately with no bits, flights or camera change');
// Count the name's actual layout reads over a complete reveal, idle, knock and explore visit.
const nameLine = new TestNode('span'); nameLine.appendChild({ data: 'Danial Endrawes' });
let nameReads = 0, nameReason = 'resize'; const nameCounts = {};
const nameRead = () => { assert.ok(['resize', 'fonts', 'settle-end', 'explore'].includes(nameReason), 'footer name layout read from ' + nameReason); nameReads++; nameCounts[nameReason] = (nameCounts[nameReason] || 0) + 1; return { left: 0, top: 0, right: 400, bottom: 40, width: 400, height: 40 }; };
nameLine.getBoundingClientRect = nameRead;
testWindow.getComputedStyle = () => { nameRead(); return { fontSize: '30px' }; };
testDocument.createRange = () => ({ setStart() {}, setEnd() {}, getBoundingClientRect: nameRead });
footnameBuild(nameLine, false); footnameMeasure();
nameReason = 'fonts'; footnameMeasure();
for (let i = 0; i <= 100; i++) {
  nameReason = i === 100 ? 'settle-end' : 'frame';
  testInFrame = true; try { footnameReveal({ settleT: i / 100 }); footnameFrame(i * .016, .016, [0, 0]); } finally { testInFrame = false; }
  await Promise.resolve();
}
nameReason = 'knock'; nameLine.dispatchEvent(new TestEvent('pointerdown', { pointerType: 'mouse', clientX: 100 }));
for (let i = 0; i < 500; i++) { nameReason = 'idle'; footnameFrame(i * .016, .016, [0, 0]); await Promise.resolve(); }
for (let i = 0; i < 2; i++) { nameReason = 'explore'; testWindow.dispatchEvent(new TestEvent('jm-explore')); await Promise.resolve(); }
assert.equal(nameReads, ('Danial Endrawes'.length + 2) * 5);
console.log('ok: footer name layout reads ' + nameReads + ' total, only resize/fonts/settle-end/two explore boundaries; none in idle frames or knock: ' + JSON.stringify(nameCounts));
const keyTimeline = new TestNode(), keyJumps = []; tlBuild(keyTimeline, { jump: i=>keyJumps.push(i), scrub() {} }, false);
for(const key of ['Home','End']){const e=new TestEvent('keydown',{key});keyTimeline.dispatchEvent(e);assert.equal(e.defaultPrevented,true);}assert.deepEqual(keyJumps,[0,STOPS.length-1]);
console.log('ok: actual timeline Home and End handlers select first and last stops');
}
testPlays().catch(error => { console.error(error); process.exitCode = 1; });
