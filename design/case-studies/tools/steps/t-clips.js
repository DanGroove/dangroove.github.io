// clips by mouse and keys on a desktop: play, pause, look closer, one at a time, sound, leaving the screen. Start at #spadina.
await wait(900);
await steps(3);                                   // the animation
const F = '.a-row[data-stage="anim"] .w-clip-frame';
log('at', await label(), J(await clip(0)));
await clickInput(F); await wait(300); log('pressed', J(await clip(0)));
await wait(2600); await shot(NAME + '-1-playing'); const c1 = await clip(0); log('playing', J(c1));
await clickInput(F); await wait(400); log('paused by frame', J(await clip(0)));
await clickInput('.a-row[data-stage="anim"] .w-clip-play'); await wait(900); log('play by bar', J(await clip(0)));
await clickInput('.a-row[data-stage="anim"] .w-clip-grow'); await wait(900); await shot(NAME + '-2-grown'); log('grown', J(await zs()), J(await clip(0)), 'bar in overlay', await p.evaluate(() => !!document.querySelector('.zm.on .zm-ctl .w-clip-bar')));
await p.keyboard.press('Space'); await wait(400); log('space', J(await clip(0)));
await p.keyboard.press('Space'); await wait(900); log('space again', J(await clip(0)));
await clickInput(F, { force: true }); await wait(400); log('frame press while grown', J(await clip(0)), (await zs()).open);
await clickInput('.zm.on .w-clip-play'); await wait(900); log('bar play while grown', J(await clip(0)));
await p.keyboard.press('Escape'); await wait(900); log('closed', J(await zs()), 'bar home', await p.evaluate(() => !!document.querySelector('.a-row[data-stage="anim"] .w-clip-home .w-clip-bar')), J(await clip(0)));
await steps(1); await wait(600); log('after leaving', J(await clip(0)), await label());
// to the end: play again from where it is and wait for the end (20 s clip)
await clickInput('.go-back'); await p.mouse.move(5, 300); await wait(1900);
await clickInput(F); await wait(21500); await shot(NAME + '-3-ended'); log('ended', J(await clip(0)));
await clickInput(F); await wait(1500); log('replay', J(await clip(0)));
// the series: two clips with sound
await goCase('#buildings'); await wait(1500);
await steps(2); log('episodes', await label());
const E = i => `.a-row[data-stage="episodes"] .w-clip:nth-child(${i + 1}) .w-clip-frame`, S = i => `.a-row[data-stage="episodes"] .w-clip:nth-child(${i + 1}) .w-clip-snd`;
await clickInput(E(0)); await wait(2500); await shot(NAME + '-4-episode'); log('ep1', J(await clip(0)), J(await clip(1)));
await clickInput('.zm.on .w-clip-snd, '+S(0)); await wait(300); log('sound off', J(await clip(0)), 'pressed', await p.evaluate(() => [...document.querySelectorAll('.a-case:not([hidden]) .w-clip-snd')].map(b => b.getAttribute('aria-pressed') + ':' + b.getAttribute('aria-label')).join(' | ')));
await clickInput(E(1)); await wait(2200); log('ep2 pressed', J(await clip(0)), J(await clip(1)));
await clickInput('.zm.on .w-clip-snd, '+S(1)); await wait(300); log('sound on', J(await clip(1)));
if (!(await zs()).open) await clickInput(`.a-row[data-stage="episodes"] .w-clip:nth-child(2) .w-clip-grow`); await wait(900); await shot(NAME + '-5-episode-grown'); log('ep2 grown', J(await zs()), J(await clip(1)));
await p.keyboard.press('ArrowLeft'); await wait(900); await shot(NAME + '-6-episode-grown-other'); log('left to ep1', J(await zs()), J(await clip(0)), J(await clip(1)));
await p.keyboard.press('Escape'); await wait(900); log('closed', J(await zs()), J(await clip(0)), J(await clip(1)));
await steps(1); await wait(500); log('left the stop', J(await clip(0)), J(await clip(1)));
