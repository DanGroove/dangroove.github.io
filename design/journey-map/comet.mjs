// The comet that crosses the map once everything is found (findall.mjs runs it when the camera is out). 2026-12-22, Dan: "the
// one that crosses the map after you find all the secrets, it just doesnt look good". The twelve finds' stars leave the found
// count and close into one light, and it crosses the map. The frame lights where the comet goes in and where it goes out, and
// that light runs both ways round to the corner knots. It replaces the dash round the frame: its tail ran in screen px and its
// head in map units, so at any scale but 1 the two came apart.
// One canvas over the map, there for the lap only. A drawing is a function of the lap's age and nothing else, in px of the view
// the lap was planned in; when the camera leaves, it stays on the map and fades as the map grows.
// Every mark is a straight line, a circle, a soft sprite or a small shape. Chrome pays for any other path by the area of its
// box, on every frame (part 10, lag-5), so the tail's long lines are drawn in short pieces. All of it is added as light
// ('lighter'), so where two pieces meet their edges add up and no seam shows.
import { C, DEPTH, FIND_PLAY } from './data.mjs';
import { rnd } from './art.mjs';
import { VIEW, clamp01, lerp, smooth } from './trip.mjs';
import { depthAlphaColour } from './depth.mjs';

const COMET = { cv: null, c: null, dpr: 1, seen: 1, plan: null, art: null }, COMET_N = 40, COMET_TURN = Math.PI * 2;
// The tail's samples from the light back, reused on every frame: closer together near the light, where it is brightest.
const COMET_TAIL = Array.from({ length: COMET_N + 1 }, (_, i) => ({ k: (i / COMET_N) ** 1.35 }));

// A value along the tail (0 at the light, 1 at its end) from [place, value] pairs.
const cometRamp = (pairs, k) => { let i = 1; while (i < pairs.length - 1 && pairs[i][0] < k) i++; const [a, va] = pairs[i - 1], [b, vb] = pairs[i]; return lerp(va, vb, clamp01((k - a) / (b - a))); };

// A way through cubic curves, read by distance; before its start and past its end it goes straight on.
function cometWay(q) {
  const P = [], L = [0]; let at = 0;
  for (let i = 0; i + 3 < q.length; i += 3) for (let j = i ? 1 : 0; j <= 90; j++) {
    const t = j / 90, u = 1 - t, w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
    P.push([0, 1].map(axis => w.reduce((sum, v, n) => sum + v * q[i + n][axis], 0)));
  }
  for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  return { len: L.at(-1), at: d => {
    while (at > 0 && L[at] > d) at--; while (at < P.length - 2 && L[at + 1] < d) at++;
    const a = P[at], b = P[at + 1], w = L[at + 1] - L[at], t = (d - L[at]) / w;
    return { x: lerp(a[0], b[0], t), y: lerp(a[1], b[1], t), dx: (b[0] - a[0]) / w, dy: (b[1] - a[1]) / w };
  } };
}

// The frame as a fuse. lights: [{ p, t }], where (clockwise from the top left corner) and when it is lit. From each the light
// runs both ways until it meets the next one's; corners: when it first reaches each corner, in the order of FIND_PLAY.all.knots.
function cometFuse([x0, y0, x1, y1], lights, speed) {
  const w = x1 - x0, h = y1 - y0, round = 2 * (w + h), mod = v => ((v % round) + round) % round;
  const at = v => { const p = mod(v); return p < w ? [x0 + p, y0] : p < w + h ? [x1, y0 + p - w] : p < 2 * w + h ? [x1 - (p - w - h), y1] : [x0, y1 - (p - 2 * w - h)]; };
  const L = lights.map(l => ({ p: mod(l.p), t: l.t })).sort((a, b) => a.p - b.p);
  const gaps = L.map((a, i) => {
    const b = L[(i + 1) % L.length], time = (L.length > 1 ? mod(b.p - a.p) : round) / speed;
    const met = Math.min((time + a.t + b.t) / 2, Math.min(a.t, b.t) + time);
    return { a, b, met, runs: [[a, 1, Math.max(0, met - a.t) * speed], [b, -1, Math.max(0, met - b.t) * speed]] };
  });
  const reach = p => Math.min(...L.map(l => l.t + Math.min(mod(p - l.p), mod(l.p - p)) / speed));
  return { at, round, sides: [0, w, w + h, 2 * w + h], speed, gaps, corners: [0, w, 2 * w + h, w + h].map(reach), close: Math.max(...gaps.map(g => g.met)) };
}

// Sparks: each is born where the light passes, keeps some of its speed, slows and falls. slow ones hang in the tail.
function cometSparks(n, way, timeOf, end, seed, slow = false) {
  const r = rnd(seed), pick = (a, b) => lerp(a, b, r());
  return Array.from({ length: n }, () => {
    const d = way.len * (slow ? pick(.3, .8) : r()), t = timeOf(d) + (slow ? pick(.02, .12) : .012 * r());
    const s = slow ? { v: pick(4, 40), side: (r() - .5) * pick(20, 90), g: pick(6, 20), drag: 1.4, life: pick(1.3, 2.6), r: pick(.9, 1.7), warm: r() < .2, star: r() < .5, tw: pick(4, 8) }
      : { v: pick(10, 170), side: (r() - .5) * pick(30, 150), g: pick(16, 90), drag: pick(1.6, 3.2), life: lerp(.5, 1.9, r() ** 1.5), r: lerp(.75, 1.9, r() ** 2), warm: r() < .3, star: r() < .1, tw: r() < .45 ? pick(9, 18) : 0 };
    return { ...s, d, t, from: way.at(d), life: Math.max(.01, Math.min(s.life, end - .05 - t)) }; // none is cut off when the canvas goes
  });
}

// Plans a lap for the view it runs in and puts its canvas up. from: the star in the found count, or null when that is not
// shown. The times it returns are seconds from the lap's start: land, when the light reaches each knot; pass(p), when the
// comet is nearest a place on the map; close, when the whole frame is lit; end, when nothing is left to draw.
export function cometStart(cam, from) {
  const Q = FIND_PLAY.all, K = Q.comet, { w, h } = VIEW, F = Q.frame;
  const boxOf = v => [F[0] * v.s + v.tx, F[1] * v.s + v.ty, (F[0] + F[2]) * v.s + v.tx, (F[1] + F[3]) * v.s + v.ty];
  // A camera the reader stopped on its way out may show only part of the map: the comet then crosses the window on its own, by
  // the way it takes over the whole map, and no frame is lit.
  const now = boxOf(cam), whole = now[0] > -9 && now[1] > -9 && now[2] < w + 9 && now[3] < h + 9;
  const view = whole ? { ...cam } : { s: VIEW.s0, tx: VIEW.ox, ty: VIEW.oy }, box = boxOf(view), m = p => [p[0] * view.s + view.tx, p[1] * view.s + view.ty];
  const u = VIEW.phone ? K.unit[0] : Math.max(K.unit[1], Math.min(K.unit[2], view.s)), wide = w - box[2] > K.beside * u, one = wide ? 0 : 1;
  const start = from || [w + 60, h * .92], gather = from ? [start[0] - K.lift[one][0] * u, start[1] - K.lift[one][1] * u] : start;
  let q;
  if (wide) {
    // Over the map the way is fixed in map units, clear of the stops' marks; on both sides of it, it follows the window.
    const [a, b, c, d] = K.way.map(m), side = Math.max(60, gather[0] - a[0]), out = [-w * .12, d[1] - (d[0] + w * .12) * .1], left = d[0] - out[0];
    q = [gather, [gather[0] - side * .1, lerp(gather[1], a[1], .5)], [a[0] + side * .46, a[1] + side * .166], a, b, c, d, [d[0] - left * .35, d[1] - left * .063], [out[0] + left * .3, out[1] + left * .02], out];
  } else {
    // No room beside the map (a phone): one arc over it, out past its left edge.
    const j = m(K.arc[0]); q = [gather, [gather[0] + 58 * u, gather[1] - 167 * u], [j[0] + 133 * u, j[1] + 69 * u], j, [j[0] - 144 * u, j[1] - 75 * u], [-125 * u, m(K.arc[1])[1]], [-264 * u, m(K.arc[2])[1]]];
  }
  const way = cometWay(q), go = from ? K.gather : 0, time = K.time[one], tail = wide ? Math.min(K.tail[0] * u, w * .62) : K.tail[1] * u, total = way.len + tail * .8;
  // It gathers way over the first part of its flight and does not brake.
  const A = K.speedUp, dist = t => { const k = clamp01((t - go) / time); return total * (k < A ? k * k / (2 * A) : k - A / 2) / (1 - A / 2); };
  const timeOf = d => { const v = d / total * (1 - A / 2); return go + time * (v < A / 2 ? Math.sqrt(2 * A * v) : v + A / 2); };
  // Where the way crosses the frame. A comet that gathers inside it lights the bottom edge under it as it goes.
  const [x0, y0, x1, y1] = box, inside = p => p.x > x0 && p.x < x1 && p.y > y0 && p.y < y1, lights = [];
  for (let d = 4, was = inside(way.at(0)); d < way.len; d += 4) {
    const p = way.at(d), is = inside(p); if (is === was) continue; was = is;
    lights.push({ t: timeOf(d), p: [[Math.abs(p.y - y0), p.x - x0], [Math.abs(p.x - x1), x1 - x0 + p.y - y0], [Math.abs(p.y - y1), 2 * x1 - x0 - p.x + y1 - y0], [Math.abs(p.x - x0), 2 * (x1 - x0 + y1) - y0 - p.y]].sort((a, b) => a[0] - b[0])[0][1] });
  }
  if (lights.length < 2) lights.push({ t: go + .12, p: 2 * x1 - x0 + y1 - y0 - Math.max(x0 + 40, Math.min(x1 - 40, gather[0])) });
  const fuse = cometFuse(box, lights, K.fuse[one] * u), end = Math.max(fuse.close + 1.1, go + time + .7), n = K.sparks[one];
  // The tail's fine lines run in loose bundles that sway together, dense and bright along the outer edge of the curve.
  const r = rnd(K.seed), strands = K.bundles.flatMap(([at, count]) => {
    const f = lerp(.0022, .0052, r()) / u, phase = r() * COMET_TURN, speed = lerp(1.1, 2.4, r()), sway = lerp(3, 9, r());
    return Array.from({ length: wide ? count : Math.ceil(count * .6) }, () => ({ at: at + (r() - .5) * .26, len: lerp(.45, 1, r()) * lerp(1, .82, clamp01(at)), f: f * lerp(.85, 1.15, r()), phase: phase + (r() - .5) * .9, speed, sway: sway * lerp(.5, 1.2, r()), width: lerp(.65, 1.3, r() ** 2) * u, alpha: lerp(1, .34, clamp01((at + .62) / 1.4)) * lerp(.45, 1, r()) }));
  });
  if (!COMET.art) {
    const dot = (size, stops) => { const cv = document.createElement('canvas'), r = size / 2; cv.width = cv.height = size; const c = cv.getContext('2d'), g = c.createRadialGradient(r, r, 0, r, r, r); for (const [at, colour, a] of stops) g.addColorStop(at, depthAlphaColour(colour, a)); c.fillStyle = g; c.fillRect(0, 0, size, size); return cv; };
    COMET.art = { soft: dot(128, [[0, C.paper, 1], [.18, C.paper, .62], [.45, C.paper, .2], [.75, C.paper, .05], [1, C.paper, 0]]), warm: dot(128, [[0, C.warm, .9], [.25, C.warm, .42], [.6, C.warm, .12], [1, C.warm, 0]]), core: dot(64, [[0, C.white, 1], [.4, C.white, 1], [.62, C.paper, .5], [1, C.paper, 0]]) };
  }
  if (!COMET.cv) { const cv = COMET.cv = document.createElement('canvas'); cv.className = 'comet'; cv.setAttribute('aria-hidden', 'true'); document.querySelector('.marker-layer').after(cv); COMET.c = cv.getContext('2d'); COMET.seen = 1; }
  return COMET.plan = { u, view: whole ? view : null, corners: Q.knots.map(m), way, dist, tail, go, from, start, gather, fuse, strands, sparks: [...cometSparks(n[0], way, timeOf, end, 5), ...cometSparks(n[1], way, timeOf, end, 77, true)],
    land: fuse.corners, close: fuse.close, end, pass: p => { const at = m(p); let best = 0, near = Infinity; for (let d = 0; d < way.len; d += 10) { const v = way.at(d), gap = Math.hypot(v.x - at[0], v.y - at[1]); if (gap < near) { near = gap; best = d; } } return timeOf(best); } };
}

const cometDot = (c, art, x, y, r, a) => { if (a <= .003) return; c.globalAlpha = Math.min(1, a); c.drawImage(art, x - r, y - r, r * 2, r * 2); };
const cometLine = (c, x0, y0, x1, y1) => { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };
// The map's four pointed star; pinch: how far its waist is from the middle.
function cometStar(c, x, y, r, pinch, turn = 0) {
  c.beginPath(); c.moveTo(x + Math.cos(turn) * r, y + Math.sin(turn) * r);
  for (let i = 1; i <= 4; i++) { const a = turn + i * COMET_TURN / 4, b = a - COMET_TURN / 8; c.quadraticCurveTo(x + Math.cos(b) * r * pinch, y + Math.sin(b) * r * pinch, x + Math.cos(a) * r, y + Math.sin(a) * r); }
  c.fill();
}

function cometFuseDraw(c, P, t) {
  const { soft, core, warm } = COMET.art, { u, fuse: F } = P, hot = 230 * u;
  // A stretch of the frame from a to b (clockwise), side by side.
  const edge = (a, b) => { for (let lap = Math.floor(a / F.round), i = 0; lap * F.round + F.sides[i] < b;) { const p = lap * F.round + F.sides[i]; if (++i === 4) { i = 0; lap++; } const q = lap * F.round + F.sides[i], from = Math.max(a, p), to = Math.min(b, q); if (to > from) { const z = F.at(to); cometLine(c, ...F.at(from), ...z); } } };
  const run = (l, dir, from, to) => dir > 0 ? edge(l.p + from, l.p + to) : edge(l.p - to, l.p - from);
  const held = .55 * (1 - smooth(F.close + .1, F.close + .6, t)); // the lit line hands over to the map's own frame
  c.strokeStyle = C.paper; c.lineCap = 'butt';
  for (const g of F.gaps) for (const [l, dir, stop] of g.runs) {
    const age = t - l.t; if (age <= 0) continue;
    const full = age * F.speed, d = Math.min(full, stop), cool = 1 - clamp01((full - stop) / (hot * 1.2));
    c.lineWidth = 1.2 * u; c.globalAlpha = held; run(l, dir, 0, d);
    // Behind the light the line stays hot for a moment: short pieces, each a little cooler.
    if (cool > 0) for (let i = 0; i < 7 && d > hot * i / 7; i++) { c.lineWidth = lerp(2.6, 1.2, i / 7) * u; c.globalAlpha = (1 - i / 7) ** 1.6 * .75 * cool; run(l, dir, Math.max(0, d - hot * (i + 1) / 7), d - hot * i / 7); }
    const [x, y] = F.at(l.p + dir * d), live = full < stop ? Math.min(1, age / .12) : 1 - clamp01((full - stop) / (170 * u));
    cometDot(c, warm, x, y, 34 * u, .5 * live); cometDot(c, soft, x, y, 15 * u, .9 * live); cometDot(c, core, x, y, 3.4 * u, live);
  }
  // Where two lights meet, a small star opens and closes.
  c.fillStyle = C.white;
  for (const g of F.gaps) {
    const q = (t - g.met) / .7; if (q <= 0 || q >= .87) continue;
    const k = Math.sin(Math.PI * (q * 1.15) ** .6), [x, y] = F.at(g.a.p + g.runs[0][2]); cometDot(c, soft, x, y, 30 * u, .55 * k); c.globalAlpha = k; cometStar(c, x, y, 13 * u * k, .06);
  }
  // Each knot answers as it turns: one ring that opens and is gone.
  c.lineWidth = 1.1 * u;
  P.corners.forEach(([x, y], i) => { const q = (t - P.land[i]) / .75; if (q <= 0 || q >= 1) return; const e = 1 - (1 - q) ** 3; cometDot(c, soft, x, y, lerp(18, 46, e) * u, .5 * (1 - q) ** 1.5); c.globalAlpha = .7 * (1 - q) ** 1.3; c.beginPath(); c.arc(x, y, lerp(13, 34, e) * u, 0, COMET_TURN); c.stroke(); });
}

function cometGather(c, P, t) {
  // Each star rises out of the count and takes its place on a turning ring, and the ring closes on one point.
  const K = FIND_PLAY.all.comet, n = K.stars; c.fillStyle = C.paper;
  for (let i = 0; i < n; i++) {
    const t0 = i * K.stagger, q = (t - t0) / (P.go - t0); if (q <= 0 || q >= 1) continue;
    const rise = smooth(0, .6, q), ring = Math.sin(Math.PI * q ** .78) ** 1.15 * K.ring * P.u, a = i / n * COMET_TURN + 1.1 + 4.6 * q ** 1.8, whole = 1 - smooth(.8, 1, q), k = Math.min(1, q / .12);
    const x = lerp(P.start[0], P.gather[0], rise) + Math.cos(a) * ring, y = lerp(P.start[1], P.gather[1], rise) + Math.sin(a) * ring * .8;
    cometDot(c, COMET.art.soft, x, y, 15 * P.u, .42 * k); c.globalAlpha = k * lerp(.35, 1, whole); cometStar(c, x, y, lerp(3.2, lerp(5, 8.2, smooth(0, .4, q)), whole) * P.u, .12);
  }
}

const COMET_CORE = [[0, 1], [.12, .82], [.42, .3], [.78, .06], [.92, 0]], COMET_LINES = [[0, .95], [.3, .6], [.72, .18], [1, 0]];
function cometTail(c, P, D, t) {
  const { soft, warm } = COMET.art, u = P.u, L = Math.min(D, P.tail), whole = Math.min(1, L / (260 * u)), S = COMET_TAIL; if (L < 6) return;
  // Where the light was, its normal (over a few px, so lines beside the way do not kink) and how far the tail has opened there.
  const sample = (v, k) => { const s = L * k, d = D - s, p = P.way.at(d), a = P.way.at(d - 7), b = P.way.at(d + 7), n = Math.hypot(b.x - a.x, b.y - a.y); v.d = d; v.s = s; v.x = p.x; v.y = p.y; v.nx = (a.y - b.y) / n; v.ny = (b.x - a.x) / n; v.open = Math.sqrt(14 * u * s / (1 + s / (110 * u))) + s * .052; return v; };
  // Soft light under it all: long spots laid end over end, so its edges never show.
  const spot = {}, m = 16, step = L / m * 1.9;
  for (let i = 0; i < m; i++) {
    const k = (i + .5) / m, v = sample(spot, k), x = v.x + v.nx * v.open * .16, y = v.y + v.ny * v.open * .16;
    c.save(); c.transform(v.ny * step, -v.nx * step, v.nx, v.ny, x, y);
    for (const [art, half, a] of [[soft, v.open * 1.15 + 9 * u, .13 * (1 - k) ** 1.5], [warm, v.open * .9 + 12 * u, .22 * Math.max(0, 1 - k * 2.2) ** 1.3]]) if (a > .003) { c.globalAlpha = a * whole; c.drawImage(art, -1, -half, 2, half * 2); }
    c.restore();
  }
  for (const v of S) sample(v, v.k);
  // The bright core, a blade that narrows from the light.
  c.fillStyle = C.white; let ax, ay, bx, by;
  for (let i = 0; i <= COMET_N && (!i || S[i - 1].k < .92); i++) {
    const v = S[i], o = -v.open * .17, half = lerp(4.8, .4, Math.min(1, v.k / .92) ** .5) * u, x0 = v.x + v.nx * (o + half), y0 = v.y + v.ny * (o + half), x1 = v.x + v.nx * (o - half), y1 = v.y + v.ny * (o - half);
    if (i) { c.globalAlpha = cometRamp(COMET_CORE, (S[i - 1].k + v.k) / 2); c.beginPath(); c.moveTo(ax, ay); c.lineTo(x0, y0); c.lineTo(x1, y1); c.lineTo(bx, by); c.fill(); }
    ax = x0; ay = y0; bx = x1; by = y1;
  }
  c.strokeStyle = C.paper;
  for (const q of P.strands) {
    c.lineWidth = q.width; let x0, y0;
    for (let i = 0; i <= COMET_N && (!i || S[i - 1].k < q.len); i++) {
      const v = S[i], o = v.open * q.at + Math.sin(v.d * q.f - t * q.speed + q.phase) * q.sway * v.s / 700, x = v.x + v.nx * o, y = v.y + v.ny * o;
      if (i) { const k = (S[i - 1].k + v.k) / 2; c.globalAlpha = q.alpha * whole * cometRamp(COMET_LINES, k) * clamp01((q.len - k) / .15); cometLine(c, x0, y0, x, y); }
      x0 = x; y0 = y;
    }
  }
}

function cometSparksDraw(c, P, t) {
  const { core, warm } = COMET.art, u = P.u;
  for (const p of P.sparks) {
    const a = t - p.t; if (a <= 0 || a >= p.life) continue;
    const q = a / p.life, gone = (1 - Math.exp(-p.drag * a)) / p.drag * u, s = p.from, x = s.x + (s.dx * p.v - s.dy * p.side) * gone, y = s.y + (s.dy * p.v + s.dx * p.side) * gone + .5 * p.g * a * a * u;
    const k = Math.min(1, a / .08) * (1 - q) ** 1.5 * (p.tw ? .68 + .32 * Math.sin(a * p.tw + p.d) : 1), r = p.r * u * (1 - .45 * q);
    if (p.star) { c.globalAlpha = k; c.fillStyle = p.warm ? C.warm : C.paper; cometStar(c, x, y, r * 3.6, .1); } else cometDot(c, p.warm ? warm : core, x, y, r * (p.warm ? 3.4 : 1.9), k);
  }
}

function cometLight(c, P, D, t, k) {
  const { soft, core, warm } = COMET.art, { x, y } = P.way.at(D), beat = 1 + .04 * Math.sin(t * 5.2), r = 5 * P.u * (.5 + .5 * k);
  cometDot(c, warm, x, y, r * 15 * beat, .26 * k); cometDot(c, soft, x, y, r * 7.5 * beat, .36 * k); cometDot(c, soft, x, y, r * 3.4, .85 * k);
  c.fillStyle = C.white; c.globalAlpha = .9 * k; cometStar(c, x, y, r * 6.2 * beat, .02); c.globalAlpha = .55 * k; cometStar(c, x, y, r * 3 * beat, .05, COMET_TURN / 8); cometDot(c, core, x, y, r * 2, k);
}

export function cometDraw(t, cam) {
  const P = COMET.plan, { cv, c } = COMET; if (!P) return;
  const dpr = Math.min(DEPTH.dpr, window.devicePixelRatio || 1), w = Math.round(VIEW.w * dpr), h = Math.round(VIEW.h * dpr);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  const v = P.view, k = v ? cam.s / v.s : 1, [near, far] = FIND_PLAY.all.comet.leave, seen = 1 - smooth(near, far, Math.max(k, 1 / k));
  if (seen !== COMET.seen) cv.style.opacity = COMET.seen = seen;
  // The stars leave the count itself, which lies over the map: so does the canvas, until they have gathered.
  cv.classList.toggle('over', !!P.from && t < P.go - .1);
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h); if (!seen) return;
  c.setTransform(dpr * k, 0, 0, dpr * k, v ? dpr * (cam.tx - v.tx * k) : 0, v ? dpr * (cam.ty - v.ty * k) : 0); c.globalCompositeOperation = 'lighter';
  if (v) cometFuseDraw(c, P, t);
  if (P.from && t < P.go) cometGather(c, P, t);
  const grown = smooth(P.go - .22, P.go + .2, t), D = P.dist(t);
  if (grown > 0) { cometTail(c, P, D, t); cometSparksDraw(c, P, t); cometLight(c, P, D, t, grown); }
}
export function cometEnd() { COMET.cv?.remove(); COMET.cv = COMET.c = COMET.plan = null; }
