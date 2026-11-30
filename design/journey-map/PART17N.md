# Lag, part 17n: find the worst frames left in moves and cut their causes (PART17N)

On commit acf3942 (part 17m). Keep everything parts 15 to 17m did: read PART17-LAG.md (parts 17i to 17m at least) and
COMB-S.md's raster rules before you change anything.

You write the code, run the tests and run the measuring, all on this machine: a Linux cloud machine with Chromium through
Playwright and no GPU, so raster runs on the CPU and tile counts and raster milliseconds are the measure here, not fps.
Claude reviews your build by hand afterwards, so report what you measured; do not sign anything off as "looks right".

S below is /tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad (Claude's probe tools live there).

## Why

Dan (2026-11-28): "Ok please keep optimizing all the lag until we can get it as good as possible", then "lets really hone
in on the lag spikes, if we can remove those, a dropped frame here or there wont be so noticeable". So rank work by the
worst frames (the most raster and main-thread work in one frame), then by how many such frames there are; the average
comes last.

What Claude measured (virtual 60 Hz frames, every frame rendered; tiles are the trace's RasterTask events, from
S/p56/lr6.cjs with SPARSE=17, summed by S/p57/lrframe.py per frame and S/p57/lrsum.py per layer):

- Explore, the eight ctrl+wheel pinches (lr6 `pinch`), 412 x 915 on a 2.625 screen, acf3942: 4,060 tiles. The names
  layer svg#map-live is 2,246 of them, with 1,063 ms of the map layers' 1,337 ms raster time (svg#map 171 tiles and
  84 ms, map-base 125 and 152, map-finds 192 and 38). Largest frame 76 tiles (map 20, map-live 16, map-base 15).
- The same pinches at 1920 x 950 at 1x (measured on the 17l build; acf3942 draws the same layers in other frames, so
  measure it again): 12,685 tiles, largest frame 305, 28 frames over 120 tiles. Raster time: map-base 1,582 ms,
  map-live 636, map-finds 422, svg#map 273. Dan's screen is 4K at 2x, where each of these frames carries four times the
  tiles: they are the likeliest spikes on his PC.
- The explore opening (Next at the last stop, `?beat=end`), phone, 8 s from Next (17l build): 3,367 tiles, map-live 653.
- Why map-live is redrawn so often (S/p57/livemut.cjs, the opening's first 2 s on the phone, acf3942, 115 frames): it
  changed in 111 frames; svg#map, map-finds and map-anim changed in 0, 2 and 1. By frames: the legend's symbols and words
  (style, that is opacity) 86 to 96, the find markers' groups g.mk (style) 96, the map title (style) 96; transforms of
  g.label-scale, the legend items and g.mk in 70 (the explore label-scale ease, `settle` and `eased` near the end of
  tripRender in trip.mjs, and tripLegendLayout); tier-2 words g.t2b 37 and stop names g.label-anchor 30 (their fades).
  Chrome composites whole `<svg>` and HTML elements only, not elements inside an svg, so every one of these changes
  re-rasters part of map-live in that frame.

## What to do

1. **Measure first, on acf3942** (its probe page is S/p56/m6-g.html). For each move below, at 412 x 915 on a 2.625 screen
   and at 1920 x 950 at 1x: tiles per frame by layer (lr6.cjs with SPARSE=17, then lrframe.py and lrsum.py), and the
   raster slot's use per frame (S/p57/slotlog2.cjs for pinches, S/p57/slotlog.cjs for journey moves). Moves: the eight
   pinches; the explore opening (`next:end`); Set out (`next:map`); the glide from HMC to Mohawk (`next:hmc1`); Back from
   the first stop (`back:laurier`) and from the end (`back:end`). Write a table of each move's total tiles, its largest
   frame, its frames over 80 and over 120 tiles, and its 10 largest frames with the layers in them, to S/codex/r17n/.
   If one of these runs does not work, say which and go on.
2. **Then cut the causes of the worst frames, the largest first.** The two leads: (a) map-live's changes in almost every
   frame of explore moves and the opening; (b) the 1920 pinch frames over 120 tiles: which layers draw in them, and
   whether map-base (the costliest drawing) has to be drawn as often and as whole as it is. You choose the approach. Keep
   a fix only if it lowers the worst frames or their count without raising the totals, and say what each fix bought.
   Measure every fix with the same runs as step 1.
3. **Check every bar below**, then write the report.

## Bars (all must hold; if an approach cannot meet them, leave it out and say so)

- **At rest it looks exactly as now.** S/p55/interact2.cjs against S/p56/m6-g.html (`SCEN=opening,explore,back`, then
  `python3 S/p50/cmpdir.py <outdir>`), at 1920 x 950 at 1x and at 412 x 915 on a 2.625 screen: 0 pixels over 3 in every
  rest picture (explore-rest, explore-*-after1500, back-*-1500 and later, opening-2100 and later, visit-2500 and later).
  Mid-move pictures may differ only where a layer is now drawn in another frame.
- **At rest on a 60 Hz desktop nothing goes soft:** `bash S/p56/st60all.sh n17<tag>` (each layer re-created at rest after
  every journey move, pictures compared) changes nothing, except Back from the end's names (5,450 pixels up to 72/255),
  which predates this part.
- **Mid-move, words look as they do now.** For every word in map-live (stop names, tier-2 words, the legend's words and
  symbols, the map title, the find markers) in every frame of the opening, the eight pinches and Set out, at both sizes:
  its screen box (getBoundingClientRect) within 0.5 px of acf3942's at the same virtual frame and its size within 1 %, and
  its shown opacity (its own times every ancestor's, up to the page) within 0.02. Write this probe in S/codex/r17n/ on
  livemut.cjs's virtual clock and slotlog2.cjs's pinch input, and run it against both builds.
- **Raster rules that stay:** COMB-S's, in explore a layer is never drawn ahead of the shown camera (on the phone that made
  parts of svg#map drop out for a frame); 17l's, in a zoom-out with no turn a layer is never landed below the shown camera
  (a 60 Hz desktop then rests soft).
- **Tests:** `bash S/p56/tests26.sh` runs the 12 cloud tests into S/p56/t26/summary.txt (each line a test and its exit
  code; all must be 0). If finds-test fails only on its trip.mjs source pin, re-record the pin with a dated comment, as
  parts 17k to 17m did. tools/check.mjs budgets: raise by at most 1.0 KB in all, with a dated note like 17m's.

## How to build and probe

- From design/journey-map: `node tools/pack.mjs && node tools/pack-joined.mjs` rebuilds dist/journey-map.html and
  dist/journey-joined.html. Then `node S/p48/inject.cjs dist/journey-map.html S/p56/n17<tag>-g.html` makes the probe page
  the tools read (window.__g). Name your builds n17a, n17b and so on.
- lr6.cjs: `SPARSE=17 BUCKETS=700 node S/p56/lr6.cjs <page-g.html> pinch 412 915 2.625 > out.txt`; journey moves take
  `next:<beat>` or `back:<beat>` and `WIN=8000`. Allow up to 25 minutes a run.
- livemut.cjs: `DIR=next WIN=4000 node S/p57/livemut.cjs <page-g.html> end 412 915 2.625`.
- Every probe needs the whole machine: run them one at a time, each with a timeout.

## Report

Append `## Part 17n` to PART17-LAG.md in the style of parts 17i to 17m, in plain ASCII punctuation: what changed and why,
what was tried and not kept, the numbers before and after, and each bar's result. Leave the tables and probe outputs in
S/codex/r17n/. Your final message: what you changed (files and functions), the worst-frame tables before and after, each
bar's result, and anything you could not do.
