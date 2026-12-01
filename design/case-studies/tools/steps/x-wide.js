// which elements stick out past the right edge of the page?
await wait(1200);
const who = () => p.evaluate(() => { const W = innerWidth, out = []; document.querySelectorAll('#app *').forEach(e => { if (!e.offsetParent && getComputedStyle(e).position !== 'fixed') return; const r = e.getBoundingClientRect(); if (r.width && (r.right > W + .5 || r.left < -.5) && ![...e.children].some(c => { const q = c.getBoundingClientRect(); return q.right > W + .5 || q.left < -.5; })) out.push((e.className && e.className.toString().slice(0, 40) || e.tagName) + ' ' + Math.round(r.left) + '..' + Math.round(r.right) + ' "' + (e.textContent || '').trim().slice(0, 30) + '"'); }); const sc = [...document.querySelectorAll('.a-scroll')].find(e => !e.hidden); return { sw: document.documentElement.scrollWidth, sc: sc && sc.scrollWidth, cw: sc && sc.clientWidth, out: out.slice(0, 14) }; });
log('at load', J(await who()));
await next(2400); log('after one step', J(await who()));
