// The share picture of every case study and Work piece: what a link to it shows on LinkedIn, in a chat or in a search
// result. Taken from the site itself: a case study's own scene in its chest, a piece as its page holds it, on Ink,
// without words (Google asks for a preferred picture without text, and the title stands beside it anyway).
//
//   node site/tools/share.cjs --base=http://127.0.0.1:8901 [--only=<part of an address>]
//
// --base is a served domain tree that has been through seo.py. The pictures go to site/share/, 1200 x 630, named for
// their address; seo.py puts them on the site. Run it when a piece is new or looks different, then seo.py again.
// site/share/about.jpg is not from here: it is Dan's portrait, cut to the same size. Current projects (--only=projects)
// shows its two pictures side by side.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const arg = (name, or) => { const a = process.argv.find(a => a.startsWith(`--${name}=`)); return a ? a.slice(name.length + 3) : or; };
const base = arg('base', 'http://127.0.0.1:8901').replace(/\/$/, ''), only = arg('only', ''), OUT = path.join(__dirname, '..', 'share');
const W = 1200, H = 630, INK = '#151314';
const file = at => path.join(OUT, at.replace(/^\/|\/$/g, '').replace(/\//g, '-') + '.jpg');

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const text = await (await fetch(base + '/')).text();
  const pages = [...new Set([...text.matchAll(/href="(\/case-studies\/[^"/]+\/|\/work\/[^"/]+\/[^"/]+\/|\/projects\/)"/g)].map(m => m[1]))].filter(p => p.includes(only));
  if (!pages.length) throw Error(`no pages at ${base}`);
  const browser = await chromium.launch();
  // Opens a page at a scale, readies it and measures the part to show.
  const open = async (at, address, height, ready, box, scale) => {
    const context = await browser.newContext({ viewport: { width: 1920, height }, reducedMotion: 'reduce', deviceScaleFactor: scale });
    const page = await context.newPage();
    await page.goto(base + address, { waitUntil: 'load' });
    await page.waitForFunction(() => !document.getElementById('st'));
    await ready(page);
    await page.evaluate(() => Promise.all([...document.images].filter(i => i.getClientRects().length).map(i => i.decode().catch(() => {}))));
    await page.waitForTimeout(800);
    return [page, await page.evaluate(box, at)];
  };
  // Measures at scale 1, then takes it at the scale that makes the part fill the picture. The browser rounds a clip to
  // its own pixels, so the shot is a little larger and is cut to exactly 1200 x 630.
  const take = async (...it) => {
    const [first, [, , w, h]] = await open(...it, 1);
    await first.context().close();
    // The whole of a piece with room around it; a scene fills the picture.
    const scale = h ? Math.min(W * .86 / w, H * .82 / h) : W / w, spare = 4;
    const [page, [x, y, w2, h2]] = await open(...it, scale);
    const clip = { x: x + w2 / 2 - (W + spare) / scale / 2, y: y + h2 / 2 - (H + spare) / scale / 2, width: (W + spare) / scale, height: (H + spare) / scale };
    if (clip.x < 0 || clip.y < 0 || clip.x + clip.width > 1920 || clip.y + clip.height > it[2]) throw Error(`out of the window ${JSON.stringify(clip)}`);
    const shot = await page.screenshot({ clip });
    const jpeg = await page.evaluate(async ([src, W, H]) => {
      const i = new Image(); i.src = src; await i.decode();
      if (i.width < W || i.height < H) throw Error(`the shot is ${i.width} x ${i.height}`);
      const c = Object.assign(document.createElement('canvas'), { width: W, height: H });
      c.getContext('2d').drawImage(i, Math.round((W - i.width) / 2), Math.round((H - i.height) / 2));
      return c.toDataURL('image/jpeg', .86).split(',')[1];
    }, ['data:image/png;base64,' + shot.toString('base64'), W, H]);
    await page.context().close();
    fs.writeFileSync(file(it[0]), Buffer.from(jpeg, 'base64'));
  };
  const scene = async page => {
    for (let i = 0; i < 4 && !(await page.evaluate(() => { const r = document.querySelector('.t-cell').getBoundingClientRect(); return r.top > 0 && r.bottom < innerHeight; })); i++) { await page.click('.a-go .go-next'); await page.waitForTimeout(1500); }
    await page.addStyleTag({ content: '.a-go,.hdr{visibility:hidden!important}.t-cell::after,.t-div{display:none!important}' });
    await page.waitForTimeout(1200);
  };
  const sceneBox = at => { const r = document.querySelector(`.h-item a[href="${at}"]`).closest('.h-item').querySelector('.t-cell').getBoundingClientRect(); return [r.x + 12, r.y + r.height / 2, r.width - 24, 0]; };
  const piece = async page => {
    await page.waitForSelector('.wk-stage-main img', { state: 'visible' });
    await page.addStyleTag({ content: `html,body{background:${INK}!important}body *{visibility:hidden!important}.wk-open{translate:180px 90px!important;overflow:visible!important}.wk-stage-main,.wk-stage-main *{visibility:visible!important}.wk-stage-main .wk-play-mark,.wk-stage-main .wk-play-mark *{visibility:hidden!important}` });
  };
  const pieceBox = () => {
    const all = [...document.querySelectorAll('.wk-stage-main .wk-object,.wk-stage-main .wk-reading-sheet')].filter(e => e.getClientRects().length), e = all[0] || document.querySelector('.wk-stage-main img'), r = e.getBoundingClientRect();
    return [r.x, r.y, r.width, r.height];
  };
  const both = async at => {
    const page = await (await browser.newContext({ viewport: { width: W, height: H }, reducedMotion: 'reduce' })).newPage();
    await page.goto(base + at, { waitUntil: 'load' });
    await page.addStyleTag({ content: `.ab-head,.top,.stars,.trail,.star,.state,.it > :not(figure),.hold,.end{display:none!important}main{padding:38px 40px!important;min-height:0!important}
.two{margin:0!important;column-gap:28px!important;grid-template:1fr/1.42fr 1fr!important}.it{display:block!important}figure{height:${H - 76}px!important}` });
    await page.evaluate(() => Promise.all([...document.images].map(i => i.decode().catch(() => {}))));
    await page.waitForTimeout(800);
    await page.screenshot({ path: file(at), type: 'jpeg', quality: 88 });
    await page.context().close();
  };
  const bad = [], queue = [...pages];
  await Promise.all([0, 1, 2].map(async () => {
    while (queue.length) {
      const at = queue.shift(), isCase = at.startsWith('/case-studies/');
      try { await (at === '/projects/' ? both(at) : isCase ? take(at, '/case-studies/', 1000, scene, sceneBox) : take(at, at, 1080, piece, pieceBox)); } catch (e) { bad.push(`${at}: ${e.message.split('\n')[0]}`); }
    }
  }));
  await browser.close();
  console.log(`${pages.length - bad.length} share pictures in ${path.relative(process.cwd(), OUT)}`);
  if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
})();
