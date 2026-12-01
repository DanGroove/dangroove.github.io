// look closer on a picture and on a booklet, by mouse and keys. Start at #spadina.
await wait(900);
await steps(1);                                   // the website image
const pic = '.a-row[data-stage="web"] .w-tile';
log('before', J(await zs()), J(await box(pic)));
await clickInput(pic); await wait(800); await shot(NAME + '-1-pic-open'); log('open', J(await zs()));
const st0 = (await view());
await p.mouse.move(700, 450); await p.mouse.wheel(0, 400); await wait(500); log('after wheel', await view(), 'was', st0, J((await zs()).open));
await p.keyboard.press('Escape'); await wait(800); log('after Esc', J(await zs()), await view(), J(await box(pic)));
await clickInput(pic); await wait(700); await p.mouse.click(30, 450); await wait(800); log('veil press closes', J((await zs()).open), J(await box(pic)));
await clickInput(pic); await wait(700); await clickInput('.zm.on .zm-x'); await wait(800); log('x closes', J(await zs()));
await clickInput(pic); await wait(700); await clickInput(pic, { force: true }); await wait(800); log('press piece again closes', J((await zs()).open));
// keyboard only: Tab to the picture, Enter opens, Tab stays inside, Esc closes and focus returns
await focusInput(pic); await p.keyboard.press('Enter'); await wait(700); const z1 = await zs(); log('enter opens', z1.open, 'focus', z1.focus);
await p.keyboard.press('Tab'); const f1 = (await zs()).focus; await p.keyboard.press('Tab'); const f2 = (await zs()).focus; await p.keyboard.press('Tab'); const f3 = (await zs()).focus; log('tab cycle', f1, '|', f2, '|', f3);
await p.keyboard.press('Escape'); await wait(800); const z2 = await zs(); log('esc', z2.open, 'focus back on', z2.focus, await view());
// the booklet
await steps(1); await wait(300);
const sheet = '.a-row[data-stage="flyer"] .w-pg.cur .w-sheet';
log('flyer stop', await label(), J(await box(sheet)));
await clickInput('.a-row[data-stage="flyer"] .w-next'); await wait(600); await shot(NAME + '-2-flip-p2'); log('page 2', await p.evaluate(() => document.querySelector('.a-row[data-stage="flyer"] .w-cap').textContent), J(await box(sheet)));
await clickInput(sheet); await wait(800); await shot(NAME + '-3-flip-open'); log('spread open', J(await zs()));
await p.keyboard.press('ArrowRight'); await wait(700); await shot(NAME + '-4-flip-open-next'); log('right', J(await zs()));
await clickInput('.zm.on .zm-next'); await wait(700); log('next btn', J(await zs()));
await clickInput('.zm.on .zm-prev'); await wait(300); await clickInput('.zm.on .zm-prev'); await wait(300); await clickInput('.zm.on .zm-prev'); await wait(800); await shot(NAME + '-5-flip-open-cover'); const zc = await zs(); log('back to cover', J(zc), 'prev disabled', await p.evaluate(() => document.querySelector('.zm.on .zm-prev').disabled));
await p.keyboard.press('ArrowRight'); await wait(200); await p.keyboard.press('ArrowRight'); await wait(200); await p.keyboard.press('ArrowRight'); await wait(900); log('fast rights', J(await zs()));
await p.keyboard.press('Escape'); await wait(900); await shot(NAME + '-6-flip-closed');
log('closed', J(await zs()), 'booklet at', await p.evaluate(() => document.querySelector('.a-row[data-stage="flyer"] .w-cap').textContent), J(await box(sheet)), 'stale transforms', await p.evaluate(() => [...document.querySelectorAll('.zm-it')].filter(e => e.style.transform).length));
// the pager's own look-closer button, then the stepper must still work
await clickInput('.a-row[data-stage="flyer"] .w-grow'); await wait(800); log('grow btn', J((await zs()).cap)); await p.keyboard.press('Escape'); await wait(700);
await steps(1); log('stepper after', await label(), await view());
