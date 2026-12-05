// Renders every card in build/cards.html at 1x and 2x, and measures each text line's ink box.
const { chromium } = require('playwright');
const fs = require('fs');
(async () => {
  const outDir = process.argv[2] || '/home/user/li-thumbs/out';
  const only = process.argv[3] ? process.argv[3].split(',') : null;
  fs.mkdirSync(outDir, { recursive: true });
  const b = await chromium.launch();
  const meas = {};
  for (const dsf of [1, 2]) {
    const p = await b.newPage({ viewport: { width: 1300, height: 900 }, deviceScaleFactor: dsf });
    await p.goto('file:///home/user/li-thumbs/build/cards.html');
    await p.waitForFunction(() => document.body.dataset.ready === '1');
    await p.waitForTimeout(400);
    const ids = await p.$$eval('.card', els => els.map(e => e.dataset.id));
    for (const id of ids) {
      if (only && !only.includes(id)) continue;
      const el = await p.$(`.card[data-id="${id}"]`);
      await el.screenshot({ path: `${outDir}/${id}${dsf === 2 ? '@2x' : ''}.png` });
      if (dsf === 1) {
        meas[id] = await p.evaluate((id) => {
          const card = document.querySelector(`.card[data-id="${id}"]`), c = card.getBoundingClientRect();
          const out = [];
          for (const e of card.querySelectorAll('.h, .lab, .url, .credits')) {
            const r = document.createRange(); r.selectNodeContents(e);
            const rects = [...r.getClientRects()];
            const x0 = Math.min(...rects.map(q => q.left)) - c.left, x1 = Math.max(...rects.map(q => q.right)) - c.left;
            const y0 = Math.min(...rects.map(q => q.top)) - c.top, y1 = Math.max(...rects.map(q => q.bottom)) - c.top;
            out.push({ cls: e.className, text: e.textContent.slice(0, 40), x0: +x0.toFixed(1), x1: +x1.toFixed(1), y0: +y0.toFixed(1), y1: +y1.toFixed(1), fs: getComputedStyle(e).fontSize });
          }
          return out;
        }, id);
      }
    }
    await p.close();
  }
  fs.writeFileSync(`${outDir}/measure.json`, JSON.stringify(meas, null, 1));
  for (const [id, m] of Object.entries(meas)) console.log(id, m.map(t => `${t.text.slice(0, 22)} x ${t.x0}-${t.x1} y ${t.y0}-${t.y1}`).join(' | '));
  await b.close();
})();
