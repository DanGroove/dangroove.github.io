// the row of chests: dig, the star, the buried chest, the track, keys, the cover flight both ways. Start at the row (no hash).
await wait(900);
const R = () => p.evaluate(() => { const v = document.querySelector('.h-index'), it = [...v.querySelectorAll('.h-item')]; return { cls: v.className.replace('a-scroll a-index h-index h-trench', '').trim(), on: it.map(e => e.classList.contains('on') ? 'o' : e.classList.contains('seen') ? 's' : '-').join(''), cur: it.findIndex(e => e.classList.contains('cur')), camx: v.querySelector('.h-dig').style.getPropertyValue('--camx'), st: Math.round(v.scrollTop), toast: '' }; });
const vis = () => p.evaluate(() => [...document.querySelectorAll('.h-item')].map(e => { const r = e.getBoundingClientRect(); return r.left >= -1 && r.right <= innerWidth + 1 ? 'W' : r.right > 0 && r.left < innerWidth ? 'p' : '.'; }).join(''));
await shot(NAME + '-1-surface'); log('surface', J(await R()), await label());
await next(3200); await shot(NAME + '-2-dug'); log('dug', J(await R()), await label(), 'whole cards', await vis());
// the star goes to the chest the mouse is over
for (const i of [2, 3, 1]) { const b = await box(`.h-item:nth-child(${i + 1})`); if (b && b.x >= 0 && b.x + b.w <= (await p.viewportSize()).width) { await p.mouse.move(b.x + b.w / 2, b.y + 60); await wait(650); log('hover ' + i, (await R()).cur); } }
await shot(NAME + '-3-hover');
// the buried chest
const bur = '.h-item.is-buried';
const bb = await box(bur + ' .pill'); log('buried pill', J(bb), await vis());
if (bb && bb.x >= 0 && bb.x + bb.w <= (await p.viewportSize()).width) { await p.mouse.click(bb.x + bb.w / 2, bb.y + bb.h / 2); await wait(500); await shot(NAME + '-4-buried'); log('buried pressed', J(await R()), await view()); await wait(3200); log('toast later', (await R()).toast); }
// along the track with the stepper and the arrow keys
let guard = 0; while ((await label()).startsWith('Next:') && !(await label()).includes('Bedrock') && guard++ < 8) { const l = await label(); await next(1500); log('stepper', l, '->', J(await R()), await vis()); }
await shot(NAME + '-5-track-end');
await p.keyboard.press('ArrowLeft'); await wait(1300); log('key left', J(await R()), await vis());
await p.keyboard.press('ArrowRight'); await wait(1300); log('key right', J(await R()), await vis());
await T('.go-back'); await p.mouse.move(5, 5); await wait(1500); log('back btn', J(await R()), await vis(), await label());
// Tab walks the buttons; on a track it brings the card on
await p.mouse.click(8, 8); const seen = [];
for (let i = 0; i < 9; i++) { await p.keyboard.press('Tab'); await wait(i > 3 ? 1200 : 250); const z = await zs(); seen.push(z.focus.slice(0, 34)); }
log('tab order', seen.join(' | ')); log('after tabs', J(await R()), await vis());
// a fresh page, dug, then open the first chest by its picture: the cover flies
await p.reload(); await wait(1200); await next(3400);
log('fresh and dug', J(await R()));
const cov = await box('.h-item:nth-child(1) .t-cell img'); log('cover', J(cov));
await p.mouse.click(cov.x + cov.w / 2, cov.y + cov.h / 2); await wait(140); await shot(NAME + '-6-fly-1'); await wait(220); await shot(NAME + '-6-fly-2'); await wait(300); await shot(NAME + '-6-fly-3'); await wait(900); await shot(NAME + '-6-fly-4');
log('opened', await view(), await label());
await clickInput('.a-case:not([hidden]) .a-back'); await wait(140); await shot(NAME + '-7-back-1'); await wait(220); await shot(NAME + '-7-back-2'); await wait(300); await shot(NAME + '-7-back-3'); await wait(900); await shot(NAME + '-7-back-4');
log('back at', await view(), J(await R()), await label());
// the pill opens it too, then Escape; then bedrock and back up
if ((await box('.h-item:nth-child(2)')).x + (await box('.h-item:nth-child(2)')).w > (await p.viewportSize()).width) { await p.keyboard.press('ArrowRight'); await wait(1100); }
await clickInput('.h-item:nth-child(2) .pill'); await wait(1300); log('pill opens', await view()); await p.keyboard.press('Escape'); await wait(1300); log('esc', await view(), J(await R()));
guard = 0; while (!(await label()).includes('surface') && guard++ < 10) await next(1300);
await shot(NAME + '-8-bedrock'); log('bedrock', J(await R()), await label());
await next(2200); log('up', J(await R()), await label());
// LennieTV now opens; unknown address is covered by the history runner.
await goCase('#lennietv'); await wait(900); log('#lennietv', await view());
log('row walk complete');
