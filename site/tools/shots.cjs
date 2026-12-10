// Pictures of the sketches for the cover page, taken from the assembled build with real presses.
// node site/tools/shots.cjs [--port=8804] [--out=/home/user/stage/shots] [--only=talk-a-desk,menu-b-phone] [--png]
// Serves site/dist/publish itself, opens each page with the sketch named in its address, presses the control that
// opens it, waits for the entrance to settle, and saves a WebP (or PNG with --png) per picture.
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const arg = (k, d) => { const a = process.argv.find(x => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const PORT = Number(arg('port', 8804));
const OUT = arg('out', '/home/user/stage/shots');
const ONLY = arg('only', '') ? arg('only').split(',') : null;
const PNG = process.argv.includes('--png');
const BASE = `http://127.0.0.1:${PORT}`;

const DESK = { width: 1440, height: 900, deviceScaleFactor: 1 };
const PHONE = { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
const HERO_TALK = '.hero-links [data-stg="talk"]';
// On a phone the header holds Menu, and Let's talk is in the menu (take A's button; B holds the address itself).
const HERO_MENU_TALK = ['.hero-links [data-stg="menu"]', '[data-act="talk"]'];
const CASES_MENU = '[data-stg="menu"]';
// name, page, viewport, the control (or controls, in turn) to press, how wide the saved picture is
const SHOTS = [
  ['talk-a-desk', '/site/?talk=a', DESK, HERO_TALK, 1440],
  ['talk-a-phone', '/site/?talk=a&menu=a', PHONE, HERO_MENU_TALK, 540],
  ['talk-b-desk', '/site/?talk=b', DESK, HERO_TALK, 1440],
  ['talk-b-phone', '/site/?talk=b&menu=a', PHONE, HERO_MENU_TALK, 540],
  ['menu-closed-phone', '/site/case-studies/', PHONE, null, 540],
  ['menu-a-phone', '/site/case-studies/?menu=a', PHONE, CASES_MENU, 540],
  ['menu-b-phone', '/site/case-studies/?menu=b', PHONE, CASES_MENU, 540],
];

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const server = spawn(process.execPath, [path.join(__dirname, 'serve.cjs'), String(PORT)], { stdio: 'ignore' });
  await new Promise(r => setTimeout(r, 600));
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  try {
    for (const [name, url, vp, press, width] of SHOTS) {
      if (ONLY && !ONLY.includes(name)) continue;
      const { width: w, height: h, ...rest } = vp;
      const ctx = await browser.newContext({ viewport: { width: w, height: h }, ...rest });
      const page = await ctx.newPage();
      await page.goto(BASE + url, { waitUntil: 'load' });
      // The hero brings its header in late; the trench is ready at once.
      const presses = press ? [].concat(press) : [];
      await page.waitForSelector(presses[0] || CASES_MENU, { state: 'visible', timeout: 20000 });
      await page.waitForTimeout(url.startsWith('/site/?') ? 7000 : 1500);
      for (const [i, p] of presses.entries()) { await page.locator(p).first().click(); await page.waitForTimeout(i === presses.length - 1 ? 1200 : 500); }
      const png = path.join(OUT, name + '.png');
      await page.screenshot({ path: png });
      await ctx.close();
      if (!PNG) {
        const webp = path.join(OUT, name + '.webp');
        execFileSync('python3', ['-I', '-c', `import sys
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGB')
w = int(sys.argv[3])
if im.width != w: im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
im.save(sys.argv[2], 'WEBP', quality=82, method=6)`, png, webp, String(width)]);
        fs.unlinkSync(png);
        console.log(`${name}: ${webp} (${(fs.statSync(webp).size / 1024).toFixed(0)} KB)`);
      } else console.log(`${name}: ${png}`);
    }
  } finally {
    await browser.close();
    server.kill();
  }
})().catch(e => { console.error(e); process.exit(1); });
