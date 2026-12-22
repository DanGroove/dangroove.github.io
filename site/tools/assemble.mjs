#!/usr/bin/env node
// Staging assembler: puts the three pages of the site into one tree for the private staging preview.
//
//   node site/tools/assemble.mjs            build site/dist/publish/ (nothing recorded)
//   node site/tools/assemble.mjs --record   also add this build to site/builds.json (do this for a build you publish)
//
// Reads site/site.json. Each page is taken from a pinned commit (or a checked local file), copied byte for byte,
// and given one line: the staging kit's <script>, right after its <meta charset>. Pictures and clips are copied
// unchanged. Writes:
//   dist/publish/            what the site preview publishes: index.html (its front page, a fragment that hands
//                            straight over to the journey) and site/ (the site)
//   dist/cover/              the staging cover, published as an artifact of its own: index.html (a fragment), its
//                            pictures (cover/) and its font (fonts/)
//   dist/orig/<key>.html     each page as it came in, for the byte check
//   dist/build.json          pins, every file with its size and hash, totals against the preview's limits,
//                            the publish batches, the cover's files, and how many files still carry the preview label
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { renderCover } from '../cover/cover.mjs';
import { renderFront, routes } from '../cover/front.mjs';

const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(SITE, 'dist');
const PUB = path.join(DIST, 'publish');
const COVER = path.join(DIST, 'cover');
const ORIG = path.join(DIST, 'orig');
const TMP = path.join(DIST, 'tmp');
const HISTORY = path.join(SITE, 'builds.json');
const MB = 2 ** 20;
// The preview's limits: per version, and per publish call. Batches stay a little under the per-call limit.
const LIMITS = { versionFiles: 511, versionBytes: 256 * MB, publishFiles: 255, publishBytes: 64 * MB, fileBytes: 15e6, textFileBytes: 16e6 };
const BATCH = { files: 240, bytes: 60 * MB };
// Files made from preview copies carry this label. The launch build refuses them; staging only counts them.
const LABEL = Buffer.from('com.anthropic.claude.provided');
const KIT_FILES = ['joins.js'];

const args = process.argv.slice(2);
const RECORD = args.includes('--record');
for (const a of args) if (a !== '--record' && !a.startsWith('--since=')) fail(`Unknown argument: ${a}`);

function fail(msg) { console.error(`assemble: ${msg}`); process.exit(1); }
const sha256 = b => crypto.createHash('sha256').update(b).digest('hex');
const md5 = b => crypto.createHash('md5').update(b).digest('hex');
const git = (repo, ...a) => execFileSync('git', ['-C', repo, ...a], { maxBuffer: 1 << 30 });

const cfg = JSON.parse(fs.readFileSync(path.join(SITE, 'site.json'), 'utf8'));
const history = fs.existsSync(HISTORY) ? JSON.parse(fs.readFileSync(HISTORY, 'utf8')) : [];
const last = history[history.length - 1] || null;
const number = (last ? last.build : 0) + 1;
const now = new Date();
const et = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(now);

fs.rmSync(DIST, { recursive: true, force: true });
for (const d of [PUB, COVER, ORIG, TMP]) fs.mkdirSync(d, { recursive: true });

// The hash of a folder: every file under it (sorted by path), each as "<sha256>  <path>", hashed together.
const treeHash = dir => {
  const all = [];
  const go = (d, pre) => { for (const f of fs.readdirSync(d, { withFileTypes: true })) { if (f.isDirectory()) go(path.join(d, f.name), pre + f.name + '/'); else all.push(pre + f.name); } };
  go(dir, '');
  return sha256(all.sort().map(f => `${sha256(fs.readFileSync(path.join(dir, f)))}  ${f}\n`).join(''));
};

// ---------- Taking each page in ----------
function take(page) {
  const r = page.recipe;
  if (r.kind === 'git-file') {
    git(cfg.repo, 'cat-file', '-e', `${r.commit}^{commit}`);
    // Its pieces, when the page loads them from media/ beside it: read from the same commit (mediaPath), or, for a
    // commit that keeps them out of git, a copy staged in the container (media).
    let media = r.media || null;
    if (r.mediaPath) {
      const dir = path.join(TMP, page.key);
      fs.mkdirSync(dir, { recursive: true });
      execFileSync('tar', ['-x', '-C', dir], { input: git(cfg.repo, 'archive', '--format=tar', r.commit, r.mediaPath), maxBuffer: 1 << 30 });
      media = path.join(dir, r.mediaPath);
    }
    return { html: git(cfg.repo, 'show', `${r.commit}:${r.path}`), media, pin: { branch: r.branch, commit: r.commit, path: r.path, ...(r.mediaPath ? { media: r.mediaPath } : {}) } };
  }
  if (r.kind === 'git-pack') {
    git(cfg.repo, 'cat-file', '-e', `${r.commit}^{commit}`);
    const dir = path.join(TMP, page.key);
    fs.mkdirSync(dir, { recursive: true });
    execFileSync('tar', ['-x', '-C', dir], { input: git(cfg.repo, 'archive', '--format=tar', r.commit, ...r.extract), maxBuffer: 1 << 30 });
    const out = path.join(dir, 'out');
    // The pictures and clips staged in the container, pinned (mediaSha256) by the hash of their list of hashes, so the
    // build is the page as it was reviewed: its commit, packed with those very files.
    if (r.mediaSha256 && treeHash(r.media) !== r.mediaSha256) fail(`${page.key}: ${r.media} is not the reviewed set of pictures and clips (tree hash ${treeHash(r.media)}, expected ${r.mediaSha256})`);
    const run = r.run.map(a => a.replace('{media}', r.media).replace('{cards}', r.cards || '').replace('{out}', out));
    if (run[0] === 'node') run[0] = process.execPath;
    const res = spawnSync(run[0], run.slice(1), { cwd: dir, encoding: 'utf8' });
    if (res.status !== 0) fail(`${page.key}: ${r.run.join(' ')} failed\n${res.stdout}${res.stderr}`);
    return { html: fs.readFileSync(path.join(out, r.html)), media: path.join(out, r.mediaDir), dirs: (r.dirs || []).map(d => [d, path.join(out, d)]), pin: { branch: r.branch, commit: r.commit, ...(r.mediaSha256 ? { media: r.mediaSha256 } : {}) }, log: res.stdout.trim() };
  }
  if (r.kind === 'local-file') {
    const html = fs.readFileSync(r.path);
    if (md5(html) !== r.md5) fail(`${page.key}: ${r.path} is not the reviewed file (md5 ${md5(html)}, expected ${r.md5})`);
    return { html, media: r.media, pin: { file: r.source || r.path, md5: r.md5 } };
  }
  fail(`${page.key}: unknown recipe ${r.kind}`);
}


// The takes of the Let's chat panel and the phone menu in use: a or b (s, the first build's plain stand-in).
const PICK = { talk: 's', menu: 's', state: 'stand-in', ...(cfg.pick || {}) };
for (const k of ['talk', 'menu']) if (!['a', 'b', 's'].includes(PICK[k])) fail(`site.json pick.${k} is "${PICK[k]}", not a, b or s`);

// One font file for the three pages. Each page packs Outfit into its own file; where a page's @font-face carries
// the very bytes of the shared file, its src points at that file instead, so the font is fetched once and reused
// from the cache as the visitor moves between pages. Other fonts (the hero's Gelasio and Rokkitt) stay packed.
const FONT_FILE = path.resolve(SITE, cfg.font);
const FONT = fs.readFileSync(FONT_FILE);
const fontUrl = page => `${'../'.repeat(page.out.split('/').length - 2)}staging-kit/fonts/${path.basename(FONT_FILE)}`;
function shareFont(html, page) {
  const s = html.toString('latin1');
  const parts = [];
  let last = 0, shared = 0, saved = 0;
  for (const face of s.matchAll(/@font-face\s*\{[^}]*\}/g)) {
    for (const u of face[0].matchAll(/url\(\s*(["']?)data:font\/woff2;base64,([A-Za-z0-9+/=]+)\1\s*\)/g)) {
      if (!Buffer.from(u[2], 'base64').equals(FONT)) continue;
      const at = face.index + u.index, to = `url("${fontUrl(page)}")`;
      parts.push(html.subarray(last, at), Buffer.from(to));
      last = at + u[0].length; shared++; saved += u[0].length - to.length;
    }
  }
  parts.push(html.subarray(last));
  return { html: Buffer.concat(parts), shared, saved };
}

// What the site says about itself (site.json head), on the same line as the kit: the description, the address each
// page counts under, the link preview's title, words and picture, the tab icon, and on the journey who the site is
// about. The titles stay each page's own (a staging patch until its thread has the words). Addresses are the domain's,
// so the line is the same at launch; the icon's is relative, so it works in the preview and on the domain alike.
const escAttr = v => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
function headTags(page) {
  const H = cfg.head;
  if (!H) return '';
  const p = H.pages && H.pages[page.key];
  if (!p) fail(`${page.key}: site.json head.pages has no entry for it`);
  const up = '../'.repeat(page.out.split('/').length - 2), url = H.origin + p.path, img = H.origin + H.image.path;
  const meta = (k, v, attr = 'property') => `<meta ${attr}="${k}" content="${escAttr(v)}">`;
  const tags = [
    meta('description', p.description, 'name'),
    `<link rel="canonical" href="${escAttr(url)}">`,
    meta('theme-color', H.themeColor, 'name'),
    `<link rel="icon" type="image/svg+xml" href="${up}${H.icons.svg}">`,
    `<link rel="icon" type="image/png" href="${up}${H.icons.png}">`,
    `<link rel="apple-touch-icon" href="${up}${H.icons.png}">`,
    meta('og:site_name', H.siteName), meta('og:type', 'website'), meta('og:url', url),
    meta('og:title', p.ogTitle || p.title), meta('og:description', p.ogDescription || p.description),
    meta('og:image', img), meta('og:image:width', H.image.width), meta('og:image:height', H.image.height), meta('og:image:alt', H.image.alt),
    meta('twitter:card', 'summary_large_image', 'name'), meta('twitter:title', p.ogTitle || p.title, 'name'),
    meta('twitter:description', p.ogDescription || p.description, 'name'), meta('twitter:image', img, 'name'), meta('twitter:image:alt', H.image.alt, 'name'),
  ];
  if (p.person && H.person) {
    const ld = { '@context': 'https://schema.org', '@type': 'Person', name: H.person.name, url: H.origin + '/', sameAs: H.person.sameAs };
    tags.push(`<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`);
  }
  return tags.join('');
}

// One line in: the kit's script, right after <meta charset>, so its listeners register before the page's own,
// and (where the page shares the font) a preload, so the font file is on its way before the page's styles ask.
// Found and spliced on the raw bytes, so the rest of the page is untouched.
function inject(html, page, preload) {
  const s = html.toString('latin1');
  const m = /<meta\s+charset\s*=\s*["']?utf-8["']?\s*\/?>/i.exec(s);
  if (!m) fail(`${page.key}: no <meta charset="utf-8"> to put the kit after`);
  if (s.includes('staging-kit/joins.js')) fail(`${page.key}: already carries the staging kit`);
  const depth = page.out.split('/').length - 2; // site/index.html -> 0, site/work/index.html -> 1
  // The Let's chat panel and the phone menu the site uses (site.json "pick"), for the kit to read.
  const line = `<script src="${'../'.repeat(depth)}staging-kit/joins.js" data-page="${page.key}" data-talk="${PICK.talk}" data-menu="${PICK.menu}"></script>`
    + (preload ? `<link rel="preload" href="${fontUrl(page)}" as="font" type="font/woff2" crossorigin>` : '')
    + headTags(page);
  const at = m.index + m[0].length;
  return { out: hoistTitle(Buffer.concat([html.subarray(0, at), Buffer.from(line), html.subarray(at)]), page), at, line };
}

// The case studies and Work send their page as a body that opens with its own <title> (the shape the preview's
// pages are written in), so the title sat just inside <body>. Browsers still show it, but search, link previews and
// validators read the title from the head, so it moves there, just before </head>. Spliced on the raw bytes too.
function hoistTitle(buf, page) {
  const s = buf.toString('latin1');
  const m = /<\/head>(\s*<body[^>]*>\s*)(<title>[^<]*<\/title>)[ \t]*\r?\n?/i.exec(s);
  if (!m) return buf;
  if ((s.match(/<title[\s>]/gi) || []).length !== 1) fail(`${page.key}: more than one <title> in the page`);
  return Buffer.from(s.slice(0, m.index) + m[2] + '</head>' + m[1] + s.slice(m.index + m[0].length), 'latin1');
}

const copyTree = (from, to) => {
  const files = fs.readdirSync(from, { withFileTypes: true });
  fs.mkdirSync(to, { recursive: true });
  for (const f of files) {
    if (f.name.startsWith('.')) continue;
    if (f.isDirectory()) copyTree(path.join(from, f.name), path.join(to, f.name));
    else if (f.isFile()) fs.copyFileSync(path.join(from, f.name), path.join(to, f.name));
    else fail(`${path.join(from, f.name)} is not a plain file`);
  }
};

// Work's small card pictures, in one file (page option inlineCards). The preview holds at most 511 files, and Work
// alone brings about 420, half of them the small copies its cards show first. So, in the preview only, those copies
// travel together in stg-cards.js beside the page, each the very bytes of its file as a data: address, and the page's
// one function that names a card file (cardPath) asks that list first. Every other byte of the page is its own.
const CARD_FROM = "const cardPath=name=>'media/'+(cardFiles.has(name)?'card/':'')+name+'.webp';";
const CARD_TO = "const cardPath=name=>cardFiles.has(name)&&self.__stgCards&&self.__stgCards[name]||'media/'+(cardFiles.has(name)?'card/':'')+name+'.webp';";
const CARD_BEFORE = '<script>\nwindow.WK_DATA=';
const CARD_LINE = '<script src="stg-cards.js"></script>\n';
function inlineCards(html, page, media) {
  const s = html.toString('latin1');
  const count = (t, w) => t.split(w).length - 1;
  if (count(s, CARD_FROM) !== 1) fail(`${page.key}: its cardPath is not the one staging knows (found ${count(s, CARD_FROM)} times): look at core.js before taking it in`);
  if (count(s, CARD_BEFORE) !== 1) fail(`${page.key}: no single data block (${JSON.stringify(CARD_BEFORE)}) to put the cards before`);
  const m = /window\.WK_CARDS=(\[[^\]]*\]);/.exec(s);
  if (!m) fail(`${page.key}: no WK_CARDS list`);
  const names = JSON.parse(m[1]);
  const dir = path.join(media, 'card');
  const have = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => !f.startsWith('.')) : [];
  const want = names.map(n => n + '.webp');
  if (have.length !== want.length || want.some(f => !have.includes(f))) fail(`${page.key}: its card folder holds ${have.length} files, its WK_CARDS names ${want.length}`);
  const map = {};
  for (const n of names) map[n] = 'data:image/webp;base64,' + fs.readFileSync(path.join(dir, n + '.webp')).toString('base64');
  const at = s.indexOf(CARD_BEFORE);
  const spliced = Buffer.concat([html.subarray(0, at), Buffer.from(CARD_LINE), html.subarray(at)]).toString('latin1').replace(CARD_FROM, CARD_TO);
  const js = `// Staging only: Work's ${names.length} card pictures, byte for byte, as data: addresses (see site/README.md).\nself.__stgCards=${JSON.stringify(map)};\n`;
  return { html: Buffer.from(spliced, 'latin1'), js, cards: { at, line: CARD_LINE, from: CARD_FROM, to: CARD_TO, file: 'stg-cards.js', names: names.length } };
}

// Staging patches (page option patches: files in site/patches/). A fix Dan asks for on the preview that belongs to a
// page's own code shows at once as exact find and replace pairs on the pinned page, until the page's thread folds the
// same change in and the pin moves. Each find must be in the page exactly once. A pinned page that already holds a
// replace stops the build, so a patch never outlives the change it stands in for.
function patchPage(html, page) {
  const count = (b, w) => { if (!w.length) return 0; let n = 0; for (let i = b.indexOf(w); i >= 0; i = b.indexOf(w, i + w.length)) n++; return n; };
  const applied = [];
  for (const file of page.patches) {
    const raw = fs.readFileSync(path.join(SITE, file)), doc = JSON.parse(raw.toString('utf8'));
    for (const pair of doc.pairs) {
      const find = Buffer.from(pair.find), put = Buffer.from(pair.replace);
      // A pair that only removes text (an empty replace) is known to be folded in when its find is gone, below.
      if (put.length && count(html, put)) fail(`${page.key}: its pin already has "${pair.what}" (${file}): re-pin, then delete the patch`);
      const n = count(html, find);
      if (n !== 1) fail(`${page.key}: "${pair.what}" (${file}) is in the pinned page ${n} times, not once: ${!n && !put.length ? 'a removal the pin may already hold: re-pin, then delete the patch' : 'look at its source before taking it in'}`);
      const at = html.indexOf(find);
      html = Buffer.concat([html.subarray(0, at), put, html.subarray(at + find.length)]);
    }
    applied.push({ file, sha256: sha256(raw), pairs: doc.pairs.map(p => p.what) });
  }
  return { html, applied };
}

const pages = [];
for (const page of cfg.pages) {
  const got = take(page);
  fs.writeFileSync(path.join(ORIG, `${page.key}.html`), got.html);
  const patched = page.patches?.length ? patchPage(got.html, page) : null;
  const carded = page.inlineCards ? inlineCards(patched ? patched.html : got.html, page, got.media) : null;
  const staged = carded ? carded.html : patched ? patched.html : got.html;
  const font = cfg.shareFont === false ? { html: staged, shared: 0, saved: 0 } : shareFont(staged, page);
  const { out, at, line } = inject(font.html, page, font.shared > 0);
  const dest = path.join(PUB, page.out);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, out);
  let media = 0;
  if (got.media) {
    const to = path.join(path.dirname(dest), 'media');
    copyTree(got.media, to);
    if (carded) fs.rmSync(path.join(to, 'card'), { recursive: true, force: true });
    media = fs.readdirSync(to).length;
  }
  // A clip over the preview's per-file limit gets a smaller copy, in this preview only (page option previewSmaller:
  // {"<media file>": <video kbps>}): the same picture and sound at a lower video bitrate. The page's own file ships.
  const smaller = [];
  for (const [file, kbps] of Object.entries(page.previewSmaller || {})) {
    const at = path.join(path.dirname(dest), 'media', file), tmp = at + '.smaller.mp4';
    if (!fs.existsSync(at)) fail(`${page.key}: previewSmaller names ${file}, which the page's media does not have`);
    const before = fs.readFileSync(at);
    const r = spawnSync('ffmpeg', ['-nostdin', '-loglevel', 'error', '-y', '-i', at, '-map', '0:v:0', '-map', '0:a?', '-c:v', 'libx264', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-b:v', `${kbps}k`, '-maxrate', `${Math.round(kbps * 1.25)}k`, '-bufsize', `${kbps * 2}k`, '-threads', '1', '-c:a', 'copy', '-movflags', '+faststart', '-map_metadata', '-1', '-fflags', '+bitexact', '-flags:v', '+bitexact', tmp], { encoding: 'utf8' });
    if (r.status !== 0) fail(`${page.key}: ffmpeg could not make the smaller copy of ${file}: ${r.stderr}`);
    fs.renameSync(tmp, at);
    smaller.push({ file, kbps, from: sha256(before), fromBytes: before.length, to: sha256(fs.readFileSync(at)), toBytes: fs.statSync(at).size });
  }
  if (carded) fs.writeFileSync(path.join(path.dirname(dest), carded.cards.file), carded.js);
  // Other folders the page loads from beside it (Work's live pieces).
  for (const [name, from] of got.dirs || []) copyTree(from, path.join(path.dirname(dest), name));
  pages.push({ key: page.key, name: page.name, out: page.out, hash: page.hash || '', drafts: !!page.drafts, label: page.label, pin: got.pin, bytes: got.html.length, sha256: sha256(got.html), injectedAt: at, line, font: { shared: font.shared, saved: font.saved }, media, ...(carded ? { cards: carded.cards } : {}), ...(smaller.length ? { smaller } : {}), ...(patched ? { patches: patched.applied } : {}), ...(got.dirs ? { dirs: got.dirs.map(([n]) => n) } : {}), log: got.log || '' });
  console.log(`${page.key}: ${got.html.length} bytes in, kit after byte ${at}, ${font.shared} Outfit cop${font.shared === 1 ? 'y' : 'ies'} now the shared file (${(font.saved / 1024).toFixed(0)} KB lighter), ${media} media files${carded ? `, ${carded.cards.names} card pictures in ${carded.cards.file} (${(carded.js.length / MB).toFixed(1)} MB)` : ''}${patched ? `, staging patches: ${patched.applied.map(a => a.file).join(', ')}` : ''}${smaller.map(x => `, ${x.file} as a smaller preview copy (${(x.fromBytes / MB).toFixed(1)} to ${(x.toBytes / MB).toFixed(1)} MB)`).join('')}`);
}

// ---------- One list of the brand colours (site.json "colours") ----------
// Every page keeps its own copy of the brand colours as named tokens: CSS custom properties (--ink: #151314), and
// on the map the colour table C in its data ("C":{"ink":"#151314",...}), which its script sets on :root as --ink
// and so on. A token goes by its colour's name (--mark-red, C.mark-red) or by a name the list gives it, page by
// page where pages disagree. A token whose value is not its colour's stops the build. Shading ramps, client
// colours and the like carry other names and are left alone.
const COLOURS = Object.entries(cfg.colours || {}).map(([name, c]) => {
  const base = name.toLowerCase().replace(/\s+/g, '-');
  return { name, hex: c.hex.toUpperCase(), names: c.names || [`--${base}`, `C.${base}`] };
});
const colourFor = (key, token) => COLOURS.find(c => c.names.includes(`${key}:${token}`)) || COLOURS.find(c => c.names.includes(token));
const colourTokens = s => {
  const out = [...s.matchAll(/(--[a-z0-9-]+)\s*:\s*(#[0-9a-fA-F]{6})(?![0-9a-zA-Z_-])/g)].map(m => [m[1], m[2]]);
  const at = s.indexOf('"C":{');
  if (at >= 0) for (const m of s.slice(at, s.indexOf('}', at)).matchAll(/"([\w-]+)":"(#[0-9a-fA-F]{6})"/g)) out.push([`C.${m[1]}`, m[2]]);
  return out;
};
const drift = [], meaning = {};
for (const p of pages) {
  const found = new Set();
  for (const [token, value] of colourTokens(fs.readFileSync(path.join(ORIG, `${p.key}.html`), 'latin1'))) {
    const c = colourFor(p.key, token), hex = value.toUpperCase();
    if (!c) continue;
    found.add(c.name);
    ((meaning[token.replace(/^(--|C\.)/, '')] ||= {})[c.name] ||= new Set()).add(`${p.name} ${token}`);
    if (hex !== c.hex) drift.push(`${p.name}: ${token} is ${hex}, the list's ${c.name} is ${c.hex}`);
  }
  p.colours = COLOURS.filter(c => found.has(c.name)).map(c => c.name);
}
if (drift.length) fail(`a page has drifted from the shared colours (site.json "colours"):\n  ${drift.join('\n  ')}`);
// A name that means two colours (the map's hero calls the mark's red --red; the map's table, the trench and Work
// mean the text red): nothing to fix in staging, but the one shared stylesheet at launch keeps one meaning.
const clashes = Object.entries(meaning).filter(([, by]) => Object.keys(by).length > 1)
  .map(([t, by]) => `“${t}” is ${Object.entries(by).map(([c, where]) => `${c} (${[...where].join(', ')})`).join(' but ')}`);
const COLOUR_NOTE = `Colours: one list of ${COLOURS.length} brand colours, and each page’s own copy matches it (${pages.map(p => `${p.name} ${p.colours.length}`).join(', ')}).${clashes.length ? ` One name means two colours: ${clashes.join('; ')}. Nothing shows it today; the shared stylesheet at launch keeps one meaning.` : ''}`;
console.log(COLOUR_NOTE);

// ---------- The kit ----------
const KIT = path.join(PUB, 'site', 'staging-kit');
fs.mkdirSync(path.join(KIT, 'fonts'), { recursive: true });
for (const f of KIT_FILES) fs.copyFileSync(path.join(SITE, 'staging-kit', f), path.join(KIT, f));
fs.copyFileSync(FONT_FILE, path.join(KIT, 'fonts', path.basename(FONT_FILE)));

// Files the site links to that no page carries, each pinned by md5 (site.json files): Dan's resume, the public PDF.
// The copy with his referees' details never goes in, whatever the pin says.
// A file kept in git (git: "<commit>:<path>", pinned by sha256) is read from that commit: the site's icon and its
// link preview picture, both label-free as git files are.
for (const f of cfg.files || []) {
  if (/referen/i.test(f.to + ' ' + (f.from || f.git))) fail(`${f.to}: a file with references stays off the site`);
  let b;
  if (f.git) {
    b = git(cfg.repo, 'show', f.git);
    if (sha256(b) !== f.sha256) fail(`${f.to}: ${f.git} is not the approved file (sha256 ${sha256(b)}, expected ${f.sha256})`);
  } else {
    b = fs.readFileSync(f.from);
    if (md5(b) !== f.md5) fail(`${f.to}: ${f.from} is not the approved file (md5 ${md5(b)}, expected ${f.md5})`);
  }
  fs.mkdirSync(path.dirname(path.join(PUB, f.to)), { recursive: true });
  fs.writeFileSync(path.join(PUB, f.to), b);
}

// The domain's own files (site.json head): the page a wrong address lands on, robots.txt and the sitemap. The 404
// page's addresses start at the site's root ({{root}}): "./" here, as the preview serves it at site/404.html, and "/"
// at launch, where GitHub Pages serves it for any address it doesn't have.
const launchFiles = [];
if (cfg.head) {
  const H = cfg.head, put = (to, body) => { fs.mkdirSync(path.dirname(path.join(PUB, to)), { recursive: true }); fs.writeFileSync(path.join(PUB, to), body); launchFiles.push(to); };
  if (H.notFound) {
    const src = fs.readFileSync(path.join(SITE, H.notFound.from), 'utf8');
    if (!src.includes('{{root}}')) fail(`${H.notFound.from}: no {{root}} in it`);
    put(H.notFound.to, src.replaceAll('{{root}}', './'));
  }
  if (H.robots) put(H.robots, `User-agent: *\nAllow: /\n\nSitemap: ${H.origin}/sitemap.xml\n`);
  if (H.sitemap) {
    const urls = Object.values(H.pages).map(p => `  <url><loc>${escAttr(H.origin + p.path)}</loc></url>`).join('\n');
    put(H.sitemap, `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`);
  }
}

// ---------- The cover's pictures of the sketches (taken by tools/shots.cjs, kept outside the repo) ----------
// The cover is its own artifact: its pictures and its font travel with it, not with the site.
const shots = [];
const SHOTS = cfg.cover && cfg.cover.shots;
if (SHOTS && fs.existsSync(SHOTS)) {
  fs.mkdirSync(path.join(COVER, 'cover'), { recursive: true });
  for (const f of fs.readdirSync(SHOTS).filter(f => f.endsWith('.webp')).sort()) {
    fs.copyFileSync(path.join(SHOTS, f), path.join(COVER, 'cover', f));
    shots.push(f.replace(/\.webp$/, ''));
  }
}
fs.mkdirSync(path.join(COVER, 'fonts'), { recursive: true });
fs.copyFileSync(FONT_FILE, path.join(COVER, 'fonts', path.basename(FONT_FILE)));
if (SHOTS && !shots.length) console.log(`no pictures of the sketches in ${SHOTS} yet: run tools/shots.cjs, then assemble again`);
// The step control of the three pages, measured by tools/controls.cjs on an assembled build.
let controls = null;
if (SHOTS && fs.existsSync(path.join(SHOTS, 'controls.json'))) controls = JSON.parse(fs.readFileSync(path.join(SHOTS, 'controls.json'), 'utf8'));

// ---------- Every file: size, hash, label ----------
const walk = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(f => f.isDirectory() ? walk(path.join(dir, f.name)) : [path.join(dir, f.name)]);
const fileInfo = (dir = PUB) => walk(dir).map(p => {
  const b = fs.readFileSync(p);
  return { path: path.relative(dir, p).split(path.sep).join('/'), bytes: b.length, sha256: sha256(b), labelled: b.includes(LABEL) };
}).sort((a, b) => a.path.localeCompare(b.path));

let files = fileInfo().filter(f => f.path !== 'index.html');
const isMedia = f => /\/media\//.test(f.path);
const labelled = { files: files.filter(f => isMedia(f) && f.labelled).length, of: files.filter(isMedia).length, byPage: {} };
for (const p of pages) {
  const dir = path.dirname(p.out) + '/media/';
  const mine = files.filter(f => f.path.startsWith(dir));
  labelled.byPage[p.key] = { files: mine.filter(f => f.labelled).length, of: mine.length };
}

// ---------- What changed since the last recorded build ----------
const pinText = pin => pin.commit ? pin.commit.slice(0, 7) : `md5 ${pin.md5.slice(0, 7)}`;
const changes = [];
if (last) {
  for (const p of pages) {
    const before = last.pages.find(x => x.key === p.key);
    if (!before) changes.push(`${p.name} joined the site.`);
    else if (before.sha256 !== p.sha256) changes.push(`${p.name}: ${before.label} became ${p.label} (${pinText(before.pin)} to ${pinText(p.pin)}).`);
  }
  if (last.kit !== sha256(fs.readFileSync(path.join(SITE, 'staging-kit', 'joins.js')))) changes.push('The staging kit changed (the joins, the header, the Let’s chat panel or the menu).');
}
const notes = [...(cfg.notes || []), COLOUR_NOTE, ...changes];

// ---------- The front page and the cover ----------
// The site preview opens straight on the site, as the domain will; its front page also turns the cover's #names
// into the site addresses they stand for. The two links (the preview's and the cover's) stay out of the repo, in the
// file site.json names (cover.links): {"preview": "https://claude.ai/artifact/...", "cover": "..."}.
const LINKS_FILE = cfg.cover && cfg.cover.links;
if (!LINKS_FILE || !fs.existsSync(LINKS_FILE)) fail(`the site preview's link is kept outside the repo, in ${LINKS_FILE || '(site.json cover.links)'}: write {"preview": "https://claude.ai/artifact/..."} there`);
const LINKS = JSON.parse(fs.readFileSync(LINKS_FILE, 'utf8'));
const ROUTES = routes(cfg.pages);
if (cfg.head && cfg.head.notFound) ROUTES['not-found'] = cfg.head.notFound.to;
fs.writeFileSync(path.join(PUB, 'index.html'), renderFront(ROUTES));
const launch = cfg.launch.map(it => ({ ...it, state: it.state.replace('{labelled}', `${labelled.files} of ${labelled.of} files still carry it`) }));
const cover = renderCover({ number, et, pages, notes, standIns: cfg.standIns, launch, kinds: cfg.kinds, shots, pick: PICK, controls, preview: LINKS.preview });
fs.writeFileSync(path.join(COVER, 'index.html'), cover);

// ---------- Totals and publish batches ----------
const all = fileInfo();
files = all.filter(f => f.path !== 'index.html');
const totals = { files: all.length, bytes: all.reduce((n, f) => n + f.bytes, 0) };
if (totals.files > LIMITS.versionFiles) fail(`${totals.files} files, over the preview's ${LIMITS.versionFiles}`);
if (totals.bytes > LIMITS.versionBytes) fail(`${(totals.bytes / MB).toFixed(1)} MB, over the preview's ${LIMITS.versionBytes / MB} MB`);
// And one file may be at most 15 MB (16 MB for text) in a publish.
const TEXTY = /\.(html|css|js|mjs|json|md|txt|svg|csv)$/i;
const tooBig = all.filter(f => f.bytes > (TEXTY.test(f.path) ? LIMITS.textFileBytes : LIMITS.fileBytes));
if (tooBig.length) fail(`over the preview's per-file limit (15 MB, 16 MB for text): ${tooBig.map(f => `${f.path} ${(f.bytes / 1e6).toFixed(1)} MB`).join(', ')}; the page can name a smaller preview copy (page option previewSmaller)`);
// The first batch carries the pages and the kit, so the site works as soon as it lands; pictures and clips follow.
const first = files.filter(f => !isMedia(f));
const rest = files.filter(isMedia).sort((a, b) => a.path.localeCompare(b.path));
const cover0 = all.find(f => f.path === 'index.html');
const batches = [];
let cur = { files: [], bytes: cover0.bytes };
const push = f => {
  if (f.bytes + cover0.bytes > BATCH.bytes) fail(`${f.path} alone is over a publish's size`);
  if (cur.files.length + 1 > BATCH.files - 1 || cur.bytes + f.bytes > BATCH.bytes) { batches.push(cur); cur = { files: [], bytes: cover0.bytes }; }
  cur.files.push(f.path); cur.bytes += f.bytes;
};
first.forEach(push); rest.forEach(push);
if (cur.files.length) batches.push(cur);

// ---------- An update to a published build: only what changed (--since=<that build's build.json>) ----------
let update = null;
const SINCE = (process.argv.find(a => a.startsWith('--since=')) || '').slice(8);
const SINCE_BUILD = SINCE ? JSON.parse(fs.readFileSync(SINCE, 'utf8')) : null;
if (SINCE) {
  const before = new Map(SINCE_BUILD.files.map(f => [f.path, f.sha256]));
  const changed = files.filter(f => before.get(f.path) !== f.sha256);
  const removed = [...before.keys()].filter(p => p !== 'index.html' && !all.some(f => f.path === p));
  const ub = [];
  let u = { files: [], bytes: cover0.bytes };
  for (const f of changed) {
    if (u.files.length + 1 > BATCH.files - 1 - removed.length || u.bytes + f.bytes > BATCH.bytes) { ub.push(u); u = { files: [], bytes: cover0.bytes }; }
    u.files.push(f.path); u.bytes += f.bytes;
  }
  ub.push(u);
  update = { since: SINCE, changed: changed.map(f => f.path), removed, batches: ub };
  console.log(`update since ${path.basename(SINCE)}: ${changed.length} files changed or new, ${removed.length} removed, in ${ub.length} publish${ub.length > 1 ? 'es' : ''}`);
}

// ---------- The cover's own artifact: every file, and (--since) the ones to send ----------
// Its page goes as the page; its pictures and font as files beside it. A build that has no cover of its own yet
// (build 14 and before, when the cover was the site preview's front page) sends them all.
const coverFiles = fileInfo(COVER);
const coverTotals = { files: coverFiles.length, bytes: coverFiles.reduce((n, f) => n + f.bytes, 0) };
if (coverTotals.files > LIMITS.publishFiles || coverTotals.bytes > BATCH.bytes) fail(`the cover's ${coverTotals.files} files (${(coverTotals.bytes / MB).toFixed(1)} MB) are more than one publish`);
let coverUpdate = null;
if (SINCE) {
  const before = new Map(((SINCE_BUILD.cover && SINCE_BUILD.cover.files) || []).map(f => [f.path, f.sha256]));
  coverUpdate = {
    changed: coverFiles.filter(f => f.path !== 'index.html' && before.get(f.path) !== f.sha256).map(f => f.path),
    removed: [...before.keys()].filter(p => p !== 'index.html' && !coverFiles.some(f => f.path === p)),
  };
  console.log(`cover update: the page, ${coverUpdate.changed.length} files changed or new, ${coverUpdate.removed.length} removed`);
}
const coverOut = { preview: LINKS.preview, url: LINKS.cover || null, routes: ROUTES, totals: coverTotals, update: coverUpdate, files: coverFiles };

const kitHash = sha256(fs.readFileSync(path.join(SITE, 'staging-kit', 'joins.js')));
const build = { build: number, time: now.toISOString(), et, pages, kit: kitHash, notes, totals, limits: LIMITS, labelled, batches, update, cover: coverOut, files: all };
fs.writeFileSync(path.join(DIST, 'build.json'), JSON.stringify(build, null, 2) + '\n');
fs.rmSync(TMP, { recursive: true, force: true });

console.log(`build ${number}: ${totals.files} files, ${(totals.bytes / MB).toFixed(1)} MB (limits ${LIMITS.versionFiles} files, ${LIMITS.versionBytes / MB} MB)`);
console.log(`publish in ${batches.length} batches: ${batches.map(b => `${b.files.length + 1} files ${(b.bytes / MB).toFixed(1)} MB`).join('; ')}`);
console.log(`labelled media: ${labelled.files} of ${labelled.of}`);
console.log(`cover: ${coverTotals.files} files, ${(coverTotals.bytes / MB).toFixed(2)} MB, its own artifact${coverOut.url ? ` (${coverOut.url})` : ' (not published yet)'}`);

if (RECORD) {
  history.push({ build: number, time: build.time, et, pages: pages.map(({ key, name, label, pin, sha256: h }) => ({ key, name, label, pin, sha256: h })), kit: kitHash, notes, totals, labelled: { files: labelled.files, of: labelled.of } });
  fs.writeFileSync(HISTORY, JSON.stringify(history, null, 2) + '\n');
  console.log(`recorded build ${number} in site/builds.json`);
}
