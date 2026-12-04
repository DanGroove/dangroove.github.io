#!/usr/bin/env node
// Staging assembler: puts the three pages of the site into one tree for the private staging preview.
//
//   node site/tools/assemble.mjs            build site/dist/publish/ (nothing recorded)
//   node site/tools/assemble.mjs --record   also add this build to site/builds.json (do this for a build you publish)
//
// Reads site/site.json. Each page is taken from a pinned commit (or a checked local file), copied byte for byte,
// and given one line: the staging kit's <script>, right after its <meta charset>. Pictures and clips are copied
// unchanged. Writes:
//   dist/publish/            what the preview publishes: index.html (the cover, a fragment) and site/ (the site)
//   dist/orig/<key>.html     each page as it came in, for the byte check
//   dist/build.json          pins, every file with its size and hash, totals against the preview's limits,
//                            the publish batches, and how many files still carry the preview label
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { renderCover } from '../cover/cover.mjs';

const SITE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DIST = path.join(SITE, 'dist');
const PUB = path.join(DIST, 'publish');
const ORIG = path.join(DIST, 'orig');
const TMP = path.join(DIST, 'tmp');
const HISTORY = path.join(SITE, 'builds.json');
const MB = 2 ** 20;
// The preview's limits: per version, and per publish call. Batches stay a little under the per-call limit.
const LIMITS = { versionFiles: 511, versionBytes: 256 * MB, publishFiles: 255, publishBytes: 64 * MB };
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
const rel = p => path.relative(PUB, p).split(path.sep).join('/');

const cfg = JSON.parse(fs.readFileSync(path.join(SITE, 'site.json'), 'utf8'));
const history = fs.existsSync(HISTORY) ? JSON.parse(fs.readFileSync(HISTORY, 'utf8')) : [];
const last = history[history.length - 1] || null;
const number = (last ? last.build : 0) + 1;
const now = new Date();
const et = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }).format(now);

fs.rmSync(DIST, { recursive: true, force: true });
for (const d of [PUB, ORIG, TMP]) fs.mkdirSync(d, { recursive: true });

// ---------- Taking each page in ----------
function take(page) {
  const r = page.recipe;
  if (r.kind === 'git-file') {
    git(cfg.repo, 'cat-file', '-e', `${r.commit}^{commit}`);
    return { html: git(cfg.repo, 'show', `${r.commit}:${r.path}`), media: null, pin: { branch: r.branch, commit: r.commit, path: r.path } };
  }
  if (r.kind === 'git-pack') {
    git(cfg.repo, 'cat-file', '-e', `${r.commit}^{commit}`);
    const dir = path.join(TMP, page.key);
    fs.mkdirSync(dir, { recursive: true });
    execFileSync('tar', ['-x', '-C', dir], { input: git(cfg.repo, 'archive', '--format=tar', r.commit, ...r.extract), maxBuffer: 1 << 30 });
    const out = path.join(dir, 'out');
    const run = r.run.map(a => a.replace('{media}', r.media).replace('{out}', out));
    if (run[0] === 'node') run[0] = process.execPath;
    const res = spawnSync(run[0], run.slice(1), { cwd: dir, encoding: 'utf8' });
    if (res.status !== 0) fail(`${page.key}: ${r.run.join(' ')} failed\n${res.stdout}${res.stderr}`);
    return { html: fs.readFileSync(path.join(out, r.html)), media: path.join(out, r.mediaDir), pin: { branch: r.branch, commit: r.commit }, log: res.stdout.trim() };
  }
  if (r.kind === 'local-file') {
    const html = fs.readFileSync(r.path);
    if (md5(html) !== r.md5) fail(`${page.key}: ${r.path} is not the reviewed file (md5 ${md5(html)}, expected ${r.md5})`);
    return { html, media: r.media, pin: { file: r.source || r.path, md5: r.md5 } };
  }
  fail(`${page.key}: unknown recipe ${r.kind}`);
}


// The takes of the Let's talk panel and the phone menu in use: a or b (s, the first build's plain stand-in).
const PICK = { talk: 's', menu: 's', state: 'stand-in', ...(cfg.pick || {}) };
for (const k of ['talk', 'menu']) if (!['a', 'b', 's'].includes(PICK[k])) fail(`site.json pick.${k} is "${PICK[k]}", not a, b or s`);

// One line in: the kit's script, right after <meta charset>, so its listeners register before the page's own.
// Found and spliced on the raw bytes, so the rest of the page is untouched.
function inject(html, page) {
  const s = html.toString('latin1');
  const m = /<meta\s+charset\s*=\s*["']?utf-8["']?\s*\/?>/i.exec(s);
  if (!m) fail(`${page.key}: no <meta charset="utf-8"> to put the kit after`);
  if (s.includes('staging-kit/joins.js')) fail(`${page.key}: already carries the staging kit`);
  const depth = page.out.split('/').length - 2; // site/index.html -> 0, site/work/index.html -> 1
  // The Let's talk panel and the phone menu the site uses (site.json "pick"), for the kit to read.
  const line = `<script src="${'../'.repeat(depth)}staging-kit/joins.js" data-page="${page.key}" data-talk="${PICK.talk}" data-menu="${PICK.menu}"></script>`;
  const at = m.index + m[0].length;
  return { out: Buffer.concat([html.subarray(0, at), Buffer.from(line), html.subarray(at)]), at, line };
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

const pages = [];
for (const page of cfg.pages) {
  const got = take(page);
  fs.writeFileSync(path.join(ORIG, `${page.key}.html`), got.html);
  const { out, at, line } = inject(got.html, page);
  const dest = path.join(PUB, page.out);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, out);
  let media = 0;
  if (got.media) {
    const to = path.join(path.dirname(dest), 'media');
    copyTree(got.media, to);
    media = fs.readdirSync(to).length;
  }
  pages.push({ key: page.key, name: page.name, out: page.out, hash: page.hash || '', label: page.label, pin: got.pin, bytes: got.html.length, sha256: sha256(got.html), injectedAt: at, line, media, log: got.log || '' });
  console.log(`${page.key}: ${got.html.length} bytes in, kit after byte ${at}, ${media} media files`);
}

// ---------- The kit ----------
const KIT = path.join(PUB, 'site', 'staging-kit');
fs.mkdirSync(path.join(KIT, 'fonts'), { recursive: true });
for (const f of KIT_FILES) fs.copyFileSync(path.join(SITE, 'staging-kit', f), path.join(KIT, f));
const font = path.resolve(SITE, cfg.font);
fs.copyFileSync(font, path.join(KIT, 'fonts', path.basename(font)));

// ---------- The cover's pictures of the sketches (taken by tools/shots.cjs, kept outside the repo) ----------
const shots = [];
const SHOTS = cfg.cover && cfg.cover.shots;
if (SHOTS && fs.existsSync(SHOTS)) {
  fs.mkdirSync(path.join(PUB, 'cover'), { recursive: true });
  for (const f of fs.readdirSync(SHOTS).filter(f => f.endsWith('.webp')).sort()) {
    fs.copyFileSync(path.join(SHOTS, f), path.join(PUB, 'cover', f));
    shots.push(f.replace(/\.webp$/, ''));
  }
}
if (SHOTS && !shots.length) console.log(`no pictures of the sketches in ${SHOTS} yet: run tools/shots.cjs, then assemble again`);

// ---------- Every file: size, hash, label ----------
const walk = dir => fs.readdirSync(dir, { withFileTypes: true }).flatMap(f => f.isDirectory() ? walk(path.join(dir, f.name)) : [path.join(dir, f.name)]);
const fileInfo = () => walk(PUB).map(p => {
  const b = fs.readFileSync(p);
  return { path: rel(p), bytes: b.length, sha256: sha256(b), labelled: b.includes(LABEL) };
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
  if (last.kit !== sha256(fs.readFileSync(path.join(SITE, 'staging-kit', 'joins.js')))) changes.push('The staging kit changed (the joins, the header, the Let’s talk panel or the menu).');
}
const notes = [...(cfg.notes || []), ...changes];

// ---------- The cover ----------
const launch = cfg.launch.map(it => ({ ...it, state: it.state.replace('{labelled}', `${labelled.files} of ${labelled.of} files still carry it`) }));
const cover = renderCover({ number, et, pages, notes, standIns: cfg.standIns, launch, kinds: cfg.kinds, shots, pick: PICK });
fs.writeFileSync(path.join(PUB, 'index.html'), cover);

// ---------- Totals and publish batches ----------
const all = fileInfo();
files = all.filter(f => f.path !== 'index.html');
const totals = { files: all.length, bytes: all.reduce((n, f) => n + f.bytes, 0) };
if (totals.files > LIMITS.versionFiles) fail(`${totals.files} files, over the preview's ${LIMITS.versionFiles}`);
if (totals.bytes > LIMITS.versionBytes) fail(`${(totals.bytes / MB).toFixed(1)} MB, over the preview's ${LIMITS.versionBytes / MB} MB`);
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
if (SINCE) {
  const before = new Map(JSON.parse(fs.readFileSync(SINCE, 'utf8')).files.map(f => [f.path, f.sha256]));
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

const kitHash = sha256(fs.readFileSync(path.join(SITE, 'staging-kit', 'joins.js')));
const build = { build: number, time: now.toISOString(), et, pages, kit: kitHash, notes, totals, limits: LIMITS, labelled, batches, update, files: all };
fs.writeFileSync(path.join(DIST, 'build.json'), JSON.stringify(build, null, 2) + '\n');
fs.rmSync(TMP, { recursive: true, force: true });

console.log(`build ${number}: ${totals.files} files, ${(totals.bytes / MB).toFixed(1)} MB (limits ${LIMITS.versionFiles} files, ${LIMITS.versionBytes / MB} MB)`);
console.log(`publish in ${batches.length} batches: ${batches.map(b => `${b.files.length + 1} files ${(b.bytes / MB).toFixed(1)} MB`).join('; ')}`);
console.log(`labelled media: ${labelled.files} of ${labelled.of}`);

if (RECORD) {
  history.push({ build: number, time: build.time, et, pages: pages.map(({ key, name, label, pin, sha256: h }) => ({ key, name, label, pin, sha256: h })), kit: kitHash, notes, totals, labelled: { files: labelled.files, of: labelled.of } });
  fs.writeFileSync(HISTORY, JSON.stringify(history, null, 2) + '\n');
  console.log(`recorded build ${number} in site/builds.json`);
}
