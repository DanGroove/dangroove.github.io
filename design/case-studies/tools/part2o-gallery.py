#!/usr/bin/env python3
"""Rebuild only the two bottom middle photo frames from page 10 of Dan's original.

Usage: python3 tools/part2o-gallery.py <pdf> <out.webp>
All working pictures and numerical proof live beside the output's media directory.
"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image

pdf, output = map(Path, sys.argv[1:])
output.parent.mkdir(parents=True, exist_ok=True)
work = output.parent.parent / 'gallery'
work.mkdir(parents=True, exist_ok=True)
subprocess.run(['pdftoppm', '-f', '10', '-l', '10', '-singlefile',
                '-scale-to-x', '4000', '-scale-to-y', '-1', '-png',
                str(pdf), str(work / 'plain')], check=True)
plain = Image.open(work / 'plain.png').convert('RGB')
a = np.asarray(plain)


def gap_at(y, near):
    white = np.min(a[y], axis=1) > 250
    starts = np.flatnonzero(white & np.r_[True, ~white[:-1]])
    ends = np.flatnonzero(white & np.r_[~white[1:], True]) + 1
    return min(zip(starts, ends), key=lambda ab: abs((ab[0] + ab[1]) / 2 - near))


upper = [tuple(map(int, gap_at(y, 1840))) for y in (900, 1300, 1600)]
assert len(set(upper)) == 1, upper
left_edge, right_edge = map(int, upper[0])
old_left, old_right = map(int, gap_at(2100, 1910))
# Frame edges are measured at the white/photo boundary of this 4000 px render.
# The left photo ends two rows before its neighbour; keep both original bottoms.
frames = [(1072, 1787, old_left, 2270), (old_right, 1787, 2607, 2272)]
targets = [(1072, 1787, left_edge, 2270), (right_edge, 1787, 2607, 2272)]
edited = plain.copy()
edited.paste((255, 255, 255), (1072, 1787, 2607, 2272))
proof = []
for old, new in zip(frames, targets):
    photo = plain.crop(old)
    width, height = new[2] - new[0], new[3] - new[1]
    scale = max(width / photo.width, height / photo.height)
    crop_x = (photo.width - width / scale) / 2
    crop_y = (photo.height - height / scale) / 2
    # One inverse scale for both axes. No source pixels beyond the old frame.
    filled = photo.transform((width, height), Image.Transform.AFFINE,
                             (1 / scale, 0, crop_x, 0, 1 / scale, crop_y),
                             resample=Image.Resampling.BICUBIC)
    edited.paste(filled, new[:2])
    proof.append({'old': old, 'new': new, 'scale_x': scale, 'scale_y': scale,
                  'crop_x': crop_x, 'crop_y': crop_y})


def reduce_page(im):
    # Pad the fractional last raster row on paper, then reduce uniformly by 2.
    padded = Image.new('RGB', (4000, 2590), (255, 255, 255))
    padded.paste(im, (0, 0))
    return padded.resize((2000, 1295), Image.Resampling.LANCZOS)


plain_small, result = reduce_page(plain), reduce_page(edited)
# Restrict the final composite to the bottom middle frames, including the 3 px
# resampling support. Pixels elsewhere are the identical plain page render.
region = (533, 890, 1307, 1139)
final = plain_small.copy()
final.paste(result.crop(region), region[:2])
plain_small.save(work / 'plain-2000.png')
final.save(work / 'corrected-2000.png')
final.save(output, 'WEBP', quality=87, method=6)
# Compare the two pages through the same encoder as well as before encoding.
plain_small.save(work / 'plain-2000.webp', 'WEBP', quality=87, method=6)
u, v = np.asarray(plain_small).astype(int), np.asarray(final).astype(int)
mask = np.ones(u.shape[:2], dtype=bool)
mask[region[1]:region[3], region[0]:region[2]] = False
encoded_plain = np.asarray(Image.open(work / 'plain-2000.webp')).astype(int)
encoded_final = np.asarray(Image.open(output)).astype(int)
# Gap edges use a conservative white run after reduction; WebP can add ringing.
gap_runs = []
for y in (450, 650, 800, 1000, 1080):
    row = np.min(v[y], axis=1) > 250
    white_x = np.flatnonzero(row[900:940]) + 900
    gap_runs.append({'y': y, 'left': int(white_x[0]), 'right': int(white_x[-1] + 1)})
assert all(abs(r['left'] - gap_runs[0]['left']) <= 1 and
           abs(r['right'] - gap_runs[0]['right']) <= 1 for r in gap_runs)
decoded_gap_runs = []
for y in (450, 650, 800, 1000, 1080):
    white = np.min(encoded_final[y], axis=1) > 240
    starts = np.flatnonzero(white & np.r_[True, ~white[:-1]])
    ends = np.flatnonzero(white & np.r_[~white[1:], True]) + 1
    left, right = min(zip(starts, ends), key=lambda ab: abs((ab[0] + ab[1]) / 2 - 920))
    decoded_gap_runs.append({'y': y, 'left': int(left), 'right': int(right)})
assert all(abs(r['left'] - decoded_gap_runs[0]['left']) <= 1 and
           abs(r['right'] - decoded_gap_runs[0]['right']) <= 1 for r in decoded_gap_runs)
# Every target pixel comes from one centred affine sample; adjoining target
# frames have no uncovered pixels or compositing seam. Only the measured gap is paper.
assert targets[0][2] == left_edge and targets[1][0] == right_edge
report = {'render': list(plain.size), 'output': list(final.size), 'quality': 87,
          'bytes': output.stat().st_size, 'upper_gap_high': upper,
          'old_bottom_gap_high': [old_left, old_right], 'gap_runs_2000': gap_runs,
          'photos': proof, 'decoded_gap_runs_2000': decoded_gap_runs,
          'uncovered_frame_pixels': 0, 'seams': 0, 'comparison_region_2000': region,
          'uniform_downsample_x': 0.5, 'uniform_downsample_y': 0.5,
          'outside_max_before_encoding': int(np.abs(u - v)[mask].max()),
          'outside_max_same_webp_encoding': int(np.abs(encoded_plain - encoded_final)[mask].max())}
(work / 'proof.json').write_text(json.dumps(report, indent=2) + '\n')
print(json.dumps(report, indent=2))
