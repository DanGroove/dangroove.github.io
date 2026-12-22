// SKETCH, 2026-12-22 (Dan: the comet "just doesnt look good"): three comets to pick from, drawn on one canvas over the map.
// Everything is a function of the time since the lap began, so any frame can be drawn alone and no state is kept.
import { C } from './data.mjs';
import { VIEW, clamp01, lerp, smooth } from './trip.mjs';

const CM = { cv: null, ctx: null, dpr: 1, sprites: {}, base: null, plan: null };
const CM_TAU = Math.PI * 2;
const cmRand = seed => { let s = seed >>> 0; return () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296); };
const cmHex = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
const cmOut = q => 1 - (1 - q) ** 3, cmInOut = q => q * q * (3 - 2 * q);

function cmSprite(key, stops, size = 128) {
  const cv = document.createElement('canvas'); cv.width = cv.height = size;
  const c = cv.getContext('2d'), g = c.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  stops.forEach(([at, colour, a]) => g.addColorStop(at, cmHex(colour, a))); c.fillStyle = g; c.fillRect(0, 0, size, size);
  return CM.sprites[key] = cv;
}

// ---- paths: points read by distance; before the start and past the end they go on straight ----
function cmLine(P) {
  const L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  let hint = 0;
  const at = d => {
    let i = Math.min(hint, P.length - 2);
    while (i > 0 && L[i] > d) i--; while (i < P.length - 2 && L[i + 1] < d) i++; hint = i;
    const a = P[i], b = P[i + 1], w = L[i + 1] - L[i] || 1, t = (d - L[i]) / w;
    return { x: a[0] + (b[0] - a[0]) * t, y: a[1] + (b[1] - a[1]) * t, tx: (b[0] - a[0]) / w, ty: (b[1] - a[1]) / w };
  };
  return { len: L.at(-1), at };
}
function cmCurve(pts, per = 90) {
  const P = [];
  for (let i = 0; i + 3 < pts.length; i += 3) for (let j = i ? 1 : 0; j <= per; j++) {
    const t = j / per, u = 1 - t, a = pts[i], b = pts[i + 1], c = pts[i + 2], d = pts[i + 3];
    P.push([0, 1].map(k => u * u * u * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t * t * t * d[k]));
  }
  return P;
}
// The tail's samples from the head back, with normals smoothed over a few px so the strands beside the path do not kink.
function cmTail(path, D, L, n) {
  const out = [];
  for (let i = 0; i <= n; i++) {
    const k = i / n, d = D - L * k, p = path.at(d), a = path.at(d - 7), b = path.at(d + 7), h = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    out.push({ k, d, s: L * k, x: p.x, y: p.y, nx: -(b.y - a.y) / h, ny: (b.x - a.x) / h });
  }
  return out;
}
const cmFade = (c, S, colour, stops) => { const a = S[0], b = S.at(-1), g = c.createLinearGradient(a.x, a.y, b.x, b.y); stops.forEach(([at, v]) => g.addColorStop(at, cmHex(colour, v))); return g; };

// ---- shapes ----
const cmStar = (c, x, y, r, pinch = .1, turn = 0, n = 4) => {
  c.beginPath();
  for (let i = 0; i <= n; i++) { const a = turn + i * CM_TAU / n - CM_TAU / 4, m = a - CM_TAU / n / 2; const px = x + Math.cos(a) * r, py = y + Math.sin(a) * r; if (!i) c.moveTo(px, py); else c.quadraticCurveTo(x + Math.cos(m) * r * pinch, y + Math.sin(m) * r * pinch, px, py); }
  c.closePath();
};
// A tapered blade along the samples: w(k) is half its width, off(k) moves it to the side.
function cmBlade(c, S, w, off, upto = 1) {
  const n = Math.max(2, Math.round((S.length - 1) * upto)), R = [];
  c.beginPath();
  for (let i = 0; i <= n; i++) { const p = S[i], q = i / n, o = off ? off(p) : 0, h = w(q); const x = p.x + p.nx * (o + h), y = p.y + p.ny * (o + h); i ? c.lineTo(x, y) : c.moveTo(x, y); R.push([p.x + p.nx * (o - h), p.y + p.ny * (o - h)]); }
  for (let i = n; i >= 0; i--) c.lineTo(R[i][0], R[i][1]);
  c.closePath(); c.fill();
}
const cmDot = (c, img, x, y, r, a) => { if (a <= 0) return; c.globalAlpha = a; c.drawImage(img, x - r, y - r, r * 2, r * 2); };

function cmHead(c, x, y, k, t, size) {
  if (k <= 0) return; const { soft, core, warm } = CM.sprites, b = 1 + .04 * Math.sin(t * 5.2), r = size * (.5 + .5 * k);
  cmDot(c, warm, x, y, r * 15 * b, .26 * k); cmDot(c, soft, x, y, r * 7.5 * b, .36 * k); cmDot(c, soft, x, y, r * 3.4, .85 * k);
  c.fillStyle = C.white; c.globalAlpha = .9 * k; cmStar(c, x, y, r * 6.2 * b, .02); c.fill(); c.globalAlpha = .55 * k; cmStar(c, x, y, r * 3 * b, .05, CM_TAU / 8); c.fill();
  cmDot(c, core, x, y, r * 2, k); c.globalAlpha = 1;
}
// Soft light along a tail: long blurred spots laid end over end, so its edges never show.
function cmHaze(c, S, img, half, alpha, n = 16) {
  const step = S[0].s === S.at(-1).s ? 0 : S.at(-1).s / n; if (step < 2) return;
  for (let i = 0; i < n; i++) {
    const v = S[Math.round((i + .5) / n * (S.length - 1))], h = half(v), a = alpha(v.k); if (a <= .003) continue;
    c.save(); c.translate(v.x, v.y); c.rotate(Math.atan2(-v.nx, v.ny)); c.scale(step * 1.9, h); c.globalAlpha = a; c.drawImage(img, -1, -1, 2, 2); c.restore();
  }
  c.globalAlpha = 1;
}

// ---- sparks: each is born where the head passes, keeps some of its speed, slows and falls ----
function cmSparkList(n, path, timeOf, seed, o = {}) {
  const r = cmRand(seed), a = o.from ?? 0, z = o.to ?? path.len;
  return Array.from({ length: n }, () => { const d = lerp(a, z, r()); if (o.slow) return { d, t: timeOf(d) + .02 + .1 * r(), v: lerp(4, 40, r()), side: (r() - .5) * lerp(20, 90, r()), g: lerp(6, 20, r()), drag: 1.4, life: lerp(1.3, 2.6, r()), r: lerp(.9, 1.7, r()), warm: r() < o.warm, star: r() < o.star, tw: lerp(4, 8, r()) }; return { d, t: timeOf(d) + .012 * r(), v: lerp(10, 170, r()), side: (r() - .5) * lerp(30, 150, r()), g: lerp(16, 90, r()) * (o.fall ?? 1), drag: lerp(1.6, 3.2, r()), life: lerp(.5, 1.9, r() ** 1.5), r: lerp(.75, 1.9, r() ** 2), warm: r() < (o.warm ?? .3), star: r() < (o.star ?? .1), tw: r() < .45 ? lerp(9, 18, r()) : 0 }; });
}
function cmSparks(c, list, path, t, u) {
  const { core, warm } = CM.sprites;
  for (const p of list) {
    const a = t - p.t; if (a <= 0 || a >= p.life) continue;
    const q = a / p.life, s = path.at(p.d), dr = (1 - Math.exp(-p.drag * a)) / p.drag * u;
    const x = s.x + (s.tx * p.v - s.ty * p.side) * dr, y = s.y + (s.ty * p.v + s.tx * p.side) * dr + .5 * p.g * a * a * u;
    const fade = Math.min(1, a / .08) * (1 - q) ** 1.5 * (p.tw ? .68 + .32 * Math.sin(a * p.tw + p.d) : 1), r = p.r * u * (1 - .45 * q);
    if (p.star) { c.globalAlpha = fade; c.fillStyle = p.warm ? C.warm : C.paper; cmStar(c, x, y, r * 3.6, .1); c.fill(); }
    else cmDot(c, p.warm ? warm : core, x, y, r * (p.warm ? 3.4 : 1.9), fade);
  }
  c.globalAlpha = 1;
}

// ---- the frame as a fuse: it lights where the comet crosses it, and the light runs both ways round to the corners ----
// lights: [{ p, t }], p measured clockwise round the frame from its top left corner.
function cmFuse(box, lights, speed) {
  const [x0, y0, x1, y1] = box, w = x1 - x0, h = y1 - y0, P = 2 * (w + h), mod = v => ((v % P) + P) % P;
  const at = p => { p = mod(p); return p < w ? [x0 + p, y0] : p < w + h ? [x1, y0 + p - w] : p < 2 * w + h ? [x1 - (p - w - h), y1] : [x0, y1 - (p - 2 * w - h)]; };
  const run = a => a <= 0 ? 0 : speed * (a - .1 * (1 - Math.exp(-a / .1))), inv = d => { let a = 0, b = 6; for (let i = 0; i < 30; i++) { const m = (a + b) / 2; run(m) < d ? a = m : b = m; } return b; };
  const L = lights.map(l => ({ ...l, p: mod(l.p) })).sort((a, b) => a.p - b.p), gaps = [];
  L.forEach((a, i) => {
    const b = L[(i + 1) % L.length], g = L.length === 1 ? P : mod(b.p - a.p); let lo = Math.max(a.t, b.t), hi = lo + 6;
    if (run(lo - a.t) + run(lo - b.t) > g) { lo = Math.min(a.t, b.t); }
    for (let k = 0; k < 40; k++) { const m = (lo + hi) / 2; run(m - a.t) + run(m - b.t) < g ? lo = m : hi = m; }
    gaps.push({ a, b, g, tm: hi, da: run(hi - a.t), db: run(hi - b.t) });
  });
  const reach = p => Math.min(...L.map(l => { const d = Math.min(mod(p - l.p), mod(l.p - p)); return l.t + inv(d); }));
  return { P, at, run, gaps, corners: [0, w, 2 * w + h, w + h].map(reach), close: Math.max(...gaps.map(g => g.tm)) };
}
function cmFuseLine(c, F, from, to) { // from and to along the frame, corners included
  const [a, b] = from < to ? [from, to] : [to, from]; if (b - a < .5) return; c.beginPath(); let p = F.at(a); c.moveTo(p[0], p[1]);
  for (const k of F.knees) for (const j of [-F.P, 0, F.P]) if (k + j > a && k + j < b) { p = F.at(k); F.path.push([k + j, p]); }
  F.path.sort((m, n) => m[0] - n[0]).forEach(m => c.lineTo(m[1][0], m[1][1])); F.path.length = 0; p = F.at(b); c.lineTo(p[0], p[1]); c.stroke();
}
function cmFuseDraw(c, F, t, u, out) { // out: when the lit line hands over to the map's own frame
  const { soft, core, warm } = CM.sprites, rest = 1 - smooth(out, out + .5, t); c.lineCap = 'butt'; c.lineJoin = 'miter';
  for (const g of F.gaps) for (const [l, dir, stop] of [[g.a, 1, g.da], [g.b, -1, g.db]]) {
    const age = t - l.t; if (age <= 0) continue; const full = F.run(age), d = Math.min(full, stop), p0 = l.p, hot = 230 * u;
    c.strokeStyle = C.paper; c.lineWidth = 1.2 * u; c.globalAlpha = .55 * rest; if (d > 0) cmFuseLine(c, F, p0, p0 + dir * d);
    // The line behind the light stays hot for a moment: short pieces, each a little cooler.
    const cool = clamp01((full - stop) / (hot * 1.2));
    for (let i = 0; i < 7; i++) { const e = d - hot * i / 7 * (i ? 1 : 0), s = Math.max(0, d - hot * (i + 1) / 7); if (e <= 0) break; c.globalAlpha = (1 - i / 7) ** 1.6 * .75 * (1 - cool); c.lineWidth = lerp(2.6, 1.2, i / 7) * u; cmFuseLine(c, F, p0 + dir * s, p0 + dir * Math.min(d, e)); }
    const q = F.at(p0 + dir * d), live = (full < stop ? Math.min(1, age / .12) : Math.max(0, 1 - (full - stop) / (170 * u)));
    cmDot(c, warm, q[0], q[1], 34 * u, .5 * live); cmDot(c, soft, q[0], q[1], 15 * u, .9 * live); cmDot(c, core, q[0], q[1], 3.4 * u, live);
  }
  for (const g of F.gaps) { const a = t - g.tm, q = a / .7; if (q <= 0 || q >= 1) continue; const p = F.at(g.a.p + g.da), k = Math.sin(Math.PI * Math.min(1, q * 1.15) ** .6); cmDot(c, soft, p[0], p[1], 30 * u, .55 * Math.max(0, k)); c.globalAlpha = Math.max(0, k); c.fillStyle = C.white; cmStar(c, p[0], p[1], 13 * u * Math.max(0, k), .06); c.fill(); }
  c.globalAlpha = 1;
}
// A knot's own small answer as it turns: one ring that opens and is gone.
function cmRings(c, corners, times, t, u) {
  for (let i = 0; i < corners.length; i++) {
    const q = (t - times[i]) / .75; if (q <= 0 || q >= 1) continue; const e = cmOut(q), [x, y] = corners[i];
    cmDot(c, CM.sprites.soft, x, y, lerp(18, 46, e) * u, .5 * (1 - q) ** 1.5);
    c.globalAlpha = .7 * (1 - q) ** 1.3; c.strokeStyle = C.paper; c.lineWidth = 1.1 * u; c.beginPath(); c.arc(x, y, lerp(13, 34, e) * u, 0, CM_TAU); c.stroke();
  }
  c.globalAlpha = 1;
}
// Where a path crosses the frame, as fuse lights.
function cmCross(path, box, timeOf, step = 4) {
  const [x0, y0, x1, y1] = box, w = x1 - x0, h = y1 - y0, inside = p => p.x > x0 && p.x < x1 && p.y > y0 && p.y < y1, out = []; let was = inside(path.at(0));
  for (let d = step; d < path.len; d += step) {
    const p = path.at(d), now = inside(p); if (now === was) continue; was = now;
    const e = [[Math.abs(p.y - y0), p.x - x0], [Math.abs(p.x - x1), w + p.y - y0], [Math.abs(p.y - y1), w + h + x1 - p.x], [Math.abs(p.x - x0), 2 * w + h + y1 - p.y]].sort((a, b) => a[0] - b[0])[0];
    out.push({ p: e[1], t: timeOf(d) });
  }
  return out;
}
const cmNearest = (path, timeOf) => at => { let a = 0, m = 1e9; for (let d = 0; d < path.len; d += 10) { const p = path.at(d), g = Math.hypot(p.x - at[0], p.y - at[1]); if (g < m) { m = g; a = d; } } return timeOf(a); };
const cmInverse = (dist, t0, t1) => d => { let a = t0, b = t1; for (let i = 0; i < 26; i++) { const m = (a + b) / 2; dist(m) < d ? a = m : b = m; } return b; };

// ---- A: the twelve stars leave the count, wind into one light, and it crosses the map ----
function cmPlanA(w, h, B, box, corners, from) {
  const phone = w <= 640, u = phone ? .72 : Math.max(.8, Math.min(1.3, B.s)), m = (x, y) => [x * B.s + B.tx, y * B.s + B.ty], start = from || [w + 60, h * .92];
  const gather = from ? (phone ? [start[0] - 30, start[1] - 100] : [start[0] - 118 * u, start[1] - 132 * u]) : start;
  // Over the map the way is fixed in map units, clear of the stops' marks; outside it follows the window.
  let pts;
  if (phone) {
    const J = m(320, 352); pts = [gather, [gather[0] + 42, gather[1] - 120], [J[0] + 96, J[1] + 50], J, [J[0] - 104, J[1] - 54], [-90, m(0, 150)[1]], [-190, m(0, 118)[1]]];
  } else {
    const p = m(600, 466), q = m(0, 303), dx = Math.max(60, gather[0] - p[0]), out = [-w * .12, q[1] - (q[0] + w * .12) * .1], lx = q[0] - out[0];
    pts = [gather, [gather[0] - dx * .1, lerp(gather[1], p[1], .5)], [p[0] + dx * .46, p[1] + dx * .46 * .36], p, m(400, 394), m(200, 339), q, [q[0] - lx * .35, q[1] - lx * .063], [out[0] + lx * .3, out[1] + lx * .02], out];
  }
  const path = cmLine(cmCurve(pts)), go = from ? 1.1 : 0, time = phone ? 2.2 : 2.75, tail = phone ? 430 : Math.min(1300 * u, w * .62), total = path.len + tail * .8;
  // It gathers way slowly, is fastest over the map and does not brake.
  const e = q => { const a = .42; return q < a ? .5 * q * q / a / (1 - a / 2) : (q - a / 2) / (1 - a / 2); }, dist = t => total * e(clamp01((t - go) / time)), timeOf = cmInverse(dist, go, go + time);
  const lights = cmCross(path, box, timeOf); if (lights.length < 2) { const x = Math.max(box[0] + 40, Math.min(box[2] - 40, gather[0])); lights.unshift({ p: (box[2] - box[0]) + (box[3] - box[1]) + box[2] - x, t: go + .12 }); }
  const fuse = cmFuse(box, lights, (phone ? 720 : 860) * u); fuse.knees = [0, box[2] - box[0], box[2] - box[0] + box[3] - box[1], 2 * (box[2] - box[0]) + box[3] - box[1]]; fuse.path = [];
  // The fine lines run in loose bundles that sway together, dense and bright on the outer edge of the curve.
  const r = cmRand(23), strands = [];
  for (const [at, n] of [[-.62, 5], [-.4, 5], [-.12, 4], [.2, 4], [.52, 3], [.9, 3]]) { const f = lerp(.0022, .0052, r()) / u, ph = r() * CM_TAU, sp = lerp(1.1, 2.4, r()), sway = lerp(3, 9, r()) * u; for (let i = 0; i < (phone ? Math.ceil(n * .6) : n); i++) strands.push({ a: at + (r() - .5) * .26, len: lerp(.45, 1, r()) * lerp(1, .82, clamp01(at)), f: f * lerp(.85, 1.15, r()), w: sp, p: ph + (r() - .5) * .9, m: sway * lerp(.5, 1.2, r()), width: lerp(.65, 1.3, r() ** 2) * u, alpha: lerp(1, .34, clamp01((at + .62) / 1.4)) * lerp(.45, 1, r()) }); }
  return { u, box, corners, path, go, time, tail, dist, from, start, gather, strands, fuse, sparks: [...cmSparkList(phone ? 100 : 170, path, timeOf, 5), ...cmSparkList(phone ? 26 : 44, path, timeOf, 77, { from: path.len * .3, to: path.len * .8, star: .5, warm: .2, slow: 1 })], land: fuse.corners, out: fuse.close + .1, end: Math.max(fuse.close + 1.1, go + time + .7), passes: cmNearest(path, timeOf) };
}
function cmDrawA(c, P, t) {
  const u = P.u, D = P.dist(t), { soft, warm } = CM.sprites;
  cmFuseDraw(c, P.fuse, t, u, P.out); cmRings(c, P.corners, P.land, t, u);
  if (P.from && t < P.go + .1) for (let i = 0; i < 12; i++) {
    // Each star rises out of the count, takes its place on a turning ring, and the ring closes on one point.
    const t0 = i * .035, q = clamp01((t - t0) / (P.go - t0)); if (q <= 0 || q >= 1) continue;
    const rise = cmInOut(clamp01(q / .6)), ring = Math.sin(Math.PI * q ** .78) ** 1.15 * 78 * u, a = i / 12 * CM_TAU + 1.1 + 4.6 * q ** 1.8, melt = 1 - smooth(.8, 1, q);
    const x = lerp(P.start[0], P.gather[0], rise) + Math.cos(a) * ring, y = lerp(P.start[1], P.gather[1], rise) + Math.sin(a) * ring * .8, k = Math.min(1, q / .12);
    cmDot(c, soft, x, y, 15 * u, .42 * k); c.globalAlpha = k * lerp(.35, 1, melt); c.fillStyle = C.paper; cmStar(c, x, y, lerp(3.2, lerp(5, 8.2, smooth(0, .4, q)), melt) * u, .12); c.fill();
  }
  const grow = smooth(P.go - .22, P.go + .2, t); if (grow <= 0) return;
  const L = Math.min(D, P.tail), p = P.path.at(D);
  if (L > 6) {
    const S = cmTail(P.path, D, L, 72), R0 = 7 * u, spread = s => Math.sqrt(2 * R0 * s / (1 + s / (110 * u))) + s * .052, fade = Math.min(1, L / (260 * u)), side = (v, o) => ({ ...v, x: v.x + v.nx * o, y: v.y + v.ny * o });
    const H = S.map(v => side(v, spread(v.s) * .16));
    cmHaze(c, H, soft, v => spread(v.s) * 1.15 + 9 * u, k => .13 * fade * (1 - k) ** 1.5); cmHaze(c, H, warm, v => spread(v.s) * .9 + 12 * u, k => .22 * fade * Math.max(0, 1 - k * 2.2) ** 1.3);
    c.globalAlpha = 1; c.fillStyle = cmFade(c, S, C.white, [[0, 1], [.12, .82], [.42, .3], [.78, .06], [1, 0]]); cmBlade(c, S, q => lerp(4.8, .4, q ** .5) * u, v => -spread(v.s) * .17, .92);
    c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = cmFade(c, S, C.paper, [[0, .95], [.3, .6], [.72, .18], [1, 0]]);
    for (const s of P.strands) {
      const n = Math.floor((S.length - 1) * s.len); c.beginPath();
      for (let i = 0; i <= n; i++) { const v = S[i], o = spread(v.s) * s.a + Math.sin(v.d * s.f - t * s.w + s.p) * s.m * (v.s / (700 * u)); const x = v.x + v.nx * o, y = v.y + v.ny * o; i ? c.lineTo(x, y) : c.moveTo(x, y); }
      c.lineWidth = s.width; c.globalAlpha = s.alpha * fade; c.stroke();
    }
    c.globalAlpha = 1;
  }
  cmSparks(c, P.sparks, P.path, t, u); cmHead(c, p.x, p.y, grow, t, 5 * u);
}

// ---- C: today's route done right: in from the sky, once round the frame, out again ----
function cmPlanC(w, h, B, box, corners) {
  const phone = w <= 640, u = phone ? .72 : Math.max(.8, Math.min(1.3, B.s)), [x0, y0, x1, y1] = box, R = 61.5 * B.s, W = x1 - x0, H = y1 - y0;
  const arc = (cx, cy, a) => Array.from({ length: 24 }, (_, i) => { const g = a - (i + 1) / 24 * CM_TAU / 4; return [cx + Math.cos(g) * R, cy + Math.sin(g) * R]; });
  const inn = phone ? [[w + 120, y0 - 34], [w + 40, y0 - 14], [x1 - R * .2, y0], [x1 - R, y0]] : [[w + 120, -90], [lerp(x1, w, .62), y0 - 34], [lerp(x1, w, .28), y0], [x1 - R, y0]];
  const pts = [...cmCurve(inn), [x0 + R, y0], ...arc(x0 + R, y0 + R, -CM_TAU / 4), [x0, y1 - R], ...arc(x0 + R, y1 - R, CM_TAU / 2), [x1 - R, y1], ...arc(x1 - R, y1 - R, CM_TAU / 4), [x1, y0 + R]];
  const exit = phone ? [[x1, y0 + R], [x1, y0 - 20], [x1 + 10, y0 - 120], [x1 + 40, y0 - 260]] : [[x1, y0 + R], [x1, y0 - 10], [x1 + 60 * u, y0 - 130 * u], [x1 + 260 * u, y0 - 330 * u]];
  const path = cmLine([...pts, ...cmCurve(exit).slice(1)]), entry = cmLine(cmCurve(inn)).len, tail = phone ? 360 : 700 * u;
  const time = phone ? 2.9 : 3.3, total = path.len + tail * .8, dist = t => total * lerp(clamp01(t / time), cmInOut(clamp01(t / time)), .35), timeOf = cmInverse(dist, 0, time);
  const near = cmNearest(path, timeOf), r = cmRand(9), strands = Array.from({ length: 16 }, () => ({ a: (r() - .5) * 2, len: lerp(.4, 1, r()), f: lerp(.008, .016, r()) / u, w: lerp(1.6, 4, r()), p: r() * CM_TAU, width: lerp(.65, 1.2, r() ** 2) * u, alpha: lerp(.35, 1, r()) }));
  return { u, box, corners, path, entry, exit: path.len, tail, dist, time, strands, loop: 2 * (W + H), sparks: cmSparkList(phone ? 130 : 220, path, timeOf, 8, { from: entry * .2, fall: .8 }), land: corners.map(near), end: time + .5, out: time * .9, passes: near, timeOf, W, H };
}
function cmDrawC(c, P, t) {
  const u = P.u, D = P.dist(t), L = Math.min(D, P.tail), [x0, y0, x1, y1] = P.box, rest = 1 - smooth(P.out, P.out + .5, t);
  // The frame stays lit behind it, a touch hotter near the comet.
  const F = P.frame ??= (() => { const w = P.W, h = P.H, Q = 2 * (w + h); return { P: Q, knees: [0, w, w + h, 2 * w + h], path: [], at: p => { p = ((p % Q) + Q) % Q; return p < w ? [x0 + p, y0] : p < w + h ? [x1, y0 + p - w] : p < 2 * w + h ? [x1 - (p - w - h), y1] : [x0, y1 - (p - 2 * w - h)]; } }; })();
  const along = Math.max(0, Math.min(P.loop, (D - P.entry + 61 * (x1 - x0) / 564) / (P.path.len - P.entry) * P.loop * 1.06 - 30 * u));
  if (along > 0) { c.strokeStyle = C.paper; c.lineCap = 'butt'; c.lineJoin = 'miter'; c.globalAlpha = .55 * rest; c.lineWidth = 1.2 * u; cmFuseLine(c, F, P.W, P.W - along); }
  cmRings(c, P.corners, P.land, t, u);
  const S = cmTail(P.path, D, L, 96), fade = Math.min(1, L / (200 * u)), sp = v => (4 * Math.min(1, v / (24 * u)) + 15 * (v / P.tail) ** .8) * u;
  cmHaze(c, S, CM.sprites.warm, v => lerp(26, 12, v.k) * u, k => .3 * fade * Math.max(0, 1 - k * 1.5) ** 1.4, 22); cmHaze(c, S, CM.sprites.soft, v => lerp(11, 20, v.k) * u, k => .16 * fade * (1 - k) ** 1.4, 22);
  // Laid over each other, each longer and thinner, so the light bends round a corner with no seam.
  c.fillStyle = C.white; for (let j = 1; j <= 11; j++) { const q = j / 11; c.globalAlpha = fade * lerp(.3, .05, q ** .8); cmBlade(c, S, k => lerp(3.4, .25, k ** .7) * u * lerp(1, .6, q), null, q ** 1.6 * .9); }
  c.lineCap = 'round'; c.lineJoin = 'round'; c.strokeStyle = C.paper;
  for (const s of P.strands) for (const g of [.22, .42, .68, 1]) {
    const n = Math.floor((S.length - 1) * s.len * g); c.beginPath();
    for (let i = 0; i <= n; i++) { const v = S[i], o = sp(v.s) * (s.a + .3 * Math.sin(v.d * s.f - t * s.w + s.p)); const x = v.x + v.nx * o, y = v.y + v.ny * o; i ? c.lineTo(x, y) : c.moveTo(x, y); }
    c.lineWidth = s.width; c.globalAlpha = s.alpha * fade * .21; c.stroke();
  }
  c.globalAlpha = 1; const p = P.path.at(D); cmSparks(c, P.sparks, P.path, t, u); cmHead(c, p.x, p.y, 1, t, 4.6 * u);
}

// ---- B: the comet as the map would draw it: a star with a knot in it, and a plait for a tail that comes loose ----
function cmPlanB(w, h, B, box, corners) {
  const phone = w <= 640, u = phone ? .72 : Math.max(.85, Math.min(1.35, B.s)), m = (x, y) => [x * B.s + B.tx, y * B.s + B.ty], p = m(0, 322), q = m(600, 250), li = Math.max(90, p[0] + 140), lo = Math.max(90, w + 170 - q[0]);
  // Over the map: between the two stops on the east shore, clear of the marks.
  const pts = [[p[0] - li, p[1] + (phone ? 60 : h * .15)], [p[0] - li * .62, p[1] - (phone ? 10 : h * .02)], [p[0] - li * .3, p[1] - li * .018], p, m(200, 336), m(420, 336), q, [q[0] + lo * .3, q[1] - lo * .105], [q[0] + lo * .66, q[1] - (phone ? 70 : h * .05)], [q[0] + lo, q[1] - (phone ? 120 : h * .2)]];
  const path = cmLine(cmCurve(pts)), tail = (phone ? 400 : 640) * u, total = path.len + tail, time = phone ? 3.6 : 4.6, dist = t => total * lerp(clamp01(t / time), cmInOut(clamp01(t / time)), .22), timeOf = cmInverse(dist, 0, time);
  const fuse = cmFuse(box, cmCross(path, box, timeOf), (phone ? 620 : 700) * u); fuse.knees = [0, box[2] - box[0], box[2] - box[0] + box[3] - box[1], 2 * (box[2] - box[0]) + box[3] - box[1]]; fuse.path = [];
  const r = cmRand(31), stars = Array.from({ length: phone ? 12 : 22 }, () => { const d = r() * path.len; return { d, t: timeOf(d) + .3 + .35 * r(), side: (r() < .5 ? -1 : 1) * lerp(20, 52, r()), life: lerp(1, 2.1, r()), r: lerp(3.6, 7.5, r()), turn: (r() - .5) * 1.6, dot: r() < .4 }; });
  return { u, box, corners, path, tail, dist, time, fuse, stars, land: fuse.corners, out: fuse.close + .1, end: Math.max(time + .3, fuse.close + 1), passes: cmNearest(path, timeOf) };
}
const cmPoly = (c, pts) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); };
function cmBand(c, pts, w, gap, line) { // an ink ribbon with paper edges that hides what it crosses
  cmPoly(c, pts); c.strokeStyle = C.ink; c.lineWidth = w + gap * 2; c.stroke(); c.strokeStyle = C.paper; c.lineWidth = w; c.stroke(); if (w > line * 2 + .3) { c.strokeStyle = C.ink; c.lineWidth = w - line * 2; c.stroke(); }
}
// The frame in B lights as drawn line too: a small star runs along it, no glow.
function cmFuseLines(c, F, t, u, out) {
  const rest = 1 - smooth(out, out + .5, t); c.lineCap = 'butt'; c.lineJoin = 'miter';
  for (const g of F.gaps) for (const [l, dir, stop] of [[g.a, 1, g.da], [g.b, -1, g.db]]) {
    const age = t - l.t; if (age <= 0) continue; const full = F.run(age), d = Math.min(full, stop), q = F.at(l.p + dir * d), live = full < stop ? Math.min(1, age / .15) : Math.max(0, 1 - (full - stop) / (90 * u));
    c.strokeStyle = C.paper; c.globalAlpha = .55 * rest; c.lineWidth = 1.2 * u; if (d > 0) cmFuseLine(c, F, l.p, l.p + dir * d);
    if (live > 0) { c.globalAlpha = live; cmStar(c, q[0], q[1], 11 * u * live, .16, age * 2.4 * dir); c.strokeStyle = C.ink; c.lineWidth = 4 * u; c.stroke(); c.fillStyle = C.paper; c.fill(); }
  }
  for (const g of F.gaps) { const q = (t - g.tm) / .8; if (q <= 0 || q >= 1) continue; const p = F.at(g.a.p + g.da), k = Math.sin(Math.PI * Math.min(1, q * 1.1) ** .6); if (k <= 0) continue; c.globalAlpha = k; cmStar(c, p[0], p[1], 15 * u * k, .2); c.fillStyle = C.paper; c.fill(); }
  for (let i = 0; i < 4; i++) { const q = (t - F.corners[i]) / .8; if (q <= 0 || q >= 1) continue; const e = cmOut(q), p = F.marks[i]; c.globalAlpha = (1 - q) ** 1.2; c.lineWidth = 1.2 * u; c.beginPath(); c.arc(p[0], p[1], lerp(13, 30, e) * u, 0, CM_TAU); c.stroke(); for (let j = 0; j < 8; j++) { const a = j * CM_TAU / 8 + .2, r0 = lerp(17, 36, e) * u, r1 = r0 + 7 * (1 - q) * u; c.beginPath(); c.moveTo(p[0] + Math.cos(a) * r0, p[1] + Math.sin(a) * r0); c.lineTo(p[0] + Math.cos(a) * r1, p[1] + Math.sin(a) * r1); c.stroke(); } }
  c.globalAlpha = 1;
}
const CM_SQ = 'M-7 -7.5Q0 -11 7 -7.5Q11 0 7 7.5Q0 11 -7 7.5Q-11 0 -7 -7.5Z', CM_DI = 'M0 -11Q4.5 -4.5 11 0Q4.5 4.5 0 11Q-4.5 4.5 -11 0Q-4.5 -4.5 0 -11Z';
function cmDrawB(c, P, t) {
  const u = P.u, D = P.dist(t), L = P.tail, S = cmTail(P.path, D, L, 120), line = 1.25 * u; P.fuse.marks = P.corners; cmFuseLines(c, P.fuse, t, u, P.out);
  // Three strands plait: to the side by sin(a), over or under by sin(2a). Past the middle they come loose, and each ends in a curl.
  const free = k => smooth(.3, .84, k), amp = k => lerp(17, 11, k / .4) * u * smooth(-.02, .05, k) * (1 - .84 * smooth(.3, .6, k)), width = k => lerp(9.4, 2.8, smooth(.02, .8, k)) * u, turnAt = v => CM_TAU * v / (112 * u) * (1 + .35 * v / P.tail), runs = [], ends = [];
  for (let i = 0; i < 3; i++) {
    const ph = i * CM_TAU / 3, away = [-1, .22, 1][i], pts = [];
    for (const v of S) { const a = turnAt(v.s) + ph, off = amp(v.k) * Math.sin(a) + away * 46 * u * free(v.k) ** 1.2 + Math.sin(v.s / (84 * u) - t * 2.4 + i * 1.9) * 12 * u * free(v.k); pts.push([v.x + v.nx * off, v.y + v.ny * off, v.k, Math.sin(2 * a) >= 0 || v.k > .56 ? 1 : -1]); }
    // The curl: the strand's own heading, turning tighter and tighter.
    const n = pts.length - 1, h0 = Math.atan2(pts[n][1] - pts[n - 3][1], pts[n][0] - pts[n - 3][0]), turn = [1, 1, -1][i], curl = []; let hd = h0, x = pts[n][0], y = pts[n][1];
    for (let j = 0; j < 44; j++) { const q = j / 43; hd += turn * lerp(.02, .27, q ** 1.15) * (1 + .1 * Math.sin(t * 2.2 + i)); x += Math.cos(hd) * 2.5 * u * (1 - .35 * q); y += Math.sin(hd) * 2.5 * u * (1 - .35 * q); curl.push([x, y, 1, 1]); }
    ends.push([[pts[n - 1], pts[n], ...curl], [x, y]]);
    let cur = null; for (const p of pts) { if (!cur || p[3] !== cur.z) { const was = cur; cur = { z: p[3], pts: was ? [was.pts.at(-2) || was.pts.at(-1), was.pts.at(-1)] : [] }; if (was) was.pts.push(p); runs.push(cur); } cur.pts.push(p); }
  }
  c.lineCap = 'butt'; c.lineJoin = 'round';
  for (const [pts, end] of ends) { for (let j = 0; j < pts.length - 1; j += 5) cmBand(c, pts.slice(Math.max(0, j - 1), j + 7), lerp(3, 1.7, j / pts.length) * u, 1.2 * u, line); c.fillStyle = C.paper; c.beginPath(); c.arc(end[0], end[1], 2.5 * u, 0, CM_TAU); c.fill(); }
  for (const z of [-1, 1]) for (const r of runs) if (r.z === z) for (let j = 0, n = r.pts.length; j < n - 1; j += 5) { const seg = r.pts.slice(Math.max(0, j - 1), Math.min(n, j + 7)); if (seg.length > 1) cmBand(c, seg, width(seg[seg.length >> 1][2]), 1.7 * u, line); }
  for (const s of P.stars) {
    const a = t - s.t, q = a / s.life; if (q <= 0 || q >= 1) continue; const v = P.path.at(s.d), o = s.side * u * (.55 + .45 * cmOut(q)), x = v.x - v.ty * o, y = v.y + v.tx * o + 20 * u * q * q, k = Math.sin(Math.PI * Math.min(1, q * 1.05) ** .6); if (k <= 0) continue;
    c.globalAlpha = k; if (s.dot) { c.fillStyle = C.paper; c.beginPath(); c.arc(x, y, 1.5 * u, 0, CM_TAU); c.fill(); } else { cmStar(c, x, y, s.r * u * (.6 + .4 * k), .2, s.turn * q); c.fillStyle = C.ink; c.fill(); c.strokeStyle = C.paper; c.lineWidth = 1.1 * u; c.stroke(); }
  }
  c.globalAlpha = 1;
  // The head: flames round the corner knot, short in front and swept back behind.
  const p = P.path.at(D), rot = t * .5, r0 = 15 * u; CM.knot ??= [new Path2D(CM_SQ), new Path2D(CM_DI)];
  const face = Math.atan2(S[0].nx * -1, S[0].ny) , flames = () => {
    c.beginPath();
    for (let i = -6; i <= 6; i++) {
      const f = i / 6 * 2.62, back = (1 - Math.cos(f)) / 2, long = i % 2 === 0, len = (long ? lerp(17, 50, back ** 1.2) : lerp(11, 27, back)) * u * (1 + .07 * Math.sin(t * 5.4 + i * 2.1)), wide = lerp(.2, .17, back);
      const a = face + f, sweep = Math.sign(f) * back * .55 * (1 + .12 * Math.sin(t * 4.2 + i)), tip = [Math.cos(a + sweep * .55) * (r0 + len), Math.sin(a + sweep * .55) * (r0 + len)], mid = a - sweep * .12, rm = r0 + len * .5;
      const A = [Math.cos(a - wide) * r0 * .96, Math.sin(a - wide) * r0 * .96], Z = [Math.cos(a + wide) * r0 * .96, Math.sin(a + wide) * r0 * .96];
      c.moveTo(p.x + A[0], p.y + A[1]); c.quadraticCurveTo(p.x + Math.cos(mid - wide * .5) * rm, p.y + Math.sin(mid - wide * .5) * rm, p.x + tip[0], p.y + tip[1]);
      c.quadraticCurveTo(p.x + Math.cos(mid + wide * .5) * rm, p.y + Math.sin(mid + wide * .5) * rm, p.x + Z[0], p.y + Z[1]); c.closePath();
    }
  };
  flames(); c.lineJoin = 'round'; c.strokeStyle = C.ink; c.lineWidth = 4.5 * u; c.stroke(); c.fillStyle = C.paper; c.fill();
  c.fillStyle = C.ink; c.beginPath(); c.arc(p.x, p.y, 15.4 * u, 0, CM_TAU); c.fill(); c.strokeStyle = C.paper; c.lineWidth = line; c.beginPath(); c.arc(p.x, p.y, 15.4 * u, 0, CM_TAU); c.stroke();
  c.save(); c.translate(p.x, p.y); c.rotate(-rot * 1.4); c.scale(1.06 * u, 1.06 * u);
  const band = k => { c.strokeStyle = C.ink; c.lineWidth = 3.6; c.stroke(k); c.strokeStyle = C.paper; c.lineWidth = 1.3; c.stroke(k); };
  band(CM.knot[0]); band(CM.knot[1]); c.save(); c.beginPath(); c.rect(-14, -14, 14, 14); c.rect(0, 0, 14, 14); c.clip(); band(CM.knot[0]); c.restore();
  c.fillStyle = C.paper; c.beginPath(); c.arc(0, 0, 2.2, 0, CM_TAU); c.fill(); c.restore();
}

const CM_KINDS = { a: [cmPlanA, cmDrawA, 1], b: [cmPlanB, cmDrawB, 0], c: [cmPlanC, cmDrawC, 1] };
export function cometPlan(kind, cam, corners, from) {
  CM.base = { ...cam }; const w = VIEW.w, h = VIEW.h, B = CM.base;
  if (!CM.sprites.soft) {
    cmSprite('soft', [[0, C.paper, 1], [.18, C.paper, .62], [.45, C.paper, .2], [.75, C.paper, .05], [1, C.paper, 0]]);
    cmSprite('core', [[0, C.white, 1], [.4, C.white, 1], [.62, C.paper, .5], [1, C.paper, 0]]);
    cmSprite('warm', [[0, C.warm, .9], [.25, C.warm, .42], [.6, C.warm, .12], [1, C.warm, 0]]);
  }
  const box = [18 * B.s + B.tx, 18 * B.s + B.ty, 582 * B.s + B.tx, 882 * B.s + B.ty];
  CM.kind = CM_KINDS[kind] || CM_KINDS.a; const P = CM.plan = CM.kind[0](w, h, B, box, corners, from);
  // Nothing is cut off when the drawing goes: the last sparks have faded by then.
  for (const s of P.sparks || P.stars) s.life = Math.max(.01, Math.min(s.life, P.end - .05 - s.t));
  if (!CM.cv) { CM.cv = document.createElement('canvas'); CM.cv.id = 'comet'; CM.cv.setAttribute('aria-hidden', 'true'); CM.cv.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:2'; document.querySelector('.marker-layer').after(CM.cv); CM.ctx = CM.cv.getContext('2d'); }
  CM.dpr = Math.min(2, window.devicePixelRatio || 1); CM.cv.width = Math.round(w * CM.dpr); CM.cv.height = Math.round(h * CM.dpr);
  return CM.plan;
}
export function cometDraw(t, cam) {
  const c = CM.ctx, B = CM.base; if (!c || !CM.plan) return; const k = cam.s / B.s;
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, CM.cv.width, CM.cv.height);
  c.setTransform(CM.dpr * k, 0, 0, CM.dpr * k, CM.dpr * (cam.tx - B.tx * k), CM.dpr * (cam.ty - B.ty * k));
  c.globalCompositeOperation = CM.kind[2] ? 'lighter' : 'source-over'; c.globalAlpha = 1;
  // The stars leave the count itself, which lies over the map: the drawing lies over it too until they have gathered.
  const z = CM.plan.from && t < CM.plan.go - .1 ? '7' : '2'; if (CM.z !== z) CM.cv.style.zIndex = CM.z = z;
  CM.kind[1](c, CM.plan, t);
  c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1;
}
export function cometEnd() { CM.cv?.remove(); CM.cv = CM.ctx = CM.plan = CM.z = null; }
