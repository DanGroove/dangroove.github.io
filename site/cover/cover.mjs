// The staging cover: the preview's front page, for review only. It is never part of the site.
// renderCover() returns a page fragment (the preview wraps it in a document), with every value escaped.
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const MARK = `<svg class="mark" viewBox="0 0 1080 797.3" role="img" aria-label="Danial Endrawes"><path fill="#F7F6F3" d="M1078.2 361.1L1068.7 361.1L967.5 361.1L947.1 361.1L931.6 361.1L780.5 361.1L780.5 503.8L911.6 503.8C871.7 591.1 783.6 651.7 681.4 651.7C541.4 651.7 427.6 537.3 428.3 397.3C428.4 375.9 431.2 355 436.3 335.2C436.7 333.8 436.6 332.5 436.2 331.2C418.1 281.3 380.7 240.7 333 218.4C329.7 216.9 325.7 218.3 324.1 221.6C297.6 274.9 282.7 335 282.7 398.6C282.7 618.9 462.7 798.2 683 797.3C902.4 796.4 1080 618.3 1080 398.6C1080 386 1079.4 373.4 1078.2 361.1Z"/><path fill="#F7F6F3" d="M596.1 85.3C614.4 103.7 631 123.4 645.8 144.4C647.2 146.5 649.6 147.6 652.1 147.3C661.7 146.2 671.5 145.6 681.4 145.6C771.7 145.6 851 193 895.8 264.3L1024.1 195.1C954.6 78.3 827.1 0 681.4 0C631.9 0 584.6 9 540.9 25.5C535.8 27.4 534.9 34.2 539.3 37.3C559.4 51.6 578.4 67.6 596.1 85.3Z"/><path fill="#C0262E" d="M368 712C345.6 689.7 325.9 665.3 309 639.1C307.5 636.7 304.6 635.6 301.9 636.2C284.9 639.9 267.3 641.9 249.2 641.9L184.1 641.9L184.1 155.4L247 155.4C382 155.4 493.7 265.9 492.5 401C492.3 422.2 489.3 442.9 484 462.5C483.7 463.8 483.7 465.2 484.1 466.5C505.9 529.7 557.3 579.2 621.7 598.5C624.7 599.4 627.9 598.1 629.5 595.4C662.5 537.3 681.4 470.1 681.4 398.4C681.2 177.9 500.7 0 280.2 0L0 0L0 797.3L282.7 797.3C332.1 797.3 379.5 788.3 423.2 771.8C428.2 769.9 429.1 763.1 424.7 760C404.6 745.7 385.7 729.7 368 712Z"/></svg>`;
const ARROW = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M8.5 3.5 13 8l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.75"/></svg>';

const CSS = `
/* VOICE work: a review cover for one reader, quiet and exact
   IDEA the site's own night ground and header, used as the contents sheet of a build
   PICTURE the three pages as doors in a row, each with its address, its source and its way in
   COLOUR ink #151314 ground, paper #F7F6F3 text, red #F0484F for work under way, warm greys for rules
   TYPE Outfit throughout: 600 for titles, 300 and 400 for text
   LAYOUT laptop: title and doors, then the three pages across; under 900 px the pages stack; phone: one column */
@font-face{font-family:"Outfit";src:url("site/staging-kit/fonts/outfit-latin-wght-normal.woff2") format("woff2");font-weight:100 900;font-display:swap}
:root{color-scheme:dark;--bg:#151314;--ink:#F7F6F3;--muted:#B9B4AE;--dim:#9A948D;--line:#2E2B29;--mid:#4A4541;--idle:#5A5552;--red:#F0484F;--panel:#1B1819}
:root[data-theme=light],:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
html{background:var(--bg)}
body{margin:0;background:var(--bg);color:var(--ink);font:300 16px/1.55 Outfit,system-ui,sans-serif;-webkit-font-smoothing:antialiased;overflow-x:clip}
a{color:inherit}
a:focus-visible{outline:2px solid var(--red);outline-offset:3px;border-radius:4px}
.band{padding-left:max(5vw,16px,env(safe-area-inset-left,0px));padding-right:max(5vw,16px,env(safe-area-inset-right,0px))}
.wrap{max-width:1120px;margin:0 auto}
.top{padding-block:32px 0}
.top .wrap{display:flex;justify-content:space-between;align-items:center;gap:16px}
.mark{display:block;height:32px;width:auto;flex:none}
.priv{margin:0;font-size:14px;color:var(--muted);text-align:right}
.hero{padding-block:clamp(48px,8vw,96px) clamp(40px,5vw,64px)}
h1{margin:0;font-weight:600;font-size:clamp(40px,6vw,64px);line-height:1.05;letter-spacing:-.02em}
.lede{margin:20px 0 0;max-width:34em;font-size:18px;line-height:1.5;color:var(--muted)}
.doors{display:flex;flex-wrap:wrap;gap:12px;margin-top:32px}
.door{display:inline-flex;align-items:center;gap:10px;min-height:52px;padding:0 26px;border:1px solid var(--mid);border-radius:999px;text-decoration:none;font-weight:500;font-size:16px;white-space:nowrap}
.door svg{width:16px;height:16px;flex:none}
.door.go{background:var(--ink);border-color:var(--ink);color:var(--bg)}
.build{margin:20px 0 0;font-size:14px;color:var(--dim)}
.sec{padding-block:0 clamp(56px,7vw,96px)}
h2{margin:0 0 20px;font-weight:600;font-size:28px;line-height:1.15;letter-spacing:-.01em}
.sub{margin:-8px 0 24px;color:var(--muted);max-width:40em}
.tiles{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.tile{display:flex;flex-direction:column;gap:10px;padding:24px 24px 14px;border:1px solid var(--line);border-radius:16px;background:var(--panel)}
.addr{margin:0;font-size:14px;color:var(--dim);font-weight:400}
.tile h3{margin:0;font-weight:600;font-size:26px;line-height:1.15;letter-spacing:-.01em}
.tile h3 a{text-decoration:none}
.tag{display:inline-block;margin-left:10px;padding:2px 10px;border:1px solid var(--mid);border-radius:999px;font-size:13px;font-weight:400;color:var(--muted);vertical-align:4px;letter-spacing:0}
.src{margin:0;flex:1;color:var(--muted);font-size:15px;line-height:1.45}
.ways{display:flex;flex-wrap:wrap;gap:0 24px;margin:4px 0 0}
.ways a{display:inline-flex;align-items:center;gap:8px;min-height:44px;font-weight:400;text-decoration:underline;text-decoration-color:var(--mid);text-underline-offset:5px}
.ways a svg{width:14px;height:14px}
.two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(32px,5vw,72px)}
.list{margin:0;padding:0;list-style:none}
.list li{padding:14px 0;border-top:1px solid var(--line)}
.list li:last-child{border-bottom:1px solid var(--line)}
.tally{display:flex;gap:3px;height:14px;margin:0 0 14px}
.tally i{flex:1;border-radius:3px;background:var(--idle)}
.key{display:flex;flex-wrap:wrap;gap:8px 28px;margin:0 0 28px;padding:0;list-style:none;font-size:14px;color:var(--muted)}
.key li{display:inline-flex;align-items:center;gap:8px;white-space:nowrap}
.key i{width:12px;height:12px;border-radius:3px;background:var(--idle);flex:none}
[data-k=going]{--k:var(--red)}
[data-k=you]{--k:var(--ink)}
[data-k=done]{--k:#7DC59A}
[data-k=todo]{--k:var(--idle)}
.tally i,.key i{background:var(--k)}
.scroll{overflow-x:auto}
table{width:100%;border-collapse:collapse;font-size:15px;line-height:1.45}
th{padding:0 16px 10px 0;border-bottom:1px solid var(--line);text-align:left;font-size:14px;font-weight:400;color:var(--dim)}
td{padding:14px 16px 14px 0;border-bottom:1px solid var(--line);vertical-align:top}
td.n{width:3em;color:var(--dim);font-variant-numeric:tabular-nums}
td.who{width:22%;color:var(--muted)}
td.st{width:24%}
.st span{display:inline-flex;align-items:baseline;gap:9px}
.st span::before{content:"";flex:none;width:9px;height:9px;border-radius:50%;background:var(--k);transform:translateY(-1px)}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
.foot{padding-block:0 56px;color:var(--dim);font-size:14px}
.foot p{margin:0;max-width:46em}
@media(hover:hover){.door:hover{border-color:var(--ink)}.door.go:hover{background:#fff;border-color:#fff}.tile h3 a:hover,.ways a:hover{color:#fff;text-decoration-color:var(--ink)}}
@media(max-width:900px){.tiles{grid-template-columns:minmax(0,1fr)}.src{flex:none}}
@media(max-width:720px){.two{grid-template-columns:minmax(0,1fr)}
thead{display:none}
tr{display:grid;grid-template-columns:2.25em minmax(0,1fr);row-gap:6px;padding:14px 0;border-bottom:1px solid var(--line)}
td{padding:0;border:0}
td.n{grid-row:span 3;width:auto}
td.who,td.st{grid-column:2;width:auto;font-size:14px}}
@media(max-width:480px){.door{flex:1 1 100%;justify-content:center}.priv{font-size:13px}}
`;

export function renderCover({ number, et, pages, notes, standIns, launch, kinds }) {
  const addr = p => '/' + p.out.replace(/^site\//, '').replace(/index\.html$/, '');
  const href = (p, review) => p.out.replace(/index\.html$/, '') + (review ? '?review' : '') + (p.hash || '');
  const tile = p => `<li class="tile">
<p class="addr">${esc(addr(p))}</p>
<h3><a href="${esc(href(p))}">${esc(p.name)}</a>${p.key === 'journey' ? '<span class="tag">Home</span>' : ''}</h3>
<p class="src">${esc(p.label)}</p>
<p class="ways"><a href="${esc(href(p))}">Visitor view${ARROW}</a>${p.drafts ? `<a href="${esc(href(p, true))}">With draft marks${ARROW}</a>` : ''}</p>
</li>`;
  const count = k => launch.filter(it => it.kind === k).length;
  const order = ['done', 'going', 'you', 'todo'];
  const tally = order.flatMap(k => launch.filter(it => it.kind === k)).map(it => `<i data-k="${esc(it.kind)}"></i>`).join('');
  const key = order.map(k => `<li data-k="${k}"><i></i>${esc(kinds[k])}: ${count(k)}</li>`).join('');
  const rows = launch.map((it, i) => `<tr><td class="n">${i + 1}</td><td>${esc(it.text)}</td><td class="who">${esc(it.owner)}</td><td class="st"><span data-k="${esc(it.kind)}">${esc(it.state)}</span></td></tr>`).join('\n');
  const list = xs => `<ul class="list">${xs.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`;
  return `<title>Site Staging</title>
<meta name="claude:viewport-fit-sides" content="cover">
<style>${CSS}</style>
<header class="band top"><div class="wrap">${MARK}<p class="priv">Private preview, for review only</p></div></header>
<main>
<section class="band hero"><div class="wrap">
<h1>Site staging</h1>
<p class="lede">The whole site behind one link, each page as it stands today. The header links and hand-offs between pages work. Nothing here is live.</p>
<div class="doors"><a class="door go" href="site/">Open the site${ARROW}</a><a class="door" href="site/?review">Open with draft marks</a></div>
<p class="build">Build ${esc(number)}, made ${esc(et)} ET</p>
</div></section>
<section class="band sec" aria-labelledby="in"><div class="wrap">
<h2 id="in">Inside this build</h2>
<ul class="tiles">${pages.map(tile).join('\n')}</ul>
</div></section>
<section class="band sec"><div class="wrap two">
<div><h2>Changed since the last build</h2>${list(notes)}</div>
<div><h2>Stand-ins in this build</h2>${list(standIns)}</div>
</div></section>
<section class="band sec" aria-labelledby="launch"><div class="wrap">
<h2 id="launch">Before launch</h2>
<p class="sub">${launch.length} things stand between this preview and danialendrawes.com. Nothing goes live without your go.</p>
<div class="tally" role="img" aria-label="${esc(order.map(k => `${kinds[k]}: ${count(k)}`).join(', '))}">${tally}</div>
<ul class="key">${key}</ul>
<div class="scroll"><table>
<thead><tr><th scope="col"><span class="sr">Number</span></th><th scope="col">What has to be true</th><th scope="col">Who</th><th scope="col">Where it stands</th></tr></thead>
<tbody>
${rows}
</tbody></table></div>
</div></section>
</main>
<footer class="band foot"><div class="wrap"><p>Each new build replaces this one at the same link. The pictures and clips here are preview copies; the live site gets them remade from your originals.</p></div></footer>
`;
}
