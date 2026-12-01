// LennieTV on a desktop: the Deal Board clip, then the three tiles (press, keys, focus). Start at #lennietv.
await wait(900); await shot(NAME + '-0-top'); log('top', await label());
await steps(1);
const B = '.a-row[data-stage="board"] .w-clip-frame';
await clickInput(B); await wait(3200); await shot(NAME + '-1-board-playing'); log('board playing', J(await clip(0)));
await clickInput(B); await wait(400); log('board paused', J(await clip(0)));
await clickInput('.a-row[data-stage="board"] .w-clip-grow'); await wait(900); await shot(NAME + '-2-board-grown'); log('board grown', J(await zs()));
await p.keyboard.press('Space'); await wait(1500); await shot(NAME + '-3-board-grown-playing'); log('space', J(await clip(0)));
await p.keyboard.press('Escape'); await wait(900); log('closed', J(await zs()), J(await clip(0)));
await steps(1); log('at', await label(), 'board after leaving', J(await clip(0)));
const TL = i => `.a-row[data-stage="show"] .w-clip:nth-child(${i}) .w-clip-frame`;
await shot(NAME + '-4-tiles'); log('tiles', J(await clip(1)), J(await clip(2)), J(await clip(3)));
await clickInput(TL(2)); await wait(140); await shot(NAME + '-5-title-growing-1'); await wait(260); await shot(NAME + '-5-title-growing-2'); await wait(2600); await shot(NAME + '-5-title-grown'); log('title pressed', J(await zs()), J(await clip(2)), 'bar in overlay', await p.evaluate(() => !!document.querySelector('.zm.on .zm-ctl .w-clip-bar')));
await p.keyboard.press('ArrowRight'); await wait(900); await shot(NAME + '-6-outro-grown'); log('right', J(await zs()), J(await clip(2)), J(await clip(3)));
await p.keyboard.press('Space'); await wait(2200); await shot(NAME + '-7-outro-playing'); log('space', J(await clip(3)));
await p.keyboard.press('ArrowLeft'); await wait(700); await p.keyboard.press('ArrowLeft'); await wait(900); await shot(NAME + '-8-hero-grown'); log('left twice', J(await zs()), J(await clip(1)), J(await clip(3)));
await p.keyboard.press('ArrowLeft'); await wait(500); log('left at the first', J(await zs()));
await clickInput(TL(1), { force: true }); await wait(2500); log('frame press while grown', J(await clip(1)), (await zs()).open);
await clickInput(TL(1), { force: true }); await wait(500); log('frame press again', J(await clip(1)));
await clickInput('.zm.on .zm-veil', { position: { x: 20, y: 300 } }); await wait(900); log('veil', J(await zs()), J(await clip(1)), J(await clip(2)), J(await clip(3)));
// by the keyboard: the tile is a button
await focusInput(TL(3)); await p.keyboard.press('Enter'); await wait(2400); await shot(NAME + '-9-key-outro'); log('enter on tile 3', J(await zs()), J(await clip(3)));
const seen = []; for (let i = 0; i < 6; i++) { await p.keyboard.press('Tab'); await wait(120); seen.push((await zs()).focus.slice(0, 30)); } log('tab cycle', seen.join(' | '));
await p.keyboard.press('Escape'); await wait(900); log('esc', J(await zs()), J(await clip(3)));
await focusInput(TL(1)); await p.keyboard.press('Space'); await wait(2200); log('space on tile 1', J(await zs()), J(await clip(1)));
await p.keyboard.press('Space'); await wait(400); log('space again (pause)', J(await clip(1)));
await clickInput('.zm.on .zm-x'); await wait(900); log('x', J(await zs()));
// Tab order at this stop
await p.mouse.click(8, 8); const order = [];
for (let i = 0; i < 12; i++) { await p.keyboard.press('Tab'); await wait(150); order.push((await zs()).focus.slice(0, 26)); } log('tab order', order.join(' | '), await view());
await steps(1); await wait(400); log('bedrock', await label(), J(await clip(1)), J(await clip(2)), J(await clip(3)));
await shot(NAME + '-10-bedrock');
// back to the row: the LennieTV card and its cover's flight
await clickInput('.a-case:not([hidden]) .a-back'); await wait(160); await shot(NAME + '-11-back-1'); await wait(260); await shot(NAME + '-11-back-2'); await wait(1400); await shot(NAME + '-11-back-3'); log('row', await view());
const cov = await box('.h-item[data-id="lennietv"] .t-cell img'); log('cover', J(cov));
await p.mouse.click(cov.x + cov.w / 2, cov.y + cov.h / 2); await wait(160); await shot(NAME + '-12-fly-1'); await wait(260); await shot(NAME + '-12-fly-2'); await wait(1300); await shot(NAME + '-12-fly-3'); log('opened', await view(), await label());
