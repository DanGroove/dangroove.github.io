// the long web page, the sets and the compare bar, by mouse and keys. Start at #hmc-website.
await wait(900);
const L = () => p.evaluate(() => { const r = document.querySelector('.a-case:not([hidden]) .w-long'), im = r.querySelector('.w-long-img.on'), m = new DOMMatrix(getComputedStyle(im).transform); return { y: Math.round(-m.m42), pos: r.querySelector('.w-long-pos').textContent, btn: r.querySelector('.w-long-go').textContent.trim(), tab: r.querySelector('[role=tab][aria-selected=true]').textContent, loaded: im.complete && im.naturalWidth > 0, rail: r.querySelector('.w-long-rail').getAttribute('aria-valuenow') }; });
await T('.go-next'); await p.mouse.move(5, 300);
await wait(1500); log('hint mid', J(await L()));
await wait(2800); await shot(NAME + '-1-rest'); log('hint over', J(await L()), await label());
const vb = await box('.a-case:not([hidden]) .w-long-view'); log('view', J(vb));
// the button scrolls the page; pressing again stops it
await clickInput('.a-case:not([hidden]) .w-long-go'); await wait(1500); const a1 = await L(); log('scrolling', J(a1));
await clickInput('.a-case:not([hidden]) .w-long-go'); await wait(400); const a2 = await L(); await wait(600); const a3 = await L(); log('stopped', J(a2), 'still', a3.y === a2.y);
await shot(NAME + '-2-stopped');
// drag the page with the mouse
await p.mouse.move(vb.x + vb.w / 2, vb.y + vb.h * .7); await p.mouse.down(); await p.mouse.move(vb.x + vb.w / 2, vb.y + vb.h * .2, { steps: 8 }); await p.mouse.up(); await wait(300); log('page dragged up', J(await L()));
// drag the scroll bar's thumb
const th = await box('.a-case:not([hidden]) .w-long-rail i'); await p.mouse.move(th.x + th.w / 2, th.y + th.h / 2); await p.mouse.down(); await p.mouse.move(th.x + th.w / 2, th.y + th.h / 2 + 90, { steps: 6 }); await p.mouse.up(); await wait(300); log('thumb dragged', J(await L()));
// press the track near its end
await p.mouse.click(vb.x + vb.w - 8, vb.y + vb.h - 6); await wait(300); log('track end press', J(await L()));
await shot(NAME + '-3-end');
await clickInput('.a-case:not([hidden]) .w-long-go'); await wait(1500); log('back to top btn', J(await L()));
// keys on the scroll bar
await focusInput('.a-case:not([hidden]) .w-long-rail'); await p.keyboard.press('ArrowDown'); await p.keyboard.press('ArrowDown'); await wait(200); const k1 = await L(); await p.keyboard.press('PageDown'); await wait(200); const k2 = await L(); await p.keyboard.press('End'); await wait(200); const k3 = await L(); await p.keyboard.press('Home'); await wait(200); log('keys', k1.y, k2.y, k3.y, (await L()).y, await view());
// the tabs
await clickInput('.a-case:not([hidden]) [role=tab]:nth-child(2)'); await wait(1200); await shot(NAME + '-4-services'); log('services', J(await L()));
await p.keyboard.press('ArrowRight'); await wait(1200); await shot(NAME + '-5-about'); log('about by key', J(await L()), (await zs()).focus);
await clickInput('.a-case:not([hidden]) .w-long-go'); await wait(2500); log('about scrolling', J(await L()));
// the wheel over the page moves the case study, not the page in the frame
const v0 = await view(); await p.mouse.move(vb.x + vb.w / 2, vb.y + vb.h / 2); await p.mouse.wheel(0, 300); await wait(700); log('wheel over the frame', v0, '->', await view());
