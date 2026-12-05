// Sharper map art for the 2x cards: the same journey map page and setup as shoot_map_variants.cjs ("bare"),
// but each card's region is shot on its own at a high device scale, so the 2400 px cards downsample instead of upscale.
// Regions are in the map page's CSS px (1400x840 viewport), rounded out to whole px; make_cards.cjs places them exactly.
const { chromium } = require('playwright');
const fs = require('fs');
const regions = Object.fromEntries(Object.entries(JSON.parse(fs.readFileSync('/home/user/li-thumbs/tools/map_params.json', 'utf8'))).filter(([k]) => !k.startsWith('_')));
const DSF = 10;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1400, height: 840 }, deviceScaleFactor: DSF });
  await p.goto('file:///home/user/li-thumbs/src/map/journey-map.html');
  await p.waitForTimeout(2500);
  await p.getByRole('button', { name: /Start the journey/ }).click();
  await p.waitForTimeout(7000);
  await p.addStyleTag({ content: `#go, .jm-review, .tl-view, .tl-track, .tl-count, [class*="tl-"] { visibility: hidden !important; }` });
  await p.evaluate(() => { for (const t of document.querySelectorAll('svg text')) { if (!/^\s*\d+\s*$/.test(t.textContent)) t.style.setProperty('visibility', 'hidden', 'important'); } });
  await p.waitForTimeout(600);
  const out = {};
  for (const [id, r] of Object.entries(regions)) {
    const x0 = Math.floor(r.ox / 4) - 1, y0 = Math.floor(r.oy / 4) - 1;
    const x1 = Math.ceil((r.ox + 1200 / r.s) / 4) + 1, y1 = Math.ceil((r.oy + 627 / r.s) / 4) + 1;
    const clip = { x: x0, y: y0, width: x1 - x0, height: y1 - y0 };
    const file = `/home/user/li-thumbs/build/clip-${id}.png`;
    await p.screenshot({ path: file, clip });
    out[id] = { file: `clip-${id}.png`, ...clip, dsf: DSF };
    console.log(id, JSON.stringify(clip));
  }
  fs.writeFileSync('/home/user/li-thumbs/build/clips.json', JSON.stringify(out, null, 1));
  await b.close();
})();
