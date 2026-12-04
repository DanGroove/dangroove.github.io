// The step control on the three pages, side by side: measured, and pictured at rest, under the pointer and with
// keyboard focus, for the cover's review. node site/tools/controls.cjs [--port=8806] [--out=/home/user/stage/shots]
// [--only=journey,cases,work]. Run it on an assembled build, then assemble again: the cover reads <out>/controls.json
// and the ctl-*.webp pictures (kept outside the repo, as client work shows behind the controls).
const { chromium } = require('playwright');
const { spawn, execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const arg = (k, d) => { const a = process.argv.find(x => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const PORT = Number(arg('port', 8806));
const OUT = arg('out', '/home/user/stage/shots');
const ONLY = arg('only', '').split(',').filter(Boolean);
const BASE = `http://127.0.0.1:${PORT}`;
const VIEWS = {
  desk: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 },
  phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
};
const visibleIn = sel => document => [...document.querySelectorAll(sel)].find(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; });
// Each page's control: how to reach it, its group, its forward pill and its round back button.
// With reduced motion the map has no hero button and no step control: it scrolls instead.
const PAGES = [
  { key: 'journey', name: 'Journey map', url: '/site/?t', group: '#go', next: '#go .go-next', back: '#go .go-back',
    ready: async (p, reduced) => { await p.waitForTimeout(2500); if (reduced) return;
      await p.locator('button.jm-start').first().click({ force: true });
      await p.waitForFunction(() => { const g = document.getElementById('go'); return g && !g.hidden && g.getBoundingClientRect().width > 0; }, null, { timeout: 40000 });
      await p.waitForTimeout(2500); } },
  { key: 'cases', name: 'Case studies', url: '/site/case-studies/', group: '.a-go', next: '.a-go .go-next', back: '.a-go .go-back',
    ready: async p => { await p.waitForTimeout(2500); } },
  // Work's crossroads has no way back; one step down a road brings the round button in.
  { key: 'work', name: 'Work', url: '/site/work/#winds', group: '.wk-stepper', next: '.wk-stepper .wk-next', back: '.wk-stepper .wk-back',
    ready: async p => { await p.waitForTimeout(3000); await p.locator('.wk-stepper .wk-next').first().click(); await p.waitForTimeout(3500); } },
];

const measure = (page, P) => page.evaluate(([g, n, b]) => {
  const find = s => [...document.querySelectorAll(s)].find(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; });
  const G = find(g), N = find(n), B = find(b);
  const box = e => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
  const css = e => { const c = getComputedStyle(e); return { bg: c.backgroundColor, color: c.color, weight: c.fontWeight, size: c.fontSize, family: c.fontFamily.split(',')[0].replace(/"/g, ''), spacing: c.letterSpacing, caps: c.textTransform, radius: c.borderRadius, border: c.borderTopWidth === '0px' ? 'none' : `${c.borderTopWidth} ${c.borderTopColor}`, pad: c.padding, shadow: c.boxShadow, outline: c.outline, transition: c.transitionDuration === '0s' ? 'none' : `${c.transitionProperty} ${c.transitionDuration}` }; };
  if (!G || !N) return null;
  const anims = document.getAnimations().filter(a => a.effect && a.effect.target && G.contains(a.effect.target) && a.playState === 'running').map(a => a.animationName || a.constructor.name);
  return { group: box(G), next: box(N), back: B ? box(B) : null, nextCss: css(N), backCss: B ? css(B) : null, text: N.textContent.trim(), vw: innerWidth, vh: innerHeight, anims: [...new Set(anims)] };
}, [P.group, P.next, P.back]);

// Says how much the pointer and keyboard focus change each picture against the one at rest: pixels (in CSS px, at 2x)
// that differ by more than 16 in a channel, and the box they fall in. Keeps the pictures at rest and with focus as webp
// (the pointer only nudges an arrow, which the numbers say better than a picture).
const webp = pngs => {
  const out = execFileSync('python3', ['-I', '-c', `import sys, json
from PIL import Image, ImageChops
ims = {p: Image.open(p).convert('RGB') for p in sys.argv[1:]}
rest = next((ims[p] for p in ims if p.endswith('-rest.png')), None)
diff = {}
for p, im in list(ims.items()):
  if rest is not None and im is not rest and im.size == rest.size:
    d = ImageChops.difference(im, rest).convert('L').point(lambda v: 255 if v > 16 else 0)
    box = d.getbbox()
    diff[p.rsplit('-', 1)[1][:-4]] = {'px': round(d.histogram()[255] / 4), 'box': [round(v / 2) for v in box] if box else None}
  if not p.endswith('-hover.png'): im.save(p[:-4] + '.webp', 'WEBP', quality=88, method=6)
print(json.dumps(diff))`, ...pngs]).toString();
  for (const p of pngs) fs.rmSync(p);
  return JSON.parse(out);
};

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const server = spawn(process.execPath, [path.join(__dirname, 'serve.cjs'), String(PORT)], { stdio: 'ignore' });
  await new Promise(r => setTimeout(r, 600));
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  // The assembled build these measures belong to (dist/build.json), so the cover can say which build it measured.
  let build = null;
  try { build = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'dist', 'build.json'), 'utf8')).build; } catch (_) { /* not assembled */ }
  const result = { taken: new Date().toISOString(), build, pages: [] };
  const before = ONLY.length && fs.existsSync(path.join(OUT, 'controls.json')) ? JSON.parse(fs.readFileSync(path.join(OUT, 'controls.json'), 'utf8')) : null;
  try {
    for (const P of PAGES) {
      if (ONLY.length && !ONLY.includes(P.key)) { const old = before && before.pages.find(e => e.key === P.key); if (old) result.pages.push(old); continue; }
      const entry = { key: P.key, name: P.name };
      for (const [vk, opts] of Object.entries(VIEWS)) {
        for (const reduced of [false, true]) {
          if (reduced && vk === 'phone') continue;
          const ctx = await browser.newContext({ ...opts, reducedMotion: reduced ? 'reduce' : 'no-preference' });
          const page = await ctx.newPage();
          await page.goto(BASE + P.url, { waitUntil: 'load' });
          const where = reduced ? 'reduced' : vk;
          try { await P.ready(page, reduced); } catch (e) { entry[where] = { error: String(e).slice(0, 200) }; await ctx.close(); continue; }
          const m = await measure(page, P);
          if (reduced) { entry.reduced = m ? { control: true, anims: m.anims } : { control: false }; await ctx.close(); continue; }
          if (!m) { entry[vk] = { error: 'control not found' }; await ctx.close(); continue; }
          entry[vk] = m;
          // Pictures: the control (the pill and the round button, wherever each sits) with 32 px around it, at rest;
          // on a desk also under the pointer and with keyboard focus.
          const boxes = [m.group, m.next, m.back].filter(Boolean), pad = 32;
          const x0 = Math.max(0, Math.min(...boxes.map(b => b.x)) - pad), y0 = Math.max(0, Math.min(...boxes.map(b => b.y)) - pad);
          const x1 = Math.min(m.vw, Math.max(...boxes.map(b => b.x + b.w)) + pad), y1 = Math.min(m.vh, Math.max(...boxes.map(b => b.y + b.h)) + pad);
          const clip = { x: x0, y: y0, width: x1 - x0, height: y1 - y0 };
          entry[vk].clip = clip;
          const pngs = [];
          const shoot = async state => { const png = path.join(OUT, `ctl-${P.key}-${vk}-${state}.png`); await page.screenshot({ path: png, clip }); pngs.push(png); };
          await page.mouse.move(2, 2); await page.waitForTimeout(400);
          await shoot('rest');
          if (vk === 'desk') {
            const n = m.next;
            await page.mouse.move(n.x + n.w / 2, n.y + n.h / 2); await page.waitForTimeout(500);
            entry.hover = await page.evaluate(sel => { const e = [...document.querySelectorAll(sel)].find(x => x.getBoundingClientRect().width > 0); const c = getComputedStyle(e), a = e.querySelector('svg'); return { bg: c.backgroundColor, color: c.color, shadow: c.boxShadow, transform: c.transform, cursor: c.cursor, arrow: a ? getComputedStyle(a).transform : null }; }, P.next);
            await shoot('hover');
            await page.mouse.move(2, 2); await page.waitForTimeout(300);
            // Pressed: held in :active through the DevTools protocol, as a real press would click.
            await page.evaluate(sel => { [...document.querySelectorAll(sel)].find(x => x.getBoundingClientRect().width > 0).setAttribute('data-ctl-probe', ''); }, P.next);
            const cdp = await ctx.newCDPSession(page);
            await cdp.send('DOM.enable'); await cdp.send('CSS.enable');
            const { root } = await cdp.send('DOM.getDocument', { depth: 0 });
            const { nodeId } = await cdp.send('DOM.querySelector', { nodeId: root.nodeId, selector: '[data-ctl-probe]' });
            await cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: ['active'] });
            await page.waitForTimeout(400);
            entry.press = await page.evaluate(() => { const e = document.querySelector('[data-ctl-probe]'), c = getComputedStyle(e); return { transform: c.transform, bg: c.backgroundColor }; });
            await cdp.send('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: [] });
            await page.evaluate(() => document.querySelector('[data-ctl-probe]').removeAttribute('data-ctl-probe'));
            await cdp.detach(); await page.waitForTimeout(400);
            // A key press first, as a keyboard user's would be: after a click, focus moved by script shows no ring.
            await page.keyboard.press('Shift');
            await page.evaluate(sel => { const e = [...document.querySelectorAll(sel)].find(x => x.getBoundingClientRect().width > 0); e.focus({ preventScroll: true }); }, P.next);
            await page.waitForTimeout(400);
            entry.focus = await page.evaluate(sel => { const e = [...document.querySelectorAll(sel)].find(x => x.getBoundingClientRect().width > 0); const c = getComputedStyle(e); return { visible: e.matches(':focus-visible'), outline: c.outline, offset: c.outlineOffset, shadow: c.boxShadow }; }, P.next);
            await shoot('focus');
          }
          entry[vk].diff = webp(pngs);
          await ctx.close();
        }
      }
      result.pages.push(entry);
      console.log(P.key, JSON.stringify({ desk: entry.desk && (entry.desk.error || { next: entry.desk.next, back: entry.desk.back, text: entry.desk.text, diff: entry.desk.diff }), phone: entry.phone && (entry.phone.error || entry.phone.next), focus: entry.focus, hover: entry.hover, press: entry.press, anims: entry.desk && entry.desk.anims, reduced: entry.reduced }));
    }
  } finally {
    await browser.close();
    server.kill();
  }
  fs.writeFileSync(path.join(OUT, 'controls.json'), JSON.stringify(result, null, 2) + '\n');
  console.log(`saved ${path.join(OUT, 'controls.json')} and the ctl-*.webp pictures`);
})();
