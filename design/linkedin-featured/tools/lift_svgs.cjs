// Lift real SVG drawings from the site's own pages (vector, label-free), inlining computed styles.
const { chromium } = require('playwright');
const fs = require('fs');
const INLINE = `(sel, idx) => {
  const props = ['fill','stroke','stroke-width','stroke-linecap','stroke-linejoin','stroke-dasharray','stroke-dashoffset','opacity','fill-opacity','stroke-opacity','fill-rule','vector-effect','font-family','font-weight','font-size','letter-spacing','text-anchor','dominant-baseline','paint-order','display','visibility','transform-origin'];
  const all = [...document.querySelectorAll(sel)];
  const src = all[idx]; if (!src) return null;
  const clone = src.cloneNode(true);
  const a = [src, ...src.querySelectorAll('*')], c = [clone, ...clone.querySelectorAll('*')];
  a.forEach((el, i) => { const cs = getComputedStyle(el); const st = props.map(p => p + ':' + cs.getPropertyValue(p)).join(';'); c[i].setAttribute('style', st + ';' + (c[i].getAttribute('style') || '')); c[i].removeAttribute('class'); });
  const b = src.getBoundingClientRect();
  clone.setAttribute('width', b.width); clone.setAttribute('height', b.height);
  if (!clone.getAttribute('viewBox')) clone.setAttribute('viewBox', '0 0 ' + b.width + ' ' + b.height);
  return { html: clone.outerHTML, w: b.width, h: b.height, count: all.length };
}`;
(async () => {
  const b = await chromium.launch();
  const out = {};
  let p = await b.newPage({ viewport: { width: 1400, height: 840 } });
  await p.goto('file:///home/user/li-thumbs/src/cases-dist/case-studies.html');
  await p.waitForTimeout(4000);
  for (const [k, sel, i] of [['chest', 'svg.chest', 0], ['x', 'svg.a-x', 0], ['bury', 'svg.bury', 0], ['bury2', 'svg.bury', 1], ['mark', '.hdr-mark svg', 0]]) {
    out[k] = await p.evaluate(`(${INLINE})(${JSON.stringify(sel)}, ${i})`);
  }
  // star near the X (28x28 svg with no class)
  out.star = await p.evaluate(`(() => { const s = [...document.querySelectorAll('svg')].find(s => { const r = s.getBoundingClientRect(); return Math.round(r.width) === 28 && Math.round(r.height) === 28; }); if (!s) return null; s.setAttribute('data-lift', '1'); return true; })()`) && await p.evaluate(`(${INLINE})('svg[data-lift]', 0)`);
  // horizon line style
  out.horizon = await p.evaluate(() => { const e = [...document.querySelectorAll('*')].find(e => { const r = e.getBoundingClientRect(); return r.width > 1300 && r.height <= 3 && r.top > 480 && r.top < 495; }); if (!e) return null; const cs = getComputedStyle(e); return { cls: e.className.toString(), bg: cs.backgroundColor, h: e.getBoundingClientRect().height, bt: cs.borderTop }; });
  out.ground = await p.evaluate(() => { const e = document.elementFromPoint(700, 700); return e ? { cls: e.className.toString(), bg: getComputedStyle(e).backgroundColor, bgi: getComputedStyle(e).backgroundImage.slice(0, 200) } : null; });
  // Work page compass
  p = await b.newPage({ viewport: { width: 1400, height: 840 } });
  await p.goto('file:///home/user/li-thumbs/src/work-dist/open-me.html');
  await p.waitForTimeout(5000);
  out.compassInfo = await p.evaluate(() => [...document.querySelectorAll('svg')].map(s => { const r = s.getBoundingClientRect(); return [(s.getAttribute('class') || '').slice(0, 30), Math.round(r.x), Math.round(r.y), Math.round(r.width), Math.round(r.height)]; }).filter(x => x[3] > 100 && x[3] < 200));
  fs.writeFileSync('/home/user/li-thumbs/src/lifted.json', JSON.stringify(out, null, 1));
  console.log(Object.fromEntries(Object.entries(out).map(([k, v]) => [k, v && (v.html ? [v.w, v.h, v.html.length] : v)])));
  await b.close();
})();
