# Builds the Work page check page (Dan ticks what may go public) from data.json.
# Usage: python3 items.py <out.html>  (pictures are copied server side from the preview artifact when publishing)
import json, sys
import os
HERE = os.path.dirname(os.path.abspath(__file__))
d = json.load(open(os.path.join(HERE, '..', '..', 'data.json')))
sizes = {k: (v['w'], v['h']) for k, v in d['pictureSizes'].items()}
CL = {k: v['name'] for k, v in d['clients'].items()}
MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split()

def when(j):
    y = str(j.get('year', ''))
    dt = j.get('date', '')
    if len(y) == 4 and y.isdigit() and dt[:4] == y and len(dt) >= 7:
        return MON[int(dt[5:7]) - 1] + ' ' + y
    return y

def pic(pid, cap=''):
    w, h = sizes[pid]
    return {'f': 'media/' + pid + '.webp', 'w': w, 'h': h, 'cap': cap}

def lower1(s):
    return s[:1].lower() + s[1:]

def join_and(xs):
    xs = [lower1(x) for x in xs]
    return xs[0] if len(xs) == 1 else ', '.join(xs[:-1]) + ' and ' + xs[-1]

jobs = {j['id']: j for j in d['jobs']}
parts = {p['id']: (j, p) for j in d['jobs'] for p in j['parts']}
OK = [['ok', 'OK to go public']]
items = []

def part_item(pid, sec, ticks=OK, info=None, group=None):
    j, p = parts[pid]
    names = p.get('picNames') or []
    it = {'id': 'p-' + pid, 'sec': sec, 'title': j['title'], 'label': p['label'],
          'meta': CL[j['client']] + ' · ' + when(j),
          'pics': [pic(x, names[i] if i < len(names) else '') for i, x in enumerate(p.get('pics', []))],
          'ticks': ticks}
    if group: it['group'] = group
    if p.get('youtube'):
        it['yt'] = {'id': p['youtube'], 'len': p.get('length', '')}
    if info: it['info'] = info
    elif p.get('object') == 'flyer' and p.get('pages'):
        n, pg = len(p['pics']), p['pages']
        it['info'] = (f'{pg} pages in all. The preview shows {n} of them; the site will show all {pg}.'
                      if pg > n else f'{pg} pages.')
    return it

# 1. Four oldest pieces (one card per piece)
ANIM = "The animation file is still to find. I'll look for it in your work folder (year 2 or 3)."
for jid, extra in [('galaxy-bites', ANIM), ('magdalena', ANIM), ('imaginable', None), ('spill-the-beans', None)]:
    j = jobs[jid]
    seen, pics = set(), []
    for p in j['parts']:
        for x in p['pics']:
            if x not in seen:
                seen.add(x); pics.append(pic(x))
    it = {'id': 'j-' + jid, 'sec': 'old', 'title': j['title'],
          'label': join_and([p['label'] for p in j['parts']]).capitalize(),
          'meta': 'From your last portfolio', 'pics': pics, 'says': j['words'],
          'fields': ['year', 'client'], 'ticks': OK}
    if extra: it['info'] = extra
    items.append(it)

# 2. LinkedIn posts
for pid in ['324dundas-2', '1270central-2', '401logan-2', '401logan-3', '2198third-2', '365bloor-2', '111gordon-2', 'crossargus-2']:
    items.append(part_item(pid, 'li', ticks=[['mine', 'I made this'], ['ok', 'OK to go public']]))

# 3. Nelson & Murdock
for n in range(1, 5):
    items.append(part_item(f'nelson-murdock-{n}', 'nm', ticks=[['keep', 'Keep it on the page']]))

# 4. Everything else: can it go public?
for j in d['jobs']:
    for p in j['parts']:
        if j['client'] == 'lennard' and p.get('object') == 'flyer' and not j['id'].startswith('cs-'):
            items.append(part_item(p['id'], 'pub', group='flyers'))
vids = sorted([(j['date'], p['id']) for j in d['jobs'] for p in j['parts'] if p.get('youtube')], reverse=True)
for _, pid in vids:
    items.append(part_item(pid, 'pub', group='videos', info="It plays on the page from Lennard's YouTube channel. I'll take a still for it from your PC."))
others = sorted([(j['date'], j['id']) for j in d['jobs'] if j['id'] in ('q-market', 'micromobility', 'sdu', 'melanoma', 'bosch')], reverse=True)
for _, jid in others:
    info = None
    if jid == 'melanoma':
        info = '56 pages in all. The preview shows 9 of them; the site will show the first 8 or 9.'
    items.append(part_item(jid + '-1', 'pub', group='other', info=info))
cs = sorted([(j['date'], j['id']) for j in d['jobs'] if j['id'].startswith('cs-')], reverse=True)
for _, jid in cs:
    j = jobs[jid]
    seen, pics = set(), []
    for p in j['parts']:
        for x in p['pics']:
            if x not in seen:
                seen.add(x); pics.append(pic(x))
    items.append({'id': 'j-' + jid, 'sec': 'pub', 'group': 'cases', 'title': j['title'],
                  'label': 'Case study: ' + join_and([p['label'] for p in j['parts']]),
                  'meta': CL[j['client']] + ' · ' + when(j), 'pics': pics, 'ticks': OK})

items.append({'id': 'general', 'sec': 'else', 'title': 'Anything else', 'label': '', 'meta': '', 'pics': [], 'ticks': []})

ids = [i['id'] for i in items]
assert len(ids) == len(set(ids)), 'duplicate ids'
covered = set()
for i in items:
    if i['id'].startswith('p-'): covered.add(i['id'][2:])
    elif i['id'].startswith('j-'): covered |= {p['id'] for p in jobs[i['id'][2:]]['parts']}
allparts = set(parts)
print('cards', len(items) - 1, 'parts covered', len(covered), 'of', len(allparts), 'missing', sorted(allparts - covered), file=sys.stderr)
from collections import Counter
print(Counter((i['sec'], i.get('group')) for i in items), file=sys.stderr)
pics = sorted({p['f'] for i in items for p in i['pics']})
print('distinct pics', len(pics), file=sys.stderr)
tpl = open(os.path.join(HERE, 'template.html')).read()
js = json.dumps(items, ensure_ascii=False, separators=(',', ':')).replace('<', '\\u003c')
out = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'work-checks.html')
open(out, 'w').write(tpl.replace('/*ITEMS*/', js))
json.dump(pics, open(os.path.splitext(out)[0] + '-pics.json', 'w'))
print('wrote', out, file=sys.stderr)
