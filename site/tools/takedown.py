#!/usr/bin/env python3
"""Takes pieces off a built domain tree (the folder domain.py writes), leaving everything else byte for byte.

Since 2026-12-10 the live site leaves out every piece whose client is named in site/takedown.json: those case
studies and Work pieces are gone from the pages' data, their media files are deleted from the tree, and the journey
map's card picture, logo and chests that showed them are swapped as the config says. Run it on a fresh domain tree
after domain.py and before copying the tree into the gh-pages worktree:

    python3 -I site/tools/takedown.py --tree /home/user/stage/domain-bN [--config site/takedown.json]

It edits the pages' data blocks by their exact text spans (no reformatting of anything it keeps), stops on any
surprise (a find that doesn't match once, a kept piece that would lose a file), and ends with a report: files removed
and added, pages changed, and every place the client's name still shows, for a person to read.

To put the pieces back: build without this step (or push the gh-pages commit from before the takedown).
"""
import argparse, base64, json, os, re, shutil, sys

WS = ' \t\n\r'
DEC = json.JSONDecoder()
FILE_RE = re.compile(r'\.(mp4|webm|webp|jpg|jpeg|png|json|gif|svg)$', re.I)


def die(msg):
    sys.exit('takedown: ' + msg)


def skip_ws(t, i):
    while i < len(t) and t[i] in WS:
        i += 1
    return i


def value_end(t, i):
    return DEC.raw_decode(t, i)[1]


def array_items(t, i):
    """Spans (start, end) of each element of the JSON array starting at t[i] == '[', and the index after ']'."""
    if t[i] != '[':
        die(f'expected [ at {i}')
    items, j = [], skip_ws(t, i + 1)
    if t[j] == ']':
        return items, j + 1
    while True:
        e = value_end(t, j)
        items.append((j, e))
        j = skip_ws(t, e)
        if t[j] == ',':
            j = skip_ws(t, j + 1)
            continue
        if t[j] != ']':
            die(f'bad array at {j}')
        return items, j + 1


def object_items(t, i):
    """(key, key start, value start, value end) for each member of the JSON object at t[i] == '{', and the index after '}'."""
    if t[i] != '{':
        die(f'expected {{ at {i}')
    items, j = [], skip_ws(t, i + 1)
    if t[j] == '}':
        return items, j + 1
    while True:
        key, ke = DEC.raw_decode(t, j)
        c = skip_ws(t, ke)
        if t[c] != ':':
            die(f'bad object at {c}')
        vs = skip_ws(t, c + 1)
        ve = value_end(t, vs)
        items.append((key, j, vs, ve))
        j = skip_ws(t, ve)
        if t[j] == ',':
            j = skip_ws(t, j + 1)
            continue
        if t[j] != '}':
            die(f'bad object at {j}')
        return items, j + 1


def rebuild(t, i, keep):
    """The container at t[i] with only the members keep(index, member) accepts, joined with the container's own
    separator, so kept members stay byte for byte. Returns (new text, end of the old container)."""
    is_arr = t[i] == '['
    if is_arr:
        items, end = array_items(t, i)
        spans = [(s, e) for s, e in items]
        vals = [json.loads(t[s:e]) for s, e in items]
    else:
        items, end = object_items(t, i)
        spans = [(ks, ve) for _, ks, _, ve in items]
        vals = [(k, json.loads(t[vs:ve])) for k, _, vs, ve in items]
    if not spans:
        return t[i:end], end
    sep = t[spans[0][1]:spans[1][0]] if len(spans) > 1 else ','
    lead, trail = t[i + 1:spans[0][0]], t[spans[-1][1]:end - 1]
    kept = [t[s:e] for n, ((s, e), v) in enumerate(zip(spans, vals)) if keep(n, v)]
    if not kept:
        die('a container would be left empty')
    return t[i] + lead + sep.join(kept) + trail + t[end - 1], end


def member(t, i, key):
    """(value start, value end) of key in the object at t[i]."""
    for k, _, vs, ve in object_items(t, i)[0]:
        if k == key:
            return vs, ve
    die(f'no {key!r} in the object at {i}')


def replace_member(t, obj_at, key, new_text):
    vs, ve = member(t, obj_at, key)
    return t[:vs] + new_text + t[ve:]


def strings(o):
    if isinstance(o, dict):
        for v in o.values():
            yield from strings(v)
    elif isinstance(o, list):
        for v in o:
            yield from strings(v)
    elif isinstance(o, str):
        yield o


def dump(v):
    return json.dumps(v, ensure_ascii=False, separators=(',', ':'))


def once(text, find, repl, where):
    n = text.count(find)
    if n != 1:
        die(f'{where}: expected one {find[:60]!r}, found {n}')
    return text.replace(find, repl)


class Tree:
    def __init__(self, root):
        self.root = root
        self.removed, self.added, self.changed = [], [], []

    def p(self, rel):
        return os.path.join(self.root, rel)

    def read(self, rel):
        with open(self.p(rel), encoding='utf-8') as f:
            return f.read()

    def write(self, rel, text):
        with open(self.p(rel), 'w', encoding='utf-8', newline='') as f:
            f.write(text)
        self.changed.append(rel)

    def remove(self, rel):
        path = self.p(rel)
        if os.path.isdir(path):
            for d, _, fs in os.walk(path):
                for f in fs:
                    self.removed.append(os.path.relpath(os.path.join(d, f), self.root))
            shutil.rmtree(path)
        elif os.path.exists(path):
            os.remove(path)
            self.removed.append(rel)

    def add(self, rel, src):
        if os.path.exists(self.p(rel)):
            die(f'{rel} is already in the tree')
        shutil.copyfile(src, self.p(rel))
        self.added.append(rel)


# ---------- case studies ----------
def case_studies(tree, cfg, clients):
    rel = 'case-studies/index.html'
    t = tree.read(rel)
    at = t.index('const DATA = ') + len('const DATA = ')
    data, _ = DEC.raw_decode(t, at)
    gone = [c['id'] for c in data['CASES'] if c.get('client') in clients]
    kept = [c for c in data['CASES'] if c.get('client') not in clients]
    if not gone:
        die('no case study to take down')
    # The kept cases may not use a file the taken-down ones leave behind.
    prefixes = tuple(cfg['mediaPrefixes'])
    for c in kept:
        bad = [s for s in strings(c) if s.startswith(prefixes) or re.search(r'media/(' + '|'.join(map(re.escape, prefixes)) + ')', s)]
        if bad:
            die(f'kept case {c["id"]} uses {bad[:3]}')
    # DATA: the row, the records, the client.
    def block(key):
        return member(t, at, key)
    s, e = block('ROW')
    new, _ = rebuild(t, s, lambda n, v: v not in gone)
    t = t[:s] + new + t[e:]
    s, e = block('CASES')
    new, _ = rebuild(t, s, lambda n, v: v.get('client') not in clients)
    t = t[:s] + new + t[e:]
    s, e = block('CLIENTS')
    new, _ = rebuild(t, s, lambda n, kv: kv[0] not in clients)
    t = t[:s] + new + t[e:]
    # PICTURES: entries for the files that go.
    pat = t.index('const PICTURES=') + len('const PICTURES=')
    pics, pend = DEC.raw_decode(t, pat)
    new, _ = rebuild(t, pat, lambda n, kv: not kv[0].startswith(prefixes))
    t = t[:pat] + new + t[pend:]
    for find, repl in cfg.get('replace', []):
        if t.count(find) < 1:
            die(f'{rel}: no {find!r}')
        t = t.replace(find, repl)
    tree.write(rel, t)
    for f in sorted(os.listdir(tree.p('case-studies/media'))):
        if f.startswith(prefixes):
            tree.remove('case-studies/media/' + f)
    return gone


# ---------- Work ----------
def work(tree, cfg, clients):
    rel = 'work/index.html'
    t = tree.read(rel)
    at = t.index('window.WK_DATA=') + len('window.WK_DATA=')
    data, _ = DEC.raw_decode(t, at)
    sizes = data['pictureSizes']
    gone = [j for j in data['jobs'] if j.get('client') in clients]
    kept = [j for j in data['jobs'] if j.get('client') not in clients]
    if not gone:
        die('no Work piece to take down')

    def files(objs):
        out = set()
        for s in strings(objs):
            if s in sizes:
                out |= {f'media/{s}.webp', f'media/card/{s}.webp'}
            elif s.startswith('pieces/'):
                out.add(s.split('/')[0] + '/' + s.split('/')[1])
            elif FILE_RE.search(s) and '/' not in s:
                out.add('media/' + s)
        return out
    keep_files = files(kept) | files({k: v for k, v in data.items() if k not in ('jobs', 'pictureSizes')})
    drop_files = files(gone) - keep_files
    gone_ids = {j['id'] for j in gone}
    drop_pics = {s for s in strings(gone) if s in sizes} - {s for s in strings(kept) if s in sizes}

    s, e = member(t, at, 'jobs')
    new, _ = rebuild(t, s, lambda n, v: v.get('client') not in clients)
    t = t[:s] + new + t[e:]
    s, e = member(t, at, 'clients')
    new, _ = rebuild(t, s, lambda n, kv: kv[0] not in clients)
    t = t[:s] + new + t[e:]
    ds, de = member(t, at, 'drafts')
    js, je = member(t, ds, 'jobs')
    new, _ = rebuild(t, js, lambda n, kv: kv[0] not in gone_ids)
    t = t[:js] + new + t[je:]
    s, e = member(t, at, 'pictureSizes')
    new, _ = rebuild(t, s, lambda n, kv: kv[0] not in drop_pics)
    t = t[:s] + new + t[e:]
    c = t.index('window.WK_CARDS=') + len('window.WK_CARDS=')
    cards, cend = DEC.raw_decode(t, c)
    new, _ = rebuild(t, c, lambda n, v: v not in drop_pics)
    t = t[:c] + new + t[cend:]
    # Fields of kept jobs and parts (a road the chart can't leave empty takes a piece from another road).
    for job_id, fields in cfg.get('jobs', {}).items():
        for key, value in fields.items():
            js, _ = member(t, at, 'jobs')
            hit = [a for a, b in array_items(t, js)[0] if json.loads(t[a:b])['id'] == job_id]
            if len(hit) != 1:
                die(f'job {job_id}')
            t = replace_member(t, hit[0], key, dump(value))
    for part_id, fields in cfg.get('parts', {}).items():
        for key, value in fields.items():
            js, _ = member(t, at, 'jobs')
            hit = []
            for a, b in array_items(t, js)[0]:
                ps, _ = member(t, a, 'parts')
                hit += [x for x, y in array_items(t, ps)[0] if json.loads(t[x:y])['id'] == part_id]
            if len(hit) != 1:
                die(f'part {part_id}')
            t = replace_member(t, hit[0], key, dump(value))
    # Code fixes for the smaller roads, exact and once each.
    for find, repl in cfg.get('replace', []):
        t = once(t, find, repl, rel)
    after, _ = DEC.raw_decode(t, at)
    for craft in after['crafts']:
        if not any(p['craft'] == craft for j in after['jobs'] for p in j['parts']):
            die(f'the {craft} road would be empty, and the chart needs a piece on every road')
    tree.write(rel, t)
    for f in sorted(drop_files):
        tree.remove('work/' + f)
    for d in cfg.get('removeDirs', []):
        tree.remove('work/' + d)
    return sorted(gone_ids)


# ---------- the journey ----------
def journey(tree, cfg, base):
    rel = 'index.html'
    t = tree.read(rel)
    tag = '<script type="application/json" id="map-data">'
    itag = '<script type="application/json" id="map-images">'
    data_at = lambda: t.index(tag) + len(tag)
    # Embedded pictures (logos) by their @ name. (This block sits before the map's data, so it goes first.)
    for name, src in cfg.get('images', {}).items():
        with open(os.path.join(base, src), 'rb') as f:
            uri = 'data:image/png;base64,' + base64.b64encode(f.read()).decode()
        t = replace_member(t, t.index(itag) + len(itag), name, dump(uri))
    # Stops: their card's fields ("-" takes a field out).
    for stop_id, fields in cfg.get('stops', {}).items():
        for key, value in fields.items():
            s, _ = member(t, data_at(), 'STOPS')
            hit = [ss for ss, se in array_items(t, s)[0] if json.loads(t[ss:se])['id'] == stop_id]
            if len(hit) != 1:
                die(f'stop {stop_id}')
            cs, _ = member(t, hit[0], 'copy')
            if value == '-':
                new, end = rebuild(t, cs, lambda n, kv, key=key: kv[0] != key)
                t = t[:cs] + new + t[end:]
            else:
                t = replace_member(t, cs, key, dump(value))
    # Chests: swap what each holds.
    for hoard_id, fields in cfg.get('hoards', {}).items():
        for key, value in fields.items():
            fs, _ = member(t, data_at(), 'FIND_COPY')
            hs, _ = member(t, fs, 'hoards')
            hit = [a for a, b in array_items(t, hs)[0] if json.loads(t[a:b])['id'] == hoard_id]
            if len(hit) != 1:
                die(f'chest {hoard_id}')
            t = replace_member(t, hit[0], key, dump(value))
    json.loads(t[data_at():t.index('</script>', data_at())])
    json.loads(t[t.index(itag) + len(itag):t.index('</script>', t.index(itag))])
    tree.write(rel, t)
    for f in cfg.get('media', {}).get('remove', []):
        if not os.path.exists(tree.p(f)):
            die(f'{f} is not in the tree')
        tree.remove(f)
    for f, src in cfg.get('media', {}).get('add', {}).items():
        tree.add(f, os.path.join(base, src))


def kit(tree, cfg):
    rel = 'staging-kit/joins.js'
    t = tree.read(rel)
    for find, repl in cfg['replace']:
        t = once(t, find, repl, rel)
    tree.write(rel, t)


def words(tree, swaps):
    # Plain swaps in any page: [file, exact text, replacement]. Each text must occur once, or the run stops.
    for rel, find, repl in swaps:
        tree.write(rel, once(tree.read(rel), find, repl, rel))


def pages(tree):
    out = []
    for d, _, fs in os.walk(tree.root):
        if '.git' in d.split(os.sep):
            continue
        for f in fs:
            if f.endswith(('.html', '.js', '.xml', '.txt', '.md', '.css', '.json')):
                out.append(os.path.relpath(os.path.join(d, f), tree.root))
    return sorted(out)


def verify(tree, names):
    problems = []
    # No page names a removed file.
    texts = {}
    for rel in pages(tree):
        try:
            texts[rel] = tree.read(rel)
        except UnicodeDecodeError:
            continue
    for f in tree.removed:
        base = os.path.basename(f)
        for rel, t in texts.items():
            if base in t and not f.startswith('work/pieces/'):
                problems.append(f'{rel} still names {base}')
    # Every media/... path a page names is in the tree.
    for rel in ('index.html', 'case-studies/index.html', 'work/index.html'):
        d = os.path.dirname(rel)
        for m in set(re.findall(r'media/[\w./-]+\.(?:webp|jpg|png|mp4|json)', texts[rel])):
            if not os.path.exists(tree.p(os.path.join(d, m))):
                problems.append(f'{rel} names {m}, which is not in the tree')
    # Where the client's name still shows, for a person to read (the employment history stays on purpose).
    shows = []
    pat = re.compile('|'.join(map(re.escape, names)), re.I)
    for rel, t in texts.items():
        for m in pat.finditer(t):
            shows.append(f'{rel}:{m.start()}: …{t[max(0, m.start() - 70):m.end() + 70]}…'.replace('\n', ' '))
    return problems, shows


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--tree', required=True)
    ap.add_argument('--config', default=os.path.join(os.path.dirname(__file__), '..', 'takedown.json'))
    ap.add_argument('--report')
    a = ap.parse_args()
    with open(a.config, encoding='utf-8') as f:
        cfg = json.load(f)
    base = os.path.dirname(os.path.abspath(a.config))
    tree = Tree(a.tree)
    clients = set(cfg['clients'])
    cases = case_studies(tree, cfg['caseStudies'], clients)
    jobs = work(tree, cfg['work'], clients)
    journey(tree, cfg['journey'], base)
    kit(tree, cfg['kit'])
    words(tree, cfg.get('words', []))
    problems, shows = verify(tree, cfg['names'])
    report = {
        'cases': cases, 'jobs': jobs,
        'changed': sorted(set(tree.changed)), 'added': tree.added, 'removed': sorted(tree.removed),
        'problems': problems, 'names': shows,
    }
    if a.report:
        with open(a.report, 'w', encoding='utf-8') as f:
            json.dump(report, f, ensure_ascii=False, indent=1)
    print(f'case studies taken down: {", ".join(cases)}')
    print(f'Work pieces taken down: {len(jobs)}: {", ".join(jobs)}')
    print(f'pages changed: {", ".join(report["changed"])}')
    print(f'files added: {", ".join(tree.added) or "none"}; files removed: {len(tree.removed)}')
    print(f'the name still shows {len(shows)} times (see --report)')
    if problems:
        print('PROBLEMS:\n  ' + '\n  '.join(problems))
        sys.exit(1)
    print('no page names a removed file, and every media path a page names is in the tree')


if __name__ == '__main__':
    main()
