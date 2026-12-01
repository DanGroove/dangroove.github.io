// a phone: the pieces of an opened case study with real touches. Start at #buildings.
await wait(900);
const W = (await p.viewportSize()).width, H = (await p.viewportSize()).height;
// the thumbnails: tap one, swipe to the next, tap the veil
await steps(1);
const tile = i => `.a-row[data-stage="thumbs"] .w-tile:nth-child(${i})`;
let m = await mid(tile(2)); await tapAt(m.x, m.y); await wait(800); await shot(NAME + '-1-thumb2'); log('thumb 2', J(await zs()));
await swipe(W * .8, H * .45, W * .2, H * .46); await wait(800); await shot(NAME + '-2-thumb3'); log('swipe left', J(await zs()));
await swipe(W * .2, H * .45, W * .8, H * .46); await wait(500); await swipe(W * .2, H * .45, W * .8, H * .46); await wait(800); log('two swipes right', J(await zs()));
await swipe(W * .5, H * .6, W * .52, H * .3); await wait(600); log('swipe up while open', J(await zs()), await view());
await tapAt(2, 40); await wait(800); log('veil tap', J(await zs()), await view());
// the episodes: two tiles; a tap grows one and plays it
await steps(1);
const ep = i => `.a-row[data-stage="episodes"] .w-clip:nth-child(${i}) .w-clip-frame`;
await shot(NAME + '-3-episodes'); log('episodes', await label(), 'bars hidden', await p.evaluate(() => getComputedStyle(document.querySelector('.a-row[data-stage="episodes"] .w-clip-home')).display));
m = await mid(ep(2)); await tapAt(m.x, m.y); await wait(500); if (!(await zs()).open) await growClip(1); await wait(2100); await shot(NAME + '-4-ep2-grown'); log('ep2 tapped', J(await zs()), J(await clip(1)));
m = await mid(ep(2)); await tapAt(m.x, m.y); await wait(500); log('tap frame', J(await clip(1)));
await swipe(W * .2, H * .4, W * .8, H * .41); await wait(900); await shot(NAME + '-5-ep1-grown'); log('swipe to ep1', J(await zs()), J(await clip(0)), J(await clip(1)));
m = await mid(ep(1)); await tapAt(m.x, m.y); await wait(2400); log('ep1 tapped', J(await clip(0)));
m = await mid('.zm.on .w-clip-snd'); await tapAt(m.x, m.y); await wait(300); log('sound off', J(await clip(0)));
m = await mid('.zm.on .w-clip-snd'); await tapAt(m.x, m.y); await wait(300); log('sound on', J(await clip(0)));
m = await mid('.zm.on .zm-x'); await tapAt(m.x, m.y); await wait(900); log('closed', J(await zs()), J(await clip(0)), J(await clip(1)));
// the intro: one clip plays in place
await steps(2);
m = await mid('.a-row[data-stage="intro"] .w-clip-frame'); await tapAt(m.x, m.y); await wait(2500); await shot(NAME + '-6-intro'); log('intro', J(await clip(2)), J(await zs()));
m = await mid('.a-row[data-stage="intro"] .w-clip-grow'); await tapAt(m.x, m.y); await wait(900); await shot(NAME + '-7-intro-grown'); log('intro grown', J(await zs()), J(await clip(2)));
m = await mid('.zm.on .zm-x'); await tapAt(m.x, m.y); await wait(900); log('closed', J(await zs()), J(await clip(2)));
// 39 Spadina Road: the booklet and the compare bar
await goCase('#spadina'); await wait(1500); await steps(2);
const cap = () => p.evaluate(() => document.querySelector('.a-row[data-stage="flyer"] .w-cap').textContent);
let b = await box('.a-row[data-stage="flyer"] .w-flip-view'); log('booklet', J(b), await cap());
await swipe(b.x + b.w * .8, b.y + b.h / 2, b.x + b.w * .2, b.y + b.h / 2 + 3); await wait(700); await shot(NAME + '-8-booklet-p2'); log('swipe left', await cap());
await swipe(b.x + b.w * .8, b.y + b.h / 2, b.x + b.w * .2, b.y + b.h / 2 + 3); await wait(700); log('swipe left', await cap());
await swipe(b.x + b.w * .2, b.y + b.h / 2, b.x + b.w * .8, b.y + b.h / 2 + 3); await wait(700); log('swipe right', await cap());
await tapAt(b.x + b.w / 2, b.y + b.h / 2); await wait(800); await shot(NAME + '-9-booklet-grown'); log('tap page', J(await zs()));
await swipe(W * .8, H * .45, W * .2, H * .46); await wait(800); await shot(NAME + '-10-booklet-grown-next'); log('swipe while grown', J(await zs()));
m = await mid('.zm.on .zm-x'); await tapAt(m.x, m.y); await wait(900); log('closed', J(await zs()), await cap());
await steps(2); await wait(2400);
const WP = '.a-row[data-stage="first"] .w-wipe', val = () => p.evaluate(s => document.querySelector(s).getAttribute('aria-valuenow'), WP);
b = await box(WP); log('wipe', J(b), await val());
await swipe(b.x + b.w * .5, b.y + b.h * .5, b.x + b.w * .15, b.y + b.h * .5 + 4, async () => { await shot(NAME + '-11-wipe-drag'); }); await wait(300); log('finger left', await val(), await view());
await swipe(b.x + b.w * .2, b.y + b.h * .4, b.x + b.w * .8, b.y + b.h * .42); await wait(300); log('finger right', await val());
const v1 = await view(); await swipe(b.x + b.w * .5, b.y + b.h * .7, b.x + b.w * .52, b.y + b.h * .2); await wait(900); log('finger up over it', v1, '->', await view(), await val());
// the long page
await goCase('#hmc-website'); await wait(1500); await steps(1); await wait(3000);
const L = () => p.evaluate(() => { const r = document.querySelector('.a-case:not([hidden]) .w-long'), im = r.querySelector('.w-long-img.on'), mm = new DOMMatrix(getComputedStyle(im).transform); return { y: Math.round(-mm.m42), pos: r.querySelector('.w-long-pos').textContent, btn: r.querySelector('.w-long-go').textContent.trim() }; });
await shot(NAME + '-12-long'); log('long', J(await L()), await label());
m = await mid('.a-case:not([hidden]) .w-long-go'); await tapAt(m.x, m.y); await wait(1500); log('scrolling', J(await L())); m = await mid('.a-case:not([hidden]) .w-long-go'); await tapAt(m.x, m.y); await wait(500); log('stopped', J(await L()));
const th = await box('.a-case:not([hidden]) .w-long-rail i'); await swipe(th.x + th.w / 2, th.y + th.h / 2, th.x + th.w / 2 + 2, th.y + th.h / 2 + 80); await wait(400); await shot(NAME + '-13-long-rail'); log('thumb by finger', J(await L()), await view());
const vb = await box('.a-case:not([hidden]) .w-long-view'); const v2 = await view(); await swipe(vb.x + vb.w * .4, vb.y + vb.h * .8, vb.x + vb.w * .42, vb.y + vb.h * .1); await wait(900); log('finger on the page', v2, '->', await view(), J(await L()));
m = await mid('.a-case:not([hidden]) [role=tab]:nth-child(3)'); await tapAt(m.x, m.y); await wait(1200); await shot(NAME + '-14-long-about'); log('about tab', J(await L()));
