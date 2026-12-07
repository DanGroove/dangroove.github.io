// Serves site/dist/publish the way the preview does, for local checks: node site/tools/serve.cjs [port] [--no-referrer]
// A directory serves its index.html; the front page (the root index.html, a fragment) gets a minimal document around
// it, like the preview's own skeleton; ranges work, so clips can seek. The staging cover, an artifact of its own, is
// served the same way under /__cover/ (site/dist/cover). With --no-referrer every response says
// Referrer-Policy: no-referrer, as the artifact viewer's do, so a page cannot see the address it came from.
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '..', 'dist', 'publish'), coverRoot = path.resolve(root, '..', 'cover');
const port = +(process.argv[2] || 8801), NO_REFERRER = process.argv.includes('--no-referrer');
const MIME = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css', json: 'application/json', md: 'text/markdown; charset=utf-8', txt: 'text/plain; charset=utf-8', webp: 'image/webp', png: 'image/png', jpg: 'image/jpeg', svg: 'image/svg+xml', mp4: 'video/mp4', woff2: 'font/woff2' };
const SKELETON = body => `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover"><style>:root{color-scheme:light;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}body{margin:0;font:14px system-ui,sans-serif}img{max-width:100%}[hidden]{display:none!important}</style></head><body>${body}</body></html>`;
http.createServer((req, res) => {
  if (NO_REFERRER) res.setHeader('Referrer-Policy', 'no-referrer');
  let p = decodeURIComponent(req.url.split('?')[0].split('#')[0]);
  if (p.endsWith('/')) p += 'index.html';
  const cover = p.startsWith('/__cover/');
  let f = cover ? path.join(coverRoot, p.slice('/__cover/'.length)) : path.join(root, p);
  // For the checks: <page dir>/__orig.html serves that page as it came in (dist/orig), beside its own media.
  if (p.endsWith('/__orig.html')) {
    const build = JSON.parse(fs.readFileSync(path.join(root, '..', 'build.json'), 'utf8'));
    const page = build.pages.find(x => '/' + x.out.replace(/index\.html$/, '') === p.replace(/__orig\.html$/, ''));
    if (page) f = path.join(root, '..', 'orig', page.key + '.html');
  }
  const inRoot = f.startsWith((cover ? coverRoot : root) + path.sep) || f.startsWith(path.join(root, '..', 'orig') + path.sep);
  if (!inRoot) { res.writeHead(403); return res.end(); }
  fs.stat(f, (e, st) => {
    if (e || !st.isFile()) { res.writeHead(404, { 'Content-Type': 'text/plain' }); return res.end('not found'); }
    const type = MIME[path.extname(f).slice(1)] || 'application/octet-stream';
    if (f === path.join(root, 'index.html') || f === path.join(coverRoot, 'index.html')) {
      const body = Buffer.from(SKELETON(fs.readFileSync(f, 'utf8')));
      res.writeHead(200, { 'Content-Type': type, 'Content-Length': body.length, 'Cache-Control': 'no-store' });
      return res.end(body);
    }
    const range = req.headers.range && /bytes=(\d+)-(\d*)/.exec(req.headers.range);
    if (range) {
      const s = +range[1], end = range[2] ? Math.min(+range[2], st.size - 1) : st.size - 1;
      res.writeHead(206, { 'Content-Type': type, 'Content-Range': `bytes ${s}-${end}/${st.size}`, 'Accept-Ranges': 'bytes', 'Content-Length': end - s + 1 });
      return fs.createReadStream(f, { start: s, end }).pipe(res);
    }
    res.writeHead(200, { 'Content-Type': type, 'Content-Length': st.size, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-store' });
    fs.createReadStream(f).pipe(res);
  });
}).listen(port, '127.0.0.1', () => console.log(`serving ${root} on http://127.0.0.1:${port}/${NO_REFERRER ? ' (no-referrer)' : ''}`));
