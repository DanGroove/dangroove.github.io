const { chromium } = require('playwright');
const fs = require('fs');
const src = fs.readFileSync('/home/user/li-thumbs/tools/lift_svgs.cjs', 'utf8');
const INLINE = src.slice(src.indexOf('const INLINE = `') + 16, src.indexOf('}`;') + 1);
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1400, height: 840 } });
  await p.goto('file:///home/user/li-thumbs/src/work-dist/open-me.html');
  await p.waitForTimeout(5000);
  const rose = await p.evaluate(`(${INLINE})('svg.w-rose', 0)`);
  const out = JSON.parse(fs.readFileSync('/home/user/li-thumbs/src/lifted.json', 'utf8'));
  out.rose = rose;
  fs.writeFileSync('/home/user/li-thumbs/src/lifted.json', JSON.stringify(out, null, 1));
  console.log(rose && [rose.w, rose.h, rose.html.length]);
  // test sheet
  const L = out;
  const scale = (h, s) => h.replace(/width="([\d.]+)" height="([\d.]+)"/, (m, w, hh) => `width="${w * s}" height="${hh * s}"`);
  const page = `<body style="margin:0;background:#151314;display:flex;gap:30px;flex-wrap:wrap;padding:30px">${['chest', 'x', 'star', 'bury', 'mark', 'rose'].map(k => `<div style="outline:1px dashed #444">${scale(L[k].html, k === 'rose' ? 3 : 4)}</div>`).join('')}</body>`;
  fs.writeFileSync('/home/user/li-thumbs/tmp-lift.html', page);
  const q = await b.newPage({ viewport: { width: 1400, height: 700 } });
  await q.goto('file:///home/user/li-thumbs/tmp-lift.html');
  await q.waitForTimeout(500);
  await q.screenshot({ path: '/home/user/li-thumbs/tmp-lift.png' });
  await b.close();
})();
