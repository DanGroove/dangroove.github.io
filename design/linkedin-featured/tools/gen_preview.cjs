// Writes preview/index.html: the six cards inside LinkedIn's real Featured layout (desktop and phone), mix and match, how each goes live.
const fs = require('fs');
const L = JSON.parse(fs.readFileSync('/home/user/li-thumbs/build/lifted.json', 'utf8'));
const V = process.argv[2] || 'v1';
const mark = L.mark.html.replace('<svg', '<svg class="mark" role="img" aria-label="DG"').replace('aria-hidden="true"', '');

const pairs = [
  { id: 'map', name: 'The map', pick: true,
    why: 'Both cards come straight off the journey map, the first thing people see on the site. Side by side they read as one trail: how you got here, then where the work is.',
    r: { id: 'map-resume', line: 'How I got here.', note: 'The top of the journey map: the trail setting out from Laurier, the first stop, ringed in red.' },
    p: { id: 'map-portfolio', line: 'X marks the work.', note: 'Lennard’s island off the same map, the trail ending at the red X.' } },
  { id: 'dig', name: 'The dig',
    why: 'The case studies page in miniature. The portfolio card is its landing; the résumé card cuts the same ground open, one layer per chapter.',
    r: { id: 'dig-resume', line: 'Dig a little deeper.', note: 'The ground under the X, a stop at each layer and a chest at the bottom.' },
    p: { id: 'dig-portfolio', line: 'You found the X.', note: 'The trench’s own headline over the X, the red star and the row of chests.' } },
  { id: 'credits', name: 'Short credits',
    why: 'The film’s idea as two cards: every role on the project is yours. The loudest of the three, and pure type, so it reads at any size.',
    r: { id: 'credits-resume', line: 'The credits roll', note: 'Mid-roll: every role ends on your name and its red full stop.' },
    p: { id: 'credits-portfolio', line: 'My projects have short credits.', note: 'The film’s opening line, its red underline and sparks.' } },
];
const all = pairs.flatMap(p => [{ ...p.r, kind: 'r', pair: p.name }, { ...p.p, kind: 'p', pair: p.name }]);

const icon = {
  doc: '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M14 2H6a1 1 0 0 0-1 1v18a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V7z" fill="none" stroke="#666" stroke-width="1.6" stroke-linejoin="round"/><path d="M14 2v5h5" fill="none" stroke="#666" stroke-width="1.6" stroke-linejoin="round"/></svg>',
  link: '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" fill="none" stroke="#666" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};
const img = (id, alt) => `<img src="img/${id}.png" srcset="img/${id}.png 1200w, img/${id}@2x.png 2400w" sizes="(max-width: 600px) 100vw, 600px" alt="${alt}" loading="lazy">`;
const desk = (r, p) => `
<div class="li" aria-label="LinkedIn Featured section on a computer">
  <div class="li-head"><span>Featured</span><span class="li-tools" aria-hidden="true">+&nbsp;&nbsp;✎</span></div>
  <div class="li-row">
    <div class="li-card"><div class="li-kind">Media</div><div class="li-img" data-slot="r">${img(r.id, 'Résumé card: ' + r.line)}</div><div class="li-foot"><b>Resume</b></div></div>
    <div class="li-card"><div class="li-kind">Link</div><div class="li-img" data-slot="p">${img(p.id, 'Portfolio card: ' + p.line)}</div><div class="li-foot"><b>Portfolio</b><span>https://danialendrawes.com/</span></div></div>
  </div>
</div>`;
const phone = (r, p) => `
<div class="ph" aria-label="LinkedIn Featured section on a phone">
  <div class="ph-head">Featured</div>
  <div class="ph-row">
    <div class="ph-card"><div class="ph-img" data-slot="r">${img(r.id, '')}<span class="ph-tile">${icon.doc}</span></div><b>Resume</b></div>
    <div class="ph-card"><div class="ph-img" data-slot="p">${img(p.id, '')}<span class="ph-tile">${icon.link}</span></div><b>Portfolio</b></div>
  </div>
</div>`;
const full = (c, label) => `
<figure class="full">
  <div class="frame">${img(c.id, label + ': ' + c.line)}<div class="guides" aria-hidden="true"><i class="cut l"></i><i class="cut r"></i><i class="tile"></i><em class="gl">phone crop</em><em class="gt">icon</em></div></div>
  <figcaption><b>${label}</b> ${c.note} <a href="img/${c.id}@2x.png" target="_blank" rel="noopener">2400 × 1254</a> · <a href="img/${c.id}.png" target="_blank" rel="noopener">1200 × 627</a></figcaption>
</figure>`;

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>LinkedIn Featured thumbnails</title>
<style>
/* VOICE  a designer's review board: three finished pairs, judged where they will live
   IDEA   every card sits in LinkedIn's own Featured layout, cropped the way LinkedIn crops it
   PICTURE the cards themselves, large, inside true-to-size LinkedIn cards on a computer and a phone
   COLOUR ink night ground, paper type, one red; LinkedIn's own light grey and white inside the mocks
   TYPE   Outfit 800 titles, 400 text, 500 small labels; LinkedIn's system font inside the mocks */
@font-face{font-family:Outfit;src:url(fonts/outfit.woff2) format("woff2");font-weight:100 900;font-display:swap}
:root{color-scheme:dark;--ink:#151314;--land:#1F1C1D;--line:#2E2B29;--dim:#9A948D;--note:#C9C4BD;--paper:#F7F6F3;--red:#F0484F}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--ink);color:var(--note);font:17px/1.55 Outfit,"Segoe UI",Arial,sans-serif;overflow-x:clip}
a{color:var(--paper)}
h1,h2,h3{color:var(--paper);font-weight:800;letter-spacing:-.02em;margin:0;text-wrap:balance}
.wrap{max-width:1240px;margin:0 auto;padding:0 max(5vw,16px)}
header{padding:44px 0 8px}
.mark{width:64px;height:auto;display:block}
h1{font-size:clamp(40px,6vw,72px);line-height:.95;margin:28px 0 18px}
h1 i{font-style:normal;color:var(--red)}
.lede{max-width:64ch;font-size:clamp(17px,1.5vw,19px)}
.facts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px 28px;margin:26px 0 0;padding:0;list-style:none}
.facts li{border-top:1px solid var(--line);padding-top:12px;font-size:15.5px}
.facts b{display:block;color:var(--paper);font-weight:600;font-size:17px;margin-bottom:2px}
section.pair{padding:64px 0 8px;border-bottom:1px solid var(--line)}
.ph2{display:flex;align-items:baseline;gap:14px;flex-wrap:wrap}
h2{font-size:clamp(32px,4vw,48px);line-height:1}
.tag{font-size:13px;font-weight:500;letter-spacing:.06em;padding:4px 12px;border-radius:999px;border:1px solid var(--red);color:var(--red)}
.why{max-width:66ch;margin:12px 0 0}
.views{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:28px;margin-top:26px;align-items:start}
.cap{font-size:13px;font-weight:500;color:var(--dim);margin:0 0 8px}
/* LinkedIn, computer: same box as LinkedIn's own CSS (aspect-ratio 1.92/1, object-fit cover, centred) */
.li{background:#fff;border-radius:8px;padding:20px 20px 22px;font-family:-apple-system,system-ui,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;color:#191919}
.li-head{display:flex;justify-content:space-between;font-size:20px;font-weight:600;margin:0 0 14px}
.li-tools{color:#404040;font-weight:400}
.li-row{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.li-card{border:1px solid #DCDAD6;border-radius:8px;overflow:hidden;background:#fff}
.li-kind{font-size:14px;color:#666;padding:10px 14px}
.li-img{aspect-ratio:1.92/1;overflow:hidden;background:#151314}
.li-img img,.ph-img img{width:100%;height:100%;object-fit:cover;object-position:50% 50%;display:block}
.li-foot{background:#F3F2F0;padding:10px 14px 12px;min-height:66px}
.li-foot b{display:block;font-size:16px;font-weight:600}
.li-foot span{display:block;font-size:13.5px;color:#666}
/* LinkedIn, phone: 240 x 160 boxes, cover, centred, white icon tile 37.6 px in the corner (measured on the profile) */
.ph{background:#fff;border-radius:18px;padding:16px 0 18px 16px;width:300px;overflow:hidden;font-family:-apple-system,system-ui,"Segoe UI",Roboto,Arial,sans-serif;color:#191919}
.ph-head{font-size:18px;font-weight:600;margin:0 0 12px}
.ph-row{display:flex;gap:20px;overflow-x:auto;scroll-snap-type:x mandatory;padding-right:16px}
.ph-card{flex:none;width:240px;scroll-snap-align:start}
.ph-img{position:relative;width:240px;height:160px;border:1px solid #DCDAD6;border-radius:8px;overflow:hidden;background:#151314}
.ph-tile{position:absolute;right:0;bottom:0;width:37.6px;height:37.6px;background:#fff;border-radius:0 0 8px 0;display:grid;place-items:center}
.ph-card b{display:block;font-size:14px;font-weight:600;margin-top:6px}
.fulls{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px;margin-top:30px}
.full{margin:0}
.frame{position:relative;aspect-ratio:1200/627;border:1px solid var(--line)}
.frame img{width:100%;height:100%;display:block}
.guides{position:absolute;inset:0;opacity:0;transition:opacity .2s;pointer-events:none}
.show .guides{opacity:1}
.cut{position:absolute;top:0;bottom:0;background:rgba(240,72,79,.16)}
.cut.l{left:0;width:10.833%;border-right:2px dashed var(--red)}
.cut.r{right:0;width:10.833%;border-left:2px dashed var(--red)}
.tile{position:absolute;left:76.917%;top:76.555%;width:12.25%;height:23.445%;background:rgba(247,246,243,.85)}
.guides em{position:absolute;font-style:normal;font-size:12px;font-weight:600;color:var(--paper);background:var(--red);padding:2px 7px;border-radius:999px}
.gl{left:11.5%;top:3%}.gt{left:77.5%;top:69%}
figcaption{font-size:14.5px;margin-top:10px;color:var(--note)}
figcaption b{color:var(--paper);font-weight:600}
figcaption a{color:var(--dim);white-space:nowrap}
.btn{font:500 14px Outfit,sans-serif;color:var(--paper);background:transparent;border:1px solid #4A4541;border-radius:999px;padding:10px 18px;min-height:44px;cursor:pointer;margin-top:18px}
.btn[aria-pressed=true]{border-color:var(--red);color:var(--red)}
.btn:focus-visible,.chip:focus-visible{outline:2px solid var(--red);outline-offset:3px}
#mix{padding:64px 0 8px;border-bottom:1px solid var(--line)}
.pickers{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px 28px;margin:22px 0 0}
.pickers fieldset{border:0;margin:0;padding:0}
.pickers legend{font-size:13px;font-weight:500;color:var(--dim);margin-bottom:8px}
.chips{display:flex;flex-wrap:wrap;gap:8px}
.chip{font:500 15px Outfit,sans-serif;color:var(--note);background:var(--land);border:1px solid var(--line);border-radius:999px;padding:10px 16px;min-height:44px;cursor:pointer}
.chip[aria-pressed=true]{background:var(--paper);color:var(--ink);border-color:var(--paper)}
#how{padding:64px 0 24px}
.how{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:22px 40px;margin-top:22px}
.how h3{font-size:24px;line-height:1.1;margin:0 0 8px}
.how p{margin:0 0 10px;max-width:60ch}
footer{padding:28px 0 64px;font-size:14px;color:var(--dim);max-width:80ch}
@media(max-width:900px){.views{grid-template-columns:minmax(0,1fr)}.facts,.how{grid-template-columns:minmax(0,1fr)}}
@media(max-width:600px){.fulls,.pickers{grid-template-columns:minmax(0,1fr)}.li{padding:14px}.li-row{gap:8px}.li-foot{min-height:58px}.li-foot b{font-size:14px}.li-foot span{font-size:11.5px;overflow-wrap:anywhere}.li-kind{font-size:12px;padding:8px 10px}}
@media(prefers-reduced-motion:reduce){.guides{transition:none}}
</style>
</head>
<body>
<div class="wrap">
<header>
  ${mark}
  <h1>Your Featured cards, <i>in three pairs</i>.</h1>
  <p class="lede">One card for the résumé and one for the portfolio. Each pair borrows a world from the site: the journey map, the dig, or the short credits. Below, every card sits in LinkedIn’s own Featured layout and is cropped exactly the way LinkedIn crops it, on a computer and on a phone.</p>
  <ul class="facts">
    <li><b>On a computer</b>LinkedIn’s picture box is 1.92 wide for every 1 tall and fills from the centre. These cards are 1200 × 627, so they show whole.</li>
    <li><b>On a phone</b>The box is 240 × 160 (3 to 2), so about 130 px comes off each side, and a white icon covers the bottom-right corner.</li>
    <li><b>Nothing important cut</b>The headlines, the red marks and the trail’s stops sit inside the phone crop, clear of that icon. Only map edges and faded credit rows run under it. Tap “Show the phone crop” on any pair to check.</li>
  </ul>
</header>

${pairs.map((p, i) => `
<section class="pair" id="${p.id}">
  <div class="ph2"><h2>${String.fromCharCode(65 + i)}. ${p.name}</h2>${p.pick ? '<span class="tag">My pick</span>' : ''}</div>
  <p class="why">${p.why}</p>
  <div class="views">
    <div><p class="cap">On a computer</p>${desk(p.r, p.p)}</div>
    <div><p class="cap">On a phone (swipe for the second card)</p>${phone(p.r, p.p)}</div>
  </div>
  <div class="fulls">${full(p.r, 'Résumé')}${full(p.p, 'Portfolio')}</div>
  <button class="btn" type="button" aria-pressed="false" data-guides="${p.id}">Show the phone crop</button>
</section>`).join('')}

<section id="mix">
  <h2>Mix and match</h2>
  <p class="why">Any résumé card works with any portfolio card. Pick one of each to see them together.</p>
  <div class="pickers">
    <fieldset><legend>Résumé</legend><div class="chips" data-kind="r">${pairs.map((p, i) => `<button class="chip" type="button" aria-pressed="${i === 0}" data-id="${p.r.id}">${p.name}</button>`).join('')}</div></fieldset>
    <fieldset><legend>Portfolio</legend><div class="chips" data-kind="p">${pairs.map((p, i) => `<button class="chip" type="button" aria-pressed="${i === 0}" data-id="${p.p.id}">${p.name}</button>`).join('')}</div></fieldset>
  </div>
  <div class="views" id="mixviews">
    <div><p class="cap">On a computer</p>${desk(pairs[0].r, pairs[0].p)}</div>
    <div><p class="cap">On a phone</p>${phone(pairs[0].r, pairs[0].p)}</div>
  </div>
</section>

<section id="how">
  <h2>How each one gets onto LinkedIn</h2>
  <div class="how">
    <div><h3>Portfolio: a Link card</h3><p>LinkedIn doesn’t take an upload for a link. It reads the website’s share picture. So the card you pick becomes danialendrawes.com’s share picture, which also shows whenever anyone shares your link anywhere else.</p><p>It goes live with the site. Then you swap the Featured link from dangroove.github.io to danialendrawes.com, and LinkedIn picks the new picture up.</p></div>
    <div><h3>Résumé: a Media card</h3><p>For a PDF, LinkedIn shows page 1. So the card you pick becomes a cover page at the front of the LinkedIn copy of your résumé, and the résumé follows on page 2.</p><p>The one-page PDF you send with applications stays as it is. The cover doesn’t depend on the résumé’s design, so it works with whichever one you pick.</p></div>
  </div>
</section>

<footer>Every picture here was drawn from the site’s own pages: the journey map, the case studies trench and the Four winds compass, rendered fresh, with no saved copies and no labels inside the files. Four winds isn’t in the cards: its roads only work with your real pieces on them. Card titles under each picture are LinkedIn’s, as your profile shows them today.</footer>
</div>
<script>
{
  const pick = { r: '${pairs[0].r.id}', p: '${pairs[0].p.id}' };
  const lines = ${JSON.stringify(Object.fromEntries(all.map(c => [c.id, c.line])))};
  const setImg = (root, slot, id) => root.querySelectorAll('[data-slot="' + slot + '"] img').forEach(im => { im.src = 'img/' + id + '.png'; im.srcset = 'img/' + id + '.png 1200w, img/' + id + '@2x.png 2400w'; if (im.alt) im.alt = (slot === 'r' ? 'Résumé card: ' : 'Portfolio card: ') + lines[id]; });
  document.querySelectorAll('.chips').forEach(group => group.addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return;
    group.querySelectorAll('.chip').forEach(c => c.setAttribute('aria-pressed', String(c === b)));
    pick[group.dataset.kind] = b.dataset.id;
    setImg(document.getElementById('mixviews'), group.dataset.kind, b.dataset.id);
  }));
  document.querySelectorAll('[data-guides]').forEach(b => b.addEventListener('click', () => {
    const on = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', String(on));
    b.textContent = on ? 'Hide the phone crop' : 'Show the phone crop';
    document.getElementById(b.dataset.guides).querySelectorAll('.frame').forEach(f => f.classList.toggle('show', on));
  }));
}
</script>
</body>
</html>`;
fs.writeFileSync('/home/user/li-thumbs/preview/index.html', html);
console.log('preview written', html.length);
