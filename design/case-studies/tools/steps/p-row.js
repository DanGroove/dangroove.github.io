// a phone: the row of chests with real touches. Start at the row.
await wait(900);
const R = () => p.evaluate(() => { const v = document.querySelector('.h-index'), it = [...v.querySelectorAll('.h-item')]; return { cls: v.className.replace('a-scroll a-index h-index h-trench', '').trim(), on: it.map(e => e.classList.contains('on') ? 'o' : e.classList.contains('seen') ? 's' : '-').join(''), cur: it.findIndex(e => e.classList.contains('cur')), camx: v.querySelector('.h-dig').style.getPropertyValue('--camx'), st: Math.round(v.scrollTop), toast: '' }; });
const vis = () => p.evaluate(() => [...document.querySelectorAll('.h-item')].map(e => { const r = e.getBoundingClientRect(); return r.left >= -1 && r.right <= innerWidth + 1 ? 'W' : r.right > 0 && r.left < innerWidth ? 'p' : '.'; }).join(''));
const W = (await p.viewportSize()).width, H = (await p.viewportSize()).height;
await shot(NAME + '-1-surface'); log('surface', J(await R()), await label());
await next(3000); await shot(NAME + '-2-dug'); log('dug', J(await R()), await label(), await vis());
const y = Math.round(H * .55);
await swipe(W * .78, y, W * .2, y + 4, async () => { await shot(NAME + '-3-dragging'); }); await wait(1400); log('swipe left', J(await R()), await vis(), await label()); await shot(NAME + '-4-card2');
await swipe(W * .78, y, W * .2, y + 4); await wait(1400); log('swipe left', J(await R()), await vis(), await label());
await swipe(W * .5, y, W * .45, y + 1); await wait(900); log('small nudge', J(await R()));
await swipe(W * .78, y, W * .2, y + 4); await wait(1400); log('swipe left', J(await R()), await vis(), await label()); await shot(NAME + '-5-buried-card');
const bp = await mid('.h-item[data-id="lennietv"] .pill'); log('buried pill', J(bp));
if (bp && bp.y < H - 110) { await tapAt(bp.x, bp.y); await wait(900); log('LennieTV tapped', await view()); await p.keyboard.press('Escape'); await wait(900); await shot(NAME + '-6-lennietv-return'); log('LennieTV return', J(await R()), await view()); }
else { const bc = await mid('.h-item[data-id="lennietv"] .t-cell'); log('pill is under the stepper; the cell', J(bc)); }
await swipe(W * .2, y, W * .8, y + 3); await wait(1400); log('swipe right', J(await R()), await vis());
await swipe(W * .5, H * .7, W * .52, H * .35); await wait(1200); log('swipe up (page)', J(await R()), await label());
await swipe(W * .5, H * .35, W * .52, H * .75); await wait(1200); log('swipe down (page)', J(await R()), await label());
// along with the stepper to the end, and to bedrock
let guard = 0; while (!(await label()).includes('surface') && guard++ < 14) { const l = await label(); await next(1400); log('stepper', l, '->', J(await R()), await vis()); }
await shot(NAME + '-7-bedrock');
await next(2400); log('up', J(await R()), await label());
// dig again and open the first chest by its picture
await next(1600); log('dug again', J(await R()));
const cv = await mid('.h-item:nth-child(1) .t-cell img'); log('cover', J(cv));
await tapAt(cv.x, cv.y); await wait(160); await shot(NAME + '-8-fly-1'); await wait(260); await shot(NAME + '-8-fly-2'); await wait(1100); await shot(NAME + '-8-fly-3'); log('opened', await view(), await label());
await T('.a-case:not([hidden]) .a-back'); await wait(160); await shot(NAME + '-9-back-1'); await wait(260); await shot(NAME + '-9-back-2'); await wait(1100); await shot(NAME + '-9-back-3'); log('back', await view(), J(await R()));
