# Lag, part 17o: the names layer stops redrawing on almost every frame of an explore move (PART17O)

On commit ec5e6d0 (part 17n). Keep everything parts 15 to 17n did: read PART17-LAG.md (parts 17i to 17n at least) and
COMB-S.md's raster rules before you change anything.

You write the code, run the tests and run the measuring on this machine (Linux, Chromium through Playwright, no GPU:
tile counts and raster milliseconds are the measure here, not fps). Claude reviews your build by hand afterwards, so
report what you measured; do not sign anything off as "looks right".

S below is /tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad. Part 17n's tools and results are in
S/codex/r17n/ (its word probe words17n.cjs, frames17n.py, the reference tables in baseline-live/ and final-base/).

## Why

Dan (2026-11-28): "Ok please keep optimizing all the lag until we can get it as good as possible", then "lets really hone
in on the lag spikes". With 17n the base is drawn far less in pinches; the names layer svg#map-live is now most of what is
left there. ec5e6d0, lr6 with SPARSE=17 (S/codex/r17n/final-base/):

- Phone pinches (412 x 915 on a 2.625 screen): 3,980 tiles; map-live 2,246 of them and 1,129 ms of about 1,315 ms of the
  map layers' raster (svg#map 171 tiles and 81 ms, map-finds 192 and 43, map-base 46 and 61).
- 1920 x 950 pinches: map-live 2,135 tiles and 706 ms (map-base 1,385 and 1,301, map-finds 2,056 and 452).
- The explore opening on the phone: map-live 697 of 3,401 tiles.
- Why (S/p57/livemut.cjs on acf3942, the opening's first 2 s on the phone, 115 frames): map-live changed in 111 frames;
  svg#map, map-finds and map-anim in 0, 2 and 1. By frames: the legend's symbols and words (style, that is opacity) 86 to
  96, the find markers' groups g.mk (style) 96, the map title (style) 96; transforms of g.label-scale, the legend items
  and g.mk in 70 (the explore label-scale ease, `settle` and `eased` in tripApply in trip.mjs, and tripLegendLayout);
  tier-2 words g.t2b 37 and stop names g.label-anchor 30 (their fades). Chrome composites whole `<svg>` and HTML elements
  only, not elements inside an svg, so each of these changes re-rasters part of map-live in that frame.

## What to do

1. Measure ec5e6d0 first where 17n did not (map-live's changes per frame in the eight pinches, with livemut's way of
   counting and slotlog2's pinch input), so you know which writes dominate in pinches as well as in the opening.
2. Cut map-live's raster in explore moves (pinches, wheel, drag) and the opening by at least half on the phone, without
   raising the totals or the largest frames elsewhere. You choose the approach. Some directions, not orders: fade factors
   shared by many of map-live's elements (the card dim, the zoom-led fades) could become one opacity on a wrapper the
   compositor handles; elements that change every frame for their own reasons (the legend, the find markers, the map
   title) could live in a small layer of their own; the label-scale ease could write less often or differently. Measure
   each idea, keep only what helps, and say what each one bought.
3. Count the composited layers before and after (lr6 already reads the layer tree). Add at most 8 composited layers at any
   moment: part 17h halved the phone's GPU images to end its press stalls, and many small layers would undo that.

## Bars (all must hold; if an approach cannot meet them, leave it out and say so)

- **At rest it looks exactly as now:** S/p55/interact2.cjs against the ec5e6d0 probe page (make it from the committed
  dist page; S/p56/n17f-g.html is byte for byte that page), `SCEN=opening,explore,back`, then
  `python3 S/p50/cmpdir.py <outdir>`, at 1920 x 950 at 1x and at 412 x 915 on a 2.625 screen: 0 pixels over 3 in every rest
  picture (explore-rest, explore-*-after1500, back-*-1500 and later, opening-2100 and later, visit-2500 and later).
- **At rest on a 60 Hz desktop nothing goes softer than now:** `bash S/p56/st60all.sh n17o<tag>` re-creates each layer at
  rest after all 15 journey moves. ec5e6d0's own results are in S/p56/sta-n17f-* (they are not all zero: small deltas are
  normal there). Compare cell by cell (move and layer, the same Python as st60all.sh): in no cell may the pixels over 3
  grow by more than 50 or the maximum by more than 5.
- **Mid-move, words look as they do now:** S/codex/r17n/words17n.cjs (or your copy of it) against ec5e6d0 in the opening,
  the eight pinches and Set out, at both sizes: every word's and symbol's screen box within 0.5 px and its size within
  1 %, and its shown opacity within 0.02, in every frame.
- **Raster rules that stay:** COMB-S's (in explore a layer is never drawn ahead of the shown camera) and 17l's (in a
  zoom-out with no turn a layer is never landed below the shown camera).
- **Tests:** `bash S/p56/tests26.sh` (S/p56/t26/summary.txt, all 12 exit 0). If finds-test fails only on a source pin
  (trip.mjs, data.mjs or another source it pins) because that file changed, re-record that pin with a dated comment.
  tools/check.mjs budgets: raise by at most 1.0 KB in all, with a dated note like 17n's.

## How to build and probe

- From design/journey-map: `node tools/pack.mjs && node tools/pack-joined.mjs` (pack-joined also rewrites joined.html with
  the same bytes; that is expected). Then `node S/p48/inject.cjs dist/journey-map.html S/p56/n17o<tag>-g.html`. Name
  builds n17oa, n17ob and so on.
- lr6.cjs: `SPARSE=17 BUCKETS=700 node S/p56/lr6.cjs <page-g.html> pinch 412 915 2.625 > out.txt`; journey moves take
  `next:<beat>` or `back:<beat>` and `WIN=8000`. S/p57/lrframe.py and S/p57/lrsum.py summarise; so does 17n's frames17n.py.
- Every probe needs the whole machine: run them one at a time, each with a timeout.

## Report

Append `## Part 17o` to PART17-LAG.md in the style of 17n, shorter, in plain ASCII punctuation: what changed and why, what
was tried and left out, the numbers before and after (map-live's tiles and ms, totals, largest frames, frames over 80 and
120, composited layers), and each bar's result. Leave tables and probe outputs in S/codex/r17o/. Your final message: what
you changed (files and functions), the before and after tables, each bar's result, and anything you could not do.
