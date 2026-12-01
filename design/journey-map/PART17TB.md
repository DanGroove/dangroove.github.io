# Lag, part 17t-b: L again, with the words drawings left alone while the camera moves (PART17TB)

On this brief's commit, after f6a0572 (17t left out; the runtime is still 17s-c's, a423e08). You start from your trial
E: Claude applies /mnt/project-files/journey-map-lag-tools/r17t/e-17t.patch (E against 17s-c: trip.mjs, main.mjs with its
TRIP_EL import, tools/check.mjs, tools/finds-test.mjs) to the working tree before you start, uncommitted, and packs it.
Read PART17T.md, its addendum, and PART17-LAG.md's "Part 17t" and "Part 17t, after review" with Claude's review under
it.

You write the code, run the tests and run the measuring on this machine (Linux, Chromium through Playwright, no GPU:
tile counts and raster milliseconds are the measure here, not fps). Claude reviews your build by hand afterwards, so
report what you measured; do not sign anything off as "looks right".

S below is /tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad. Your 17t records are in
S/codex/r17t/ (D) and S/codex/r17t/review-e/ (E: band240.cjs, lr-layers.cjs, interact17t.cjs, the words comparator,
lifecycle scripts, cloud-register.mjs, the analysis scripts). Copy what you need; do not change those records.

## Why

E kept everything D won and put the dotted trail back over the names, but its opening (next:end) failed two bars. At
1920 x 950 at 2, HZ=240 (tiles / largest 17 ms window / windows over 80 / over 120 / raster ms):

| Move | 17s-c | E |
| --- | --- | --- |
| Pinches (twice, same both times) | 16,966 / 195 / 82 / 12 / 5,039 | 11,876 / 146 / 22 / 2 / 3,798 |
| Glide to Mohawk (twice) | 9,887 / 202 / 43 / 12 / 1,537 | 7,973 / 183 / 28 / 7 / 1,405 |
| Opening (once) | 12,471 / 139 / 6 / 2 / 2,888 | 12,214 / **154** / 3 / 2 / 2,712 |

The largest window is the first one after the click (+85 ms). 17s-c: map-live 35, map-base 34, map 29, map-finds 29.
E: map-base 34, map 29, map-finds 29 (the same three bookings), map-words 24, map-live 16, the seven names 11. E also
had 13 more composited layers than 17s-c at the start of the opening (70 to 83, clock-aligned); the bar is 12.

Claude recorded every write under the word drawings in E's opening, frame by frame (S/review17t/mut17t.cjs; output
S/review17t/mut-e-end.txt; it records with a MutationObserver and no tracing, so it runs in a few minutes):

- **The names** are written once at the start (each label-anchor moves to its explore place and the halo text gets its
  tspan, at 0 to 4 ms), so each name is drawn again once at the start. That is needed; 17s-c pays it inside map-live.
- **map-live** is written in every frame of the first 72 (300 ms) by tier 2's fade: g.t2b style opacity 0, 0.014,
  0.028 and on. E's sharedT2 (tier 2's fade as map-live's own CSS opacity) applies only while `free`, which the
  opening's start is not.
- **map-words** is written in 446 of the opening's 720 frames:
  - the X's sub-line ("case studies and everything else", g.label-anchor in map-words) fades in over the first 48
    frames, 0.021 a frame;
  - the title (g.map-title) fades in from 0 in tiny steps (7e-08, 5.7e-07, ...) and turns visible at 4 ms while it still
    shows nothing;
  - the legend (g.lg, g.mk, g.legend-symbol, path.legend-symbol) fades from 0.15 in tiny steps (0.150002, 0.150004,
    0.150008, ...);
  - from 871 ms, and through the pinches, the legend's layout is written every frame: label-scale scale() and the
    translate of the same groups, because its words keep a floor size as the camera's scale changes (tripLegendLayout).
    map-words is 5,656 of E's 11,876 pinch tiles and 2,737 of its opening tiles.

## What to do

1. Apply E and keep everything E does (the bands, the trail over the names, the import, the guard: desktop DPR >= 2,
   not reduced, hand-off done). All new code runs only under that guard.
2. **The opening inside the bars.** Stop the writes above from drawing map-live and map-words again in frames where they
   show nothing new, and make fades cost no raster where they can. Allowed, in the order Claude would try them:
   - a fade of everything in one drawing as that drawing's CSS opacity (as sharedT2 does in explore), during the
     opening too, wherever the words bar still holds for every element in it;
   - a fade written only when its shown value has moved by at least 1/64 since the last write, and always at its end
     (the words bar allows shown opacity within 0.02); an element that would show nothing (opacity under 1/255) stays
     hidden instead of turning visible at 7e-08;
   - moving a word group into another of the eight drawings when it fades and moves with that drawing;
   - a ninth drawing only if the layers bar still holds in every move.
   Do not change the words comparator or its tolerances, the 17m planner's bookings, 17q's opacity hints or 17r's
   minimap hints.
3. **The layers at the start of the opening.** List the composited layers and their owners, clock-aligned, in the first
   frames of the opening for 17s-c and your build, find the extra ones beyond the eight drawings, and bring the added
   count to 12 or fewer at every moment of every move you run.
4. If time remains after the bars: the legend's per-frame layout in the pinches (5,656 tiles). Its words keep a floor
   size, so each change of scale moves the entries; any step you take must keep the words bar (boxes within 0.5 px,
   sizes within 1 %), and say what you tried.

## Bars (all must hold; if an approach cannot meet them, leave it out and say so)

The bars of PART17T.md hold unchanged (band, rest pictures, mid-move pictures, words, fewer spikes, raster rules,
layers, tests), with these specifics:
- **Fewer spikes, every move you run:** at 2x and HZ=240, interleaved 17s-c, yours, 17s-c, yours: the opening, the
  pinches and the glide to Mohawk, twice each. In every one your largest window is no more than 5 % above the larger of
  17s-c's in the same session, and your windows over 120 are no more than 17s-c's; in the pinches your windows over 80
  and over 120 and your total tiles are below 17s-c's in both pairs. A run cut off by a timeout is run again whole
  (pair and all); give each run a timeout of at least 900 seconds.
- **Words:** words comparator against 17s-c in the opening, the eight pinches, Set out and the glide to Mohawk.
- **Rest:** S/p55/interact2.cjs SCEN=opening,explore,back and Claude's SCEN=drag,wheel,deep,resize,stops
  (interact17t.cjs), 1920 x 950 at 2, in one session each: 0 pixels over 3 in every rest picture; and look at the five
  most different mid-move pictures in each, plus explore-in-6, 12 and 18.
- **Layers:** at most 12 added at any moment, clock-aligned, in every move you run; give the peak and the owners.
- **st60** need not run if every change runs only under L's guard (st60 runs at DPR 1): show it with a source check.
- **Lifecycle:** 17o's enter and leave check (4 cycles, no duplicate ids, original nodes and declarations restored) and
  the desktop/phone viewport crossings.
- **Tests:** `bash S/p56/tests26.sh`, all 12 exit 0 (re-record finds-test's trip pin with a dated comment if only it
  fails). Budgets: tools/check.mjs may rise by at most 3.5 KB in all over 17s-c's runtime limit of 237.13 KB (so
  240.63), and the standalone and joined limits by the same amount at most, each with a dated note; keep every
  explanatory comment and write one for each new piece that says why it is there.

Claude will measure Set out, Back from Laurier, the hand-off from the top and mouse drags in review, so you need not.

## How to build and probe

- From design/journey-map: `node tools/pack.mjs && node tools/pack-joined.mjs`, then
  `node S/p48/inject.cjs dist/journey-map.html S/p56/n17tf-g.html` for this round's build (n17tf2-g.html as a byte copy
  where a script needs two names; n17tg and on if you make more). 17s-c's page is S/p56/n17sc-g.html; E's is
  S/p56/n17te-g.html.
- S/codex/r17r/lr-layers.cjs for tiles and layer counts: `HZ=240 SPARSE=17 BUCKETS=700 node <probe> <page-g.html> pinch
  1920 950 2 > out.txt`; journey moves take `next:<beat>` and `WIN=8000`. Your band240.cjs for the band records.
- S/review17t/mut17t.cjs `<page-g.html> next:end` (or `pinch`) for the writes, frame by frame (WIN, EXW).
- Every probe needs the whole machine: run them one at a time, each with a timeout.

## Report

Append `## Part 17t-b` to PART17-LAG.md in the style of 17s-c, in plain ASCII punctuation: what changed and why, what
was tried and left out, the numbers before and after (tiles, largest windows, windows over 80 and 120, raster ms,
layers, the band per drawing, and the writes per drawing from mut17t.cjs for the opening), and each bar's result. Leave
tables, crops and probe outputs in S/codex/r17t/round-f/. Your final message: what you changed (files and functions),
the before and after tables, each bar's result, and anything you could not do.
