const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  for (const [name, vp] of [['desk', { width: 1280, height: 900 }], ['phone', { width: 390, height: 844 }]]) {
    const p = await b.newPage({ viewport: vp, deviceScaleFactor: 1 });
    const errs = []; p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); }); p.on('pageerror', e => errs.push(String(e)));
    await p.goto('file:///home/user/li-thumbs/preview/index.html'); await p.waitForTimeout(800);
    await p.click('[data-guides="pair"]'); await p.waitForTimeout(400);
    const ov = await p.evaluate(() => document.documentElement.scrollWidth > innerWidth);
    const broken = await p.$$eval('img', is => is.filter(i => !i.complete || !i.naturalWidth).map(i => i.src));
    await p.screenshot({ path: `/home/user/li-thumbs/tmp-final-${name}.png`, fullPage: true });
    console.log(name, 'errors', JSON.stringify(errs), 'overflowX', ov, 'broken imgs', broken.length, 'height', await p.evaluate(() => document.documentElement.scrollHeight));
    await p.close();
  }
  await b.close();
})();
