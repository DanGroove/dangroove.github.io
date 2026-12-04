// Packs the prototype into one offline file: dist/journey-map.html. Node, no dependencies.
import { readFileSync, writeFileSync, mkdirSync, cpSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

import { WATER } from '../trip.mjs';
import * as DATA from '../data.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const FONT = join(ROOT, '..', '..', 'public', 'holding', 'fonts', 'outfit-latin-wght-normal.woff2');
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


// modules in dependency order, found from their import lines
const IMPORT = /^import\s*\{[^}]*\}\s*from\s*'\.\/([\w-]+\.mjs)';\s*$/gm;
const order = [], seen = new Set();
const visit = f => { if (seen.has(f)) return; seen.add(f); for (const m of read(f).matchAll(IMPORT)) visit(m[1]); order.push(f); };
visit('main.mjs');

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
let js = order.map(f => `// ---- ${f} ----\n` + (f === 'data.mjs' ? dataDecl : read(f).replace(IMPORT, '').replace(/^export\s+(const|let|function|class)\s/gm, '$1 '))).join('\n');
// Part 17s-b: embed the exact water crossings without their boot-time land walk.
js = js.replace(/const WATER = \(\(\) => \{[^\n]+\}\)\(\);/, 'const WATER = ' + JSON.stringify(WATER) + ';');
if (/^\s*(import|export)\s/m.test(js)) throw new Error('an import or export line was left in the packed script');
js = js.replace(/(['"`])(assets\/[\w\/.-]+\.(png|jpg))\1/g, (m, q, p, ext) => q + dataUri(join(ROOT, p), MIME[ext]) + q);
if (/<\/script/i.test(js)) throw new Error('script contains a closing script tag');

let css = read('map.css').replace(/url\(\.\.\/\.\.\/public\/holding\/fonts\/outfit-latin-wght-normal\.woff2\)/, () => `url(${dataUri(FONT, 'font/woff2')})`);
let html = read('index.html')
  .replace('<link rel="stylesheet" href="map.css">', () => `<style>\n${css}\n</style>`)
  .replace('<script type="module" src="main.mjs"></script>', () => `${dataScript}<script type="module">\n${js}\n</script>`);

const banned = ['src="http', 'url(http', '@import', 'fetch(', 'mailto:', 'href="http'];
const hits = banned.filter(b => html.includes(b));
if (hits.length) throw new Error('packed file contains: ' + hits.join(', '));
if (/assets\/|\.woff2\)|src="main\.mjs"|href="map\.css"/.test(html.replace(/data:[^'"`)]+/g, ''))) throw new Error('a local file reference was left unpacked');
// E0: only flat JPEG/MP4 files in media may remain as the new external references.
for(const ref of html.match(/media\/[^\s\"'`<>]+/g)||[])if(!/^media\/[\w.-]+\.(?:jpg|mp4)$/.test(ref))throw new Error('invalid media reference: '+ref);
mkdirSync(join(ROOT, 'dist'), { recursive: true });
// E0: media stays external and is copied beside both offline pages.
cpSync(join(ROOT,'media'),join(ROOT,'dist','media'),{recursive:true});
writeFileSync(join(ROOT, 'dist', 'journey-map.html'), html);
console.log(`packed ${order.join(', ')}\ndist/journey-map.html ${(Buffer.byteLength(html) / 1024).toFixed(1)} KB`);
