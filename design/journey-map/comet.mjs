// The comet that crosses the map once everything is found (findall.mjs runs it when the camera is out). 2026-12-22, Dan: "the
// one that crosses the map after you find all the secrets, it just doesnt look good". Of three versions he took this one, with
// two notes: "the stars should come out single file first then go into becoming a comet" and "have the comet shoot at a nicer
// arc". 2026-12-23: "Can you make it more dramatic?", "Not just the flight, but the whole animation". So, in order:
// - the page goes dark, and the twelve finds' stars leave the found count one behind the other, each lighting its own bit of it;
// - the first slows and the rest run up into it; the one star is held, pulls in light from all around, draws back and tightens
//   while the dark gets deepest;
// - it is let go: a front of light runs out over the map, sparks fly back, and the comet crosses, lighting what it passes. The
//   frame lights where it crosses it, and that light runs both ways round to the corner knots;
// - it falls out of sight on the left. After a breath in the dark its light comes back from there and sweeps the dark off the
//   page; each find opens a star and answers as it is reached, and a shower of falling stars follows.
// File and comet keep to one arc: up from the count, over the top of the map and down the other side. Nothing flashes (Dan, on
// the supernova: "nope no more flashing"): every light swells and fades, and every speed changes smoothly.
// It replaces the dash round the frame: its tail ran in screen px and its head in map units, so at any scale but 1 the two
// came apart.
// One canvas over the page, there for the lap only. A drawing is a function of the lap's age and nothing else, in px of the view
// the lap was planned in; when the camera leaves, it stays on the map and fades as the map grows, and the dark lifts at once.
// Every mark is a straight line, a circle, a soft sprite, a gradient or a small shape. Chrome pays for any other path by the area
// of its box, on every frame (part 10, lag-5), so the tail's long lines are drawn in short pieces. All of it but the dark is
// added as light ('lighter'), so where two pieces meet their edges add up and no seam shows.
import { C, DEPTH, FIND_PLAY } from './data.mjs';
import { rnd } from './art.mjs';
import { VIEW, clamp01, lerp, smooth } from './trip.mjs';
import { depthAlphaColour } from './depth.mjs';

const COMET = { cv: null, c: null, seen: 1, plan: null, art: null }, COMET_N = 40, COMET_TURN = Math.PI * 2;
// The tail's samples from the light back, reused on every frame: closer together near the light, where it is brightest.
const COMET_TAIL = Array.from({ length: COMET_N + 1 }, (_, i) => ({ k: (i / COMET_N) ** 1.35 }));

// A value along the tail (0 at the light, 1 at its end) from [place, value] pairs.
const cometRamp = (pairs, k) => { let i = 1; while (i < pairs.length - 1 && pairs[i][0] < k) i++; const [a, va] = pairs[i - 1], [b, vb] = pairs[i]; return lerp(va, vb, clamp01((k - a) / (b - a))); };

// A way through points, read by distance; before its start and past its end it goes straight on.
function cometWay(P) {
  const L = [0]; let at = 0;
  for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  return { len: L.at(-1), at: d => {
    while (at > 0 && L[at] > d) at--; while (at < P.length - 2 && L[at + 1] < d) at++;
    const a = P[at], b = P[at + 1], w = L[at + 1] - L[at], t = (d - L[at]) / w;
    return { x: lerp(a[0], b[0], t), y: lerp(a[1], b[1], t), dx: (b[0] - a[0]) / w, dy: (b[1] - a[1]) / w };
  } };
}

// The arc: one ellipse from the count up, over its top and down past the window's left edge (left), with no straight stretch.
// swing: how many degrees before its widest point it starts; that point stays inside right. Past the top it may open wider,
// bent the same there, so that it always reaches the edge.
function cometArc([sx, sy], [tx, ay], swing, left, right) {
  const ax = Math.min(tx, sx - 60), rx = Math.max(sx - ax, Math.min((sx - ax) / Math.cos(swing * Math.PI / 180), right - ax)), from = -Math.acos((sx - ax) / rx), ry = (sy - ay) / (1 - Math.sin(from)), wide = Math.max(1, (ax - left) / (rx * .94)), P = [];
  for (let i = 0; i <= 240; i++) {
    const q = lerp(from, Math.PI, i / 240), k = q > Math.PI / 2 ? wide : 1; P.push([ax + rx * k * Math.cos(q), ay + ry * k * k * (1 - Math.sin(q))]);
    if (P.at(-1)[0] < left) break;
  }
  return P;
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

// The pace: thrown from rest, it slows as it hangs over the map and then falls away faster and faster. Shares of the way by
// shares of the time, read from a table; past the end it keeps its last speed. over: where on the way it hangs.
function cometPace([slow, width], over) {
  const N = 240, X = [0], T = [0], speed = x => Math.sqrt(Math.min(1, x / .09)) * (1 - slow * Math.exp(-(((x - over) / width) ** 2))) * (1 + .7 * smooth(over + .12, 1, x));
  for (let i = 1; i <= N; i++) { X.push((i / N) ** 2); T.push(T[i - 1] + (X[i] - X[i - 1]) / speed((X[i] + X[i - 1]) / 2)); }
  const all = T[N], last = (1 - X[N - 1]) / (all - T[N - 1]) * all;
  return q => { if (q <= 0) return 0; if (q >= 1) return 1 + (q - 1) * last; const t = q * all; let a = 0, b = N; while (b - a > 1) { const m = a + b >> 1; if (T[m] <= t) a = m; else b = m; } return lerp(X[a], X[b], (t - T[a]) / (T[b] - T[a])); };
}

// Sparks: each is born where the light passes, keeps some of its speed, slows and falls. slow ones hang in the tail.
function cometSparks(n, way, first, timeOf, end, seed, slow = false) {
  const r = rnd(seed), pick = (a, b) => lerp(a, b, r());
  return Array.from({ length: n }, () => {
    const d = lerp(first, way.len, slow ? pick(.3, .8) : r()), t = timeOf(d) + (slow ? pick(.02, .12) : .012 * r());
    const s = slow ? { v: pick(4, 40), side: (r() - .5) * pick(20, 90), g: pick(6, 20), drag: 1.4, life: pick(1.3, 2.6), r: pick(.9, 1.7), warm: r() < .2, star: r() < .5, tw: pick(4, 8) }
      : { v: pick(10, 170), side: (r() - .5) * pick(30, 150), g: pick(16, 90), drag: pick(1.6, 3.2), life: lerp(.5, 1.9, r() ** 1.5), r: lerp(.75, 1.9, r() ** 2), warm: r() < .3, star: r() < .1, tw: r() < .45 ? pick(9, 18) : 0 };
    return { ...s, d, t, from: way.at(d), life: Math.max(.01, Math.min(s.life, end - .05 - t)) }; // none is cut off when the canvas goes
  });
}

// What it throws back as it sets off: a wide cone of sparks, in the others' own terms (v along its way, side across it).
function cometBurst(n, from, t0, end, seed) {
  const r = rnd(seed), pick = (a, b) => lerp(a, b, r());
  return Array.from({ length: n }, () => { const t = t0 + .05 * r(), a = (r() - .5) * 2.7 * lerp(.35, 1, r()), v = lerp(260, 1750, r() ** 1.5); return { t, d: 0, from, life: Math.max(.01, Math.min(lerp(.55, 2.2, r() ** 1.5), end - .05 - t)), v: -Math.cos(a) * v, side: Math.sin(a) * v, g: pick(20, 150), drag: pick(2.6, 4.6), r: lerp(.7, 2.2, r() ** 2), warm: r() < .42, star: r() < .12, tw: r() < .5 ? pick(9, 18) : 0, streak: true }; });
}

// Plans a lap for the view it runs in and puts its canvas up. from: the star in the found count, or null when that is not
// shown (the comet then comes in from the right, whole); places: the finds on the map, [id, place]. The times it returns are
// seconds from the lap's start: land, when the light reaches each knot; close, when the whole frame is lit; reach(p), when the
// last light passes a place on the map, and answers, when it passes each find; end, when it is over.
export function cometStart(cam, from, places = []) {
  const Q = FIND_PLAY.all, K = Q.comet, { w, h } = VIEW, F = Q.frame;
  const boxOf = v => [F[0] * v.s + v.tx, F[1] * v.s + v.ty, (F[0] + F[2]) * v.s + v.tx, (F[1] + F[3]) * v.s + v.ty];
  // A camera the reader stopped on its way out may show only part of the map: the comet then crosses the window on its own, by
  // the way it takes over the whole map, and no frame is lit.
  const now = boxOf(cam), whole = now[0] > -9 && now[1] > -9 && now[2] < w + 9 && now[3] < h + 9;
  const view = whole ? { ...cam } : { s: VIEW.s0, tx: VIEW.ox, ty: VIEW.oy }, box = boxOf(view), m = p => [p[0] * view.s + view.tx, p[1] * view.s + view.ty];
  const u = VIEW.phone ? K.unit[0] : Math.max(K.unit[1], Math.min(K.unit[2], view.s)), wide = w - box[2] > K.beside * u, one = wide ? 0 : 1;
  const way = cometWay(cometArc(from || [w + 260 * u, h * .92], m(K.top[one]), K.swing[one], -90 * u, w - 40 * u)), tail = wide ? Math.min(K.tail[0] * u, w * .8) : K.tail[1] * u;
  // The dark begins to fall, and lead later the stars set out along the way as beads on a string, gap apart. Once the last is out
  // (set) the first slows to a drift and the others run up into it, faster and faster, all of them by full. There the light is
  // held: it eases to a stop, draws back like a bow, and is let go.
  const n = K.stars - 1, gap = K.gap[one] * u, v = gap / K.each, drift = K.drift * u, lead = from ? K.lead : 0, set = from ? lead + .08 + (n + .6) * K.each : 0, full = from ? set + K.rush : 0, go = full + (from ? K.hold : K.dusk * .6), ease = .22;
  const leave = t => { const q = Math.max(0, t - lead); return v * (q - .08 * (1 - Math.exp(-q / .08))); };
  const first = t => { const q = Math.max(0, t - set); return from ? leave(Math.min(t, set)) + drift * q + (v - drift) * .16 * (1 - Math.exp(-q / .16)) : 0; };
  const held = first(full), rest = t => from ? held + drift * ease * (1 - Math.exp((full - t) / ease)) - K.back * u * smooth(.4, 1, (t - full) / (go - full)) : 0, root = rest(go), time = K.time[one];
  let apex = 0; for (let d = 0, y = Infinity; d < way.len; d += 8) { const p = way.at(d); if (p.y < y) { y = p.y; apex = d; } }
  const pace = cometPace(K.hang, (apex - root) / (way.len - root)), dist = t => t < full ? first(t) : t < go ? rest(t) : root + (way.len - root) * pace((t - go) / time);
  const timeOf = d => { let a = go, b = go + time; for (let i = 0; i < 24; i++) { const c = (a + b) / 2; if (dist(c) < d) a = c; else b = c; } return b; };
  const pull = from ? 2 * (held + n * gap - leave(full)) / K.rush ** 2 : 0, file = t => leave(t) + pull * Math.max(0, t - set) ** 2 / 2;
  // Where the way crosses the frame, and when. Where the file has crossed it, it is lit as the comet sets off.
  const [x0, y0, x1, y1] = box, inside = p => p.x > x0 && p.x < x1 && p.y > y0 && p.y < y1, lights = [];
  for (let d = 4, was = inside(way.at(0)); d < way.len; d += 4) {
    const p = way.at(d), is = inside(p); if (is === was) continue; was = is;
    lights.push({ t: Math.max(timeOf(d), go + .1), p: [[Math.abs(p.y - y0), p.x - x0], [Math.abs(p.x - x1), x1 - x0 + p.y - y0], [Math.abs(p.y - y1), 2 * x1 - x0 - p.x + y1 - y0], [Math.abs(p.x - x0), 2 * (x1 - x0 + y1) - y0 - p.y]].sort((a, b) => a[0] - b[0])[0][1] });
  }
  if (!lights.length) lights.push({ t: go + .1, p: 2 * x1 - x0 + y1 - y0 - (x0 + x1) / 2 });
  // It falls out of sight. After a breath in the dark its light comes back from where it fell and sweeps over everything.
  const fuse = cometFuse(box, lights, K.fuse[one] * u); let out = way.len; for (let d = way.len; d > 0 && way.at(d).x < 0; d -= 4) out = d;
  const { x: ex, y: ey } = way.at(out), swell = timeOf(out) + K.hush, soft = K.soft[one] * u, far = Math.max(...[[0, 0], [w, 0], [0, h], [w, h]].map(q => Math.hypot(q[0] - ex, q[1] - ey))) + soft;
  const front = t => far * (1 - (1 - clamp01((t - swell) / K.sweep)) ** 1.7), reach = p => { const at = m(p); return swell + K.sweep * (1 - (1 - Math.min(1, Math.hypot(at[0] - ex, at[1] - ey) / far)) ** (1 / 1.7)); };
  const end = Math.max(fuse.close + 1.1, swell + K.after), many = K.sparks[one], r = rnd(K.seed), pick = (a, b) => lerp(a, b, r());
  // The tail's fine lines run in loose bundles that sway together, dense and bright along the outer edge of the curve.
  const strands = K.bundles.flatMap(([at, count]) => {
    const f = pick(.0022, .0052) / u, phase = r() * COMET_TURN, speed = pick(1.1, 2.4), sway = pick(3, 9);
    return Array.from({ length: wide ? count : Math.ceil(count * .6) }, () => ({ at: at + (r() - .5) * .26, len: pick(.45, 1) * lerp(1, .82, clamp01(at)), f: f * pick(.85, 1.15), phase: phase + (r() - .5) * .9, speed, sway: sway * pick(.5, 1.2), width: lerp(.65, 1.5, r() ** 2) * u, alpha: lerp(1, .34, clamp01((at + .62) / 1.4)) * pick(.45, 1) }));
  });
  // The pull: motes from all around that spiral into the held star, each faster the nearer it gets, all of them in as it goes.
  const motes = Array.from({ length: from ? K.motes[one] : 0 }, () => { const d = pick(.5, .95), t = lerp(full - .35, go - d - .03, r() ** .8); return { t, d, a: r() * COMET_TURN, r: pick(...K.pull) * u, spin: pick(.5, 1.1), w: pick(.7, 1.7) * u, warm: r() < .3 }; });
  // The shower that follows the light, along the comet's own last heading; fainter where the map is.
  const { dx: fx, dy: fy } = way.at(out * .93), falls = Array.from({ length: K.falls[one] }, () => { const life = pick(.55, 1.1), near = r() ** 1.5, x = r() * 1.4 * w, over = x - w * .2 * fx / fy > x0 - 40 && x < x1 + 60; return { t: swell + .1 + (end - swell - life - .25) * r() ** 1.35, life, x, y: pick(-.15, .6) * h, v: lerp(480, 1400, near) * u, len: lerp(80, 330, near) * u, w: lerp(.7, 2.3, near) * u, a: lerp(.5, 1, near) * (over ? .5 : 1), warm: r() < .28 }; });
  if (!COMET.art) {
    const dot = (size, stops, grain) => {
      const cv = document.createElement('canvas'), r = size / 2; cv.width = cv.height = size; const c = cv.getContext('2d', { willReadFrequently: !!grain }), g = c.createRadialGradient(r, r, 0, r, r, r); for (const [at, colour, a] of stops) g.addColorStop(at, depthAlphaColour(colour, a)); c.fillStyle = g; c.fillRect(0, 0, size, size);
      // The night is only a few greys deep, so a smooth hole in it that stays put would show as rings, one per grey. A little grain
      // hides them.
      if (grain) { const all = c.getImageData(0, 0, size, size), d = all.data, q = rnd(7); for (let i = 3; i < d.length; i += 4) d[i] += (q() * 2 - 1) * Math.min(d[i], 255 - d[i], grain); c.putImageData(all, 0, 0); }
      return cv;
    };
    const LAMP = [[0, C.black, 1], [.22, C.black, .86], [.45, C.black, .5], [.7, C.black, .16], [.88, C.black, .03], [1, C.black, 0]];
    COMET.art = { soft: dot(128, [[0, C.paper, 1], [.18, C.paper, .62], [.45, C.paper, .2], [.75, C.paper, .05], [1, C.paper, 0]]), warm: dot(128, [[0, C.warm, .9], [.25, C.warm, .42], [.6, C.warm, .12], [1, C.warm, 0]]), core: dot(64, [[0, C.white, 1], [.4, C.white, 1], [.62, C.paper, .5], [1, C.paper, 0]]),
      lamp: dot(256, LAMP), still: dot(512, LAMP, 9) };
  }
  if (!COMET.cv) { const cv = COMET.cv = document.createElement('canvas'); cv.className = 'comet over'; cv.setAttribute('aria-hidden', 'true'); document.querySelector('#sky').after(cv); COMET.c = cv.getContext('2d'); COMET.seen = 1; }
  return COMET.plan = { u, view: whole ? view : null, now: { ...cam }, left: null, corners: Q.knots.map(m), way, dist, tail, root, from, n, gap, file, set, full, go, fuse, strands, motes, falls, fall: [fx, fy], out, exit: [ex, ey], swell, soft, glow: Math.min(K.glow[one] * u, h * 1.1), far, front, reach, cut: document.querySelector('.jm-cut'),
    answers: whole ? places.map(([id, p]) => ({ id, at: m(p), t: reach(p) })) : [], sparks: [...cometSparks(many[0], way, root, timeOf, end, 5), ...cometSparks(many[1], way, root, timeOf, end, 77, true), ...cometBurst(many[2], way.at(root), go, end, 31)], land: fuse.corners, close: fuse.close, end };
}

const cometDot = (c, art, x, y, r, a) => { if (a <= .003) return; c.globalAlpha = Math.min(1, a); c.drawImage(art, x - r, y - r, r * 2, r * 2); };
const cometLine = (c, x0, y0, x1, y1) => { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };
// A wide glow: a gradient, which the browser dithers, where a scaled up sprite would show its steps.
const cometGlow = (c, colour, x, y, r, a, stops, from = 0) => { if (a <= .003) return; const g = c.createRadialGradient(x, y, Math.max(0, from), x, y, r); for (const [at, v] of stops) g.addColorStop(at, depthAlphaColour(colour, v * a)); c.globalAlpha = 1; c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
// side: the angle a ring is brightest at (it fades to nothing on the far side); without one it is even all round.
const cometRing = (c, x, y, r, width, a, side = null) => {
  if (a <= .003 || r <= 0) return; const dx = Math.cos(side) * r, dy = Math.sin(side) * r, g = side === null ? null : c.createLinearGradient(x + dx, y + dy, x - dx, y - dy);
  if (g) for (const [at, k] of [[0, 1], [.35, .5], [.8, 0]]) g.addColorStop(at, depthAlphaColour(C.paper, k)); c.strokeStyle = g || C.paper; c.globalAlpha = a; c.lineWidth = width; c.beginPath(); c.arc(x, y, r, 0, COMET_TURN); c.stroke();
};
// The map's four pointed star; pinch: how far its waist is from the middle.
function cometStar(c, x, y, r, pinch, turn = 0) {
  c.beginPath(); c.moveTo(x + Math.cos(turn) * r, y + Math.sin(turn) * r);
  for (let i = 1; i <= 4; i++) { const a = turn + i * COMET_TURN / 4, b = a - COMET_TURN / 8; c.quadraticCurveTo(x + Math.cos(b) * r * pinch, y + Math.sin(b) * r * pinch, x + Math.cos(a) * r, y + Math.sin(a) * r); }
  c.fill();
}

// How the light burns: size, from one of the file's stars (0) to the comet (1), swelling while it is held, drawn tight just
// before it goes and thrown wide as it does; lamp, how far it lights the dark, in units.
function cometBurn(P, D, t) {
  const joined = !P.from ? 1 : t < P.full ? clamp01((P.file(t) - D) / (P.n * P.gap)) : 1, q = clamp01((t - P.full) / (P.go - P.full)), a = t - P.go;
  if (a < 0) return { joined, size: joined * (.62 + (P.from ? .3 * smooth(0, .55, q) - .5 * smooth(.6, 1, q) : 0)), lamp: lerp(120, 330, joined) + (P.from ? 90 * smooth(0, .55, q) - 260 * smooth(.6, 1, q) : 0), q };
  const kick = smooth(0, .12, a) * Math.exp(-a / .45); return { joined, size: lerp(P.from ? .42 : .62, 1, smooth(0, .16, a)) + .45 * kick, lamp: lerp(160, 460, smooth(0, .25, a)) + 330 * kick, q: 1 };
}

// The dark that falls over the page for a lap, and the light that opens it: round every star, along the comet and its tail, and
// at last from where the comet fell, for good.
function cometNight(c, P, D, t, burn, box, night) {
  if (night <= .003) return; const u = P.u, R = P.front(t), [ex, ey] = P.exit, hole = (x, y, r, a, art = COMET.art.lamp) => cometDot(c, art, x, y, r * u, a);
  if (t < P.swell) { c.globalAlpha = night; c.fillStyle = C.shade; }
  else { if (R >= P.far) return; const g = c.createRadialGradient(ex, ey, Math.max(0, R - P.soft), ex, ey, R); g.addColorStop(0, depthAlphaColour(C.shade, 0)); g.addColorStop(.5, depthAlphaColour(C.shade, night * .42)); g.addColorStop(1, depthAlphaColour(C.shade, night)); c.globalAlpha = 1; c.fillStyle = g; }
  c.fillRect(...box); c.globalCompositeOperation = 'destination-out';
  if (P.from && t < P.full) { const S = P.file(t); for (let i = 1; i <= P.n; i++) { const d = S - i * P.gap; if (d <= 0) break; if (d < D) { const p = P.way.at(d); hole(p.x, p.y, 105, .5 * Math.min(1, d / (40 * u))); } } hole(...P.from, 90, .6 * smooth(0, .4, t) * (1 - smooth(P.set, P.set + .6, t))); }
  const a = t - P.go; if (a > 0 && a < 1.5) { const { x, y } = P.way.at(P.root), r = cometShock(a) * u, g = c.createRadialGradient(x, y, Math.max(0, r - 420 * u), x, y, r + 60 * u), k = .62 * smooth(0, .12, a) * (1 - a / 1.5) ** 1.3; for (const [at, v] of [[0, 0], [.55, .5], [.8, 1], [1, 0]]) g.addColorStop(at, depthAlphaColour(C.black, v * k)); c.globalAlpha = 1; c.fillStyle = g; c.fillRect(...box); }
  const p = P.way.at(D), L = Math.min(D - P.root, P.tail); if (P.from || t > P.go) hole(p.x, p.y, burn.lamp, .92 * Math.min(1, D / (60 * u) || 0), P.from && t > P.full && t < P.go + .1 ? COMET.art.still : COMET.art.lamp);
  if (t > P.go) for (let i = 1; i < 8; i++) { const q = P.way.at(D - L * i / 8), k = i / 8; hole(q.x, q.y, lerp(burn.lamp, 230, Math.sqrt(k)), .8 * (1 - k) ** 1.2 * smooth(0, .5, t - P.go)); }
  for (const g of P.fuse.gaps) for (const [l, dir, stop] of g.runs) { const age = t - l.t; if (age <= 0) continue; const [x, y] = P.fuse.at(l.p + dir * Math.min(age * P.fuse.speed, stop)); hole(x, y, 150, .7 * Math.min(1, age / .15) * (1 - smooth(g.met, g.met + .7, t))); }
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
    cometDot(c, warm, x, y, 42 * u, .55 * live); cometDot(c, soft, x, y, 18 * u, .9 * live); cometDot(c, core, x, y, 3.8 * u, live);
  }
  // Where two lights meet, a small star opens and closes.
  c.fillStyle = C.white;
  for (const g of F.gaps) {
    const q = (t - g.met) / .7; if (q <= 0 || q >= .87) continue;
    const k = Math.sin(Math.PI * (q * 1.15) ** .6), [x, y] = F.at(g.a.p + g.runs[0][2]); cometDot(c, soft, x, y, 34 * u, .6 * k); c.globalAlpha = k; cometStar(c, x, y, 17 * u * k, .05);
  }
  // Each knot answers as it turns: one ring that opens and is gone.
  P.corners.forEach(([x, y], i) => { const q = (t - P.land[i]) / .85; if (q <= 0 || q >= 1) return; const e = 1 - (1 - q) ** 3; cometDot(c, soft, x, y, lerp(20, 62, e) * u, .6 * (1 - q) ** 1.5); cometRing(c, x, y, lerp(13, 46, e) * u, 1.2 * u, .75 * (1 - q) ** 1.3); });
}

function cometFile(c, P, D, t) {
  // The stars behind the first, each with a short trail that grows with its speed, so that as they run up they draw out into
  // light. The count's own star glows while they leave it.
  const { soft, warm } = COMET.art, u = P.u, S = P.file(t), run = Math.min(P.gap * 1.6, (S - P.file(t - .02)) * 4.5);
  cometDot(c, warm, ...P.from, 46 * u, .3 * smooth(0, .3, t) * (1 - smooth(P.set, P.set + .5, t))); cometDot(c, soft, ...P.from, 24 * u, .5 * smooth(0, .15, t) * (1 - smooth(P.set, P.set + .3, t))); c.fillStyle = c.strokeStyle = C.paper;
  for (let i = 0; i <= P.n; i++) {
    const d = i ? S - i * P.gap : D; if (d <= 0) break; if (i && d >= D) continue;
    const { x, y } = P.way.at(d), k = Math.min(1, d / (26 * u)), left = i ? clamp01((D - d) / (22 * u)) : 1;
    for (let j = 0, a = { x, y }; j < 4 && d > run * j / 4; j++) { const b = P.way.at(Math.max(0, d - run * (j + 1) / 4)); c.lineWidth = lerp(2.4, .8, j / 3) * u; c.globalAlpha = .6 * k * (1 - j / 4); cometLine(c, a.x, a.y, b.x, b.y); a = b; }
    if (!i) continue;
    cometDot(c, warm, x, y, 34 * u, .16 * k * left); cometDot(c, soft, x, y, 18 * u, .46 * k * left); c.globalAlpha = k * left; cometStar(c, x, y, 9.6 * u * lerp(.4, 1, k) * (1 + .07 * Math.sin(t * 7 + i * 1.9)), .11);
  }
}

// What the held star does to the air around it: motes spiral in and two thin crescents close on it, slowly and then fast.
function cometPull(c, P, D, t) {
  const u = P.u, { x, y } = P.way.at(D), at = (m, q) => { const e = Math.max(0, q) ** 2.7, a = m.a + m.spin * e * 1.6, r = m.r * (1 - e); return [x + Math.cos(a) * r, y + Math.sin(a) * r]; };
  for (const m of P.motes) {
    const q = (t - m.t) / m.d; if (q <= 0 || q >= 1) continue; const p = at(m, q), b = at(m, q - .08), z = at(m, q - .16), dx = p[0] - b[0], dy = p[1] - b[1], n = m.w / Math.hypot(dx, dy) || 0, nx = -dy * n, ny = dx * n, bx = 2 * b[0] - (p[0] + z[0]) / 2, by = 2 * b[1] - (p[1] + z[1]) / 2;
    c.fillStyle = m.warm ? C.warm : C.paper; c.globalAlpha = Math.min(1, q / .35) * lerp(.4, 1, q); c.beginPath(); c.moveTo(...z); c.quadraticCurveTo(bx + nx * .5, by + ny * .5, p[0] + nx, p[1] + ny); c.lineTo(p[0] - nx, p[1] - ny); c.quadraticCurveTo(bx - nx * .5, by - ny * .5, ...z); c.fill();
  }
  for (const [from, r, side] of [[.12, 300, .6], [.42, 230, 3.4]]) { const q = clamp01(((t - P.full) / (P.go - P.full) - from) / (1 - from)); if (q > 0 && q < 1) cometRing(c, x, y, lerp(r, 9, q ** 2.1) * u, lerp(.8, 1.6, q) * u, .5 * smooth(0, .75, q) * (1 - smooth(.94, 1, q)), side + q ** 2 * 5); }
}

// The air it throws out as it goes: a thin front, brightest the way it went. cometNight lifts the dark behind it as it passes.
const cometShock = a => 1500 * (1 - Math.exp(-2.1 * a));
function cometThrow(c, P, t) {
  const a = t - P.go, u = P.u; if (a <= 0 || a >= 1.4) return; const { x, y, dx, dy } = P.way.at(P.root), side = Math.atan2(dy, dx);
  for (const [late, r, k] of [[0, 1, .5], [.1, .55, .2]]) { const b = a - late; if (b > 0) cometRing(c, x, y, (12 + r * cometShock(b)) * u, lerp(1.8, .6, b / 1.4) * u, k * smooth(0, .06, b) * (1 - b / 1.4) ** 2, side); }
}

const COMET_CORE = [[0, 1], [.12, .86], [.42, .34], [.78, .08], [.92, 0]], COMET_LINES = [[0, .95], [.3, .62], [.72, .2], [1, 0]];
function cometTail(c, P, D, t, size) {
  const { soft, warm } = COMET.art, u = P.u, L = Math.min(D - P.root, P.tail), whole = Math.min(1, L / (240 * u)), S = COMET_TAIL; if (L < 6) return;
  // Where the light was, its normal (over a few px, so lines beside the way do not kink) and how far the tail has opened there.
  const sample = (v, k) => { const s = L * k, d = D - s, p = P.way.at(d), a = P.way.at(d - 7), b = P.way.at(d + 7), n = Math.hypot(b.x - a.x, b.y - a.y); v.d = d; v.s = s; v.x = p.x; v.y = p.y; v.nx = (a.y - b.y) / n; v.ny = (b.x - a.x) / n; v.open = Math.sqrt(26 * u * s / (1 + s / (150 * u))) + s * .068; return v; };
  // Soft light under it all: long spots laid end over end, so its edges never show.
  const spot = {}, m = 16, step = L / m * 1.9;
  for (let i = 0; i < m; i++) {
    const k = (i + .5) / m, v = sample(spot, k), x = v.x + v.nx * v.open * .16, y = v.y + v.ny * v.open * .16;
    c.save(); c.transform(v.ny * step, -v.nx * step, v.nx, v.ny, x, y);
    for (const [art, half, a] of [[soft, v.open * 1.15 + 14 * u, .17 * (1 - k) ** 1.4], [warm, v.open * 1.05 + 22 * u, .34 * Math.max(0, 1 - k * 1.7) ** 1.2]]) if (a > .003) { c.globalAlpha = a * whole; c.drawImage(art, -1, -half, 2, half * 2); }
    c.restore();
  }
  for (const v of S) sample(v, v.k);
  // The bright core, a blade that narrows from the light.
  c.fillStyle = C.white; let ax, ay, bx, by;
  for (let i = 0; i <= COMET_N && (!i || S[i - 1].k < .92); i++) {
    const v = S[i], o = -v.open * .15, half = lerp(7.6, .5, Math.min(1, v.k / .92) ** .5) * u * size, x0 = v.x + v.nx * (o + half), y0 = v.y + v.ny * (o + half), x1 = v.x + v.nx * (o - half), y1 = v.y + v.ny * (o - half);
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
    const q = a / p.life, s = p.from, at = a => { const gone = (1 - Math.exp(-p.drag * a)) / p.drag * u; return [s.x + (s.dx * p.v - s.dy * p.side) * gone, s.y + (s.dy * p.v + s.dx * p.side) * gone + .5 * p.g * a * a * u]; }, [x, y] = at(a);
    const k = Math.min(1, a / .08) * (1 - q) ** 1.5 * (p.tw ? .68 + .32 * Math.sin(a * p.tw + p.d) : 1), r = p.r * u * (1 - .45 * q);
    if (p.streak && a < .8) { c.strokeStyle = p.warm ? C.warm : C.paper; c.lineWidth = r; c.globalAlpha = k * .8; cometLine(c, ...at(Math.max(0, a - .05)), x, y); }
    if (p.star) { c.globalAlpha = k; c.fillStyle = p.warm ? C.warm : C.paper; cometStar(c, x, y, r * 3.6, .1); } else cometDot(c, p.warm ? warm : core, x, y, r * (p.warm ? 3.4 : 1.9), k);
  }
}

// The light itself, from one of the file's stars to the comet.
function cometLight(c, P, D, t, { joined, size, q }) {
  const { soft, core } = COMET.art, { x, y } = P.way.at(D), born = Math.min(1, D / (26 * P.u)), beat = 1 + .04 * Math.sin(t * 5.2), u = P.u, r = 7 * u * Math.max(.45, size), tight = P.from && t < P.go ? smooth(.5, 1, q) : 0;
  cometGlow(c, C.warm, x, y, r * 24 * beat, .34 * joined, [[0, .9], [.25, .42], [.6, .12], [1, 0]]); cometDot(c, soft, x, y, r * 11 * beat, .36 * joined); cometDot(c, soft, x, y, Math.max(18 * u * (1 - joined), r * 3.6), lerp(.46, .95, joined) * born);
  c.save(); c.translate(x, y); c.scale(1, .03); cometDot(c, soft, 0, 0, 250 * u * size, .5 * joined * (1 - tight)); c.restore();
  c.fillStyle = C.white; c.globalAlpha = lerp(1, .95, joined) * born; cometStar(c, x, y, lerp(9.6, 50 * size, smooth(0, 1, joined)) * u * beat * lerp(.4, 1, born), lerp(.11, .018, joined)); c.globalAlpha = .6 * joined; cometStar(c, x, y, r * 3 * beat, .05, COMET_TURN / 8); cometDot(c, core, x, y, r * (2 + .5 * tight), joined);
}

// The ending: a glow where it fell, its light passing over the map, a star at each find it reaches, and the stars that fall after.
function cometAfter(c, P, t, lit) {
  const a = t - P.swell; if (a <= 0) return; const { soft, warm } = COMET.art, u = P.u, [ex, ey] = P.exit, R = P.front(t), glow = lit ? smooth(0, .4, a) * (1 - smooth(.45, 1.9, a)) : 0;
  cometGlow(c, C.warm, ex, ey, P.glow, glow, [[0, .8], [.2, .42], [.46, .15], [.75, .035], [1, 0]]); cometGlow(c, C.paper, ex, ey, P.glow * .55, glow, [[0, .6], [.2, .38], [.5, .12], [.78, .025], [1, 0]]);
  if (lit && R < P.far) { const k = smooth(.1, .5, a) * (1 - (R / P.far) ** 3); cometGlow(c, C.warm, ex, ey, R, k, [[0, 0], [.45, .03], [.8, .085], [.92, .06], [1, 0]], R - P.soft); cometGlow(c, C.paper, ex, ey, R, k, [[0, 0], [.45, .012], [.82, .055], [.93, .04], [1, 0]], R - P.soft); }
  c.fillStyle = C.white;
  for (const { at: [x, y], t: from } of P.answers) { const q = (t - from) / 1.25; if (q <= 0 || q >= 1) continue; const k = Math.sin(Math.PI * q ** .55), e = 1 - (1 - q) ** 3; cometDot(c, warm, x, y, 52 * u * k, .4 * k); cometDot(c, soft, x, y, 30 * u * k, .7 * k); c.globalAlpha = k; cometStar(c, x, y, 21 * u * k, .04); cometRing(c, x, y, lerp(6, 40, e) * u, 1.1 * u, .55 * (1 - q) ** 1.5); c.fillStyle = C.white; }
  const [fx, fy] = P.fall;
  for (const f of P.falls) {
    const b = t - f.t; if (b <= 0 || b >= f.life) continue; const q = b / f.life, k = Math.sin(Math.PI * q ** .7) ** .8 * f.a, d = f.v * b, len = Math.min(f.len, d); c.strokeStyle = f.warm ? C.warm : C.paper;
    for (let i = 0; i < 4; i++) { const s = d - len * i / 4, e = d - len * (i + 1) / 4; c.lineWidth = f.w * lerp(1, .4, i / 3); c.globalAlpha = k * (1 - i / 4) ** 1.4; cometLine(c, f.x + fx * s, f.y + fy * s, f.x + fx * e, f.y + fy * e); }
    cometDot(c, soft, f.x + fx * d, f.y + fy * d, f.w * 6, .8 * k);
  }
}

export function cometDraw(t, cam) {
  const P = COMET.plan, { cv, c } = COMET; if (!P) return;
  const K = FIND_PLAY.all.comet, dpr = Math.min(DEPTH.dpr, window.devicePixelRatio || 1), w = Math.round(VIEW.w * dpr), h = Math.round(VIEW.h * dpr);
  if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
  const v = P.view, k = v ? cam.s / v.s : 1, [near, far] = K.leave, seen = 1 - smooth(near, far, Math.max(k, 1 / k));
  if (seen !== COMET.seen) cv.style.opacity = COMET.seen = seen;
  // It lies over the whole page, so that the dark covers the page's own light too. Once the camera leaves, or the page cuts to
  // another view, the dark lifts and the canvas goes back under the cards and buttons. No dark for a reader who holds the camera.
  const cut = P.cut && !P.cut.hidden, off = Math.abs(cam.s / P.now.s - 1) > .002 || Math.hypot(cam.tx - P.now.tx, cam.ty - P.now.ty) > 1; if (P.left === null && (off || cut)) P.left = t;
  const lift = P.left === null ? 1 : cut ? 0 : 1 - smooth(0, .35, t - P.left); cv.classList.toggle('over', v ? lift > 0 : !!P.from && t < lerp(P.set, P.full, .6));
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, w, h); if (!seen) return;
  const x0 = v ? cam.tx - v.tx * k : 0, y0 = v ? cam.ty - v.ty * k : 0, box = [-x0 / k, -y0 / k, VIEW.w / k, VIEW.h / k]; c.setTransform(dpr * k, 0, 0, dpr * k, dpr * x0, dpr * y0);
  const D = P.dist(t), burn = cometBurn(P, D, t);
  if (v) cometNight(c, P, D, t, burn, box, lift * lerp(K.dark[0] * smooth(0, K.dusk, t), K.dark[1], smooth(P.full, P.go, t)));
  c.globalCompositeOperation = 'lighter'; if (v) cometFuseDraw(c, P, t);
  if (P.from && t < P.full) cometFile(c, P, D, t); if (P.from && t < P.go) cometPull(c, P, D, t);
  cometThrow(c, P, t); if (t > P.go) cometTail(c, P, D, t, burn.size); cometSparksDraw(c, P, t); if ((P.from || t > P.go) && D <= P.out + 300 * P.u) cometLight(c, P, D, t, burn); cometAfter(c, P, t, v);
}
export function cometEnd() { COMET.cv?.remove(); COMET.cv = COMET.c = COMET.plan = null; }
