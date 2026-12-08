// 2026-12-07, NOTES-1207B N7: Toronto, the twelfth find. A press lights it: windows scatter on, the CN Tower lights, a glow
// rises; it stays lit, a few windows flicker, and a later press (or the horn) ripples along it. RM: at once, no life.
import { FIND_PLAY } from './data.mjs';
import { clamp01 } from './trip.mjs';
import { FD, ease, attr, found, opened, press } from './findkit.mjs';

export function findCity(svg) {
  const T = FIND_PLAY.toronto, el = svg.querySelector('#f-toronto'), L = el.querySelector('.tc-lights'), all = s => [...L.querySelectorAll(s)];
  const windows = all('.tc-w').map((e, i) => ({ el: e, on: +e.getAttribute('data-on'), flicker: e.getAttribute('data-flicker') !== null, phase: i * 2.4 })), flickers = windows.filter(w => w.flicker);
  const towers = all('.tc-tower'), xs = towers.map(g => +g.getAttribute('data-x')), x0 = Math.min(...xs), span = Math.max(...xs) - x0 || 1;
  const glow = L.querySelector('.tc-glow'), pods = all('.tc-pod'), mast = L.querySelector('.tc-mast');
  const o = { id: 'toronto', el, stage: 'rest', kept: false, lit: false, litTs: -Infinity, rippleTs: -Infinity, playing: false };
  const ripple = () => { if (o.lit && !FD.rm) { o.rippleTs = FD.now; o.playing = true; } };
  press(el, () => { opened(o); if (o.lit) return ripple(); o.lit = o.kept = true; o.stage = 'lit'; o.litTs = FD.now; o.playing = !FD.rm; found(o.id); });
  o.hear = ripple; o.reduce = () => { o.rippleTs = -Infinity; o.playing = false; };
  // A slow wave in steps writes a few times a second, not every frame.
  const wave = (t, period, phase) => Math.round((.5 + .5 * Math.sin(2 * Math.PI * t / period + phase)) * T.flicker.steps) / T.flicker.steps;
  o.tick = t => {
    if (!o.lit) return;
    const age = FD.rm ? Infinity : t - o.litTs, F = T.flicker, settled = age >= T.scatter[1] + T.fade, live = settled && !FD.rm;
    for (const w of o.settled ? flickers : windows) { const a = w.flicker && live ? F.low + (1 - F.low) * wave(t, F.period[0] + (F.period[1] - F.period[0]) * (w.phase % 1), w.phase) : clamp01((age - w.on) / T.fade); attr(w.el, 'opacity', +a.toFixed(2)); }
    o.settled = settled;
    const G = T.glow, g = FD.rm ? 1 : ease(clamp01(age / G.time)), cn = FD.rm ? 1 : clamp01((age - T.cn.at) / T.cn.fade), M = T.mast;
    attr(glow, 'opacity', +g.toFixed(3)); attr(glow, 'transform', 'translate(0 ' + +(G.rise * (1 - g)).toFixed(2) + ')');
    pods.forEach(p => attr(p, 'opacity', +cn.toFixed(2))); attr(mast, 'opacity', cn < 1 || !live ? +cn.toFixed(2) : M[4] + (1 - M[4]) * wave(age, M[3], 0));
    // The ripple: each tower dips in turn, left to right.
    const R = T.ripple, r = t - o.rippleTs;
    towers.forEach((tower, i) => { const q = (r - R.spread * (xs[i] - x0) / span) / R.time; attr(tower, 'opacity', q > 0 && q < 1 ? +(1 - (1 - R.low) * Math.sin(Math.PI * q)).toFixed(2) : 1); });
    o.playing = !FD.rm && (age < Math.max(G.time, T.scatter[1] + T.fade) || r < R.spread + R.time);
  };
  o.live = o.tick; // N6: all lights, in their own layer, so they keep going in a move.
  // 2026-12-08 (Dan: "the map should remember progress"): keep.mjs saves a lit city; it is lit again, settled, on the next visit.
  o.keep = () => o.lit ? { lit: 1 } : null;
  o.restore = () => { o.lit = o.kept = true; o.stage = 'lit'; o.litTs = -Infinity; o.playing = false; };
  return o;
}
