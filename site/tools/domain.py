#!/usr/bin/env python3
# The launch build: the assembled site (site/dist, after `node site/tools/assemble.mjs --record`) made the way
# danialendrawes.com serves it, ready to commit on the gh-pages branch.
#
#   python3 -I site/tools/domain.py --work-media <dir> [--out <dir>] [--tar <file>]
#
# - site/ goes to the root of the tree;
# - Work's card pictures become files again (the preview carries them inside one script, stg-cards.js);
# - the clips the preview had to shrink go back at full size;
# - the 404 page gets root addresses (the preview's has ./);
# - CNAME (the domain, from site.json head.origin) and an empty .nojekyll are added: every deploy needs CNAME,
#   or GitHub Pages drops the custom domain.
# Every step checks its bytes, and no file may carry the preview label.
#
# --work-media is Work's own media folder (card/ and the full-size clips). It is not in this repo; the live copies
# are on the gh-pages branch under work/media/. --out defaults to site/dist/domain (not committed).
import argparse, base64, hashlib, json, os, re, shutil, subprocess, sys

REPO = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
DIST = os.path.join(REPO, 'site', 'dist')
LABEL = b'com.anthropic.claude.provided'

ap = argparse.ArgumentParser()
ap.add_argument('--work-media', required=True)
ap.add_argument('--out', default=os.path.join(DIST, 'domain'))
ap.add_argument('--tar')
a = ap.parse_args()
sha = lambda b: hashlib.sha256(b).hexdigest()
def fail(msg): sys.exit('domain.py: ' + msg)

b = json.load(open(os.path.join(DIST, 'build.json')))
cfg = json.load(open(os.path.join(REPO, 'site', 'site.json')))
OUT, SRC = os.path.abspath(a.out), os.path.abspath(a.work_media)
if os.path.exists(OUT) and os.listdir(OUT) and not OUT.startswith(DIST + os.sep):
    fail(f'{OUT} is not empty; give an empty or new folder')
shutil.rmtree(OUT, ignore_errors=True)
shutil.copytree(os.path.join(DIST, 'publish', 'site'), OUT)
W = os.path.join(OUT, 'work')
w = next(p for p in b['pages'] if p['key'] == 'work'); c = w['cards']

# 1. Work's page back to its own cardPath, without the staging cards line.
html = open(f'{W}/index.html', 'rb').read().decode('latin1')
if not (html.count(c['line']) == 1 and html.count(c['to']) == 1 and html.count(c['from']) == 0): fail('Work page: cards line not as built')
html = html.replace(c['line'], '', 1).replace(c['to'], c['from'], 1)
if 'stg-cards' in html or '__stgCards' in html: fail('Work page still names stg-cards')
open(f'{W}/index.html', 'wb').write(html.encode('latin1'))

# 2. The cards as files, each the very bytes the preview carried in stg-cards.js.
js = open(f'{W}/stg-cards.js').read()
cards = json.loads(re.search(r'self\.__stgCards=(\{.*\});', js, re.S).group(1))
os.makedirs(f'{W}/media/card')
for name, uri in cards.items():
    data = base64.b64decode(uri.split(',', 1)[1]); src = open(f'{SRC}/card/{name}.webp', 'rb').read()
    if src != data: fail(f'card {name}: {SRC} differs from the preview')
    open(f'{W}/media/card/{name}.webp', 'wb').write(src)
names = json.loads(re.search(r'window\.WK_CARDS=(\[[^\]]*\]);', html).group(1))
if sorted(n + '.webp' for n in names) != sorted(os.listdir(f'{W}/media/card')) or len(names) != c['names']: fail('card list')
os.remove(f'{W}/stg-cards.js')

# 3. The clips the preview had to shrink, at full size again (the files Work ships).
for s in w['smaller']:
    full = open(f"{SRC}/{s['file']}", 'rb').read(); at = f"{W}/media/{s['file']}"
    if not (sha(full) == s['from'] and len(full) == s['fromBytes'] and sha(open(at, 'rb').read()) == s['to']): fail(f"clip {s['file']}")
    open(at, 'wb').write(full)

# 4. The 404 page with the domain's root addresses.
nf = cfg['head']['notFound']
src = open(os.path.join(REPO, 'site', nf['from'])).read()
at = os.path.join(OUT, os.path.relpath(nf['to'], 'site'))
if open(at).read() != src.replace('{{root}}', './'): fail('404 page not as built')
open(at, 'w').write(src.replace('{{root}}', '/'))

# 5. The domain and no Jekyll.
host = re.sub(r'^https?://', '', cfg['head']['origin']).strip('/')
open(os.path.join(OUT, 'CNAME'), 'w').write(host + '\n')
open(os.path.join(OUT, '.nojekyll'), 'w').close()

# 6. No file with the preview label; counts.
files = [os.path.join(r, f) for r, _, fs in os.walk(OUT) for f in fs]
labelled = [f for f in files if LABEL in open(f, 'rb').read()]
if labelled: fail(f'{len(labelled)} files carry the preview label, e.g. {labelled[:3]}')
total = sum(os.path.getsize(f) for f in files)

# 7. Optional tarball, the same bytes every time for the same tree.
if a.tar:
    subprocess.run(['tar', '--sort=name', '--mtime=2026-12-08 00:00Z', '--owner=0', '--group=0', '--numeric-owner',
                    '--format=gnu', '-C', OUT, '-cf', a.tar, '.'], check=True)
print(json.dumps({'build': b['build'], 'files': len(files), 'bytes': total, 'cards': len(names), 'labelled': 0,
                  'domain': host, 'tree': OUT, 'tar': a.tar,
                  'clips': {s['file']: s['fromBytes'] for s in w['smaller']}}, indent=1))
