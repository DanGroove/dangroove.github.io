#!/usr/bin/env python3
"""Spotlight overlay for the portfolio map card: ink everywhere except an island-shaped hole.

The hole is the island's own silhouette (inside its white coast, taken from the 4x render of the
journey map), grown to take in the hatched shore and a little sea, then feathered. Everything else
on the map (compass, stop 1, the north island, the frame) fades to ink, so the card shows the
whole island alone. Output: build/spot-map-portfolio.png, 2400x1254 RGBA (ink with alpha).

usage: make_spot.py [grow_px_2x] [feather_px_2x]
"""
import json, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

Image.MAX_IMAGE_PIXELS = None
P = json.load(open('/home/user/li-thumbs/tools/map_params.json'))['map-portfolio']
s, ox, oy = P['s'], P['ox'], P['oy']
grow = int(sys.argv[1]) if len(sys.argv) > 1 else 60
feather = float(sys.argv[2]) if len(sys.argv) > 2 else 22

src = Image.open('/home/user/li-thumbs/build/map-bare@4x.png').convert('L')
RX0, RY0, RX1, RY1 = 2380, 1950, 3440, 2520          # region around the island, 4x px
reg = np.asarray(src.crop((RX0, RY0, RX1, RY1)))
coast = Image.fromarray(np.where(reg > 200, 255, 0).astype(np.uint8)).copy()  # copy: fromarray images are read-only views

# sea = everything reachable from the region's corner without crossing a bright stroke
ImageDraw.floodfill(coast, (2, 2), 128, thresh=0)
a = np.array(coast)
sil = Image.fromarray(np.where(a != 128, 255, 0).astype(np.uint8)).copy()
# keep only the island (drops stray bright bits: trail dots outside, stop 1's ring, sea marks)
cx, cy = 2700 - RX0, 2330 - RY0                       # a plain interior point (island ground)
assert np.array(sil)[cy, cx] == 255, 'seed is not inside the island'
ImageDraw.floodfill(sil, (cx, cy), 200, thresh=0)
island = np.where(np.array(sil) == 200, 255, 0).astype(np.uint8)

# into 2x card space
f = s * 2
w2, h2 = round(island.shape[1] * f), round(island.shape[0] * f)
isl2 = Image.fromarray(island).resize((w2, h2), Image.LANCZOS)
canvas = Image.new('L', (2400, 1254), 0)
canvas.paste(isl2, (round((RX0 - ox) * f), round((RY0 - oy) * f)))

# grow by `grow` px (repeated 3x3 max = 1 px each), then feather
m = canvas.point(lambda v: 255 if v > 127 else 0)
for _ in range(grow // 7):
    m = m.filter(ImageFilter.MaxFilter(15))
for _ in range(grow % 7):
    m = m.filter(ImageFilter.MaxFilter(3))
m = m.filter(ImageFilter.GaussianBlur(feather))

alpha = Image.eval(m, lambda v: 255 - v)
ink = Image.new('RGBA', (2400, 1254), (21, 19, 20, 255))
ink.putalpha(alpha)
ink.save('/home/user/li-thumbs/build/spot-map-portfolio.png')
bb = canvas.getbbox()
print('island bbox on the 2x card', bb, '-> 1x', tuple(round(v / 2) for v in bb), 'grow', grow, 'feather', feather)
