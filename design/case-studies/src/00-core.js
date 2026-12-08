const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const html = s => { const t = document.createElement('template'); t.innerHTML = s.trim(); return t.content.firstElementChild; };
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeIO = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOut = t => 1 - Math.pow(1 - t, 3);
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const isCompact = () => innerWidth < 960;
const isPhone = () => innerWidth < 720;
// What a size change calls for runs in the next frame, not inside the observer's own round: a write there that changes an
// observed size starts another round in the same frame, which Safari reports as a ResizeObserver loop.
const onResize = (el, fn) => { let f = 0; new ResizeObserver(() => { if (!f) f = requestAnimationFrame(() => { f = 0; fn(); }); }).observe(el); };
// One clock for scripted moves. step(t) gets 0..1 already eased; returns a handle with stop().
function tween(ms, step, done, ease = easeIO) {
  if (RM || ms <= 0) { step(1); done && done(); return { stop() {} }; }
  let raf = 0, t0 = 0, dead = false;
  const tick = now => { if (dead) return; if (!t0) t0 = now; const t = clamp((now - t0) / ms, 0, 1); step(ease(t)); if (t < 1) raf = requestAnimationFrame(tick); else done && done(); };
  raf = requestAnimationFrame(tick);
  return { stop() { dead = true; cancelAnimationFrame(raf); } };
}
// The map's four-point star.
const starD = (x, y, s) => `M${x} ${y - s}Q${x} ${y} ${x + s} ${y}Q${x} ${y} ${x} ${y + s}Q${x} ${y} ${x - s} ${y}Q${x} ${y} ${x} ${y - s}Z`;
// Seeded random numbers, so every drawing comes out the same on each load.
const rng = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// A field of small stars, placed by percent so it fits any box.
function starField(n, seed, big = 3) {
  const r = rng(seed); let s = '';
  for (let i = 0; i < n; i++) s += `<circle cx="${(r() * 100).toFixed(2)}%" cy="${(r() * 100).toFixed(2)}%" r="${(r() < .14 ? 1.15 : .45 + r() * .4).toFixed(2)}" opacity="${(.2 + r() * .5).toFixed(2)}"/>`;
  for (let i = 0; i < big; i++) s += `<svg x="${(8 + r() * 84).toFixed(1)}%" y="${(10 + r() * 70).toFixed(1)}%" overflow="visible"><path d="${starD(0, 0, 3.5 + r() * 2.5)}" opacity="${(.5 + r() * .4).toFixed(2)}"/></svg>`;
  return `<svg class="stars" aria-hidden="true" fill="var(--paper)">${s}</svg>`;
}
const ARR = '<svg class="arr" viewBox="0 0 14 10" aria-hidden="true"><path d="M1 5h12M9 1l4 4-4 4"/></svg>';
const ARRB = '<svg class="arr back" viewBox="0 0 14 10" aria-hidden="true"><path d="M1 5h12M9 1l4 4-4 4"/></svg>';
const UPR = '<svg viewBox="0 0 11 11" aria-hidden="true"><path d="M2 9L9 2M3.5 2H9v5.5"/></svg>';
const MARK = '<svg viewBox="0 0 1080 797.3" aria-hidden="true" focusable="false"><path fill="var(--paper)" d="M1078.2 361.1L1068.7 361.1L967.5 361.1L947.1 361.1L931.6 361.1L780.5 361.1L780.5 503.8L911.6 503.8C871.7 591.1 783.6 651.7 681.4 651.7C541.4 651.7 427.6 537.3 428.3 397.3C428.4 375.9 431.2 355 436.3 335.2C436.7 333.8 436.6 332.5 436.2 331.2C418.1 281.3 380.7 240.7 333 218.4C329.7 216.9 325.7 218.3 324.1 221.6C297.6 274.9 282.7 335 282.7 398.6C282.7 618.9 462.7 798.2 683 797.3C902.4 796.4 1080 618.3 1080 398.6C1080 386 1079.4 373.4 1078.2 361.1Z"/><path fill="var(--paper)" d="M596.1 85.3C614.4 103.7 631 123.4 645.8 144.4C647.2 146.5 649.6 147.6 652.1 147.3C661.7 146.2 671.5 145.6 681.4 145.6C771.7 145.6 851 193 895.8 264.3L1024.1 195.1C954.6 78.3 827.1 0 681.4 0C631.9 0 584.6 9 540.9 25.5C535.8 27.4 534.9 34.2 539.3 37.3C559.4 51.6 578.4 67.6 596.1 85.3Z"/><path fill="var(--mark-red)" d="M368 712C345.6 689.7 325.9 665.3 309 639.1C307.5 636.7 304.6 635.6 301.9 636.2C284.9 639.9 267.3 641.9 249.2 641.9L184.1 641.9L184.1 155.4L247 155.4C382 155.4 493.7 265.9 492.5 401C492.3 422.2 489.3 442.9 484 462.5C483.7 463.8 483.7 465.2 484.1 466.5C505.9 529.7 557.3 579.2 621.7 598.5C624.7 599.4 627.9 598.1 629.5 595.4C662.5 537.3 681.4 470.1 681.4 398.4C681.2 177.9 500.7 0 280.2 0L0 0L0 797.3L282.7 797.3C332.1 797.3 379.5 788.3 423.2 771.8C428.2 769.9 429.1 763.1 424.7 760C404.6 745.7 385.7 729.7 368 712Z"/></svg>';
const ICON = {
  all: '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M6 1.2Q6 6 10.8 6Q6 6 6 10.8Q6 6 1.2 6Q6 6 6 1.2Z"/></svg>',
  play: '<svg class="i-play" viewBox="0 0 12 12" aria-hidden="true"><path d="M3.4 1.9v8.2L10.2 6z"/></svg>',
  pause: '<svg class="i-pause" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.8 2h2.3v8H2.8zM6.9 2h2.3v8H6.9z"/></svg>',
  snd: '<svg class="i-snd" viewBox="0 0 14 12" aria-hidden="true"><path class="f" d="M1 4.3h2.2L6.4 1.6v8.8L3.2 7.7H1z"/><path class="on" d="M8.6 3.9a3 3 0 010 4.2M10.4 2.2a5.4 5.4 0 010 7.6"/><path class="off" d="M8.9 4.1l3.6 3.8M12.5 4.1L8.9 7.9"/></svg>',
  grow: '<svg class="i-grow" viewBox="0 0 12 12" aria-hidden="true"><path d="M7.2 1.5h3.3v3.3M10.5 1.5L6.9 5.1M4.8 10.5H1.5V7.2M1.5 10.5l3.6-3.6"/></svg>',
  x: '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 2l8 8M10 2l-8 8"/></svg>',
  info: '<svg class="i-info" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7.2"/><path d="M8 7v5"/><circle class="f" cx="8" cy="4.6" r=".95"/></svg>',
  fg: '<svg viewBox="0 0 38 57" aria-hidden="true"><path class="f1" d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5z"/><path class="f2" d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19H19z"/><path class="f3" d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5z"/><path class="f4" d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0z"/><path class="f5" d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 1 1-19 0z"/></svg>',
};

const fmtT = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + UI.timeSeparator + String(s % 60).padStart(2, "0"); };
