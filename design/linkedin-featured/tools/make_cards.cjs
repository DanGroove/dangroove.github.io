// Builds build/cards.html: six LinkedIn Featured thumbnails (1200x627), three pairs.
// All art is the site's own: map rendered from the journey page, trench and Four winds SVGs lifted from their pages.
const fs = require('fs');
const L = JSON.parse(fs.readFileSync('/home/user/li-thumbs/build/lifted.json', 'utf8'));
const svg = (k, cls = '', style = '') => L[k].html.replace('<svg', `<svg class="${cls}" style="${style}"`);

// seeded star field (same sky as the site: paper dots, a few red)
function stars(seed, n, opts = {}) {
  let s = seed >>> 0;
  const rnd = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const out = [];
  const { yMax = 627, red = 5, avoid = [] } = opts;
  for (let i = 0; i < n; i++) {
    const x = rnd() * 1200, y = rnd() * yMax;
    if (avoid.some(([x0, y0, x1, y1]) => x > x0 && x < x1 && y > y0 && y < y1)) continue;
    const r = 1.1 + rnd() * rnd() * 2.4;
    const isRed = i < red;
    const o = isRed ? 0.9 : 0.25 + rnd() * 0.6;
    out.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(isRed ? r + 0.6 : r).toFixed(2)}" fill="${isRed ? '#F0484F' : '#F7F6F3'}" opacity="${o.toFixed(2)}"/>`);
  }
  return `<svg class="sky" viewBox="0 0 1200 627" width="1200" height="627">${out.join('')}</svg>`;
}

// a four-point spark (the film's sparks / the site's red star shape)
const spark = (x, y, r, fill, o = 1, rot = 0) => `<path transform="translate(${x} ${y}) rotate(${rot})" d="M0 ${-r} ${r * 0.22} ${-r * 0.22} ${r} 0 ${r * 0.22} ${r * 0.22} 0 ${r} ${-r * 0.22} ${r * 0.22} ${-r} 0 ${-r * 0.22} ${-r * 0.22}Z" fill="${fill}" opacity="${o}"/>`;

const css = `
@font-face{font-family:Outfit;src:url(outfit.woff2) format("woff2");font-weight:100 900;font-display:block}
*{box-sizing:border-box;margin:0;padding:0}
body{background:#2a2a2a;font-family:Outfit,sans-serif;-webkit-font-smoothing:antialiased;padding:40px;display:grid;gap:40px;justify-content:start}
.card{width:1200px;height:627px;position:relative;overflow:hidden;background:#151314;color:#F7F6F3}
.card > *{position:absolute}
.sky{left:0;top:0}
.map{left:0;top:0;width:1200px;height:627px;background-repeat:no-repeat}
.h{font-weight:800;letter-spacing:-0.02em;line-height:.9;color:#F7F6F3;white-space:nowrap;left:0;width:1200px;text-align:center}
.h i{font-style:normal;color:#F0484F}
.lab{font-weight:500;font-size:32px;letter-spacing:.18em;text-transform:uppercase;color:#C9C4BD;left:0;width:1200px;text-align:center;white-space:nowrap;padding-left:.18em} /* padding offsets the tracking after the last letter, so the ink centres on 600 */
.lab b{color:#F0484F;font-weight:600}
.veil{left:0;top:0;width:1200px;height:627px}
.ground{left:0;width:1200px;bottom:0;background:#1F1C1D}
.horizon{left:0;width:1200px;height:3px;background:#F7F6F3}
.dots{height:6px;background-image:radial-gradient(circle,#C9C4BD 2.6px,transparent 3px);background-size:22px 6px;background-repeat:repeat-x}
.vdots{width:6px;background-image:radial-gradient(circle,#C9C4BD 2.6px,transparent 3px);background-size:6px 22px;background-repeat:repeat-y}
.url{font-weight:500;font-size:28px;letter-spacing:.04em;color:#9A948D;left:0;width:1200px;text-align:center}
.credits{left:0;width:1200px;display:grid;grid-template-columns:1fr 1fr;column-gap:28px;row-gap:0;align-items:baseline}
.credits .r{justify-self:end;font-weight:300;color:#C9C4BD}
.credits .n{justify-self:start;font-weight:800;letter-spacing:-0.02em;color:#F7F6F3}
.under{background:#F0484F;height:12px}
`;

// ---------- map crops (4x render of the journey page: 1 css px = 4 image px) ----------
// crop helper: show image region starting at (ox,oy) in 4x px, scaled by s, card origin at 0,0
const mapBg = (file, ox, oy, s) => `background-image:url(${file});background-size:${5600 * s}px ${3360 * s}px;background-position:${-ox * s}px ${-oy * s}px`;

// same placement from a high-res clip (build/clips.json, map page CSS px): 1 map CSS px = 4*s card px
const CL = JSON.parse(fs.readFileSync('/home/user/li-thumbs/build/clips.json', 'utf8'));
const mapClip = (id, ox, oy, s) => { const c = CL[id]; return `background-image:url(${c.file});background-size:${c.width * 4 * s}px ${c.height * 4 * s}px;background-position:${(c.x * 4 - ox) * s}px ${(c.y * 4 - oy) * s}px`; };

const cards = {};

// A1 Portfolio: X marks the work: the whole south island, alone on ink (map_params.json; make_spot.py cuts the island-shaped hole)
const MP = JSON.parse(fs.readFileSync('/home/user/li-thumbs/tools/map_params.json', 'utf8'));
{
  const P = MP['map-portfolio'];
  cards['map-portfolio'] = `
  <div class="map" style="${mapClip('map-portfolio', P.ox, P.oy, P.s)}"></div>
  <img src="spot-map-portfolio.png" alt="" style="left:0;top:0;width:1200px;height:627px">
  <div class="h" id="mp-h" style="top:59px;font-size:100px"><i>X</i> marks the work.</div>`;
}

// A2 Résumé: How I got here (main island, its top part, names on)
{
  // centred on the midpoint of the two red stops (Laurier x 2386, stop 3 x 3272 in the 4x render),
  // so both rings sit about 28 px inside the phone crop (x 130-1070)
  const s = 0.92, cx = 2829, top = 470;
  const ox = cx - 600 / s, oy = top - 246 / s;
  cards['map-resume'] = `
  <div class="map" style="${mapClip('map-resume', ox, oy, s)}"></div>
  <div class="veil" style="background:linear-gradient(#151314 0,#151314 34%,rgba(21,19,20,.0) 44%)"></div>
  <div class="veil" style="background:linear-gradient(to top,#151314 0,rgba(21,19,20,.0) 11%)"></div>
  <div class="lab" style="top:56px">Résumé</div>
  <div class="h" id="mr-h" style="top:104px;font-size:110px">How I got here.</div>`;
}

// B1 Portfolio: You found the X. (the trench)
{
  const hy = 352; // horizon
  // three chests, all inside the phone crop (x 130-1070) and clear of the phone's icon tile (x >= 923, y >= 480)
  const chestW = 124, chestH = chestW * 56 / 60, rowY = 474;
  const xs = [360, 600, 840];
  cards['dig-portfolio'] = `
  ${stars(7, 120, { yMax: hy - 10, red: 4 })}
  <div class="ground" style="top:${hy}px"></div>
  ${['bury', 'bury2', 'bury'].map((k, i) => svg(k, '', `position:absolute;left:${[232, 724, 1010][i]}px;top:${hy}px;width:${120 + i * 10}px;height:${120 + i * 10}px;opacity:.9`)).join('')}
  <div class="horizon" style="top:${hy - 1.5}px"></div>
  <div class="dots" style="left:0;width:1200px;top:${rowY + chestH * 0.55 - 3}px"></div>
  ${xs.map(x => svg('chest', '', `position:absolute;left:${x - chestW / 2}px;top:${rowY}px;width:${chestW}px;height:${chestH}px`)).join('')}
  ${svg('x', '', `position:absolute;left:${600 - 50}px;top:${hy - 50}px;width:100px;height:100px`)}
  ${svg('star', '', `position:absolute;left:${600 - 26}px;top:${hy + 40}px;width:52px;height:52px`)}
  <div class="h" id="dp-h" style="top:72px;font-size:112px">You found the X.</div>`;
}

// B2 Résumé: Dig a little deeper. (the same ground, cut open: one layer per chapter, the find at the bottom)
{
  const hy = 300, bands = [300, 382, 464, 546, 627];
  const shades = ['#1F1C1D', '#1C191A', '#191617', '#171415'];
  const ring = (cx, cy) => `<svg viewBox="-20 -20 40 40" style="left:${cx - 20}px;top:${cy - 20}px;width:40px;height:40px"><circle r="15" fill="#151314" stroke="#F7F6F3" stroke-width="3.2"/><circle r="4.5" fill="#F7F6F3"/></svg>`;
  const chestW = 120, chestH = chestW * 56 / 60;
  cards['dig-resume'] = `
  ${stars(19, 110, { yMax: hy - 10, red: 3 })}
  ${shades.map((c, i) => `<div style="left:0;width:1200px;top:${bands[i]}px;height:${bands[i + 1] - bands[i]}px;background:${c}"></div>`).join('')}
  ${bands.slice(1, 4).map(y => `<div style="left:0;width:1200px;top:${y - 1}px;height:2px;background:#2E2B29"></div>`).join('')}
  ${['bury2', 'bury', 'bury2', 'bury'].map((k, i) => svg(k, '', `position:absolute;left:${[150, 410, 760, 980][i]}px;top:${hy}px;width:${100 + i * 8}px;height:${100 + i * 8}px;opacity:.85`)).join('')}
  <div class="horizon" style="top:${hy - 1.5}px"></div>
  <div class="vdots" style="left:597px;top:${hy + 6}px;height:${627 - 40 - chestH - hy - 10}px"></div>
  ${ring(600, 341)}${ring(600, 423)}
  ${svg('chest', '', `position:absolute;left:${600 - chestW / 2}px;top:${627 - 40 - chestH}px;width:${chestW}px;height:${chestH}px`)}
  ${svg('star', '', `position:absolute;left:${600 + chestW / 2 + 12}px;top:${627 - 40 - chestH - 8}px;width:44px;height:44px`)}
  <div class="lab" style="top:56px">Résumé</div>
  <div class="h" id="dr-h" style="top:104px;font-size:100px">Dig a little deeper.</div>`;
}

// C1 Portfolio: My projects have short credits.
{
  const sp = [
    [968, 432, 30, '#F0484F', 1, 0], [1010, 380, 15, '#F7F6F3', .95, 12], [1030, 458, 12, '#F7F6F3', .85, -10], [990, 498, 9, '#F0484F', .9, 8],
    [1040, 420, 7, '#F0484F', .9, 0], [952, 494, 6, '#F7F6F3', .7, 0], [1004, 346, 6, '#F0484F', .8, 0], [1022, 516, 5, '#F7F6F3', .6, 0]];
  cards['credits-portfolio'] = `
  ${stars(31, 90, { red: 3 })}
  <svg viewBox="0 0 1200 627" width="1200" height="627" style="left:0;top:0">${sp.map(a => spark(...a)).join('')}</svg>
  <div class="h" id="cp-h1" style="top:178px;font-size:110px">My projects have</div>
  <div class="h" id="cp-h2" style="top:304px;font-size:110px">short credits<i>.</i></div>
  <div class="under" id="cp-u" style="left:0;top:436px;width:0;height:14px"></div>`;
}

// C2 Résumé: the credits, mid-roll, every one ending on the same name and its red full stop
{
  // only crafts Dan has confirmed (dan-brand-direction): the bright four are print, video, motion and screen
  const rows = [['Storyboarded by', .18], ['Branded by', .5], ['Prepped for print by', 1], ['Edited by', 1], ['Animated by', 1], ['Prototyped by', 1], ['Retouched by', .24], ['Sound mixed by', .07]];
  const rowH = 62, fs = 44, top0 = 96;
  cards['credits-resume'] = `
  ${stars(43, 150, { red: 3 })}
  <div class="credits" style="top:${top0}px">${rows.map(([r, o]) => `<div class="r" style="font-size:${fs}px;line-height:${rowH}px;opacity:${o}">${r}</div><div class="n" style="font-size:${fs}px;line-height:${rowH}px;opacity:${o}">Danial Endrawes<i style="font-style:normal;color:#F0484F">.</i></div>`).join('')}</div>
  <div class="lab" style="top:48px">Résumé</div>`;
}

const order = ['map-resume', 'map-portfolio', 'dig-resume', 'dig-portfolio', 'credits-resume', 'credits-portfolio'];
const html = `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body>
${order.map(id => `<div class="card" data-id="${id}">${cards[id]}</div>`).join('\n')}
<script>
// fit: underline under "short credits" measured from the rendered text
document.fonts.ready.then(() => {
  const h2 = document.getElementById('cp-h2'), u = document.getElementById('cp-u');
  if (h2 && u) { const r = document.createRange(); r.selectNodeContents(h2); const b = r.getBoundingClientRect(), c = h2.closest('.card').getBoundingClientRect(); u.style.left = (b.left - c.left + 4) + 'px'; u.style.width = (b.width - 8) + 'px'; }
  // keep the sky off the words: drop any star within 16 px of a line's ink (credit rows: role's left to name's right, full row height)
  const ink = el => { const r = document.createRange(); r.selectNodeContents(el); const q = [...r.getClientRects()]; return { l: Math.min(...q.map(v => v.left)), r: Math.max(...q.map(v => v.right)), t: Math.min(...q.map(v => v.top)), b: Math.max(...q.map(v => v.bottom)) }; };
  for (const card of document.querySelectorAll('.card')) {
    const boxes = [];
    for (const e of card.querySelectorAll('.h, .lab')) boxes.push(ink(e));
    const cr = card.querySelector('.credits');
    if (cr) { const rs = cr.querySelectorAll('.r'), ns = cr.querySelectorAll('.n'); rs.forEach((r, i) => { const a = ink(r), b = ink(ns[i]), rb = r.getBoundingClientRect(); boxes.push({ l: a.l, r: b.r, t: rb.top, b: rb.bottom }); }); }
    for (const c of card.querySelectorAll('.sky circle')) {
      const k = c.getBoundingClientRect(), x = (k.left + k.right) / 2, y = (k.top + k.bottom) / 2;
      if (boxes.some(o => x > o.l - 16 && x < o.r + 16 && y > o.t - 8 && y < o.b + 8)) c.remove();
    }
  }
  document.body.dataset.ready = '1';
});
</script></body></html>`;
fs.writeFileSync('/home/user/li-thumbs/build/cards.html', html);
console.log('cards.html written', html.length);
