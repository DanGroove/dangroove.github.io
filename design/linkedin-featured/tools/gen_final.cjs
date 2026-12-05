// Writes preview/index.html for the finished pair: credits roll (résumé) + the whole island (portfolio),
// in LinkedIn's real Featured layout (desktop and phone), full size with the phone crop, downloads, how each goes live.
const fs = require('fs');
const L = JSON.parse(fs.readFileSync('/home/user/li-thumbs/build/lifted.json', 'utf8'));
const src = fs.readFileSync('/home/user/li-thumbs/tools/gen_preview.cjs', 'utf8');
const css = src.slice(src.indexOf('<style>') + 7, src.indexOf('</style>'));
const mark = L.mark.html.replace('<svg', '<svg class="mark" role="img" aria-label="DG"').replace('aria-hidden="true"', '');

const r = { id: 'credits-resume', line: 'The credits roll', note: 'The four bright rows are your crafts across print, video, motion and screen. Every role ends on your name and its red full stop.' };
const p = { id: 'map-portfolio', line: 'X marks the work.', note: 'The whole island off the journey map, alone on ink: the trail comes ashore, passes the stop and ends at the red X.' };

const icon = {
  doc: '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M14 2H6a1 1 0 0 0-1 1v18a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V7z" fill="none" stroke="#666" stroke-width="1.6" stroke-linejoin="round"/><path d="M14 2v5h5" fill="none" stroke="#666" stroke-width="1.6" stroke-linejoin="round"/></svg>',
  link: '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" fill="none" stroke="#666" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};
const img = (id, alt) => `<img src="img/${id}.png" srcset="img/${id}.png 1200w, img/${id}@2x.png 2400w" sizes="(max-width: 600px) 100vw, 600px" alt="${alt}">`;
const desk = `
<div class="li" aria-label="LinkedIn Featured section on a computer">
  <div class="li-head"><span>Featured</span><span class="li-tools" aria-hidden="true">+&nbsp;&nbsp;✎</span></div>
  <div class="li-row">
    <div class="li-card"><div class="li-kind">Media</div><div class="li-img">${img(r.id, 'Résumé card: the credits roll')}</div><div class="li-foot"><b>Resume</b></div></div>
    <div class="li-card"><div class="li-kind">Link</div><div class="li-img">${img(p.id, 'Portfolio card: X marks the work.')}</div><div class="li-foot"><b>Portfolio</b><span>https://danialendrawes.com/</span></div></div>
  </div>
</div>`;
const phone = `
<div class="ph" aria-label="LinkedIn Featured section on a phone">
  <div class="ph-head">Featured</div>
  <div class="ph-row">
    <div class="ph-card"><div class="ph-img">${img(r.id, '')}<span class="ph-tile">${icon.doc}</span></div><b>Resume</b></div>
    <div class="ph-card"><div class="ph-img">${img(p.id, '')}<span class="ph-tile">${icon.link}</span></div><b>Portfolio</b></div>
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
<style>${css}
.gt{left:78.4%;top:84%}  /* keep the icon pill inside the tile, off the art */
.gl{top:auto;bottom:3%}  /* phone-crop pill low, off the headline */
.how p,footer{text-wrap:pretty}  /* no one-word last lines */
.changes{margin:18px 0 0;padding:0;list-style:none;display:grid;gap:10px;max-width:72ch}
.changes li{border-left:2px solid var(--red);padding:2px 0 2px 14px}
.changes b{color:var(--paper);font-weight:600}
</style>
</head>
<body>
<div class="wrap">
<header>
  ${mark}
  <h1>Your Featured cards, <i>finished</i>.</h1>
  <p class="lede">The credits roll for your résumé and the whole island for your portfolio. Both sit in LinkedIn’s own Featured layout below, cropped exactly the way LinkedIn crops them on a computer and on a phone.</p>
  <ul class="facts">
    <li><b>On a computer</b>LinkedIn’s picture box is 1.92 wide for every 1 tall and fills from the centre. Both cards are 1200 × 627, so they show whole.</li>
    <li><b>On a phone</b>The box is 240 × 160 (3 to 2), so about 130 px comes off each side, and a white icon covers the bottom-right corner.</li>
    <li><b>Nothing important cut</b>The whole island, the red X and the four bright credit rows sit inside the phone crop and clear of that icon. Only the faded credit rows run under it.</li>
  </ul>
</header>

<section class="pair" id="pair">
  <div class="ph2"><h2>The pair</h2></div>
  <ul class="changes">
    <li><b>The island, whole.</b> Zoomed out so the full island and its shore are in view, centred to the pixel under the headline. The rest of the map fades to ink, so nothing gets cut at the edges.</li>
    <li><b>The credits, sharpened.</b> The bright rows now name your four crafts: Prepped for print, Edited, Animated and Prototyped. Storyboarded, Branded, Retouched and Sound mixed fade in and out around them, and the stars stay off the words.</li>
  </ul>
  <div class="views">
    <div><p class="cap">On a computer</p>${desk}</div>
    <div><p class="cap">On a phone (swipe for the second card)</p>${phone}</div>
  </div>
  <div class="fulls">${full(r, 'Résumé')}${full(p, 'Portfolio')}</div>
  <button class="btn" type="button" aria-pressed="false" data-guides="pair">Show the phone crop</button>
</section>

<section id="how">
  <h2>How each one gets onto LinkedIn</h2>
  <div class="how">
    <div><h3>Résumé: your PDF with this card on it</h3><p>Add the one-page résumé PDF to Featured as media and save it. Then press Edit on it: under Thumbnail there’s a pencil that takes a JPG, PNG or GIF. Pick the 2400 × 1254 card above and save, then delete the 2023 Resume.</p><p>The PDF stays one page, the same file you send with applications. If LinkedIn shows a crop box, keep the whole card inside it.</p></div>
    <div><h3>Portfolio: the same pencil on the link</h3><p>Press Edit on the Portfolio link, use the pencil under Thumbnail, pick the 2400 × 1254 card and save. That works today, before the new site goes live.</p><p>At launch the card also becomes danialendrawes.com’s share picture, so the link shows the same picture wherever it’s shared.</p></div>
  </div>
</section>

<footer>Both pictures were drawn from the site’s own pages, the journey map and the hype video’s credits, rendered fresh, with no labels inside the files. The titles under each picture are LinkedIn’s, as your profile shows them today; you can rename “Resume” to “Résumé” when you add the new PDF.</footer>
</div>
<script>
document.querySelectorAll('[data-guides]').forEach(b => b.addEventListener('click', () => {
  const on = b.getAttribute('aria-pressed') !== 'true';
  b.setAttribute('aria-pressed', String(on));
  b.textContent = on ? 'Hide the phone crop' : 'Show the phone crop';
  document.getElementById(b.dataset.guides).querySelectorAll('.frame').forEach(f => f.classList.toggle('show', on));
}));
</script>
</body>
</html>`;
fs.writeFileSync('/home/user/li-thumbs/preview/index.html', html);
console.log('final preview written', html.length);
