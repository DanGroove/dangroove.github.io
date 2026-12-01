// helpers every round 3 step file gets (d3.cjs puts this in front of the steps)
const T = PHONE ? (s => tapInput(s)) : (s => clickInput(s));
const view = () => p.evaluate(() => { const v = [...document.querySelectorAll('.a-scroll')].find(e => !e.hidden && !e.classList.contains('out')); return v ? (v.classList.contains('a-index') ? 'row' : 'case') + ' st=' + Math.round(v.scrollTop) + ' hash=' + location.hash : 'none'; });
const label = () => p.evaluate(() => document.querySelector('.go-t').textContent);
const zs = () => p.evaluate(() => {
  const z = document.querySelector('.zm.on'), on = document.querySelector('.zm-on'), r = on && on.getBoundingClientRect(), go = document.querySelector('.a-go'), a = document.activeElement;
  return { open: !!z, shown: [...document.querySelectorAll('.zm')].filter(e => !e.hidden).length, zooming: document.getElementById('app').classList.contains('zooming'),
    piece: r ? [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)] : null, cap: z ? z.querySelector('.zm-cap').textContent : '',
    up: document.querySelectorAll('.zm-up').length, zoomed: document.querySelectorAll('.niche.zoomed').length, goOp: getComputedStyle(go).opacity,
    focus: a ? (a.getAttribute('aria-label') || a.className || a.tagName).toString().slice(0, 70) : '' };
});
const next = async ms => { await T('.go-next'); if (!PHONE) await p.mouse.move(5, 5); await wait(ms || 1900); };
const steps = async n => { for (let i = 0; i < n; i++) await next(); };
const clip = (i = 0) => p.evaluate(i => {
  const f = [...document.querySelectorAll('.a-case:not([hidden]) .w-clip')][i], v = f.querySelector('video'), tm = f.querySelector('.w-clip-time') || document.querySelector('.zm-ctl .w-clip-time');
  return { s: f.dataset.s, t: +v.currentTime.toFixed(2), paused: v.paused, muted: v.muted, rs: v.readyState, src: (v.getAttribute('src') || '').slice(0, 30), err: v.error ? v.error.code : 0, time: tm ? tm.textContent : '' };
}, i);
const box = sel => p.evaluate(s => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; }, sel);
const J = o => JSON.stringify(o);
// real touches, through the browser's own input pipeline
let _cdp = null;
const touch = async (type, x, y) => { if (!_cdp) _cdp = await p.context().newCDPSession(p); return _cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x: Math.round(x), y: Math.round(y) }] }); };
const swipe = async (x0, y0, x1, y1, hold) => { await touch('touchStart', x0, y0); for (let i = 1; i <= 10; i++) { await touch('touchMove', x0 + (x1 - x0) * i / 10, y0 + (y1 - y0) * i / 10); await wait(16); } if (hold) await hold(); await touch('touchEnd'); };
const tapAt = async (x, y) => { await touch('touchStart', x, y); await wait(40); await touch('touchEnd'); };
const mid = async sel => { const b = await box(sel); return b && { x: b.x + b.w / 2, y: b.y + b.h / 2, ...{ w: b.w, h: b.h, l: b.x, t: b.y } }; };
