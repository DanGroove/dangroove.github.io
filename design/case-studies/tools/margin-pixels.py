"""Compare left margins with the same first card in a control row."""
import json
import math
from collections import Counter
import os
from pathlib import Path
from PIL import Image

out = Path(os.environ.get('OUT', '/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out'))
phase = os.environ.get('PHASE', '2')
audit = json.loads((out / (phase + '-' + os.environ.get('AUDIT', 'margins') + '.json')).read_text())
# Mask the background texture, including two pixels for subpixel SVG sampling.
ink = set()
for x, y in audit['ink']:
    for dy in range(-2, 3):
        for dx in range(-2, 3):
            ink.add(((x + dx) % 420, (y + dy) % 420))

def excluded(x, y, geometry):
    if any(l <= x < r and t <= y < b for l, t, r, b in geometry['exclude']):
        return True
    ox, oy = geometry['origin']
    return ((math.floor(x - ox) % 420), (math.floor(y - oy) % 420)) in ink

results = []
for pair in audit['records']:
    actual = Image.open(out / ('margins-' + phase) / pair['file']).convert('RGB')
    control = Image.open(out / ('margins-' + phase) / pair['control']['file']).convert('RGB')
    ga, gb = pair['geometry'], pair['control']['geometry']
    scale = actual.width / pair['w']
    left, top, right, bottom = ga['area']
    left, top, right, bottom = math.ceil(left * scale), math.ceil(top * scale), math.ceil(right * scale), math.floor(bottom * scale)
    nominal_right = right
    first = ga['columns'][pair['state']['trackStop']]['left']
    control_first = gb['columns'][0]['left']
    right = min(right, math.floor(first * scale), math.floor(control_first * scale))
    compared = different = exact = maximum = 0
    samples = []
    bad_columns = Counter()
    bad_box = None
    for y in range(top, bottom):
        for x in range(left, right):
            if excluded(x / scale, y / scale, ga) or excluded(x / scale, y / scale, gb):
                continue
            compared += 1
            delta = max(abs(a - b) for a, b in zip(actual.getpixel((x, y)), control.getpixel((x, y))))
            maximum = max(maximum, delta)
            exact += delta > 0
            if delta > 2:
                different += 1
                bad_columns[x] += 1
                bad_box = [x,y,x,y] if bad_box is None else [min(bad_box[0],x),min(bad_box[1],y),max(bad_box[2],x),max(bad_box[3],y)]
                if len(samples) < 8:
                    samples.append([x, y, delta])
    earlier = [c for c in ga['columns'][:pair['state']['trackStop']] if c['opacity'] > 0.001]
    results.append({'w': pair['w'], 'h': pair['h'], 'scale': scale, 'method': pair.get('method', 'Next'), 'chest': pair['current'], 'camera': pair['state']['trackStop'], 'compared': compared, 'boundaryColumnsExcluded': nominal_right - right, 'differentExact': exact, 'differentOver2': different, 'maxChannelDelta': maximum, 'earlierOpaqueColumns': len(earlier), 'samples': samples, 'differentColumns': dict(bad_columns), 'differentBox': bad_box})
(out / (phase + '-' + os.environ.get('REPORT', 'margin-pixels') + '.json')).write_text(json.dumps(results, indent=2) + '\n')
print(str(len(results)) + ' margin pairs; ' + str(sum(r['differentOver2'] for r in results)) + ' pixels over 2; ' + str(sum(r['earlierOpaqueColumns'] for r in results)) + ' earlier opaque columns')
if audit['errors'] or any(r['differentOver2'] or r['earlierOpaqueColumns'] for r in results):
    raise SystemExit(1)
