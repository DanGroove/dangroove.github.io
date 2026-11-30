# Lag, part 17q: on Dan's 240 Hz screen every per-frame repaint costs four times as much (PART17Q)

On commit fe219cd (part 17p). Keep everything parts 15 to 17p did: read PART17-LAG.md (parts 17i to 17p at least) and
COMB-S.md's raster rules before you change anything.

You write the code, run the tests and run the measuring on this machine (Linux, Chromium through Playwright, no GPU:
tile counts and raster milliseconds are the measure here, not fps). Claude reviews your build by hand afterwards, so
report what you measured; do not sign anything off as "looks right".

S below is /tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad. Earlier runs: S/codex/r17n/,
S/codex/r17o/ (candidate L in candidate-l/, its probes words17o.cjs and stats.py), S/codex/r17p/, and Claude's review of
17p in S/review17p/ (x2-*.txt are the runs quoted below; mohawk.sh runs one move of st60all's check).

## Why

Dan (2026-11-28): "Ok please keep optimizing all the lag until we can get it as good as possible", then "lets really hone
in on the lag spikes". His screen: 3840 x 2160 at 200 %, 240 Hz, so the page is 1920 x 950 at DPR 2 and a frame lasts
4.2 ms. Measured by Claude on fe219cd (lr6, SPARSE=17, 1920 950 2; tiles, largest 17 ms window, windows over 80 and 120):

| Move | HZ=60 | HZ=240 |
| --- | --- | --- |
| Opening (`next:end`) | 4,315 / 145 / 1 / 1 | 15,622 / 247 / 34 / 18 |
| Set out (`next:map`) | 4,441 / 127 / 4 / 1 | 11,829 / 290 / 15 / 5 |
| Glide to Mohawk (`next:hmc1`) | 3,927 / 113 / 5 / 0 | 10,639 / 206 / 43 / 14 |
| Back from Laurier (`back:laurier`) | not run | 13,100 / 132 / 12 / 3 |
| Pinches (`pinch`) | 6,591 / 105 / 9 / 0 (Codex, 17p) | 16,963 / 195 / 82 / 12 |

At 240 Hz the same moves raster 2.5 to 3.6 times the tiles: whatever repaints every frame repaints four times as often.
By layer at 240 Hz:

- Pinches: svg#map-live 11,497 of the 16,963 tiles and 3,676 of 4,773 raster ms, in 975 frames (its words, legend,
  title and markers change almost every frame; PART17O and 17o's notes list the writes). The four compass words: 563
  tiles each, one a frame.
- Opening: map-live 2,990 tiles (1,068 ms); div.tl-tip 2,714 (1,070 ms), 23 to 29 tiles in each of 118 frames, and with
  div.tl-base it fills the five largest windows (92 to 115 tiles of tl-tip in each); five idle layers (idle-11, 12, 14,
  24, 29) about 1,500 tiles each, one every frame.
- Glide to Mohawk: map-live 5,978 tiles in 597 frames; live-piece-0 (the trail pieces) 1,341 in 926; div.ov 978, one a
  frame.
- Set out's largest windows hold three or four map layers drawn in neighbouring frames (map-finds 99, map-base 72,
  map-live 61 and map 44 in one window): the 17m planner books layers one frame apart, 4 ms at 240 Hz.

17o's candidate L moved the stop names, the title, the legend and the subline out of map-live into svgs of their own,
on the phone only (VIEW.phone and DPR >= 2). It cut the phone pinches' map-live from 2,246 to 126 tiles and was left
out because the busiest window rose from 62 to 76 tiles (the name svgs redrew in the frame map-live did). At 1x its
desktop glyph boxes moved up to 1.23 px; desktops at 2x were not tried.

## What to do

1. Measure fe219cd first: at 1920 x 950 at 2x with HZ=240 and HZ=60, the five moves above; on the phone (412 x 915 at
   2.625) the pinches and the opening at HZ=60. Largest windows vary run to run (Back from Laurier at 1x gave 112 and 79
   on one page), so run twice each case you compare.
2. Cut what repaints every frame at 240 Hz, in this order, measuring each: (a) the timeline tip in the opening: find what
   changes it every frame (a tip that moves or fades on the compositor repaints nothing); (b) map-live's per-frame writes
   in moves: 17o's L for every screen at 2x and above, desktops included, with the name and words svgs redrawn in frames
   of their own (through the shared raster slot, or kept out of frames that draw another map layer) so that no window
   grows; (c) the one-tile-a-frame repaints (idle layers, compass words, div.ov, live-piece-0): why each repaints every
   frame, and whether it can move on the compositor or repaint less often while looking the same. Keep what lowers the
   240 Hz windows and totals without raising anything at 60 Hz, at 1x or on the phone. Stop where time runs short.
3. Leave the 17m planner's booking as it is: 17p found that booking layers 16 ms apart moved word boxes up to 17.9 px.

## Bars (all must hold; if an approach cannot meet them, leave it out and say so)

- **At rest it looks exactly as now:** S/p55/interact2.cjs with fe219cd's page and yours in one session
  (`SCEN=opening,explore,back`, then `python3 S/p50/cmpdir.py <outdir>`), at 1920 x 950 at 1x, at 1920 x 950 at 2x and at
  412 x 915 on a 2.625 screen: 0 pixels over 3 in every rest picture (explore-rest, explore-*-after1500, back-*-1500 and
  later, opening-2100 and later, visit-2500 and later).
- **Mid-move it looks the same:** in the same runs, look at the five most different mid-move pictures of each size side
  by side with fe219cd's and put crops in your folder. A difference may come from a layer drawn at another frame or scale
  (anti-aliasing, a few percent softer), never from something missing, moved, magnified or blurred (17p's rest-detail
  promotion showed line art pixelated in zoom-ins: not allowed).
- **Words:** words17n.cjs or words17o.cjs against fe219cd in the opening, the eight pinches and Set out, at 1920 x 950 at
  1x and at 2x and on the phone: every word's and symbol's screen box within 0.5 px and size within 1 %, shown opacity
  within 0.02, in every frame.
- **At rest on a 60 Hz desktop nothing goes softer:** st60all.sh cells take one of a few states per move on any build,
  including fe219cd and byte-padded copies of it (Next to Mohawk 107/17 or 2/7, Back from Laurier 40/54 or 0/0, Back
  from Interkom 108/17 or 0/0, Next to Lennard 124/55 or 0/0, and more in S/review17p/st60-*.txt). Run `bash
  S/p56/st60all.sh <tag>` twice on byte copies of fe219cd's page (S/p56/n17qref1-g.html, n17qref2-g.html) and twice on
  your build. A cell passes if your value is one that a run of fe219cd or ec5e6d0 (the same journey code) shows: yours,
  S/review17p/st60-*.txt and *-controls.txt, S/p56/sta-n17f-* and sta-n17pref*-*. For a cell that does not, run that move
  four more times on each page (copy S/review17p/mohawk.sh) and say what you found.
- **Raster rules that stay:** COMB-S's (in explore a layer is never drawn ahead of the shown camera) and 17l's (in a
  zoom-out with no turn a layer is never landed below the shown camera).
- **Layers:** at most 8 composited layers added at any moment, at each size.
- **Tests:** `bash S/p56/tests26.sh` (S/p56/t26/summary.txt, all 12 exit 0). If finds-test fails only on a source pin
  because that file changed, re-record that pin with a dated comment. tools/check.mjs budgets: raise by at most 1.5 KB in
  all, with a dated note like 17p's.

## How to build and probe

- From design/journey-map: `node tools/pack.mjs && node tools/pack-joined.mjs` (pack-joined also rewrites joined.html with
  the same bytes; that is expected). Then `node S/p48/inject.cjs dist/journey-map.html S/p56/n17q<tag>-g.html`. Name
  builds n17qa, n17qb and so on. fe219cd's own page is S/p56/n17pk-g.html.
- lr6.cjs: `HZ=240 SPARSE=17 BUCKETS=700 node S/p56/lr6.cjs <page-g.html> pinch 1920 950 2 > out.txt`; journey moves take
  `next:<beat>` or `back:<beat>` and `WIN=8000`; PERFRAME=1 adds per-frame rows. A 240 Hz run takes about two minutes.
  17n's frames17n.py and 17o's stats.py summarise.
- Every probe needs the whole machine: run them one at a time, each with a timeout.

## Report

Append `## Part 17q` to PART17-LAG.md in the style of 17p, shorter, in plain ASCII punctuation: what changed and why, what
was tried and left out, the numbers before and after (tiles, largest windows, windows over 80 and 120, raster ms, layers;
at 2x at 240 and 60 Hz, at 1x and on the phone), and each bar's result. Leave tables, crops and probe outputs in
S/codex/r17q/. Your final message: what you changed (files and functions), the before and after tables, each bar's
result, and anything you could not do.
