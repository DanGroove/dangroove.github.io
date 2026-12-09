// Writes the joined page twice: joined.html (for development, served from the repository root) and
// dist/journey-joined.html (one offline file). The hero's markup comes from the copy's own pageMarkup('play').
// Run: node tools/pack-joined.mjs
import { readFileSync, writeFileSync, mkdirSync, cpSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import { pageMarkup, TAKE, ROOT as HERO_ROOT, LOADER_CSS, LOADER_SKIP, LOADER_SCRIPT } from '../hero-copy/design/journey-hero/take-2/tools/page.mjs';
import { pack } from '../hero-copy/design/journey-hero/take-2/tools/preview.mjs';

import { WATER } from '../trip.mjs';
import * as DATA from '../data.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = p => readFileSync(join(ROOT, p), 'utf8');
const dataUri = (abs, mime) => `data:${mime};base64,` + readFileSync(abs).toString('base64');
const MIME = { png: 'image/png', jpg: 'image/jpeg' };

// Part 17s-c, 2026-12-01: refuse data that JSON would silently change or discard.
const liveData = { ...DATA }, dataObjects = new WeakSet();
const checkData = (value, path) => {
  const fail = reason => { throw new Error('data.mjs: ' + path + ': ' + reason); };
  const type = typeof value;
  if (['function', 'undefined', 'symbol', 'bigint'].includes(type)) fail('unsupported ' + type);
  if (type === 'number' && (!Number.isFinite(value) || Object.is(value, -0))) fail('non-finite number or negative zero');
  if (value === null || type !== 'object') return;
  const proto = Object.getPrototypeOf(value);
  if (Array.isArray(value) ? proto !== Array.prototype : proto !== Object.prototype && proto !== null) fail('non-plain object');
  if (dataObjects.has(value)) fail('object reached twice');
  dataObjects.add(value);
  for (const key of Reflect.ownKeys(value)) {
    if (typeof key === 'symbol') fail('symbol key');
    checkData(value[key], path + '[' + JSON.stringify(key) + ']');
  }
};
checkData(liveData, 'exports');
if (!isDeepStrictEqual(JSON.parse(JSON.stringify(liveData)), liveData)) throw new Error('data.mjs: JSON round trip differs from live exports');
const ashSource = read('data.mjs'), ashMarkers = ['  drawing: (() => {', '// lift: how far'];
for (const marker of ashMarkers) {
  const count = ashSource.split(marker).length - 1;
  if (count !== 1) throw new Error('data.mjs: ash marker ' + JSON.stringify(marker) + ' must appear exactly once (found ' + count + ')');
}
if (ashSource.indexOf(ashMarkers[0]) >= ashSource.indexOf(ashMarkers[1])) throw new Error('data.mjs: ash markers are out of order');

const OUTFIT = join(HERO_ROOT, 'public/holding/fonts/outfit-latin-wght-normal.woff2');

// the hero section, exactly as the copy's page has it (with its loader inside it); the loader's style, skip switch and script
// go where the copy's page puts them: the first two in the head, the script right before the hero's own.
const heroPage = pageMarkup('play');
// 2026-12-08, the build 50 jury's first screen (Dan: "ok approved", 23:41Z): Start the journey is the map's own cream pill under
// the intro, and the map's trail with its red X runs along the hero's lower edge (join.css, join.mjs draws the trail). Both are
// in the markup from the first byte, so the words are laid out where they end up before any script runs; the hero's entrance
// raises the pill and wipes the trail in (entrance.mjs, JURY). The corner cue stays for reduced motion, which has neither.
const START_ROW = `<div class="jm-start-row" data-start><button type="button" class="jm-start">${DATA.COPY.steps.start}<svg class="arr" viewBox="0 0 14 10" aria-hidden="true"><path d="M1 5h11M8 1l4 4l-4 4"/></svg></button></div>`;
const TRAIL = '<svg class="jm-trail" data-trail aria-hidden="true" focusable="false"></svg>';
const firstScreen = section => {
  const lede = section.match(/<p class="hero-lede" data-lede>[\s\S]*?<\/p>/), foot = section.match(/<footer class="hero-foot[^>]*>[\s\S]*?<\/footer>/);
  if (!lede || !foot) throw new Error('first screen: the hero\'s intro or foot was not found');
  return section.replace(lede[0], lede[0] + '\n        ' + START_ROW).replace(foot[0], foot[0] + '\n      ' + TRAIL);
};
const heroSection = firstScreen(heroPage.match(/<section class="hero[\s\S]*?<\/section>/)[0]);
// 2026-12-08, the build 50 jury's item 2 (Dan: "ok lets fix"; agreed with staging 22:54Z): back on the journey from another page,
// the hero's words paint where they end up from the first frame, and only the picture waits for the hero to be ready. The staging
// kit marks a return with skip-loader before the first paint. BACK_HEAD (in the head, after the loader's own switch) marks the
// return that opens at the map's top (no ?t, no ?beat, no kept stop in keep.mjs's storage) jm-back-top, with jm-joined, so the
// hero has its joined place before join.mjs moves it into the stage (join.css). BACK_WORDS (right after the hero) measures the
// words' place as the hero's own layout does (page-layout.mjs: the name's ink edge on the intro's, the crafts' numbers, the say
// block's rise) and adds name-first, at once when Outfit is ready (the head starts it decoding), else when it has. Reduced motion
// keeps the hero's own path (name-first once the page has its scroll bar, play.mjs), so the words never shift when one appears.
const BACK_HEAD = `(function () {
  var root = document.documentElement, q = new URLSearchParams(location.search), beat = null;
  if (!root.classList.contains('skip-loader') || q.has('t') || q.has('beat')) return;
  try { var d = JSON.parse(localStorage.getItem('jm-progress') || 'null'); if (d && typeof d === 'object' && !Array.isArray(d) && d.v === 1) beat = d.beat; } catch (e) {}
  if (typeof beat === 'string' && beat && beat !== 'top') return;
  root.classList.add('jm-joined', 'jm-back-top');
  try { document.fonts.load('800 64px Outfit'); } catch (e) {} // Outfit (one inline file) starts decoding while the page parses
})();`;
const BACK_WORDS = `(function () {
  var hero = document.querySelector('[data-hero]'), name = hero && hero.querySelector('[data-name]');
  if (!name || !document.fonts || !document.documentElement.classList.contains('jm-back-top') || !matchMedia('(prefers-reduced-motion: no-preference)').matches) return;
  var context = document.createElement('canvas').getContext('2d'), range = document.createRange();
  function ink(node, weight) {
    var walker = document.createTreeWalker(node, 4), rects = [];
    while (walker.nextNode()) {
      var text = walker.currentNode, style = getComputedStyle(text.parentElement);
      context.font = (weight || style.fontWeight) + ' ' + style.fontSize + ' ' + style.fontFamily;
      for (var i = 0; i < text.length; i++) {
        if (!text.data[i].trim()) continue;
        range.setStart(text, i); range.setEnd(text, i + 1);
        var r = range.getBoundingClientRect(), m = context.measureText(text.data[i]);
        var baseline = r.top + (r.height - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent;
        rects.push({ left: r.left - m.actualBoundingBoxLeft, right: r.left + m.actualBoundingBoxRight, top: baseline - m.actualBoundingBoxAscent, bottom: baseline + m.actualBoundingBoxDescent });
      }
    }
    var at = function (k, f) { return Math[f].apply(Math, rects.map(function (r) { return r[k]; })); };
    return { left: at('left', 'min'), right: at('right', 'max'), top: at('top', 'min'), bottom: at('bottom', 'max') };
  }
  function show() {
    if (hero.classList.contains('name-first')) return;
    var lines = [].slice.call(name.querySelectorAll(':scope > .name-line'));
    if (!lines.length) {
      lines = name.innerHTML.split(/<br\\s*\\/?\\s*>/i).map(function (t) { var s = document.createElement('span'); s.className = 'name-line'; s.textContent = t.trim(); return s; });
      name.replaceChildren.apply(name, lines);
    }
    var numbers = [].slice.call(hero.querySelectorAll('.hero-crafts .n'));
    hero.style.setProperty('--say-rise', '0px');
    lines.concat(numbers).forEach(function (l) { l.style.setProperty('--name-ink-shift', '0px'); });
    var h = hero.getBoundingClientRect(), lede = ink(hero.querySelector('[data-lede]')), craftLeft = hero.querySelector('[data-crafts]').getBoundingClientRect().left;
    lines.forEach(function (l) { l.style.setProperty('--name-ink-shift', (lede.left - ink(l, '800').left) + 'px'); });
    numbers.forEach(function (n) { var column = n.getBoundingClientRect().left, left = Math.abs(column - craftLeft) <= 1 ? lede.left : column; n.style.setProperty('--name-ink-shift', (left - ink(n).left) + 'px'); });
    var nameInk = ink(name), gap = lede.top - nameInk.bottom, logo = hero.querySelector('[data-mark]').getBoundingClientRect();
    hero.style.setProperty('--say-rise', (h.width < 720 ? 0 : Math.min(Math.max(0, gap), Math.max(0, nameInk.top - logo.bottom - 48))) + 'px');
    hero.classList.add('name-first');
  }
  var faces = ['800 64px Outfit', '400 16px Outfit'], loads = faces.map(function (f) { return document.fonts.load(f); });
  if (faces.every(function (f) { return document.fonts.check(f); })) show();
  else Promise.all(loads).then(show, function () {});
})();`;

if (!/data-hero/.test(heroSection)) throw new Error('hero section not found in pageMarkup');
const HERO_CSS = 'hero-copy/public/journey/journey.css', TAKE_CSS = 'hero-copy/design/journey-hero/take-2/take-2.css';
const HERO_JS = 'hero-copy/design/journey-hero/take-2/play.mjs';

// 2026-12-08 (staging, for launch): the journey is the site's first page, so it is findable (no noindex) and its tab says
// Dan's name (the same words as COPY.docTitle, Dan's own since 09:31Z); the description, share tags and icon come from staging's
// head line.
const page = (head, body) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Danial Endrawes | Portfolio</title>
${head}
</head>
<body>
${body}
</body>
</html>
`;

// ---- joined.html: links and module scripts. The map's script comes first, so the hero is in the stage before its own runs.
const loaderHead = `<style>${LOADER_CSS}</style>\n<script>${LOADER_SKIP}</script>\n<script>${BACK_HEAD}</script>`, loaderBody = `<script>${LOADER_SCRIPT}</script>`;
const backBody = `<script>${BACK_WORDS}</script>`;
const dev = page(
  ['map.css', HERO_CSS, TAKE_CSS, 'join.css'].map(f => `<link rel="stylesheet" href="${f}">`).join('\n') + '\n' + loaderHead,
  `<main id="jm"></main>\n${heroSection}\n${backBody}\n<script type="module" src="join.mjs"></script>\n${loaderBody}\n<script type="module" src="${HERO_JS}"></script>`);
writeFileSync(join(ROOT, 'joined.html'), dev);

// ---- dist/journey-joined.html
// the map half, as tools/pack.mjs packs it, from join.mjs
const IMPORT = /^import\s*\{[^}]*\}\s*from\s*'\.\/([\w-]+\.mjs)';\s*$/gm;
const order = [], seen = new Set();
const visit = f => { if (seen.has(f)) return; seen.add(f); for (const m of read(f).matchAll(IMPORT)) visit(m[1]); order.push(f); };
visit('join.mjs');
// Part 17s-b: precompute plain data; keep the compact ash generator and share each image.
const mapValues = { ...DATA, YGG: { ...DATA.YGG } }, mapImages = {}, imageKeys = Object.create(null);
for (const key of ['drawing', 'trunk', 'canopy']) delete mapValues.YGG[key];
JSON.stringify(DATA, (_, v) => {
  if (typeof v === 'string' && /^assets\/[\w/.-]+\.(png|jpg)$/.test(v)) { const key = imageKeys[v] ?? (imageKeys[v] = '@' + Object.keys(imageKeys).length); mapImages[key] = dataUri(join(ROOT, v), MIME[v.endsWith('.jpg') ? 'jpg' : 'png']); }
  return v;
});
const mapData = JSON.stringify(mapValues, (_, v) => typeof v === 'string' && imageKeys[v] || v), imageData = JSON.stringify(mapImages);
if (/<\/script/i.test(mapData + imageData)) throw new Error('map data contains a closing script tag');
const dataSource = read('data.mjs');
const ash = dataSource.slice(dataSource.indexOf('  drawing: (() => {'), dataSource.indexOf('// lift: how far')).replace('  drawing:', 'YGG.drawing =').replace(/\n};\nYGG.canopy/, ';\nYGG.canopy');
const dataDecl = ('const _mi=Object.assign(Object.create(null),JSON.parse(document.getElementById("map-images").textContent));\nconst {' + Object.keys(mapValues).join(',') + '}=JSON.parse(document.getElementById("map-data").textContent,(k,v)=>typeof v==="string"&&_mi[v]||v);\n' + ash).replace(/\n$/, '');
const dataScript = `<script type="application/json" id="map-images">${imageData}</script>\n<script type="application/json" id="map-data">${mapData}</script>\n`;
let mapJs = order.map(f => `// ---- ${f} ----\n` + (f === 'data.mjs' ? dataDecl : read(f).replace(IMPORT, '').replace(/^export\s+(const|let|function|class)\s/gm, '$1 '))).join('\n');
// Part 17s-b: embed the exact water crossings without their boot-time land walk.
mapJs = mapJs.replace(/const WATER = \(\(\) => \{[^\n]+\}\)\(\);/, 'const WATER = ' + JSON.stringify(WATER) + ';');
if (/^\s*(import|export)\s/m.test(mapJs)) throw new Error('an import or export line was left in the packed map script');
mapJs = mapJs.replace(/(['"`])(assets\/[\w\/.-]+\.(png|jpg))\1/g, (m, q, p, ext) => q + dataUri(join(ROOT, p), MIME[ext]) + q);
const mapCss = read('map.css').replace(/url\(\.\.\/\.\.\/public\/holding\/fonts\/outfit-latin-wght-normal\.woff2\)/, () => `url(${dataUri(OUTFIT, 'font/woff2')})`);
// the hero half, as the copy's previewMarkup() packs it: its CSS with Outfit inlined, take-2.css, the hero fonts, play.mjs packed
const heroCss = read(HERO_CSS).replace(/url\([^)]*\)/g, () => `url(${dataUri(OUTFIT, 'font/woff2')})`);
const faces = Object.fromEntries(['gelasio-400.woff2', 'gelasio-700.woff2', 'rokkitt-800.woff2'].map(f => [f, dataUri(join(TAKE, 'fonts', f), 'font/woff2')]));
const heroJs = pack(join(TAKE, 'play.mjs'));
const cleanSection = heroSection.replace(/\s+href=(['"])[\s\S]*?\1/g, '').replace(/<style>[\s\S]*?<\/style>/g, '');
for (const js of [mapJs, heroJs, LOADER_SCRIPT, BACK_HEAD, BACK_WORDS]) if (/<\/script/i.test(js)) throw new Error('script contains a closing script tag');

// 2026-12-08 (Dan: "why does it take soooooo long for it to burst on phone??"): the loader's script comes right after the hero's
// markup, before the hero fonts, the map's data and both modules (about two thirds of the page's bytes), so its stars start as
// soon as the hero is parsed: on the slow phone test (4x CPU, slow 4G) at about 2.0 s instead of 3.5 s. It is a classic script
// and still runs before both modules, as before.
const html = page(
  [mapCss, heroCss, read(TAKE_CSS), read('join.css')].map(c => `<style>\n${c}\n</style>`).join('\n') + '\n' + loaderHead,
  `<main id="jm"></main>\n${cleanSection}\n${backBody}\n${loaderBody}\n<script>globalThis.__heroFonts=${JSON.stringify(faces)};</script>\n${dataScript}<script type="module">\n${mapJs}\n</script>\n<script type="module">\n${heroJs}\n</script>`);

// the address rule: no mailto, no href with an address, no http address but the SVG and XLink namespaces
const bare = html.replace(/data:[^'"`)]+/g, '');
const problems = [];
if (/mailto/i.test(html)) problems.push('mailto');
if (/href\s*=\s*["'][^"']*(@|:\/\/)/i.test(bare)) problems.push('href with an address');
const https = [...bare.matchAll(/https?:\/\/[^\s'"`)<>]*/gi)].map(m => m[0]).filter(u => !/^http:\/\/www\.w3\.org\/(2000\/svg|1999\/xlink)$/.test(u));
if (https.length) problems.push('addresses: ' + [...new Set(https)].join(', '));
if (/<link\b|<script[^>]*\ssrc=|@import|assets\/[\w\/.-]+\.(png|jpg)|url\((?!data:|#|\$\{)[^)]*\.woff2/i.test(bare)) problems.push('an outside file reference');
if (problems.length) throw new Error('dist/journey-joined.html: ' + problems.join('; '));

// E0: only flat JPEG/MP4 files in media may remain as the new external references.
for(const ref of html.match(/media\/[^\s\"'`<>]+/g)||[])if(!/^media\/[\w.-]+\.(?:jpg|mp4)$/.test(ref))throw new Error('invalid media reference: '+ref);
mkdirSync(join(ROOT, 'dist'), { recursive: true });
// E0: media stays external and is copied beside both offline pages.
cpSync(join(ROOT,'media'),join(ROOT,'dist','media'),{recursive:true});
writeFileSync(join(ROOT, 'dist', 'journey-joined.html'), html);
console.log(`joined.html written\nmap modules: ${order.join(', ')}\ndist/journey-joined.html ${(Buffer.byteLength(html) / 1024).toFixed(1)} KB`);
