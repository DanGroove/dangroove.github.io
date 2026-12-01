// LennieTV on a phone with real touches. Start at #lennietv.
await wait(900); await shot(NAME + '-0-top');
const W = (await p.viewportSize()).width, H = (await p.viewportSize()).height;
await steps(1);
let m = await mid('.a-row[data-stage="board"] .w-clip-frame'); await tapAt(m.x, m.y); await wait(3000); await shot(NAME + '-1-board-playing'); log('board tapped', J(await clip(0)), J(await zs()));
m = await mid('.a-row[data-stage="board"] .w-clip-grow'); await tapAt(m.x, m.y); await wait(900); await shot(NAME + '-2-board-grown'); log('board grown', J(await zs()), J(await clip(0)));
m = await mid('.zm.on .zm-x'); await tapAt(m.x, m.y); await wait(900); log('closed', J(await zs()), J(await clip(0)));
await steps(1); await shot(NAME + '-3-tiles'); log('tiles', await label());
const TL = i => `.a-row[data-stage="show"] .w-clip:nth-child(${i}) .w-clip-frame`;
m = await mid(TL(3)); log('tile 3', J(m)); await tapAt(m.x, m.y); await wait(2600); await shot(NAME + '-4-outro-grown'); log('outro tapped', J(await zs()), J(await clip(3)), 'board', J(await clip(0)));
await swipe(W * .2, H * .4, W * .8, H * .41); await wait(900); await shot(NAME + '-5-title-grown'); log('swipe right', J(await zs()), J(await clip(2)), J(await clip(3)));
m = await mid(TL(2)); await tapAt(m.x, m.y); await wait(2400); await shot(NAME + '-6-title-playing'); log('title tapped', J(await clip(2)));
await swipe(W * .2, H * .4, W * .8, H * .41); await wait(900); log('swipe right', J(await zs()), J(await clip(1)), J(await clip(2)));
m = await mid('.zm.on .w-clip-play'); await tapAt(m.x, m.y); await wait(2400); await shot(NAME + '-7-hero-playing'); log('play by the bar', J(await clip(1)));
await swipe(W * .5, H * .6, W * .52, H * .3); await wait(600); log('swipe up while grown', J(await zs()), await view());
await tapAt(2, 40); await wait(900); log('veil tap', J(await zs()), J(await clip(1)), J(await clip(2)), J(await clip(3)));
m = await mid(TL(1)); await tapAt(m.x, m.y); await wait(2400); log('hero tapped', J(await zs()), J(await clip(1)));
m = await mid('.zm.on .zm-x'); await tapAt(m.x, m.y); await wait(900); log('closed', J(await zs()), J(await clip(1)));
await steps(1); await shot(NAME + '-8-bedrock'); log('bedrock', await label());
