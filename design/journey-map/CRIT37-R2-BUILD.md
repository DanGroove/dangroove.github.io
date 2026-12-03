**CRIT37-R2 build, 2026-12-03**

B1, B2, B3, B5, B6 and B7 are implemented. B4 has the start-anchor and clearance correction and retains the reviewed two-line short caption, as authorized after its one-line candidate broke A5. The full B4 check remains failing on that formatting condition; all its geometry conditions pass.

The starting pages were copied before any edit to `/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r2/ref`; their hashes match the frozen v37r1 pages. Original source copies and hashes are in `start/` and `start-sha256.json`. No git, install, external network, agent or delete operation was used.

The first run stopped on ENOSPC during a build overlay screenshot. No page fault caused it. Claude freed space outside this run folder; no working-tree or run evidence was deleted. The resumed pass writes new run files in fork1 and checks df -h / before every long job, stopping below 2 GB. It repeats B5, A3/A6, the affected B3 CSS check, the explore cloud entries and pictures, the complete build overlay matrix and all 12 standing tests.

All browser checks use real mouse/CDP touch input and the seeded RAF clock. Clock milliseconds select states; no performance timings were measured. Native input is published through real animation frames. One smoke launch did not wait for the size-check process; it was discarded and repeated with explicit serial child completion. Joined fonts finish loading before a fitted drag, and each B3 geometric tap starts from a fresh overview so delayed actor popups cannot cover its point. Invalid setup runs remain archived; the repeated rows replace them in `new-check-results.json`.

| New check | Reference | Build |
| --- | ---: | ---: |
| B1 | 8/32 | 32/32 |
| B2 | 0/6 | 6/6 |
| B3 | 0/6 | 6/6 |
| B4 | 0/6 | 0/6 |
| B5 | 0/6 | 6/6 |
| B6 | 0/4 | 4/4 |
| B7 | 0/4 | 4/4 |

Counts are page/size cases, except B1, which counts each stop, overview and leg separately. The B4 full result includes formatting; all four geometry conditions pass in all six build cases. Detailed rows and every failed condition are retained in [/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r2/fork1/new-check-results.json](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r2/fork1/new-check-results.json).

**B1. Fitted phone drags.** `timeline.mjs`, pointerdown/pointermove: record the fitted model once at press and use the existing absolute date mapping for that whole gesture. Overview and leg pans retain their formula. The 24 fitted-stop cases fail on the reference; its eight pan cases pass. The build checks width retention, every head position, later date at x=230, pan clamps/date floor and the unchanged in-drag status line. Pictures: `B1-*-finger230-*.png`.

Maximum build fitted-head error: 0.000000 px.

**B2. Own-find markers.** `mainResizeSteps` now starts from each find's overview screen point, searches adjacent blocker edges and reuses the existing marker CSS writes at resize. Ash is placed first; the hoards marker dispatches to hoard-laurier. `findsHits` in `finds.mjs` shares real hit unions and press points, excluding the zero-size generated padding circle. All seven markers fit at every short size. Pictures: `B2-overview-*.png`.

before: 0/42 marker rows pass; maximum own-hit gap 112.686 px; failures by condition: `{"clear": 0, "nearest": 42, "ownGapOver24": 36, "screen": 0, "separation": 0, "uncovered": 28, "wrongTap": 16}`.
build: 42/42 marker rows pass; maximum own-hit gap 20.355 px; failures by condition: `{"clear": 0, "nearest": 0, "ownGapOver24": 0, "screen": 0, "separation": 0, "uncovered": 0, "wrongTap": 0}`.
Build minimum touch width: 44.020 px; both real taps per marker select its own id.

**B3. Direct and nearby touches.** The `main.mjs` touch capture preserves direct drawing/hit targets and native markers/controls. Raw pointer release determines tap slop, and the stored raw tap is dispatched once through the native click, avoiding Chrome's compatibility-click adjustment. Visible overview ink remains eligible even outside the keyboard frame. Bare map taps rank the drawn hit-box unions from `findsHits`. The short-landscape overview review switch moves to right 8 px, keeping the original top 5 px and popup ceiling; its 44 px band clears finds, markers, labels and controls by at least 8 px. Its function is unchanged. The 15 individual drawings include all five hoards; the aggregate hoards API aliases Laurier, and A15 separately exercises all 16 public ids. Portrait and desktop positions are unchanged. Pictures: `B3-overview-*.png` and `B3-serpent-press-*.png`. The switch clearance uses the initial overview snapshot; a final native X tap changes the scene. The saved real input outcomes were re-evaluated against those same recorded overview boxes, then all six switch positions were checked again live. Raw captures and the derived validation remain separate in the run folder. The resumed pass repeats the complete live B3 matrix with the corrected guard because B5 appends CSS to the same file; all 450 new real input outcomes pass again.

before: direct presses 78/90; outside-side taps 186/360; clear switch cases 0/6.
build: direct presses 90/90; outside-side taps 360/360; clear switch cases 6/6.

**B4. X anchors, partial.** Only `tripMeasureLabels` changes in `trip.mjs`. Both rows retain start anchors at their map bases; the short overview subtracts half the measured width to keep the existing column position. Rest clearance, screen containment, the 100 ms approach film, start anchors and overview position all pass in six cases. Desktop and portrait X pictures are checked for pixel equality below. Pictures: `B4-overview-*`, `B4-moving-*`, `B4-X-*`, including `B4-X-detail-*` crops.

The one-line clause is left out. The full-size one-line candidate broke original A5 at all six cases (skyline overlap and caption corners outside COAST_B). An exact-font probe at the already reviewed short font size 4 found no valid placement on a 0.5 map-unit grid across COAST_B, clearing the unchanged skyline, X and trail, at heights 390 and 412. Its one-line ink advance is 56.686661 map units before label scaling. Retaining the reviewed two-line caption preserves A5 without shrinking type, clipping, changing copy, art or camera. Evidence: `caption-exact.json`, `build-results-5_6-early.json`, and the passing final A5/A6 rerun. The one-line condition remains false in the permanent check.

**B5. Explore key.** exploreResize and exploreBuild in explore.mjs now reuse the eight existing legend/symbol nodes in a fixed SVG at explore entry, returning them home on exit. The right column has more room; its key uses the existing resize layout with a 16 px downward offset. map.css keeps its legend and marker scales fixed. No frame loop or drawing is changed. The final version creates the SVG only during short-layout resize, using the existing namespace API and caching the layout choice. The first compact constructor passed browser checks but failed the explore and steps recording DOMs; those fixtures were kept unchanged. The final constructor passes their unit tests and all six B5 cases through entry, pinch and drag. The earlier full-key prototype was over the original budget; Claude authorized up to 0.45 KB more per limit for B5. Final costs and limits are below. Pictures B5-entry-*, B5-pinch-in-* and B5-drag-* use the resumed final build.

before B5: minimum key/name gap 3.715 px; minimum entry gap under the right column -63.372 px; failing entry/gesture conditions 20.

build B5: minimum key/name gap 17.738 px; minimum entry gap under the right column 40.942 px; failing entry/gesture conditions 0.

**B6. Visible footer rule.** `tlFrame` caches its existing transform pose; `footerMotion` performs that same transform write with the footer text's look shift, weighted by settleT. The resize fit adds 1 px for fine-pointer ink rounding. There is one timeline transform writer, no added camera-frame DOM write, and no parallax removal. The corrected A4 measures the actual `.tl-base`, not the unpainted `.ft-rule`. Pictures: `B6-rest-*`, `B6-film-*`, with left/right endpoint crops.

before: rests 4/12; films 4/8; maximum name-left / headline-left / name-right errors 4.380 / 3.880 / 4.880 px.
build: rests 12/12; films 8/8; maximum name-left / headline-left / name-right errors 1.000 / 0.500 / 0.500 px.

`strict-film-check.json` also checks the recorded frames against the unrounded look allowance, without the reader's numerical margin.

**B7. Phone iris and text edge band.** `findcreatures.mjs` reserves the full iris in sheetResize at open/resize, using FD.popCeiling. `data.mjs` gives only the ravens a phone focus of [442.5,153.5,46], lowering the drawing and slightly reducing its map zoom so final.pdf lies wholly under the reel. The reel's own fit is unchanged; desktop and short-landscape geometry uses the old branch. Pictures: `B7-press1-*` and `B7-press2-*`.

before 412x915x1 journey-map.html: minimum iris top -36.8750 px, ceiling 48.0 px, final scale 0.881818, crossing text ["final.pdf"].
before 412x915x1 journey-joined.html: minimum iris top -36.8750 px, ceiling 48.0 px, final scale 0.881818, crossing text ["final.pdf"].
before 390x844x1 journey-map.html: minimum iris top -32.0625 px, ceiling 48.0 px, final scale 0.831818, crossing text ["final.pdf"].
before 390x844x1 journey-joined.html: minimum iris top -32.0625 px, ceiling 48.0 px, final scale 0.831818, crossing text ["final.pdf"].
build 412x915x1 journey-map.html: minimum iris top 48.0000 px, ceiling 48.0 px, final scale 0.881818, crossing text [].
build 412x915x1 journey-joined.html: minimum iris top 48.0000 px, ceiling 48.0 px, final scale 0.881818, crossing text [].
build 390x844x1 journey-map.html: minimum iris top 48.0000 px, ceiling 48.0 px, final scale 0.831818, crossing text [].
build 390x844x1 journey-joined.html: minimum iris top 48.0000 px, ceiling 48.0 px, final scale 0.831818, crossing text [].

**Re-runs and cross-checks.**

| Run | Passes | Page errors |
| --- | ---: | ---: |
| short-corrected.json | 12/12 | 0 |
| extended-corrected.json | 58/58 | 0 |
| original-map-corrected.json | 214/214 | 0 |
| original-joined-corrected.json | 116/116 | 0 |
| build-results-3_6-B5-map.json | 9/9 | 0 |
| build-results-3-B5-joined.json | 3/3 | 0 |
| build-results-5-B5-cloud.json | 6/6 | 0 |

The extended A5 covers 90 s at 500 ms steps, whole painted cloud ink, no clips/masks, all text clearances and explore entry. A7 covers concurrent popups, Close growth, free bands, 8 px obstacles and scale floors at all eight sizes. A10 covers the whole ship, one popup element, tail, free band and all 50 ms samples through three pulls. Original A4 uses the painted timeline line.

The first original-map rerun was 200/214: A10 retained the superseded hull-only tail test, and A11 generated fitted-phone input with the old pan formula. Both fixtures were corrected to the already signed behavior without changing their remaining assertions or the runtime, and all A10/A11 rows were repeated separately. The first A10 import repeat hit a duplicate export in the test helper; that was removed, and both ship cases passed in the subsequent ship-model run. Raw failures remain in original-map-final; original-map-corrected.json names both sources and replaces only those repeated rows. The joined matrix uses the corrected fixtures.

The initial cross-check inventory covered only overview marker boxes and the one-pixel timeline baseline. It missed short marker edge ink retained after leaving the overview and the red timeline-head path moved by the same B6 transform. The final inventory uses measured marker boxes at every short rest view and the actual timeline-head path boxes at desktop end/explore. A test-only B2 revert, with every other fix retained, changes the 915x412 HMC2 comparison from 267 pixels to zero. The marker model boxes are unchanged there; the changed pixels are edge ink after the altered overview placement. Evidence: [/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r2/fork1/B2-raster-cause.json](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r2/fork1/B2-raster-cause.json).

The two phone captures with one-level differences were repeated with every transition frame presented. HMC2 then matches byte for byte. The joined Mohawk view retains 165 pixels, each different by exactly one RGB code level. Reverting only B7 phone focus/reel placement in page memory makes that entire image byte-equal to the frozen reference; the recorded camera and DOM boxes match. The B6 controls did not remove this difference. This B7 rendering footprint is explicitly retained and attributed, not described as pixel equality. [/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r2/fork1/B7-render-proof.json](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r2/fork1/B7-render-proof.json) records all 165 before/after RGB values, product hashes and the control image. The comparison validates those exact pixels against that independent control; it does not apply a general RGB tolerance or a whole-viewport mask.

Raw initial captures, fully presented repeats and counterfactual controls are preserved. These probes changed pages only in memory; no delivered runtime file was changed during the cross-check investigation.

All 60 rest picture pairs are compared at 1920x950 DSF 2, 412x915 touch and 915x412 touch, both pages, overview/six stops/X/end/explore. Every raw changed region is recorded below. Allowed regions are measured old/new boxes: B2 short marker ink, B3 overview switch, B4 short X text, B5 short explore key, B6 settled rule/head, plus the exact counterfactual-proven B7 pixels. Unaffected non-explore pairs retain the completed pre-B5 captures. All explore pairs use the final build; the two phone states and desktop end/explore also have fully presented repeats. Each JSON row names its exact source pictures. Unexplained pixels: 0.

| Size | Page | Beat | Fix/object | Changed pixels | Physical-pixel bounding box |
| --- | --- | --- | --- | ---: | --- |
| 1920x950x2 | journey-map.html | end | B6/footer rule | 126 | [3731, 1714, 3746, 1733] |
| 1920x950x2 | journey-map.html | end | B6/footer head | 26 | [3741, 1709, 3746, 1735] |
| 1920x950x2 | journey-map.html | explore | B6/footer head | 37 | [2194, 1725, 2201, 1735] |
| 1920x950x2 | journey-joined.html | end | B6/footer rule | 126 | [3731, 1714, 3746, 1733] |
| 1920x950x2 | journey-joined.html | end | B6/footer head | 26 | [3741, 1709, 3746, 1735] |
| 1920x950x2 | journey-joined.html | explore | B6/footer head | 37 | [2194, 1725, 2201, 1735] |
| 412x915x1 | journey-joined.html | mohawk | B7/phone raster precision | 165 | [3, 0, 412, 860] |
| 915x412x1 | journey-map.html | map | B2/markers0 | 647 | [382, 108, 416, 260] |
| 915x412x1 | journey-map.html | map | B2/markers1 | 431 | [393, 96, 420, 228] |
| 915x412x1 | journey-map.html | map | B2/markers2 | 671 | [497, 65, 523, 130] |
| 915x412x1 | journey-map.html | map | B2/markers3 | 283 | [512, 15, 538, 81] |
| 915x412x1 | journey-map.html | map | B2/markers4 | 557 | [503, 140, 539, 228] |
| 915x412x1 | journey-map.html | map | B2/markers5 | 553 | [393, 168, 455, 276] |
| 915x412x1 | journey-map.html | map | B2/markers6 | 540 | [448, 105, 468, 179] |
| 915x412x1 | journey-map.html | map | B4/x0 | 576 | [168, 277, 253, 288] |
| 915x412x1 | journey-map.html | map | B4/x1 | 476 | [454, 261, 500, 275] |
| 915x412x1 | journey-map.html | map | B3/review0 | 1446 | [376, 5, 895, 32] |
| 915x412x1 | journey-map.html | laurier | B2/markers1 | 72 | [315, 320, 333, 332] |
| 915x412x1 | journey-map.html | laurier | B2/markers3 | 109 | [490, 32, 510, 41] |
| 915x412x1 | journey-map.html | hmc1 | B2/markers1 | 185 | [0, 258, 16, 278] |
| 915x412x1 | journey-map.html | hmc1 | B2/markers2 | 267 | [71, 92, 91, 112] |
| 915x412x1 | journey-map.html | hmc1 | B2/markers4 | 79 | [161, 358, 181, 379] |
| 915x412x1 | journey-map.html | mohawk | B2/markers2 | 7 | [405, 0, 413, 1] |
| 915x412x1 | journey-map.html | mohawk | B2/markers5 | 207 | [190, 305, 210, 325] |
| 915x412x1 | journey-map.html | hmc2 | B2/markers2 | 267 | [52, 6, 72, 26] |
| 915x412x1 | journey-map.html | lennard | B4/x0 | 803 | [3, 214, 87, 225] |
| 915x412x1 | journey-map.html | lennard | B4/x1 | 449 | [3, 237, 48, 251] |
| 915x412x1 | journey-map.html | x | B2/markers0 | 232 | [361, 92, 381, 112] |
| 915x412x1 | journey-map.html | x | B4/x0 | 1121 | [430, 167, 554, 178] |
| 915x412x1 | journey-map.html | x | B4/x1 | 670 | [449, 185, 515, 199] |
| 915x412x1 | journey-map.html | explore | B4/x0 | 1139 | [168, 267, 293, 278] |
| 915x412x1 | journey-map.html | explore | B4/x1 | 651 | [188, 286, 254, 300] |
| 915x412x1 | journey-map.html | explore | B5/legend0 | 240 | [627, 180, 738, 287] |
| 915x412x1 | journey-map.html | explore | B5/legend1 | 335 | [623, 190, 749, 302] |
| 915x412x1 | journey-map.html | explore | B5/legend2 | 551 | [623, 202, 777, 321] |
| 915x412x1 | journey-map.html | explore | B5/legend3 | 275 | [627, 215, 745, 336] |
| 915x412x1 | journey-map.html | explore | B5/legend4 | 32 | [615, 182, 700, 284] |
| 915x412x1 | journey-map.html | explore | B5/legend5 | 53 | [612, 194, 700, 301] |
| 915x412x1 | journey-map.html | explore | B5/legend6 | 309 | [607, 198, 707, 326] |
| 915x412x1 | journey-map.html | explore | B5/legend7 | 14 | [694, 332, 701, 334] |
| 915x412x1 | journey-joined.html | map | B2/markers0 | 647 | [382, 108, 416, 260] |
| 915x412x1 | journey-joined.html | map | B2/markers1 | 425 | [393, 96, 420, 228] |
| 915x412x1 | journey-joined.html | map | B2/markers2 | 671 | [497, 65, 523, 130] |
| 915x412x1 | journey-joined.html | map | B2/markers3 | 272 | [512, 15, 538, 81] |
| 915x412x1 | journey-joined.html | map | B2/markers4 | 555 | [503, 140, 539, 228] |
| 915x412x1 | journey-joined.html | map | B2/markers5 | 545 | [393, 168, 455, 276] |
| 915x412x1 | journey-joined.html | map | B2/markers6 | 540 | [448, 105, 468, 179] |
| 915x412x1 | journey-joined.html | map | B4/x0 | 576 | [168, 277, 253, 288] |
| 915x412x1 | journey-joined.html | map | B4/x1 | 385 | [454, 261, 497, 275] |
| 915x412x1 | journey-joined.html | map | B3/review0 | 1439 | [376, 5, 895, 32] |
| 915x412x1 | journey-joined.html | laurier | B2/markers1 | 72 | [315, 320, 333, 332] |
| 915x412x1 | journey-joined.html | laurier | B2/markers3 | 109 | [490, 32, 510, 41] |
| 915x412x1 | journey-joined.html | hmc1 | B2/markers1 | 187 | [0, 258, 16, 278] |
| 915x412x1 | journey-joined.html | hmc1 | B2/markers2 | 267 | [71, 92, 91, 112] |
| 915x412x1 | journey-joined.html | hmc1 | B2/markers4 | 71 | [162, 358, 181, 379] |
| 915x412x1 | journey-joined.html | mohawk | B2/markers2 | 7 | [405, 0, 413, 1] |
| 915x412x1 | journey-joined.html | mohawk | B2/markers5 | 201 | [190, 305, 210, 325] |
| 915x412x1 | journey-joined.html | hmc2 | B2/markers2 | 267 | [52, 6, 72, 26] |
| 915x412x1 | journey-joined.html | lennard | B4/x0 | 803 | [3, 214, 87, 225] |
| 915x412x1 | journey-joined.html | lennard | B4/x1 | 448 | [3, 237, 48, 251] |
| 915x412x1 | journey-joined.html | x | B2/markers0 | 232 | [361, 92, 381, 112] |
| 915x412x1 | journey-joined.html | x | B4/x0 | 1121 | [430, 167, 554, 178] |
| 915x412x1 | journey-joined.html | x | B4/x1 | 670 | [449, 185, 515, 199] |
| 915x412x1 | journey-joined.html | explore | B4/x0 | 1139 | [168, 267, 293, 278] |
| 915x412x1 | journey-joined.html | explore | B4/x1 | 651 | [188, 286, 254, 300] |
| 915x412x1 | journey-joined.html | explore | B5/legend0 | 240 | [627, 180, 738, 287] |
| 915x412x1 | journey-joined.html | explore | B5/legend1 | 335 | [623, 190, 749, 302] |
| 915x412x1 | journey-joined.html | explore | B5/legend2 | 551 | [623, 202, 777, 321] |
| 915x412x1 | journey-joined.html | explore | B5/legend3 | 275 | [627, 215, 745, 336] |
| 915x412x1 | journey-joined.html | explore | B5/legend4 | 32 | [615, 182, 700, 284] |
| 915x412x1 | journey-joined.html | explore | B5/legend5 | 53 | [612, 194, 700, 301] |
| 915x412x1 | journey-joined.html | explore | B5/legend6 | 309 | [607, 198, 707, 326] |
| 915x412x1 | journey-joined.html | explore | B5/legend7 | 14 | [694, 332, 701, 334] |

Full region evidence: [/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r2/fork1/picture-cross-check.json](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r2/fork1/picture-cross-check.json). Portrait and desktop build clouds were recaptured after final construction; pixel-equal pairs: 10/10 pixel-equal. Portrait and desktop X rest pictures are included in the zero-difference checks.

Popup/sheet cross-check: 78 states across both pages (39 each), plus 18 non-popup states; every dismissal is checked. 0 unexpected placement/closing differences, 0 page errors. Only phone raven framing is allowed to change for B7. Raw ship coordinates and pose-relative comparisons remain in `overlay-cross-check.json`.

**Standing tests and budgets.**

```text
finds 0
explore 0
steps 0
check 0
comb-r-compass 0
comb-s-raster 0
comb-s-idle 0
comb-t-words 0
comb-t-legend 0
comb-t-ash 0
comb-t-beacon 0
comb-t-spatial 0
done
```

`tools/check.mjs` exits 0. The two source pins were changed only after finds-test stopped on trip (1123299005 to 3264381212) and data (116548263 to 1465202951); dated notes preserve every old explanation. The protected depth pin remains 2434543066. `finds-final.log` records the passing rerun.

| Gzip input | Reference KB | Build KB | Limit KB | Limit increase KB |
| --- | ---: | ---: | ---: | ---: |
| runtime | 244.006836 | 244.958984 | 244.96 | 0.95 |
| standalone | 356.709961 | 357.669922 | 357.67 | 0.96 |
| joined | 604.308594 | 605.321289 | 605.33 | 1.02 |

Each raised limit has dated 2026-12-03, CRIT37-R2 notes. B5 adds at most 0.45 KB beyond the previously delivered round-two caps, and total increases remain below 1.05 KB. The earlier dated deferral note is retained as history; the added B5 authorization note records its delivery. Both pages were generated only by `node tools/pack.mjs && node tools/pack-joined.mjs`. The generated joined.html retains its original bytes.

**Writes and preservation.**

| Source | New or changed write | When and why |
| --- | --- | --- |
| timeline.mjs | drag.fitted; existing scrub branch | Pointerdown/pointermove; lock a fitted gesture to absolute mapping. |
| main.mjs | existing --mx/--my; hoards dispatch | Resize; place markers by their own find. Short marker press; open the agreed first hoard. |
| main.mjs, finds.mjs | nearest-pick state and shared hit reads | Bare touch input only; actual non-empty hit unions. Resize uses pure overview projection. No new per-frame calls. |
| trip.mjs | existing text anchors/markup/font; overview row positions | Resize/layout only; clear X and keep the existing overview column. Existing frame writers are untouched. |
| explore.mjs, map.css | fixed key owner, viewBox, scale and node parent | Load listener, short resize creation/fit and cached layout choice, and explore entry/exit; retain the right-column key through gestures. No empty SVG is created in other layouts. No added frame work. |
| map.css | review switch position | Short-landscape CSS layout only; clear serpent and its touch band. |
| timeline.mjs, footer.mjs | TL.pose and the existing timeline transform | Pose cached in the old writer, applied with weighted footer look in footerMotion. One DOM transform writer replaces one. Fine-pointer width allowance is read at resize only. |
| data.mjs, findcreatures.mjs | phone focus; reelY/height/ceiling calculations | Focus target once per focus; sheet open/resize. Existing sheet animation writes are unchanged. |

The main camera frame loop, finds frame body, explore frame body, entire findkit.mjs, all six L-guard sections and the lag paths are byte-identical. Trip source outside tripMeasureLabels is identical. Footer source outside the B6 import/writer is identical; data outside the B7 focus is identical. Depth, steps, art, hero copy, Diploma B and all other unallowed sources remain unchanged. Original explanatory comments are retained. `source-audit.json` records 96 checks, with 0 failures.

The only changed runtime sources are timeline.mjs, main.mjs, finds.mjs, trip.mjs, footer.mjs, findcreatures.mjs, data.mjs, explore.mjs and map.css. Other changes are the critique test, allowed budget/pin notes, packed dist pages, this report and files in the permitted run/output folders. H6, H7, fog, the signed late cloud resize behavior, the review switch function and hero/Diploma B are untouched.

Pictures and before/after zooms: [/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r2/pics/index.html](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r2/pics/index.html).
