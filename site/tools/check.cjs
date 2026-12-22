// Staging checks, after assemble: node site/tools/check.cjs [--only=files,cover,hero,header,back,cases,work,wknotes,review,takes,map,mini,timeline,pause,zoom,ash,finds,dig]
// pause: the first screen's Pause and Play under a held mouse press and a held tap (Dan 12-09, live).
// timeline: the journey's red star at every stop and on the way (Dan 12-07). zoom: Look closer's arrows stay put (Dan 12-07).
// mini: the journey's minimap box, every frame through the stops at 1920x890 (2x) and 1440x900.
// cover: the site preview's front page (each #name it knows opens its site address) and the staging cover, an
// artifact of its own (site/dist/cover, served at /__cover/).
// Real clicks, keys and taps in Chromium (WebGL by SwiftShader), on the local server, at 1440x900 and 390x844.
// A followed join is caught as its request and answered 204, so the page stays put and the run goes on.
// Writes site/dist/check/report.json and screenshots beside it. Exit code 1 if any check fails.
const fs = require('fs'), path = require('path'), crypto = require('crypto'), { spawn, execFileSync } = require('child_process');
const { chromium } = require('playwright');

const arg = (k, d) => { const a = process.argv.find(x => x.startsWith(`--${k}=`)); return a ? a.slice(k.length + 3) : d; };
const SITE = path.resolve(__dirname, '..'), DIST = path.join(SITE, 'dist'), PUB = path.join(DIST, 'publish'), COVER = path.join(DIST, 'cover'), OUT = path.join(DIST, arg('out', 'check'));
const PORT = +arg('port', 8802), BASE = `http://127.0.0.1:${PORT}/`;
// The same site served as the artifact viewer serves it, with no-referrer (serve.cjs --no-referrer), on the next port.
const VIEWER = `http://127.0.0.1:${PORT + 1}/`;
const build = JSON.parse(fs.readFileSync(path.join(DIST, 'build.json'), 'utf8'));
const cfg = JSON.parse(fs.readFileSync(path.join(SITE, 'site.json'), 'utf8'));
const ONLY = (process.argv.find(a => a.startsWith('--only=')) || '').slice(7).split(',').filter(Boolean);
const want = k => !ONLY.length || ONLY.includes(k);
// The site preview's address, and the #names its front page knows with the site address each opens (front.mjs).
const PREVIEW = build.cover.preview, ROUTES = build.cover.routes;
const pageRoute = (p, review = false) => (p.key === 'journey' ? (review ? 'review' : '') : p.key + (review ? '-review' : ''));
// Dan's own (12-04): the email and the LinkedIn address the site shows, and the handle shown for it.
const LINKEDIN ='https://www.linkedin.com/in/danialend/', LINKEDIN_SHORT = 'in/danialend';
// Every LinkedIn link in the open panel: [href, the words shown].
const panelLinkedIn = page => page.evaluate(() => [...document.getElementById('stg-panel').shadowRoot.querySelectorAll('a[href*="linkedin"]')]
  .map(a => [a.getAttribute('href'), [...a.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim(), a.target, a.rel]));
// Dan's resume (site.json files): every Resume link opens this one file, the public PDF, in a new tab.
const RESUME_FILE = (cfg.files || []).find(f => /Resume\.pdf$/.test(f.to)), RESUME_URL = RESUME_FILE ? BASE + RESUME_FILE.to : '';
const panelResume = page => page.evaluate(() => [...document.getElementById('stg-panel').shadowRoot.querySelectorAll('a[href$=".pdf"]')]
  .map(a => [a.href, [...a.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join('').trim(), a.target, a.rel, (a.querySelector('.sr') || {}).textContent]));
const isResume = (links, words) => links.length === 1 && links.every(([h, t, target, rel]) => h === RESUME_URL && t === words && target === '_blank' && /noopener/.test(rel));
// The address is whatever the card shows (its field, its line, or the full-screen one split in two), read from the page:
// the kit's source is the one place that holds it. Copy must put exactly that on the clipboard.
const ADDR = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
const panelAddr = page => page.evaluate(() => { const a = document.getElementById('stg-panel').shadowRoot.querySelector('.addr'); return a ? (a.tagName === 'INPUT' ? a.value : a.textContent).replace(/\s+/g, '') : ''; });
const isLinkedIn = (links, words) => links.length > 0 && links.every(([h, t, target, rel]) => h === LINKEDIN && t === words && target === '_blank' && /noopener/.test(rel));
const results = [];
const ok = (area, name, pass, detail = '') => { results.push({ area, name, pass: !!pass, detail }); console.log(`${pass ? 'ok  ' : 'FAIL'} ${area}: ${name}${detail ? ` (${detail})` : ''}`); };
const sha = b => crypto.createHash('sha256').update(b).digest('hex');
const md5 = b => crypto.createHash('md5').update(b).digest('hex');
const sleep = ms => new Promise(r => setTimeout(r, ms));
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });

// ---------- Files ----------
// The shared font: a page's @font-face that packs these very bytes points at the kit's copy instead (assemble.mjs).
const FONT_NAME = path.basename(cfg.font), FONT = fs.readFileSync(path.resolve(SITE, cfg.font));
function shareFont(html, p) {
  const s = html.toString('latin1'), url = `${'../'.repeat(p.out.split('/').length - 2)}staging-kit/fonts/${FONT_NAME}`;
  const parts = []; let last = 0, n = 0;
  for (const face of s.matchAll(/@font-face\s*\{[^}]*\}/g)) {
    for (const u of face[0].matchAll(/url\(\s*(["']?)data:font\/woff2;base64,([A-Za-z0-9+/=]+)\1\s*\)/g)) {
      if (!Buffer.from(u[2], 'base64').equals(FONT)) continue;
      const at = face.index + u.index;
      parts.push(html.subarray(last, at), Buffer.from(`url("${url}")`)); last = at + u[0].length; n++;
    }
  }
  parts.push(html.subarray(last));
  return { html: Buffer.concat(parts), n };
}
// Work's card pictures travel in one file in the preview (assemble.mjs, inlineCards): the page gains one line that
// loads it, and its cardPath asks that list first. Written out here too, so the check does not take the assembler's
// word for what it changed.
const CARD_FROM = "const cardPath=name=>'media/'+(cardFiles.has(name)?'card/':'')+name+'.webp';";
const CARD_TO = "const cardPath=name=>cardFiles.has(name)&&self.__stgCards&&self.__stgCards[name]||'media/'+(cardFiles.has(name)?'card/':'')+name+'.webp';";
const CARD_LINE = '<script src="stg-cards.js"></script>\n';
const CARD_BEFORE = '<script>\nwindow.WK_DATA=';
function withCards(orig) {
  const s = orig.toString('latin1'), at = s.indexOf(CARD_BEFORE);
  return Buffer.from((s.slice(0, at) + CARD_LINE + s.slice(at)).replace(CARD_FROM, CARD_TO), 'latin1');
}
// Staging patches (assemble.mjs, page option patches): applied here again from the files in site/patches/, so the check
// does not take the assembler's word for what it changed. Null when a find is not in the page.
function withPatches(orig, p) {
  let html = orig;
  for (const a of p.patches) {
    const doc = JSON.parse(fs.readFileSync(path.join(SITE, a.file), 'utf8'));
    for (const pair of doc.pairs) {
      const f = Buffer.from(pair.find), at = html.indexOf(f);
      if (at < 0 || html.indexOf(f, at + f.length) >= 0) return null;
      html = Buffer.concat([html.subarray(0, at), Buffer.from(pair.replace), html.subarray(at + f.length)]);
    }
  }
  return html;
}
// The case studies and Work send their <title> just after </head><body>; assemble moves it into the head, just before
// </head> (made again here, so the check does not take the assembler's word for it).
function withTitleInHead(buf) {
  const s = buf.toString('latin1'), m = /<\/head>(\s*<body[^>]*>\s*)(<title>[^<]*<\/title>)[ \t]*\r?\n?/i.exec(s);
  return m ? { html: Buffer.from(s.slice(0, m.index) + m[2] + '</head>' + m[1] + s.slice(m.index + m[0].length), 'latin1'), moved: true } : { html: buf, moved: false };
}
function checkFiles() {
  for (const p of build.pages) {
    const orig = fs.readFileSync(path.join(DIST, 'orig', `${p.key}.html`)), out = fs.readFileSync(path.join(PUB, p.out));
    const base = p.patches ? withPatches(orig, p) : orig;
    if (p.patches) {
      const now = p.patches.map(a => [a.file, sha(fs.readFileSync(path.join(SITE, a.file))) === a.sha256]);
      ok('files', `${p.name} carries staging's patch${p.patches.length > 1 ? 'es' : ''} (${p.patches.map(a => a.file).join(', ')}), each find once in its pinned page`, !!base && now.every(([, same]) => same), now.filter(([, same]) => !same).map(([f]) => `${f} changed since assemble`).join(', ') || (base ? '' : 'a find is not in the page once'));
      if (!base) continue;
    }
    const staged = p.cards ? withCards(base) : base;
    const shared = cfg.shareFont === false ? { html: staged, n: 0 } : shareFont(staged, p);
    const hoisted = withTitleInHead(Buffer.concat([shared.html.subarray(0, p.injectedAt), Buffer.from(p.line), shared.html.subarray(p.injectedAt)])), expect = hoisted.html;
    ok('files', `${p.name} is its source plus one kit line${p.patches ? ', with staging’s patch' : ''}${shared.n ? `, its Outfit pointing at the shared file (${shared.n}x)` : ''}${p.cards ? ', and one line that loads its card pictures, which its cardPath asks first' : ''}${hoisted.moved ? ', its title moved into its head' : ''}`, out.equals(expect) && (!p.cards || (p.cards.from === CARD_FROM && p.cards.to === CARD_TO && orig.toString('latin1').split(CARD_FROM).length === 2)), `${orig.length} + ${p.line.length} bytes`);
    if (p.cards) {
      const js = fs.readFileSync(path.join(PUB, path.dirname(p.out), p.cards.file), 'utf8');
      const m = /^\/\/[^\n]*\nself\.__stgCards=(\{.*\});\n$/s.exec(js);
      const map = m ? JSON.parse(m[1]) : {};
      const names = JSON.parse(/window\.WK_CARDS=(\[[^\]]*\]);/.exec(orig.toString('latin1'))[1]);
      const src = cfg.pages.find(x => x.key === p.key).recipe.cards;
      const bad = names.filter(n => !map[n] || !map[n].startsWith('data:image/webp;base64,') || sha(Buffer.from(map[n].slice(23), 'base64')) !== sha(fs.readFileSync(path.join(src, n + '.webp'))));
      ok('files', `${p.name}’s ${p.cards.file} holds each of its ${names.length} card pictures byte for byte, and nothing else`, m && !bad.length && Object.keys(map).length === names.length, `${Object.keys(map).length} in the file${bad.length ? `, wrong: ${bad.slice(0, 3).join(', ')}` : ''}`);
      ok('files', `${p.name} carries no card files of its own (they are in ${p.cards.file})`, !build.files.some(f => f.path.startsWith(path.dirname(p.out) + '/media/card/')));
    }
    ok('files', `${p.name} source matches its pin`, sha(orig) === p.sha256);
    if (cfg.shareFont !== false) ok('files', `${p.name} packs no copy of Outfit of its own`, !out.toString('latin1').includes(FONT.toString('base64').slice(0, 400)));
  }
  ok('files', 'the shared font is the repo’s Outfit file', fs.readFileSync(path.join(PUB, 'site/staging-kit/fonts', FONT_NAME)).equals(FONT));
  // A page's pieces come from a folder staged in the container, or (mediaPath) straight from its pinned commit.
  const recipe = k => cfg.pages.find(p => p.key === k).recipe;
  const from = r => r.mediaPath ? { commit: r.commit, path: r.mediaPath } : r.media;
  const sources = { 'site/media/': from(recipe('journey')), 'site/work/media/': from(recipe('work')), 'site/case-studies/media/': from(recipe('case-studies')) };
  // Work's live pieces (the under construction copy) come from its commit.
  if ((recipe('work').dirs || []).includes('pieces')) sources['site/work/pieces/'] = { commit: recipe('work').commit, path: 'design/work/pieces' };
  for (const [dir, src] of Object.entries(sources)) if (!src) delete sources[dir];
  const gitOut = (...a) => execFileSync('git', ['-C', cfg.repo, ...a], { maxBuffer: 1 << 30 });
  for (const [dir, src] of Object.entries(sources)) {
    const mine = build.files.filter(f => f.path.startsWith(dir));
    if (typeof src === 'string') {
      // A smaller preview copy (page option previewSmaller) is made from its source: the source must be the one it was
      // made from, and the copy the one assemble recorded.
      const small = new Map(build.pages.flatMap(p => (p.smaller || []).map(x => [path.posix.join(path.posix.dirname(p.out), 'media', x.file), x])));
      const bad = mine.filter(f => { const x = small.get(f.path), s = sha(fs.readFileSync(path.join(src, f.path.slice(dir.length)))); return x ? s !== x.from || f.sha256 !== x.to : s !== f.sha256; });
      ok('files', `${dir} copies its sources byte for byte${[...small.keys()].some(k => k.startsWith(dir)) ? ' (or, for a smaller preview copy, from the very source it was made from)' : ''}`, mine.length && !bad.length, `${mine.length} files${bad.length ? `, differ: ${bad.slice(0, 3).map(f => f.path).join(', ')}` : ''}`);
    } else {
      const theirs = gitOut('ls-tree', '-r', '--name-only', src.commit, '--', src.path).toString().trim().split('\n').filter(Boolean).map(n => n.slice(src.path.length + 1));
      const bad = mine.filter(f => sha(gitOut('show', `${src.commit}:${src.path}/${f.path.slice(dir.length)}`)) !== f.sha256);
      const same = theirs.length === mine.length && theirs.every(n => mine.some(f => f.path === dir + n));
      ok('files', `${dir} is ${src.path} at ${src.commit.slice(0, 7)}, byte for byte, no file more or less`, mine.length && same && !bad.length, `${mine.length} of ${theirs.length} files${bad.length ? `, differ: ${bad.slice(0, 3).map(f => f.path).join(', ')}` : ''}`);
    }
  }
  if (RESUME_FILE) {
    const b = fs.readFileSync(path.join(PUB, RESUME_FILE.to));
    ok('files', 'your resume is the public PDF you approved, byte for byte, one page, with no label', md5(b) === RESUME_FILE.md5 && md5(fs.readFileSync(RESUME_FILE.source)) === RESUME_FILE.md5 && (b.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length === 1 && !b.includes('com.anthropic.claude.provided'), `${b.length} bytes, md5 ${md5(b).slice(0, 8)}`);
    ok('files', 'no copy with references anywhere in the build', !build.files.some(f => /referen/i.test(f.path)));
  }
  ok('files', 'within the preview limits', build.totals.files <= build.limits.versionFiles && build.totals.bytes <= build.limits.versionBytes, `${build.totals.files} files, ${(build.totals.bytes / 2 ** 20).toFixed(1)} MB`);
  ok('files', 'every publish batch within one publish', build.batches.every(b => b.files.length + 1 <= build.limits.publishFiles && b.bytes <= build.limits.publishBytes), build.batches.map(b => b.files.length + 1).join(' + ') + ' files');
  const kit = fs.readFileSync(path.join(PUB, 'site/staging-kit/joins.js'), 'utf8');
  ok('files', 'the kit links only within the site (relative) or to LinkedIn', !/["'`]\/(?!\/)/.test(kit.replace(/<\/?[a-z][^>]*>/gi, '')) && !/https?:\/\/(?!www\.linkedin\.com)/.test(kit.replace(/http:\/\/www\.w3\.org/g, '')));
  // The front page: every #name it knows leads to a page in the build.
  const front = fs.readFileSync(path.join(PUB, 'index.html'), 'utf8');
  const lands = Object.values(ROUTES).map(h => h.split(/[?#]/)[0]).map(h => h.endsWith('/') ? h + 'index.html' : h);
  ok('files', `the front page's ${Object.keys(ROUTES).length} #names each lead to a page in the build`, lands.every(h => fs.existsSync(path.join(PUB, h))) && front.includes(JSON.stringify(ROUTES)), lands.filter(h => !fs.existsSync(path.join(PUB, h))).join(', '));
  ok('files', 'the cover’s pictures have left the site preview', !build.files.some(f => /^cover\//.test(f.path)));
  // The cover, its own artifact: its pictures and font beside it, and every link into the site at the preview.
  const cover = fs.readFileSync(path.join(COVER, 'index.html'), 'utf8');
  const hrefs = [...cover.matchAll(/(?:href|src|url|data-to)\s*[=(]\s*"([^"]+)"/g)].map(m => m[1].replace(/&amp;/g, '&'));
  const missing = hrefs.filter(h => !/^(#|https?:)/.test(h)).map(h => h.split(/[?#]/)[0]).filter(h => !fs.existsSync(path.join(COVER, h)));
  ok('files', 'every cover link to its own files reaches one', !missing.length, missing.join(', '));
  const outside = hrefs.filter(h => /^https?:/.test(h)), strays = outside.filter(h => !(h === PREVIEW || h.startsWith(PREVIEW + '#')) || !(h.slice(PREVIEW.length + 1) in ROUTES || h === PREVIEW + '#pair-'));
  ok('files', `every other cover link (${outside.length}) is the site preview at a #name its front page knows`, outside.length && !strays.length, strays.join(', '));
  ok('files', 'the cover goes in one publish', build.cover.totals.files <= build.limits.publishFiles && build.cover.totals.bytes <= build.limits.publishBytes, `${build.cover.totals.files} files, ${(build.cover.totals.bytes / 2 ** 20).toFixed(2)} MB`);
  ok('files', 'pictures and clips still carrying the preview label (fine for staging, refused at launch)', true, `${build.labelled.files} of ${build.labelled.of}`);
}

// ---------- Browser helpers ----------
let browser;
async function open(url, { w = 1440, h = 900, motion = 'no-preference', ctxOpts = {}, init, base = BASE } = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, reducedMotion: motion, ...ctxOpts });
  if (init) await ctx.addInitScript(init);
  const errors = [], nav = { on: false, urls: [], full: [] }, popups = [], outward = [];
  // Leaving for LinkedIn: caught as its request (a tab opened without an opener is not always reported as a page).
  await ctx.route(/linkedin\.com/, r => { outward.push(r.request().url()); r.fulfill({ status: 204 }); });
  await ctx.route(/Resume\.pdf$/, r => { outward.push(r.request().url()); r.fulfill({ status: 204 }); });
  const page = await ctx.newPage();
  // A request carries no #fragment; the protocol's own event has it, so a join's whole address can be checked.
  const cdp = await ctx.newCDPSession(page);
  await cdp.send('Network.enable');
  cdp.on('Network.requestWillBeSent', e => { if (nav.on && e.type === 'Document') nav.full.push(e.request.url + (e.request.urlFragment || '')); });
  page.on('pageerror', e => errors.push('uncaught: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  ctx.on('page', p => { if (p !== page) { popups.push(p.url()); p.on('framenavigated', f => { if (f === p.mainFrame()) popups.push(f.url()); }); setTimeout(() => p.close().catch(() => {}), 300); } });
  await page.route('**/*', r => {
    const q = r.request();
    if (nav.on && q.isNavigationRequest() && q.frame() === page.mainFrame()) { nav.urls.push(q.url()); return r.fulfill({ status: 204 }); }
    return r.continue();
  });
  await page.goto(base + url, { waitUntil: 'load' });
  return { ctx, page, errors, nav, popups, outward };
}
const center = async (page, h) => { const b = await h.boundingBox(); return b && [b.x + b.width / 2, b.y + b.height / 2]; };
async function clickHandle(page, h) { const c = await center(page, h); if (!c) return false; await page.mouse.click(c[0], c[1]); return true; }
// Click and report where the page tried to go (or that it did not).
async function follow(s, h, { wait = 600 } = {}) {
  s.nav.urls = []; s.nav.full = []; s.nav.on = true;
  const clicked = await clickHandle(s.page, h);
  await s.page.waitForTimeout(wait);
  s.nav.on = false;
  return clicked ? (s.nav.full[0] || s.nav.urls[0] || '').replace(BASE, '/') : 'not clickable';
}
const panel = page => page.evaluate(() => {
  const host = document.getElementById('stg-panel'), d = host && host.shadowRoot.querySelector('dialog');
  if (!d) return { open: false };
  const a = host.shadowRoot.activeElement;
  return { open: d.open, view: d.dataset.view || '', take: d.dataset.take || '', focus: a ? (a.id || a.textContent.trim().slice(0, 20) || a.tagName) : '', modal: d.matches(':modal') };
});
const activeText = page => page.evaluate(() => (document.activeElement && document.activeElement.textContent || '').trim());
// The header's accessibility tree as Playwright computes it (roles and names, addresses left out), the page marked
// current, and what the shown Contact or Menu says it opens.
const SR_HEAD = '- link "Danial Endrawes, home"\n- navigation "Main":\n  - link "Journey"\n  - link "Case studies"\n  - link "Work"\n  - button "Contact"';
// Skip to content as it shows (focused, so measured where it is drawn): its box with the focus ring (2 px out, 2 px
// wide) clear of the mark and of every shown header word by at least 8 px, and inside the window.
async function skipClear(page) {
  return page.evaluate(() => {
    const a = document.querySelector('.stg-skip'); if (!a) return { ok: false, why: 'no skip link' };
    if (document.activeElement !== a) a.focus();
    const r = a.getBoundingClientRect(), s = [r.left - 4, r.top - 4, r.right + 4, r.bottom + 4];
    const shown = e => e.getClientRects().length && getComputedStyle(e).visibility === 'visible';
    const boxes = [...document.querySelectorAll('[data-stg-mark], [data-stg-links] > *')].filter(shown).map(e => [e.dataset.stg || 'mark', e.getBoundingClientRect()]).filter(([, b]) => b.width && b.height);
    const near = boxes.filter(([, b]) => s[0] < b.right + 8 && s[2] > b.left - 8 && s[1] < b.bottom + 8 && s[3] > b.top - 8).map(([k]) => k);
    const inside = s[0] >= 0 && s[1] >= 0 && s[2] <= innerWidth && s[3] <= innerHeight;
    return { ok: !near.length && inside, box: s.map(Math.round), near, inside };
  });
}
async function srHeader(page) {
  const raw = await page.locator('[data-stg-head]').first().ariaSnapshot({ timeout: 5000 }).catch(e => 'failed: ' + e.message.slice(0, 80));
  const tree = raw.split('\n').filter(l => !/^\s*- \/url:/.test(l)).map(l => l.replace(/:$/, '')).join('\n').replace(/- navigation "Main"\n/, '- navigation "Main":\n');
  const more = await page.evaluate(() => {
    const shown = [...document.querySelectorAll('[data-stg-links] > *')].filter(e => e.getClientRects().length && getComputedStyle(e).display !== 'none');
    const cur = shown.filter(e => e.getAttribute('aria-current') === 'page').map(e => e.textContent.trim());
    const pop = shown.find(e => e.dataset.stg === 'talk' || e.dataset.stg === 'menu');
    return { current: cur.join(','), popup: pop ? pop.getAttribute('aria-haspopup') : '' };
  });
  return { tree, ...more };
}
async function visible(page, selector, { text } = {}) {
  return page.evaluateHandle(([selector, text]) => {
    for (const el of document.querySelectorAll(selector)) {
      if (text && !el.textContent.trim().toLowerCase().startsWith(text.toLowerCase())) continue;
      const r = el.getBoundingClientRect(), cs = getComputedStyle(el);
      let op = 1; for (let e = el; e; e = e.parentElement) op *= +getComputedStyle(e).opacity;
      if (r.width && r.height && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth && cs.visibility === 'visible' && op > 0.6) {
        const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        if (hit && (el === hit || el.contains(hit))) return el;
      }
    }
    return null;
  }, [selector, text]).then(h => h.asElement());
}
async function shot(page, name) { await page.screenshot({ path: path.join(OUT, name + '.png') }); }

// The panel, opened from `opener` on a page: focus, keys, copy, Escape, backdrop, and nothing underneath hears a key.
async function checkPanel(s, opener, area, { underneath, keys = ['ArrowDown', 'PageDown', 'Space', 'ArrowRight', 'End'] } = {}) {
  const { page } = s;
  const before = underneath ? await underneath() : null;
  await clickHandle(page, opener);
  await page.waitForTimeout(700);
  let p = await panel(page);
  const take = p.take;
  ok(area, `Contact opens the Let’s chat panel (take ${(take || '?').toUpperCase()}) as a modal dialog`, p.open && p.view === 'talk' && p.modal, JSON.stringify(p));
  ok(area, 'focus moves to the panel title', p.focus === 'stg-t', p.focus);
  await shot(page, `${area}-panel`);
  for (const k of keys) { await page.keyboard.press(k); await page.waitForTimeout(250); }
  await page.mouse.wheel(0, 600); await page.waitForTimeout(400);
  if (underneath) { const after = await underneath(); ok(area, 'keys and the wheel inside the panel leave the page alone', JSON.stringify(after) === JSON.stringify(before), `${JSON.stringify(before)} -> ${JSON.stringify(after)}`); }
  p = await panel(page);
  ok(area, 'the panel stays open through those keys', p.open);
  // Tab around: Close, Copy, LinkedIn, and back to Close (the page is inert).
  await page.evaluate(() => document.getElementById('stg-panel').shadowRoot.getElementById('stg-t').focus());
  // Past the last control, focus may leave for the browser's own bar (the page itself is inert); it never lands on the page.
  const seen = [];
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press('Tab');
    const f = await page.evaluate(() => { const a = document.activeElement; if (a && a.id === 'stg-panel') { const s = a.shadowRoot.activeElement; return s ? (s.textContent.trim().slice(0, 14) || s.tagName) : 'panel'; } return !a || a === document.body ? 'browser' : 'PAGE:' + (a.textContent.trim().slice(0, 14) || a.tagName); });
    seen.push(f);
  }
  ok(area, 'Tab moves through the panel and never onto the page', seen.every(f => !f.startsWith('PAGE:')) && seen.filter(f => f !== 'browser').length >= 4, seen.join(' > '));
  // Copy: press it with a real click. The card's pill says Copied; the full-screen address says so under it.
  const copy = await page.evaluateHandle(() => document.getElementById('stg-panel').shadowRoot.querySelector('[data-act="copy"]'));
  await clickHandle(page, copy.asElement()); await page.waitForTimeout(300);
  const copied = await page.evaluate(() => { const r = document.getElementById('stg-panel').shadowRoot; return ((r.querySelector('.pill[data-act="copy"]') || r.querySelector('.hint') || {}).textContent || '').trim(); });
  const clip = await page.evaluate(() => navigator.clipboard.readText().catch(e => 'read failed: ' + e.message));
  const shownAddr = await panelAddr(page);
  ok(area, 'Copy puts the shown address on the clipboard and says so', /^Copied/.test(copied) && ADDR.test(clip) && clip === shownAddr, `${copied}, clipboard matches the card: ${clip === shownAddr}`);
  await page.keyboard.press('Escape'); await page.waitForTimeout(600);
  p = await panel(page);
  const back = await activeText(page);
  ok(area, 'Escape closes it and focus returns to what opened it', !p.open && back.toLowerCase().includes((await opener.textContent()).trim().toLowerCase().slice(0, 6)), `focus on "${back.slice(0, 24)}"`);
  await clickHandle(page, opener); await page.waitForTimeout(700);
  if (take === 'b') {
    await clickHandle(page, await page.evaluateHandle(() => document.getElementById('stg-panel').shadowRoot.querySelector('.rep-close')).then(h => h.asElement()));
    await page.waitForTimeout(600);
    ok(area, 'Close closes it', !(await panel(page)).open);
  } else {
    await page.mouse.click(8, page.viewportSize().height - 8); await page.waitForTimeout(600);
    ok(area, 'a press outside the panel closes it', !(await panel(page)).open);
  }
}

// ---------- The phone header's hamburger, turned into an X by the open menu ----------
// The menu's copy (over the page's own, which hides): drawn or not, turned (x-on), its lines' angles, the middle
// line's opacity, its name; and the page's own hamburger: its box and whether it shows.
const xState = page => page.evaluate(() => {
  const root = document.getElementById('stg-panel').shadowRoot, d = root.querySelector('dialog');
  const bg = root.querySelector('.rep-x .burger'), lines = bg ? [...bg.children] : [];
  const ang = el => { const m = /matrix\(([^)]+)\)/.exec(getComputedStyle(el).transform); if (!m) return 0; const [a, b] = m[1].split(',').map(Number); return Math.round(Math.atan2(b, a) * 1800 / Math.PI) / 10; };
  const box = el => { const r = el.getBoundingClientRect(); return { l: r.left, t: r.top, r: r.right, b: r.bottom }; };
  const pb = [...document.querySelectorAll('[data-stg-links] > .stg-burger-btn')].find(b => { const r = b.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < innerHeight; });
  return { open: d.open, on: d.classList.contains('x-on'), drawn: !!bg, box: bg && box(bg), angles: lines.map(ang), mid: lines[1] ? +getComputedStyle(lines[1]).opacity : null,
    name: bg ? bg.closest('button').getAttribute('aria-label') : null, page: pb ? { box: box(pb.querySelector('.stg-burger')), shows: getComputedStyle(pb).visibility === 'visible' } : null };
});
const xTurned = x => x.open && x.on && x.drawn && near(x.angles[0], 45, 1) && near(x.angles[2], -45, 1) && x.mid === 0 && x.name === 'Close' && x.page && !x.page.shows && near(x.box.l, x.page.box.l, .3) && near(x.box.t, x.page.box.t, .3);
const xSaid = x => x.drawn ? `${x.on ? 'X' : 'not turned'} ${x.angles.join('/')}, middle ${x.mid}, at ${x.box.l.toFixed(1)},${x.box.t.toFixed(1)}; page's ${x.page ? `${x.page.box.l.toFixed(1)},${x.page.box.t.toFixed(1)} ${x.page.shows ? 'showing' : 'hidden'}` : 'none'}` : 'no hamburger in the menu';
// Every frame from now for `ms`: the menu open or closing, the copy's top line angle, the header row's opacity
// (the copy's, through the dialog), and whether the page's own hamburger shows.
const xFrames = (page, ms) => page.evaluate(ms => {
  window.__xf = [];
  const t0 = performance.now();
  const ang = el => { const m = /matrix\(([^)]+)\)/.exec(getComputedStyle(el).transform); if (!m) return 0; const [a, b] = m[1].split(',').map(Number); return Math.round(Math.atan2(b, a) * 1800 / Math.PI) / 10; };
  const op = el => { let o = 1; for (let e = el; e; e = e.parentElement || (e.getRootNode().host || null)) o *= +getComputedStyle(e).opacity; return o; };
  const rec = () => {
    const host = document.getElementById('stg-panel'), root = host && host.shadowRoot, d = root && root.querySelector('dialog');
    const bg = root && root.querySelector('.rep-x .burger'), open = !!(d && d.open);
    const pb = [...document.querySelectorAll('[data-stg-links] > .stg-burger-btn')].find(b => { const r = b.getBoundingClientRect(); return r.width && r.bottom > 0 && r.top < innerHeight; });
    window.__xf.push({ t: Math.round(performance.now() - t0), open, out: !!(d && d.classList.contains('out')), a: open && bg ? ang(bg.children[0]) : null, head: open && bg ? Math.round(op(bg) * 1000) / 1000 : null, page: pb ? getComputedStyle(pb).visibility === 'visible' : null });
    if (performance.now() - t0 < ms) requestAnimationFrame(rec);
  };
  requestAnimationFrame(rec);
}, ms);
const xRead = page => page.evaluate(() => window.__xf || []);
// Never a frame without a hamburger or its X, never the page's own and the X at once, and the header row never fades.
function xSteady(area, how, f) {
  const neither = f.filter(x => !x.open && x.page === false).length, both = f.filter(x => x.a !== null && x.page === true).length, faded = f.filter(x => x.head !== null && x.head < .99).length;
  ok(area, `${how}: no frame without the hamburger or its X, none with both, and the header row never fades`, f.length > 10 && !neither && !both && !faded, `${f.length} frames: ${neither} with neither, ${both} with both, ${faded} faded`);
}
function xOpening(area, f) {
  const open = f.filter(x => x.open && !x.out && x.a !== null), at = open.length ? open[0].t : 0, done = open.find(x => near(x.a, 45, 1));
  const rising = open.every((x, i) => !i || x.a >= open[i - 1].a - .5);
  ok(area, 'opening: drawn as the hamburger first, it turns into an X within half a second and stays one', open.length > 3 && open[0].a <= 3 && rising && done && done.t - at <= 500 && open.slice(open.indexOf(done)).every(x => near(x.a, 45, 1)), open.map(x => x.a).slice(0, 24).join(' '));
  xSteady(area, 'opening', f);
}
function xClosing(area, f) {
  const out = f.filter(x => x.open && x.out && x.a !== null), last = out[out.length - 1], after = last && f.slice(f.indexOf(last) + 1).find(x => !x.open);
  const falling = out.every((x, i) => !i || x.a <= out[i - 1].a + .5);
  ok(area, 'closing: the X turns back into the hamburger as the menu goes, and the page’s own takes over', out.length >= 3 && falling && last.a <= 6 && after && after.page === true, `${out.map(x => x.a).join(' ')}${after ? '' : ', still open'}`);
  xSteady(area, 'closing', f);
}

// ---------- The front page and the cover ----------
// The site preview's front page: each #name opens its site address (the navigation caught and answered 204), and a
// name it does not know opens the journey.
async function checkFront() {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } }), page = await ctx.newPage(), errors = [];
  page.on('pageerror', e => errors.push('uncaught: ' + e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  let to = null;
  await page.route(/\/site\//, r => { if (r.request().isNavigationRequest()) { to = r.request().url().replace(BASE, ''); return r.fulfill({ status: 204 }); } return r.continue(); });
  const go = async name => { to = null; await page.goto('about:blank'); await page.goto(BASE + (name ? '#' + name : ''), { waitUntil: 'load' }); for (let i = 0; i < 20 && to === null; i++) await page.waitForTimeout(50); return to; };
  const wrong = [];
  for (const [name, want] of Object.entries(ROUTES)) { const got = await go(name); if (got !== want) wrong.push(`#${name}: ${got} not ${want}`); }
  ok('cover', `the preview's front page opens the site address each of its ${Object.keys(ROUTES).length} #names stands for`, !wrong.length, wrong.join('; '));
  ok('cover', 'a #name it does not know opens the journey', (await go('nothing-here')) === ROUTES['']);
  ok('cover', 'the front page has no console errors', !errors.length, errors.slice(0, 3).join(' | '));
  await ctx.close();
}
async function checkCover() {
  await checkFront();
  for (const [w, h] of [[1440, 900], [390, 844], [320, 640]]) {
    const s = await open('__cover/', { w, h });
    await s.page.waitForTimeout(500);
    const sw = await s.page.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
    ok('cover', `no sideways scroll at ${w}`, sw[0] <= sw[1], sw.join(' <= '));
    const font = await s.page.evaluate(() => document.fonts.check('600 16px Outfit') && [...document.fonts].some(f => f.family.replace(/"/g, '') === 'Outfit' && f.status === 'loaded'));
    ok('cover', `Outfit loads from the cover’s own copy at ${w}`, font);
    await shot(s.page, `cover-${w}`);
    // The step control review: a picture per page at rest, with focus and on a phone, and a row per measure.
    const ctl = await s.page.evaluate(async () => {
      const a = [...document.querySelectorAll('.ctl-pics img')];
      for (const i of a) { i.loading = 'eager'; try { await i.decode(); } catch (_) {} }
      return { pics: a.length, shown: a.filter(i => i.naturalWidth > 0).length, rows: document.querySelectorAll('.ctl-t tbody tr').length, cols: document.querySelectorAll('.ctl-t thead th').length };
    });
    ok('cover', `the step control review shows its 9 pictures and 11 measures at ${w}`, ctl.pics === 9 && ctl.shown === 9 && ctl.rows === 11 && ctl.cols === 5, JSON.stringify(ctl));
    if (w === 1440) {
      // Into the site: the preview in a new tab, at the #name of the page or sketch (the front page's check above
      // opens each name). Not pressed here: the preview lives on claude.ai.
      const at = name => PREVIEW + (name ? '#' + name : '');
      const links = await s.page.evaluate(P => [...document.querySelectorAll('a')].filter(a => a.getAttribute('href').startsWith(P)).map(a => [a.textContent.trim().slice(0, 32), a.getAttribute('href'), a.target, a.rel]), PREVIEW);
      ok('cover', `its ${links.length} links into the site open the preview in a new tab`, links.length >= 13 && links.every(([, , t, r]) => t === '_blank' && /noopener/.test(r)), links.filter(([, , t, r]) => t !== '_blank' || !/noopener/.test(r)).map(x => x[0]).join(', '));
      for (const [text, name] of [['Open the site preview', ''], ['Open with draft marks', 'review']]) {
        const el = await visible(s.page, 'a.door', { text });
        ok('cover', `"${text}" opens the preview${name ? ` at #${name} (${ROUTES[name]})` : ', on the journey'}`, el && (await el.getAttribute('href')) === at(name));
      }
      const tiles = await s.page.$$('.tile');
      for (const [i, p] of build.pages.entries()) {
        const hrefs = await tiles[i].$$eval('a', as => as.map(a => a.getAttribute('href')));
        const want = [at(pageRoute(p)), at(pageRoute(p)), ...(cfg.pages[i].drafts ? [at(pageRoute(p, true))] : [])];
        ok('cover', `the ${p.name} tile opens ${ROUTES[pageRoute(p)]}${cfg.pages[i].drafts ? `, and with draft marks ${ROUTES[pageRoute(p, true)]}` : ''}`, hrefs.join('|') === want.join('|'), hrefs.join(' | '));
      }
      // The sketches: a picture of each, the two picked say so, each take opens where it is tried, and the pair picker.
      const imgs = await s.page.evaluate(async () => { const a = [...document.querySelectorAll('.pic img')]; for (const i of a) { i.loading = 'eager'; try { await i.decode(); } catch (_) {} } return a.map(i => i.naturalWidth > 0); });
      ok('cover', 'it shows a picture of every sketch', imgs.length === 8 && imgs.every(Boolean), `${imgs.filter(Boolean).length} of ${imgs.length}`);
      const picks = await s.page.$$eval('.take h4', hs => hs.filter(h => h.querySelector('.now')).map(h => h.textContent.trim()));
      const P = cfg.pick || {};
      ok('cover', `your picks are marked: Let’s chat ${String(P.talk).toUpperCase()} and the menu ${String(P.menu).toUpperCase()}`, picks.length === 2 && picks[0].startsWith(String(P.talk).toUpperCase()) && picks[1].startsWith(String(P.menu).toUpperCase()) && picks.every(t => /Your pick$/.test(t)), picks.join(' | '));
      const tries = await s.page.$$eval('.take .ways a', as => as.map(a => a.getAttribute('href')));
      ok('cover', 'each take opens the preview where it is tried', tries.join('|') === ['talk-a', 'talk-b', 'menu-a', 'menu-b'].map(at).join('|'), tries.join(' | '));
      await s.page.$eval('#mix', el => el.scrollIntoView({ block: 'center' })); await s.page.waitForTimeout(200);
      await clickHandle(s.page, await s.page.$('input[name=talk][value=b]'));
      await clickHandle(s.page, await s.page.$('input[name=menu][value=b]'));
      const pair = await s.page.$eval('#pair', a => a.getAttribute('href'));
      ok('cover', `the pair picker opens Case studies with both takes (#pair-b-b, ${ROUTES['pair-b-b']})`, pair === at('pair-b-b'), pair);
    }
    ok('cover', `no console errors at ${w}`, !s.errors.length, s.errors.slice(0, 3).join(' | '));
    await s.ctx.close();
  }
}

// ---------- The phone menu, in the take the site uses ----------
// Menu opens it; it lists the three pages with this one current; the way to Let's chat is in it (Contact in the
// stand-in, a Let's chat button in A, the address with Copy and LinkedIn in B); Escape closes it and gives focus
// back to Menu.
async function phoneMenu(s, area, here, root, { follow: go = ['Journey', '/site/'] } = {}) {
  const menu = await visible(s.page, '[data-stg-links] > *', { text: 'Menu' });
  if (!menu) { ok(area, 'Menu shows in the header', false, 'not visible'); return; }
  await clickHandle(s.page, menu); await s.page.waitForTimeout(700);
  const p = await panel(s.page), take = p.take;
  ok(area, `Menu opens the menu (take ${(take || '?').toUpperCase()}) as a modal dialog`, p.open && p.view === 'menu' && p.modal, JSON.stringify(p));
  const x = await xState(s.page);
  ok(area, 'the hamburger has turned into an X in its place, the page’s own hidden under it', xTurned(x), xSaid(x));
  await shot(s.page, `${area}-menu`);
  const items = await s.page.evaluate(() => [...document.getElementById('stg-panel').shadowRoot.querySelectorAll('nav a')].map(a => `${a.textContent.replace(/^0\d/, '')}${a.getAttribute('aria-current') ? '*' : ''}:${a.getAttribute('href') || ''}`));
  const want = [['Journey', ''], ['Case studies', 'case-studies/'], ['Work', 'work/']].map(([t, p]) => `${t}${t === here ? '*' : ''}:${root}${p}`).join('|');
  ok(area, `the menu lists Journey, Case studies, Work (${here} current)`, items.join('|') === want, items.join(' | '));
  const [word, expect] = go;
  const j = await s.page.evaluateHandle(word => [...document.getElementById('stg-panel').shadowRoot.querySelectorAll('nav a')].find(a => a.textContent.replace(/^0\d/, '') === word), word);
  ok(area, `menu ${word} opens ${expect}`, (await follow(s, j.asElement())) === expect);
  if (take === 'b') {
    const ct = await s.page.evaluate(() => { const r = document.getElementById('stg-panel').shadowRoot; return [!!r.querySelector('.ct .pill[data-act="copy"]'), (r.querySelector('.ct .addr') || {}).textContent, !!r.querySelector('.ct a[href*="linkedin"]')]; });
    ok(area, 'the menu holds the address with Copy, and LinkedIn', ct[0] && ADDR.test((ct[1] || '').trim()) && ct[2], `copy ${ct[0]}, address ${ADDR.test((ct[1] || '').trim())}, LinkedIn ${ct[2]}`);
    const li = await panelLinkedIn(s.page);
    ok(area, `the menu's LinkedIn reads ${LINKEDIN_SHORT} and leads to ${LINKEDIN} in a new tab`, isLinkedIn(li, LINKEDIN_SHORT), li.map(x => x.slice(0, 2).join(' ')).join(' | '));
    const cv = await panelResume(s.page);
    ok(area, 'the menu’s Resume sits beside LinkedIn and opens your resume (the PDF) in a new tab', isResume(cv, 'Resume') && cv[0][4] === ', PDF, opens in a new tab', cv.map(x => x.slice(0, 2).join(' ')).join(' | ') || 'none');
    const line = await s.page.evaluate(() => { const r = document.getElementById('stg-panel').shadowRoot, a = r.querySelector('.ct a[href*="linkedin"]'), b = r.querySelector('.ct a[href$=".pdf"]'); if (!a || !b) return null; const x = a.getBoundingClientRect(), y = b.getBoundingClientRect(); return [x.top, y.top, x.right, y.left, y.right, innerWidth]; });
    ok(area, 'LinkedIn and Resume share one line, inside the screen', !!line && Math.abs(line[0] - line[1]) < 0.5 && line[3] - line[2] >= 20 && line[4] <= line[5] - 16, line ? line.map(n => n.toFixed(1)).join(',') : 'none');
  } else {
    const c = await s.page.evaluateHandle(() => document.getElementById('stg-panel').shadowRoot.querySelector('[data-act="talk"]'));
    await clickHandle(s.page, c.asElement()); await s.page.waitForTimeout(500);
    ok(area, `menu ${take === 'a' ? 'Let’s chat' : 'Contact'} turns it into Let’s chat`, (await panel(s.page)).view === 'talk');
  }
  await s.page.keyboard.press('Escape'); await s.page.waitForTimeout(600);
  const y = await xState(s.page);
  ok(area, 'Escape closes it, the hamburger shows again and focus returns to it (Menu)', !(await panel(s.page)).open && y.page && y.page.shows && (await activeText(s.page)) === 'Menu', xSaid(y));
}

// ---------- Journey: the hero's header ----------
const heroLinks = page => page.evaluate(() => [...document.querySelectorAll('.hero-links > a, .hero-links > button')].map(a => { const r = a.getBoundingClientRect(); return { t: a.textContent.trim(), x: Math.round(r.left), y: Math.round(r.top), cy: Math.round(r.top + r.height / 2), w: Math.round(r.width), shown: r.width > 0, color: getComputedStyle(a).color, ty: parseFloat((/translateY\((-?[\d.]+)px\)/.exec(a.style.transform) || [0, 0])[1]) }; }));
async function heroReady(page) {
  await page.waitForFunction(() => { const h = document.querySelector('.hero'); const a = document.querySelector('.hero-links a'); return h && !h.classList.contains('is-loading') && a && !a.style.transform; }, null, { timeout: 30000 }).catch(() => {});
  await page.waitForTimeout(1200);
}
async function checkHero() {
  for (const [w, h, markX, markY, markH] of [[1440, 900, 64, 32, 44], [1024, 768, 40, 32, 44], [390, 844, 16, 16, 32]]) {
    const phone = w < 720;
    const s = await open('site/', { w, h, ctxOpts: { permissions: ['clipboard-read', 'clipboard-write'], ...(phone ? { isMobile: true, hasTouch: true } : {}) } });
    const area = `hero ${w}`;
    // The entrance: the added links rise with Case studies; on a phone Menu rises after Journey, from as far down.
    const trace = [];
    for (let t = 0; t < 9000; t += 80) {
      const l = await heroLinks(s.page).catch(() => []);
      if (l.length === 5) trace.push(l);
      await s.page.waitForTimeout(80);
    }
    const byText = (l, t) => l.find(x => x.t === t);
    if (!phone) {
      const rideTogether = trace.every(l => ['Work', 'Contact'].every(t => !byText(l, t).shown || !byText(l, 'Case studies').shown || byText(l, t).y === byText(l, 'Case studies').y || byText(l, t).y === byText(l, 'Journey').y));
      ok(area, 'during the entrance the added links rise with the hero’s own', trace.length > 20 && rideTogether, `${trace.length} samples`);
    } else {
      // Each rises from under the row by its own distance (the hamburger sits 0.8 px lower in the row than the word),
      // so Menu is behind when it has further left to go, as a share of its own distance.
      const both = trace.map(l => [byText(l, 'Journey').ty, byText(l, 'Menu').ty]);
      const rising = both.filter(([j, m]) => j > 0 || m > 0);
      const fromJ = Math.max(...both.map(b => b[0])), fromM = Math.max(...both.map(b => b[1]));
      const behind = fromJ > 0 && fromM > 0 && both.every(([j, m]) => m / fromM >= j / fromJ - 0.03);
      ok(area, 'during the entrance Menu rises after Journey, from as far down', trace.length > 20 && rising.length >= 3 && behind && Math.abs(fromJ - fromM) <= 1.5, `${trace.length} samples, ${rising.length} rising, from ${fromJ.toFixed(1)} and ${fromM.toFixed(1)} px`);
    }
    await heroReady(s.page);
    const links = await heroLinks(s.page);
    const shown = links.filter(l => l.shown);
    ok(area, `header reads ${phone ? 'Journey, Menu' : 'Journey, Case studies, Work, Contact'}`, shown.map(l => l.t).join(',') === (phone ? 'Journey,Menu' : 'Journey,Case studies,Work,Contact'), shown.map(l => l.t).join(','));
    ok(area, 'header words share one line', new Set(shown.map(l => l.cy)).size === 1, shown.map(l => l.cy).join(','));
    ok(area, 'Journey shows as the current page (red), the rest grey', shown.every(l => (l.t === 'Journey') === (l.color === 'rgb(240, 72, 79)')), shown.map(l => l.color).join(' '));
    const mk = await s.page.evaluate(() => { const r = document.querySelector('a.hero-mark').getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.height)]; });
    ok(area, `mark sits ${markX} in, ${markY} down, ${markH} tall`, mk.join() === [markX, markY, markH].join(), mk.join(','));
    await shot(s.page, `hero-${w}`);
    for (const [text, expect] of [['Case studies', '/site/case-studies/'], ['Work', '/site/work/'], ['Journey', '/site/']]) {
      const el = await visible(s.page, '.hero-links a', { text });
      if (!el) { ok(area, `${text} in the header`, phone && text !== 'Journey', 'not shown'); continue; }
      ok(area, `${text} opens ${expect}`, (await follow(s, el)) === expect);
    }
    ok(area, 'the mark opens the journey', (await follow(s, await s.page.$('a.hero-mark'))) === '/site/');
    if (!phone) {
      const contact = await visible(s.page, '.hero-links a', { text: 'Contact' });
      await checkPanel(s, contact, area, { underneath: () => s.page.evaluate(() => [scrollY, document.querySelector('.hero').className, document.documentElement.className]) });
    } else await phoneMenu(s, area, 'Journey', './', { follow: ['Work', '/site/work/'] });
    ok(area, 'no console errors', !s.errors.length, s.errors.slice(0, 3).join(' | '));
    await s.ctx.close();
  }
}

// ---------- The single header: the same place and look on the three pages ----------
// name, viewport, gutter, distance down, mark height, gap between words
const HEADER_SIZES = [
  ['1440', { width: 1440, height: 900 }, 64, 32, 44, 36],
  ['1024', { width: 1024, height: 768 }, 40, 32, 44, 36],
  ['1366x650', { width: 1366, height: 650 }, 64, 16, 32, 36],
  ['390', { width: 390, height: 844, isMobile: true, hasTouch: true }, 16, 16, 32, 20],
  ['844x390', { width: 844, height: 390, isMobile: true, hasTouch: true }, 40, 16, 32, 36],
];
const HEADER_PAGES = [['Journey', 'site/'], ['Case studies', 'site/case-studies/'], ['Work', 'site/work/']];
const headerOf = page => page.evaluate(() => {
  const r1 = n => Math.round(n * 10) / 10;
  const box = el => { const b = el.getBoundingClientRect(); return { l: r1(b.left), t: r1(b.top), r: r1(b.right), b: r1(b.bottom), h: r1(b.height) }; };
  const hit = (el, x, y) => { const h = document.elementFromPoint(x, y); return !!h && (h === el || el.contains(h)); };
  const head = [...document.querySelectorAll('[data-stg-head]')].find(h => { const b = h.getBoundingClientRect(); return b.width && b.bottom > 0 && b.top < innerHeight; });
  if (!head) return null;
  const mk = head.querySelector('[data-stg-mark]'), nav = head.querySelector('[data-stg-links]');
  const mb = mk.getBoundingClientRect();
  const items = [...nav.children].filter(el => el.getBoundingClientRect().width > 0).map(el => {
    const cs = getComputedStyle(el), o = el.getBoundingClientRect();
    // The word itself: its box less the tap padding the kit gives it (8 px above and below since build 45).
    const pt = parseFloat(cs.paddingTop) || 0, pb = parseFloat(cs.paddingBottom) || 0;
    const b = { left: o.left, right: o.right, top: o.top + pt, bottom: o.bottom - pb, width: o.width, height: o.height - pt - pb };
    const cx = b.left + b.width / 2, cy = b.top + b.height / 2;
    // A press just inside the press area above, below and to each side of the word lands on it.
    const hits = [hit(el, cx, b.top - 13), hit(el, cx, b.bottom + 13), hit(el, b.left - 6, cy), hit(el, b.right + 6, cy)];
    // The hamburger: its box, each line's place in it, and a press 44 px across (11 px past each side, 14 above and below).
    const bg = el.querySelector('.stg-burger'), gb = bg && bg.getBoundingClientRect();
    const burger = bg ? { box: box(bg), lines: [...bg.children].map(i => { const r = i.getBoundingClientRect(); return [r1(r.left - gb.left), r1(r.top - gb.top), r1(r.width), r1(r.height), getComputedStyle(i).backgroundColor].join(' '); }),
      reach: [hit(el, b.left - 11, cy), hit(el, b.right + 11, cy), hit(el, cx, b.top - 14), hit(el, cx, b.bottom + 14)], haspopup: el.getAttribute('aria-haspopup') } : null;
    return { t: el.textContent.trim(), cur: el.hasAttribute('aria-current'), box: { l: r1(b.left), t: r1(b.top), r: r1(b.right), b: r1(b.bottom), h: r1(b.height) }, padded: r1(o.height), burger, type: `${cs.fontFamily.split(',')[0].replace(/"/g, '')} ${cs.fontWeight} ${cs.fontSize} ${cs.letterSpacing} ${cs.textTransform} ${cs.textDecorationLine}`, color: cs.color, hits };
  });
  const mhits = [hit(mk, mb.left + mb.width / 2, mb.top - 5), hit(mk, mb.left + mb.width / 2, mb.bottom + 5), hit(mk, mb.left - 4, mb.top + mb.height / 2)];
  return { mark: box(mk), mhits, items, name: mk.getAttribute('aria-label'), nav: nav.getAttribute('aria-label'), vw: innerWidth };
});
// Into the map from the hero, then to its first stop: the Preview only switch stays hidden (as at launch), and no
// staging tab hangs anywhere (the cover has a link of its own).
async function mapClear(s, area, phone) {
  // On a first visit the hero's bottom row rises in last (below the window for a few seconds on a phone).
  await s.page.waitForFunction(() => { const b = document.querySelector('button.jm-start'), r = b && b.getBoundingClientRect(); return !!r && r.top >= 0 && r.bottom <= innerHeight; }, null, { timeout: 20000 }).catch(() => {});
  await s.page.waitForTimeout(1200);
  const start = await s.page.$('button.jm-start'), sb = start && await start.boundingBox();
  if (!sb) { ok(area, 'the map starts', false, 'no Start button'); return; }
  if (phone) await s.page.touchscreen.tap(sb.x + sb.width / 2, sb.y + sb.height / 2); else await s.page.mouse.click(sb.x + sb.width / 2, sb.y + sb.height / 2);
  const beat = want => s.page.waitForFunction(b => document.documentElement.dataset.beat === b, want, { timeout: 25000 }).then(() => true, () => false);
  const look = () => s.page.evaluate(() => { const r = document.querySelector('.jm-review'); return { tab: !!document.getElementById('stg-cover'), switch: !!r && getComputedStyle(r).display !== 'none' }; });
  const seen = [];
  if (await beat('map')) { await s.page.waitForTimeout(800); seen.push(['the overview', await look()]); }
  await s.page.keyboard.press('ArrowDown');
  if (await beat('laurier')) { await s.page.waitForTimeout(1200); seen.push(['the first stop', await look()]); }
  await shot(s.page, `${area.replace(/ /g, '-').toLowerCase()}-map`);
  ok(area, 'in the map the Preview only switch stays hidden, as at launch, and no staging tab hangs', seen.length === 2 && seen.every(([, l]) => !l.tab && !l.switch), seen.map(([n, l]) => `${n}: ${l.switch ? 'switch shows' : 'no switch'}${l.tab ? ', a tab' : ''}`).join('; ') || 'the map did not start');
}
async function checkHeader() {
  for (const [size, vp, G, T, M, GAP] of HEADER_SIZES) {
    const { width: w, height: h, ...rest } = vp;
    const phone = w < 720, seen = {};
    for (const [here, url] of HEADER_PAGES) {
      const area = `header ${size} ${here}`;
      const s = await open(url, { w, h, ctxOpts: rest });
      if (here === 'Journey') await heroReady(s.page); else await s.page.waitForTimeout(2200);
      const g = await headerOf(s.page);
      if (!g) { ok(area, 'a header on screen', false); await s.ctx.close(); continue; }
      seen[here] = g;
      await s.page.screenshot({ path: path.join(OUT, `header-${size}-${here.replace(' ', '-').toLowerCase()}.png`), clip: { x: 0, y: 0, width: w, height: Math.min(h, g.mark.b + 40) } });
      ok(area, `the mark sits ${G} in, ${T} down, ${M} tall`, near(g.mark.l, G, .2) && near(g.mark.t, T, .2) && near(g.mark.h, M, .2), `${g.mark.l},${g.mark.t} ${g.mark.h} tall`);
      const words = g.items.map(i => i.t).join(',');
      ok(area, `it reads ${phone ? `${here}, Menu` : 'Journey, Case studies, Work, Contact'}`, words === (phone ? `${here},Menu` : 'Journey,Case studies,Work,Contact'), words);
      const last = g.items[g.items.length - 1];
      ok(area, `the last word ends ${G} from the right edge`, last && near(g.vw - last.box.r, G, .2), last && `${(g.vw - last.box.r).toFixed(1)}`);
      const gaps = g.items.slice(1).map((it, i) => it.box.l - g.items[i].box.r);
      ok(area, `words ${GAP} px apart on one line, centred on the mark`, gaps.every(x => near(x, GAP, .2)) && g.items.every(i => near(i.box.t + i.box.h / 2, g.mark.t + g.mark.h / 2, .6)), `gaps ${gaps.map(x => x.toFixed(1)).join(',')}`);
      ok(area, 'Outfit 13 px, light, spaced capitals, no underline', g.items.every(i => i.type === 'Outfit 300 13px 1.56px uppercase none'), [...new Set(g.items.map(i => i.type))].join(' / '));
      ok(area, `${here} in red, the rest grey`, g.items.every(i => i.cur === (i.t === here) && i.color === (i.cur ? 'rgb(240, 72, 79)' : 'rgb(185, 180, 174)')), g.items.map(i => `${i.t} ${i.color}`).join(', '));
      ok(area, 'every word is at least 24 px tall with its tap padding, its letters where they were', g.items.every(i => i.padded >= 24), g.items.map(i => `${i.t} ${i.padded}`).join(', '));
      ok(area, 'every word and the mark take a finger-size press', g.items.every(i => i.hits.every(Boolean)) && g.mhits.every(Boolean), g.items.filter(i => !i.hits.every(Boolean)).map(i => `${i.t} ${i.hits}`).concat(g.mhits.every(Boolean) ? [] : [`mark ${g.mhits}`]).join('; '));
      ok(area, 'the mark is named for home and the links for the main menu', g.name === 'Danial Endrawes, home' && g.nav === 'Main', `${g.name} / ${g.nav}`);
      if (phone) {
        const m = g.items.find(i => i.t === 'Menu'), b = m && m.burger, grey = 'rgb(185, 180, 174)';
        const want = [`0 0.3 20 1.5 ${grey}`, `0 6.3 20 1.5 ${grey}`, `0 12.3 20 1.5 ${grey}`];
        ok(area, 'Menu is a hamburger: three 1.5 px grey lines, 6 px apart, in a 20 x 14 box, named Menu', b && near(b.box.r - b.box.l, 20, .05) && near(b.box.h, 14, .05) && b.lines.join('|') === want.join('|') && near(m.box.r, b.box.r, .05) && near(m.box.t, b.box.t, .05), b ? `${(b.box.r - b.box.l).toFixed(1)} x ${b.box.h}: ${b.lines.join(' | ')}` : 'no hamburger');
        ok(area, 'the hamburger takes a 44 px press and opens a dialog', b && b.reach.every(Boolean) && b.haspopup === 'dialog', b && `${b.reach} ${b.haspopup}`);
      }
      if (here === 'Work') {
        const top = await s.page.evaluate(() => document.getElementById('wk-winds').getBoundingClientRect().top);
        ok(area, 'the page starts at the top of the window', top === 0, String(top));
      }
      if (size === '1440') {
        // The pointer turns a grey word Paper and leaves the red one red; keyboard focus draws a red ring.
        const other = g.items.find(i => !i.cur), cur = g.items.find(i => i.cur);
        await s.page.mouse.move(other.box.l + 4, other.box.t + 6); await s.page.waitForTimeout(150);
        const hov = await s.page.evaluate(([x, y]) => getComputedStyle(document.elementFromPoint(x, y).closest('[data-stg-links] > *')).color, [other.box.l + 4, other.box.t + 6]);
        await s.page.mouse.move(cur.box.l + 4, cur.box.t + 6); await s.page.waitForTimeout(150);
        const hovCur = await s.page.evaluate(([x, y]) => getComputedStyle(document.elementFromPoint(x, y).closest('[data-stg-links] > *')).color, [cur.box.l + 4, cur.box.t + 6]);
        await s.page.mouse.move(w / 2, h - 10);
        ok(area, 'under the pointer a grey word turns Paper; the red one stays red', hov === 'rgb(247, 246, 243)' && hovCur === 'rgb(240, 72, 79)', `${hov} / ${hovCur}`);
        const ring = await s.page.evaluate(() => { const el = [...document.querySelectorAll('[data-stg-head] [data-stg-links] > *')].find(e => e.getBoundingClientRect().width && e.getBoundingClientRect().bottom > 0); el.focus(); const cs = getComputedStyle(el); const r = [el.matches(':focus-visible'), cs.outlineStyle, cs.outlineWidth, cs.outlineColor].join(' '); el.blur(); return r; });
        ok(area, 'keyboard focus draws a 2 px red ring', ring === 'true solid 2px rgb(240, 72, 79)', ring);
      }
      // The cover has a link of its own now: nothing of staging's hangs over the page.
      ok(area, 'no staging tab on the page', !(await s.page.evaluate(() => !!document.getElementById('stg-cover'))));
      if (here === 'Journey' && ['1440', '390', '844x390'].includes(size)) await mapClear(s, area, phone);
      ok(area, 'no console errors', !s.errors.length, s.errors.slice(0, 3).join(' | '));
      await s.ctx.close();
    }
    const pages = Object.values(seen);
    if (pages.length === 3) {
      const key = g => JSON.stringify([g.mark, g.items.filter(i => phone ? i.t === 'Menu' : true).map(i => [i.t, i.box])]);
      ok(`header ${size}`, 'the mark and the shared words sit in exactly the same boxes on all three pages', new Set(pages.map(key)).size === 1, pages.map(g => `${g.mark.l},${g.mark.t}`).join(' | '));
    }
  }
}

// ---------- Back on the journey from another page: no loader, no entrance (Dan, 12-03) ----------
// Every frame of the journey is written down from its first (an init script), so a loader or a hidden header that
// lasts one frame is caught. Pages are left by real presses; a first visit and a reload still play the loader.
const FRAMES = () => {
  if (!/\/site\/$/.test(location.pathname)) return;
  const start = () => {
    window.__frames = [];
    const rec = () => {
      const L = document.querySelector('.hero-loader'), m = document.querySelector('a.hero-mark'), say = document.querySelector('.hero-say');
      const nm = document.querySelector('.hero-name'), nr = nm && nm.getBoundingClientRect(), art = document.querySelector('.hero-art');
      const words = [...document.querySelectorAll('.hero-links > a, .hero-links > button')].filter(a => a.getBoundingClientRect().width);
      const lc = L && getComputedStyle(L);
      window.__frames.push({
        t: Math.round(performance.now()),
        loader: !!lc && lc.display !== 'none' && lc.visibility !== 'hidden' && +lc.opacity > 0.05,
        mark: m ? getComputedStyle(m).visibility === 'visible' : null,
        words: words.length ? words.every(a => getComputedStyle(a).visibility === 'visible' && !/translate/.test(a.style.transform)) : null,
        say: say ? +getComputedStyle(say).opacity : null,
        // Where the name sits (a move at ready would show here) and how far the art has faded in.
        name: nr && nr.width ? [Math.round(nr.left * 10) / 10, Math.round(nr.top * 10) / 10] : null,
        art: art ? +getComputedStyle(art).opacity : null,
        loading: window.__hero ? window.__hero.loading : null, entering: window.__hero ? !!window.__hero.entering : null,
      });
      if (window.__frames.length < 900) requestAnimationFrame(rec);
    };
    requestAnimationFrame(rec);
  };
  start();
  // Brought back from the back/forward cache: the same document, shown again as it was left.
  addEventListener('pageshow', e => { if (e.persisted) { window.__bf = true; start(); } });
};
async function journeyBack(s, area, how, press, same = false) {
  s.nav.on = false;
  // Pressed on the journey itself, the address stays; wait for the new page instead.
  if (same) await Promise.all([s.page.waitForNavigation({ waitUntil: 'commit', timeout: 20000 }).catch(() => {}), press()]);
  else await press();
  await s.page.waitForURL(u => new URL(u).pathname === '/site/', { timeout: 20000 }).catch(() => {});
  await s.page.waitForFunction(() => window.__ready === true && window.__hero && !window.__hero.loading, null, { timeout: 30000 }).catch(() => {});
  // In a headless browser the fade lands late: its software compositing reads the hero's WebGL canvas (.hero-art) back
  // from the GPU right after ready, two blocked commits of about 0.6 to 1 s (map thread's trace, 12-06; builds 21 and
  // 22 alike, not the page). So wait for the words and the picture to finish fading in, up to 5 s, rather than a fixed time.
  await s.page.waitForFunction(() => [document.querySelector('.hero-say'), document.querySelector('.hero-art')].every(e => !!e && +getComputedStyle(e).opacity === 1), null, { timeout: 5000 }).catch(() => {});
  await s.page.waitForTimeout(300);
  const f = await s.page.evaluate(() => window.__frames || []), st = await s.page.evaluate(() => [window.__staging && window.__staging.back, !!window.__bf, window.__hero && window.__hero.loading, window.__hero && window.__hero.entering]);
  const withMark = f.filter(x => x.mark !== null), withWords = f.filter(x => x.words !== null), end = f[f.length - 1] || {};
  ok(area, `${how}: the journey never shows its loader`, f.length > 20 && !f.some(x => x.loader), `${f.filter(x => x.loader).length} of ${f.length} frames${st[1] ? ', from the back/forward cache' : ''}`);
  ok(area, `${how}: the mark and the header words are there from the first frame, still`, withMark.length > 20 && withMark.every(x => x.mark) && withWords.every(x => x.words), `${withMark.filter(x => !x.mark).length} frames without the mark, ${withWords.filter(x => !x.words).length} without the words`);
  ok(area, `${how}: no entrance, the hero ready and its words faded in`, st[2] === false && !st[3] && end.say === 1 && (st[0] === true || st[1]), `back ${st[0]}, loading ${st[2]}, entering ${st[3]}, words ${end.say}`);
  // The jury's second look at build 50, item 2: the name, the intro and the crafts show with the first frame that has
  // the hero (or the next two, while the map measures them) and never hide or move after; only the picture waits, unseen
  // until the hero is ready, then fades in under them.
  const withSay = f.filter(x => x.say !== null), firstOn = withSay.findIndex(x => x.say >= 0.99);
  const shown = firstOn < 0 ? [] : withSay.slice(firstOn).filter(x => x.name), p0 = shown.length ? shown[0].name : null;
  const moved = p0 ? Math.max(...shown.map(x => Math.max(Math.abs(x.name[0] - p0[0]), Math.abs(x.name[1] - p0[1])))) : null;
  const hidAfter = firstOn < 0 ? 0 : withSay.slice(firstOn).filter(x => x.say < 0.99).length;
  ok(area, `${how}: the name and the words show with the hero’s first frame and never hide or move; only the picture waits, then fades in`,
    firstOn >= 0 && firstOn <= 2 && !hidAfter && moved !== null && moved <= 0.5 && end.art === 1 && (st[1] || withSay[0].art === 0),
    `shown at the hero’s frame ${firstOn} of ${withSay.length}, hidden ${hidAfter} frames after, moved ${moved} px, picture ${withSay.length ? withSay[0].art : '-'} at first, ${end.art} at the end${st[1] ? ', from the back/forward cache' : ''}`);
  await shot(s.page, `${area.replace(/ /g, '-')}-${how.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '')}`);
}
async function checkBack() {
  // Opening the preview: its front page hands over to the journey at once, which plays its loader as on a first
  // visit, and leaves no entry of its own (Back never lands on it).
  {
    const s = await open('', { w: 1440, h: 900, init: FRAMES });
    const landed = await s.page.waitForURL(u => new URL(u).pathname === '/site/', { timeout: 20000 }).then(() => true, () => false);
    await s.page.waitForFunction(() => window.__ready === true, null, { timeout: 30000 }).catch(() => {});
    const f = await s.page.evaluate(() => window.__frames || []), st = await s.page.evaluate(() => [window.__staging && window.__staging.back, navigation.entries().map(e => new URL(e.url).pathname)]);
    ok('back front', 'opening the preview lands on the journey', landed, s.page.url().replace(BASE, '/'));
    ok('back front', 'the journey plays its loading animation, as on a first visit', f.some(x => x.loader && x.loading === true) && st[0] === false, `${f.filter(x => x.loader).length} of ${f.length} frames, back ${st[0]}`);
    ok('back front', 'the front page leaves no entry in the history, so Back never lands on it', st[1].join() === '/site/', `entries ${st[1].join(', ')}`);
    ok('back front', 'no console errors', !s.errors.length, s.errors.slice(0, 3).join(' | '));
    await s.ctx.close();
  }
  for (const [size, vp] of [['1440', { width: 1440, height: 900 }], ['390', { width: 390, height: 844, isMobile: true, hasTouch: true }]]) {
    const { width: w, height: h, ...rest } = vp, phone = w < 720, area = `back ${size}`;
    const s = await open('site/', { w, h, ctxOpts: rest, init: FRAMES });
    await s.page.waitForFunction(() => window.__ready === true, null, { timeout: 30000 }).catch(() => {});
    const first = await s.page.evaluate(() => window.__frames || []);
    ok(area, 'a first visit plays the loading animation', first.some(x => x.loader && x.loading === true) && !(await s.page.evaluate(() => window.__staging.back)), `${first.filter(x => x.loader).length} of ${first.length} frames`);
    await heroReady(s.page);
    // Leave by a press: the header on a laptop, the menu on a phone.
    const go = async word => {
      if (!phone) { const el = await visible(s.page, '[data-stg-head] [data-stg-links] > a', { text: word }); return el && clickHandle(s.page, el); }
      const menu = await visible(s.page, '[data-stg-head] [data-stg-links] > button', { text: 'Menu' });
      if (!menu) return false;
      await clickHandle(s.page, menu); await s.page.waitForTimeout(700);
      const a = await s.page.evaluateHandle(w => [...document.getElementById('stg-panel').shadowRoot.querySelectorAll('nav a')].find(a => a.textContent.replace(/^0\d/, '') === w), word);
      return a.asElement() && clickHandle(s.page, a.asElement());
    };
    const leave = async (word, path) => { await go(word); await s.page.waitForURL(u => new URL(u).pathname === path, { timeout: 20000 }).catch(() => {}); await s.page.waitForTimeout(2500); };
    // On the journey itself, Journey (and the mark) start it over: no loader either, and no new entry (Dan, 12-06).
    const entries = () => s.page.evaluate(() => navigation.entries().map(e => new URL(e.url).pathname).join(' '));
    const onJourney = async (how, press) => {
      const before = await entries();
      await journeyBack(s, area, how, press, true);
      const after = await entries();
      ok(area, `${how}: the history gains no entry`, after === before, `before ${before}, after ${after}`);
      await heroReady(s.page);
    };
    await onJourney(phone ? 'Menu Journey, on the journey' : 'Header Journey, on the journey', () => go('Journey'));
    if (!phone) await onJourney('The mark, on the journey', async () => clickHandle(s.page, await visible(s.page, '[data-stg-head] [data-stg-mark]')));
    await leave('Case studies', '/site/case-studies/');
    await journeyBack(s, area, phone ? 'Menu Journey' : 'Header Journey', () => go('Journey'));
    if (!phone) {
      await leave('Work', '/site/work/');
      await journeyBack(s, area, 'The mark', async () => clickHandle(s.page, await visible(s.page, '[data-stg-head] [data-stg-mark]')));
      await leave('Case studies', '/site/case-studies/');
      await journeyBack(s, area, 'Back', () => s.page.goBack({ waitUntil: 'commit' }));
    }
    await s.page.reload({ waitUntil: 'commit' });
    await s.page.waitForFunction(() => window.__ready === true, null, { timeout: 30000 }).catch(() => {});
    const again = await s.page.evaluate(() => window.__frames || []);
    ok(area, 'a reload plays the loading animation again', again.some(x => x.loader && x.loading === true) && !(await s.page.evaluate(() => window.__staging.back)), `${again.filter(x => x.loader).length} of ${again.length} frames`);
    ok(area, 'no console errors', !s.errors.length, s.errors.slice(0, 3).join(' | '));
    await s.ctx.close();
  }
  await checkBackViewer();
}
// The same ways back, served as the artifact viewer serves the preview: with no-referrer, a page sees neither the
// referrer nor the Navigation API's from.url (Dan, 12-07: "the journey still replays the intro"). Opening the preview
// through its front page still plays the loader, the first time and again in the same tab.
async function checkBackViewer() {
  const area = 'back viewer';
  const s = await open('', { w: 1440, h: 900, init: FRAMES, base: VIEWER });
  const landed = await s.page.waitForURL(u => new URL(u).pathname === '/site/', { timeout: 20000 }).then(() => true, () => false);
  await s.page.waitForFunction(() => window.__ready === true, null, { timeout: 30000 }).catch(() => {});
  const first = await s.page.evaluate(() => window.__frames || []);
  ok(area, 'opening the preview plays the loading animation', landed && first.some(x => x.loader && x.loading === true) && !(await s.page.evaluate(() => window.__staging.back)), `${first.filter(x => x.loader).length} of ${first.length} frames`);
  await heroReady(s.page);
  const header = async word => { const el = await visible(s.page, '[data-stg-head] [data-stg-links] > a', { text: word }); return el && clickHandle(s.page, el); };
  const leave = async (word, path) => { await header(word); await s.page.waitForURL(u => new URL(u).pathname === path, { timeout: 20000 }).catch(() => {}); await s.page.waitForTimeout(2500); };
  const mark = async () => clickHandle(s.page, await visible(s.page, '[data-stg-head] [data-stg-mark]'));
  await leave('Case studies', '/site/case-studies/');
  await journeyBack(s, area, 'Header Journey', () => header('Journey'));
  const hidden = await s.page.evaluate(() => [document.referrer, navigation.activation && navigation.activation.from ? navigation.activation.from.url : 'none']);
  ok(area, 'the journey cannot see where it came from, as in the viewer', hidden[0] === '' && hidden[1] === null, `referrer "${hidden[0]}", from.url ${hidden[1]}`);
  await heroReady(s.page);
  await leave('Work', '/site/work/');
  await journeyBack(s, area, 'The mark', mark);
  await heroReady(s.page);
  await leave('Case studies', '/site/case-studies/');
  await journeyBack(s, area, 'Back', () => s.page.goBack({ waitUntil: 'commit' }));
  await heroReady(s.page);
  await journeyBack(s, area, 'The mark, on the journey', mark, true);
  await s.page.reload({ waitUntil: 'commit' });
  await s.page.waitForFunction(() => window.__ready === true, null, { timeout: 30000 }).catch(() => {});
  const again = await s.page.evaluate(() => window.__frames || []);
  ok(area, 'a reload plays the loading animation again', again.some(x => x.loader && x.loading === true) && !(await s.page.evaluate(() => window.__staging.back)), `${again.filter(x => x.loader).length} of ${again.length} frames`);
  await s.page.goto(VIEWER, { waitUntil: 'load' });
  await s.page.waitForURL(u => new URL(u).pathname === '/site/', { timeout: 20000 }).catch(() => {});
  await s.page.waitForFunction(() => window.__ready === true, null, { timeout: 30000 }).catch(() => {});
  const reopened = await s.page.evaluate(() => window.__frames || []);
  ok(area, 'opening the preview again in the same tab plays the loading animation again', reopened.some(x => x.loader && x.loading === true) && !(await s.page.evaluate(() => window.__staging.back)), `${reopened.filter(x => x.loader).length} of ${reopened.length} frames`);
  ok(area, 'no console errors', !s.errors.length, s.errors.slice(0, 3).join(' | '));
  await s.ctx.close();
}

// ---------- Journey: the map's hand-offs ----------
const STOP_TARGETS = { laurier: null, hmc1: ['See it in Work', '/site/work/#screen/sdu-1'], mohawk: ['See it in Work', '/site/work/#screen/spill-the-beans-1'], hmc2: ['See the case study', '/site/case-studies/#hmc-report'], interkom: ['See it in Work', '/site/work/#print/melanoma-1'], lennard: ['See the case study', '/site/case-studies/#spadina'] };
const CHEST_TARGETS = { Laurier: '/site/case-studies/#buildings', 'HMC Connections': '/site/work/#print/micromobility-1', 'HMC, again': '/site/work/#screen/hmc-antiracism-1', Interkom: '/site/work/#print/bosch-1', Lennard: '/site/work/#print/1king-1' };
// The map's hook on the open chest popup (bf8be99 on), by the stop the chest is buried near.
const CHEST_IDS = { Laurier: 'hoard-laurier', 'HMC Connections': 'hoard-hmc1', 'HMC, again': 'hoard-hmc2', Interkom: 'hoard-interkom', Lennard: 'hoard-lennard' };
async function checkMap() {
  const s = await open('site/?t', { w: 1440, h: 900, ctxOpts: { permissions: ['clipboard-read', 'clipboard-write'] } });
  const { page } = s, area = 'map';
  await page.waitForTimeout(2500);
  await clickHandle(page, await page.$('button.jm-start'));
  await page.waitForTimeout(1500);
  const done = new Set(), chests = new Set();
  const stopNow = () => page.evaluate(() => {
    for (const h of document.querySelectorAll('.c-card h2.c-h')) { const r = h.getBoundingClientRect(); let op = 1; for (let e = h; e; e = e.parentElement) op *= +getComputedStyle(e).opacity; if (r.width && r.top > 0 && r.bottom < innerHeight && op > 0.9) return h.id.slice(2); }
    return '';
  });
  // Any chest on screen that is not open yet: close a card that covers it, dig three times, open it, follow its button.
  // Its label reads "A scratch in the ground near <stop>. <hint>", the hint changing as it is dug and opened.
  const hoardSel = '[aria-label^="A scratch in the ground near"]';
  const tries = {};
  const tryChests = async () => {
    // A stop's card can cover its chest: close it first.
    const close = await visible(page, 'button.c-close');
    if (close) { await clickHandle(page, close); await page.waitForTimeout(900); }
    const list = await page.evaluate(sel => [...document.querySelectorAll(sel)].map(g => {
      const r = g.getBoundingClientRect();
      return { name: g.getAttribute('aria-label').split('. ')[0].replace(/^A scratch in the ground near /, ''), on: r.width > 0 && r.top > 40 && r.bottom < innerHeight - 140 && r.left > 0 && r.right < innerWidth };
    }), hoardSel);
    for (const { name } of list.filter(x => x.on && !chests.has(x.name) && CHEST_TARGETS[x.name])) {
      const hoard = await page.evaluateHandle(([sel, n]) => [...document.querySelectorAll(sel)].find(g => g.getAttribute('aria-label').split('. ')[0].endsWith(' ' + n)), [hoardSel, name]).then(h => h.asElement());
      for (let i = 0; i < 7; i++) {
        if (await visible(page, 'button.pop-link')) break;
        const c = await center(page, hoard); if (!c) break;
        const covered = await page.evaluate(([x, y, sel]) => { const hit = document.elementFromPoint(x, y); return !(hit && hit.closest(sel)); }, [c[0], c[1], hoardSel]);
        if (covered) { const close = await visible(page, 'button.c-close'); if (close) { await clickHandle(page, close); await page.waitForTimeout(800); continue; } }
        await page.mouse.click(c[0], c[1]); await page.waitForTimeout(900);
      }
      const pop = await visible(page, 'button.pop-link');
      if (!pop) { tries[name] = await hoard.getAttribute('aria-label'); continue; }
      chests.add(name);
      // Its piece: a picture from media/ beside the page (loaded on open) or a drawn one, never "Piece to come".
      await page.waitForFunction(b => { const p = b.closest('[data-chest]') || b.parentElement, i = p.querySelector('img'); return !i || (i.complete && i.naturalWidth > 0); }, pop, { timeout: 5000 }).catch(() => {});
      const piece = await pop.evaluate(b => { const p = b.closest('[data-chest]'), q = p || b.parentElement, i = q.querySelector('img'); return { hook: p ? p.dataset.chest : '', empty: !!q.querySelector('.piece-empty'), img: i ? `${(i.getAttribute('src') || '').split('/').pop()} ${i.naturalWidth}x${i.naturalHeight}` : 'drawn', loaded: !i || i.naturalWidth > 0 }; });
      ok(area, `${name} chest popup carries the map’s hook, data-chest="${CHEST_IDS[name]}"`, piece.hook === CHEST_IDS[name], piece.hook || 'none');
      ok(area, `${name} chest shows its piece`, !piece.empty && piece.loaded, piece.img);
      await shot(page, `map-chest-${name.replace(/\W+/g, '-').toLowerCase()}`);
      const label = (await pop.textContent()).trim(), expect = CHEST_TARGETS[name], words = expect.includes('case') ? 'See the case study' : 'See it in Work';
      ok(area, `${name} chest button says "${words}"`, label === words, label);
      ok(area, `${name} chest opens ${expect}`, (await follow(s, pop)) === expect);
      // Back to the trail, where stepping goes on.
      await page.keyboard.press('Escape'); await page.waitForTimeout(600);
      const left = await page.evaluate(() => [...document.querySelectorAll('[data-chest]')].map(e => e.dataset.chest).join(','));
      ok(area, `${name} chest closed takes its hook off`, !left, left);
      const back = await visible(page, 'button', { text: 'Back to the trail' });
      if (back) { await clickHandle(page, back); await page.waitForTimeout(1200); }
    }
  };
  let atEnd = false;
  for (let step = 0; step < 45 && !(done.size === 6 && chests.size === 5) && !atEnd; step++) {
    await page.keyboard.press('ArrowDown');
    await page.waitForTimeout(2600);
    atEnd = !!(await visible(page, 'button.ft-talk'));
    const stop = await stopNow();
    if (stop && !done.has(stop)) {
      done.add(stop);
      await shot(page, `map-${stop}`);
      const t = STOP_TARGETS[stop];
      const card = await page.evaluateHandle(id => document.getElementById('h-' + id).closest('.c-card'), stop);
      const btn = await card.asElement().$('button.c-btn');
      const shownBtn = await btn.evaluate(b => b.offsetParent !== null && getComputedStyle(b).display !== 'none');
      if (!t) ok(area, `${stop} card has no button`, !shownBtn);
      else {
        const label = (await btn.textContent()).trim();
        ok(area, `${stop} card button says "${t[0]}"`, label === t[0], label);
        ok(area, `${stop} card button opens ${t[1]}`, (await follow(s, btn)) === t[1]);
      }
    }
    // Chests are tried where a stop's card is up (the trail has started there), and on every step after the last stop.
    if (!atEnd && (stop || done.has('lennard'))) await tryChests();
  }
  ok(area, 'reached every stop with a card', done.size === 6, [...done].join(','));
  ok(area, 'opened every chest', chests.size === 5, ([...chests].join(', ') || 'none') + (Object.keys(tries).length ? ` | last hint where one stayed shut: ${JSON.stringify(tries)}` : ''));
  // The end: step on until the footer shows.
  let talk = atEnd ? await visible(page, 'button.ft-talk') : null;
  for (let i = 0; i < 20 && !talk; i++) { await page.keyboard.press('ArrowDown'); await page.waitForTimeout(2200); talk = await visible(page, 'button.ft-talk'); }
  ok(area, 'the journey’s end shows its footer', !!talk);
  if (talk) {
    await page.waitForTimeout(1500);
    await shot(page, 'map-end');
    for (const [text, expect] of [['Case studies', '/site/case-studies/'], ['Work', '/site/work/']]) {
      const el = await visible(page, '.ft-big .ft-link', { text });
      ok(area, `end ${text} opens ${expect}`, el && (await follow(s, el)) === expect);
    }
    const li = await visible(page, '.ft-small .ft-link', { text: 'LinkedIn' });
    s.outward.length = 0;
    if (li) await clickHandle(page, li);
    await page.waitForTimeout(800);
    ok(area, 'end LinkedIn opens the profile in a new tab, the map staying put', s.outward.some(u => u === LINKEDIN) && !!(await visible(page, 'button.ft-talk')), s.outward.join(' ') || 'nothing opened');
    const cvEnd = await visible(page, '.ft-small .ft-link', { text: 'Resume' });
    s.outward.length = 0;
    if (cvEnd) await clickHandle(page, cvEnd);
    await page.waitForTimeout(800);
    ok(area, 'end Resume opens your resume (the PDF) in a new tab, the map staying put', !!cvEnd && s.outward.some(u => u === RESUME_URL) && !!(await visible(page, 'button.ft-talk')), s.outward.join(' ') || (cvEnd ? 'nothing opened' : 'no Resume link'));
    const email = await visible(page, '.ft-small .ft-link', { text: 'Email' });
    if (email) { await clickHandle(page, email); await page.waitForTimeout(400); const p = await panel(page); ok(area, 'end Email opens the Let’s chat panel', p.open && p.view === 'talk'); await page.keyboard.press('Escape'); await page.waitForTimeout(300); }
    talk = await visible(page, 'button.ft-talk');
    // At the end, only keys that step back could move the map; the footer would fade if one got through.
    const endState = () => page.evaluate(() => { const t = document.querySelector('button.ft-talk'); let op = 1; for (let e = t; e; e = e.parentElement) op *= +getComputedStyle(e).opacity; return [document.documentElement.className, getComputedStyle(t).visibility, op > 0.5]; });
    await checkPanel(s, talk, 'map end', { underneath: endState, keys: ['ArrowUp', 'PageUp', 'ArrowLeft', 'Home', 'Shift+Space', 'Backspace'] });
  }
  ok(area, 'no console errors', !s.errors.length, s.errors.slice(0, 3).join(' | '));
  await s.ctx.close();
}

// ---------- The journey's minimap ----------
// Its view box (four strips; since the map's 2bfb08a each is one screen pixel thick, with its edges on whole screen
// pixels, so a side sits within half a screen pixel of the exact view) on every frame through the steps: a closed rectangle inside the minimap, on the part of the map the window shows (the
// window's view clipped to the map's area), measured from the coast as the map draws it. Dan's PC is 1920 wide at 2x.
const STOPS = ['laurier', 'hmc1', 'mohawk', 'hmc2', 'interkom', 'lennard'];
function miniSampler() {
  window.__stgMini = [];
  const coast = document.querySelector('#b-coast path'), bb = coast.getBBox();
  const mini = document.getElementById('mini'), svg = mini.querySelector('svg'), over = mini.querySelector('.mm-over');
  const tick = () => {
    if (getComputedStyle(mini).display !== 'none' && +getComputedStyle(mini).opacity > 0.01) {
      const r = coast.getBoundingClientRect(), a = r.width / bb.width, e = r.left - bb.x * a, f = r.top - bb.y * a;
      const cs = getComputedStyle(svg), W = parseFloat(cs.width), H = parseFloat(cs.height), k = Math.min(W / 600, H / 900), ox = (W - 600 * k) / 2, oy = (H - 900 * k) / 2;
      const v = [ox + k * (-e / a), oy + k * (-f / a), ox + k * ((innerWidth - e) / a), oy + k * ((innerHeight - f) / a)];
      const want = [Math.max(ox + .5, v[0]), Math.max(oy + .5, v[1]), Math.min(ox + 600 * k - .5, v[2]), Math.min(oy + 900 * k - .5, v[3])];
      const o = over.getBoundingClientRect(), [top, bottom, left, right] = [...mini.querySelectorAll('.mm-edge')].map(el => el.getBoundingClientRect());
      const drawn = [left.left + left.width / 2 - o.left, top.top + top.height / 2 - o.top, right.left + right.width / 2 - o.left, bottom.top + bottom.height / 2 - o.top];
      const inside = [top, bottom, left, right].every(q => q.width > 0 && q.height > 0 && q.left >= o.left - .01 && q.right <= o.right + .01 && q.top >= o.top - .01 && q.bottom <= o.bottom + .01);
      const near = (x, y) => Math.abs(x - y) < .01;
      const meet = near(top.left, left.left) && near(top.right, right.right) && near(bottom.left, left.left) && near(bottom.right, right.right) && near(left.top, top.bottom) && near(left.bottom, bottom.top) && near(right.top, top.bottom) && near(right.bottom, bottom.top);
      window.__stgMini.push({ inside, meet, off: Math.max(...drawn.map((d, i) => Math.abs(d - want[i]))), past: v[0] < want[0] - .01 || v[1] < want[1] - .01 || v[2] > want[2] + .01 || v[3] > want[3] + .01 });
    }
    if (window.__stgMini.length < 20000) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
async function checkMini() {
  const area = 'mini';
  for (const [w, h, dpr] of [[1920, 890, 2], [1440, 900, 1]]) {
    const s = await open('site/?t', { w, h, ctxOpts: { deviceScaleFactor: dpr } }), { page } = s, size = `${w}x${h} at ${dpr}x`;
    await page.waitForTimeout(2500);
    await clickHandle(page, await page.$('button.jm-start'));
    await page.waitForFunction(() => document.documentElement.dataset.beat === 'map', null, { timeout: 25000 }).catch(() => {});
    await page.waitForTimeout(2000);
    await page.evaluate(`(${miniSampler})()`);
    const seen = [];
    for (let i = 0; i < 16 && !seen.includes('x'); i++) {
      // Since c5e1236 a press during a move is ignored (Dan, 12-06), so each press waits for the move to end.
      const was = await page.evaluate(() => document.documentElement.dataset.beat || '');
      await page.keyboard.press('ArrowDown');
      await page.waitForFunction(was => { const b = document.documentElement.dataset.beat; return !!b && b !== was; }, was, { timeout: 12000 }).catch(() => {});
      await page.waitForTimeout(400);
      const beat = await page.evaluate(() => document.documentElement.dataset.beat);
      if (beat && !seen.includes(beat)) {
        seen.push(beat);
        const box = beat === 'laurier' && await page.evaluate(() => { const r = document.getElementById('mini').getBoundingClientRect(); return { x: r.left - 4, y: r.top - 4, width: r.width + 8, height: r.height + 8 }; });
        if (box) await page.screenshot({ path: path.join(OUT, `mini-laurier-${w}.png`), clip: box });
      }
    }
    const log = await page.evaluate(() => window.__stgMini), open_ = log.filter(r => !r.inside || !r.meet), worst = log.reduce((m, r) => Math.max(m, r.off), 0);
    ok(area, `${size}: the minimap's box is a closed rectangle inside it on every frame through the six stops`, log.length > 100 && !open_.length && STOPS.every(t => seen.includes(t)), `${log.length} frames, ${open_.length} open; stops reached: ${seen.join(' ')}`);
    ok(area, `${size}: the box sits on the part of the map the window shows, within half a screen pixel`, log.length > 100 && worst <= 0.5 / dpr + 0.02, `worst ${worst.toFixed(3)} px off; the view ran past the map's edge in ${log.filter(r => r.past).length} frames`);
    ok(area, `${size}: no console errors`, !s.errors.length, s.errors.slice(0, 3).join(' | '));
    await s.ctx.close();
  }
}

// ---------- Case studies ----------
// Each box less its padding top and bottom: staging pads the header's words for a bigger press area without moving their
// letters (the jury's fix 9), and the page's own words carry none.
async function headerRects(page, sel) {
  return page.evaluate(sel => [...document.querySelectorAll(sel)].filter(e => e.getBoundingClientRect().width).map(e => {
    const r = e.getBoundingClientRect(), cs = getComputedStyle(e), pt = parseFloat(cs.paddingTop) || 0, pb = parseFloat(cs.paddingBottom) || 0;
    return `${e.textContent.trim() || 'mark'}@${Math.round(r.left)},${Math.round(r.top + pt)},${Math.round(r.width)}x${Math.round(r.height - pt - pb)}`;
  }), sel);
}
// On a phone Menu is a hamburger (Dan, 12-03): 20 x 14, its right edge and centre line where the word's were, and the
// page's name moves right by the width the word gave up. Boxes are whole pixels, so each may be 1 off.
const boxesOf = list => list.map(x => { const [n, r] = x.split('@'); const [l, t, wh] = r.split(','); const [w, h] = wh.split('x').map(Number); return { n, l: +l, t: +t, w, h }; });
const asBurger = p => {
  const m = p.find(x => x.n === 'Menu');
  if (!m) return p;
  return p.map(x => x === m ? { n: 'Menu', l: m.l + m.w - 20, t: Math.round(m.t + m.h / 2 - 7), w: 20, h: 14 } : x.n !== 'mark' && x.l < m.l ? { ...x, l: x.l + m.w - 20 } : x);
};
const sameBoxes = (a, b) => a.length === b.length && a.every((x, i) => x.n === b[i].n && ['l', 't', 'w', 'h'].every(k => Math.abs(x[k] - b[i][k]) <= 1));
async function checkCases() {
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const area = `cases ${w}`;
    const orig = await open('site/case-studies/__orig.html', { w, h });
    await orig.page.waitForTimeout(1500);
    const before = await headerRects(orig.page, '.hdr .hdr-mark, .hdr-links > *');
    await orig.ctx.close();
    const s = await open('site/case-studies/', { w, h, ctxOpts: { permissions: ['clipboard-read', 'clipboard-write'] } });
    await s.page.waitForTimeout(1500);
    const after = await headerRects(s.page, '.hdr .hdr-mark, .hdr-links > *');
    if (w >= 720) ok(area, 'header looks exactly as before (same boxes)', JSON.stringify(before) === JSON.stringify(after), `${before.join(' ')} | ${after.join(' ')}`);
    else ok(area, 'header looks as before, Menu now the hamburger: its right edge and line, the page name moving up to it', sameBoxes(asBurger(boxesOf(before)), boxesOf(after)), `${before.join(' ')} | ${after.join(' ')}`);
    await shot(s.page, `cases-${w}`);
    const targets = w >= 720 ? [['Journey', '/site/'], ['Case studies', '/site/case-studies/'], ['Work', '/site/work/']] : [];
    for (const [text, expect] of targets) {
      const el = await visible(s.page, '.hdr-links > *', { text });
      ok(area, `header ${text} opens ${expect}`, el && (await follow(s, el)) === expect);
    }
    ok(area, 'the mark opens the journey', (await follow(s, await visible(s.page, '.hdr-mark'))) === '/site/');
    if (w >= 720) {
      await checkPanel(s, await visible(s.page, '.hdr-links > *', { text: 'Contact' }), area, { underneath: () => s.page.evaluate(() => [scrollX, scrollY, location.hash]) });
    } else await phoneMenu(s, area, 'Case studies', '../');
    // Bedrock's stubs, at the bottom of the trench.
    const stubs = await s.page.$$('button.a-stub');
    if (stubs.length) {
      await stubs[0].evaluate(b => b.scrollIntoView({ block: 'center' })); await s.page.waitForTimeout(800);
      const work = await visible(s.page, 'button.a-stub', { text: 'Work' });
      ok(area, 'bedrock Work opens /site/work/', work && (await follow(s, work)) === '/site/work/');
      const talk = await visible(s.page, 'button.a-stub', { text: 'Let' });
      if (talk) { await clickHandle(s.page, talk); await s.page.waitForTimeout(400); const p = await panel(s.page); ok(area, 'bedrock Let’s chat opens the panel', p.open && p.view === 'talk'); await s.page.keyboard.press('Escape'); }
      else ok(area, 'bedrock Let’s chat opens the panel', false, 'not visible');
    } else ok(area, 'bedrock stubs found', false);
    ok(area, 'no console errors', !s.errors.length, s.errors.slice(0, 3).join(' | '));
    await s.ctx.close();
  }
}

// ---------- The journey's timeline ----------
// Dan 12-07: "where the red star is isnt accurate at times". Pressing Next from the map, the red star rests inside one of
// that stop's own bars at every stop, and on the way it never moves back in time. Its date is read off the year ticks in
// the same frame, so the bar sliding under it on a phone does not count as a move.
// ---------- Pause and Play on the journey's first screen ----------
// Dan 12-09 on the live site: "pause and play on the home page dont work". A real mouse holds the button down for a moment,
// and the hero wrote Pause's word again on every frame; Chrome sends no click when a button's words are replaced between
// press and release, so a mouse never paused it, while taps and instant clicks got through (map 0c30f62). So the pointer
// rests on the button and presses for 0, 120 and 250 ms, by mouse at 1440, 1024 and 640 wide and by touch at 390: Pause
// must stop the show (its time, __hero.t, stands still) and Play start it again. Build 54 (live then) fails every mouse press.
async function checkPause() {
  const area = 'pause';
  for (const [w, h, touch] of [[1440, 900, false], [1024, 768, false], [640, 800, false], [390, 844, true]]) {
    const s = await open('site/', { w, h, ctxOpts: touch ? { hasTouch: true, isMobile: true, deviceScaleFactor: 3 } : {} }), { page } = s, size = `${w}x${h} by ${touch ? 'touch' : 'mouse'}`;
    const word = () => page.evaluate(() => { const b = document.querySelector('button.hero-pause'); return b ? b.textContent.trim() : ''; });
    const moved = () => page.evaluate(() => new Promise(r => { const a = window.__hero.t; setTimeout(() => r(Math.round(Math.abs(window.__hero.t - a) * 1000) / 1000), 700); }));
    const btn = await page.waitForSelector('button.hero-pause', { state: 'visible', timeout: 30000 }).catch(() => null);
    let ready = false;
    for (let i = 0; i < 80 && btn && !ready; i++) {
      ready = await page.evaluate(() => !!window.__hero && window.__hero.loading === false && !window.__hero.entering) && (await word()) === 'Pause' && (await moved()) > 0;
      if (!ready) await page.waitForTimeout(500);
    }
    await page.waitForTimeout(800);
    const press = async hold => {
      const b = await btn.boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2;
      if (touch) {
        const cdp = await s.ctx.newCDPSession(page);
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
        await page.waitForTimeout(hold);
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
        await cdp.detach();
      } else {
        await page.mouse.move(x, y); await page.waitForTimeout(300);
        await page.mouse.down(); await page.waitForTimeout(hold); await page.mouse.up();
      }
      await page.waitForTimeout(600);
      if (!touch) { await page.mouse.move(w - 3, Math.round(h / 2)); await page.waitForTimeout(200); }
    };
    const rows = [];
    if (ready) for (const hold of [0, 120, 250]) {
      const before = await word(); await press(hold);
      const paused = await word(), still = await moved(); await press(hold);
      const played = await word(), run = await moved();
      rows.push({ hold, before, paused, still, played, run });
    }
    ok(area, `${size}: a held press on Pause stops the show and on Play starts it again (pressed 0, 120 and 250 ms)`, ready && rows.length === 3 && rows.every(r => r.before === 'Pause' && r.paused === 'Play' && r.still === 0 && r.played === 'Pause' && r.run > 0), ready ? rows.map(r => `${r.hold} ms: ${r.before} > ${r.paused} (show moved ${r.still}) > ${r.played} (moved ${r.run})`).join('; ') : 'the hero never got ready');
    ok(area, `${size}: no console errors`, !s.errors.length, s.errors.slice(0, 3).join(' | '));
    await s.ctx.close();
  }
}

async function checkTimeline() {
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const area = `timeline ${w}`;
    const s = await open('site/', { w, h }), { page } = s;
    await page.waitForFunction(() => window.__ready === true && window.__hero && !window.__hero.loading, null, { timeout: 30000 }).catch(() => {});
    await page.waitForTimeout(1500);
    await page.evaluate(() => {
      const tl = document.getElementById('tl');
      const now = () => {
        const r = tl.querySelector('.tl-head').getBoundingClientRect(), x = r.left + r.width / 2;
        const t = [...tl.querySelectorAll('.tl-tick')].map(e => { const q = e.getBoundingClientRect(); return [2000 + +e.textContent.replace(/\D/g, ''), q.left + q.width / 2]; });
        let k = t.findIndex((q, j) => j < t.length - 1 && x >= q[1] && x <= t[j + 1][1]); if (k < 0) k = x < t[0][1] ? 0 : t.length - 2;
        const bars = [...tl.querySelectorAll('.tl-blk')].map(e => { const q = e.getBoundingClientRect(); return [+e.dataset.i, q.left, q.right]; });
        return { date: t[k][0] + (x - t[k][1]) / (t[k + 1][1] - t[k][1]), x, bars };
      };
      window.__tl = { now, on: false, log: [] };
      const tick = () => { if (window.__tl.on) window.__tl.log.push(now().date); requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    });
    const moving = () => page.evaluate(() => document.documentElement.classList.contains('jm-moving') || !!document.querySelector('.jm-moving'));
    const settle = async () => {
      await page.waitForFunction(() => document.documentElement.classList.contains('jm-moving') || !!document.querySelector('.jm-moving'), null, { timeout: 3000 }).catch(() => {});
      await page.waitForFunction(() => !document.documentElement.classList.contains('jm-moving') && !document.querySelector('.jm-moving'), null, { timeout: 20000 }).catch(() => {});
      await page.waitForTimeout(900);
    };
    let start = null; for (let i = 0; i < 40 && !start; i++) { start = await visible(page, 'button.jm-start'); if (!start) await page.waitForTimeout(500); }
    if (!start || !(await clickHandle(page, start))) { ok(area, 'Start the journey is pressable', false); await s.ctx.close(); continue; }
    await settle();
    const stops = await page.evaluate(() => new Set([...document.querySelectorAll('#tl .tl-blk')].map(e => e.dataset.i)).size);
    for (let k = 0; k < stops; k++) {
      await page.evaluate(() => { window.__tl.log = []; window.__tl.on = true; });
      let next = null; for (let i = 0; i < 20 && !next; i++) { next = await visible(page, '#go .go-next'); if (!next) await page.waitForTimeout(300); }
      if (!next || !(await clickHandle(page, next))) { ok(area, `Next reaches stop ${k + 1}`, false, 'Next not pressable'); break; }
      await settle();
      const { at, log, name } = await page.evaluate(() => { window.__tl.on = false; return { at: window.__tl.now(), log: window.__tl.log, name: document.getElementById('tl').getAttribute('aria-valuetext') }; });
      const own = at.bars.filter(b => b[0] === k), inside = own.some(b => at.x >= b[1] - .5 && at.x <= b[2] + .5);
      ok(area, `stop ${k + 1} (${name}): the star rests inside one of its own bars`, inside, `rests at ${at.date.toFixed(2)}, x ${at.x.toFixed(1)}; its bars ${own.map(b => `${b[1].toFixed(0)} to ${b[2].toFixed(0)}`).join(', ')}`);
      // How far it ever falls back from the latest date it reached (a pixel of rounding is about 0.03 years on a phone).
      let top = -Infinity, drop = 0, from = 0; for (const d of log) { if (d > top) top = d; if (top - d > drop) { drop = top - d; from = top; } }
      const span = log.length ? `${log[0].toFixed(2)} to ${log[log.length - 1].toFixed(2)} in ${log.length} frames` : 'no frames';
      ok(area, `on the way to stop ${k + 1} the star never moves back in time`, log.length > 5 && drop < 0.05, drop >= 0.01 ? `falls back ${drop.toFixed(2)} years from ${from.toFixed(2)} (${span})` : span);
    }
    ok(area, 'no console errors', !s.errors.length, s.errors.slice(0, 3).join(' | '));
    await s.ctx.close();
  }
}

// ---------- Look closer: the arrows stay put ----------
// Dan 12-07: "the forward and backward buttons keep moving depending on how long the text is. can we keep the buttons
// in the same position so they can be easily clicked through?" On every case study, each Look closer view with more
// than one piece is opened at its first piece and clicked through by pressing the very spot where Next first was: each
// press must go on to the next piece, and Previous and Next must keep their boxes.
async function checkZoom() {
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const area = `zoom ${w}`;
    // The case studies are only built when opened, so their ids come from the page's own data.
    const src = fs.readFileSync(path.join(PUB, 'site/case-studies/index.html'), 'utf8'), ids = [], re = /\{\s*"id":\s*"([a-z0-9-]+)",\s*"title"/g;
    re.lastIndex = src.indexOf('"CASES"'); for (let m; (m = re.exec(src));) ids.push(m[1]);
    ok(area, 'the case studies found in the page', ids.length >= 7, ids.join(' '));
    for (const id of ids) {
      const s = await open(`site/case-studies/#${id}`, { w, h }), { page } = s;
      await page.waitForTimeout(3500);
      const roots = await page.$$('.a-case:not([hidden]) .zm-root');
      let multi = 0, opened = 0;
      for (const [r, root] of roots.entries()) {
        const n = await root.evaluate(e => e.querySelectorAll('.zm-it').length);
        if (n < 2) continue;
        multi++;
        // A layer's pieces load when the dig gets there: go by its row in Under the surface, as a reader would.
        const stage = await root.evaluate(e => (e.closest('[data-stage]') || {}).dataset?.stage || '');
        const name = `${id} ${stage || 'set ' + (r + 1)} (${n} pieces)`;
        const toc = stage && await page.$(`.a-case:not([hidden]) .a-toc button[data-to="${stage}"]`);
        if (toc) { await toc.evaluate(b => b.click()); await page.waitForTimeout(2600); }
        else {
          // Similar work and the like have no row there: the dig is scrolled to them, as the stepper would.
          await root.evaluate(e => { const sc = e.closest('.a-scroll'); if (!sc) return; const y = e.getBoundingClientRect().top - sc.getBoundingClientRect().top + sc.scrollTop - 120; sc.scrollTo({ top: Math.max(0, y), behavior: 'instant' }); });
          await page.waitForTimeout(1800);
        }
        // Its own Look closer control where it has one (a clip's bar, the flip book), else its first piece.
        const it = (await root.evaluateHandle(e => [...e.querySelectorAll('.w-grow, .w-clip-grow')].find(b => b.getClientRects().length && getComputedStyle(b).visibility !== 'hidden') || e.querySelector('.zm-it'))).asElement();
        await it.click({ timeout: 5000 }).catch(() => it.evaluate(b => b.click()));
        await page.waitForFunction(e => !!e.querySelector('.zm.on'), root, { timeout: 8000 }).catch(() => {});
        await page.waitForTimeout(1000);
        const read = () => root.evaluate(e => { const z = e.querySelector('.zm'), box = s => { const q = z.querySelector(s).getBoundingClientRect(); return [q.left, q.top, q.width, q.height].map(v => Math.round(v * 2) / 2).join(','); }; return { open: z.classList.contains('on'), cap: z.querySelector('.zm-cap').textContent, prev: box('.zm-prev'), next: box('.zm-next') }; });
        const start = await read();
        if (!start.open) { ok(area, `${name}: Look closer opens from its first piece`, false); continue; }
        opened++;
        const spot = await root.evaluate(e => { const q = e.querySelector('.zm .zm-next').getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height / 2]; });
        const moved = [], trouble = [];
        let last = start;
        for (let j = 1; j < Math.min(n, 13); j++) {
          await page.mouse.click(spot[0], spot[1]);
          // the caption changes once the next piece is in place (a heavy one can take a moment)
          await page.waitForFunction(([e, cap]) => { const z = e.querySelector('.zm'); return !z.classList.contains('on') || z.querySelector('.zm-cap').textContent !== cap; }, [root, last.cap], { timeout: 8000 }).catch(() => {});
          await page.waitForTimeout(400);
          const now = await read();
          if (!now.open) { trouble.push(`the press for piece ${j + 1} closed the view`); break; }
          if (now.cap === last.cap) { trouble.push(`the press for piece ${j + 1} missed Next`); break; }
          if (now.prev !== start.prev || now.next !== start.next) moved.push(`${now.cap}: prev ${now.prev}, next ${now.next}`);
          last = now;
        }
        ok(area, `${name}: pressing where Next was goes through every piece, and the arrows never move`, !moved.length && !trouble.length, [moved.length ? `first: prev ${start.prev}, next ${start.next} (${start.cap}); then ${moved.slice(0, 2).join(' | ')}` : '', trouble.join(', '), !moved.length && !trouble.length ? `prev ${start.prev}, next ${start.next}` : ''].filter(Boolean).join('; '));
        if (await root.evaluate(e => !!e.querySelector('.zm.on'))) { await page.keyboard.press('Escape'); await page.waitForTimeout(800); }
      }
      ok(area, `${id}: every Look closer view with more than one piece opens`, opened === multi, multi ? `${opened} of ${multi}` : 'none with more than one piece');
      ok(area, `${id}: no console errors`, !s.errors.length, s.errors.slice(0, 3).join(' | '));
      await s.ctx.close();
    }
  }
}

// ---------- The ash's leaves: each popup above its own leaf ----------
// Dan 12-07: "the pop-up should be above the respective leaf, also put interkom's between lennard's and hmc's so they
// are next to each other". Yggdrasil is shaken six times from the map overview. After each leaf lands, the popup's tail
// must point at that leaf (the tail's middle within the leaf's width) and the popup must sit above it; once all six
// have landed, Interkom's leaf lies between Lennard's and HMC Connections' and no two leaves overlap.
async function checkAsh() {
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const area = `ash ${w}`;
    const s = await open('site/', { w, h }), { page } = s;
    await page.waitForFunction(() => window.__ready === true && window.__hero && !window.__hero.loading, null, { timeout: 30000 }).catch(() => {});
    await page.waitForTimeout(1500);
    const settle = async () => {
      await page.waitForFunction(() => document.documentElement.classList.contains('jm-moving') || !!document.querySelector('.jm-moving'), null, { timeout: 3000 }).catch(() => {});
      await page.waitForFunction(() => !document.documentElement.classList.contains('jm-moving') && !document.querySelector('.jm-moving'), null, { timeout: 20000 }).catch(() => {});
      await page.waitForTimeout(900);
    };
    let start = null; for (let i = 0; i < 40 && !start; i++) { start = await visible(page, 'button.jm-start'); if (!start) await page.waitForTimeout(500); }
    if (!start || !(await clickHandle(page, start))) { ok(area, 'Start the journey is pressable', false); await s.ctx.close(); continue; }
    await settle();
    const read = () => page.evaluate(() => {
      const r = e => { if (!e) return null; const q = e.getBoundingClientRect(); return { l: q.left, t: q.top, r: q.right, b: q.bottom }; };
      const pop = document.querySelector('.pop.on');
      return {
        leaves: [...document.querySelectorAll('.ash-leaf')].map(l => ({ stop: l.dataset.stop, on: l.getAttribute('opacity') !== '0', box: r(l) })),
        pop: pop ? { box: r(pop.querySelector('.pop-in') || pop), tail: r(pop.querySelector('.pop-tail')), text: (pop.querySelector('.pop-k') || pop).textContent.trim() } : null,
      };
    });
    const f = n => Math.round(n);
    let last = '', all = null;
    for (let n = 0; n < 6; n++) {
      const p = await page.evaluate(() => window.__jm && window.__jm.finds && window.__jm.finds.press('ash'));
      if (!p) { ok(area, 'the ash can be pressed', false, 'no press point from the page'); break; }
      await page.mouse.click(p[0], p[1]);
      if (!n) await settle();
      // The leaf takes up to 1.8 s to fall; its popup opens when it lands.
      let m = null; for (let i = 0; i < 40; i++) { await page.waitForTimeout(150); m = await read(); if (m.pop && m.pop.text && m.pop.text !== last) break; }
      await page.waitForTimeout(500); m = await read(); all = m;
      const leaf = m.leaves[n];
      if (!m.pop || !leaf || !leaf.on) { ok(area, `leaf ${n + 1}: it falls and its popup opens`, false, JSON.stringify({ pop: !!m.pop, leaf })); continue; }
      last = m.pop.text;
      const L = leaf.box, P = m.pop.box, T = m.pop.tail || P, mid = (T.l + T.r) / 2;
      ok(area, `leaf ${n + 1} (${leaf.stop}): its popup sits above it, pointing at it`, mid >= L.l - 1 && mid <= L.r + 1 && P.b <= L.t + 1,
        `popup x ${f(P.l)} to ${f(P.r)}, y ${f(P.t)} to ${f(P.b)}, tail at x ${f(mid)}; leaf x ${f(L.l)} to ${f(L.r)}, y ${f(L.t)} to ${f(L.b)}`);
      ok(area, `leaf ${n + 1} (${leaf.stop}): its popup is inside the window`, P.l >= 0 && P.r <= w && P.t >= 0 && P.b <= h, `x ${f(P.l)} to ${f(P.r)}, y ${f(P.t)} to ${f(P.b)}`);
    }
    if (all) {
      const by = Object.fromEntries(all.leaves.map(l => [l.stop, l.box])), c = b => b && (b.l + b.r) / 2;
      const [len, ik, hmc] = [by.lennard, by.interkom, by.hmc1];
      ok(area, "Interkom's leaf lies between Lennard's and HMC Connections'", !!(len && ik && hmc) && c(len) < c(ik) && c(ik) < c(hmc),
        len && ik && hmc ? `centres: Lennard ${f(c(len))}, Interkom ${f(c(ik))}, HMC Connections ${f(c(hmc))}` : 'a leaf is missing');
      const boxes = all.leaves.filter(l => l.on), hit = [];
      for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) { const a = boxes[i].box, b = boxes[j].box; if (a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b) hit.push(`${boxes[i].stop}/${boxes[j].stop}`); }
      ok(area, 'no two leaves overlap', !hit.length, hit.join(', '));
    }
    ok(area, 'no console errors', !s.errors.length, s.errors.slice(0, 3).join(' | '));
    await s.ctx.close();
  }
}

// ---------- Dan's newer map notes of 12-07 (map-notes-12-07, 3b and 7) ----------
// 3b: in small laptop windows Muninn's reel fits at his right, off the birds and inside the window. 7: Toronto is the
// twelfth find (the count reads n/12) and a press on its skyline finds it. The rest (leaf popups: checkAsh; flame,
// moving lights, knots) are pictured on the before/after page from the map thread's own tests.
async function checkFinds() {
  const startUp = async (s, area) => {
    const { page } = s;
    await page.waitForFunction(() => window.__ready === true && window.__hero && !window.__hero.loading, null, { timeout: 30000 }).catch(() => {});
    await page.waitForTimeout(1500);
    let start = null; for (let i = 0; i < 40 && !start; i++) { start = await visible(page, 'button.jm-start'); if (!start) await page.waitForTimeout(500); }
    if (!start || !(await clickHandle(page, start))) { ok(area, 'Start the journey is pressable', false); return false; }
    await page.waitForFunction(() => !document.documentElement.classList.contains('jm-moving') && !document.querySelector('.jm-moving'), null, { timeout: 25000 }).catch(() => {});
    await page.waitForTimeout(1500);
    return true;
  };
  for (const [w, h] of [[1440, 900], [900, 700], [700, 600]]) {
    const area = `finds ${w}x${h}`;
    const s = await open('site/', { w, h }), { page } = s;
    if (await startUp(s, area)) {
      let d = null;
      for (let n = 0; n < 5 && !d; n++) {
        const t = await page.evaluate(() => { const e = document.querySelector('.rv-tree'); if (!e) return null; const q = e.getBoundingClientRect(); return [q.left + q.width / 2, q.top + q.height * 0.6]; });
        if (!t) break;
        await page.mouse.click(t[0], t[1]);
        for (let i = 0; i < 40 && !d; i++) {
          await page.waitForTimeout(250);
          d = await page.evaluate(() => { const r = q => { const e = document.querySelector(q); if (!e) return null; const b = e.getBoundingClientRect(); return b.width > 50 ? [b.left, b.top, b.right, b.bottom] : null; }; const p = r('#sheet .player'); return p ? { p, a: r('.rv-a') || [0, 0, 0, 0], m: (e => { const b = e && e.getBoundingClientRect(); return b ? [b.left, b.top, b.right, b.bottom] : null; })(document.querySelector('.rv-b')), t: r('.rv-tree') || [0, 0, 0, 0] } : null; });
        }
        if (!d) { await page.waitForTimeout(1500); await page.keyboard.press('Escape'); await page.waitForTimeout(800); }
      }
      if (!d || !d.m) ok(area, "Muninn's reel opens", false, d ? 'no Muninn' : 'no reel after five presses on the tree');
      else {
        // Read again once the reel has finished opening and the camera has stopped (the first read can be mid-move).
        await page.waitForFunction(() => !document.documentElement.classList.contains('jm-moving') && !document.querySelector('.jm-moving'), null, { timeout: 15000 }).catch(() => {});
        await page.waitForTimeout(2000);
        d = await page.evaluate(() => { const r = e => { if (!e) return null; const b = e.getBoundingClientRect(); return [b.left, b.top, b.right, b.bottom]; }; return { p: r(document.querySelector('#sheet .player')), a: r(document.querySelector('.rv-a')) || [0, 0, 0, 0], m: r(document.querySelector('.rv-b')), t: r(document.querySelector('.rv-tree')) || [0, 0, 0, 0] }; });
        const f = n => Math.round(n), right = Math.max(d.a[2], d.m[2], d.t[2]);
        ok(area, "Muninn's reel opens at his right, clear of the birds and the tree", !!d.p && !!d.m && d.p[0] >= right + 8 && d.p[0] - d.m[2] <= 14, `reel x ${f(d.p[0])} to ${f(d.p[2])}; Muninn's right ${f(d.m[2])}, birds and tree right ${f(right)}`);
        ok(area, "Muninn's reel is inside the window", d.p[0] >= 0 && d.p[1] >= 0 && d.p[2] <= w && d.p[3] <= h, `x ${f(d.p[0])} to ${f(d.p[2])}, y ${f(d.p[1])} to ${f(d.p[3])}`);
      }
    }
    ok(area, 'no console errors', !s.errors.length, s.errors.slice(0, 3).join(' | '));
    await s.ctx.close();
  }
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const area = `finds ${w}`;
    const s = await open('site/', { w, h, ctxOpts: w < 720 ? { isMobile: true, hasTouch: true } : {} }), { page } = s;
    if (await startUp(s, area)) {
      // The count holds two groups, finds then chests ("0/12" and "0/5"): read the first.
      const count = await page.evaluate(() => (document.querySelector('.tl-count .tl-count-group') || {}).textContent || '');
      ok(area, 'the finds count reads out of 12', /^0\/12$/.test(count.trim()), JSON.stringify(count));
      const pt = await page.evaluate(() => { const e = document.querySelector('#f-toronto .tc-hit') || document.querySelector('#f-toronto'); if (!e) return null; const q = e.getBoundingClientRect(); return q.width ? [q.left + q.width / 2, q.top + q.height / 2, q.width, q.height] : null; });
      if (!pt) ok(area, 'Toronto is on the map as a find', false, 'no #f-toronto');
      else {
        if (w < 720) await page.touchscreen.tap(pt[0], pt[1]); else await page.mouse.click(pt[0], pt[1]);
        let got = false; for (let i = 0; i < 20 && !got; i++) { await page.waitForTimeout(250); got = await page.evaluate(() => window.__jm.finds.found().includes('toronto')); }
        ok(area, 'a press on Toronto finds it (the twelfth find)', got, `hit ${Math.round(pt[2])} x ${Math.round(pt[3])} px`);
      }
    }
    ok(area, 'no console errors', !s.errors.length, s.errors.slice(0, 3).join(' | '));
    await s.ctx.close();
  }
}

// ---------- Dan's case studies notes of 12-07 (cases-notes-12-07c, items 1 to 14) ----------
// Read off the words and the structure, so they hold whatever markup the case studies thread picks. The end of every
// dig: no "Bedrock" anywhere, Next chest right under the last section with nothing drawn between them. Then one row per
// note on its own case study.
const caseIds = () => { const src = fs.readFileSync(path.join(PUB, 'site/case-studies/index.html'), 'utf8'), ids = [], re = /\{\s*"id":\s*"([a-z0-9-]+)",\s*"title"/g; re.lastIndex = src.indexOf('"CASES"'); for (let m; (m = re.exec(src));) ids.push(m[1]); return ids; };
async function digTo(page, re) { // the stop whose heading matches, reached as a reader would (its row in Under the surface)
  const stage = await page.evaluate(src => { const re = new RegExp(src, 'i'); const li = [...document.querySelectorAll('.a-case:not([hidden]) li[data-stage]')].find(l => re.test((l.querySelector('h2, h3, h4') || l).textContent)); return li ? li.dataset.stage : null; }, re.source);
  if (!stage) return null;
  const toc = await page.$(`.a-case:not([hidden]) .a-toc button[data-to="${stage}"]`);
  if (toc) { await toc.evaluate(b => b.click()); await page.waitForTimeout(2600); }
  else { await page.evaluate(st => { const l = document.querySelector(`.a-case:not([hidden]) li[data-stage="${st}"]`); l.scrollIntoView({ block: 'start' }); }, stage); await page.waitForTimeout(1800); }
  return stage;
}
async function checkDig() {
  const ids = caseIds();
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const area = `dig ${w}`;
    for (const id of ids) {
      const s = await open(`site/case-studies/#${id}`, { w, h }), { page } = s;
      await page.waitForTimeout(3500);
      ok(area, `${id}: the word Bedrock is gone`, await page.evaluate(() => !/bedrock/i.test(document.querySelector('.a-case:not([hidden])').innerText)));
      // Next chest sits right under the last section: no rule, border or thin bar spans the gap between them.
      const end = await page.evaluate(async () => {
        const c = document.querySelector('.a-case:not([hidden])');
        const btn = [...c.querySelectorAll('button, a')].filter(b => b.getClientRects().length).find(b => /^Next chest/i.test(b.textContent.trim()));
        if (!btn) return { err: 'no Next chest button' };
        btn.scrollIntoView({ block: 'end' }); await new Promise(r => setTimeout(r, 900));
        const b = btn.getBoundingClientRect(), col = (btn.closest('li, section, div') || c).getBoundingClientRect();
        let above = -1e9, what = '';
        for (const e of c.querySelectorAll('h2, h3, h4, p, li, img, video, canvas, figure, a, button')) {
          if (e === btn || btn.contains(e) || e.contains(btn)) continue;
          const r = e.getBoundingClientRect(); if (!r.width || !r.height || getComputedStyle(e).visibility === 'hidden') continue;
          if (r.bottom <= b.top + 1 && r.bottom > above && r.right > col.left && r.left < col.right) { above = r.bottom; what = (e.textContent || e.tagName).trim().slice(0, 30); }
        }
        const lines = [];
        for (const e of c.querySelectorAll('*')) {
          const r = e.getBoundingClientRect(); if (!r.width || r.width < col.width * 0.4 || r.bottom < above - 1 || r.top > b.top + 1) continue;
          const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || +cs.opacity === 0) continue;
          const edge = side => parseFloat(cs[`border${side}Width`]) >= 0.5 && !/rgba\(.*, 0\)|transparent/.test(cs[`border${side}Color`]);
          const thin = r.height <= 3 && !/rgba\(.*, 0\)|transparent/.test(cs.backgroundColor);
          if (e.tagName === 'HR' || thin || (edge('Top') && r.top >= above - 1 && r.top <= b.top + 1) || (edge('Bottom') && r.bottom >= above - 1 && r.bottom <= b.top + 1)) lines.push(`${e.tagName.toLowerCase()}.${String(e.className).split(' ')[0]} at ${Math.round(r.top)}`);
        }
        const cs = getComputedStyle(btn), lum = c => { const m = c.match(/[\d.]+/g) || [0, 0, 0]; return (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255; };
        return { gap: Math.round(b.top - above), what, lines, cls: String(btn.className), bg: cs.backgroundColor, fg: cs.color, bgL: lum(cs.backgroundColor), fgL: lum(cs.color) };
      });
      if (end.err) ok(area, `${id}: Next chest found at the end of the dig`, false, end.err);
      else {
        // On a phone the case studies (11ebf76) push the button a little lower where it would stand half under the step
        // control: HMC website at 390 x 844, 121 px (36 before), the button whole at the last stop.
        ok(area, `${id}: Next chest sits right under the last section`, end.gap >= 0 && end.gap <= (w >= 720 ? 160 : 130), `${end.gap}px under "${end.what}"`);
        ok(area, `${id}: no divider between the last section and Next chest`, !end.lines.length, end.lines.slice(0, 3).join(', '));
        // Dan 12-07 22:53Z on the before/after page: "turn the button white (invert)".
        ok(area, `${id}: Next chest is white with dark words (2e8f4992, again)`, !/\bghost\b/.test(end.cls) && end.bgL > 0.85 && end.fgL < 0.35 && !/rgba\(.*, 0\)|transparent/.test(end.bg), `${end.cls}: ${end.bg} on ${end.fg}`);
      }
      const stop = async (re, fn, arg) => { const st = await digTo(page, re); return st ? page.evaluate(([st, src, arg]) => (new Function(`return (${src})`))()(document.querySelector(`.a-case:not([hidden]) li[data-stage="${st}"]`), arg), [st, fn.toString(), arg]) : { err: `no stop matching ${re}` }; };
      if (id === 'buildings') {
        const ep = await stop(/episodes/, li => ({ clips: Math.max(li.querySelectorAll('video').length, li.querySelectorAll('.w-clip-play').length), links: [...li.querySelectorAll('a')].map(a => [a.textContent.trim(), a.getAttribute('href') || '', a.target, a.rel]) }));
        ok(area, 'Notable Building Series: three episodes (84df8bfe, f13a5433)', !ep.err && ep.clips >= 3, ep.err || `${ep.clips} clips`);
        ok(area, 'Notable Building Series: a link to the full series on Ethan’s LinkedIn (51f14b59)', !ep.err && ep.links.some(([t]) => /LinkedIn/i.test(t) && /series/i.test(t)), ep.err || JSON.stringify(ep.links));
        ok(area, 'Notable Building Series: that link opens Ethan’s activity page in a new tab, without an opener (51f14b59, again)', !ep.err && ep.links.some(([t, h, tg, rel]) => /series/i.test(t) && h === 'https://www.linkedin.com/in/ethanschott/recent-activity/all/' && tg === '_blank' && /noopener/.test(rel)), ep.err || JSON.stringify(ep.links));
        // The graphics are animated WebP loops (hand-off B, dde6ee4), not clips: each tile's picture must be an animated file
        // (its RIFF header carries an ANIM chunk) standing on the see-through board (svg.w-board, drawn under the picture).
        const gr = await stop(/graphics/, async li => { const tiles = [...li.querySelectorAll('.w-tile')], v = [...li.querySelectorAll('video')];
          const anim = await Promise.all(tiles.map(async t => { const i = t.querySelector('img'); if (!i) return false; try { const b = new Uint8Array(await (await fetch(i.currentSrc || i.src)).arrayBuffer()); const head = String.fromCharCode(...b.slice(0, 256)); return head.startsWith('RIFF') && head.includes('WEBP') && head.includes('ANIM'); } catch (e) { return false; } }));
          return { tiles: tiles.length, loops: anim.filter(Boolean).length + v.filter(x => x.loop && x.muted && !x.paused).length, boards: tiles.filter(t => t.querySelector('svg.w-board')).length, srcs: tiles.map(t => { const i = t.querySelector('img'); return i ? (i.currentSrc || i.src).split('/').pop() : ''; }) }; });
        ok(area, 'Notable Building Series: the graphics play by themselves, on a loop, over a see-through checkerboard (247bf459)', !gr.err && gr.tiles >= 5 && gr.loops === gr.tiles && gr.boards === gr.tiles, gr.err || JSON.stringify(gr));
        // Dan 12-07 22:55Z: "instead of the bullet point example, replace with the outro graphics and put it at the end".
        ok(area, 'Notable Building Series: no fact list; the outro is the fifth and last graphic (247bf459, again)', !gr.err && gr.tiles === 5 && !gr.srcs.some(x => /facts/.test(x)) && /^nbs-g-outro\b/.test(gr.srcs[4] || ''), gr.err || gr.srcs.join(', '));
        // Hand-off B's new stop for b9c10384 (the intro "more meat"): four numbered frames, each described by a line beside or under them.
        const fr = await stop(/frame by frame/, li => { const r = li.getBoundingClientRect(), parts = [...li.querySelectorAll('.w-tile, .w-set-lines li')];
          return { tiles: li.querySelectorAll('.w-tile').length, nums: li.querySelectorAll('.w-set-n').length, lines: [...li.querySelectorAll('.w-set-lines li')].map(l => l.textContent.trim()), inside: parts.length > 0 && parts.every(e => { const q = e.getBoundingClientRect(); return q.width > 0 && q.left >= r.left - 1 && q.right <= r.right + 1; }) }; });
        ok(area, 'Notable Building Series: the intro, frame by frame: four numbered frames, each with its line (b9c10384)', !fr.err && fr.tiles === 4 && fr.nums === 4 && fr.lines.length === 4 && fr.lines.every(Boolean) && fr.inside, fr.err || JSON.stringify(fr));
        const frl = await stop(/frame by frame/, li => li.innerText.replace(/\s+/g, ' '));
        ok(area, 'Notable Building Series: the frame-by-frame stop carries Dan’s line (d02a8b6c)', typeof frl === 'string' && frl.includes('While the intro changed a bit, this was a good foundation to build the rest of the series on.'), typeof frl === 'string' ? '' : frl.err);
        const th = await stop(/thumbnails/, li => { const n = [...li.querySelectorAll('p, .a-note')].find(e => /The Well/.test(e.textContent)); if (!n) return { err: 'no note about The Well' }; const r = n.getBoundingClientRect(); return { text: n.textContent.trim().replace(/\s+/g, ' '), circle: !!n.querySelector('svg circle'), shown: r.width > 0 && r.height > 0 }; });
        ok(area, 'Notable Building Series: a small i-note under the thumbnails about episode 6’s building, The Well (4f6a6ec9)', !th.err && th.circle && th.shown && /Episode 6/.test(th.text), th.err || JSON.stringify(th));
        const intro = await stop(/series intro/, li => li.innerText.replace(/[‘’]/g, "'"));
        ok(area, 'Notable Building Series: the intro’s line is Dan’s (f5223c82)', typeof intro === 'string' && intro.includes('to show the creative direction I was taking the series towards'), typeof intro === 'string' ? '' : intro.err);
      }
      if (id === 'move') {
        const mv = await stop(/in motion/, li => ({ videos: li.querySelectorAll('video').length, svgs: [...li.querySelectorAll('svg')].filter(g => g.getBoundingClientRect().width > 60).length }));
        ok(area, 'Make the Move: All five, in motion plays the Lottie versions, no clips (157b7ee5)', !mv.err && mv.videos === 0 && mv.svgs >= 5, mv.err || JSON.stringify(mv));
      }
      if (id === 'lennietv') {
        const nb = await stop(/Deal Board/, li => {
          // The words sit in the innermost element; the note is the block around them (p.a-note), which also holds the icon.
          const inner = [...li.querySelectorAll('*')].find(e => /placeholder/i.test(e.textContent) && !e.closest('figcaption') && ![...e.children].some(k => /placeholder/i.test(k.textContent)));
          if (!inner) return { err: 'no placeholder note' };
          const note = inner.closest('p, .a-note') || inner;
          const para = [...li.querySelectorAll('p')].find(p => p !== note && !p.contains(note) && p.textContent.trim().length > 40);
          // "the rectangle on the right" is the clip's picture itself (video or poster), not the figure that also holds its caption
          const frame = [...li.querySelectorAll('video, img, canvas')].map(e => e.getBoundingClientRect()).filter(r => r.width > 200).sort((a, b) => b.width * b.height - a.width * a.height)[0];
          const r = note.getBoundingClientRect(), t = inner.getBoundingClientRect();
          const icon = note.querySelector('svg, [class*="icon" i], [class*="info" i]') || note.previousElementSibling;
          const ib = icon && icon.getBoundingClientRect();
          return { text: note.textContent.trim().replace(/\s+/g, ' '), own: !/Every month/i.test(note.textContent) && (!para || !/placeholder/i.test(para.textContent)), small: para ? parseFloat(getComputedStyle(note).fontSize) < parseFloat(getComputedStyle(para).fontSize) : null, icon: !!icon && !!icon.querySelector && !!icon.querySelector('circle') && ib.width > 0 && ib.right <= t.left + 1 && ib.left >= r.left - 1, bottom: frame ? Math.round(r.bottom - frame.bottom) : null, side: frame ? frame.left > r.right - 2 : null };
        });
        ok(area, 'LennieTV: the placeholder line is its own small note with an i in a circle on its left (b4c9a1e5)', !nb.err && nb.own && nb.small && nb.icon, nb.err || JSON.stringify(nb));
        ok(area, 'LennieTV: the note says why, confidentiality first (3091fd67)', !nb.err && /^Client deals are confidential, so I.ve swapped every name, tenant and address here for a placeholder\.$/.test(nb.text), nb.err || nb.text);
        if (w >= 720) ok(area, 'LennieTV: that note’s bottom lines up with the clip’s bottom (b4c9a1e5)', !nb.err && nb.side && Math.abs(nb.bottom) <= 2, nb.err || `${nb.bottom}px`);
      }
      if (id === 'hmc-website') {
        const t = await page.evaluate(() => document.querySelector('.a-case:not([hidden])').innerText);
        ok(area, 'HMC website: Figma everywhere, no Adobe XD (43ef3cc2)', !/Adobe XD|\bXd\b/.test(t) && /Figma/.test(t), (t.match(/Adobe XD|\bXd\b/g) || []).length + ' XD left');
      }
      if (id === 'hmc-report') {
        // The pager reads "Cover · 1 of 15" (one view per spread); innerText upper-cases it, so read textContent, case-blind.
        const rp = await stop(/The report/, li => { const t = li.textContent, cap = li.querySelector('.w-cap, .w-pager'), m = (cap ? cap.textContent : t).match(/\bof (\d+)/i), all = t.match(/all (\d+) pages/i); return { of: m ? +m[1] : 0, pages: all ? +all[1] : 0, three: /three of the program spreads/i.test(t) }; });
        ok(area, 'HMC report: the whole report, not 6 pages (61110422)', !rp.err && !rp.three && rp.of > 6, rp.err || JSON.stringify(rp));
      }
      if (id === 'oneburlington') {
        const order = await page.evaluate(() => [...document.querySelectorAll('.a-case:not([hidden]) li[data-stage]')].map(l => (l.querySelector('h2, h3, h4') || l).textContent.trim()).filter(t => !/^Final cut/.test(t)));
        ok(area, 'OneBurlington: the dig goes The rounds, First drafts, The new mark, From old to new (e00f088c, Dan 12-07 23:00Z)', /^The rounds.*\|First drafts.*\|The new mark.*\|From old to new/.test(order.join('|')), order.join(' | '));
      }
      ok(area, `${id}: no console errors`, !s.errors.length, s.errors.slice(0, 3).join(' | '));
      await s.ctx.close();
    }
  }
}

// ---------- Work ----------
async function checkWork() {
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const area = `work ${w}`;
    const phone = w < 720;
    const s = await open('site/work/', { w, h, ctxOpts: { permissions: ['clipboard-read', 'clipboard-write'], ...(phone ? { isMobile: true, hasTouch: true } : {}) } });
    await s.page.waitForTimeout(2000);
    await shot(s.page, `work-${w}`);
    const links = await headerRects(s.page, '.wk-header-links > *');
    ok(area, `header reads ${phone ? 'Work, Menu' : 'Journey, Case studies, Work, Contact'}`, links.map(l => l.split('@')[0]).join(',') === (phone ? 'Work,Menu' : 'Journey,Case studies,Work,Contact'), links.join(' '));
    ok(area, 'header words share one line', new Set(boxesOf(links).map(b => Math.round(b.t + b.h / 2))).size === 1, links.join(' '));
    for (const [text, expect] of (phone ? [['Work', '/site/work/']] : [['Journey', '/site/'], ['Case studies', '/site/case-studies/'], ['Work', '/site/work/']])) {
      const el = await visible(s.page, '.wk-header-links a', { text });
      ok(area, `header ${text} opens ${expect}`, el && (await follow(s, el)) === expect);
    }
    ok(area, 'the mark opens the journey', (await follow(s, await visible(s.page, 'button.wk-header-mark'))) === '/site/');
    if (!phone) await checkPanel(s, await visible(s.page, '.wk-header-links a', { text: 'Contact' }), area, { underneath: () => s.page.evaluate(() => [scrollY, location.hash, document.querySelectorAll('.wk-open').length]) });
    else await phoneMenu(s, area, 'Work', '../', { follow: ['Case studies', '/site/case-studies/'] });
    // An opened piece with a case study: its button goes to that case study. Cards at the crossroads first,
    // then down each road, until two such pieces have been tried.
    const JOBS = [['LennieTV', 'lennietv'], ['Make the Move animations', 'move'], ["Toronto's Notable Building Series", 'buildings'], ['39 Spadina Road', 'spadina'], ['HMC website redesign', 'hmc-website'], ['HMC 2020/21 Annual Report', 'hmc-report'], ['OneBurlington logo redesign', 'oneburlington']];
    let tried = 0;
    for (const [title, id] of JOBS) {
      if (tried >= 2) break;
      // Through a blank page: a goto that only differs by its #fragment would not reload.
      const fresh = async () => { await s.page.goto('about:blank'); await s.page.goto(BASE + 'site/work/'); await s.page.waitForTimeout(1800); };
      await fresh();
      let c = await visible(s.page, `button.w-card[aria-label^="${title} - "]`);
      for (const road of ['Video', 'Motion', 'Screen', 'Print']) {
        if (c) break;
        const sign = await visible(s.page, 'button.w-sign', { text: road });
        if (!sign) continue;
        await clickHandle(s.page, sign); await s.page.waitForTimeout(2200);
        c = await visible(s.page, `button.w-card[aria-label^="${title} - "]`);
        if (!c) await fresh();
      }
      if (!c) continue;
      const label = await c.getAttribute('aria-label');
      await clickHandle(s.page, c); await s.page.waitForTimeout(2000);
      let link = await visible(s.page, 'button.wk-case-link');
      // A card at the crossroads first opens its road with that piece in front; pressing it again opens it.
      if (!link) {
        const again = await visible(s.page, `button.w-card[aria-label^="${title} - "]`);
        if (again) { await clickHandle(s.page, again); await s.page.waitForTimeout(2000); link = await visible(s.page, 'button.wk-case-link'); }
      }
      // On a phone the opened piece scrolls; bring its button into view.
      if (!link) {
        const any = await s.page.$('button.wk-case-link');
        if (any) { await any.evaluate(b => b.scrollIntoView({ block: 'center' })); await s.page.waitForTimeout(600); link = await visible(s.page, 'button.wk-case-link'); }
      }
      await shot(s.page, `${area}-open-${id}`);
      tried++;
      ok(area, `"${label}" opens with its case study button, which opens /site/case-studies/#${id}`, link && (await follow(s, link)) === `/site/case-studies/#${id}`, link ? '' : 'button not visible');
    }
    ok(area, 'found two pieces with a case study to try', tried >= 2, `${tried}`);
    // Where the map's hand-offs land: each address opens its piece, straight away.
    for (const [at, title] of [['screen/sdu-1', 'Safety Drives Us website'], ['screen/spill-the-beans-1', 'Spill the Beans app prototype'], ['print/melanoma-1', 'Melanoma: what you need to know'], ['print/1king-1', '1 King Street W'], ['print/bosch-1', 'Bosch Rexroth 2023 calendar'], ['print/micromobility-1', 'Micromobility safety poster'], ['screen/hmc-antiracism-1', 'Anti-racism movement website']]) {
      await s.page.goto('about:blank'); await s.page.goto(BASE + 'site/work/#' + at); await s.page.waitForTimeout(2200);
      const got = await s.page.evaluate(() => [location.hash, [...document.querySelectorAll('.wk-open h1, .wk-open h2, .wk-open h3')].map(h => h.textContent.trim())[0] || '']);
      ok(area, `#${at} opens ${title}`, got[0] === '#' + at && got[1] === title, got.join(' '));
    }
    // The live piece: its address opens it, and Try it swaps the picture for the running office map (a same-origin
    // frame on the piece's own files), with its offices pinned.
    {
      const at = 'screen/lennard-office-map-1', name = 'Lennard office map', TRY = 'button[aria-label="Try it live"]';
      await s.page.goto('about:blank'); await s.page.goto(BASE + 'site/work/#' + at); await s.page.waitForTimeout(2200);
      const got = await s.page.evaluate(() => [location.hash, [...document.querySelectorAll('.wk-open h1, .wk-open h2, .wk-open h3')].map(h => h.textContent.trim())[0] || '']);
      ok(area, `#${at} opens ${name}`, got[0] === '#' + at && got[1] === name, got.join(' '));
      let tryIt = await visible(s.page, TRY);
      if (!tryIt) { const any = await s.page.$(TRY); if (any) { await any.evaluate(b => b.scrollIntoView({ block: 'center' })); await s.page.waitForTimeout(600); tryIt = await visible(s.page, TRY); } }
      if (tryIt) await clickHandle(s.page, tryIt);
      const shown = !!tryIt && await s.page.waitForFunction(() => { const f = document.querySelector('iframe.wk-live-frame'); return !!f && !f.hasAttribute('aria-hidden'); }, null, { timeout: 15000 }).then(() => true, () => false);
      const inside = shown ? await s.page.evaluate(() => { const d = document.querySelector('iframe.wk-live-frame').contentDocument; return { markers: d.querySelectorAll('#markers > *').length, at: d.location.pathname }; }) : null;
      await s.page.waitForTimeout(800);
      await shot(s.page, `${area}-live-map`);
      ok(area, 'Try it brings the live office map in, with its offices pinned', !!inside && inside.markers > 0 && inside.at.endsWith('/site/work/pieces/lennard-office-map/index.html'), tryIt ? JSON.stringify(inside) : 'no Try it button');
    }
    ok(area, 'no console errors', !s.errors.length, s.errors.slice(0, 3).join(' | '));
    await s.ctx.close();
  }
}

// ---------- Work: Dan's December 7 notes (work-notes-12-07, items 1-34) ----------
// One row per note, named with its comment thread(s), measured on the assembled page at 1440x900 as Dan looks at it.
// Motion is read frame by frame (requestAnimationFrame): a change that lands in one frame is a jump, not a transition.
async function wkOpen(page, at, wait = 2400) { await page.goto('about:blank'); await page.goto(BASE + 'site/work/#' + at); await page.waitForTimeout(wait); }
async function framesStart(page, fn) {
  await page.evaluate(src => {
    const f = (new Function(`return (${src})`))(), t0 = performance.now();
    window.__wkS = []; window.__wkOn = true;
    const tick = () => { if (!window.__wkOn) return; let v; try { v = f(); } catch (e) { v = 'error: ' + e.message; } window.__wkS.push({ t: Math.round(performance.now() - t0), v }); requestAnimationFrame(tick); };
    requestAnimationFrame(tick);
  }, fn.toString());
}
const framesStop = page => page.evaluate(() => { window.__wkOn = false; return window.__wkS; });
// Frames that are neither the first state nor the last: the in-between of a transition.
const between = fs => { const a = JSON.stringify(fs[0]?.v), z = JSON.stringify(fs[fs.length - 1]?.v); return fs.filter(x => { const j = JSON.stringify(x.v); return j !== a && j !== z; }).length; };
// What an opened piece looks like in one frame: every open layer's stage, object, words column and title, by box and opacity.
const pieceState = () => [...document.querySelectorAll('.wk-open')].map(L => {
  const box = e => { if (!e) return ''; const r = e.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height), (+getComputedStyle(e).opacity).toFixed(2)].join(','); };
  return [box(L), box(L.querySelector('.wk-stage')), box(L.querySelector('.wk-thing, .wk-reading')), box(L.querySelector('.wk-object, .wk-reading-sheet')), box(L.querySelector('.wk-face img, .wk-face svg, .wk-reading-sheet img')), box(L.querySelector('.wk-column')), (L.querySelector('.wk-open-title') || {}).textContent || ''].join('|');
}).join(' ; ');
async function stageArrowWk(page, dir) { // the piece's own Next/Back under its picture (never Close, never the stepper)
  const bs = await page.$$('.wk-open .wk-stage-controls button.wk-round');
  const h = dir > 0 ? bs[bs.length - 1] : bs[0];
  if (h) await clickHandle(page, h);
  return !!h;
}
async function checkWkNotes() {
  const area = 'wknotes 1440';
  const s = await open('site/work/', { w: 1440, h: 900 }), { page } = s;
  await page.waitForTimeout(1500);

  // A1. Links inside the live demo stay inside it, with a note saying where they go (186eefde).
  {
    await wkOpen(page, 'screen/holding-1');
    const tryIt = await visible(page, '.wk-open .wk-stage-controls .wk-pill', { text: 'Try it' });
    if (tryIt) await clickHandle(page, tryIt);
    const ready = await page.waitForFunction(() => { const f = document.querySelector('iframe.wk-live-frame'); return !!f && !f.hasAttribute('aria-hidden'); }, null, { timeout: 15000 }).then(() => true, () => false);
    await page.waitForTimeout(800);
    const fr = page.frames().find(f => /\/site\/work\/pieces\/holding\//.test(f.url()));
    const out = { ready, tried: 0, how: [], left: [], notes: [] }, popupsBefore = s.popups.length, outwardBefore = s.outward.length;
    if (ready && fr) {
      const links = await fr.$$('a[href^="mailto:"], a[target="_blank"]');
      for (const l of links) {
        const href = (await l.getAttribute('href')) || '', before = [page.url(), fr.url()];
        try { await l.click({ timeout: 2500 }); out.how.push('click'); } catch (e) { await l.evaluate(a => a.click()); out.how.push('script'); }
        await page.waitForTimeout(450);
        out.tried++;
        if (page.url() !== before[0] || fr.isDetached() || fr.url() !== before[1]) out.left.push(href);
        out.notes.push(await fr.evaluate(() => { const n = [...document.querySelectorAll('[role="status"]')].find(e => /real page/i.test(e.textContent)); return n && +getComputedStyle(n).opacity > 0.5 ? n.textContent.trim() : ''; }).catch(() => ''));
      }
    }
    await page.waitForTimeout(500);
    const opened = s.popups.slice(popupsBefore), outward = s.outward.slice(outwardBefore);
    ok(area, 'Under construction page, Try it: Email, LinkedIn and YouTube stay inside the demo, each showing where it goes on the real page (186eefde)', ready && out.tried >= 3 && !out.left.length && !opened.length && !outward.length && out.notes.every(Boolean), JSON.stringify({ ...out, opened, outward }));
  }

  // A3. Try it shows a loader straight away, until the piece answers (f15fe871, a509842a).
  for (const at of ['screen/lennard-office-map-1', 'screen/holding-1']) {
    await wkOpen(page, at);
    const tryIt = await visible(page, '.wk-open .wk-stage-controls .wk-pill', { text: 'Try it' });
    await framesStart(page, () => { const l = document.querySelector('.wk-open .wk-loader'), f = document.querySelector('iframe.wk-live-frame'); return [l && l.classList.contains('wk-on') && l.checkVisibility({ opacityProperty: true }) ? 1 : 0, f && !f.hasAttribute('aria-hidden') ? 1 : 0]; });
    if (tryIt) await clickHandle(page, tryIt);
    await page.waitForFunction(() => { const f = document.querySelector('iframe.wk-live-frame'); return !!f && !f.hasAttribute('aria-hidden'); }, null, { timeout: 15000 }).catch(() => {});
    await page.waitForTimeout(700);
    const fs = await framesStop(page);
    const on = fs.findIndex(x => x.v[0]), shown = fs.findIndex(x => x.v[1]), last = fs.map(x => x.v[0]).lastIndexOf(1), end = fs[fs.length - 1];
    const d = { loaderAt: on >= 0 ? fs[on].t : null, pieceAt: shown >= 0 ? fs[shown].t : null, loaderUntil: last >= 0 ? fs[last].t : null, loaderAtEnd: end ? end.v[0] : null };
    ok(area, `${at}: Try it shows a loader at once that stays until the piece answers (f15fe871, a509842a)`, !!tryIt && on >= 0 && d.loaderAt < 500 && shown >= 0 && last >= shown - 3 && !d.loaderAtEnd, JSON.stringify(d));
  }
  // ...and a clip that is slow to arrive shows the loader too ("same for anything else that needs to load").
  {
    const slow = async r => { await new Promise(res => setTimeout(res, 2500)); r.continue().catch(() => {}); };
    await page.route(/cs-ltv-intro\.mp4/, slow);
    await wkOpen(page, 'video/cs-lennietv-1', 300);
    await framesStart(page, () => { const l = document.querySelector('.wk-open .wk-loader'); return l && l.classList.contains('wk-on') && l.checkVisibility({ opacityProperty: true }) ? 1 : 0; });
    const play = await visible(page, '.wk-open .wk-stage-controls .wk-pill', { text: 'Play' });
    if (play) await clickHandle(page, play);
    await page.waitForTimeout(4200);
    const fs = await framesStop(page);
    await page.unroute(/cs-ltv-intro\.mp4/, slow);
    const on = fs.findIndex(x => x.v), end = fs[fs.length - 1];
    ok(area, 'LennieTV, The show: a clip that is slow to arrive shows the loader until it can play (a509842a)', on >= 0 && end && !end.v, JSON.stringify({ play: !!play, loaderAt: on >= 0 ? fs[on].t : null, loaderAtEnd: end ? end.v : null }));
  }

  // A4. Next under a piece glides to the next piece (0973fed4).
  {
    await wkOpen(page, 'screen/holding-1');
    const nx = await visible(page, '.wk-stepper .wk-next');
    await framesStart(page, pieceState);
    if (nx) await clickHandle(page, nx);
    await page.waitForTimeout(1800);
    const fs = await framesStop(page);
    const title = await page.evaluate(() => [...document.querySelectorAll('.wk-open .wk-open-title')].map(t => t.textContent.trim()).pop() || '');
    ok(area, 'Next: Lennard office map moves to the next piece over several frames, not in one (0973fed4)', !!nx && /Lennard office map/.test(title) && between(fs) >= 8, `${between(fs)} frames in between; now "${title}"`);
  }

  // B5, B6, B2, F28, E23, G30: every thumbnail in its strip, each at its picture's own shape with no gap in its box.
  for (const [at, n, ids] of [['screen/holding-1', 2, '9e706258'], ['screen/1270central-2', 5, '6e34ca39'], ['screen/cs-buildings-3', 8, 'e50f797b'], ['print/magdalena-1', 9, 'f30fafe8'], ['print/q-market-1', 2, '39f3a404'], ['screen/nelson-murdock-2', 3, '9e706258'], ['screen/hmc-antiracism-1', 4, '9e706258'], ['motion/cs-buildings-2', 5, 'cfd825cc, 247bf459'], ['motion/cs-move-1', 6, 'bd081627']]) {
    await wkOpen(page, at);
    const th = await page.evaluate(async () => {
      const bs = [...document.querySelectorAll('.wk-open .wk-thumbs .wk-thumb')];
      // A thumbnail's picture can arrive after the strip is drawn: wait for it.
      const real = i => i && i.complete && i.naturalWidth > 1; // in this preview a card picture may arrive as a data: address (stg-cards.js)
      for (const b of bs) { b.scrollIntoView({ block: 'nearest', inline: 'nearest' }); const i = b.querySelector('img'); for (let n = 0; n < 50 && i && !real(i); n++) await new Promise(r => setTimeout(r, 100)); }
      // A long page's thumbnail shows its top at the device's shape (wk-thumb-top, --wk-thumb-ratio), cropped on purpose.
      return bs.map(b => { const i = b.querySelector('img'), r = b.getBoundingClientRect(), q = i ? i.getBoundingClientRect() : null, k = (x, y) => Math.round((x - y) * 10) / 10;
        const top = b.classList.contains('wk-thumb-top'), want = top ? parseFloat(getComputedStyle(b).getPropertyValue('--wk-thumb-ratio')) : (i && i.naturalWidth ? i.naturalWidth / i.naturalHeight : 0);
        return { src: i ? (i.dataset.wkName || (i.currentSrc || i.src).split('/').pop().slice(0, 40)) : '', top, box: [Math.round(r.width), Math.round(r.height)], gaps: q ? [k(q.left, r.left), k(r.right, q.right), k(q.top, r.top), k(r.bottom, q.bottom)] : null, shape: q && want ? Math.round(Math.abs((q.width / q.height) / want - 1) * 1000) / 1000 : null, fit: i ? getComputedStyle(i).objectFit : '' }; });
    });
    const bad = th.filter(t => !t.gaps || t.shape == null || t.shape > 0.04 || Math.abs(t.gaps[0] - t.gaps[1]) > 1.5 || Math.abs(t.gaps[2] - t.gaps[3]) > 1.5 || Math.max(...t.gaps) > 5);
    // The Q: the office edition first, then the industrial one (39f3a404). The series graphics end with the outro, no fact list (247bf459).
    const extra = at === 'print/q-market-1' ? th.length > 0 && /q-office/.test(th[0].src) : at === 'motion/cs-buildings-2' ? th.length > 0 && /outro/.test(th[th.length - 1].src) && !th.some(t => /fact/.test(t.src)) : true;
    ok(area, `${at}: all ${n} thumbnails in its strip, each at its picture’s own shape with no gap in its box${at === 'print/q-market-1' ? ', the office edition first' : at === 'motion/cs-buildings-2' ? ', the outro last and no fact list' : ''} (${ids})`, th.length === n && !bad.length && extra, `${th.length} thumbnails${bad.length ? '; ' + JSON.stringify(bad[0]) : ''}${extra ? '' : '; ' + th.map(t => t.src).join(' ')}`);
  }
  // I39. The Q opens on the office edition.
  {
    await wkOpen(page, 'print/q-market-1');
    const shown = await page.evaluate(() => [...document.querySelectorAll('.wk-open .wk-face img, .wk-open .wk-reading-sheet img')].filter(i => i.getClientRects().length && i.checkVisibility({ opacityProperty: true })).map(i => i.dataset.wkName || (i.currentSrc || i.src).split('/').pop().slice(0, 40)));
    ok(area, 'The Q: opens on the office edition, the industrial one comes next (39f3a404)', shown.length > 0 && /q-office/.test(shown[0]), JSON.stringify(shown));
  }
  // I36. OneBurlington's marks: one picture, the old and the new side by side, labelled Before and After (ae45bd7f).
  {
    await wkOpen(page, 'print/cs-oneburlington-1');
    const m = await page.evaluate(() => {
      const L = document.querySelector('.wk-open'), stage = L.querySelector('.wk-stage');
      // The thumbnail strip's pictures are not the piece's picture.
      const imgs = [...stage.querySelectorAll('img')].filter(i => i.getClientRects().length && i.checkVisibility({ opacityProperty: true }) && !i.closest('.wk-thumbs')).map(i => ({ n: i.dataset.wkName || (i.currentSrc || i.src).split('/').pop().slice(0, 40), r: (q => [Math.round(q.left), Math.round(q.top), Math.round(q.width), Math.round(q.height)])(i.getBoundingClientRect()) }));
      const t = stage.innerText;
      return { imgs, before: /\bbefore\b/i.test(t), after: /\bafter\b/i.test(t), thumbs: L.querySelectorAll('.wk-thumbs .wk-thumb').length };
    });
    const old = m.imgs.find(i => /obu-old/.test(i.n)), nu = m.imgs.find(i => /obu-new/.test(i.n)), side = old && nu && (old.r[0] + old.r[2] <= nu.r[0] + 2 || nu.r[0] + nu.r[2] <= old.r[0] + 2);
    const composite = m.imgs.length === 1 && /before|after|obu-ba|obu-pair/.test(m.imgs[0].n);
    ok(area, 'OneBurlington, The mark: one picture, the old and new marks side by side, labelled Before and After (ae45bd7f)', m.thumbs <= 1 && ((side && m.before && m.after) || composite), JSON.stringify(m));
  }

  // B7. Sets slide or fade from piece to piece instead of switching in a frame (bd081627).
  for (const at of ['screen/1270central-2', 'screen/cs-buildings-3']) {
    await wkOpen(page, at);
    await framesStart(page, pieceState);
    const went = await stageArrowWk(page, 1);
    await page.waitForTimeout(1400);
    const fs = await framesStop(page);
    ok(area, `${at}: the next picture in the set arrives over several frames, not in one (bd081627)`, went && between(fs) >= 6, `${between(fs)} frames in between`);
  }

  // B8, and the Lottie note (157b7ee5): Make the Move's five animations are Lottie, and each starts by itself 0.4 s after it shows.
  {
    await wkOpen(page, 'motion/cs-move-1');
    await stageArrowWk(page, 1);
    // The animation's drawing, hashed each frame: it changes once the animation runs.
    await framesStart(page, () => { const g = document.querySelector('.wk-open .wk-lottie svg'); if (!g) return null; const t = g.innerHTML; let x = 0; for (let i = 0; i < t.length; i += 7) x = (x * 31 + t.charCodeAt(i)) | 0; return t.length + ':' + x; });
    await page.waitForTimeout(2600);
    const fs = await framesStop(page);
    const first = fs.findIndex(x => x.v != null), moved = first >= 0 ? fs.findIndex((x, i) => i > first && x.v != null && x.v !== fs[first].v) : -1;
    const videos = await page.evaluate(() => document.querySelectorAll('.wk-open .wk-stage video').length);
    const d = { lottieAt: first >= 0 ? fs[first].t : null, playsAt: moved >= 0 ? fs[moved].t : null, videos };
    ok(area, 'Make the Move: the animations are your Lottie files, no video renders (157b7ee5, bd081627)', first >= 0 && videos === 0, JSON.stringify(d));
    ok(area, 'Make the Move: each starts by itself, a moment (about 0.4 s) after it shows, not at once (4d2ec99a)', moved > 0 && fs[moved].t - fs[first].t >= 300 && fs[moved].t - fs[first].t <= 1400, JSON.stringify(d));
  }

  // C9. LennieTV's The show plays the show's intro (c275853a).
  {
    await wkOpen(page, 'video/cs-lennietv-1');
    const play = await visible(page, '.wk-open .wk-stage-controls .wk-pill', { text: 'Play' });
    if (play) { await clickHandle(page, play); await page.waitForTimeout(1500); }
    const v = await page.evaluate(() => [...document.querySelectorAll('.wk-open video')].map(x => ({ src: (x.currentSrc || x.src || '').split('/').pop(), t: Math.round(x.currentTime * 10) / 10, paused: x.paused })));
    ok(area, 'LennieTV, The show: plays the show’s intro (c275853a)', v.some(x => /ltv-intro/.test(x.src) && (x.t > 0 || !x.paused)), JSON.stringify(v));
  }

  // C10. The series' title graphics loop over the see-through checkerboard (cfd825cc).
  {
    await wkOpen(page, 'motion/cs-buildings-2', 3200);
    const g = await page.evaluate(async () => {
      const L = document.querySelector('.wk-open'), loop = L.querySelector('.wk-face img.wk-loop'), face = L.querySelector('.wk-face');
      let anim = false;
      if (loop) { try { const b = new Uint8Array(await (await fetch(loop.src)).arrayBuffer()); const h = String.fromCharCode(...b.slice(0, 256)); anim = h.startsWith('RIFF') && h.includes('WEBP') && h.includes('ANIM'); } catch (e) {} }
      const board = !!L.querySelector('.wk-on-board') || /gradient|url\(/.test(getComputedStyle(face).backgroundImage) || /gradient|url\(/.test(getComputedStyle(face.parentElement).backgroundImage);
      return { loop: !!loop, anim, looping: face.classList.contains('wk-looping'), board };
    });
    ok(area, 'Notable Building Series, The title graphics: they play on a loop over the checkerboard (cfd825cc)', g.loop && g.anim && g.board, JSON.stringify(g));
  }

  // C11. An episode is episode one, with a sound control and the line for the full series (13409864; the link waits for Ethan's address).
  {
    await wkOpen(page, 'video/cs-buildings-1');
    const playEp = await visible(page, '.wk-open .wk-stage-controls .wk-pill', { text: 'Play' });
    if (playEp) { await clickHandle(page, playEp); await page.waitForTimeout(1500); }
    const e = await page.evaluate(() => { const L = document.querySelector('.wk-open'); const a = [...L.querySelectorAll('a')].find(x => /LinkedIn/.test(x.textContent)); return { title: [...L.querySelectorAll('.wk-parts .wk-pill, .wk-stage')].map(x => x.innerText).join(' ').slice(0, 80), video: [...L.querySelectorAll('video')].map(v => (v.currentSrc || v.src || '').split('/').pop()), poster: [...L.querySelectorAll('.wk-face img')].map(i => (i.currentSrc || i.src).split('/').pop()), sound: !!L.querySelector('.wk-sound'), line: /Watch the full series on Ethan[’']s LinkedIn/.test(L.innerText), link: a ? a.getAttribute('href') : null, target: a ? a.target : null, rel: a ? a.rel : null }; });
    ok(area, 'Notable Building Series, An episode: episode one, with sound, and the line for the full series (13409864)', (e.video.some(v => /nbs-ep1/.test(v)) || e.poster.some(p => /nbs-ep1/.test(p))) && e.sound && e.line, JSON.stringify(e));
    ok(area, 'Notable Building Series, An episode: the full-series line links to Ethan’s LinkedIn activity, in a new tab (13409864)', e.link === 'https://www.linkedin.com/in/ethanschott/recent-activity/all/' && e.target === '_blank' && /\bnoopener\b/.test(e.rel || ''), JSON.stringify({ link: e.link, target: e.target, rel: e.rel }));
  }

  // C12. The Poyntz video asks YouTube with the referrer YouTube needs to play it (3a88228c).
  {
    await wkOpen(page, 'video/poyntz-1');
    const play = await visible(page, '.wk-open .wk-stage-controls .wk-pill', { text: 'Play' });
    if (play) { await clickHandle(page, play); await page.waitForTimeout(1200); }
    const y = await page.evaluate(() => { const f = document.querySelector('.wk-open iframe.wk-youtube'); return f ? { policy: f.referrerPolicy, src: f.src.replace(/\?.*/, '') } : null; });
    ok(area, '15-25 Poyntz Avenue: the YouTube player is asked with a referrer, so it can play from your domain (3a88228c)', !!y && /M8UT-LS7ILI/.test(y.src) && y.policy && y.policy !== 'no-referrer', JSON.stringify(y));
  }

  // D13-17, D29. Badges: the real Figma, Squarespace and PowerPoint marks where Dan asked; no Xd left.
  for (const [at, want, ids] of [['screen/spill-the-beans-1', ['Fg'], '3fdc5878'], ['screen/cs-hmc-website-1', ['Fg'], 'b13600d4'], ['screen/nelson-murdock-2', ['Fg'], '2810e9fd'], ['screen/nelson-murdock-4', ['Fg'], '4f738724'], ['screen/hmc-antiracism-1', ['Sq'], '7be1c83b'], ['screen/sdu-1', ['Sq'], '25acb7e0'], ['print/magdalena-1', ['Ai', 'Id', 'Pp'], '4d0b4278']]) {
    await wkOpen(page, at, 1600);
    const got = await page.evaluate(() => [...document.querySelectorAll('.wk-open .wk-apps .wk-app')].filter(a => a.getClientRects().length).map(a => ({ code: ([...a.classList].find(c => /^wk-app-/.test(c) && c !== 'wk-app-mark') || '').slice(7), name: a.getAttribute('aria-label'), mark: !!a.querySelector('svg') && !a.textContent.trim() })));
    const codes = got.map(g => g.code).sort().join(','), marks = got.filter(g => ['Fg', 'Sq', 'Pp'].includes(g.code)).every(g => g.mark);
    ok(area, `${at}: badges ${want.join(', ')}, the new ones drawn with their real marks (${ids})`, codes === [...want].sort().join(',') && marks, JSON.stringify(got));
  }
  {
    await wkOpen(page, 'screen/spill-the-beans-1', 1600);
    const sb = await page.evaluate(() => ({ words: (document.querySelector('.wk-open .wk-words') || {}).textContent || '', note: /Logo not made by me/.test(document.querySelector('.wk-open').innerText) }));
    ok(area, 'Spill the Beans: its line no longer mentions the logo; the note "Logo not made by me" stays (70e9029b)', !/logo/i.test(sb.words) && sb.note, JSON.stringify(sb));
    await wkOpen(page, 'screen/cs-hmc-website-1', 1600);
    const xd = await page.evaluate(() => (document.querySelector('.wk-open').innerText.match(/Adobe XD|\bXd\b/g) || []).length);
    ok(area, 'HMC website redesign: no Adobe XD left (b13600d4)', xd === 0, `${xd}`);
  }

  // E19-22, G25. Flyer turns: a page is always under every point of the book (the white paper never drops out), the fold's
  // shade never blinks on a spread-to-spread turn, and the cover glides to the first spread (no jump between frames).
  // A turn draws its pages in layers clipped to their page (a spread's picture sits half outside its clip), so each
  // picture counts only where it is drawn: its box cut by every clipping box around it. The turn's layers take no
  // pointer events, so for reading what lies under a point they are made to (wk-probe-hit, while measuring only).
  const turnState = () => {
    const L = document.querySelector('.wk-open'), stage = L.querySelector('.wk-stage-main');
    const vis = e => e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && +getComputedStyle(e).opacity > 0.05;
    const drawn = e => { const r = e.getBoundingClientRect(); let l = r.left, rt = r.right, t = r.top, b = r.bottom; for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { const cs = getComputedStyle(a); if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible' || cs.clipPath !== 'none') { const q = a.getBoundingClientRect(); l = Math.max(l, q.left); rt = Math.min(rt, q.right); t = Math.max(t, q.top); b = Math.min(b, q.bottom); } } return rt - l > 2 && b - t > 2 ? { l, r: rt, t, b } : null; };
    // A coil book's view pulls back while its sheet swings round the coil (Work ab1c5ac), so the book is wherever its stack
    // is drawn in this frame, and the swinging sheet is not the book's place.
    const coil = !!L.querySelector('.wk-coil');
    const boxes = [...L.querySelectorAll(coil ? '.wk-reading-sheet img' : '.wk-reading-sheet img, .wk-turn img')].filter(vis).map(drawn).filter(Boolean);
    let l = 1e9, r = -1e9, t = 1e9, b = -1e9;
    for (const q of boxes) { l = Math.min(l, q.l); r = Math.max(r, q.r); t = Math.min(t, q.t); b = Math.max(b, q.b); }
    // Under each point: skip what is drawn over the pages (the turn's cast shadow, the fold's shade, the coil and its
    // holes), then the first thing must be a page or its paper, not the stage behind the book.
    const over = e => !!e.closest('.wk-turn-cast, .wk-coil, .wk-holes, .wk-fold, .wk-turn-coil, .wk-turn-tone, .wk-dress');
    const pageLike = e => (e.tagName === 'IMG' && !!e.closest('.wk-turn, .wk-reading-sheet')) || !!e.closest('.wk-reading-sheet, .wk-turn-base, .wk-turn-under, .wk-turn-leaf, .wk-turn-pages');
    const B = coil && boxes.length ? { l: l + 2, r: r - 2, t: t + 2, b: b - 2 } : window.__wkBook; let holes = 0;
    if (B) for (const fx of [0.08, 0.25, 0.42, 0.5, 0.58, 0.75, 0.92]) for (const fy of [0.2, 0.5, 0.8]) { const x = B.l + (B.r - B.l) * fx, y = B.t + (B.b - B.t) * fy; const top = document.elementsFromPoint(x, y).find(e => (stage.contains(e) || e.closest('.wk-turn')) && vis(e) && !over(e)); if (!top || !pageLike(top)) holes++; }
    const folds = [...L.querySelectorAll('.wk-fold')].filter(vis).length;
    return { c: boxes.length ? Math.round((l + r) / 2) : null, w: boxes.length ? Math.round(r - l) : null, holes, folds, turning: !!L.querySelector('.wk-turn') };
  };
  const probeHits = () => page.addStyleTag({ content: '.wk-turn, .wk-turn *, .wk-reading-sheet, .wk-reading-sheet * { pointer-events: auto !important; }' }).catch(() => {});
  const setBook = () => page.evaluate(() => { const L = document.querySelector('.wk-open'), e = [...L.querySelectorAll('.wk-reading-sheet img')].filter(i => i.getClientRects().length); let l = 1e9, r = -1e9, t = 1e9, b = -1e9; for (const i of e) { const q = i.getBoundingClientRect(); l = Math.min(l, q.left); r = Math.max(r, q.right); t = Math.min(t, q.top); b = Math.max(b, q.bottom); } window.__wkBook = e.length ? { l: l + 2, r: r - 2, t: t + 2, b: b - 2 } : null; return window.__wkBook; });
  const pageNext = async () => { const h = await visible(page, '.wk-open .wk-page-next'); if (h) await clickHandle(page, h); return !!h; };
  for (const [at, ids, mode] of [['print/324dundas-1', '0ed8a42c', 'fold'], ['print/1270central-1', '8ed93b1c', 'fold'], ['print/2186bevan-1', 'eb092f21', 'fold'], ['print/401logan-1', '042b6994', 'coil'], ['print/1york-1', '2a5eebd0', 'coil'], ['print/crossargus-1', '99c444d8', 'coil'], ['print/300geary-1', '2d633dbf', 'coil'], ['print/1king-1', '8f23a03f', 'fold'], ['print/cs-spadina-1', '2499a13b', 'fold']]) {
    await wkOpen(page, at, 3000);
    await probeHits();
    const coil = await page.evaluate(() => !!document.querySelector('.wk-open .wk-coil') && !!document.querySelector('.wk-open .wk-holes'));
    // Turn 1: the cover (or first sheet) to what follows; turn 2: one spread or sheet to the next, with the book standing still.
    await framesStart(page, turnState);
    const t1 = await pageNext(); await page.waitForTimeout(1900);
    const f1 = await framesStop(page);
    await setBook();
    await framesStart(page, turnState);
    const t2 = await pageNext(); await page.waitForTimeout(1900);
    const f2 = await framesStop(page);
    // Each step is counted per 60 Hz frame (16.7 ms): the headless browser here skips frames under load, and a skipped
    // frame doubles the step it measures without any jump on a real screen. The raw step is reported beside it.
    const gap = i => Math.max(16.7, f1[i].t - f1[i - 1].t);
    const raw = f1.map((x, i) => i && x.v.c != null && f1[i - 1].v.c != null ? Math.abs(x.v.c - f1[i - 1].v.c) : 0);
    const steps = raw.map((d, i) => i ? d * 16.7 / gap(i) : 0), at60 = steps.indexOf(Math.max(0, ...steps)), atRaw = raw.indexOf(Math.max(0, ...raw));
    const jump = Math.round(Math.max(0, ...steps) * 10) / 10;
    const holes = f2.filter(x => x.v.holes).length, worst = Math.max(0, ...f2.map(x => x.v.holes));
    const noFold = mode === 'fold' ? f2.filter(x => !x.v.folds).length : 0;
    const name = at.split('/')[1];
    ok(area, `${name}: from the cover the book glides to its new place, no jump between frames (${ids}${ids === '8ed93b1c' ? '' : ', 8ed93b1c'})`, t1 && f1.some(x => x.v.turning) && jump <= 40, `largest step ${jump}px per 60 Hz frame (${at60 > 0 ? Math.round(raw[at60]) + 'px in ' + Math.round(f1[at60].t - f1[at60 - 1].t) + ' ms' : '-'}; largest raw ${atRaw > 0 ? Math.round(raw[atRaw]) + 'px in ' + Math.round(f1[atRaw].t - f1[atRaw - 1].t) + ' ms' : '-'}) over ${f1.length} frames`);
    ok(area, `${name}: through a turn the pages and their white paper never drop out (${ids}${ids === '8ed93b1c' ? '' : ', 8ed93b1c'})`, t2 && f2.some(x => x.v.turning) && !holes, `${holes} of ${f2.length} frames show the background, at most ${worst} of 21 points`);
    if (mode === 'fold') ok(area, `${name}: the fold’s shade stays through a spread-to-spread turn (${ids}${ids === '0ed8a42c' ? '' : ', 0ed8a42c'})`, t2 && !noFold, `${noFold} of ${f2.length} frames without it`);
    else {
      ok(area, `${name}: flips coil bound, with the coil and its holes showing (${ids})`, coil, '');
      // Dan's pick under Needs you (12-08): no pull-back. Through a sheet-to-sheet turn the stack neither slides nor shrinks.
      const st = f2.filter(x => x.v.c != null && x.v.w != null), c0 = st.length ? st[0].v.c : 0, w0 = st.length ? st[0].v.w : 0;
      const dc = Math.max(0, ...st.map(x => Math.abs(x.v.c - c0))), dw = Math.max(0, ...st.map(x => Math.abs(x.v.w - w0)));
      ok(area, `${name}: the book stays put while a page swings round the coil, no pull-back (your pick, 12-08)`, t2 && f2.some(x => x.v.turning) && st.length > 10 && dc <= 1.5 && dw <= 1.5, `stack moved ${dc}px, width changed ${dw}px over ${st.length} frames`);
    }
  }
  for (const at of ['print/2198third-1', 'print/1352tonolli-1', 'print/530richmond-1', 'print/324dundas-1', 'print/1king-1', 'print/cs-spadina-1']) {
    await wkOpen(page, at, 2400);
    const b = await page.evaluate(() => ({ coil: !!document.querySelector('.wk-open .wk-coil'), sheets: document.querySelectorAll('.wk-open .wk-reading-sheet img').length, next: !!document.querySelector('.wk-open .wk-page-next') }));
    const why = /1king/.test(at) ? '8f23a03f: a facing-pages booklet' : /spadina/.test(at) ? '2499a13b: the flyer as a flip book, not screenshots' : '042b6994: only the flyers you named turn coil bound';
    ok(area, `${at.split('/')[1]}: a folded booklet you can turn, no coil (${why})`, !b.coil && b.sheets > 0 && b.next, JSON.stringify(b));
  }

  // H32. Bevan's small note: an i in a circle on its left, smaller than the words, its bottom on the flyer's (b4c9a1e5).
  {
    await wkOpen(page, 'print/2186bevan-1', 3000);
    const n = await page.evaluate(() => {
      const L = document.querySelector('.wk-open'), note = [...L.querySelectorAll('.wk-column p, .wk-column div')].find(p => /placeholder/i.test(p.textContent) && p.children.length <= 3);
      if (!note) return { err: 'no note' };
      const words = L.querySelector('.wk-words'), icon = note.querySelector('svg'), text = [...note.childNodes].find(c => c.nodeType === 1 && c !== icon && /placeholder/i.test(c.textContent)) || note;
      const sheet = [...L.querySelectorAll('.wk-reading-sheet img')].filter(i => i.getClientRects().length).map(i => i.getBoundingClientRect()).sort((a, b) => b.bottom - a.bottom)[0];
      const r = note.getBoundingClientRect(), ib = icon ? icon.getBoundingClientRect() : null, tb = text.getBoundingClientRect();
      return { text: note.textContent.trim(), icon: !!icon && !!icon.querySelector('circle') && ib.right <= tb.left + 1, small: parseFloat(getComputedStyle(text).fontSize) < parseFloat(getComputedStyle(words).fontSize), bottom: sheet ? Math.round(r.bottom - sheet.bottom) : null, wordsAlone: !/placeholder|confidential/i.test(words.textContent) };
    });
    ok(area, '2186 Bevan Avenue: the placeholder line is a small note with an i in a circle on its left, out of the words (b4c9a1e5)', !n.err && n.icon && n.small && n.wordsAlone, JSON.stringify(n));
    ok(area, '2186 Bevan Avenue: the note leads with why, confidentiality (b4c9a1e5, 12-07 22:57)', !n.err && /^\W*Client details are confidential, so I[’']ve swapped every name, address and figure here for a placeholder\.?\s*$/.test(n.text.replace(/\s+/g, ' ')), n.err || n.text);
    ok(area, '2186 Bevan Avenue: that note’s bottom lines up with the flyer’s bottom (b4c9a1e5)', !n.err && n.bottom != null && Math.abs(n.bottom) <= 2, n.err || `${n.bottom}px`);
  }
  // H33. The HMC report piece holds the whole report: 28 pages.
  {
    await wkOpen(page, 'print/cs-hmc-report-1', 2400);
    const p = await page.evaluate(() => { const l = document.querySelector('.wk-open .wk-page-label'); const m = l && l.textContent.match(/of (\d+)/); return m ? +m[1] : 0; });
    ok(area, 'HMC 2020/21 Annual Report: the whole report, 28 pages (61110422)', p === 28, `${p} pages`);
  }

  // I35 (c89a89bf, 12-07 22:44 "on the bottom, not the top left"). In a road the bar at the bottom is three buttons: a back
  // arrow, the name of the current one, a next arrow, the arrows staying put from step to step. The heading at the top
  // left is the road's name again, with no arrows (as before build 36).
  {
    await page.goto('about:blank'); await page.goto(BASE + 'site/work/'); await page.waitForTimeout(2600);
    const sign = await visible(page, 'button.w-sign', { text: 'Print' });
    if (sign) { await clickHandle(page, sign); await page.waitForTimeout(2600); }
    const bar = () => page.evaluate(() => {
      const v = e => e && !e.hidden && e.getClientRects().length && e.checkVisibility({ opacityProperty: true, visibilityProperty: true });
      const st = [...document.querySelectorAll('.wk-stepper')].filter(v).pop();
      const bs = st ? [...st.querySelectorAll('button')].filter(v) : [];
      const r = e => { const q = e.getBoundingClientRect(); return [Math.round(q.left), Math.round(q.top), Math.round(q.width), Math.round(q.height)]; };
      return { n: bs.length, boxes: bs.map(r), texts: bs.map(b => b.textContent.replace(/\s+/g, ' ').trim()), labels: bs.map(b => b.getAttribute('aria-label') || ''), headArrows: [...document.querySelectorAll('.w-road-arrow')].filter(v).length, title: ((document.querySelector('.w-road-title:not(.w-name-sizer)') || {}).textContent || '').trim(), open: [...document.querySelectorAll('.wk-open .wk-open-title')].filter(v).map(t => t.textContent.trim()).pop() || '' };
    });
    const press = async i => { const hs = []; for (const h of await page.$$('.wk-stepper button')) if (await h.isVisible()) hs.push(h); const h = i < 0 ? hs[hs.length + i] : hs[i]; if (h) { await clickHandle(page, h); await page.waitForTimeout(2600); } return !!h; };
    const b0 = await bar(); await press(-1); const b1 = await bar(); await press(-1); const b2 = await bar(); await press(0); const b3 = await bar();
    const three = b => b && b.n === 3 && b.labels[0] && b.labels[2] && !b.texts[0].replace(/[←→‹›<>]/g, '') && !b.texts[2].replace(/[←→‹›<>]/g, '') && b.texts[1];
    const same = (a, b, i) => a && b && a.boxes[i] && b.boxes[i] && a.boxes[i].every((q, j) => Math.abs(q - b.boxes[i][j]) <= 1);
    ok(area, 'Four winds: in a road the bar at the bottom is three buttons, a back arrow, the name of the current one, a next arrow (c89a89bf)', [b0, b1, b2].every(three) && (!b1.open || b1.texts[1].includes(b1.open)) && (!b2.open || b2.texts[1].includes(b2.open)), JSON.stringify([b0, b1, b2].map(b => ({ texts: b.texts, labels: b.labels, open: b.open }))));
    ok(area, 'Four winds: the arrows stay in place from step to step, and next then back returns to the same one (c89a89bf)', same(b0, b1, 0) && same(b0, b1, 2) && same(b1, b2, 0) && same(b1, b2, 2) && b1.texts[1] !== b2.texts[1] && b3.texts[1] === b1.texts[1], JSON.stringify([b0, b1, b2, b3].map(b => ({ boxes: b.boxes, name: b.texts[1] }))));
    ok(area, 'Four winds: the heading at the top left is the road’s name again, no arrows (c89a89bf)', [b0, b1, b2].every(b => b.headArrows === 0 && b.title), JSON.stringify([b0, b1, b2].map(b => ({ title: b.title, arrows: b.headArrows }))));
  }

  await shot(page, 'wknotes-end');
  ok(area, 'no console errors', !s.errors.length, s.errors.slice(0, 3).join(' | '));
  await s.ctx.close();
}

// ---------- Work on small screens (Work 9ee5b6a, Dan's "not enough height on some small screens", 12-08) ----------
// The chart shows on phones that showed "The chart needs a taller window" on be00c03; since Work 8c023f9's planner fix
// (the narrower phone pill) 800x260 shows it too.
// Try it on a phone held sideways gives the live office map the stage's width.
async function checkWkSmall() {
  const area = 'wksmall';
  for (const [w, h, want] of [[375, 548, 'false'], [375, 530, 'false'], [390, 420, 'false'], [667, 270, 'false'], [844, 260, 'false'], [800, 260, 'false']]) {
    const s = await open('site/work/', { w, h, ctxOpts: { isMobile: true, hasTouch: true } });
    await s.page.waitForFunction(() => document.querySelector('.c-winds')?.hasAttribute('data-too-low'), null, { timeout: 20000 }).catch(() => {});
    await s.page.waitForTimeout(2500);
    const r = await s.page.evaluate(() => {
      const c = document.querySelector('.c-winds');
      const vis = e => { const q = e.getBoundingClientRect(); return q.width > 0 && q.height > 0 && e.checkVisibility({ opacityProperty: true, visibilityProperty: true }); };
      const els = c ? [...c.querySelectorAll('*')].filter(vis) : [];
      const out = els.filter(e => { const q = e.getBoundingClientRect(); return q.right > innerWidth + 1 || q.left < -1; }).length;
      return { tooLow: c && c.getAttribute('data-too-low'), shown: els.length, outside: out, scrollW: document.documentElement.scrollWidth };
    });
    await shot(s.page, `wksmall-${w}x${h}`);
    ok(area, want === 'false' ? `${w}x${h} phone: the chart shows, no "needs a taller window" (Work ${w === 800 ? '8c023f9' : '9ee5b6a'})` : `${w}x${h} phone: still too low, so the message shows, as before`, r.tooLow === want && r.scrollW <= w, JSON.stringify(r));
    ok(area, `${w}x${h}: no console errors`, !s.errors.length, s.errors.slice(0, 3).join(' | '));
    await s.ctx.close();
  }
  {
    const s = await open('site/work/#screen/lennard-office-map-1', { w: 844, h: 390, ctxOpts: { isMobile: true, hasTouch: true } });
    await s.page.waitForTimeout(2400);
    const TRY = 'button[aria-label="Try it live"]';
    let tryIt = await visible(s.page, TRY);
    if (!tryIt) { const any = await s.page.$(TRY); if (any) { await any.evaluate(b => b.scrollIntoView({ block: 'center' })); await s.page.waitForTimeout(600); tryIt = await visible(s.page, TRY); } }
    if (tryIt) await clickHandle(s.page, tryIt);
    const ready = !!tryIt && await s.page.waitForFunction(() => { const f = document.querySelector('iframe.wk-live-frame'); return !!f && !f.hasAttribute('aria-hidden'); }, null, { timeout: 15000 }).then(() => true, () => false);
    await s.page.waitForTimeout(800);
    const r = await s.page.evaluate(() => {
      const f = document.querySelector('iframe.wk-live-frame'), st = f && f.closest('.wk-stage');
      const box = e => { if (!e) return null; const q = e.getBoundingClientRect(); return [Math.round(q.left), Math.round(q.top), Math.round(q.width), Math.round(q.height)]; };
      return { frame: box(f), stage: box(st), scrollW: document.documentElement.scrollWidth, markers: f ? f.contentDocument.querySelectorAll('#markers > *').length : 0 };
    });
    await shot(s.page, 'wksmall-844x390-live-map');
    ok(area, '844x390 phone, Lennard office map, Try it: the live map is as wide as the stage, 444 x 356 (Work 9ee5b6a)', ready && !!r.frame && r.frame[2] === 444 && r.frame[3] === 356 && !!r.stage && Math.abs(r.stage[2] - r.frame[2]) <= 1 && r.scrollW <= 844 && r.markers > 0, JSON.stringify({ ready, ...r }));
    ok(area, '844x390: no console errors', !s.errors.length, s.errors.slice(0, 3).join(' | '));
    await s.ctx.close();
  }
}

// ---------- The review flag ----------
async function checkReview() {
  const s = await open('site/?review&t', { w: 1440, h: 900 });
  await s.page.waitForTimeout(2500);
  const cs = await s.page.$('.hero-links a.stg-wide');
  const to = await cs.getAttribute('href');
  ok('review', 'with ?review, the journey’s joins carry it', to === './case-studies/?review', to);
  await s.ctx.close();
  const c = await open('site/case-studies/?review', { w: 1440, h: 900 });
  await c.page.waitForTimeout(1500);
  const marks = await c.page.evaluate(() => ({ nodraft: !!document.querySelector('.nodraft'), work: document.querySelector('.hdr-links a[href*="work"]') && document.querySelector('.hdr-links a[href*="work"]').getAttribute('href') }));
  ok('review', 'case studies with ?review shows its draft marks and keeps the flag', !marks.nodraft && marks.work === '../work/?review', JSON.stringify(marks));
  await shot(c.page, 'review-cases');
  await c.ctx.close();
  const v = await open('site/case-studies/', { w: 1440, h: 900 });
  await v.page.waitForTimeout(1500);
  ok('review', 'case studies without it hides them', await v.page.evaluate(() => !!document.querySelector('.nodraft')));
  await v.ctx.close();
}

// ---------- The sketches: talk=a|b and menu=a|b (the cover opens them through the front page) ----------
const inPanel = (page, sel) => page.evaluateHandle(sel => { const h = document.getElementById('stg-panel'); return h ? h.shadowRoot.querySelector(sel) : null; }, sel).then(h => h.asElement());
const sketchGeo = page => page.evaluate(() => {
  const root = document.getElementById('stg-panel').shadowRoot, d = root.querySelector('dialog');
  const box = el => { if (!el) return null; const b = el.getBoundingClientRect(); return { l: b.left, t: b.top, r: b.right, b: b.bottom, cy: b.top + b.height / 2 }; };
  const ink = el => { if (!el) return null; const g = document.createRange(); g.selectNodeContents(el); const b = g.getBoundingClientRect(); return { l: b.left, r: b.right, cy: b.top + b.height / 2 }; };
  const big = root.querySelector('.big .addr');
  return { take: d.dataset.take, view: d.dataset.view, open: d.open, modal: d.matches(':modal'), focus: root.activeElement ? root.activeElement.id || root.activeElement.textContent.trim().slice(0, 16) : '',
    dialog: box(d), mark: box(root.querySelector('.rep-mark')), close: root.querySelector('.rep-x .burger') ? box(root.querySelector('.rep-x .burger')) : ink(root.querySelector('.rep-close')), name: ink(root.querySelector('.rep-page')), big: big ? Math.max(...[...big.querySelectorAll('.l')].map(l => l.getBoundingClientRect().left + l.scrollWidth)) : null,
    vw: innerWidth, vh: innerHeight };
});
const near = (a, b, d = 1.5) => a != null && b != null && Math.abs(a - b) <= d;
const pageBox = (page, sel, text) => page.evaluate(([sel, text]) => {
  const el = [...document.querySelectorAll(sel)].find(e => !text || e.textContent.trim().toLowerCase() === text);
  if (!el) return null;
  // Its ink: the words, or the hamburger's box (its name is in a hidden span).
  const bg = el.querySelector('.stg-burger'), g = document.createRange(); g.selectNodeContents(el);
  const t = bg ? bg.getBoundingClientRect() : g.getBoundingClientRect(), b = el.getBoundingClientRect();
  const pb = parseFloat(getComputedStyle(el).paddingBottom) || 0;
  return { l: b.left, t: b.top, r: b.right, b: b.bottom, h: b.height, cb: b.bottom - pb, tl: t.left, tr: t.right, cy: t.top + t.height / 2 };
}, [sel, text]);

async function tryCopy(s, area, sel, said) {
  const btn = await inPanel(s.page, sel);
  await clickHandle(s.page, btn); await s.page.waitForTimeout(300);
  const shown = await s.page.evaluate(said => { const r = document.getElementById('stg-panel').shadowRoot; return (r.querySelector(said) || {}).textContent || ''; }, said);
  const clip = await s.page.evaluate(() => navigator.clipboard.readText().catch(e => 'read failed: ' + e.message));
  const shownAddr = await panelAddr(s.page);
  ok(area, 'Copy puts the shown address on the clipboard and says so', /^Copied/.test(shown) && ADDR.test(clip) && clip === shownAddr, `${shown}, clipboard matches the card: ${clip === shownAddr}`);
}
async function tabInside(s, area) {
  await s.page.evaluate(() => document.getElementById('stg-panel').shadowRoot.getElementById('stg-t').focus());
  const seen = [];
  for (let i = 0; i < 7; i++) {
    await s.page.keyboard.press('Tab');
    seen.push(await s.page.evaluate(() => { const a = document.activeElement; if (a && a.id === 'stg-panel') { const x = a.shadowRoot.activeElement; return x ? (x.textContent.trim().slice(0, 14) || x.tagName) : 'panel'; } return !a || a === document.body ? 'browser' : 'PAGE:' + (a.textContent.trim().slice(0, 14) || a.tagName); }));
  }
  ok(area, 'Tab moves through the panel and never onto the page', seen.every(f => !f.startsWith('PAGE:')), seen.join(' > '));
}
async function escapeBack(s, area, opener, word) {
  await s.page.keyboard.press('Escape'); await s.page.waitForTimeout(600);
  const g = await panel(s.page), back = await activeText(s.page);
  ok(area, 'Escape closes it the way it came and focus returns to ' + word, !g.open && back.toLowerCase().startsWith(word.toLowerCase()), `open ${g.open}, focus on "${back.slice(0, 20)}"`);
}

async function checkTakes() {
  const perms = { permissions: ['clipboard-read', 'clipboard-write'] };
  for (const take of ['a', 'b']) for (const [w, h] of [[1440, 900], [390, 844]]) {
    const area = `talk ${take.toUpperCase()} ${w}`;
    // On a phone the header holds Menu, and Contact is in the menu.
    const phone = w < 720, word = phone ? 'Menu' : 'Contact';
    // menu A leads to Let's chat on a phone (B holds the address itself).
    const s = await open(`site/?talk=${take}${phone ? '&menu=a' : ''}`, { w, h, ctxOpts: { ...perms, ...(phone ? { isMobile: true, hasTouch: true } : {}) } });
    await heroReady(s.page);
    const opener = await visible(s.page, '.hero-links > *', { text: word });
    const at = await pageBox(s.page, '.hero-links > *', word.toLowerCase());
    const mk = await pageBox(s.page, 'a.hero-mark');
    const openTalk = async () => {
      await clickHandle(s.page, opener);
      if (phone) { await s.page.waitForTimeout(500); await clickHandle(s.page, await inPanel(s.page, '[data-act="talk"]')); }
      await s.page.waitForTimeout(900);
    };
    await openTalk();
    const g = await sketchGeo(s.page);
    ok(area, `${phone ? 'Menu, then Contact,' : 'Contact'} opens take ${take.toUpperCase()} as a modal dialog, focus on its title`, g.open && g.view === 'talk' && g.take === take && g.modal && g.focus === 'stg-t', `${g.view} ${g.take} ${g.modal} ${g.focus}`);
    await shot(s.page, `takes-talk-${take}-${w}`);
    if (take === 'a' && w >= 720) ok(area, 'the card hangs under Contact, right edges together', near(g.dialog.r, at.r) && near(g.dialog.t, at.cb + 18), `card ${g.dialog.r.toFixed(1)},${g.dialog.t.toFixed(1)}; Contact ${at.r.toFixed(1)},${at.cb.toFixed(1)}`);
    if (take === 'a' && w < 720) ok(area, 'the card sits 12 px in from the phone’s sides and bottom', near(g.dialog.l, 12) && near(g.dialog.r, w - 12) && near(g.dialog.b, h - 12), `${g.dialog.l},${g.dialog.r},${g.dialog.b}`);
    if (take === 'b') {
      ok(area, 'the mark is drawn again exactly where the page has it', near(g.mark.l, mk.l, .6) && near(g.mark.t, mk.t, .6) && near(g.mark.b, mk.b, .6), `${g.mark.l},${g.mark.t},${g.mark.b} vs ${mk.l},${mk.t},${mk.b}`);
      ok(area, phone ? 'the X takes the hamburger’s place: same right edge and line' : `Close takes ${word}’s place: same right edge and line`, near(g.close.r, at.tr, phone ? .3 : 1.5) && near(g.close.cy, at.cy, phone ? .3 : 1.5), `${phone ? 'X' : 'Close'} ${g.close.r.toFixed(1)},${g.close.cy.toFixed(1)}; ${word} ${at.tr.toFixed(1)},${at.cy.toFixed(1)}`);
      if (phone) { const x = await xState(s.page); ok(area, 'it is the hamburger turned into an X, the page’s own hidden under it', xTurned(x), xSaid(x)); }
      ok(area, 'the big address fits the width', g.big <= g.vw - g.mark.l + 1, `ends at ${g.big && g.big.toFixed(1)} of ${g.vw}`);
    }
    await tabInside(s, area);
    await tryCopy(s, area, '[data-act="copy"]', take === 'a' ? '.pill' : '.hint');
    const cvWords = take === 'b' ? 'Resume' : 'One-page PDF', cv = await panelResume(s.page);
    ok(area, `Resume reads ${cvWords} and leads to your resume (the PDF) in a new tab`, isResume(cv, cvWords), cv.map(x => x.slice(0, 2).join(' ')).join(' | ') || 'none');
    if (cv.length) {
      s.outward.length = 0; await clickHandle(s.page, await inPanel(s.page, 'a[href$=".pdf"]')); await s.page.waitForTimeout(500);
      ok(area, 'Resume opens the PDF in a new tab, the panel staying open', s.outward.some(u => u === RESUME_URL) && (await panel(s.page)).open, s.outward[0] || 'no tab');
    }
    const said = await panelLinkedIn(s.page), words = take === 'b' ? 'LinkedIn' : LINKEDIN_SHORT;
    ok(area, `LinkedIn reads ${words} and leads to ${LINKEDIN} in a new tab`, isLinkedIn(said, words), said.map(x => x.slice(0, 2).join(' ')).join(' | '));
    const li = await inPanel(s.page, 'a[href*="linkedin"]');
    s.outward.length = 0; await clickHandle(s.page, li); await s.page.waitForTimeout(500);
    ok(area, 'LinkedIn opens the profile in a new tab', s.outward.some(u => u === LINKEDIN) && (await panel(s.page)).open, s.outward[0] || 'no tab');
    await escapeBack(s, area, opener, word);
    if (take === 'a') {
      await openTalk();
      await s.page.mouse.click(w < 720 ? w / 2 : 40, w < 720 ? 120 : h - 40); await s.page.waitForTimeout(600);
      ok(area, 'a press outside the card closes it', !(await panel(s.page)).open);
    } else {
      await openTalk();
      await clickHandle(s.page, await inPanel(s.page, '.rep-close')); await s.page.waitForTimeout(600);
      ok(area, 'Close closes it', !(await panel(s.page)).open);
    }
    const cs = await s.page.$eval('.hero-links a.stg-wide', a => a.getAttribute('href')).catch(() => '');
    if (w >= 720) ok(area, 'the take rides along the joins', cs === `./case-studies/?talk=${take}`, cs);
    ok(area, 'no console errors', !s.errors.length, s.errors.slice(0, 3).join(' | '));
    await s.ctx.close();
  }
  for (const take of ['a', 'b']) {
    const area = `menu ${take.toUpperCase()} 390`;
    const s = await open(`site/case-studies/?menu=${take}`, { w: 390, h: 844, ctxOpts: { ...perms, isMobile: true, hasTouch: true } });
    await s.page.waitForTimeout(1500);
    const menu = await visible(s.page, '.hdr-links > *', { text: 'Menu' });
    const at = await pageBox(s.page, '.hdr-links > *', 'menu');
    const here = await pageBox(s.page, '.hdr-links [aria-current]');
    const mk = await pageBox(s.page, '.hdr-mark');
    await xFrames(s.page, 1100);
    await clickHandle(s.page, menu); await s.page.waitForTimeout(1300);
    xOpening(area, await xRead(s.page));
    const g = await sketchGeo(s.page);
    ok(area, `Menu opens take ${take.toUpperCase()} as a modal dialog, focus on its title`, g.open && g.view === 'menu' && g.take === take && g.modal && g.focus === 'stg-t', `${g.view} ${g.take} ${g.modal} ${g.focus}`);
    await shot(s.page, `takes-menu-${take}`);
    ok(area, 'the header is drawn again in place: mark, page name, and the X where the hamburger was',
      near(g.mark.l, mk.l, .6) && near(g.mark.t, mk.t, .6) && near(g.name.l, here.tl) && near(g.name.cy, here.cy) && near(g.close.r, at.tr, .3) && near(g.close.cy, at.cy, .3),
      `mark ${g.mark.l},${g.mark.t} vs ${mk.l},${mk.t}; name ${g.name.l.toFixed(1)},${g.name.cy.toFixed(1)} vs ${here.tl.toFixed(1)},${here.cy.toFixed(1)}; X ${g.close.r.toFixed(1)},${g.close.cy.toFixed(1)} vs ${at.tr.toFixed(1)},${at.cy.toFixed(1)}`);
    const x = await xState(s.page);
    ok(area, 'the hamburger has turned into an X, the page’s own hidden under it', xTurned(x), xSaid(x));
    const items = await s.page.evaluate(() => [...document.getElementById('stg-panel').shadowRoot.querySelectorAll('nav a')].map(a => `${a.textContent.replace(/^0\d/, '')}${a.getAttribute('aria-current') ? '*' : ''}:${a.getAttribute('href')}`));
    ok(area, 'it lists Journey, Case studies (here), Work, each keeping the take', items.join('|') === `Journey:../?menu=${take}|Case studies*:../case-studies/?menu=${take}|Work:../work/?menu=${take}`, items.join(' | '));
    const j = await inPanel(s.page, 'nav a');
    ok(area, 'Journey opens /site/ with the take', (await follow(s, j)) === `/site/?menu=${take}`);
    await tabInside(s, area);
    if (take === 'a') {
      await clickHandle(s.page, await inPanel(s.page, '.mtalk')); await s.page.waitForTimeout(500);
      const p = await panel(s.page);
      ok(area, 'Let’s chat turns the sheet into the Let’s chat panel', p.open && p.view === 'talk', JSON.stringify(p));
      await escapeBack(s, area, menu, 'Menu');
      await clickHandle(s.page, menu); await s.page.waitForTimeout(700);
      await xFrames(s.page, 900);
      await s.page.mouse.click(195, 780); await s.page.waitForTimeout(1100);
      ok(area, 'a press below the sheet closes it', !(await panel(s.page)).open);
      xClosing(area, await xRead(s.page));
    } else {
      await tryCopy(s, area, '[data-act="copy"]', '.pill');
      await xFrames(s.page, 900);
      await escapeBack(s, area, menu, 'Menu');
      await s.page.waitForTimeout(500);
      xClosing(area, await xRead(s.page));
    }
    ok(area, 'no console errors', !s.errors.length, s.errors.slice(0, 3).join(' | '));
    await s.ctx.close();
  }
  // The same menus on the journey and on Work, where the single header added Menu: the header drawn again in place.
  for (const [where, url, here] of [['journey', 'site/?menu=', 'journey'], ['work', 'site/work/?menu=', 'work']]) for (const take of ['a', 'b']) {
    const area = `menu ${take.toUpperCase()} 390 ${where}`;
    const s = await open(url + take, { w: 390, h: 844, ctxOpts: { ...perms, isMobile: true, hasTouch: true } });
    if (where === 'journey') await heroReady(s.page); else await s.page.waitForTimeout(2000);
    const menu = await visible(s.page, '[data-stg-links] > *', { text: 'Menu' });
    const at = await pageBox(s.page, '[data-stg-links] > *', 'menu');
    const cur = await pageBox(s.page, '[data-stg-links] > [aria-current]');
    const mk = await pageBox(s.page, '[data-stg-mark]');
    await clickHandle(s.page, menu); await s.page.waitForTimeout(900);
    const g = await sketchGeo(s.page);
    ok(area, `Menu opens take ${take.toUpperCase()}`, g.open && g.view === 'menu' && g.take === take && g.modal, `${g.view} ${g.take} ${g.modal}`);
    await shot(s.page, `takes-menu-${take}-${where}`);
    ok(area, 'the header is drawn again in place: mark, page name, and the X where the hamburger was',
      near(g.mark.l, mk.l, .6) && near(g.mark.t, mk.t, .6) && near(g.name.l, cur.tl) && near(g.name.cy, cur.cy) && near(g.close.r, at.tr, .3) && near(g.close.cy, at.cy, .3),
      `mark ${g.mark.l},${g.mark.t} vs ${mk.l},${mk.t}; name ${g.name.l.toFixed(1)},${g.name.cy.toFixed(1)} vs ${cur.tl.toFixed(1)},${cur.cy.toFixed(1)}; X ${g.close.r.toFixed(1)},${g.close.cy.toFixed(1)} vs ${at.tr.toFixed(1)},${at.cy.toFixed(1)}`);
    const x = await xState(s.page);
    ok(area, 'the hamburger has turned into an X, the page’s own hidden under it', xTurned(x), xSaid(x));
    const items = await s.page.evaluate(() => [...document.getElementById('stg-panel').shadowRoot.querySelectorAll('nav a')].map(a => `${a.textContent.replace(/^0\d/, '')}${a.getAttribute('aria-current') ? '*' : ''}`));
    ok(area, 'the page you are on is the current one in the list', items.join('|') === ['Journey', 'Case studies', 'Work'].map(t => t + (t.toLowerCase() === here ? '*' : '')).join('|'), items.join(' | '));
    await escapeBack(s, area, menu, 'Menu');
    ok(area, 'no console errors', !s.errors.length, s.errors.slice(0, 3).join(' | '));
    await s.ctx.close();
  }
  // Reduced motion: the sketches open and close at once.
  const r = await open('site/case-studies/?talk=b', { w: 1440, h: 900, motion: 'reduce' });
  await r.page.waitForTimeout(1200);
  const c = await visible(r.page, '.hdr-links > *', { text: 'Contact' });
  await clickHandle(r.page, c); await r.page.waitForTimeout(150);
  const open1 = (await panel(r.page)).open;
  await r.page.keyboard.press('Escape'); await r.page.waitForTimeout(60);
  ok('takes', 'with reduced motion they open and close at once', open1 && !(await panel(r.page)).open);
  await r.ctx.close();
  const q = await open('site/case-studies/', { w: 390, h: 844, motion: 'reduce', ctxOpts: { isMobile: true, hasTouch: true } });
  await q.page.waitForTimeout(1200);
  const qm = await visible(q.page, '[data-stg-links] > *', { text: 'Menu' });
  await clickHandle(q.page, qm); await q.page.waitForTimeout(120);
  const qx = await xState(q.page);
  await q.page.keyboard.press('Escape'); await q.page.waitForTimeout(60);
  const qy = await xState(q.page);
  ok('takes', 'with reduced motion the hamburger is an X at once, and back at once', xTurned(qx) && !qy.open && qy.page && qy.page.shows && (await activeText(q.page)) === 'Menu', `${xSaid(qx)} -> ${xSaid(qy)}`);
  await q.ctx.close();
}

// ---------- Let's chat (Dan, 12-08: "wherever it says lets talk, change it to lets chat") ----------
// Nowhere in what the site serves (the pages and the kit), and in every place the words show: the card's heading, the
// phone menu's line above the address, the journey's end button and the bottom of the case studies dig.
async function checkChat() {
  const area = 'chat', TALK = /let(?:'|’|\\u2019)s talk/i, CHAT = /let(?:'|’|\\u2019)s chat/i;
  for (const [name, file] of [...build.pages.map(p => [p.name, p.out]), ['The staging kit', 'site/staging-kit/joins.js']]) {
    const t = fs.readFileSync(path.join(PUB, file), 'utf8');
    ok(area, `${name}: no “Let’s talk” anywhere in what it serves`, !TALK.test(t), (t.match(TALK) || [''])[0]);
  }
  for (const k of ['journey', 'case-studies']) { const p = build.pages.find(x => x.key === k); ok(area, `${p.name}: its own words say “Let’s chat”`, CHAT.test(fs.readFileSync(path.join(PUB, p.out), 'utf8'))); }
  // The card from Contact on a laptop, and the phone menu (B) with its line above the address.
  for (const [url, name] of [['site/', 'Journey'], ['site/case-studies/', 'Case studies'], ['site/work/', 'Work']]) {
    const s = await open(url); await s.page.waitForTimeout(3500);
    if (name === 'Journey') await heroReady(s.page);
    const c = await visible(s.page, '[data-stg-links] > *', { text: 'Contact' });
    if (c) { await clickHandle(s.page, c); await s.page.waitForTimeout(600); }
    const h = await s.page.evaluate(() => { const r = document.getElementById('stg-panel'); const t = r && r.shadowRoot.getElementById('stg-t'); return t ? t.textContent.trim() : ''; });
    ok(area, `${name}: Contact opens the card headed “Let’s chat”`, h === 'Let’s chat', h);
    await s.ctx.close();
    const m = await open(url, { w: 390, h: 844, ctxOpts: { isMobile: true, hasTouch: true } }); await m.page.waitForTimeout(3500);
    if (name === 'Journey') await heroReady(m.page);
    const menu = await visible(m.page, '[data-stg-links] > *', { text: 'Menu' });
    if (menu) { await clickHandle(m.page, menu); await m.page.waitForTimeout(800); }
    const k = await m.page.evaluate(() => { const r = document.getElementById('stg-panel'); const t = r && r.shadowRoot.getElementById('stg-ek'); return t ? t.textContent.trim() : ''; });
    ok(area, `${name} on a phone: the menu’s line above your address reads “Let’s chat”`, k === 'Let’s chat', k);
    await m.ctx.close();
  }
  const j = await open('site/'); await j.page.waitForTimeout(3000);
  const ft = await j.page.evaluate(() => [...document.querySelectorAll('button.ft-talk')].map(b => b.textContent.trim()));
  ok(area, 'the journey’s end button reads “Let’s chat”', ft.length === 1 && ft[0] === 'Let’s chat' || ft.length === 1 && ft[0] === "Let's chat", JSON.stringify(ft));
  await j.ctx.close();
  const c = await open('site/case-studies/'); await c.page.waitForTimeout(3000);
  const st = await c.page.evaluate(() => [...document.querySelectorAll('button.a-stub')].map(b => b.textContent.trim()).filter(t => /^let/i.test(t)));
  ok(area, 'the bedrock button at the bottom of the dig reads “Let’s chat”', st.length === 1 && /^Let’s chat/.test(st[0]), JSON.stringify(st));
  await c.ctx.close();
}

// ---------- What the site says about itself (site.json head; the jury's fix 4, Dan's yes 12-08) ----------
async function checkHead() {
  const area = 'head', H = cfg.head;
  const attrs = (html, re) => [...html.matchAll(re)].map(m => m[1]);
  const dec = v => v.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  for (const p of build.pages) {
    const want = H.pages[p.key], html = fs.readFileSync(path.join(PUB, p.out), 'utf8'), head = html.slice(0, html.indexOf('</head>'));
    const meta = (k, a = 'property') => attrs(head, new RegExp(`<meta ${a}="${k.replace(/[:]/g, '\\:')}" content="([^"]*)">`, 'g')).map(dec);
    const url = H.origin + want.path, img = H.origin + H.image.path, title = want.ogTitle || want.title;
    const found = {
      description: meta('description', 'name'), canonical: attrs(head, /<link rel="canonical" href="([^"]*)">/g), 'og:url': meta('og:url'), 'og:title': meta('og:title'),
      'og:description': meta('og:description'), 'og:image': meta('og:image'), 'og:image:width': meta('og:image:width'), 'og:image:height': meta('og:image:height'), 'og:image:alt': meta('og:image:alt'),
      'twitter:card': meta('twitter:card', 'name'), 'twitter:image': meta('twitter:image', 'name'), 'twitter:title': meta('twitter:title', 'name'),
    };
    const expect = { description: [want.description], canonical: [url], 'og:url': [url], 'og:title': [title], 'og:description': [want.ogDescription || want.description], 'og:image': [img],
      'og:image:width': [String(H.image.width)], 'og:image:height': [String(H.image.height)], 'og:image:alt': [H.image.alt], 'twitter:card': ['summary_large_image'], 'twitter:image': [img], 'twitter:title': [title] };
    const bad = Object.keys(expect).filter(k => JSON.stringify(found[k]) !== JSON.stringify(expect[k]));
    ok(area, `${p.name}: in its head, once each, a description, its address (${want.path}), and the link preview's title, words and picture`, !bad.length, bad.map(k => `${k}: ${JSON.stringify(found[k])}`).join('; '));
    // The jury (build 50): a search result shows about 160 characters of a description; past that it is cut mid-sentence.
    const chars = t => [...t].length;
    ok(area, `${p.name}: its description fits a search result, 160 characters at most`, chars(want.description) <= 160 && (!want.ogDescription || chars(want.ogDescription) <= 160), `${chars(want.description)} characters`);
    const icons = attrs(head, /<link rel="(?:icon|apple-touch-icon)"[^>]* href="([^"]*)">/g);
    const iconFiles = icons.map(h => path.join(path.dirname(path.join(PUB, p.out)), h));
    ok(area, `${p.name}: its tab icon links (${icons.length}) each reach the icon file`, icons.length === 3 && iconFiles.every(f => fs.existsSync(f)), icons.join(', '));
    const ld = attrs(head, /<script type="application\/ld\+json">(.*?)<\/script>/g);
    let person = null; try { person = ld.length ? JSON.parse(ld[0]) : null; } catch (_) {}
    if (want.person) ok(area, `${p.name}: says who the site is about (Person: ${H.person.name}, ${H.person.sameAs.join(', ')})`, ld.length === 1 && person && person['@type'] === 'Person' && person.name === H.person.name && person.url === H.origin + '/' && JSON.stringify(person.sameAs) === JSON.stringify(H.person.sameAs), ld.join(''));
    else ok(area, `${p.name}: no Person line of its own (the journey has it)`, !ld.length);
    const served = (html.match(/<title>([^<]*)<\/title>/g) || []), inHead = (head.match(/<title>[^<]*<\/title>/g) || []).length;
    ok(area, `${p.name}: one served title, “${want.title}”, in its head`, served.length === 1 && inHead === 1 && served[0] === `<title>${want.title}</title>`, served.join(' ') + (inHead ? '' : ' (not in the head)'));
    // The jury's fix 4: the page as sent has one h1, inside its main (the case studies and Work; the journey's comes with its next commit).
    if (p.key !== 'journey') {
      const body = html.slice(html.indexOf('</head>')).replace(/<(script|style)[\s>][\s\S]*?<\/\1>/g, ''), h1s = (body.match(/<h1[\s>]/g) || []).length, mains = (body.match(/<main[\s>]/g) || []).length;
      ok(area, `${p.name}: the page as sent has one h1, inside its main`, h1s === 1 && mains === 1 && /<main[\s>](?:(?!<\/main>)[\s\S])*<h1[\s>]/.test(body), `${h1s} h1, ${mains} main`);
    }
    ok(area, `${p.name}: nothing hides it from search engines`, !/<meta name="robots"[^>]*noindex/i.test(html));
  }
  // The titles the pages set themselves, as a visitor's tab shows them.
  for (const [url, want] of [['site/', H.pages.journey.title], ['site/case-studies/', H.pages['case-studies'].title], ['site/work/', H.pages.work.title], ['site/work/#print', 'Print | Work | Danial Endrawes'], ['site/work/#print/1king-1', / \| Danial Endrawes$/]]) {
    const s = await open(url); await s.page.waitForTimeout(4000);
    const t = await s.page.title();
    if (url === 'site/case-studies/' || url === 'site/work/') {
      const h = await s.page.evaluate(() => ({ h1: document.querySelectorAll('h1').length, main: document.querySelectorAll('main').length, inMain: !!document.querySelector('main h1') }));
      ok(area, `/${url} has one h1 once it runs, inside its main`, h.h1 === 1 && h.main === 1 && h.inMain, JSON.stringify(h));
    }
    ok(area, `the tab at /${url} reads ${want instanceof RegExp ? 'a piece’s name, then “| Danial Endrawes”' : `“${want}”`}`, want instanceof RegExp ? want.test(t) && !/\| Work \| Danial/.test(t) : t === want, t);
    await s.ctx.close();
  }
  // The files the domain serves for itself.
  for (const f of (cfg.files || []).filter(f => f.git)) {
    const b = fs.readFileSync(path.join(PUB, f.to));
    ok(area, `${f.to} is ${f.git.split(':')[1]} at ${f.git.slice(0, 7)}, byte for byte`, sha(b) === f.sha256 && !b.includes(Buffer.from('com.anthropic.claude')));
  }
  // The link preview picture is the size its tags give (an app crops or skips one that differs) and quick to fetch.
  const og = fs.readFileSync(path.join(PUB, 'site' + H.image.path)), ogW = og.readUInt32BE(16), ogH = og.readUInt32BE(20);
  ok(area, `the link preview picture is a ${H.image.width} x ${H.image.height} PNG, as its tags say, under 1 MB`, og.toString('latin1', 1, 4) === 'PNG' && og.toString('latin1', 12, 16) === 'IHDR' && ogW === H.image.width && ogH === H.image.height && og.length < 1 << 20, `${ogW} x ${ogH}, ${og.length} bytes`);
  const robots = fs.readFileSync(path.join(PUB, H.robots), 'utf8');
  ok(area, 'robots.txt lets every search engine in and names the sitemap', robots === `User-agent: *\nAllow: /\n\nSitemap: ${H.origin}/sitemap.xml\n`, JSON.stringify(robots));
  const map = fs.readFileSync(path.join(PUB, H.sitemap), 'utf8'), locs = attrs(map, /<loc>([^<]*)<\/loc>/g);
  ok(area, 'the sitemap lists the three pages at their domain addresses', JSON.stringify(locs) === JSON.stringify(Object.values(H.pages).map(p => H.origin + p.path)) && /^<\?xml version="1.0" encoding="UTF-8"\?>\n<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/.test(map), locs.join(' '));
  ok(area, `the preview’s front page opens the 404 page at #not-found`, ROUTES['not-found'] === H.notFound.to, ROUTES['not-found']);
  // The page a wrong address lands on: the site's look, its words, and every way out reaching a page.
  for (const [w, h, phone] of [[1440, 900, false], [390, 844, true], [360, 640, true]]) {
    const s = await open(H.notFound.to, { w, h, ctxOpts: phone ? { isMobile: true, hasTouch: true } : {} }); await s.page.waitForTimeout(1200);
    const r = await s.page.evaluate(() => {
      const pill = document.querySelector('.pill'), b = pill.getBoundingClientRect();
      return { lang: document.documentElement.lang, title: document.title, h1: [...document.querySelectorAll('h1')].map(x => x.textContent), font: document.fonts.check('800 48px Outfit'),
        links: [...document.querySelectorAll('a:not(.skip)')].map(a => a.href), pill: [b.width, b.height], over: document.documentElement.scrollWidth - innerWidth, nav: getComputedStyle(document.querySelector('nav')).display,
        ink: getComputedStyle(document.body).backgroundColor };
    });
    const pages = r.links.map(u => u.replace(BASE, '/')), allPages = pages.every(u => ['/site/', '/site/case-studies/', '/site/work/'].includes(u));
    ok(area, `404 page at ${w}x${h}: lang en, “Off the map | Danial Endrawes”, one heading “Off the map.”, Outfit, the site’s Ink`, r.lang === 'en' && r.title === 'Off the map | Danial Endrawes' && JSON.stringify(r.h1) === '["Off the map."]' && r.font && r.ink === 'rgb(21, 19, 20)', JSON.stringify([r.lang, r.title, r.h1, r.font, r.ink]));
    ok(area, `404 page at ${w}x${h}: every link but Skip to content reaches one of the three pages; the pill is ${phone ? '200 x 48' : '328 x 46'}; nothing runs off the side`, allPages && r.pill[0] === (phone ? 200 : 328) && r.pill[1] === (phone ? 48 : 46) && r.over <= 0 && r.nav === (phone ? 'none' : 'flex'), JSON.stringify({ pages, pill: r.pill, over: r.over, nav: r.nav }));
    // Skip to content, as on the other pages (the jury, build 50): the first Tab shows it level with the mark, clear of
    // the mark and the words by 12 px; pressed, the next Tab reaches Back to the trail.
    await s.page.keyboard.press('Tab');
    const sk = await s.page.evaluate(() => {
      const a = document.activeElement, box = e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; };
      const others = [document.querySelector('.mark'), ...document.querySelectorAll('nav a')].filter(e => e.getClientRects().length).map(box);
      const b = box(a), m = others[0];
      return { cls: a.className, text: a.textContent, inView: b[0] >= 0 && b[1] >= 0 && b[2] <= innerWidth && b[3] <= innerHeight,
        level: Math.abs((b[1] + b[3]) / 2 - (m[1] + m[3]) / 2) <= 1, clear: others.every(o => b[2] + 12 <= o[0] || b[0] >= o[2] + 12 || b[3] + 12 <= o[1] || b[1] >= o[3] + 12) };
    });
    await s.page.keyboard.press('Enter'); await s.page.waitForTimeout(200);
    await s.page.keyboard.press('Tab');
    const next = await s.page.evaluate(() => document.activeElement.className);
    ok(area, `404 page at ${w}x${h}: the first Tab shows Skip to content, level with the mark and clear of it and the words; pressed, the next Tab reaches Back to the trail`, sk.cls === 'skip' && sk.text === 'Skip to content' && sk.inView && sk.level && sk.clear && next === 'pill', JSON.stringify({ ...sk, next }));
    if (!phone) {
      const pill = await s.page.$('.pill');
      ok(area, '404 page: Back to the trail leads to the journey', (await follow(s, pill)) === '/site/');
    }
    ok(area, `404 page at ${w}x${h}: no errors`, !s.errors.length, s.errors.join(' | '));
    await shot(s.page, `head-404-${w}x${h}`);
    await s.ctx.close();
  }
  // The 404 joins the site's page fade (the jury, build 50: from it to a page and Back, the browser aborted the fade the
  // 404 didn't join and logged an error). Every page change below fades, none is aborted, nothing logs an error; and the
  // journey, reached first from the 404, plays its loader (the 404 is not one of the site's pages).
  const VTLOG = () => {
    const add = x => { try { const a = JSON.parse(sessionStorage.getItem('__vtlog') || '[]'); a.push(x); sessionStorage.setItem('__vtlog', JSON.stringify(a)); } catch (_) {} };
    addEventListener('pagereveal', e => {
      add(['reveal', location.pathname, !!e.viewTransition]);
      if (e.viewTransition) e.viewTransition.finished.then(() => add(['done', location.pathname]), () => add(['aborted', location.pathname]));
    });
  };
  for (const [how, sel, to] of [['to the case studies', '.more a[href$="case-studies/"]', '/site/case-studies/'], ['to Work', 'nav a[href$="work/"]', '/site/work/']]) {
    const s = await open(H.notFound.to, { init: VTLOG }); await s.page.waitForTimeout(1500);
    await s.page.click(sel); await s.page.waitForURL(u => new URL(u).pathname === to, { timeout: 20000 }).catch(() => {}); await s.page.waitForTimeout(3000);
    await s.page.goBack().catch(() => {}); await s.page.waitForTimeout(2500);
    const log = JSON.parse(await s.page.evaluate(() => sessionStorage.getItem('__vtlog')) || '[]');
    const faded = p => log.some(x => x[0] === 'reveal' && x[1] === p && x[2]) && log.some(x => x[0] === 'done' && x[1] === p);
    ok(area, `404 page ${how} and Back: both changes fade, nothing is aborted, no errors`, faded(to) && faded('/site/404.html') && !log.some(x => x[0] === 'aborted') && !s.errors.length, JSON.stringify(log) + (s.errors.length ? ' ' + s.errors.slice(0, 2).join(' | ') : ''));
    await s.ctx.close();
  }
  {
    const s = await open(H.notFound.to, { init: VTLOG }); await s.page.waitForTimeout(1500);
    await s.page.click('.pill'); await s.page.waitForURL(u => new URL(u).pathname === '/site/', { timeout: 20000 }).catch(() => {}); await s.page.waitForTimeout(1200);
    const j = await s.page.evaluate(() => { const L = document.querySelector('.hero-loader'), c = L && getComputedStyle(L); return { loader: !!c && c.display !== 'none' && +c.opacity > .05, back: window.__staging ? window.__staging.back : null }; });
    const log = JSON.parse(await s.page.evaluate(() => sessionStorage.getItem('__vtlog')) || '[]');
    ok(area, '404 page, Back to the trail on a first visit: the journey fades in and plays its loader', j.loader && j.back === false && log.some(x => x[0] === 'reveal' && x[1] === '/site/' && x[2]) && !s.errors.length, JSON.stringify({ ...j, log }) + (s.errors.length ? ' ' + s.errors.slice(0, 2).join(' | ') : ''));
    await s.ctx.close();
  }
}

// ---------- The header answers a pointer; Skip to content (the jury's fixes 1 and 6, Dan's yes 12-08) ----------
async function checkHover() {
  const area = 'hover';
  const rule = (page, el) => page.evaluate(e => getComputedStyle(e, '::before').transform, el);
  // The parting is the paths' translate; their transform is the page's own (the journey's letters drop and rise with it).
  const paths = page => page.evaluate(() => [...document.querySelector('[data-stg-mark] svg').children].map(e => getComputedStyle(e).translate));
  const eases = page => page.evaluate(() => [...document.querySelector('[data-stg-mark] svg').children].map(e => getComputedStyle(e).transitionProperty));
  for (const [url, name] of [['site/', 'Journey'], ['site/case-studies/', 'Case studies'], ['site/work/', 'Work']]) {
    const s = await open(url); await s.page.waitForTimeout(4000);
    if (name === 'Journey') await heroReady(s.page);
    const tp = await eases(s.page);
    ok(area, `${name}: the mark eases only its parting (translate), never the page’s own moves (transform)`, tp.every(t => t === 'translate'), JSON.stringify(tp));
    const other = await s.page.evaluateHandle(() => [...document.querySelectorAll('[data-stg-links] > :not([aria-current]):not(.stg-burger-btn)')].find(e => e.getClientRects().length && getComputedStyle(e).display !== 'none'));
    const here = await s.page.evaluateHandle(() => document.querySelector('[data-stg-links] > [aria-current]'));
    const rest = await rule(s.page, other);
    const b = await other.asElement().boundingBox(); await s.page.mouse.move(b.x + b.width / 2, b.y + b.height / 2); await s.page.waitForTimeout(500);
    const on = await rule(s.page, other), word = await s.page.evaluate(e => getComputedStyle(e).color, other);
    const hb = await here.asElement().boundingBox(); await s.page.mouse.move(hb.x + hb.width / 2, hb.y + hb.height / 2); await s.page.waitForTimeout(500);
    const onHere = await rule(s.page, here);
    ok(area, `${name}: a link draws its red rule in under a pointer and turns Paper; the page you are on keeps no rule`, rest === 'matrix(0, 0, 0, 1, 0, 0)' && on === 'matrix(1, 0, 0, 1, 0, 0)' && word === 'rgb(247, 246, 243)' && onHere === 'matrix(0, 0, 0, 1, 0, 0)', JSON.stringify({ rest, on, word, onHere }));
    await s.page.mouse.move(2, 400); await s.page.waitForTimeout(400);
    const p0 = await paths(s.page);
    const mk = await s.page.$('[data-stg-mark]'), mb = await mk.boundingBox(); await s.page.mouse.move(mb.x + mb.width / 2, mb.y + mb.height / 2); await s.page.waitForTimeout(600);
    const p1 = await paths(s.page);
    ok(area, `${name}: under a pointer the mark’s D moves 2 px left and the G 2 px right, and back`, p0.every(t => t === 'none') && p1.length === 3 && p1[2] === '-36px' && p1[0] === '36px' && p1[1] === '36px', JSON.stringify({ p0, p1 }));
    // The keyboard, as the page opened it (case studies has focus on its scroll area): Skip to content comes first,
    // shows, and takes focus past the header.
    await s.page.mouse.move(2, 400);
    await s.page.keyboard.press('Tab'); await s.page.waitForTimeout(200);
    const k = await s.page.evaluate(() => { const a = document.activeElement, r = a.getBoundingClientRect(); return { cls: a.className, text: a.textContent.trim(), top: r.top, left: r.left, h: r.height }; });
    ok(area, `${name}: the first Tab lands on Skip to content, in view`, k.cls === 'stg-skip' && k.text === 'Skip to content' && k.top >= 0 && k.left >= 0 && k.h >= 36, JSON.stringify(k));
    const clear = await skipClear(s.page);
    ok(area, `${name}: Skip to content covers neither the mark nor a header word (its focus ring included)`, clear.ok, JSON.stringify(clear));
    await s.page.keyboard.press('Enter'); await s.page.waitForTimeout(300);
    const after = await s.page.evaluate(() => { const a = document.activeElement, head = document.querySelector('[data-stg-head]'); return { tag: a.tagName, text: (a.textContent || a.getAttribute('aria-label') || '').trim().slice(0, 40), inHead: !!(head && head.contains(a)), after: !!(head && (head.compareDocumentPosition(a) & Node.DOCUMENT_POSITION_FOLLOWING)), url: location.href }; });
    ok(area, `${name}: Skip to content moves focus to the first control after the header, the address unchanged`, after.tag !== 'BODY' && !after.inHead && after.after && !/#stg-content/.test(after.url), JSON.stringify(after));
    // The header as a screen reader hears it, the same on every page: the mark a link home, then Main with the three
    // pages as links (the one you are on marked current) and Contact a button that opens a dialog.
    const heard = await srHeader(s.page);
    ok(area, `${name}: a screen reader hears the header as on every page: the mark a link home, Main with Journey, Case studies and Work as links (${name === 'Journey' ? 'Journey' : name} current), Contact a button that opens a dialog`, heard.tree === SR_HEAD && heard.current === name && heard.popup === 'dialog', JSON.stringify(heard));
    // Space presses Contact, as it presses any button, and the page under it stays put.
    const contact = await s.page.evaluateHandle(() => [...document.querySelectorAll('[data-stg-links] > [data-stg="talk"]')].find(e => e.getClientRects().length));
    await contact.asElement().focus(); await s.page.waitForTimeout(150);
    const where = () => s.page.evaluate(() => [scrollY, ...[...document.querySelectorAll('.a-scroll')].map(e => e.scrollTop)].join(','));
    const y0 = await where();
    await s.page.keyboard.press(' '); await s.page.waitForTimeout(600);
    const sp = await panel(s.page), y1 = await where();
    ok(area, `${name}: Space on Contact opens Let’s chat and the page stays put`, sp.open && sp.view === 'talk' && y1 === y0, JSON.stringify({ ...sp, y0, y1 }));
    await s.page.keyboard.press('Escape'); await s.page.waitForTimeout(600);
    ok(area, `${name}: no errors`, !s.errors.length, s.errors.join(' | '));
    await s.ctx.close();
    // A phone: no rule and no parting after a tap (no hover there).
    const m = await open(url, { w: 390, h: 844, ctxOpts: { isMobile: true, hasTouch: true } }); await m.page.waitForTimeout(3500);
    if (name === 'Journey') await heroReady(m.page);
    const fine = await m.page.evaluate(() => matchMedia('(hover: hover) and (pointer: fine)').matches);
    const rules = await m.page.evaluate(() => [...document.querySelectorAll('[data-stg-links] > :not(.stg-burger-btn)')].filter(e => e.getClientRects().length).map(e => getComputedStyle(e, '::before').transform));
    const mp = await paths(m.page);
    ok(area, `${name} on a phone: the header has no hover look to stick after a tap`, !fine && rules.every(t => t === 'matrix(0, 0, 0, 1, 0, 0)') && mp.every(t => t === 'none'), JSON.stringify({ fine, rules, mp }));
    const mh = await srHeader(m.page);
    ok(area, `${name} on a phone: a screen reader hears the mark as a link home, then Main with ${name} (current) and a Menu button that opens a dialog`, mh.tree === `- link "Danial Endrawes, home"\n- navigation "Main":\n  - link "${name}"\n  - button "Menu"` && mh.current === name && mh.popup === 'dialog', JSON.stringify(mh));
    // A keyboard on a phone or a small tablet: Skip to content still covers nothing of the header, here (390) and on
    // the smallest phone (320), where the gap beside the mark is too narrow and it sits under the mark.
    const mclear = await skipClear(m.page);
    await m.page.setViewportSize({ width: 320, height: 640 }); await m.page.waitForTimeout(800);
    const sclear = await skipClear(m.page);
    ok(area, `${name} on a phone: Skip to content covers neither the mark nor a header word, at 390 and at 320 wide`, mclear.ok && sclear.ok, JSON.stringify({ at390: mclear, at320: sclear }));
    await m.page.evaluate(() => document.activeElement && document.activeElement.blur());
    await m.page.setViewportSize({ width: 390, height: 844 }); await m.page.waitForTimeout(800);
    // Space presses Menu (a keyboard on a tablet or a phone), and the page under it stays where it was.
    const burgerBtn = await m.page.evaluateHandle(() => [...document.querySelectorAll('[data-stg-links] > [data-stg="menu"]')].find(e => e.getClientRects().length));
    await burgerBtn.asElement().focus(); await m.page.waitForTimeout(150);
    const at0 = await m.page.evaluate(() => [scrollY, ...[...document.querySelectorAll('.a-scroll')].map(e => e.scrollTop)].join(','));
    await m.page.keyboard.press(' '); await m.page.waitForTimeout(700);
    const mp2 = await panel(m.page), at1 = await m.page.evaluate(() => [scrollY, ...[...document.querySelectorAll('.a-scroll')].map(e => e.scrollTop)].join(','));
    ok(area, `${name} on a phone: Space on Menu opens the menu and the page stays put`, mp2.open && mp2.view === 'menu' && at1 === at0, JSON.stringify({ ...mp2, at0, at1 }));
    await m.page.keyboard.press('Escape'); await m.page.waitForTimeout(600);
    await m.ctx.close();
  }
}

// ---------- Work: the Lennard homepage video (0a24e7c, 12-08) ----------
async function checkLHome() {
  const area = 'lhome';
  const s = await open('site/work/#video/lennard-home-1'); await s.page.waitForTimeout(4000);
  const a = await s.page.evaluate(() => { const o = document.querySelector('.wk-open'); return o ? { h: [...o.querySelectorAll('h1,h2,h3')].map(h => h.textContent.trim()), img: [...o.querySelectorAll('img')].map(i => i.getAttribute('src')), done: [...o.querySelectorAll('img')].every(i => i.complete && i.naturalWidth > 0) } : null; });
  ok(area, 'the piece opens with its own thumbnail', a && a.h[0] === 'Lennard homepage video' && a.img.includes('media/v-lennard-home.webp') && a.done, JSON.stringify(a));
  const play = await visible(s.page, '.wk-open button.wk-video-button');
  if (play) { await clickHandle(s.page, play); await s.page.waitForTimeout(2500); }
  const v = await s.page.evaluate(() => [...document.querySelectorAll('.wk-open video')].map(v => ({ src: (v.currentSrc || '').split('/').pop(), muted: v.muted, loop: v.loop, paused: v.paused, t: v.currentTime, w: v.videoWidth })));
  ok(area, 'Play plays it from its own file, muted and looping (the preview’s lighter copy, 1920 wide)', v.length === 1 && v[0].src === 'lennard-home.mp4' && v[0].muted && v[0].loop && !v[0].paused && v[0].t > 0.3 && v[0].w === 1920, JSON.stringify(v));
  ok(area, 'no errors', !s.errors.length, s.errors.join(' | '));
  await s.ctx.close();
  const r = await open('site/work/#video'); await r.page.waitForTimeout(4000);
  // On its own road the sign drops its name, so the road's subtitle says the count.
  const sign = await r.page.evaluate(() => [...document.querySelectorAll('.w-road-subtitle')].filter(e => e.getClientRects().length).map(e => e.textContent.replace(/\s+/g, ' ').trim()));
  const card = await r.page.evaluate(() => !!document.querySelector('button.w-card[aria-label^="Lennard homepage video - "]'));
  ok(area, 'the Video road counts 8 pieces and has the new card', sign.length === 1 && sign[0] === '8 pieces' && card, JSON.stringify({ sign, card }));
  await r.ctx.close();
}

// The page joins (the jury's fix 7; Dan, 12-08: before launch). At the journey's end, Case studies carries the X out
// of the star: the copy shows on the case studies' first frame where the journey's X was, flies onto the page's own
// X (hidden till then), and goes once it lands; Back takes the hand-over off the journey. Work at the end hands the
// compass over the same way (out of the star, at its map-beat size; map 7000966). Under reduced motion there is no
// fade: nothing hands over.
const HAND_SPY = () => {
  addEventListener('pagereveal', e => {
    let rec = null; try { rec = JSON.parse(sessionStorage.getItem('stg-hand') || 'null'); } catch (_) {}
    const out = window.__hand = { rec: rec && { kind: rec.kind, box: rec.box }, vt: !!e.viewTransition, frames: [] }, t0 = performance.now();
    const box = n => n ? (r => [r.left, r.top, r.width, r.height].map(v => Math.round(v * 10) / 10))(n.getBoundingClientRect()) : null;
    const tick = now => {
      const fly = document.querySelector('.stg-hand'), el = document.querySelector('svg.a-x, button.w-compass[data-compass]');
      const part = el && el.querySelector(el.matches('svg') ? 'path' : 'circle.o');
      out.frames.push({ t: Math.round(now - t0), fly: box(fly), moved: !!(fly && fly.style.transform), hidden: document.documentElement.matches('.stg-hand-x, .stg-hand-compass'), own: el ? getComputedStyle(el).visibility : null, part: box(part) });
      if (now - t0 < 3500) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
  addEventListener('pageshow', e => { window.__shown = { persisted: e.persisted }; });
};
async function checkHand() {
  const runs = [['1440', { width: 1440, height: 900 }, 'no-preference'], ['390', { width: 390, height: 844, isMobile: true, hasTouch: true }, 'no-preference'], ['1440 reduced motion', { width: 1440, height: 900 }, 'reduce']];
  for (const [size, vp, motion] of runs) {
    const { width: w, height: h, ...rest } = vp, area = `hand ${size}`, calm = motion === 'reduce';
    for (const [word, path, kind] of [['Case studies', '/site/case-studies/', 'x'], ['Work', '/site/work/', 'compass']]) {
      if (calm && kind === 'compass') continue;
      const s = await open('site/', { w, h, motion, ctxOpts: rest, init: HAND_SPY });
      await s.page.waitForFunction(() => window.__jm && window.__jm.finds && document.documentElement.dataset.beat, null, { timeout: 90000 }).catch(() => {});
      await s.page.waitForTimeout(3000);
      await s.page.evaluate(() => window.__jm.go('end', { instant: true })).catch(() => {});
      await s.page.waitForTimeout(4000);
      const link = await visible(s.page, '.ft-links .ft-link', { text: word });
      const pressed = !!link && await clickHandle(s.page, link);
      await s.page.waitForURL(u => new URL(u).pathname === path, { timeout: 20000 }).catch(() => {});
      await s.page.waitForFunction(() => window.__hand && window.__hand.frames.length && window.__hand.frames[window.__hand.frames.length - 1].t >= 3400, null, { timeout: 15000 }).catch(() => {});
      const r = await s.page.evaluate(() => window.__hand || null);
      const fr = r ? r.frames : [], flying = fr.filter(f => f.fly), last = fr[fr.length - 1] || {};
      const what = kind === 'x' ? 'the X' : 'the compass', own = kind === 'x' ? 'the case studies’ X' : 'Work’s compass';
      if (calm) {
        ok(area, `${word} at the end: no fade, so nothing is handed over and the page’s own X shows`, pressed && r && !r.vt && !r.rec && !flying.length && last.own === 'visible', JSON.stringify({ pressed, vt: r && r.vt, rec: r && r.rec, flying: flying.length, own: last.own }));
      } else {
        const b = r && r.rec && r.rec.box, inWin = b && b[0] >= -1 && b[1] >= -1 && b[0] + b[2] <= w + 1 && b[1] + b[3] <= h + 1;
        ok(area, `${word} at the end: the journey hands ${what} over, whole in the window`, pressed && r && r.vt && r.rec && r.rec.kind === kind && inWin, JSON.stringify({ pressed, vt: r && r.vt, rec: r && r.rec }));
        const f0 = fr[0] && fr[0].fly, near = (p, q, d) => p && q && p.every((v, i) => Math.abs(v - q[i]) <= d);
        ok(area, `${word}: the copy shows from the page’s first frame, where the journey’s ${kind === 'x' ? 'X' : 'compass'} was`, near(f0, b, 0.6), JSON.stringify({ first: f0, was: b }));
        const startI = fr.findIndex(f => f.moved), landI = fr.findIndex((f, i) => i > startI && startI >= 0 && !f.hidden);
        const dur = startI >= 0 && landI > 0 ? fr[landI].t - fr[startI].t : null;
        // Work builds its compass from script: in the page's first frame it may not be there yet, which counts as hidden.
        ok(area, `${word}: ${own} stays hidden while the copy flies, and the flight takes about 0.7 s`, startI >= 0 && landI > 0 && fr.slice(0, landI).every(f => f.hidden && f.own !== 'visible') && dur >= 600 && dur <= 900 && fr[startI].t <= 1550, JSON.stringify({ start: startI >= 0 ? fr[startI].t : null, land: landI > 0 ? fr[landI].t : null, dur }));
        const lastFly = flying[flying.length - 1];
        ok(area, `${word}: the copy lands on ${own} (within 1.5 px)`, lastFly && near(lastFly.fly, lastFly.part, 1.5), JSON.stringify({ copy: lastFly && lastFly.fly, own: lastFly && lastFly.part }));
        ok(area, `${word}: then the copy goes and ${own} shows`, !last.fly && !last.hidden && last.own === 'visible', JSON.stringify(last));
        if (kind === 'x') {
          await s.page.goBack({ waitUntil: 'commit' }).catch(() => {});
          await s.page.waitForURL(u => new URL(u).pathname === '/site/', { timeout: 20000 }).catch(() => {});
          await s.page.waitForTimeout(2500);
          const back = await s.page.evaluate(() => ({ cls: document.documentElement.matches('.jm-hand-x, .jm-hand-compass'), shown: window.__shown || null }));
          ok(area, 'Back to the journey takes the hand-over off (its X can show and be handed over again)', !back.cls, JSON.stringify(back));
        }
      }
      ok(area, `${word}: no console errors`, !s.errors.length, s.errors.slice(0, 3).join(' | '));
      await s.ctx.close();
    }
  }
}

(async () => {
  const server = spawn(process.execPath, [path.join(__dirname, 'serve.cjs'), String(PORT)], { stdio: 'ignore' });
  const viewer = want('back') ? spawn(process.execPath, [path.join(__dirname, 'serve.cjs'), String(PORT + 1), '--no-referrer'], { stdio: 'ignore' }) : null;
  await sleep(500);
  try {
    if (want('files')) checkFiles();
    browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
    if (want('cover')) await checkCover();
    if (want('hero')) await checkHero();
    if (want('header')) await checkHeader();
    if (want('back')) await checkBack();
    if (want('cases')) await checkCases();
    if (want('work')) await checkWork();
    if (want('wknotes')) await checkWkNotes();
    if (want('wksmall')) await checkWkSmall();
    if (want('review')) await checkReview();
    if (want('takes')) await checkTakes();
    if (want('map')) await checkMap();
    if (want('mini')) await checkMini();
    if (want('timeline')) await checkTimeline();
    if (want('pause')) await checkPause();
    if (want('zoom')) await checkZoom();
    if (want('ash')) await checkAsh();
    if (want('finds')) await checkFinds();
    if (want('dig')) await checkDig();
    if (want('chat')) await checkChat();
    if (want('head')) await checkHead();
    if (want('hover')) await checkHover();
    if (want('lhome')) await checkLHome();
    if (want('hand')) await checkHand();
  } catch (e) { ok('run', 'checks ran to the end', false, e.stack.split('\n').slice(0, 3).join(' ')); }
  finally { if (browser) await browser.close(); server.kill(); if (viewer) viewer.kill(); }
  const failed = results.filter(r => !r.pass);
  fs.writeFileSync(path.join(OUT, 'report.json'), JSON.stringify({ build: build.build, at: new Date().toISOString(), passed: results.length - failed.length, failed: failed.length, results }, null, 2) + '\n');
  console.log(`\n${results.length - failed.length} of ${results.length} checks passed`);
  process.exitCode = failed.length ? 1 : 0;
})();
