// Real journey map, rendered here (label-free): UI hidden; variant "names" keeps map words, "bare" hides all map text.
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  for (const variant of ['bare']) {
    const p = await b.newPage({ viewport: { width: 1400, height: 840 }, deviceScaleFactor: 4 });
    await p.goto('file:///home/user/li-thumbs/src/map/journey-map.html');
    await p.waitForTimeout(2500);
    await p.getByRole('button', { name: /Start the journey/ }).click();
    await p.waitForTimeout(7000);
    let css = `#go, .jm-review, .tl-view, .tl-track, .tl-count, [class*="tl-"] { visibility: hidden !important; }`;
    await p.addStyleTag({ content: css });
    if (variant === 'bare') await p.evaluate(() => { for (const t of document.querySelectorAll('svg text')) { if (!/^\s*\d+\s*$/.test(t.textContent)) t.style.setProperty('visibility', 'hidden', 'important'); } });
    await p.waitForTimeout(600);
    await p.screenshot({ path: `/home/user/li-thumbs/src/map-${variant}@4x.png` });
    await p.close();
  }
  await b.close();
})();
