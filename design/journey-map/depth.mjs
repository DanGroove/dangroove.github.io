// The one layer model, plus its three render surfaces. Importing this module needs no DOM.
import { C, MAP, DEPTH, NOVA, STOPS, STEPS, CAMERA, FRAME_PERF, FINDS, FIND_PLAY } from './data.mjs';
import { BEATS } from './pace.mjs';
import { rnd, COAST_A, COAST_B, depthCloudDrawing } from './art.mjs';
import { VIEW, toScreen, smooth, lerp, clamp01, GLIDES, TRIP_EL, tripState, tripFocus, tripWorldBox } from './trip.mjs';

export const depthLift = st => Math.max(0, DEPTH.base + DEPTH.gain * (st.cam.s - VIEW.s0) / (VIEW.sT - VIEW.s0));
export const depthFactor = (st, a) => Math.max(DEPTH.minK, 1 + a * depthLift(st));
export const depthPoint = (st, p, a, look = [0, 0]) => {
  const k = depthFactor(st, a), g = toScreen(st, p), vx = st.cam.ax + look[0], vy = st.cam.ay + look[1];
  return { x: vx + (g[0] - vx) * k, y: vy + (g[1] - vy) * k, k, s: st.cam.s * k };
};
export const depthVisibility = (k, layer) => smooth(...layer.show, k) * (1 - smooth(...layer.pass, k));
export const depthCloudPass = (st, a) => 1 - smooth(...DEPTH.clouds.pass, depthFactor(st, a));
export const depthDeckAlpha = (st, a) => {
  const trip = { ...st, cam: { ...st.cam, s: st.tripS ?? st.cam.s } }, k = depthFactor(trip, a), d = DEPTH.deck;
  return d.alpha * (1 + d.boost * smooth(...d.peak, k)) * depthVisibility(k, d);
};
// The traveller's lantern: how strongly the map is dimmed around the traveller, before the rush lifts it. In the rush the
// nova canvas takes this darkness over (footer.mjs), so lifting the lantern never brightens the map under the build-up.
export const depthLantern = st => { const L = DEPTH.light; return L.on ? smooth(0, 1, st.pushT) * (1 - L.card * st.cardOpen) * lerp(1, L.visit, st.focusK ?? (st.visiting ? 1 : 0)) : 0; };
// The share of the lantern's darkness the nova canvas holds: none at rest, all of it once the rush has lifted the lantern,
// blown away with the veil at the blast.
export const depthLanternHeld = st => smooth(...DEPTH.light.rush, st.rushT) * (1 - smooth(0, NOVA.build.veilOut / STEPS.pace.blast, st.blastT));
export const depthBlastFade = st => 1 - smooth(...DEPTH.fade.blast, st.blastT) * (1 - (st.exploreK || 0));
export const depthSeaFade = st => smooth(...DEPTH.fade.sea, st.handoffT) * depthBlastFade(st);
export const depthFrameBox = (st, inner = false) => {
  const f = DEPTH.frame[inner ? 'inner' : 'outer'], a = toScreen(st, f.slice(0, 2)), b = toScreen(st, f.slice(2));
  return [a[0], a[1], b[0], b[1]];
};
export const depthFrameCovers = st => { const b = depthFrameBox(st); return b[0] <= 0 && b[1] <= 0 && b[2] >= VIEW.w && b[3] >= VIEW.h; };
export const novaRingRadius = st => lerp(NOVA.base.ringStart, Math.max(VIEW.w, VIEW.h) * NOVA.base.ringReach, 1 - (1 - st.blastT) ** 3);
export const NOVA_LIVE = { time: 0, flares: [], serial: 0 };
export const novaFlare = flare => clamp01((NOVA_LIVE.time - flare.at) / NOVA.flare.time);
export function novaPrune() { NOVA_LIVE.flares = NOVA_LIVE.flares.filter(f => f.at + NOVA.flare.time > NOVA_LIVE.time); }
export function novaPress() {
  novaPrune(); if (NOVA_LIVE.flares.length >= NOVA.flare.cap) return false;
  NOVA_LIVE.flares.push({ at: NOVA_LIVE.time, serial: ++NOVA_LIVE.serial }); return true;
}
export const novaShare = (share, cap) => Math.min(cap, NOVA_LIVE.flares.reduce((sum, f) => sum + Math.sin(Math.PI * novaFlare(f)) * share, 0));

const DP = { deep: null, air: null, sky: null, dc: null, ac: null, dpr: 1, rm: false, fine: false,
  look: [0, 0], clouds: [], birds: [], mist: [], deck: [], dust: [], waves: [], waveKey: '', sprite: null, spriteKey: '',
  lastDraw: -Infinity, wind: 0, light: null, beam: null, config: '', tuning: '', pending: false, force: true, airForce: false, airEmpty: true, mistVisible: false, cloudVisible: false, pointer: [0.5, 0.5] };
const depthCentres = [COAST_A, COAST_B].map(coast => coast.reduce((a, p) => [a[0] + p[0] / coast.length, a[1] + p[1] / coast.length], [0, 0]));
const depthRange = (range, u) => lerp(range[0], range[1], u);
const depthSamples = (list, n, seed) => { if (list.length >= n && list.seed === seed) return; const r = rnd(seed); list.length = 0; list.seed = seed; for (let i = 0; i < n; i++) list.push(Array.from({ length: 8 }, () => r())); };
// Each sky drawing owns a tight SVG viewport. Only its outer CSS transform moves.
const depthSkyWrite = (el, key, value, attribute = false) => { const text = String(value); if (attribute) { if (el.getAttribute(key) !== text) el.setAttribute(key, text); } else if (el.style[key] !== text) el.style[key] = text; };
const depthSkyObject = (name, markup) => {
  const el = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); el.dataset.sky = name; el.innerHTML = markup;
  DP.sky.appendChild(el); const b = el.getBBox();
  const object = { el, box: [b.x, b.y, b.width, b.height], scale: 0 };
  depthSkyWrite(el, 'visibility', 'hidden'); return object;
};
function depthSkyPlace(o, x, y, scale, angle, flip, alpha, hold = false, st = null) {
  depthSkyWrite(o.el, 'visibility', alpha > 0 ? 'visible' : 'hidden');
  depthSkyWrite(o.el, 'willChange', alpha > 0 && FRAME_PERF.skyLayers ? 'transform' : '');
  depthSkyWrite(o.el, 'opacity', alpha); if (alpha <= 0) return;
  const moving = st && (st.exploring ? st.exploreMoving : st.gliding), ratio = scale / o.scale;
  const lo = moving ? FRAME_PERF.skyMin : FRAME_PERF.scaleMin, hi = moving ? FRAME_PERF.skyMax : FRAME_PERF.scaleMax;
  const budget = st?.focusK > 0 ? null : st?.rasterBudget || null;
  const due = !o.scale || !hold || budget?.sky === o || (moving ? ratio < lo || ratio > hi : Math.abs(ratio-1) > 1e-6);
  // A sky object waiting for the shared slot never runs more than FRAME_PERF.slack past its hold range.
  // One never drawn yet stays hidden until its turn (below).
  const forced = due && moving && !!o.scale && (ratio < lo / FRAME_PERF.slack || ratio > hi * FRAME_PERF.slack);
  if (due && (forced || !budget || !budget.used && (!budget.sky || budget.sky === o))) {
    const rising = moving && o.lastScale && scale > o.lastScale;
    o.scale = rising ? scale / FRAME_PERF.skyMin : scale;
    const [x0, y0, w, h] = o.box, pad = 2 / o.scale;
    o.origin = [x0 - pad, y0 - pad];
    depthSkyWrite(o.el, 'viewBox', [x0-pad,y0-pad,w+2*pad,h+2*pad].join(' '), true);
    depthSkyWrite(o.el, 'width', w*o.scale+4, true); depthSkyWrite(o.el, 'height', h*o.scale+4, true);
    if (budget) budget.used = true;
  }
  o.lastScale = scale;
  if (!o.scale) { depthSkyWrite(o.el, 'visibility', 'hidden'); return; }
  const k = scale / o.scale;
  depthSkyWrite(o.el, 'transform', 'translate('+x+'px,'+y+'px) rotate('+angle+'deg) scale('+(flip*k)+','+k+') translate('+(o.origin[0]*o.scale)+'px,'+(o.origin[1]*o.scale)+'px)');
}
function depthWolfDrawing(name) {
  const w = DEPTH.drawings[name], colour = name === 'skoll' ? C.warm : C.paper, fill = name === 'skoll' ? C.ink : C.mid;
  const outline = 'fill="'+fill+'" stroke="'+colour+'" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"';
  const leg = (kind, far) => '<g class="sky-leg '+kind+'"><path '+outline+(far?' transform="'+w[far]+'"':'')+' d="'+w[kind]+'"/></g>';
  const line = (d, width, opacity) => '<path fill="none" stroke="'+colour+'" stroke-width="'+width+'" stroke-opacity="'+opacity+'" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" d="'+d+'"/>';
  return '<g class="sky-bob">'+leg('front','farFront')+leg('hind','farHind')+'<path '+outline+' d="'+w.body+'"/>'+leg('hind')+leg('front')+w.lines.map(d=>line(d,.7,.5)).join('')+w.marks.map(d=>line(d,name==='skoll'?1.1:.9,name==='skoll'?1:.85)).join('')+'<path fill="'+colour+'" d="'+w.eye+'"/></g>';
}

export function depthBootStyles() {
  document.documentElement.style.setProperty('--depth-rule', DEPTH.review.rule + 'px'); document.documentElement.style.setProperty('--depth-gap', DEPTH.review.gap + 'px');
}
export function depthBuild(...args) { for (const q of depthBuildSteps(...args)) {} }
export function * depthBuildSteps(deep, air, sky, rm) {
  Object.assign(DP, { deep, air, sky, rm, dc: deep.getContext('2d'), ac: air.getContext('2d') });
  DP.fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const media = window.matchMedia('(hover: hover) and (pointer: fine)');
  media.addEventListener('change', e => { DP.fine = e.matches; DP.force = true; });
  // D4: fade Explore.
  window.addEventListener('jm-explore',()=>{if(DP.short)DP.clouds.forEach(c=>depthCloudKeep(c,document.documentElement.classList.contains('jm-explore')?0:c.chosen));});
  yield* depthConfigureSteps();
  DP.tuning = JSON.stringify(DEPTH);
}
function depthConfigure() { for (const q of depthConfigureSteps()) {} }
function* depthConfigureSteps() {
  // Runs at build or in a configuration microtask, outside the animation callback.
  depthBootStyles();
  const key = JSON.stringify([DEPTH.clouds.list.map(c => c[3]), DEPTH.drawings, DEPTH.field.sprite, DEPTH.field.spriteMid, DEPTH.field.spriteAlpha]);
  if (key !== DP.config) {
    DP.config = key;
    DP.clouds.forEach(c => c.el.remove()); DP.birds.forEach(b => { b.el.remove(); b.lead.el.remove(); for (const o of [b.glow,b.motes]) o?.el.remove(); });
    DP.clouds = [];
    for (const [i, row] of DEPTH.clouds.list.entries()) { DP.clouds.push(depthSkyObject('cloud-'+i, depthCloudDrawing(DEPTH.drawings.clouds[row[3]-1]))); yield; }
    DP.birds = ['skoll', 'hati'].map(name => {
      const d = DEPTH.drawings[name === 'skoll' ? 'sun' : 'moon'];
      const R = DEPTH.wolves.sunR, colour = name === 'skoll' ? C.warm : C.paper;
      const markup = name === 'skoll' ? '<g transform="scale('+R/8+')"><path fill="'+C.paper+'" d="'+d.disc+'"/><path fill="'+C.warm+'" d="'+d.rays+'"/></g>' : '<path class="sky-crescent" transform="scale('+R/9+')" fill="'+C.paper+'" d="'+d.crescent+'"/>';
      const lead = depthSkyObject(name === 'skoll' ? 'sun' : 'moon', markup), b = depthSkyObject(name, depthWolfDrawing(name));
      // Fixed bounds include every gallop pose and bob, without a per-frame bbox read.
      b.box = [-75, -50, 135, 100]; b.name = name; b.lead = lead; lead.box = [-40,-40,80,80];
      const element = (kind, background) => { const el = document.createElement('div'); el.className='sky-'+kind; el.dataset.sky=name+'-'+kind; el.style.background=background; DP.sky.appendChild(el); return {el}; };
      b.glow = element('glow', 'radial-gradient(circle,'+colour+(name==='skoll'?'4D':'29')+',transparent 70%)');
      b.glow.el.style.width=b.glow.el.style.height=(R*14)+'px';
      DP.sky.insertBefore(b.glow.el, lead.el);
      b.motes=depthSkyObject(name+'-motes',Array.from({length:10},(_,i)=>'<circle r="'+(i%3?1.1:1.7)+'" fill="'+(name==='skoll'?(i%2?C.warm:DEPTH.wolves.spark):C.paper)+'" opacity="0"/>').join('')); b.motes.box=[-30,-85,180,115]; b.particles=[...b.motes.el.children].map((el,i)=>({el,i,born:-Infinity})); b.emitted=-Infinity;
      b.legs = [...b.el.querySelectorAll('.sky-leg')]; b.bob = b.el.querySelector('.sky-bob'); return b;
    });
    DP.force = true;
  }
  const f = DEPTH.field, spriteKey = JSON.stringify([f.sprite, f.spriteMid, f.spriteAlpha, C.paper]);
  if (spriteKey !== DP.spriteKey) {
    DP.spriteKey = spriteKey; DP.sprite = document.createElement('canvas'); DP.sprite.width = DP.sprite.height = f.sprite;
    const c = DP.sprite.getContext('2d'), r = f.sprite / 2, g = c.createRadialGradient(r, r, 0, r, r, r);
    g.addColorStop(0, C.paper); g.addColorStop(f.spriteMid, depthAlphaColour(C.paper, f.spriteAlpha)); g.addColorStop(1, depthAlphaColour(C.paper, 0));
    c.fillStyle = g; c.fillRect(0, 0, f.sprite, f.sprite); DP.force = true;
  }
}
export const depthAlphaColour = (colour, alpha) => colour + Math.round(clamp01(alpha) * 255).toString(16).padStart(2, '0');
export function depthResize(w, h) {
  DP.dpr = Math.min(DEPTH.dpr, window.devicePixelRatio || 1);
  DP.deep.width = Math.round(w * DP.dpr); DP.deep.height = Math.round(h * DP.dpr);
  DP.air.width = w; DP.air.height = h;
  // A5: hide whole clouds beside short columns; keep the wolves' clock.
  // D4: after labels.
  DP.short=h<=440&&w>640;
  const selected=depthCloudChoices(w,h);DP.clouds.forEach((c,i)=>{c.chosen=selected[i];depthCloudKeep(c,DP.short&&document.documentElement.classList.contains('jm-explore')?0:c.chosen);c.scale=0;});
  DP.birds.forEach(b => { b.scale = b.lead.scale = 0; });
  DP.force = true;
}
export function depthLook(dt, pointer) {
  const enabled = VIEW.depth && !DP.rm && !VIEW.phone && DP.fine;
  const target = enabled ? pointer.map(p => (p - 0.5) * 2 * DEPTH.look) : [0, 0];
  let changed = false;
  DP.look.forEach((v, i) => {
    let next = enabled ? v + (target[i] - v) * (1 - Math.exp(-dt / DEPTH.lookEase)) : 0;
    if (Math.abs(next - target[i]) < DEPTH.epsilon) next = target[i];
    changed ||= next !== v; DP.look[i] = next;
  });
  const pointerChanged = pointer.some((v, i) => v !== DP.pointer[i]); DP.pointer = pointer.slice();
  return { look: DP.look, changed, fine: enabled, pointerChanged };
}
export function depthInvalidate() { DP.force = true; }

// An additive hook: insert the beacon cut at the veil's existing compositing boundary.
// The beacon's beam: a third hole in the veil. b is null or { x, y, angle, half, reach, soft, steps } (map units, degrees).
export function depthBeam(b, st) {
  if (DP.light?.v > 0 && JSON.stringify(DP.beam) !== JSON.stringify(b)) {
    const old = DP.light.beam;
    const point = (p, r, a) => [p[0] + r * Math.cos(a * Math.PI / 180), p[1] + r * Math.sin(a * Math.PI / 180)];
    const origin = b && st ? toScreen(st, [b.x, b.y]) : null;
    const fast = !b || !old || origin && (Math.hypot(origin[0] - old.p[0], origin[1] - old.p[1]) > .5 || [-1, 0, 1].some(edge => {
      const a = point(origin, b.reach * st.cam.s, b.angle + edge * b.half), z = point(old.p, old.radius, old.angle + edge * old.half);
      return Math.hypot(a[0] - z[0], a[1] - z[1]) > .5;
    }));
    DP.airForce = fast || DP.airForce === 2 ? 2 : true;
  }
  DP.beam = b;
}

function depthPolygon(c, points) {
  if (points.length < 3) return;
  c.beginPath(); c.moveTo(...points[0]); points.slice(1).forEach(p => c.lineTo(...p)); c.closePath(); c.fill();
}
function depthCut(points, axis, edge, sign) {
  const out = [];
  for (let i=0;i<points.length;i++) {
    const a=points[i], b=points[(i+1)%points.length], inside=(a[axis]-edge)*sign>=0, next=(b[axis]-edge)*sign>=0;
    if (inside) out.push(a);
    if (inside!==next) { const t=(edge-a[axis])/(b[axis]-a[axis]); out.push(a.map((v,j)=>v+(b[j]-v)*t)); }
  }
  return out;
}
function depthOutside(c, polygon, b) {
  depthPolygon(c,depthCut(polygon,0,b[0],-1)); depthPolygon(c,depthCut(polygon,0,b[2],1));
  const middle=depthCut(depthCut(polygon,0,b[0],1),0,b[2],-1);
  depthPolygon(c,depthCut(middle,1,b[1],-1)); depthPolygon(c,depthCut(middle,1,b[3],1));
}
// Part 17b: the same canvas calls, without arrays per point.
function depthRing(c, points) {
  const limit=FRAME_PERF.ringBox/DP.dpr, N=points.length; let lx=points[0][0], ly=points[0][1], b0=lx, b1=ly, b2=lx, b3=ly, length=0;
  c.beginPath(); c.moveTo(lx,ly); c.lineDashOffset=0;
  for (let e=1;e<=N;e++) {
    const end=points[e%N], ex=end[0], ey=end[1], n=Math.max(1,Math.ceil(Math.hypot(ex-lx,ey-ly)/(limit*.5))), fx=lx, fy=ly;
    for(let j=1;j<=n;j++) {
      const px=fx+(ex-fx)*j/n, py=fy+(ey-fy)*j/n;
      if(Math.max(Math.max(b2,px)-Math.min(b0,px),Math.max(b3,py)-Math.min(b1,py))>limit) { c.stroke(); c.beginPath(); c.lineDashOffset=length; c.moveTo(lx,ly); b0=b2=lx; b1=b3=ly; }
      c.lineTo(px,py); length+=Math.hypot(px-lx,py-ly); lx=px; ly=py;
      b0=Math.min(b0,px); b1=Math.min(b1,py); b2=Math.max(b2,px); b3=Math.max(b3,py);
    }
  }
  c.stroke(); c.lineDashOffset=0;
}
function depthDeep(st, look) {
  const c = DP.dc, w = VIEW.w, h = VIEW.h, R = DEPTH.rings, O = DEPTH.outer;
  c.setTransform(DP.dpr, 0, 0, DP.dpr, 0, 0); c.clearRect(0, 0, w, h);
  if (R.on) {
    const b = depthFrameBox(st, true); c.save(); c.beginPath(); c.rect(b[0], b[1], b[2] - b[0], b[3] - b[1]); c.clip();
    c.strokeStyle = C[R.colour]; c.lineWidth = R.width;
    [COAST_A, COAST_B].forEach((coast, i) => R.scale.forEach((scale, j) => {
      c.globalAlpha = R.alpha[j]; c.setLineDash(j === R.scale.length - 1 ? R.dash : []); c.beginPath();
      const points=coast.map(p => { const ct=depthCentres[i], q=depthPoint(st,[ct[0]+(p[0]-ct[0])*scale,ct[1]+(p[1]-ct[1])*scale],R.a[j],look); return [q.x,q.y]; });
      if(FRAME_PERF.ringPieces) depthRing(c,points);
      else { points.forEach((p,k)=>k?c.lineTo(...p):c.moveTo(...p)); c.closePath(); c.stroke(); }
    })); c.restore();
  }
  if (!O.on) return;
  const key = JSON.stringify([O.cell, O.area, O.jitter, DEPTH.seed]);
  if (key !== DP.waveKey) {
    DP.waveKey = key; DP.waves = []; const r = rnd(DEPTH.seed), a = O.area;
    for (let y = a[1]; y < a[3]; y += O.cell[1]) for (let x = a[0]; x < a[2]; x += O.cell[0]) DP.waves.push([x + r() * O.cell[0] * O.jitter, y + r() * O.cell[1] * O.jitter, r()]);
  }
  c.save(); c.strokeStyle = C.paper; c.lineWidth = O.width; c.setLineDash([]);
  const f = DEPTH.frame.outer;
  for (const [x, y, chance] of DP.waves) {
    if (chance > O.fill || (x >= f[0] && x <= f[2] && y >= f[1] && y <= f[3])) continue;
    const g = toScreen(st, [x, y]), scale = st.cam.s, width = O.wave[2] * O.waveCount * scale;
    if (g[0] + width < 0 || g[0] > w || g[1] + Math.abs(O.wave[1]) * scale < 0 || g[1] - Math.abs(O.wave[1]) * scale > h) continue;
    const distance = Math.hypot(Math.max(f[0] - x, 0, x - f[2]), Math.max(f[1] - y, 0, y - f[3]));
    c.globalAlpha = lerp(O.alpha[0], O.alpha[1], clamp01(distance / O.fade)); c.beginPath(); c.moveTo(...g);
    for (let j = 0; j < O.waveCount; j++) c.quadraticCurveTo(g[0] + (O.wave[2] * j + O.wave[0]) * scale, g[1] + (j % 2 ? -O.wave[1] : O.wave[1]) * scale, g[0] + O.wave[2] * (j + 1) * scale, g[1]);
    c.stroke();
  }
  const b = depthFrameBox(st), geometry=FRAME_PERF.outerGeometry;
  if (geometry && depthFrameCovers(st)) { c.restore(); c.globalAlpha=1; return; }
  if (!geometry || !FRAME_PERF.rayBands) { c.save(); c.beginPath(); c.rect(0,0,w,h); c.rect(b[0],b[1],b[2]-b[0],b[3]-b[1]); c.clip('evenodd'); }
  c.globalAlpha = O.rays; c.beginPath(); const origin = toScreen(st, O.origin); c.fillStyle=C.paper;
  for (let i=0;i<O.n;i++) {
    const angle=i*Math.PI*2/O.n+O.angle, end=toScreen(st,[O.origin[0]+Math.cos(angle)*O.reach,O.origin[1]+Math.sin(angle)*O.reach]);
    if(FRAME_PERF.rayBands) {
      const dx=end[0]-origin[0],dy=end[1]-origin[1],len=Math.hypot(dx,dy),nx=-dy/len*O.width/2,ny=dx/len*O.width/2;
      const band=[[origin[0]+nx,origin[1]+ny],[end[0]+nx,end[1]+ny],[end[0]-nx,end[1]-ny],[origin[0]-nx,origin[1]-ny]];
      if(geometry) depthOutside(c,band,b); else depthPolygon(c,band);
    } else { c.moveTo(...origin); c.lineTo(...end); }
  }
  if(!FRAME_PERF.rayBands) c.stroke();
  if (!geometry || !FRAME_PERF.rayBands) c.restore();
  if (!geometry) { c.save(); c.beginPath(); c.rect(0,0,w,h); c.rect(b[0],b[1],b[2]-b[0],b[3]-b[1]); c.clip('evenodd'); }
  const U = DEPTH.dust, show = U.on * smooth(...U.show, depthLift(st));
  if (show > 0) {
    depthSamples(DP.dust, Math.max(0, Math.floor(VIEW.phone ? U.nPhone : U.n)), DEPTH.seed + 2); c.fillStyle = C.paper;
    const vx = st.cam.ax + look[0], vy = st.cam.ay + look[1];
    for (const u of DP.dust) {
      const k = depthFactor(st, depthRange(U.a, u[2])), g = toScreen(st, [u[0] * U.tile[0], u[1] * U.tile[1]]);
      const dx = U.tile[0] * st.cam.s * k, dy = U.tile[1] * st.cam.s * k, r = depthRange(U.r, u[3]);
      c.globalAlpha = depthRange(U.alpha, u[4]) * show;
      for (let x = ((vx + (g[0] - vx) * k) % dx + dx) % dx; x < w; x += dx) for (let y = ((vy + (g[1] - vy) * k) % dy + dy) % dy; y < h; y += dy) {
        if(!geometry) c.fillRect(x-r,y-r,r*2,r*2);
        else {
          const x0=x-r,y0=y-r,x1=x+r,y1=y+r,mid0=Math.max(x0,b[0]),mid1=Math.min(x1,b[2]);
          if(x0<b[0]) c.fillRect(x0,y0,Math.min(x1,b[0])-x0,y1-y0);
          if(x1>b[2]) c.fillRect(Math.max(x0,b[2]),y0,x1-Math.max(x0,b[2]),y1-y0);
          if(mid1>mid0) { if(y0<b[1]) c.fillRect(mid0,y0,mid1-mid0,Math.min(y1,b[1])-y0); if(y1>b[3]) c.fillRect(mid0,Math.max(y0,b[3]),mid1-mid0,y1-Math.max(y0,b[3])); }
        }
      }
    }
  }
  if(!geometry) c.restore();
  c.restore(); c.globalAlpha = 1;
}
const depthHole = (distance, radius, core) => radius > 0 ? 1 - clamp01((distance - core * radius) / (radius * (1 - core))) : 0;
// How much of the beam's light reaches a screen point: full at the tower, nothing at its reach, soft at each side.
const depthBeamAt = (m, x, y) => {
  if (!m || m.radius <= 0) return 0;
  const dx = x - m.p[0], dy = y - m.p[1], off = Math.abs((((Math.atan2(dy, dx) * 180 / Math.PI - m.angle) % 360) + 540) % 360 - 180);
  return (1 - clamp01(Math.hypot(dx, dy) / m.radius)) * clamp01((m.half - off) / m.soft);
};
export function lightAt(x, y) {
  const l = DP.light; if (!l) return 1;
  const a = depthHole(Math.hypot(x - l.trav[0], y - l.trav[1]), l.r, DEPTH.light.core);
  const b = l.pointer ? depthHole(Math.hypot(x - l.pointer[0], y - l.pointer[1]), l.pr, DEPTH.light.ptrCore) : 0;
  return 1 - l.vLight * (1 - DEPTH.light.amb) * (1 - Math.max(a, b, depthBeamAt(l.beam, x, y)));
}
function depthAir(st, look, pointer, fine) {
  const c = DP.ac, w = VIEW.w, h = VIEW.h, small = Math.min(w, h), L = DEPTH.light, M = DEPTH.mist, D = DEPTH.deck;
  const trav = toScreen(st, st.trav || MAP.waypoints[0]), pt = fine ? [pointer[0] * w, pointer[1] * h] : null;
  const lantern = depthLantern(st), v = lantern * (1 - smooth(...L.rush, st.rushT)), vLight = v + lantern * depthLanternHeld(st);
  const B = DP.beam, beam = B && v > 0 ? { p: toScreen(st, [B.x, B.y]), radius: B.reach * st.cam.s, angle: B.angle, half: B.half, soft: B.soft } : null;
  DP.light = { trav, pointer: pt, r: L.r * small, pr: L.ptrR * small, v, vLight, beam };
  const fields=[], empty=FRAME_PERF.airEmpty;
  const paintField=(p,rx,radius,turn,alpha)=>{c.save();c.globalAlpha=alpha;c.translate(p.x,p.y);c.rotate(turn);c.drawImage(DP.sprite,-rx,-radius,rx*2,radius*2);c.restore();};
  if(!empty || v>0) { c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h); }
  if (v > 0) {
    c.globalAlpha = v * (VIEW.phone ? L.darkPhone : L.dark); c.fillStyle = C.ink; c.fillRect(0, 0, w, h); c.globalAlpha = 1;
    c.globalCompositeOperation = 'destination-out';
    for (const [p, radius, core] of [[trav, L.r * small, L.core], [pt, L.ptrR * small, L.ptrCore]]) {
      if (!p || radius <= 0) continue;
      const g = c.createRadialGradient(...p, radius * core, ...p, radius); g.addColorStop(0, C.paper); g.addColorStop(1, depthAlphaColour(C.paper, 0));
      c.fillStyle = g; c.beginPath(); c.arc(...p, radius, 0, Math.PI * 2); c.fill();
    }
    if (beam && beam.radius > 0) {
      const g = c.createRadialGradient(...beam.p, 0, ...beam.p, beam.radius); g.addColorStop(0, C.paper); g.addColorStop(1, depthAlphaColour(C.paper, 0)); c.fillStyle = g;
      for (let i = 0; i < B.steps; i++) {
        const from = B.angle - B.half + 2 * B.half * i / B.steps, to = from + 2 * B.half / B.steps;
        c.globalAlpha = clamp01((B.half - Math.abs((from + to) / 2 - B.angle)) / B.soft);
        c.beginPath(); c.moveTo(...beam.p); c.arc(...beam.p, beam.radius, from * Math.PI / 180, to * Math.PI / 180); c.closePath(); c.fill();
      }
      c.globalAlpha = 1;
    }
    c.globalCompositeOperation = 'source-over';
  }
  const field = DEPTH.field.area, width = field[2] - field[0]; DP.mistVisible = false;
  const drawField = (list, layer, deck) => {
    const n = Math.max(0, Math.floor(VIEW.phone ? layer.nPhone : layer.n)); depthSamples(list, n, DEPTH.seed + (deck ? 1 : 0));
    if (!layer.on) return;
    for (let i = 0; i < n; i++) {
      const u = list[i], a = depthRange(layer.a, u[2]);
      const start = lerp(field[0], field[2], u[0]), x = deck ? start : field[0] + ((start - field[0] + DP.wind * (0.5 + a)) % width + width) % width;
      const p = depthPoint(st, [x, lerp(field[1], field[3], u[1])], a, look), radius = depthRange(layer.r, u[3]) * p.s, rx = radius * depthRange(layer.stretch, u[4]);
      if (p.x + rx < 0 || p.x - rx > w || p.y + rx < 0 || p.y - rx > h) continue;
      let alpha = deck ? depthDeckAlpha(st, a) * (1 - (st.focusK || 0)) : depthRange(layer.alpha, u[6]) * depthVisibility(p.k, layer);
      if (!deck) {
        const wrap = DEPTH.field.wrapFade, fade = smooth(0, wrap, x - field[0]) * (1 - smooth(width - wrap, width, x - field[0]));
        alpha *= fade * lightAt(p.x, p.y) * st.dim * (M.thin + (1 - M.thin) * smooth(...M.near, Math.hypot(p.x - trav[0], p.y - trav[1]) / small));
      }
      if (alpha <= 0) continue;
      if (!deck) DP.mistVisible = true;
      const args=[p,rx,radius,(u[5]*2-1)*M.turn,alpha]; if(empty) fields.push(args); else paintField(...args);
    }
  };
  drawField(DP.mist,M,false); drawField(DP.deck,D,true);
  if(empty) {
    if(v<=0 && (fields.length || !DP.airEmpty)) { c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w,h); }
    fields.forEach(args=>paintField(...args));
  }
  DP.airEmpty=v<=0&&!fields.length&&empty; c.globalAlpha=1;
}
function depthSky(st, look, time) {
  // Plan the visible cloud scales before tripApply chooses the next frame's raster slot.
  VIEW.skyPlan = next => {
    const moving = next.exploring ? next.exploreMoving : next.gliding || DP.skyCam && (DP.skyCam.s !== next.cam.s || DP.skyCam.tx !== next.cam.tx || DP.skyCam.ty !== next.cam.ty);
    const lo = moving ? FRAME_PERF.skyMin : FRAME_PERF.scaleMin, hi = moving ? FRAME_PERF.skyMax : FRAME_PERF.scaleMax;
    return DP.clouds.flatMap((object,i) => {
      const row = DEPTH.clouds.list[i]; if (!row) return [];
      const alpha = (object.keep??1) * DEPTH.clouds.on * smooth(...DEPTH.clouds.show,next.handoffT) * depthCloudPass(next,row[5]) * depthBlastFade(next) * next.dim;
      if (!alpha) return [];
      const scale = row[2] * depthPoint(next,row,row[5]).s, ratio = scale / object.scale;
      // Spread a rising cohort before its common deadline: ten clouds cannot all consume the same frame.
      const queuedRise = moving && object.lastScale && scale > object.lastScale && ratio > hi / Math.min(1.1,(scale/object.lastScale)**8);
      const due = !object.scale || queuedRise || (moving ? ratio < lo || ratio > hi : Math.abs(ratio-1) > 1e-6);
      return due ? [{ object, score: object.scale ? Math.max(lo/ratio,ratio/hi) : Infinity }] : [];
    });
  };
  // tripApply sets the slot (or false outside journey moves); a frame it skipped still redraws one sky object at most.
  if (st.rasterBudget === undefined) {
    const chosen = VIEW.skyPlan(st).sort((a,b)=>b.score-a.score)[0];
    st.rasterBudget = { used:false, sky:chosen?.object || null, baseForced:false };
  }
  const Cld = DEPTH.clouds, wolves = DEPTH.wolves, r = rnd(DEPTH.seed), fade = depthBlastFade(st);
  const previous = DP.skyCam, still = previous && previous.s === st.cam.s && previous.tx === st.cam.tx && previous.ty === st.cam.ty; DP.skyCam = { ...st.cam };
  DP.cloudVisible = false;
  DP.clouds.forEach((c, i) => {
    const row = Cld.list[i], sway = depthRange(Cld.sway, r()), period = depthRange(Cld.period, r()), phase = r() * Math.PI * 2;
    if (!row) { depthSkyWrite(c.el, 'visibility', 'hidden'); return; }
    const [x,y,size,drawing,flip,a] = row, p = depthPoint(st, [x+sway*Math.sin(Math.PI*2*time/period+phase),y], a, look);
    const alpha = Cld.on * smooth(...Cld.show,st.handoffT) * depthCloudPass(st,a) * fade * st.dim;
    DP.cloudVisible ||= alpha > 0;
    depthSkyPlace(c,p.x,p.y,size*p.s,0,flip,alpha*(c.keep??1),FRAME_PERF.skyLayers && !(still && c.scale !== size*p.s),st);
  });
  const delta = st.P - (DP.skyP ?? st.P); DP.skyP = st.P;
  if (delta > 1e-9) DP.skyForward = true;
  else if (delta < -1e-9) DP.skyForward = false;
  const leg = wolves.legs.find(L => st.P > GLIDES[L+1].a && st.P < GLIDES[L+1].b);
  const glide = leg === undefined ? null : GLIDES[leg+1];
  DP.birds.forEach(b => {
    const tune = wolves[b.name], active = wolves.on && !st.exploring && !st.exploreK && glide && (b.name === 'skoll' ? leg === 2 : leg === 4);
    // Full-width chase at every size (Dan, 2026-11-27).
    const window = [wolves.from,wolves.to];
    const f = glide ? clamp01(((st.P-glide.a)/(glide.b-glide.a)-window[0])/(window[1]-window[0])) : 0;
    let alpha = active && DP.skyForward ? smooth(0,wolves.ramp,f)*(1-smooth(1-wolves.ramp,1,f)) : 0;
    let place = f;
    if (alpha > 0) { b.flight = { f, alpha, time }; b.turn = null; }
    else if (active && !DP.skyForward && b.flight) { b.turn ??= time; place = b.flight.f; alpha = b.flight.alpha * (1-smooth(0,1/3,time-b.turn)); }
    else { b.flight = null; b.turn = null; }
    alpha *= depthSeaFade(st)*(1-(st.focusK||0))*st.dim;
    const s = Math.max(wolves.size[0],Math.min(wolves.size[1],VIEW.w/wolves.size[2])), ws = s*tune.k;
    const m = wolves.margin[0]*VIEW.w+wolves.margin[1]*s, edge = DEPTH.frame.outer[2]*st.cam.s+st.cam.tx+wolves.gap;
    const L = Math.max(edge,VIEW.w-wolves.maxBand*VIEW.w), blend = 0;
    const end = lerp(-m,L,blend), span = VIEW.w+m-end, height = Math.min(wolves.arcH[0]*VIEW.h,wolves.arcH[1]*span);
    const arc = u => [VIEW.w+m-span*u,wolves.yTop*VIEW.h+height*(1-Math.sin(Math.PI*u))];
    const lag = tune.lag*ws;
    const u = place-lag/span, lead = arc(place), wolf = arc(u), tx = -span, ty = -height*Math.PI*Math.cos(Math.PI*u), R=wolves.sunR*s;
    // Retire before any part of the disc or rotated wolf reaches the map labels.
    alpha *= lerp(1,smooth(L+R*2,L+R*4,lead[0]),blend);
    const angle = Math.atan2(-ty,-tx)*180/Math.PI;
    depthSkyPlace(b.lead,...lead,s,0,1,alpha,true,st);
    depthSkyPlace(b,...wolf,ws,angle,-1,alpha,true,st);
    const cssPlace = (o,scale,a) => { depthSkyWrite(o.el,'visibility',a>0?'visible':'hidden'); depthSkyWrite(o.el,'willChange',a>0?'transform':''); depthSkyWrite(o.el,'opacity',a); if(a>0)depthSkyWrite(o.el,'transform','translate('+lead[0]+'px,'+lead[1]+'px) scale('+scale+') translate(-50%,-50%)'); };
    cssPlace(b.glow,s,alpha);
    depthSkyPlace(b.motes,...wolf,ws,0,1,alpha,true,st);
    b.chase={u:place,lead,wolf,R,alpha,gap:Math.hypot(wolf[0]-lead[0],wolf[1]-lead[1])};
    if (!alpha) { b.particles.forEach(p=>depthSkyWrite(p.el,'opacity',0,true)); return; }
    if(alpha>0 && DP.skyForward && place>=.08 && place<=.75 && time-b.emitted>=1/wolves.motes) { const p=b.particles.reduce((a,z)=>a.born<z.born?a:z);p.born=time;b.emitted=time; }
    b.particles.forEach(p=>{const age=time-p.born,life=.5+(p.i%4)*.1,q=clamp01(age/life);depthSkyWrite(p.el,'opacity',alpha && q<1?(b.name==='hati'?.7:1)*(1-q):0,true);if(q<1)depthSkyWrite(p.el,'transform','translate('+(25+age*(70+p.i*3))+' '+(-10-age*(12+p.i*2))+') scale('+(1-q)+')',true);});
    const ph = time*2*Math.PI*tune.gallop, g = .5-.5*Math.cos(ph), g2 = .5-.5*Math.cos(ph-.6);
    depthSkyWrite(b.bob,'transform','translate(0 '+(-tune.bob*Math.sin(ph))+')',true);
    b.legs.forEach(el => depthSkyWrite(el,'transform',el.classList.contains('front')?'rotate('+(tune.swing*g2)+' 12.6 -2.6)':'rotate('+(-tune.swing*g)+' -19.4 -3.2)',true));
  });
}

function depthMistEntering(st, look) {
  const m = DEPTH.mist, area = DEPTH.field.area, width = area[2] - area[0], n = VIEW.phone ? m.nPhone : m.n;
  return DP.mist.some((u, i) => {
    if (i >= n) return false;
    const a = depthRange(m.a, u[2]), x = area[0] + ((u[0] * width + DP.wind * (0.5 + a)) % width + width) % width;
    const p = depthPoint(st, [x, lerp(area[1], area[3], u[1])], a, look), r = depthRange(m.r, u[3]) * depthRange(m.stretch, u[4]) * p.s;
    return depthVisibility(p.k, m) > 0 && p.x + r >= 0 && p.x - r <= VIEW.w && p.y + r >= 0 && p.y - r <= VIEW.h;
  });
}
export function depthFrame(st, time, dt, pointer, aim, moved) {
  if (!DP.deep) return;
  DP.wind += dt * DEPTH.mist.wind;
  // Part 17b: every 16th frame.
  const tuning = (DP.tuneN = (DP.tuneN || 0) + 1) & 15 && DP.tuning ? DP.tuning : JSON.stringify(DEPTH);
  if (tuning !== DP.tuning) {
    DP.tuning = tuning; DP.force = true;
    if (!DP.pending) { DP.pending = true; queueMicrotask(() => { depthConfigure(); DP.pending = false; DP.force = true; }); }
  }
  const on = !!VIEW.depth, active = on && !DP.rm, fade = depthSeaFade(st);
  DP.deep.style.opacity = on ? fade * st.dim : 0;
  DP.air.style.opacity = active ? fade : 0; const skyOpacity = active ? st.dim : 0; DP.sky.style.opacity = skyOpacity; DP.sky.classList.toggle('sky-off', skyOpacity <= 0);
  const force = DP.force; DP.force = false;
  if (on && fade > 0 && (force || moved || aim.changed)) depthDeep(st, aim.look);
  if (!active) return;
  const idle = time - DP.lastDraw >= 1 / DEPTH.idleFps;
  const mistDrifting = idle && DEPTH.mist.on && DEPTH.mist.wind !== 0 && (DP.mistVisible || depthMistEntering(st, aim.look));
  if (fade > 0 && (force || moved || aim.changed || aim.pointerChanged || mistDrifting || DP.airForce === 2 || idle && DP.airForce)) { depthAir(st, aim.look, pointer, aim.fine); DP.airForce = false; }
  if (force || moved || aim.changed || (idle && DP.cloudVisible)) depthSky(st, aim.look, time);
  if (idle) DP.lastDraw = time;
}

// Native fades follow live alpha.
function depthCloudKeep(c,keep){
  if(c.keep!==undefined&&c.keep!==keep)c.el.animate(keep?[{opacity:0},{}]:{opacity:[+c.el.style.opacity,0],visibility:['visible','visible']},{duration:DP.rm?0:500});
  c.keep=keep;
}
// D4: fit sway/look.
function depthCloudChoices(w,h){
  if(!DP.short)return DP.clouds.map(()=>1);
  const random=rnd(DEPTH.seed),views=BEATS.map(b=>tripState(b.P)),base=views[1],title=tripWorldBox(TRIP_EL.title.querySelector('text'))[2]*VIEW.s0+VIEW.ox;
  for(const view of [...FINDS.map(f=>f.view),FIND_PLAY.focus.wide].filter(Boolean)){const st={...base};tripFocus(st,view,1);views.push(st);}
  return DP.clouds.map((c,i)=>{const sway=depthRange(DEPTH.clouds.sway,random());random();random();return i>=10&&i<15&&+views.every(st=>{
    const row=DEPTH.clouds.list[i];if(!st.handoffT||!depthCloudPass(st,row[5])||!depthBlastFade(st))return true;
    const p=depthPoint(st,row,row[5]),b=c.box,k=p.s*row[2],pad=DEPTH.look*Math.abs(1-p.k)+.6,dx=sway*p.s+pad,xs=[b[0],b[0]+b[2]].map(x=>p.x+x*k*row[4]);
    const q=[Math.min(...xs)-dx,p.y+b[1]*k-pad,Math.max(...xs)+dx,p.y+(b[1]+b[3])*k+pad];if(q[2]<0||q[0]>w||q[3]<0||q[1]>h)return true;
    // Bound chart ink.
    return [depthFrameBox(st),[0,0,w,48],[0,h-CAMERA.timeline-STEPS.nav.h-STEPS.nav.gap,w,h],...(st===base?[[0,0,title,h]]:[])].every(b=>Math.hypot(Math.max(q[0]-b[2],b[0]-q[2],0),Math.max(q[1]-b[3],b[1]-q[3],0))>=8);
  });});
}
