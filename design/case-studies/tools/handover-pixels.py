import json
import math
import os
from pathlib import Path

import numpy as np
from PIL import Image

out = Path(os.environ.get('OUT', '/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out'))
data = json.loads((out / '2f-handover.json').read_text())
folder = out / 'shots-2f/handover'
records = []
for record in data['records']:
    view = record['view']
    region = (max(0, math.floor(view['x'] - 45)), max(0, math.floor(view['y'] - 45)),
              min(record['width'], math.ceil(view['right'] + 45)), min(record['height'], math.ceil(view['bottom'] + 55)))
    target = next(r for r in data['records'] if r['width'] == record['width'] and r['id'] == record['id'] and r['from'] == record['to'])
    for pair, before, after in [('start', 'before-stream', 'first'), ('end', 'last', 'after-stream')]:
        a = np.asarray(Image.open(folder / (record['name'] + '-' + before + '.png')).convert('RGB')).astype(int)
        b = np.asarray(Image.open(folder / (record['name'] + '-' + after + '.png')).convert('RGB')).astype(int)
        delta = np.max(abs(a - b), axis=2)
        mask = np.zeros(delta.shape, dtype=bool)
        mask[region[1]:region[3], region[0]:region[2]] = True
        for box in record['masks'] + [record['captionInk'], target['captionInk']]:
            mask[max(0, math.floor(box['y'] - 3)):math.ceil(box['bottom'] + 3),
                 max(0, math.floor(box['x'] - 3)):math.ceil(box['right'] + 3)] = False
        ys, xs = np.where((delta > 4) & mask)
        records.append({**record, 'pair': pair, 'changedPixels': len(xs), 'maxDelta': int(delta[mask].max()),
                        'bounds': None if not len(xs) else [int(xs.min()), int(ys.min()), int(xs.max() + 1), int(ys.max() + 1)], 'region': region})

definition = 'Lossless compositor frames; maximum RGB channel difference greater than 4. Picture box plus 45 px on sides/top and 55 px below; only button/dot rectangles and source/target caption ink bounds, with 3 px focus margins, are masked. Transparent space below the picture remains included. Captions and controls change at turn start by design.'
summary = {'records': records, 'pairs': len(records), 'changedPixels': sum(r['changedPixels'] for r in records),
           'maximumDelta': max(r['maxDelta'] for r in records), 'errors': data['errors'], 'threshold': 4, 'comparison': definition}
(out / '2f-handover-pixels.json').write_text(json.dumps(summary, indent=2) + '\n')
lines = ['# Booklet handover pixels', '', definition, '', '| Booklet | Window | Turn | Before / first overlay | Last overlay / after |', '| --- | --- | --- | --- | --- |']
kinds = {(0, 1): 'Cover opening', (1, 2): 'Spread forward', (2, 1): 'Spread back', (1, 0): 'Cover closing'}
for record in data['records']:
    pair = [r for r in records if r['name'] == record['name']]
    lines.append(f"| {record['id']} | {record['width']}x{record['height']} | {kinds[record['from'], record['to']]} | {pair[0]['changedPixels']} | {pair[1]['changedPixels']} |")
maxima = [f"{r['id']} {r['width']}x{r['height']} {r['from']}-to-{r['to']} {r['pair']}" for r in records if r['maxDelta'] == summary['maximumDelta']]
lines += ['', f"{summary['pairs']} pairs; {summary['changedPixels']} changed pixels above threshold; maximum difference {summary['maximumDelta']} levels.", '', 'Remaining differences above threshold: ' + ('none.' if not summary['changedPixels'] else 'see bounds in 2f-handover-pixels.json.'), 'Maximum locations: ' + ', '.join(maxima) + '.', 'Raw PNG pairs: shots-2f/handover/. Browser/page/request errors: ' + str(len(data['errors'])) + '.']
report = '\n'.join(lines) + '\n'
assert report.isascii()
(out / '2f-handover-report.md').write_text(report)
print(json.dumps({k: summary[k] for k in ['pairs', 'changedPixels', 'maximumDelta', 'errors']}))
if summary['changedPixels'] or summary['errors']:
    raise SystemExit(1)
