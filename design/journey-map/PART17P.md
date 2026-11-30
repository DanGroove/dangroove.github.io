# Lag, part 17p: desktop zooms put several map drawings in one 60 Hz window (PART17P)

On commit b3db8b2 (its runtime is ec5e6d0's: part 17o changed no code). Keep everything parts 15 to 17n did: read
PART17-LAG.md (parts 17i to 17o at least) and COMB-S.md's raster rules before you change anything.

You write the code, run the tests and run the measuring on this machine (Linux, Chromium through Playwright, no GPU:
tile counts and raster milliseconds are the measure here, not fps). Claude reviews your build by hand afterwards, so
report what you measured; do not sign anything off as "looks right".

S below is /tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad. Parts 17n's and 17o's tools and
results are in S/codex/r17n/ (ec5e6d0's reference tables in final-base/, frames17n.py) and S/codex/r17o/ (stats.py,
words17o.cjs, interact17o.cjs, reference-sharp.sh and their cached ec5e6d0 recordings).

## Why

Dan (2026-11-28): "Ok please keep optimizing all the lag until we can get it as good as possible", then "lets really hone
in on the lag spikes". His screen is 3840 x 2160 at 2x and 240 Hz: about 1920 x 950 CSS px in the browser, with 4 times
the device pixels of the 1x runs here.

The largest 17 ms windows on ec5e6d0 (S/codex/r17n/final-base/table.md, lr6 with SPARSE=17): desktop pinches 371, 258,
256, 241 and 223 tiles, with 50 windows over 80 tiles and 29 over 120. No other move at 1920 x 950 goes above 126 (Set
out) and no phone move above 68. So the desktop zoom holds the worst frames, and on Dan's screen each of these windows
carries about 4 times the tiles.

What Claude read from those files (check it; do not take it as given):

- lr6's pinch input renders one virtual frame per wheel event (PINCHES' last value): every 16 ms in pinches 1 and 2,
  9 ms in 3 and 4, 32 ms (two frames) in 5 and 6, and 6 ms in 7 and 8, so pinches 3, 4, 7 and 8 play as a 110 Hz and a
  160 Hz screen would. The 17m planner in tripRasters (`left()` and the `slot` loop) books due layers one frame apart back
  from their deadlines: at 60 Hz that is one map layer per window, at 6 ms frames up to three. desktop-pinch-slots.txt
  (slotlog2, its own run) books base, anim, live, map and finds at t 3696, 3702, 3708, 3714 and 3720, likely the 371
  window at +3706 (raster lags its frame, so a drawing can land in the next window).
- Forced drawings still share frames: jobs "map,base" at 1219, "map,live,anim" at 3373, "base,finds" at 3389 and
  "map,live,finds" at 3771.
- On desktop, map-live rasters as many composited layers, not one: 11 sublayers with 2,327 tiles in the pinches beside
  the root's 2,135: path.l under g#b-rest-detail (main.mjs moves the base's rest detail into g#cam-live; four layers,
  1,316 tiles), path#trail-done.done (302), g.t2b (five layers, about 610) and g.label-scale (101). On the phone the
  pinches show none. In the 371 window, path.l alone is 111 tiles.
- Dan's 240 Hz screen runs journey moves at 4 frames a window too, so the same booking can put up to four drawings in a
  window in glides as well. lr6 takes HZ=240 to show it; nobody has measured it yet.

## What to do

1. Measure ec5e6d0 first (its probe page is S/p56/n17f-g.html): the desktop pinches again (to see the run-to-run noise
   against final-base); at HZ=240 at 1920 x 950 the pinches, the opening (`next:end`) and Set out (`next:map`); and the
   pinches once at 1920 x 950 at 2x (DPR 2), Dan's pixel density. For each run, a table as in final-base (total tiles,
   largest window, windows over 80 and 120, the ten largest with their layers) and, with PERFRAME=1, the largest rendered
   frames, so each window can be split into its frames and drawings. Find the compositing reasons of map-live's desktop
   sublayers (the layer tree lr6 reads gives them).
2. Cut the desktop pinch windows: aim to halve the largest window and the windows over 120 at 1920 x 950 at 1x, and lower
   them at 2x and at 240 Hz, without raising any measured move's total tiles by more than 3 % or its largest window at all
   (17n's twelve runs and the 240 Hz runs). You choose the approach. Some directions, not orders: book drawings at least
   about 16 ms apart in time rather than one frame apart, unless forced (at 60 Hz that must change nothing: the 60 Hz
   journey moves stay frame-identical); find why forced drawings still collide and book them earlier; find why map-live
   splits on desktop and whether the rest detail, the trail and the tier-2 words must re-raster with every live drawing.
   Measure each idea, keep only what helps, and say what each one bought.
3. Then check every bar below and write the report.

## Bars (all must hold; if an approach cannot meet them, leave it out and say so)

- **At rest it looks exactly as now:** S/p55/interact2.cjs (or 17o's interact17o.cjs) against S/p56/n17f-g.html,
  `SCEN=opening,explore,back`, then `python3 S/p50/cmpdir.py <outdir>`, at 1920 x 950 at 1x and at 412 x 915 on a 2.625
  screen: 0 pixels over 3 in every rest picture (explore-rest, explore-*-after1500, back-*-1500 and later, opening-2100
  and later, visit-2500 and later).
- **At rest on a 60 Hz desktop nothing goes softer:** st60all.sh runs in real time, so its cells vary between runs (17o
  saw 108/17 and 124/55 in cells that S/p56/sta-n17f-* show as 0). Run `bash S/p56/st60all.sh <tag>` twice on reference
  pages (byte copies of S/p56/n17f-g.html named S/p56/n17pref1-g.html and S/p56/n17pref2-g.html) and twice on your
  build. A cell (move and layer, the same Python as st60all.sh) fails only if the better of your two runs is worse than
  the worst of the three reference runs (those two and S/p56/sta-n17f-*) by more than 50 pixels over 3 or 5 in the maximum.
- **Mid-move, words look as they do now:** words17n.cjs or 17o's words17o.cjs against ec5e6d0 in the opening, the eight
  pinches and Set out, at both sizes: every word's and symbol's screen box within 0.5 px and its size within 1 %, and its
  shown opacity within 0.02, in every frame.
- **Raster rules that stay:** COMB-S's (in explore a layer is never drawn ahead of the shown camera) and 17l's (in a
  zoom-out with no turn a layer is never landed below the shown camera).
- **Layers:** at most 8 composited layers added at any moment (lr6 reads the layer tree).
- **Tests:** `bash S/p56/tests26.sh` (S/p56/t26/summary.txt, all 12 exit 0). If finds-test fails only on a source pin
  because that file changed, re-record that pin with a dated comment. tools/check.mjs budgets: raise by at most 1.0 KB in
  all, with a dated note like 17n's.

## How to build and probe

- From design/journey-map: `node tools/pack.mjs && node tools/pack-joined.mjs` (pack-joined also rewrites joined.html with
  the same bytes; that is expected). Then `node S/p48/inject.cjs dist/journey-map.html S/p56/n17p<tag>-g.html`. Name
  builds n17pa, n17pb and so on.
- lr6.cjs: `SPARSE=17 BUCKETS=700 node S/p56/lr6.cjs <page-g.html> pinch 1920 950 1 > out.txt` (prefix HZ=240 for
  240 Hz, PERFRAME=1 for per-frame rows); journey moves take `next:<beat>` or `back:<beat>` and `WIN=8000`. A run takes
  under a minute here. S/p57/slotlog2.cjs logs the slot's jobs per frame in pinches; 17n's frames17n.py and 17o's stats.py
  summarise.
- Every probe needs the whole machine: run them one at a time, each with a timeout.

## Report

Append `## Part 17p` to PART17-LAG.md in the style of 17n, shorter, in plain ASCII punctuation: what changed and why, what
was tried and left out, the numbers before and after (largest windows, windows over 80 and 120, totals, largest rendered
frames and composited layers, at 1x, at 2x and at 240 Hz), and each bar's result. Leave tables and probe outputs in
S/codex/r17p/. Your final message: what you changed (files and functions), the before and after tables, each bar's
result, and anything you could not do.
