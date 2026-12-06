// The staging cover: an artifact of its own beside the site preview, for review only. It is never part of the site.
// renderCover() returns a page fragment (the viewer wraps it in a document), with every value escaped. Its links into
// the site open the preview in a new tab at a #name its front page knows (front.mjs).
import { pageRoute } from './front.mjs';
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const MARK = `<svg class="mark" viewBox="0 0 1080 797.3" role="img" aria-label="Danial Endrawes"><path fill="#F7F6F3" d="M1078.2 361.1L1068.7 361.1L967.5 361.1L947.1 361.1L931.6 361.1L780.5 361.1L780.5 503.8L911.6 503.8C871.7 591.1 783.6 651.7 681.4 651.7C541.4 651.7 427.6 537.3 428.3 397.3C428.4 375.9 431.2 355 436.3 335.2C436.7 333.8 436.6 332.5 436.2 331.2C418.1 281.3 380.7 240.7 333 218.4C329.7 216.9 325.7 218.3 324.1 221.6C297.6 274.9 282.7 335 282.7 398.6C282.7 618.9 462.7 798.2 683 797.3C902.4 796.4 1080 618.3 1080 398.6C1080 386 1079.4 373.4 1078.2 361.1Z"/><path fill="#F7F6F3" d="M596.1 85.3C614.4 103.7 631 123.4 645.8 144.4C647.2 146.5 649.6 147.6 652.1 147.3C661.7 146.2 671.5 145.6 681.4 145.6C771.7 145.6 851 193 895.8 264.3L1024.1 195.1C954.6 78.3 827.1 0 681.4 0C631.9 0 584.6 9 540.9 25.5C535.8 27.4 534.9 34.2 539.3 37.3C559.4 51.6 578.4 67.6 596.1 85.3Z"/><path fill="#C0262E" d="M368 712C345.6 689.7 325.9 665.3 309 639.1C307.5 636.7 304.6 635.6 301.9 636.2C284.9 639.9 267.3 641.9 249.2 641.9L184.1 641.9L184.1 155.4L247 155.4C382 155.4 493.7 265.9 492.5 401C492.3 422.2 489.3 442.9 484 462.5C483.7 463.8 483.7 465.2 484.1 466.5C505.9 529.7 557.3 579.2 621.7 598.5C624.7 599.4 627.9 598.1 629.5 595.4C662.5 537.3 681.4 470.1 681.4 398.4C681.2 177.9 500.7 0 280.2 0L0 0L0 797.3L282.7 797.3C332.1 797.3 379.5 788.3 423.2 771.8C428.2 769.9 429.1 763.1 424.7 760C404.6 745.7 385.7 729.7 368 712Z"/></svg>`;
const ARROW = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h11M8.5 3.5 13 8l-4.5 4.5" fill="none" stroke="currentColor" stroke-width="1.75"/></svg>';

const CSS = `
/* VOICE work: a review cover for one reader, quiet and exact
   IDEA the site's own night ground and header, used as the contents sheet of a build beside the site preview
   PICTURE the three pages as doors in a row, each with its address, its source and its way in
   COLOUR ink #151314 ground, paper #F7F6F3 text, red #F0484F for work under way, warm greys for rules
   TYPE Outfit throughout: 600 for titles, 300 and 400 for text
   LAYOUT laptop: title and doors, then the three pages across; under 900 px the pages stack; phone: one column */
@font-face{font-family:"Outfit";src:url("fonts/outfit-latin-wght-normal.woff2") format("woff2");font-weight:100 900;font-display:swap}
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
.grp{display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 14px;margin:40px 0 16px;font-weight:600;font-size:20px;line-height:1.2}
.grp:first-of-type{margin-top:8px}
.grp span{font-weight:300;font-size:15px;color:var(--dim)}
.takes{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
.take{display:flex;flex-direction:column;gap:12px;padding:16px 16px 8px;border:1px solid var(--line);border-radius:16px;background:var(--panel)}
.pic{display:flex;justify-content:center;gap:10px;padding:12px;border-radius:12px;background:#0F0E0E;border:1px solid var(--line)}
.shot{display:block;border-radius:6px;overflow:hidden;outline-offset:3px;box-shadow:0 0 0 1px #2E2B29}
.shot img{display:block;width:100%;height:auto}
.pic .d{flex:1.6 1 0}
.pic .p{flex:.462 1 0}
.pic.menu .p{flex:0 1 auto;width:min(42%,190px)}
.pic.none{aspect-ratio:16/7;align-items:center;color:var(--dim);font-size:14px}
.take h4{display:flex;align-items:center;gap:12px;margin:4px 0 0;font-weight:600;font-size:22px;line-height:1.2}
.ltr{display:grid;place-items:center;flex:none;width:34px;height:34px;border:1px solid var(--mid);border-radius:50%;font-size:16px;font-weight:600}
.now{flex:none;padding:3px 10px;border:1px solid var(--red);border-radius:999px;color:var(--red);font-size:13px;font-weight:400;line-height:1.3;letter-spacing:0}
.what{margin:0;color:var(--muted);font-size:15px;line-height:1.5}
.note{margin:-6px 0 0;color:var(--dim);font-size:14px}
.mix{display:flex;flex-wrap:wrap;align-items:center;gap:16px 28px;margin-top:16px;padding:18px 20px;border:1px solid var(--line);border-radius:16px}
.mix-t{margin:0;font-weight:600;font-size:17px}
.mix fieldset{display:flex;align-items:center;gap:8px;margin:0;padding:0;border:0;min-width:0}
.mix legend{float:left;margin-right:6px;padding:0;color:var(--muted);font-size:15px}
.seg{position:relative;display:inline-block}
.seg input{position:absolute;inset:0;opacity:0;margin:0;cursor:pointer}
.seg span{display:grid;place-items:center;min-width:44px;height:44px;padding:0 14px;border:1px solid var(--mid);border-radius:999px;font-weight:500}
.seg input:checked+span{background:var(--ink);border-color:var(--ink);color:var(--bg)}
.seg input:focus-visible+span{outline:2px solid var(--red);outline-offset:3px}
.mix .door{margin-left:auto}
.foot{padding-block:0 56px;color:var(--dim);font-size:14px}
.foot p{margin:0;max-width:46em}
@media(hover:hover){.door:hover{border-color:var(--ink)}.door.go:hover{background:#fff;border-color:#fff}.tile h3 a:hover,.ways a:hover{color:#fff;text-decoration-color:var(--ink)}}
@media(max-width:900px){.tiles{grid-template-columns:minmax(0,1fr)}.src{flex:none}.takes{grid-template-columns:minmax(0,1fr)}}
@media(max-width:720px){.two{grid-template-columns:minmax(0,1fr)}
thead{display:none}
tr{display:grid;grid-template-columns:2.25em minmax(0,1fr);row-gap:6px;padding:14px 0;border-bottom:1px solid var(--line)}
td{padding:0;border:0}
td.n{grid-row:span 3;width:auto}
td.who,td.st{grid-column:2;width:auto;font-size:14px}}
@media(max-width:480px){.door{flex:1 1 100%;justify-content:center}.priv{font-size:13px}.mix .door{margin-left:0}.pic{padding:8px;gap:8px}}
@media(hover:hover){.seg input:not(:checked)+span:hover{border-color:var(--ink)}.shot:hover{box-shadow:0 0 0 1px var(--muted)}}
.ctl-row{margin:0 0 28px}
.ctl-row h3{margin:0 0 12px;font-weight:600;font-size:17px;line-height:1.3}
.ctl-pics{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.ctl-pics li{display:flex;flex-direction:column;justify-content:space-between;gap:10px;padding:12px;border:1px solid var(--line);border-radius:12px;background:#0F0E0E}
.ctl-pics .shot{align-self:center;max-width:100%}
.ctl-pics p{margin:0;font-size:14px;color:var(--muted)}
.ctl-t{margin-top:8px}
.ctl-t th[scope=row]{padding:14px 16px 14px 0;border-bottom:1px solid var(--line);font-size:15px;font-weight:500;color:var(--ink);vertical-align:top;width:19%}
.ctl-t td{width:19%}
.ctl-t td.one{width:24%;color:var(--muted)}
.ctl-t .off{display:inline-flex;align-items:baseline;gap:9px}
.ctl-t .off::before{content:"";flex:none;width:9px;height:9px;border-radius:50%;background:var(--red);transform:translateY(-1px)}
.ctl-next{margin:24px 0 0;color:var(--muted);max-width:46em}
.ctl-next+.ctl-next{margin-top:8px;color:var(--dim);font-size:14px}
@media(max-width:720px){.ctl-pics{grid-template-columns:minmax(0,1fr)}
.ctl-t tr{grid-template-columns:minmax(0,1fr)}
.ctl-t th[scope=row]{width:auto;padding:0;border:0;font-weight:600}
.ctl-t td,.ctl-t td.one{width:auto;font-size:14px}
.ctl-t td::before{content:attr(data-l) ": ";color:var(--dim)}
.ctl-t .off{display:inline}.ctl-t .off::before{display:inline-block;margin-right:8px}}
`;

const TAKES = {
  talk: [
    ['a', 'Your card', 'Contact hands over your card, with your email, a Copy button, LinkedIn and your resume. It drops from the link and the page stays in view behind it. On a phone it rises from the bottom.'],
    ['b', 'Full screen', 'Contact fills the screen with your address, set big across two lines. One press copies it. LinkedIn and your resume sit underneath, and Close takes the place of the word that opened it.'],
  ],
  menu: [
    ['a', 'Drop-down', 'The menu drops as a sheet under the header: the three pages, the one you’re on in red, and a Let’s talk button. The page stays dimmed below it.'],
    ['b', 'Full-screen index', 'The menu fills the screen with the three pages set big and numbered, and your email, LinkedIn and resume at the bottom, so contact is one press away.'],
  ],
};
const ALT = {
  'talk-a-desk': 'Your card open under Contact on the journey page, on a laptop',
  'talk-a-phone': 'Your card risen from the bottom of a phone',
  'talk-b-desk': 'The full-screen panel with the address set big, on a laptop',
  'talk-b-phone': 'The full-screen panel on a phone',
  'menu-closed-phone': 'Case studies on a phone, before the menu opens',
  'menu-a-phone': 'The drop-down menu open on a phone',
  'menu-b-phone': 'The full-screen index open on a phone',
};

function pickSection(shots, pick = { talk: 's', menu: 's', state: 'stand-in' }, go) {
  const img = (name, cls, w, h) => shots.includes(name)
    ? `<a class="shot ${cls}" href="cover/${name}.webp"><img src="cover/${name}.webp" width="${w}" height="${h}" alt="${esc(ALT[name])}" loading="lazy"></a>` : '';
  const pic = (names, cls) => {
    const html = names.map(([n, c, w, h]) => img(n, c, w, h)).join('');
    return html ? `<div class="pic${cls ? ' ' + cls : ''}">${html}</div>` : '<div class="pic none">Pictures to come</div>';
  };
  const now = (view, k) => pick[view] === k ? `<span class="now">${pick.state === 'picked' ? 'Your pick' : 'In use now'}</span>` : '';
  const talk = ([k, name, what]) => `<li class="take">
${pic([[`talk-${k}-desk`, 'd', 1440, 900], [`talk-${k}-phone`, 'p', 540, 1169]])}
<h4><span class="ltr">${k.toUpperCase()}</span>${esc(name)}${now('talk', k)}</h4>
<p class="what">${esc(what)}</p>
<p class="ways"><a href="${go(`talk-${k}`)}" target="_blank" rel="noopener">Try it on the journey: press Contact${ARROW}</a></p>
<p class="note">On a phone, open the menu, then press Let’s talk.</p>
</li>`;
  const menu = ([k, name, what]) => `<li class="take">
${pic([['menu-closed-phone', 'p', 540, 1169], [`menu-${k}-phone`, 'p', 540, 1169]], 'menu')}
<h4><span class="ltr">${k.toUpperCase()}</span>${esc(name)}${now('menu', k)}</h4>
<p class="what">${esc(what)}</p>
<p class="ways"><a href="${go(`menu-${k}`)}" target="_blank" rel="noopener">Try it on Case studies: open the menu${ARROW}</a></p>
<p class="note">The menu button (three lines) shows on a phone, or in a window under 720 px wide.</p>
</li>`;
  const seg = (name, k, on) => `<label class="seg"><input type="radio" name="${name}" value="${k}"${on ? ' checked' : ''}><span>${k.toUpperCase()}</span></label>`;
  // The pair picker starts on the pair in use.
  const on = { talk: pick.talk === 'b' ? 'b' : 'a', menu: pick.menu === 'b' ? 'b' : 'a' };
  return `<section class="band sec" aria-labelledby="pick"><div class="wrap">
<h2 id="pick">Pick the Let’s talk panel and the phone menu</h2>
<p class="sub">${pick.state === 'picked'
    ? `You picked ${pick.talk.toUpperCase()} and ${pick.menu.toUpperCase()}, and the site uses them on every page. The other takes stay here to try.`
    : pick.state === 'recommended'
      ? `Two takes of each, working on the real pages. Until you pick, the site uses ${pick.talk.toUpperCase()} and ${pick.menu.toUpperCase()}, my recommendation. Try them all, then tell me a letter for each, like “A and B”.`
      : 'Two takes of each, working on the real pages. Try them, then send me a letter for each, like “A and B”. The pair you pick replaces the stand-ins on every page.'}</p>
<h3 class="grp">Let’s talk<span>Opens from Contact on every page, and from the menu on a phone</span></h3>
<ul class="takes">${TAKES.talk.map(talk).join('\n')}</ul>
<h3 class="grp">Phone menu<span>Opens from the menu button on a phone</span></h3>
<ul class="takes">${TAKES.menu.map(menu).join('\n')}</ul>
<div class="mix" id="mix">
<p class="mix-t">Try a pair</p>
<fieldset><legend>Let’s talk</legend>${seg('talk', 'a', on.talk === 'a')}${seg('talk', 'b', on.talk === 'b')}</fieldset>
<fieldset><legend>Menu</legend>${seg('menu', 'a', on.menu === 'a')}${seg('menu', 'b', on.menu === 'b')}</fieldset>
<a class="door" id="pair" href="${go(`pair-${on.talk}-${on.menu}`)}" target="_blank" rel="noopener" data-to="${go('pair-')}">Open Case studies with both${ARROW}</a>
</div>
<script>(() => { const f = document.getElementById('mix'), a = document.getElementById('pair'); if (!f || !a) return;
const v = n => (f.querySelector('input[name=' + n + ']:checked') || { value: 'a' }).value;
const set = () => { a.href = a.dataset.to + v('talk') + '-' + v('menu'); };
f.addEventListener('change', set); set(); })();</script>
</div></section>`;
}

// The step control of the three pages side by side, from what tools/controls.cjs measured and pictured. A red dot
// marks a page that differs from the one control the site should share; the measures come from the file, the
// one control is this review's recommendation.
const PAPER = 'rgb(247, 246, 243)';
const CTL_ROWS = [
  ['Pill, on a laptop', e => `${Math.round(e.desk.next.w)} × ${Math.round(e.desk.next.h)}`,
    e => Math.round(e.desk.next.w) === 328 && Math.round(e.desk.next.h) === 46, '328 × 46, whatever its words', 'a 328 × 46 pill'],
  ['Words', e => `${parseFloat(e.desk.nextCss.size)} px ${+e.desk.nextCss.weight >= 700 ? 'bold' : e.desk.nextCss.weight}`,
    e => e.desk.nextCss.size === '14px' && +e.desk.nextCss.weight >= 700, '14 px bold', '14 px words'],
  ['Ring around the pill at rest', e => e.desk.nextCss.shadow === 'none' ? 'None' : 'An Ink and Paper ring',
    e => e.desk.nextCss.shadow === 'none', 'None, so a ring always means keyboard focus', 'no ring at rest'],
  ['Round button', e => e.desk.back ? `${Math.round(e.desk.back.w)} across` : 'None',
    e => e.desk.back && Math.round(e.desk.back.w) === 46, 'As tall as the pill: 46', 'a 46 round button'],
  ['Gap between them', e => e.desk.back ? `${Math.round(e.desk.next.x - e.desk.back.x - e.desk.back.w)} px` : '',
    e => e.desk.back && Math.round(e.desk.next.x - e.desk.back.x - e.desk.back.w) === 12, '12 px', 'a 12 px gap'],
  ['Under the pointer', e => {
    if (!e.desk.diff.hover || !e.desk.diff.hover.px) return 'Nothing changes';
    const m = /matrix\(([^)]+)\)/.exec((e.hover && e.hover.arrow) || '');
    const v = m ? m[1].split(',').map(Number) : null;
    return v ? `The arrow moves ${Math.round(Math.hypot(v[4], v[5]))} px` : 'Changes';
  }, e => e.desk.diff.hover && e.desk.diff.hover.px > 0, 'The arrow moves 2 px', 'the arrow’s 2 px nudge under the pointer'],
  ['Pressed', e => {
    const m = /matrix\(([^,]+),/.exec((e.press && e.press.transform) || '');
    return m && +m[1] !== 1 ? `Shrinks to ${Math.round(+m[1] * 100)}%` : 'Nothing changes';
  }, e => /matrix\(0\.97,/.test((e.press && e.press.transform) || ''), 'Shrinks to 97%', 'the press to 97%'],
  ['Keyboard focus', e => {
    if (!e.focus || !e.focus.visible || /none/.test(e.focus.outline)) return 'No ring';
    if (e.desk.nextCss.shadow !== 'none') return 'Hard to see: the ring it wears at rest grows by 1 px';
    const w = /(\d+(?:\.\d+)?)px\s*$/.exec(e.focus.outline);
    return `A ${w ? w[1] : ''} px ${e.focus.outline.startsWith(PAPER) ? 'Paper ' : ''}ring, ${parseFloat(e.focus.offset)} px out`;
  }, e => e.focus && e.focus.visible && e.desk.nextCss.shadow === 'none', 'A 2 px Paper ring, 2 px out', 'so its focus ring shows'],
  ['From the bottom, on a laptop', e => `${Math.round(e.desk.vh - e.desk.next.y - e.desk.next.h)} px`, null, 'Each page’s own layout'],
  ['On a phone', e => {
    const p = e.phone, g = p.group, gap = Math.round(p.vh - g.y - g.h);
    return Math.round(g.w) >= p.vw - 1 && gap <= 0 ? 'A bar along the bottom edge, square corners' : `A pill ${Math.round(p.next.w)} × ${Math.round(p.next.h)}, ${gap} px up`;
  }, null, 'Yours to call: I would float it like the other two'],
  ['With reduced motion', e => !e.reduced ? '' : !e.reduced.control ? 'No control: the map scrolls instead' : e.reduced.anims.length ? 'Still moves' : 'Stays, and nothing moves',
    null, 'As each page has it'],
];

function controlsSection(ctl, shots) {
  const pages = ((ctl && ctl.pages) || []).filter(e => e.desk && !e.desk.error && e.phone && !e.phone.error);
  if (pages.length < 2) return '';
  const val = (f, e) => { try { return f(e); } catch (_) { return ''; } };
  // Each row of pictures at one scale, so a bigger control looks bigger.
  const row = (title, view, state, what) => {
    const max = Math.max(...pages.map(e => e[view].clip.width));
    const items = pages.map(e => {
      const n = `ctl-${e.key}-${view}-${state}`, c = e[view].clip;
      if (!shots.includes(n)) return `<li><p>${esc(e.name)}: no picture</p></li>`;
      const alt = `${e.name}: the step control ${what}, reading “${e.desk.text}”`;
      return `<li><a class="shot" style="width:${(c.width / max * 100).toFixed(2)}%" href="cover/${n}.webp"><img src="cover/${n}.webp" width="${Math.round(c.width)}" height="${Math.round(c.height)}" alt="${esc(alt)}" loading="lazy"></a><p>${esc(e.name)}</p></li>`;
    }).join('\n');
    return `<div class="ctl-row"><h3>${esc(title)}</h3><ul class="ctl-pics">${items}</ul></div>`;
  };
  const rows = CTL_ROWS.map(([label, show, ok, one]) => `<tr><th scope="row">${esc(label)}</th>${pages.map(e => {
    const v = val(show, e), off = ok && !val(ok, e);
    return `<td data-l="${esc(e.name)}">${off ? `<span class="off">${esc(v)}<span class="sr"> (differs)</span></span>` : esc(v)}</td>`;
  }).join('')}<td class="one" data-l="One control">${esc(one)}</td></tr>`).join('\n');
  // What each page would change to match, in the words of the last column.
  const and = xs => xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`;
  const differs = pages.map(e => [e, CTL_ROWS.filter(([, , ok]) => ok && !val(ok, e)).map(r => r[4])]).filter(([, d]) => d.length);
  return `<section class="band sec" aria-labelledby="ctl"><div class="wrap">
<h2 id="ctl">The step control, side by side</h2>
<p class="sub">Each page carries its own copy of the pill that moves a visitor on. Here they are as staging shows them, on a laptop 1440 wide and a phone 390 wide. A red dot marks where a page differs from the one control I would have them share.</p>
${row('At rest, on a laptop', 'desk', 'rest', 'at rest on a laptop')}
${row('With keyboard focus', 'desk', 'focus', 'with keyboard focus on a laptop')}
${row('On a phone', 'phone', 'rest', 'on a phone')}
<div class="scroll"><table class="ctl-t">
<thead><tr><th scope="col"><span class="sr">What</span></th>${pages.map(e => `<th scope="col">${esc(e.name)}</th>`).join('')}<th scope="col">One control</th></tr></thead>
<tbody>
${rows}
</tbody></table></div>
${differs.length ? `<h3 class="grp">Going to the page threads<span>For each page’s next build</span></h3>
<ul class="list">${differs.map(([e, d]) => `<li>${esc(e.name)}: ${esc(and(d).replace(/, so its focus ring shows$/, ', so its focus ring shows').replace(/ and so its focus ring shows$/, ', so its focus ring shows'))}</li>`).join('')}</ul>` : ''}
<p class="ctl-next">Measured in Chrome${ctl.build ? ` on build ${esc(ctl.build)}` : ''}. Work’s dotted underline marks draft words in its preview; it is not part of the control.</p>
</div></section>`;
}

export function renderCover({ number, et, pages, notes, standIns, launch, kinds, shots = [], pick, controls, preview }) {
  if (!/^https:\/\/claude\.ai\/artifact\/[A-Za-z0-9]+$/.test(preview || '')) throw new Error(`cover: the site preview's address is "${preview}"`);
  // A link into the site preview: its front page opens the site address the #name stands for, in a new tab.
  const go = route => esc(preview + (route ? '#' + route : ''));
  const out = 'target="_blank" rel="noopener"';
  const addr = p => '/' + p.out.replace(/^site\//, '').replace(/index\.html$/, '');
  const tile = p => `<li class="tile">
<p class="addr">${esc(addr(p))}</p>
<h3><a href="${go(pageRoute(p))}" ${out}>${esc(p.name)}</a>${p.key === 'journey' ? '<span class="tag">Home</span>' : ''}</h3>
<p class="src">${esc(p.label)}</p>
<p class="ways"><a href="${go(pageRoute(p))}" ${out}>Visitor view${ARROW}</a>${p.drafts ? `<a href="${go(pageRoute(p, true))}" ${out}>With draft marks${ARROW}</a>` : ''}</p>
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
<p class="lede">The site preview has a link of its own and opens straight on the journey, as your domain will. This page keeps what sits around it: what each build changed, its stand-ins, the sketches and what stands between it and danialendrawes.com. Nothing here is live.</p>
<div class="doors"><a class="door go" href="${go('')}" ${out}>Open the site preview${ARROW}</a><a class="door" href="${go('review')}" ${out}>Open with draft marks</a></div>
<p class="build">Build ${esc(number)}, made ${esc(et)} ET</p>
</div></section>
${pickSection(shots, pick, go)}
<section class="band sec" aria-labelledby="in"><div class="wrap">
<h2 id="in">Inside this build</h2>
<ul class="tiles">${pages.map(tile).join('\n')}</ul>
</div></section>
<section class="band sec"><div class="wrap two">
<div><h2>Changed since the last build</h2>${list(notes)}</div>
<div><h2>Stand-ins in this build</h2>${list(standIns)}</div>
</div></section>
${controlsSection(controls, shots)}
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
<footer class="band foot"><div class="wrap"><p>Each new build updates this page and the site preview, each at its own link. Links to the site open the preview in a new tab. The pictures and clips there are preview copies; the live site gets them remade from your originals.</p></div></footer>
`;
}
