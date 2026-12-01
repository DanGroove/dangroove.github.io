// the keyboard stays with the grown clip when moving between two clips. Start at #buildings.
await wait(900); await steps(2);
await growClip(1); await wait(900); log('ep2 grown', (await zs()).cap, '| focus', (await zs()).focus);
for (let i = 0; i < 8 && !await p.evaluate(() => document.activeElement.matches('.zm.on .w-clip-play')); i++) { await p.keyboard.press('Tab'); await wait(100); }
log('tabbed to', (await zs()).focus);
await p.keyboard.press('ArrowLeft'); await wait(900); log('left', (await zs()).cap, '| focus', (await zs()).focus, '| focus in the veil', await p.evaluate(() => !!document.activeElement.closest('.zm')));
await p.keyboard.press('Space'); await wait(1800); log('space', 'ep1', J(await clip(0)).slice(0, 60), 'ep2', J(await clip(1)).slice(0, 60));
await p.keyboard.press('Space'); await wait(400);
await p.keyboard.press('ArrowRight'); await wait(900); log('right', (await zs()).cap, '| focus', (await zs()).focus);
await p.keyboard.press('Escape'); await wait(900); log('esc', J(await zs()).slice(0, 200));
// the two clips' own frames are buttons now
await focusInput('.a-row[data-stage="episodes"] .w-clip:nth-child(1) .w-clip-frame'); await p.keyboard.press('Enter'); await wait(1800); log('enter on frame 1', J(await clip(0)).slice(0, 60), (await zs()).open);
await p.keyboard.press('Enter'); await wait(400); log('enter again', J(await clip(0)).slice(0, 60));
