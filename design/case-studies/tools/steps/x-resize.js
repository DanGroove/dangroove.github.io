// the window changes size while a case study is open, and while a piece is grown. Start at #spadina (1440 by 900).
await wait(900); await steps(2);
const st = () => p.evaluate(() => { const sc = document.querySelector('.a-case:not([hidden])'), n = sc.querySelector('.a-row[data-stage="flyer"] .niche').getBoundingClientRect(), t = sc.querySelector('.a-row[data-stage="flyer"] .a-txt').getBoundingClientRect(), go = document.querySelector('.go').getBoundingClientRect(); return { st: Math.round(sc.scrollTop), pit: [Math.round(n.left), Math.round(n.top), Math.round(n.width), Math.round(n.height)], txtTop: Math.round(t.top), go: Math.round(go.top), W: innerWidth, H: innerHeight, sw: sc.scrollWidth }; });
log('1440x900', await label(), J(await st()));
await clickInput('.a-row[data-stage="flyer"] .w-grow'); await wait(900); log('grown', J(await zs()).slice(0, 120));
for (const [w, h] of [[1100, 700], [700, 900], [412, 730], [900, 500], [1920, 1000], [1440, 900]]) {
  await p.setViewportSize({ width: w, height: h }); await wait(1200); const z = await zs();
  log(w + 'x' + h, await label(), 'zoom open', z.open, 'zooming', z.zooming, 'stale', await p.evaluate(() => [...document.querySelectorAll('.zm-it')].filter(e => e.style.transform && !e.classList.contains('zm-on')).length), J(await st()));
  await shot(NAME + '-' + w + 'x' + h);
}
await next(2000); log('next after the resizes', await label(), J(await st()));
await clickInput('.go-back'); await wait(1800); log('back', await label(), J(await st()));
// the row, resized
await goCase('#chests'); await wait(1600);
for (const [w, h] of [[412, 730], [1440, 900]]) { await p.setViewportSize({ width: w, height: h }); await wait(1200); log('row', w + 'x' + h, await label(), await view(), 'cards in view', await p.evaluate(() => [...document.querySelectorAll('.h-item')].filter(e => { const r = e.getBoundingClientRect(); return r.left >= -1 && r.right <= innerWidth + 1; }).length)); await shot(NAME + '-row-' + w); }
