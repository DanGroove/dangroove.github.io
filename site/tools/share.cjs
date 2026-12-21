// The share picture of every case study and Work piece: what a link to it shows on LinkedIn, in a chat or in a search
// result. Taken from the site itself: a case study's own scene in its chest, a piece as its page holds it, on Ink,
// without words (Google asks for a preferred picture without text, and the title stands beside it anyway).
//
//   node site/tools/share.cjs --base=http://127.0.0.1:8901 [--only=<part of an address>]
//
// --base is a served domain tree that has been through seo.py. The pictures go to site/share/, 1200 x 630, named for
// their address; seo.py puts them on the site. Run it when a piece is new or looks different, then seo.py again.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const arg = (name, or) => { const a = process.argv.find(a => a.startsWith(`--${name}=`)); return a ? a.slice(name.length + 3) : or; };
const base = arg('base', 'http://127.0.0.1:8901').replace(/\/$/, ''), only = arg('only', ''), OUT = path.join(__dirname, '..', 'share');
const W = 1200, H = 630, INK = '#151314';
// A JPEG's width and height, from its frame header.
const sizeOf = b => { for (let i = 2; i < b.length;) { const m = b[i + 1]; if (m >= 0xc0 && m <= 0xc2) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; i += 2 + b.readUInt16BE(i + 2); } return []; };
const file = at => path.join(OUT, at.replace(/^\/|\/$/g, '').replace(/\//g, '-') + '.jpg');

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const text = await (await fetch(base + '/')).text();
  const pages = [...new Set([...text.matchAll(/href="(\/case-studies\/[^"/]+\/|\/work\/[^"/]+\/[^"/]+\/)"/g)].map(m => m[1]))].filter(p => p.includes(only));
  if (!pages.length) throw Error(`no pages at ${base}`);
  const browser = await chromium.launch();
  // Opens a page, readies it and measures the part to show, then opens it at the scale that makes that part 1200 wide.
  // A hair smaller again where the browser's rounding misses 1200 x 630.
  const take = async (at, address, height, ready, box) => {
    for (let scale = 0, tries = 0; ; tries++) {
      const context = await browser.newContext({ viewport: { width: 1920, height }, reducedMotion: 'reduce', deviceScaleFactor: scale || 1 });
      const page = await context.newPage();
      await page.goto(base + address, { waitUntil: 'load' });
      await page.waitForFunction(() => !document.getElementById('st'));
      await ready(page);
      await page.evaluate(() => Promise.all([...document.images].filter(i => i.getClientRects().length).map(i => i.decode().catch(() => {}))));
      await page.waitForTimeout(800);
      const [x, y, w, h] = await page.evaluate(box, at);
      // The whole of a piece with room around it; a scene fills the picture.
      if (!scale) { scale = Math.floor(100 / (h ? Math.max(w / (W * .86), h / (H * .82)) : w / W)) / 100; await context.close(); continue; }
      const pixel = v => Math.round(v * scale) / scale, clip = { x: pixel(x + w / 2 - W / scale / 2), y: pixel(y + h / 2 - H / scale / 2), width: W / scale, height: H / scale };
      if (clip.x < 0 || clip.y < 0 || clip.x + clip.width > 1920 || clip.y + clip.height > height) throw Error(`out of the window ${JSON.stringify(clip)}`);
      const shot = await page.screenshot({ clip, type: 'jpeg', quality: 86 }), size = sizeOf(shot);
      await context.close();
      if (size[0] === W && size[1] === H) return fs.writeFileSync(file(at), shot);
      if (tries > 8) throw Error(`comes out ${size.join(' x ')}`);
      scale = Math.round(scale * 100 - 1) / 100;
    }
  };
  const scene = async page => {
    for (let i = 0; i < 4 && !(await page.evaluate(() => { const r = document.querySelector('.t-cell').getBoundingClientRect(); return r.top > 0 && r.bottom < innerHeight; })); i++) { await page.click('.a-go .go-next'); await page.waitForTimeout(1500); }
    await page.addStyleTag({ content: '.a-go,.hdr{visibility:hidden!important}' });
    await page.waitForTimeout(1200);
  };
  const sceneBox = at => { const r = document.querySelector(`.h-item a[href="${at}"]`).closest('.h-item').querySelector('.t-cell').getBoundingClientRect(); return [r.x + 3, r.y + r.height / 2, r.width - 6, 0]; };
  const piece = async page => {
    await page.waitForSelector('.wk-stage-main img', { state: 'visible' });
    await page.addStyleTag({ content: `html,body{background:${INK}!important}body *{visibility:hidden!important}.wk-open{translate:180px 90px!important;overflow:visible!important}.wk-stage-main,.wk-stage-main *{visibility:visible!important}.wk-stage-main .wk-play-mark,.wk-stage-main .wk-play-mark *{visibility:hidden!important}` });
  };
  const pieceBox = () => {
    const all = [...document.querySelectorAll('.wk-stage-main .wk-object,.wk-stage-main .wk-reading-sheet')].filter(e => e.getClientRects().length), e = all[0] || document.querySelector('.wk-stage-main img'), r = e.getBoundingClientRect();
    return [r.x, r.y, r.width, r.height];
  };
  const bad = [], queue = [...pages];
  await Promise.all([0, 1, 2].map(async () => {
    while (queue.length) {
      const at = queue.shift(), isCase = at.startsWith('/case-studies/');
      try { await (isCase ? take(at, '/case-studies/', 1000, scene, sceneBox) : take(at, at, 1080, piece, pieceBox)); } catch (e) { bad.push(`${at}: ${e.message.split('\n')[0]}`); }
    }
  }));
  await browser.close();
  console.log(`${pages.length - bad.length} share pictures in ${path.relative(process.cwd(), OUT)}`);
  if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
})();
