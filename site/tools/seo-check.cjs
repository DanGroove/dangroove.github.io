// Checks a domain tree that has been through seo.py, in a real browser at desktop and phone size: every page opens cold
// on what its address names, keeps its address, title and canonical, shows one main heading and takes its text version
// out; the header's links can be pressed; the old # addresses land on the new ones; nothing fails to load; every link
// that leads off the site opens in a new tab and counts for search engines; and the resume is the one site.json pins, so
// an older copy of the site can't bring an older one back. Run it before a commit on gh-pages.
//
//   node site/tools/seo-check.cjs --tree=<dir> [--port=8911]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), { createHash } = require('crypto');
const arg = (name, or) => { const a = process.argv.find(a => a.startsWith(`--${name}=`)); return a ? a.slice(name.length + 3) : or; };
const TREE = path.resolve(arg('tree', path.join(__dirname, '..', 'dist', 'domain'))), PORT = +arg('port', 8911), base = `http://127.0.0.1:${PORT}`;
const HOST = 'https://' + fs.readFileSync(path.join(TREE, 'CNAME'), 'utf8').trim();
const CFG = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'seo.json'), 'utf8'));
const RESUME = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'site.json'), 'utf8')).files.find(f => /Resume\.pdf$/.test(f.to));
const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', ico: 'image/x-icon', mp4: 'video/mp4', json: 'application/json', woff2: 'font/woff2', pdf: 'application/pdf', xml: 'application/xml' };

// The tree as GitHub Pages serves it: a folder gets its slash, a missing file the 404 page.
const server = http.createServer((q, r) => {
  const at = decodeURIComponent(new URL(q.url, base).pathname);
  let file = path.join(TREE, at), code = 200;
  if (!file.startsWith(TREE)) { r.writeHead(403); return r.end(); }
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) { if (!at.endsWith('/')) { r.writeHead(301, { location: at + '/' }); return r.end(); } file = path.join(file, 'index.html'); }
  if (!fs.existsSync(file)) { code = 404; file = path.join(TREE, '404.html'); }
  const body = fs.readFileSync(file), part = /bytes=(\d+)-(\d*)/.exec(q.headers.range || ''), type = { 'content-type': TYPES[path.extname(file).slice(1)] || 'application/octet-stream', 'accept-ranges': 'bytes' };
  if (part && code === 200) { const a = +part[1], b = part[2] ? Math.min(+part[2], body.length - 1) : body.length - 1; r.writeHead(206, { ...type, 'content-range': `bytes ${a}-${b}/${body.length}` }); return r.end(body.subarray(a, b + 1)); }
  r.writeHead(code, type); r.end(body);
});

const pages = [];
(function walk(dir) {
  for (const f of fs.readdirSync(path.join(TREE, dir), { withFileTypes: true })) {
    if (f.isDirectory()) walk(path.join(dir, f.name));
    else if (f.name === 'index.html' && (dir === 'about' || dir === 'projects' || fs.readFileSync(path.join(TREE, dir, f.name), 'utf8').includes('id="st"'))) pages.push('/' + (dir ? dir + '/' : ''));
  }
})('');
// In the page: how many of the header's links are on screen, and which of them something else lies over.
const header = () => {
  const on = [...document.querySelectorAll('[data-stg-links] > *, [data-stg-mark]')].filter(e => e.getClientRects().length && getComputedStyle(e).visibility === 'visible');
  const under = on.filter(e => { const r = e.getBoundingClientRect(); return !e.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)); });
  return { on: on.length, under: under.map(e => e.textContent.trim() || 'the mark') };
};
// In the page: the links off the site that take the visitor with them, or that tell Google to pass them by.
const astray = html => [...(html ? new DOMParser().parseFromString(html, 'text/html') : document).querySelectorAll('a[href^="http"]')]
  .filter(a => new URL(a.href).hostname !== location.hostname && (a.target !== '_blank' || !a.relList.contains('noopener') || /nofollow|sponsored|ugc/.test(a.rel))).map(a => a.outerHTML.replace(/<svg.*/s, '').slice(0, 160));
const plain = s => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#x27;/g, "'");

(async () => {
  await new Promise(done => server.listen(PORT, '127.0.0.1', done));
  const browser = await chromium.launch(), bad = [];
  const open = async (options, at, say) => {
    const context = await browser.newContext(options), page = await context.newPage();
    // The visitor counter is Cloudflare's; here it only has to be asked for once.
    page.counted = 0;
    await page.route(/cloudflareinsights\.com/, route => { page.counted++; route.fulfill({ status: 200, contentType: 'text/javascript', body: '' }); });
    page.on('pageerror', e => say('error: ' + e.message));
    page.on('response', r => { if (r.status() >= 400) say(`${r.status()} ${r.url()}`); });
    await page.goto(base + at, { waitUntil: 'load' });
    await page.waitForFunction(() => !document.getElementById('st'), null, { timeout: 30000 }).catch(() => say('the text version is still there'));
    await page.waitForTimeout(1200);
    return page;
  };
  const sizes = { desktop: { viewport: { width: 1440, height: 900 } }, phone: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } };
  const jobs = [];
  for (const [size, options] of Object.entries(sizes)) for (const at of pages) jobs.push(async () => {
    const say = words => bad.push(`${size} ${at}: ${words}`), raw = fs.readFileSync(path.join(TREE, at, 'index.html'), 'utf8');
    const title = plain(raw.match(/<title>([^<]*)/)[1]), canonical = raw.match(/rel="canonical" href="([^"]*)"/)[1].replace(HOST, '');
    const heading = (raw.slice(raw.indexOf('id="st"')).match(/<h1>([^<]*)/) || [])[1];
    const page = await open(options, at, say);
    // The home page's entrance covers the header until it is over, about six seconds in, so there the links get longer.
    let links = await page.evaluate(header);
    for (let i = 0; i < 75 && at === '/' && (!links.on || links.under.length); i++) { await page.waitForTimeout(200); links = await page.evaluate(header); }
    const now = await page.evaluate(() => {
      const shown = [...document.querySelectorAll('h1')].filter(h => h.getClientRects().length && getComputedStyle(h).visibility === 'visible').map(h => h.textContent.replace(/\s+/g, ' ').trim());
      return { at: location.pathname, title: document.title, canonical: new URL(document.querySelector('link[rel=canonical]').href).pathname, shown };
    });
    if (now.at !== at) say(`went to ${now.at}`);
    if (now.title !== title) say(`the title became “${now.title}”`);
    if (now.canonical !== canonical) say(`the canonical became ${now.canonical}`);
    // A case study or a piece shows its own heading. A road's and the crossroads' are for screen readers alone.
    if (heading && /^\/(case-studies\/|work\/[^/]+\/[^/]+\/)/.test(at) && !now.shown.includes(plain(heading))) say(`shows ${JSON.stringify(now.shown)}, not “${plain(heading)}”`);
    const own = { '/about/': 'I’m Danial Endrawes.', '/projects/': 'What I’m making now.' }[at];
    if (own && now.shown.join() !== own) say(`shows ${JSON.stringify(now.shown)}`);
    // An open piece lies over the header on purpose.
    if (links.under.length && !/^\/work\/[^/]+\/[^/]+\//.test(at)) say(`cannot press ${links.under.join(', ')} in the header`);
    if (page.counted !== 1) say(`the visitor counter loaded ${page.counted} times`);
    for (const a of new Set([...await page.evaluate(astray, raw.slice(raw.indexOf('<body'))), ...await page.evaluate(astray)])) say(`a link off the site is not as it should be: ${a}`);
    await page.context().close();
  });
  const road = Object.fromEntries(pages.map(p => p.split('/')).filter(p => p[1] === 'work' && p[3]).map(p => [p[2] + '/' + p[3], p[2]]));
  const old = [...Object.entries(CFG.cases).map(([id, c]) => ['/case-studies/#' + id, `/case-studies/${c.at}/`]), ...['print', 'video', 'motion', 'screen'].map(r => ['/work/#' + r, `/work/${r}/`]),
    ...Object.entries(CFG.parts).flatMap(([id, p]) => ['print', 'video', 'motion', 'screen'].filter(r => road[`${r}/${p.at}`]).map(r => [`/work/#${r}/${id}`, `/work/${r}/${p.at}/`])), ['/case-studies/#nothing-here', '/case-studies/'], ['/work/#print/nothing-here', '/work/']];
  for (const [from, to] of old) if (pages.includes(to)) jobs.push(async () => {
    const say = words => bad.push(`${from}: ${words}`), page = await open(sizes.desktop, from, say), url = new URL(page.url());
    if (url.pathname + url.hash !== to) say(`went to ${url.pathname + url.hash}, not ${to}`);
    await page.context().close();
  });
  jobs.push(async () => {
    const name = path.basename(RESUME.to), md5 = createHash('md5').update(fs.readFileSync(path.join(TREE, name))).digest('hex');
    if (md5 !== RESUME.md5) bad.push(`${name} is not the one site.json pins: copy ${RESUME.source} over it`);
  });
  const n = jobs.length;
  await Promise.all([0, 1, 2, 3].map(async () => { while (jobs.length) await jobs.shift()().catch(e => bad.push(e.message.split('\n')[0])); }));
  await browser.close(); server.close();
  console.log(`${pages.length} pages at two sizes and ${old.length} old addresses: ${n} checks, ${bad.length} problems`);
  if (bad.length) { console.error(bad.join('\n')); process.exitCode = 1; }
})();
