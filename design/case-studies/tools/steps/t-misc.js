// a set, the compare bar, the replay, next chest, Back and Escape. Start at #oneburlington.
await wait(900);
await steps(1);                                   // the rounds
const tile = i => `.a-row[data-stage="rounds"] .w-tile:nth-child(${i})`;
const tabs = () => p.evaluate(() => [...document.querySelectorAll('.a-row[data-stage="rounds"] .w-tile')].map(b => b.tabIndex).join(''));
log('rounds', await label(), 'tabindex', await tabs());
await clickInput(tile(3)); await wait(800); await shot(NAME + '-1-round3'); log('round 3', J(await zs()));
await p.keyboard.press('ArrowRight'); await wait(800); await shot(NAME + '-2-round4'); log('right', J(await zs()));
await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); await wait(900); await shot(NAME + '-3-round8'); log('to the last', J(await zs()), 'next off', await p.evaluate(() => document.querySelector('.zm.on .zm-next').disabled));
await p.keyboard.press('Escape'); await wait(800); log('closed', J(await zs()), 'tabindex', await tabs(), 'stale', await p.evaluate(() => [...document.querySelectorAll('.zm-it')].filter(e => e.style.transform).length));
await focusInput(tile(8)); await p.keyboard.press('ArrowLeft'); await p.keyboard.press('ArrowUp'); log('keys in the grid', (await zs()).focus, await tabs());
await p.keyboard.press('Enter'); await wait(800); log('enter', J((await zs()).cap)); await p.keyboard.press('Escape'); await wait(800);
// the compare bar
await steps(2); await wait(2600);
const W = '.a-row[data-stage="mark"] .w-wipe', val = () => p.evaluate(s => document.querySelector(s).getAttribute('aria-valuenow') + ' / ' + document.querySelector(s).getAttribute('aria-valuetext'), W);
const wb = await box(W); log('wipe', await label(), J(wb), await val());
await shot(NAME + '-4-wipe');
await p.mouse.move(wb.x + wb.w * .5, wb.y + wb.h * .5); await p.mouse.down(); await p.mouse.move(wb.x + wb.w * .2, wb.y + wb.h * .5, { steps: 6 }); await wait(200); await shot(NAME + '-5-wipe-left'); log('dragged to 20%', await val()); await p.mouse.move(wb.x + wb.w * .85, wb.y + wb.h * .6, { steps: 6 }); await p.mouse.up(); await wait(200); await shot(NAME + '-6-wipe-right'); log('dragged to 85%', await val());
await p.mouse.click(wb.x + wb.w * .4, wb.y + wb.h * .3); await wait(200); log('pressed at 40%', await val());
await focusInput(W); await p.keyboard.press('ArrowLeft'); await p.keyboard.press('ArrowLeft'); log('two lefts', await val(), await view());
// bedrock, then the replay
await steps(2); log('at', await label(), await view());
await shot(NAME + '-7-bedrock');
await clickInput('.a-case:not([hidden]) .a-tour'); await wait(600); log('replay', await label());
for (let i = 0; i < 9; i++) { await wait(2400); log('  replay t=' + ((i + 1) * 2.4 + .6).toFixed(1), await label(), await view(), J(await clip(0))); if (i === 1 || i === 3 || i === 5) await shot(NAME + '-8-replay-' + i); }
await wait(9000); log('replay over?', await label(), await view());
// again, and stop it with the stepper
await steps(5); await clickInput('.a-case:not([hidden]) .a-tour'); await wait(2500); await clickInput('.go-next'); await wait(600); log('stopped by the stepper', await label(), await view());
// next chest, then Back, then Escape
await toBed(); await wait(500);
await clickInput('.a-case:not([hidden]) .a-nextc'); await wait(1200); await shot(NAME + '-9-next-chest'); log('next chest', await view(), await p.evaluate(() => document.querySelector('.a-case:not([hidden]) h1').textContent));
await p.goBack(); await wait(1200); log('Back', await view(), await p.evaluate(() => document.querySelector('.a-case:not([hidden]) h1').textContent));
await p.goForward(); await wait(1200); log('Forward', await view(), await p.evaluate(() => document.querySelector('.a-case:not([hidden]) h1').textContent));
await p.keyboard.press('Escape'); await wait(400); await shot(NAME + '-10-esc-flight'); await wait(1200); await shot(NAME + '-11-row'); log('Esc', await view(), await label());
