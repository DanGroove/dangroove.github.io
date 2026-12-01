"""Count screenshot pixels outside the reference preview toolbar rectangle."""
import json
import math
import os
from pathlib import Path
from PIL import Image, ImageChops

out = Path(os.environ.get('OUT', '/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out'))
records = json.loads((out / '1b-comparison.json').read_text())
for record in records:
    prefix = str(record['w']) + 'x' + str(record['h']) + '-' + record['state']
    left = Image.open(out / 'compare-1b' / (prefix + '-ref.png')).convert('RGB')
    right = Image.open(out / 'compare-1b' / (prefix + '-build.png')).convert('RGB')
    diff = ImageChops.difference(left, right)
    q = record['mask']
    mask = (math.floor(q['x']), math.floor(q['y']), math.ceil(q['x'] + q['width']), math.ceil(q['y'] + q['height']))
    exact = threshold = included = 0
    for y in range(left.height):
        for x in range(left.width):
            if mask[0] <= x < mask[2] and mask[1] <= y < mask[3]:
                continue
            included += 1
            value = max(diff.getpixel((x, y)))
            exact += value > 0
            threshold += value > 8
    record['pixels'] = {'included': included, 'different': exact, 'over8': threshold, 'percent': round(100 * exact / included, 3)}
(out / '1b-pixel-counts.json').write_text(json.dumps(records, indent=2) + '\n')
print(str(len(records)) + ' image pairs')
