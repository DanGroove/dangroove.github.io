# The diploma climb, idea B: "the learning curve" (DIPLOMA-B)

On the commit after part 17s. Dan, 2026-11-30: "the diploma climb looks weird with the placement and the text, can we
fix? use fable for the creative and then opus can take it over once we choose an idea (codex still codes tho)". The
creative stage ran in another thread; Dan picked idea B on its decision card (2026-11-30, 1:17 PM ET).

Read the hand-off first, in full: /mnt/project-files/journey-page/diploma-climb/mock/README.md (what B is, the three
source spots as of 0efaaef, the exact line, the type, the halo, how it should behave at five sizes), the mock
mock/ideasB.js and mock/ideas.js, and the target pictures in ../pictures/ (idea-b-desktop.png, idea-b-phone.png,
idea-b-desktop-card-open-v2.png, idea-b-phone-card-open-v2.png). Line numbers there are as of 0efaaef; part 17s may
have moved them, so find each spot by its content.

You write the code, run the tests and run the checks on this machine. Claude reviews your build by hand afterwards, so
report what you checked; do not sign anything off as "looks right".

## What to do

1. Take out the cliff, the three bars and the pool arc (art.mjs bigMap(), one statement with three paths) and the old
   note `the diploma climb` (data.mjs) with its special case in trip.mjs (the -75 degree turn).
2. Add `the learning curve` as the README says: a plain string in data.mjs that Dan can rewrite; its line worked out from
   TRAIL (TRAIL[112] to TRAIL[97], moved 4.2 units to the left of the reading direction), not pasted as numbers; Outfit
   italic 500, 6.5, C.note, letter spacing .1, on a textPath with startOffset 2.5 and text-anchor start; the halo as its
   own stroke-only pass underneath (class h does not work on a textPath); a regular `.t2b` note with a data-b box, so
   tripLabels fades it like every other note.
3. Keep the words on the trail at every zoom. If the note rule scales or moves notes in a way that would take text on a
   path off its line, make this note follow the trail instead, and say what you did.

## Checks (all must hold; if something cannot meet them, leave it out and say so)

- **Pictures:** at 1920 x 950, 1440 x 900 and 1280 x 720 at 1, at 1920 x 950 at 2, and at 412 x 806 and 360 x 740 on a
  2.625 screen: Mohawk with its card closed and open, the glide in from HMC (three mid-move pictures and the end),
  explore at rest, an explore pinch in and out around the words, and the whole-map view. Put them in your folder beside
  the README's targets and say how each compares. The words' box is within 1 map unit of the README's (x 191.1 to
  233.5, y 301.6 to 343) and sits on the line in every picture.
- **The note rule:** on desktop with the Mohawk card open the words are at opacity 0 (never cut by the card); on phones
  with the card open they dim with the other notes (12 %); they show and hide with the other notes elsewhere.
- **The phone edge:** the words end at least 20 px from the right edge at 412 and 360 wide.
- **Nothing else moves:** the map's base art at rest (map, hmc1, mohawk, end and explore, at 1920 x 950 at 1 and 412 x 915
  on 2.625) is identical to part 17s's build outside a box of 12 map units around the old drawing, the old note and the
  new words (0 pixels over 3), so no grove was reseeded; inside that box only the removed and added parts differ.
- **No new lag:** lr6 (S/p56/lr6.cjs) on the glide from HMC to Mohawk (`next:hmc1`, WIN=8000) at 1920 x 950 at 2 with
  HZ=240, and the pinches on the phone (412 x 915 at 2.625, HZ=60), your build against 17s's in one session: total tiles
  and the largest 17 ms window not more than 3 % higher.
- **Tests:** `bash S/p56/tests26.sh` (all 12 exit 0). If finds-test fails only on a source pin because that file changed,
  re-record that pin with a dated comment. tools/check.mjs budgets: raise by at most 0.5 KB, with a dated note.
  `node tools/check.mjs` passes.

## How to build

From design/journey-map: `node tools/pack.mjs && node tools/pack-joined.mjs`, then
`node S/p48/inject.cjs dist/journey-map.html S/p56/ndca-g.html` (ndcb and so on for later builds). 17s's page for the
comparisons is S/p56/n17s-g.html. Run probes one at a time, each with a timeout.

## Report

Append `## Build (Codex)` to this file, in plain ASCII punctuation: what changed (files and functions), how the words
follow the trail, each check's result with numbers, and anything you could not do. Leave pictures and probe outputs in
S/codex/dca/.


## Build (Codex)

2026-11-30. Final candidate: `S/p56/ndcc-g.html`. Both packed pages were rebuilt with
`node tools/pack.mjs && node tools/pack-joined.mjs`; the candidate was made by the supplied `S/p48/inject.cjs`.
All artifacts below are in `S/codex/dca/`.

`art.mjs`, `bigMap()`: removed the one statement drawing the cliff, three bars and pool arc. The stream is unchanged.
The notes builder now accepts the trail reference in `COPY.notes`, derives its 16 points from `TRAIL[112]` through
`TRAIL[97]`, and offsets each point by the specified clamped tangent formula, 4.2 units left in reading order.
The path is generated from those points, rounded to two decimals for SVG. No path coordinates were pasted.
The two text passes use Outfit italic 500, 6.5, letter spacing .1, startOffset 2.5 and text-anchor start.
The first pass is stroke-only `var(--halo)`, width 3 with round joins; the second is filled `C.note`.

`data.mjs`, `COPY.notes`: replaced the old entry with the plain editable string `the learning curve`, plus
`trail: [112, 97]`, `offset: 4.2` and `s: 6.5`. `trip.mjs`, `tripMeasureLabels()`: removed only the old -75 degree
special case. `map.css` needed no change. The new `.t2b` carries an initial conservative `data-b` box; the existing
`getBBox()` measurement supplies the actual padded box for `tripLabels`.

The note rule changes opacity, and the note is outside `.label-scale`. Its line and both text passes share the map
camera, so they follow the trail through every sampled zoom. No per-frame code or new motion was added.

Pictures and note behavior:

| View and DPR | Pictures | Largest target-box difference, map units | Open Mohawk card opacity |
| --- | ---: | ---: | ---: |
| 1920x950-d1 | 18 | 0.696 | 0 |
| 1440x900-d1 | 18 | 0.680 | 0 |
| 1280x720-d1 | 18 | 0.852 | 0 |
| 1920x950-d2 | 18 | 0.052 | 0 |
| 412x806-d2.625 | 18 | 0.052 | 0.12 |
| 360x740-d2.625 | 18 | 0.052 | 0.12 |

The 108 indexed pictures include Mohawk closed/open, three visible moving samples from HMC, arrival
open/closed, fitted explore, zoomed explore at rest, pinch-in/out intermediate and end states, and whole-map view.
There are also earlier departure samples while the words are off-screen. All six configurations have three visible
mid-glide samples at opacity 1. Desktop samples are 1500/2100/2700 virtual ms after Next; 412 samples are
2100/2400/2700; 360 samples are 2300/2600/2900. Each arrival is also captured after closing its card.

Every measured box is within the requested 1 map unit of x 191.1 to 233.5, y 301.6 to 343. The dense-screen box is
[191.099, 301.589, 233.508, 343.052]. Across all pictures, text/path matrix discrepancy is 0 and the largest
camera discrepancy is 0.004958 CSS px. The type and both ink colors are asserted in the final evidence check.

Against the supplied targets: all four desktop configurations reproduce the chosen trail bend, type and separate halo;
the closed views have the words and plain stream start, and the open-card views have note opacity 0, as the desktop
v2 target requires. Both phone configurations retain the curve above the card and dim it to .12, as the phone v2
target requires. The glide samples keep the words attached to the dotted/solid trail. Fitted explore and whole-map
hide the words with the other small notes; zoomed explore shows them at opacity 1. Their opacity matches the other
notes throughout the recorded explore pinches. The original note fade rule is retained.

Phone edge, measured from isolated rendered ink, including every non-background antialias pixel:

| View | Filled letters, right clearance | Letters plus halo, right clearance | SVG layout-box clearance |
| --- | ---: | ---: | ---: |
| 412x806-d2.625 | 25.714 px | 22.286 px | 20.363 px |
| 360x740-d2.625 | 24.381 px | 21.333 px | 19.766 px |

The painted edge passes 20 px at both sizes. At 360 the SVG layout box, which includes unused glyph space, is
0.234 px short of 20. I did not change the exact type, spacing, offset or camera to move that box. If the edge
criterion means the layout box rather than visible words and halo, that stricter reading remains unmet.

Base-art preservation: all 10 required base-SVG comparisons (map, hmc1, mohawk, end, explore; 1920 x 950 at DPR 1
and 412 x 915 at DPR 2.625) have 0 pixels over channel difference 3 outside the measured feature union plus
12 map units; their maximum outside channel difference is also 0. After removing the three old paths from the
serialized baseline, the entire base SVG is byte-identical in every case. Other tier-2 notes and cameras are equal.
All 63 tree records and all 297 trail points are exactly equal to the saved starting sources. Sea, fill, coast
and find markup are also unchanged.

An extra comparison including label layers found eight differing gray pixels on Laurier at desktop map overview,
coordinates x 851, y 224 through 231, maximum channel difference 8. The other nine extra comparisons have zero
outside pixels over 3. I left Laurier unchanged and do not claim full static-label pixel identity. This is recorded
separately from the required base-SVG result.

Tile counts, using the local lr6 copy with its original workload, both builds sequentially in one browser session
per row, HTTP/HTTPS blocked, and each run under timeout. Desktop: `next:hmc1`, WIN=8000, HZ=240, 1920 x 950 at DPR 2.
Phone: all eight stock lr6 pinches, HZ=60, 412 x 915 at DPR 2.625. The 17 ms values count virtual-clock tiles;
the sliding-window result is included as well as lr6-style fixed bins.

| Probe | Total tiles, 17s -> B | Change | Largest fixed 17 ms bin, 17s -> B | Largest sliding 17 ms window, 17s -> B |
| --- | ---: | ---: | ---: | ---: |
| Desktop glide | 9760 -> 9889 | +1.322% | 202 -> 202 (+0.000%) | 344 -> 344 (+0.000%) |
| Phone pinches | 3980 -> 3982 | +0.050% | 62 -> 62 (+0.000%) | 78 -> 78 (+0.000%) |

All reported tile-count increases are within 3%. Both pairs recorded no browser errors. These are tile-count
checks, not a hardware frame-rate or input-latency approval.

Tests: `bash S/p56/tests26.sh` completed with all 12 exits 0: finds, explore, steps, check, comb-r-compass,
comb-s-raster, comb-s-idle, comb-t-words, comb-t-legend, comb-t-ash, comb-t-beacon and comb-t-spatial.
It ran with `NODE_OPTIONS=--import S/codex/dca/test-register.mjs` to adapt the existing Windows browser paths to
installed Chromium, direct output into this folder and retain profiles for cleanup. Assertions were unchanged.
The source pins for trip/data were re-recorded with dated comments after the expected source-pin failure;
all other pins remain. `node tools/check.mjs` passes.

| Compressed delivery | Measured KB | Budget before -> after |
| --- | ---: | ---: |
| Runtime modules/CSS | 234.79 | 234.60 -> 234.80 |
| journey-map.html | 351.23 | 351.10 -> 351.25 |
| journey-joined.html | 597.92 | 597.80 -> 597.95 |

The dated budget increases total 0.50 KB. No git, network access, installs, agents or changes to hero-copy,
join.mjs, join.css or the project-file originals were used.

Evidence: [local picture index](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/dca/review.html), [artifact notes](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/dca/README.md),
[final evidence summary](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/dca/evidence-summary.json), [source diff](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/dca/source.patch),
[required test outputs](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/dca/test-output/summary.txt). The four target pictures and hand-off are copied under
`targets/`; each size's pictures and measurements sit beside them in that folder. Pixel differences, source
comparisons, raw tile-count observations and probe scripts are retained in the artifact folder.

Claude's real-browser and phone review remains. The 360 px layout-box interpretation and the eight extra label
pixels above are the recorded limits; no visual approval is claimed.

**Review (Claude): kept.** Checked by hand in the cloud browser with real input (S/review-dca/explore.cjs): Next from HMC
to Mohawk by click or tap, the card's X, explore entered by its button, wheel zoom on desktop, two-finger pinches in and
out on phones, a drag, out to the whole map, at 1920 x 950 at 1, 412 x 806 and 360 x 740 at 2.625. No page errors. The
words sit on the bend and stay on the trail through the glide, the zooms and the drag. Opacity: 0 with the Mohawk card
open on desktop, dimmed with the map on phones (0.12 of the dimmed stack, 0.042 in all), 1 once closed; in explore 0 at
the fitted view and the whole map and 1 zoomed in, fading together with "the mist of 2020" (0.635 both on the way out).
Phone edge: the layout box ends 20.4 px from the edge at 412 and 19.8 px at 360, and the ink further in (21.3 px with
the halo at 360, Codex's measure), so I count the 20 px as met. The pictures match the targets
(/mnt/project-files/journey-page/diploma-climb/build/diploma-b-*-before-after.png). An instant arrival at Mohawk (1920 x
950 at 1) differs from 17s only inside the diploma box (1 pixel outside). After a real glide into Mohawk on desktop,
the base map's left rail and "was, is, shall be" differ by up to 19 in a channel (about 3,300 pixels; the same at 4x
zoom, sharpness within 3 %), while 17s against itself matched (10 pixels): timing-dependent raster state, as with 17s's
year labels, not a change in what is drawn. Budgets +0.5 KB; check.mjs passes.
