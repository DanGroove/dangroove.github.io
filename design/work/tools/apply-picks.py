"""Apply the approved edits, and rebuild picture sizes and document views."""
import argparse
from collections import Counter
from copy import deepcopy
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def counts(data):
    parts = [p for j in data['jobs'] for p in j['parts']]
    roads = {}
    for craft in data['crafts']:
        kinds = Counter(p['object'] for p in parts if p['craft'] == craft)
        ordered = sorted(kinds.items(), key=lambda x: -x[1])
        lines = [data['words']['kindCount'].replace('{n}', str(n)).replace('{kind}', data['words']['kinds'][k]['one' if n == 1 else 'other']) for k, n in ordered]
        roads[craft] = {'count': sum(kinds.values()), 'kinds': lines, 'line': ', '.join(lines[:3]) + (' ' + data['words']['andMore'] if len(lines) > 3 else '')}
    return {'jobs': len(data['jobs']), 'parts': len(parts), 'roads': roads}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--input', type=Path, default=ROOT / 'data.json')
    ap.add_argument('--out', type=Path, default=ROOT / 'data.json')
    ap.add_argument('--media', type=Path, default=Path('/home/user/work-build/media-real'))
    ap.add_argument('--books', action='store_true')
    args = ap.parse_args()
    data = json.loads(args.input.read_text())
    picks = json.loads((ROOT / 'picks.json').read_text())
    print('Before:', json.dumps(counts(data)))
    removed = set(picks['drop']) | set(picks['hold'])
    def update(target, fields):
        for k, v in fields.items():
            if k.startswith('_') or k == 'why':
                continue
            if v is None:
                target.pop(k, None)
            else:
                target[k] = deepcopy(v)
    data['jobs'] = [deepcopy(picks.get('replace_jobs', {}).get(j['id'], j)) for j in data['jobs']]
    for job in data['jobs']:
        job['parts'] = [p for p in job['parts'] if p['id'] not in removed]
        update(job, picks['jobs'].get(job['id'], {}))
        for part in job['parts']:
            update(part, picks['parts'].get(part['id'], {}))
        for part in picks['add_parts'].get(job['id'], []):
            if not any(p['id'] == part['id'] for p in job['parts']):
                job['parts'].append(deepcopy(part))
    data['jobs'] = [j for j in data['jobs'] if j['parts']]
    for job in picks['add_jobs']:
        if not any(j['id'] == job['id'] for j in data['jobs']):
            data['jobs'].append(deepcopy(job))
    for group, values in picks['add'].items():
        data[group].update(deepcopy(values))
    for key in picks['add']['words']:
        data['drafts']['words'][key] = True
    # Lines Dan has OK'd as written stay, without their draft flag.
    for key in picks.get('final_words', []):
        data['drafts']['words'].pop(key, None)
    for key in picks['remove_words']:
        data['words'].pop(key, None)
        data['drafts']['words'].pop(key, None)
    data['words']['youtubeBase'] = 'https://www.youtube-nocookie.com/embed/{id}?autoplay=1&rel=0&playsinline=1'
    used = {'clients': {j['client'] for j in data['jobs']}, 'eras': {j['era'] for j in data['jobs']}, 'apps': {a for j in data['jobs'] for p in j['parts'] for a in p['apps']}}
    for group, keys in picks['remove_when_unused'].items():
        for key in keys:
            if key not in used[group]:
                if isinstance(data[group], list):
                    data[group] = [e for e in data[group] if e['id'] != key]
                else:
                    data[group].pop(key, None)
    for job in data['jobs']:
        job['crafts'] = [c for c in data['crafts'] if any(p['craft'] == c for p in job['parts'])]
    drafts = data['drafts']['jobs']
    for key in list(drafts):
        if not any(j['id'] == key for j in data['jobs']):
            del drafts[key]
    for job in data['jobs']:
        drafts.setdefault(job['id'], {k: True for k in ('words', 'role', 'note')})
        if 'short' in job or any('short' in p for p in job['parts']):
            drafts[job['id']]['short'] = True
        if job.get('placeholder'):
            drafts[job['id']]['placeholder'] = True
    # A job's lines Dan has OK'd as written lose their draft flag (a placeholder note without its flag shows without the draft mark).
    for job_id, keys in picks.get('final_job_lines', {}).items():
        for key in keys:
            drafts.get(job_id, {}).pop(key, None)
    index = json.loads((args.media / 'index.json').read_text())
    if args.books:
        for job in data['jobs']:
            for part in job['parts']:
                if part['kind'] != 'pages':
                    continue
                base = part['pics'][0].rsplit('-p', 1)[0]
                if base.startswith('f-'):
                    part['pics'] = sorted(k for k in index if k.startswith(base + '-p'))
                ar = [index[k]['w'] / index[k]['h'] for k in part['pics']]
                a0 = ar[0]
                if any(abs(a / a0 - 2) < 0.12 for a in ar):
                    mode = 'booklet'
                    views = [{'pics': [k], 'span': 2 if abs(a / a0 - 2) < 0.12 else 1} for k, a in zip(part['pics'], ar)]
                elif a0 < 1 and len(ar) >= 3:
                    mode = 'booklet'
                    ks = part['pics']
                    views = [{'pics': ks[:1], 'span': 1}] + [{'pics': ks[i:i + 2], 'span': len(ks[i:i + 2])} for i in range(1, len(ks), 2)]
                else:
                    mode = 'sheets'
                    views = [{'pics': [k], 'span': 1} for k in part['pics']]
                part['book'] = {'mode': mode, 'page': round(a0, 4), 'views': views}
                if base.startswith('f-'):
                    part['pages'] = sum(v['span'] for v in views)
                print('Book:', part['id'], len(part['pics']), len(views), part['pages'], mode, [v['span'] for v in views])
    pictures = {k for j in data['jobs'] for p in j['parts'] for k in p['pics']}
    # Keep surviving keys in place; append newly made picture ids.
    order = [k for k in data['pictureSizes'] if k in pictures]
    order.extend(k for k in index if k in pictures and k not in data['pictureSizes'])
    data['pictureSizes'] = {k: index[k] for k in order}
    if pictures - set(index):
        raise ValueError('Missing picture sizes')
    print('After:', json.dumps(counts(data)))
    args.out.write_text(json.dumps(data, indent=2, ensure_ascii=False) + '\n')


if __name__ == '__main__':
    main()
