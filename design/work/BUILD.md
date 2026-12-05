# Part 4b

Status: five fixes implemented and checked, with documented failures. All 40 overlap trials, 12 live cells, 8 touch cells and 40 remount trials pass. Title-driven strict comparisons, inherited fixture tags and the broader contain-card density limit remain; a zero process exit is not treated as a pass.

Started Sat Dec 5 02:29:43 UTC 2026. Report written Sat Dec  5 04:07:20 UTC 2026. New build: http://127.0.0.1:8791/open-me.html. Read-only comparisons: Part 4 (91b791b), p8799; Part 3e, p8798. Earlier BUILD.md content is preserved byte-exact below this section.

R = /home/user/dangroove.github.io/design/work, P = /home/user/work-build/runs/p4b, G = /home/user/work-build/gate, M = /home/user/work-build/media-real. Exact command arguments, times and exits: [commands.jsonl](/home/user/work-build/runs/p4b/commands.jsonl) and [exits.jsonl](/home/user/work-build/runs/p4b/exits.jsonl). One-off setup/capture/conversion tool calls are also retained in P/run.jsonl. Every browser command uses P/guard.cjs; profiles and TMPDIR are under P.

## Changes

1. Reapplied the approved picks from the saved original data with books rebuilt. Exactly two data fields differ from p8799: the magdalena and imaginable job titles. Jobs/parts, books, all other fields and key order are unchanged.

2. pack.mjs derives the cropped lead-card set from long parts using a screen, phone, TV or email face. These three use a 352 px short side, with the whole picture kept; other cards retain the existing 292-long recipe. 352 covers the larger road faces as well as the crossroads faces. --cards validates the same dimensions and proportions. No object-fit, object-position, face geometry or loading rule changed.

3. A road fade now owns its duration, so setVisible never depends on a nullable motion for that duration. resizePiece isolates the worker's motion/fade state from the live state between slices. Navigation to a different route/focus invalidates the pending geometry and restarts it for the latest route. A failed worker clears its work and isolated DOM, releases idle, reports once and does not reschedule itself. Plain turns/fades keep the existing formulas and schedules.

4. Only the holding copy's phone CSS and its comment changed: the first two cells have the row divider, with the third link alone below. Both stills and their cards were remade.

5. The reader and non-long stage use pan-y pinch-zoom. A secondary pointer clears the swipe candidate, and pointercancel clears the reader candidate as well as the stage candidate. This prevents the remaining primary finger of a pinch from turning a page or stepping a picture.

## Checks

| Check | Commands | Result |
| --- | --- | --- |
| Titles/data | `python3 tools/apply-picks.py --input /home/user/work-build/runs/p4/data-before.json --books`; `python3 P/static.py`; `node P/data-gate/gate-open.mjs BASE OUT --size 360x640`; `bash P/data-gate/sweep-phones.sh BASE OUT` | Two title fields only. Open current: 360x640 pieces 49 FAILS 0. Baseline: 360x640 pieces 49 FAILS 4. Full phone totals below. |
| Cards | `node P/cards.mjs`; `node P/cards-cross.mjs`; `python3 P/card-sheets.py`; pack with `--cards` and `--make-cards` | Crossroads FAILS 0; broader road sweep FAILS 114. Three cropped cards clear 2.4 even on roads; unchanged contain-card limit below. Old --cards inputs refused for the three cropped files; new inputs accepted. |
| Resize/Back | `node P/repro-final.cjs`; `node P/resize-exception.cjs` | FAILS 0. 40 new overlap runs, ten each at CPU rates 1/2/4/6, compared with one no-resize control per rate. Exception cleanup simulation passes. |
| Phone links | `node tools/shots.mjs P/tmp`; recipe WebP conversion; `python3 P/static.py`; pixel scan in out/phone-lines.json | Desktop byte-identical; phone divider y/thickness/colour/column spans match the original PNG before lossy encoding. Live FAILS 0. |
| Touch | `node P/touch.mjs` | FAILS 0; two sizes, reader and stage, current and p8799, real CDP one/two-point touch. Details below. |
| Final pack | `node tools/pack.mjs --media M --make-cards`; `python3 P/static.py`; `node P/first-view.mjs`; G first-second probes; `node P/live.mjs`; `python3 P/casts.py`; event audit | Static data/labels/containers pass. First view FAILS 0; live FAILS 0. Every remaining result is below. |

The data-aware gate copies retain the Part 4 expected counts/years (21/7/7/14) and every assertion. Original gate files are untouched. The sweep wrapper also runs the p8799 comparison; its process exit is not used to infer that all eight child groups passed.

### Titles, phone sweep and data

current: 8/8 groups complete, FAILS 2. [{"size": "320x568", "where": "Video -1", "id": "C2 pill", "msg": "\"Next: Toronto's Notable Building Series\" 112x42 in 112x41 clip"}, {"size": "320x568", "where": "Motion -1", "id": "C2 pill", "msg": "\"Next: Toronto's Notable Building Series\" 112x42 in 112x41 clip"}]

p8799: 8/8 groups complete, FAILS 2. [{"size": "320x568", "where": "Video -1", "id": "C2 pill", "msg": "\"Next: Toronto's Notable Building Series\" 112x42 in 112x41 clip"}, {"size": "320x568", "where": "Motion -1", "id": "C2 pill", "msg": "\"Next: Toronto's Notable Building Series\" 112x42 in 112x41 clip"}]

The before/after data paths and values are in [out/static.json](/home/user/work-build/runs/p4b/out/static.json). Counts remain 31 jobs, 49 parts, 185 pictures and 6 clips. All generated pictures are used, all used pictures are indexed, pictureSizes equals the index, and media/card sets are exact. Every packed full file equals its media-real source.

### Card files and ratios

| File | Old dimensions/bytes | New dimensions/bytes |
| --- | --- | --- |
| cs-hmc-home | 81x292, 4386 | 352x1271, 42296 |
| holding-phone | 135x292, 5532 | 135x292, 5538 |
| nm-email | 96x292, 7400 | 352x1070, 56202 |
| nm-web-desktop | 178x292, 8524 | 352x579, 21144 |

181 other cards are byte-identical to p8799. The fourth changed file is holding-phone, required by the phone divider.

| Size | Visible crossroads cards | Lowest five: picture, pixels per CSS pixel |
| --- | ---: | --- |
| 360x640 | 4 | f-324dundas-p01 3.842, holding-desktop 4.186, cs-nbs-w1 5.001, cs-nbs-g-stat 5.001 |
| 412x730 | 4 | f-324dundas-p01 3.842, holding-desktop 4.186, cs-nbs-w1 5.001, cs-nbs-g-stat 5.001 |
| 844x390 | 5 | l-1270central-p1 4.056, l-401logan 4.056, cs-ltv-open 4.347, holding-desktop 4.419, cs-nbs-w1 5.279 |
| 1440x900 | 11 | f-1270central-p01 2.601, l-1270central-p1 2.601, l-401partner 2.601, l-401logan 2.601, f-324dundas-p01 2.601 |
| 1920x950 | 15 | l-crossargus 2.496, f-401logan-p01 2.500, f-324dundas-p01 2.500, l-401partner 2.500, l-401logan 2.500 |
| 2560x1300 | 26 | l-crossargus 2.496, f-401logan-p01 2.500, q-cover 2.500, l-2198third 2.500, f-324dundas-p01 2.500 |

All rows, face/file dimensions and fits: [out/cards-cross.json](/home/user/work-build/runs/p4b/out/cards-cross.json). Supplemental road sweep: [out/cards.json](/home/user/work-build/runs/p4b/out/cards.json).
 The three changed cards' lowest ratios over all road states are {"cs-hmc-home": 2.6269, "nm-email": 3.3365, "nm-web-desktop": 2.6269}.

The literal goal for every card in every road state remains unmet: 114 supplemental rows are below 2.4, down to about 1.997 on desktop contain-fit cards. The supplied >=2.48 observation describes crossroads cards, not the larger road cards. Increasing those other files would break the explicit byte-identity rule, so they were left unchanged. This is a reported scope conflict, not an all-card pass.

Screenshots at 1440x900, DSF 1 and 2, beside p8798: [shots/card-pairs-ds1.png](/home/user/work-build/runs/p4b/shots/card-pairs-ds1.png), [shots/card-pairs-ds2.png](/home/user/work-build/runs/p4b/shots/card-pairs-ds2.png). The three faces' dimensions/fit/position match exactly; [out/card-crops.json](/home/user/work-build/runs/p4b/out/card-crops.json). The opened waiting/full and flight comparison is FAILS 0; [out/crop-wait.json](/home/user/work-build/runs/p4b/out/crop-wait.json) and P/shots/waiting-crops. These keep the same top crop and composition; the smaller files are lossy cards, not pixel-identical full files.

### Resize and unchanged motion

New overlap trials: 40, errors 0, control matches 40. Controls compare piece, address, open state, chart state/opacities and focused control at the final viewport. The six reference trials were taken before the server interruption and retained: [{"port": 8798, "k": 0, "errors": 0}, {"port": 8798, "k": 1, "errors": 667}, {"port": 8798, "k": 2, "errors": 663}, {"port": 8799, "k": 0, "errors": 0}, {"port": 8799, "k": 1, "errors": 661}, {"port": 8799, "k": 2, "errors": 649}].

The observed cause confirms the review: a live road fade could appear during a yielded resize; prepareResize then cleared motion and setVisible dereferenced it. Because resizeWork survived the throw, finally retried indefinitely. The new worker separates those lifetimes and clears work on exceptions. The exception simulation calls the actual resizePiece function with a throwing generator: one throw, zero reschedules, work cleared, idle released, subsequent call a no-op.

Opened/message-state resize p8799: FAILS 0; [out/low-resize-8799.log](/home/user/work-build/runs/p4b/out/low-resize-8799.log).
- turn-8799.log: FAILS 8; [out/turn-8799.log](/home/user/work-build/runs/p4b/out/turn-8799.log).
- input-8799.log: FAIL 1440x900 C8 e: six drags moved road:2 object:2 words:2 object:2 words:1 road:0 | FAILS 1; [out/input-8799.log](/home/user/work-build/runs/p4b/out/input-8799.log).
Opened/message-state resize p8791: FAILS 0; [out/low-resize-8791.log](/home/user/work-build/runs/p4b/out/low-resize-8791.log).
- turn-8791.log: FAILS 8; [out/turn-8791.log](/home/user/work-build/runs/p4b/out/turn-8791.log).
- input-8791.log: FAIL 1440x900 C8 e: six drags moved road:2 object:2 words:2 object:2 words:1 road:0 | FAILS 1; [out/input-8791.log](/home/user/work-build/runs/p4b/out/input-8791.log).
- e-8791-1440x900.log: 1440x900 p8791 FAILS 0; [out/e-8791-1440x900.log](/home/user/work-build/runs/p4b/out/e-8791-1440x900.log).
- e-8791-412x730.log: 412x730 p8791 FAILS 0; [out/e-8791-412x730.log](/home/user/work-build/runs/p4b/out/e-8791-412x730.log).
The fresh p8799 E repeat was stopped before completion to keep the full final-source matrix within the deadline. E comparisons use the complete reviewed Part4 recordings in /home/user/work-build/runs/p4/out/e-p8791/, not the partial fresh log.

The final E matrices both report FAILS0. The recorded Part4 desktop Screen/other20 failure had Print control opacity0.48 and pointer-events none at frame13/64; this run records0.53 and auto, accepts the press and passes. It is a threshold-sensitive fixture difference; no new E failure is present.

Gate comparison by failure tag/cell: {"turn": {"p8799": 8, "p8791": 8, "sameFailureTagsAndCells": true, "noNewFailureTagsAndCells": true}, "input": {"p8799": 1, "p8791": 1, "sameFailureTagsAndCells": true, "noNewFailureTagsAndCells": true}, "E-1440x900": {"p8799": 1, "p8791": 0, "sameFailureTagsAndCells": false, "noNewFailureTagsAndCells": true, "reference": "complete Part4 recorded run, runs/p4/out/e-p8791"}, "E-412x730": {"p8799": 0, "p8791": 0, "sameFailureTagsAndCells": true, "noNewFailureTagsAndCells": true, "reference": "complete Part4 recorded run, runs/p4/out/e-p8791"}}. [out/gate-comparison.json](/home/user/work-build/runs/p4b/out/gate-comparison.json).


Paired painted frame reads: FAILS 5. Three plain turns and three road fades (Print, Video, Screen), 150 stepped/painted reads each, p8799 twice and current once per call. Opacities and drawn geometry are compared against the same-call p8799 self-difference. [out/painted.json](/home/user/work-build/runs/p4b/out/painted.json); full reads in P/out/painted-*.json.gz and 144 paired screenshots in P/shots/painted.

{"kind": "turn", "craft": "Print", "self": {"geom": 0, "opacity": 0, "changed": 0, "frames": 150, "otherFrames": 150}, "paired": {"geom": 2.143000000000029, "opacity": 0, "changed": 102, "frames": 150, "otherFrames": 150}, "pass": false}

{"kind": "turn", "craft": "Video", "self": {"geom": 2.7940000000000396, "opacity": 0, "changed": 3, "frames": 150, "otherFrames": 150}, "paired": {"geom": 4.469, "opacity": 0, "changed": 106, "frames": 150, "otherFrames": 150}, "pass": false}

{"kind": "turn", "craft": "Screen", "self": {"geom": 0, "opacity": 0, "changed": 0, "frames": 150, "otherFrames": 150}, "paired": {"geom": 2.3840000000000146, "opacity": 0, "changed": 109, "frames": 150, "otherFrames": 150}, "pass": false}

{"kind": "fade", "craft": "Print", "self": {"geom": 4.576000000000022, "opacity": 0, "changed": 28, "frames": 150, "otherFrames": 150}, "paired": {"geom": 0, "opacity": 0, "changed": 0, "frames": 150, "otherFrames": 150}, "pass": true}

{"kind": "fade", "craft": "Video", "self": {"geom": 0, "opacity": 0, "changed": 0, "frames": 150, "otherFrames": 150}, "paired": {"geom": 2.780000000000001, "opacity": 0, "changed": 28, "frames": 150, "otherFrames": 150}, "pass": false}

{"kind": "fade", "craft": "Screen", "self": {"geom": 0, "opacity": 0, "changed": 0, "frames": 150, "otherFrames": 150}, "paired": {"geom": 5.063000000000017, "opacity": 0, "changed": 28, "frames": 150, "otherFrames": 150}, "pass": false}

The first recorder was not aligned to the RAF boundary before each press; its star-only fade differences were a probe-phase effect. The RAF-aligned strict comparison against unmodified p8799 is FAILS 2: [out/painted-aligned.json](/home/user/work-build/runs/p4b/out/painted-aligned.json). All three road fades have zero geometry/opacity difference. Strict turn differences remain on the Motion cs-lennietv-2 card, its ring and spur: the approved shorter titles change that road layout target. Opacity differences are zero. This strict failure is retained, not relabelled as a pass.

Supplemental control: only the two title strings are replaced in the local p8799 HTTP response, preserving its code/media and the read-only server. With equal data, FAILS 1; its single Video-turn difference is one hovered object in one frame (2.567 px), within the earlier same-Video-call p8799 self variation (2.794 px). A further control parks the real pointer at (1,1) after the press on both builds: FAILS 0; [out/painted-canonical.json](/home/user/work-build/runs/p4b/out/painted-canonical.json). The same three turns and three fades run in each control. These explain the data/hover effects while the strict p8799 failures stay visible. No production motion was changed during these comparisons.

Part 3 resize checks use the original tools, final source: loaf-rs.mjs and idle-lt.mjs five quiet final-build runs and one fresh p8799 comparison run at 1440x900,1920x950,2560x1300,3440x1300; p3-prof-rs.mjs once per final-build size; cross-return.mjs --resize at all 50 sizes; p1-probe-remount.mjs at 1440x900/412x730, holds0/1500, ten each. Timing runs are sequential and quiet. The reference timing repetitions were limited to one per size to fit the Part 4b deadline; all five final-build repetitions remain required. The clock gates run in a batch; input and timing are sequential and quiet. The state/remount groups use the original four-shard workflow.

Timing summaries below report observed tasks above the 50 ms observer threshold. A reported maximum0 means none were reported above that threshold, not zero CPU work.

All measured windows: {"rest": {"maxTask": 0, "over50": 0, "over100": 0}, "turn": {"maxTask": 0, "over50": 0, "over100": 0}, "hover": {"maxTask": 0, "over50": 0, "over100": 0}, "resize": {"maxTask": 0, "over50": 0, "over100": 0}, "again": {"maxTask": 63, "over50": 1, "over100": 0}}.
loaf-rs p8799: 4/4 size records, reported task maximum 63 ms; over100 []. Logs P/out/loaf-rs-8799-1.log.

All measured windows: {"rest": {"maxTask": 55, "over50": 1, "over100": 0}, "turn": {"maxTask": 57, "over50": 1, "over100": 0}, "hover": {"maxTask": 55, "over50": 1, "over100": 0}, "resize": {"maxTask": 0, "over50": 0, "over100": 0}, "again": {"maxTask": 53, "over50": 1, "over100": 0}}.
loaf-rs p8791: 20/20 size records, reported task maximum 53 ms; over100 []. Logs P/out/loaf-rs-8791-[1-5].log.

All measured windows: {"rest": {"maxTask": 0, "over50": 0, "over100": 0}, "turn": {"maxTask": 51, "over50": 1, "over100": 0}, "hover": {"maxTask": 0, "over50": 0, "over100": 0}, "resize": {"maxTask": 60, "over50": 1, "over100": 0}, "again": {"maxTask": 56, "over50": 1, "over100": 0}}.
idle-lt p8799: 4/4 size records, reported task maximum 60 ms; over100 []. Logs P/out/idle-lt-8799-1.log.

All measured windows: {"rest": {"maxTask": 0, "over50": 0, "over100": 0}, "turn": {"maxTask": 50, "over50": 0, "over100": 0}, "hover": {"maxTask": 0, "over50": 0, "over100": 0}, "resize": {"maxTask": 53, "over50": 1, "over100": 0}, "again": {"maxTask": 71, "over50": 1, "over100": 0}}.
idle-lt p8791: 20/20 size records, reported task maximum 71 ms; over100 []. Logs P/out/idle-lt-8791-[1-5].log.

The 100 ms resize/again budget passes. Loaf diagnostics also recorded rest 55 ms, turn 57 ms and hover 55 ms tasks on the final build; its one Part4 reference sample had none above 50 in those three windows. These outside-resize task flags remain reported; an all-idle/performance pass is not claimed. The reference idle-lt probe separately recorded a 51 ms turn task.

Final-source profile p8791: == p8791 1440x900: under 'resize' 205.2 ms; under 'planIdle' 1534.4 ms (profiled, slowed)
   resize's direct callees: bindCopy 33.2, dimensionSteps 30.9, arrange 28.8, (anonymous) 20.2, layout 19.6, prepareMarks 19.0, setAttribute 14.9, (self) 13.3, copyWorld 8.8, getBoundingClientRect 3.6
   also run by the idle planning: getBoundingClientRect 83.7, bindCopy 33.2, dimensionSteps 30.9, rect 23.5, layout 19.6, setAttribute 15.9, ink 10.5, fits 10.5, copyWorld 8.8, textHeight 8.1, cloneNode 7.6, remove 7.2
   PLANNING FN under resize: copyWorld 8.8 ms
   PLANNING FN under resize: bindCopy 33.2 ms
== p8791 1920x950: under 'resize' 219.9 ms; under 'planIdle' 1867.5 ms (profiled, slowed)
   resize's direct callees: arrange 52.3, bindCopy 30.5, dimensionSteps 25.3, (anonymous) 19.5, layout 19.2, prepareMarks 19.0, (self) 13.3, setAttribute 11.9, copyWorld 9.0, kindsLine 4.3
   also run by the idle planning: getBoundingClientRect 76.3, bindCopy 30.5, dimensionSteps 25.3, rect 21.6, layout 19.2, setAttribute 12.6, fits 11.5, copyWorld 9.0, remove 8.3, ink 7.6, cloneNode 7.3, textHeight 7.2
   PLANNING FN under resize: copyWorld 9.0 ms
   PLANNING FN under resize: bindCopy 30.5 ms
== p8791 2560x1300: under 'resize' 322.6 ms; under 'planIdle' 2085.7 ms (profiled, slowed)
   resize's direct callees: arrange 126.2, dimensionSteps 29.9, prepareMarks 26.6, bindCopy 26.4, layout 23.1, setAttribute 20.1, (anonymous) 19.1, (self) 18.3, copyWorld 8.6, getBoundingClientRect 5.6
   also run by the idle planning: getBoundingClientRect 85.0, dimensionSteps 29.9, rect 28.5, bindCopy 26.4, layout 23.1, setAttribute 22.2, hit 21.8, fits 12.6, ink 10.3, textHeight 10.1, copyWorld 8.6, remove 7.8
   PLANNING FN under resize: copyWorld 8.6 ms
   PLANNING FN under resize: bindCopy 26.4 ms
== p8791 3440x1300: under 'resize' 325.6 ms; under 'planIdle' 2138.0 ms (profiled, slowed)
   resize's direct callees: arrange 142.4, dimensionSteps 28.7, bindCopy 28.7, (anonymous) 28.4, layout 20.5, prepareMarks 20.1, (self) 17.9, setAttribute 14.1, copyWorld 8.3, getBoundingClientRect 3.6
   also run by the idle planning: getBoundingClientRect 88.9, hit 31.6, dimensionSteps 28.7, bindCopy 28.7, rect 23.3, layout 20.5, setAttribute 16.1, fits 13.7, ink 10.0, remove 8.4, copyWorld 8.3, textHeight 8.1
   PLANNING FN under resize: copyWorld 8.3 ms
   PLANNING FN under resize: bindCopy 28.7 ms


Cross-return shard0: 320x480 touch: DIFF back-Print: error locator.tap: Timeout 4000ms exceeded.
Call log:
  - waiting for locator('.c- locator.tap: Timeout 4000ms exceeded.
Call log:
  - waiting for locator('.c- || back-Video: error locator.tap: Timeout 4000ms exceeded.
Call log:
  - waiting for locator('.c- locator.tap: Timeout 4000ms exceeded.
Call log:
  - waiting for locator('.c- || back-Motion: error locator.tap: Timeout 4000ms exceeded.
Call log:
  - waiting for locator('.c- locator.tap: Timeout 4000ms exceeded.
Call log:
  - waiting for locator('.c- || back-Screen: error locator.tap: Timeout 4000ms exceeded.
Call log:
  - waiting for locator('.c- locator.tap: Timeout 4000ms exceeded.
Call log:
  - waiting for locator('.c- || back-Print-again: error locator.tap: Timeout 4000ms exceeded.
Call log:
  - waiting for locator('.c- locator.tap: Timeout 4000ms exceeded.
Call log:
  - waiting for locator('.c- || resized: error locator.tap: Timeout 4000ms exceeded.
Call log:
  - waiting for locator('.c- locator.tap: Timeout 4000ms exceeded.
Call log:
  - waiting for locator('.c-
375x667 touch: DIFF load: boxes 9.29 px (wk-next-label [131.67,603.09,111.66,13.8] | [127.02,602.53,120.95,14.94]), opacity 0.000 () || back-Print: boxes 9.29 px (wk-next-label [131.67,603.09,111.66,13.8] | [127.02,602.53,120.95,14.94]), opacity 0.000 () || back-Video: boxes 9.17 px (wk-next-label [132.5,603.09,110,13.8] | [127.91,602.53,119.17,14.94]), opacity 0.000 () || back-Motion: boxes 10.25 px (wk-next-label [126,603.09,123,13.8] | [120.88,602.53,133.25,14.94]), opacity 0.000 () || back-Screen: boxes 9.80 px (wk-next-label [128.63,603.09,117.73,13.8] | [123.73,602.53,127.53,14.94]), opacity 0.000 () || back-Print-again: boxes 9.29 px (wk-next-label [131.67,603.09,111.66,13.8] | [127.02,602.53,120.95,14.94]), opacity 0.000 ()
568x320 touch: same in every state (8)
740x360 touch: same in every state (8)
844x340 touch: same in every state (8)
1024x600: same in every state (8)
1280x400 touch: same in every state (8)
1280x703: same in every state (8)
1366x618: same in every state (8)
1366x703: same in every state (8)
1440x900: same in every state (8)
1920x720: same in every state (8)
2560x1300: same in every state (8)
p4 vs p4b, motion reduce, with a resize on a road: 103 states at 13 sizes, 12 differ; largest box difference 10.25 px


Cross-return shard1: 320x568 touch: same in every state (8)
390x844 touch: DIFF load: boxes 9.32 px (wk-next-label [134.52,779.53,120.95,14.94] | [129.86,778.95,130.27,16.09]), opacity 0.000 () || back-Print: boxes 9.32 px (wk-next-label [134.52,779.53,120.95,14.94] | [129.86,778.95,130.27,16.09]), opacity 0.000 () || back-Video: boxes 9.16 px (wk-next-label [135.41,779.53,119.17,14.94] | [130.83,778.95,128.33,16.09]), opacity 0.000 () || back-Motion: boxes 10.25 px (wk-next-label [128.38,779.53,133.25,14.94] | [123.25,778.95,143.5,16.09]), opacity 0.000 () || back-Screen: boxes 9.81 px (wk-next-label [131.23,779.53,127.53,14.94] | [126.33,778.95,137.34,16.09]), opacity 0.000 () || back-Print-again: boxes 9.32 px (wk-next-label [134.52,779.53,120.95,14.94] | [129.86,778.95,130.27,16.09]), opacity 0.000 ()
640x360 touch: same in every state (8)
768x1024: same in every state (8)
844x390 touch: same in every state (8)
1024x768: same in every state (8)
1280x552: same in every state (8)
1280x704: same in every state (8)
1366x625: same in every state (8)
1366x704: same in every state (8)
1536x730: same in every state (8)
1920x950: same in every state (8)
3440x1300: same in every state (8)
p4 vs p4b, motion reduce, with a resize on a road: 104 states at 13 sizes, 6 differ; largest box difference 10.25 px


Cross-return shard2: 360x640 touch: DIFF resized-on-Video-back: boxes 9.16 px (wk-next-label [140.91,602.53,119.17,14.94] | [136.33,601.95,128.33,16.09]), opacity 0.000 () || resized-then-Screen-back: boxes 9.81 px (wk-next-label [136.73,602.53,127.53,14.94] | [131.83,601.95,137.34,16.09]), opacity 0.000 ()
393x659 touch: DIFF load: boxes 9.32 px (wk-next-label [136.02,594.53,120.95,14.94] | [131.36,593.95,130.27,16.09]), opacity 0.000 () || back-Print: boxes 9.32 px (wk-next-label [136.02,594.53,120.95,14.94] | [131.36,593.95,130.27,16.09]), opacity 0.000 () || back-Video: boxes 9.16 px (wk-next-label [136.91,594.53,119.17,14.94] | [132.33,593.95,128.33,16.09]), opacity 0.000 () || back-Motion: boxes 10.25 px (wk-next-label [129.88,594.53,133.25,14.94] | [124.75,593.95,143.5,16.09]), opacity 0.000 () || back-Screen: boxes 9.81 px (wk-next-label [132.73,594.53,127.53,14.94] | [127.83,593.95,137.34,16.09]), opacity 0.000 () || back-Print-again: boxes 9.32 px (wk-next-label [136.02,594.53,120.95,14.94] | [131.36,593.95,130.27,16.09]), opacity 0.000 ()
667x375 touch: same in every state (8)
780x800: same in every state (8)
915x316 touch: same in every state (8)
1180x820: same in every state (8)
1280x585: same in every state (8)
1280x709: same in every state (8)
1366x657: same in every state (8)
1366x768: same in every state (8)
1600x300 touch: same in every state (8)
1920x1080: same in every state (8)
p4 vs p4b, motion reduce, with a resize on a road: 96 states at 12 sizes, 8 differ; largest box difference 10.25 px


Cross-return shard3: 375x553 touch: DIFF load: boxes 9.29 px (wk-next-label [131.67,489.09,111.66,13.8] | [127.02,488.53,120.95,14.94]), opacity 0.000 () || back-Print: boxes 9.29 px (wk-next-label [131.67,489.09,111.66,13.8] | [127.02,488.53,120.95,14.94]), opacity 0.000 () || back-Video: boxes 9.17 px (wk-next-label [132.5,489.09,110,13.8] | [127.91,488.53,119.17,14.94]), opacity 0.000 () || back-Motion: boxes 10.25 px (wk-next-label [126,489.09,123,13.8] | [120.88,488.53,133.25,14.94]), opacity 0.000 () || back-Screen: boxes 9.80 px (wk-next-label [128.63,489.09,117.73,13.8] | [123.73,488.53,127.53,14.94]), opacity 0.000 () || back-Print-again: boxes 9.29 px (wk-next-label [131.67,489.09,111.66,13.8] | [127.02,488.53,120.95,14.94]), opacity 0.000 ()
412x730 touch: same in every state (8)
730x412 touch: same in every state (8)
800x260 touch: DIFF back-Print: error locator.tap: Timeout 4000ms exceeded.
Call log:
  - waiting for locator('.c- locator.tap: Timeout 4000ms exceeded.
Call log:
  - waiting for locator('.c- || back-Video: error locator.tap: Timeout 4000ms exceeded.
Call log:
  - waiting for locator('.c- locator.tap: Timeout 4000ms exceeded.
Call log:
  - waiting for locator('.c- || back-Motion: error locator.tap: Timeout 4000ms exceeded.
Call log:
  - waiting for locator('.c- locator.tap: Timeout 4000ms exceeded.
Call log:
  - waiting for locator('.c- || back-Screen: error locator.tap: Timeout 4000ms exceeded.
Call log:
  - waiting for locator('.c- locator.tap: Timeout 4000ms exceeded.
Call log:
  - waiting for locator('.c- || back-Print-again: error locator.tap: Timeout 4000ms exceeded.
Call log:
  - waiting for locator('.c- locator.tap: Timeout 4000ms exceeded.
Call log:
  - waiting for locator('.c- || resized: error locator.tap: Timeout 4000ms exceeded.
Call log:
  - waiting for locator('.c- locator.tap: Timeout 4000ms exceeded.
Call log:
  - waiting for locator('.c-
932x430 touch: same in every state (8)
1260x1000: same in every state (8)
1280x617: same in every state (8)
1280x720: same in every state (8)
1366x700: same in every state (8)
1440x790: same in every state (8)
1680x1050: same in every state (8)
2048x1100: same in every state (8)
p4 vs p4b, motion reduce, with a resize on a road: 95 states at 12 sizes, 12 differ; largest box difference 10.25 px


Cross-return summary: 50/50 size records; label-box differences at 375x667, 390x844, 360x640, 393x659, 375x553; selector/error cases at 320x480, 800x260. The shorter titles allow the unchanged largest-fitting-font policy to select a larger pill font at some phone widths (for example 13 to 14 px, or 12 to 13 px). The raw comparisons therefore differ in wk-next-label glyph boxes with zero opacity difference. At the reported low-height error sizes, both builds show the message; this fixture cannot tap the hidden chart controls. Those attempted cells are not passes.

Remount: 40/40 records, assertion failures 0, errors 0. [].

### Holding, touch and first view

Stills: [{"name": "holding-desktop", "before": "6bf5104bdd8322c1c37f9f8c2a4817af87fddd88f3ec8755d028b28188fed634", "after": "6bf5104bdd8322c1c37f9f8c2a4817af87fddd88f3ec8755d028b28188fed634", "identical": true, "size": [1440, 900], "bytes": 60212}, {"name": "holding-phone", "before": "55a9d2dfc9fd24e9af658ee60f8d78e6392195b439b750497d59a019710fc6f8", "after": "2c2237aa3f437c3006e19e90a5370795c499c81000f3acfa81db0c198d948c3e", "identical": false, "size": [780, 1688], "bytes": 51050}]. Phone rule measurements: {"yCSS": 394, "thicknessCSS": 1, "colour": [201, 206, 211], "sameX": true, "secondPhysicalRowSame": true, "noExtraThickness": true, "encodedLineMeanAbsRGB": [3.9696969696969697, 1.006060606060606, 3.018181818181818]}. [shots/phone-link-pair.png](/home/user/work-build/runs/p4b/shots/phone-link-pair.png). The raw rendered rule is y394, 1 CSS px, RGB201/206/211, with identical column spans/gap. Encoded WebP colour differences are reported because this is lossy WebP.

Live: 12/12 cells; FAILS 0. Both holding views at all three sizes, normal/reduced motion, ready swap, focus, Tab/Escape, drag/unhook/theme, resize, toggles and every leave. Screencast statistics: [out/casts.json](/home/user/work-build/runs/p4b/out/casts.json).
{"port": 8799, "size": "412x730", "kind": "reader", "touchAction": "pan-y", "before": {"hash": "#print/300geary-1", "part": "300geary-1", "page": "1 of 19", "picture": "f-300geary-p01", "scroll": 0}, "horizontal": {"hash": "#print/300geary-1", "part": "300geary-1", "page": "2 of 19", "picture": "f-300geary-p02", "scroll": 0}, "pinchBefore": {"hash": "#print/300geary-1", "part": "300geary-1", "page": "2 of 19", "picture": "f-300geary-p02", "scroll": 0}, "pinch": {"hash": "#print/300geary-1", "part": "300geary-1", "page": "3 of 19", "picture": "f-300geary-p03", "scroll": 0}, "scale": 1, "verticalBefore": {"hash": "#print/300geary-1", "part": "300geary-1", "page": "3 of 19", "picture": "f-300geary-p03", "scroll": 0}, "vertical": {"hash": "#print/300geary-1", "part": "300geary-1", "page": "3 of 19", "picture": "f-300geary-p03", "scroll": 45}, "errors": []}

{"port": 8799, "size": "412x730", "kind": "stage", "touchAction": "pan-y", "before": {"hash": "#screen/holding-1", "part": "holding-1", "picture": "holding-desktop", "scroll": 0}, "horizontal": {"hash": "#screen/holding-1", "part": "holding-1", "picture": "holding-phone", "scroll": 0}, "pinchBefore": {"hash": "#screen/holding-1", "part": "holding-1", "picture": "holding-phone", "scroll": 0}, "pinch": {"hash": "#screen/holding-1", "part": "holding-1", "picture": "holding-phone", "scroll": 0}, "scale": 1, "verticalBefore": {"hash": "#screen/holding-1", "part": "holding-1", "picture": "holding-phone", "scroll": 0}, "vertical": {"hash": "#screen/holding-1", "part": "holding-1", "picture": "holding-phone", "scroll": 122}, "errors": []}

{"port": 8799, "size": "844x390", "kind": "reader", "touchAction": "pan-y", "before": {"hash": "#print/300geary-1", "part": "300geary-1", "page": "1 of 19", "picture": "f-300geary-p01", "scroll": 0}, "horizontal": {"hash": "#print/300geary-1", "part": "300geary-1", "page": "2 of 19", "picture": "f-300geary-p02", "scroll": 0}, "pinchBefore": {"hash": "#print/300geary-1", "part": "300geary-1", "page": "2 of 19", "picture": "f-300geary-p02", "scroll": 0}, "pinch": {"hash": "#print/300geary-1", "part": "300geary-1", "page": "3 of 19", "picture": "f-300geary-p03", "scroll": 0}, "scale": 1, "verticalBefore": {"hash": "#print/300geary-1", "part": "300geary-1", "page": "3 of 19", "picture": "f-300geary-p03", "scroll": 0}, "vertical": {"hash": "#print/300geary-1", "part": "300geary-1", "page": "3 of 19", "picture": "f-300geary-p03", "scroll": 0}, "errors": []}

{"port": 8799, "size": "844x390", "kind": "stage", "touchAction": "pan-y", "before": {"hash": "#screen/holding-1", "part": "holding-1", "picture": "holding-desktop", "scroll": 0}, "horizontal": {"hash": "#screen/holding-1", "part": "holding-1", "picture": "holding-phone", "scroll": 0}, "pinchBefore": {"hash": "#screen/holding-1", "part": "holding-1", "picture": "holding-phone", "scroll": 0}, "pinch": {"hash": "#screen/holding-1", "part": "holding-1", "picture": "holding-phone", "scroll": 0}, "scale": 1, "verticalBefore": {"hash": "#screen/holding-1", "part": "holding-1", "picture": "holding-phone", "scroll": 0}, "vertical": {"hash": "#screen/holding-1", "part": "holding-1", "picture": "holding-phone", "scroll": 123}, "errors": []}

{"port": 8791, "size": "412x730", "kind": "reader", "touchAction": "pan-y pinch-zoom", "before": {"hash": "#print/300geary-1", "part": "300geary-1", "page": "1 of 19", "picture": "f-300geary-p01", "scroll": 0}, "horizontal": {"hash": "#print/300geary-1", "part": "300geary-1", "page": "2 of 19", "picture": "f-300geary-p02", "scroll": 0}, "pinchBefore": {"hash": "#print/300geary-1", "part": "300geary-1", "page": "2 of 19", "picture": "f-300geary-p02", "scroll": 0}, "pinch": {"hash": "#print/300geary-1", "part": "300geary-1", "page": "2 of 19", "picture": "f-300geary-p02", "scroll": 0}, "scale": 5, "verticalBefore": {"hash": "#print/300geary-1", "part": "300geary-1", "page": "2 of 19", "picture": "f-300geary-p02", "scroll": 0}, "vertical": {"hash": "#print/300geary-1", "part": "300geary-1", "page": "2 of 19", "picture": "f-300geary-p02", "scroll": 45}, "errors": [], "verticalSame": true}

{"port": 8791, "size": "412x730", "kind": "stage", "touchAction": "pan-y pinch-zoom", "before": {"hash": "#screen/holding-1", "part": "holding-1", "picture": "holding-desktop", "scroll": 0}, "horizontal": {"hash": "#screen/holding-1", "part": "holding-1", "picture": "holding-phone", "scroll": 0}, "pinchBefore": {"hash": "#screen/holding-1", "part": "holding-1", "picture": "holding-phone", "scroll": 0}, "pinch": {"hash": "#screen/holding-1", "part": "holding-1", "picture": "holding-phone", "scroll": 0}, "scale": 5, "verticalBefore": {"hash": "#screen/holding-1", "part": "holding-1", "picture": "holding-phone", "scroll": 0}, "vertical": {"hash": "#screen/holding-1", "part": "holding-1", "picture": "holding-phone", "scroll": 121}, "errors": [], "verticalSame": true}

{"port": 8791, "size": "844x390", "kind": "reader", "touchAction": "pan-y pinch-zoom", "before": {"hash": "#print/300geary-1", "part": "300geary-1", "page": "1 of 19", "picture": "f-300geary-p01", "scroll": 0}, "horizontal": {"hash": "#print/300geary-1", "part": "300geary-1", "page": "2 of 19", "picture": "f-300geary-p02", "scroll": 0}, "pinchBefore": {"hash": "#print/300geary-1", "part": "300geary-1", "page": "2 of 19", "picture": "f-300geary-p02", "scroll": 0}, "pinch": {"hash": "#print/300geary-1", "part": "300geary-1", "page": "2 of 19", "picture": "f-300geary-p02", "scroll": 0}, "scale": 5, "verticalBefore": {"hash": "#print/300geary-1", "part": "300geary-1", "page": "2 of 19", "picture": "f-300geary-p02", "scroll": 0}, "vertical": {"hash": "#print/300geary-1", "part": "300geary-1", "page": "2 of 19", "picture": "f-300geary-p02", "scroll": 0}, "errors": [], "verticalSame": true}

{"port": 8791, "size": "844x390", "kind": "stage", "touchAction": "pan-y pinch-zoom", "before": {"hash": "#screen/holding-1", "part": "holding-1", "picture": "holding-desktop", "scroll": 0}, "horizontal": {"hash": "#screen/holding-1", "part": "holding-1", "picture": "holding-phone", "scroll": 0}, "pinchBefore": {"hash": "#screen/holding-1", "part": "holding-1", "picture": "holding-phone", "scroll": 0}, "pinch": {"hash": "#screen/holding-1", "part": "holding-1", "picture": "holding-phone", "scroll": 0}, "scale": 5, "verticalBefore": {"hash": "#screen/holding-1", "part": "holding-1", "picture": "holding-phone", "scroll": 0}, "vertical": {"hash": "#screen/holding-1", "part": "holding-1", "picture": "holding-phone", "scroll": 122}, "errors": [], "verticalSame": true}

The touch records include actual visualViewport scale, before/after page/picture/part, and scroll positions. One-finger horizontal navigation, no two-finger navigation/errors, and the same vertical-pan outcome as p8799 are asserted.

| Size | Build | Files | KiB | File names, KiB and initial priority |
| --- | --- | ---: | ---: | --- |
| 1440x900 | p8799 | 11 | 116.22 | card/f-324dundas-p01.webp 13.49 High, card/f-1270central-p01.webp 13.42 High, card/cs-nbs-w1.webp 9.85 High, card/cs-ltv-open.webp 5.29 High, card/cs-nbs-g-stat.webp 9.75 High, card/cs-ltv-title.webp 7.79 High, card/holding-desktop.webp 6.84 High, card/l-1270central-p1.webp 15.24 High, card/l-401logan.webp 14.95 High, card/l-401partner.webp 13.32 High, card/cs-nbs-t1.webp 6.27 High |
| 412x730 | p8799 | 4 | 39.94 | card/f-324dundas-p01.webp 13.49 High, card/cs-nbs-w1.webp 9.85 High, card/cs-nbs-g-stat.webp 9.75 High, card/holding-desktop.webp 6.84 High |
| 1920x950 | p8799 | 15 | 174.86 | card/f-324dundas-p01.webp 13.49 High, card/f-1270central-p01.webp 13.42 High, card/f-401logan-p01.webp 17.34 High, card/cs-nbs-w1.webp 9.85 High, card/cs-ltv-open.webp 5.29 High, card/cs-nbs-g-stat.webp 9.75 High, card/cs-ltv-title.webp 7.79 High, card/holding-desktop.webp 6.84 High, card/l-1270central-p1.webp 15.24 High, card/l-401logan.webp 14.95 High, card/l-401partner.webp 13.32 High, card/cs-nbs-t1.webp 6.27 High, card/cs-spa-web.webp 15.50 High, card/l-2198third.webp 14.75 High, card/l-crossargus.webp 11.05 High |
| 1440x900 | p8791 | 11 | 116.22 | card/f-324dundas-p01.webp 13.49 High, card/f-1270central-p01.webp 13.42 High, card/cs-nbs-w1.webp 9.85 High, card/cs-ltv-open.webp 5.29 High, card/cs-nbs-g-stat.webp 9.75 High, card/cs-ltv-title.webp 7.79 High, card/holding-desktop.webp 6.84 High, card/l-1270central-p1.webp 15.24 High, card/l-401logan.webp 14.95 High, card/l-401partner.webp 13.32 High, card/cs-nbs-t1.webp 6.27 High |
| 412x730 | p8791 | 4 | 39.94 | card/f-324dundas-p01.webp 13.49 High, card/cs-nbs-w1.webp 9.85 High, card/cs-nbs-g-stat.webp 9.75 High, card/holding-desktop.webp 6.84 High |
| 1920x950 | p8791 | 15 | 174.86 | card/f-324dundas-p01.webp 13.49 High, card/f-1270central-p01.webp 13.42 High, card/f-401logan-p01.webp 17.34 High, card/cs-nbs-w1.webp 9.85 High, card/cs-ltv-open.webp 5.29 High, card/cs-nbs-g-stat.webp 9.75 High, card/cs-ltv-title.webp 7.79 High, card/holding-desktop.webp 6.84 High, card/l-1270central-p1.webp 15.24 High, card/l-401logan.webp 14.95 High, card/l-401partner.webp 13.32 High, card/cs-nbs-t1.webp 6.27 High, card/cs-spa-web.webp 15.50 High, card/l-2198third.webp 14.75 High, card/l-crossargus.webp 11.05 High |

No load may request pieces or YouTube. Exact load requests/signpost text: [out/first-view.json](/home/user/work-build/runs/p4b/out/first-view.json). Requests/arrivals/waiting summaries:
- requests-8791-0.log: 1440x900 hold 0 | pictures asked for: 44 | first view 11: {"High":11}, asked -9 to -8 ms after the chart, last arrived 27 | others 33: {"Low":33}, asked 41 to 44 ms after the chart | FAILS 0 | 412x730 hold 0 | pictures asked for: 44 | first view 4: {"High":4}, asked -7 to -6 ms after the chart, last arrived 8 | others 40: {"Low":40}, asked 18 to 20 ms after the chart | FAILS 0 | 1920x950 hold 0 | pictures asked for: 44 | first view 15: {"High":15}, asked -8 to -7 ms after the chart, last arrived 29 | others 29: {"Low":29}, asked 56 to 58 ms after the chart | FAILS 0.
- requests-8791-1200.log: 1440x900 hold 1200 | pictures asked for: 44 | first view 11: {"High":11}, asked -9 to -8 ms after the chart, last arrived 1222 | others 33: {"Low":33}, asked 792 to 793 ms after the chart | FAILS 0 | 412x730 hold 1200 | pictures asked for: 44 | first view 4: {"High":4}, asked -7 to -6 ms after the chart, last arrived 1208 | others 40: {"Low":40}, asked 794 to 797 ms after the chart | FAILS 0 | 1920x950 hold 1200 | pictures asked for: 44 | first view 15: {"High":15}, asked -8 to -7 ms after the chart, last arrived 1218 | others 29: {"Low":29}, asked 793 to 796 ms after the chart | FAILS 0.
- requests-8799-0.log: 1440x900 hold 0 | pictures asked for: 44 | first view 11: {"High":11}, asked -8 to -7 ms after the chart, last arrived 27 | others 33: {"Low":33}, asked 43 to 45 ms after the chart | FAILS 0 | 412x730 hold 0 | pictures asked for: 44 | first view 4: {"High":4}, asked -7 to -7 ms after the chart, last arrived 6 | others 40: {"Low":40}, asked 17 to 21 ms after the chart | FAILS 0 | 1920x950 hold 0 | pictures asked for: 44 | first view 15: {"High":15}, asked -7 to -6 ms after the chart, last arrived 30 | others 29: {"Low":29}, asked 51 to 53 ms after the chart | FAILS 0.
- requests-8799-1200.log: 1440x900 hold 1200 | pictures asked for: 44 | first view 11: {"High":11}, asked -8 to -7 ms after the chart, last arrived 1217 | others 33: {"Low":33}, asked 793 to 795 ms after the chart | FAILS 0 | 412x730 hold 1200 | pictures asked for: 44 | first view 4: {"High":4}, asked -6 to -6 ms after the chart, last arrived 1207 | others 40: {"Low":40}, asked 794 to 797 ms after the chart | FAILS 0 | 1920x950 hold 1200 | pictures asked for: 44 | first view 15: {"High":15}, asked -8 to -7 ms after the chart, last arrived 1220 | others 29: {"Low":29}, asked 792 to 794 ms after the chart | FAILS 0.
Part4b requested the first-view weight/priority subset of check5. Arrival, waiting and load-task probes were not repeated; their Part4 results remain below in the unchanged report.

### Labels, errors and limits

Neither Credential marker in media-real or the whole dist, including pieces and cards. 555 WebPs checked for allowed chunks; six MP4s checked for no uuid boxes, and packed full files byte-match media-real. [out/static.json](/home/user/work-build/runs/p4b/out/static.json).

{"pageErrors": 2640, "consoleErrors": 16, "afterRestartErrors": 0, "groups": [{"type": "pageerror", "url": "http://127.0.0.1:8798/open-me.html#video/cs-lennietv-1", "message": "Cannot read properties of null (reading 'ms')", "count": 1330}, {"type": "pageerror", "url": "http://127.0.0.1:8799/open-me.html#video/cs-lennietv-1", "message": "Cannot read properties of null (reading 'ms')", "count": 1310}, {"type": "console", "url": "http://127.0.0.1:8791/open-me.html#video", "message": "Failed to load resource: net::ERR_CONNECTION_REFUSED", "count": 4}, {"type": "console", "url": "http://127.0.0.1:8791/open-me.html#motion", "message": "Failed to load resource: net::ERR_CONNECTION_REFUSED", "count": 6}, {"type": "console", "url": "http://127.0.0.1:8791/open-me.html#screen", "message": "Failed to load resource: net::ERR_CONNECTION_REFUSED", "count": 6}], "abortedOutside": {"https://www.youtube-nocookie.com/embed/M8UT-LS7ILI?autoplay=1&rel=0&playsinline=1": 86}}

Error check: the initial server-stop phase failed with 16 connection-refused console errors. The 2640 page errors are the deliberate old-build null.ms reproductions. After recovery, every completed final-source browser run has zero page/console errors. The aborted outside address and count are named above.

All outside attempts were aborted and logged. Baseline null.ms errors are deliberate reproductions of the reviewed defect. Initial server-stop results are retained under P/out/initial-server-stop: the phone sweep was incomplete, live recorded12 connection-refused failures, and the first overlap run was terminated after35 completed new trials (before the final40-trial rerun). They are not passes. The initial low-group log also printed one failure at360x560 before aborting; it did not save a message/JSON for that cell. The final complete rerun is reported above.

Initial cropped-card selection also changed two secondary pictures; the static assertion caught it. The rule was restricted to the road lead picture. Initial 292-side road measurements are preserved as out/initial-cards.json. Queued, unstarted quiet drivers were interrupted to restore the original four-shard non-timing workflow and inspect the frame comparisons. No test assertions were removed.

No git, installs, reviewer agents, publication or reached outside network. The first foreground server session ended143; a detached launch did not survive its command, so the server was restarted in a separate persistent terminal session. Reference servers stayed running. All scratch/profile files remained under P.

Remaining: Outside-resize loaf task flags above50 ms remain in the diagnostics. The broader all-road contain-card density goal conflicts with keeping other files byte-identical; those files were left unchanged. The cross-return fixture cannot exercise hidden chart controls in both builds at 320x480, 800x260. Different-data cross-return label boxes change with the approved titles and existing fitted-font policy. Strict unmodified-p8799 turn-frame comparisons differ with the approved title-driven Motion layout; the original and controlled results are retained.

---

# Part 4

Status: Part 4 implemented, with failed checks. New data clips four Next labels at 360x640 and exposes one additional stacked side-mark cell. Two of five desktop loads exceed 100 ms; an earlier resize/Back error remains unresolved. Person review is pending.

Built from 2026-12-05 00:45:52 UTC. Report written Sat Dec  5 02:18:17 UTC 2026. The current pack is served at http://127.0.0.1:8791/open-me.html. The comparison build, tagged p8798, remains on port 8798. Nothing was published.

Commands below use R = /home/user/dangroove.github.io/design/work, P = /home/user/work-build/runs/p4, G = /home/user/work-build/gate, and M = /home/user/work-build/media-real. Scratch files, browser profiles and TMPDIR are under P. Browser runs use `NODE_OPTIONS=--require=P/guard.cjs`; every request outside 127.0.0.1 is aborted and logged. Exact argument arrays, working directories, dates and exits are in [commands.jsonl](/home/user/work-build/runs/p4/commands.jsonl) and [exits.jsonl](/home/user/work-build/runs/p4/exits.jsonl). A zero process exit is not treated as a gate pass.

The exact label scans use `com.anthropic.claude.provided` and `jumdc2pa`. The documented bare c2pa/jumd occurrences in the mel and cs-spa-web inputs are advisory notes, not Credential detections. No labelled source was stripped or re-encoded.

## What changed

`tools/media.py` and `tools/shots.mjs` build all media from the read-only manifest and the page copy. Inputs are checked whole before output is cleared. The build contains 185 WebP pictures and 6 H.264 clips. `tools/apply-picks.py` applies the approved data edits, removes dropped/held parts and unused records, adds the new parts/job/words, rebuilds books, and copies dimensions from the new index. Existing key order and two-space formatting are preserved; 135 surviving dimension keys stay in place and 50 new ones follow. Reapplying to the saved original data or the final data gives identical bytes.

All ten kept flyers now contain every PDF page; counters sum printed spans. The booklet remains nine pictures, five views and 56 printed pages. A boundary focus defect was reproduced on p8798: ArrowLeft after the last view stepped to another piece because Next lost focus when disabled. The page controls now keep focus on the enabled direction.

The five listing players are created only after Play, with the specified no-cookie URL, title, permissions and default referrer policy. School clips use the existing muted looping player. The new `holding-1` has desktop and phone objects, lazy live frames at their specified CSS view sizes, a ready/two-frame handoff, a six-second fallback, frame focus and inner Escape handling. Leaving removes frames before waiting for pictures; flight copies exclude them. Pointer capture keeps an outside-frame swipe together, and closing pieces reject another Play/Try it press.

The holding copy has only the required HTML and script edits. Six unchanged support files were byte-verified. Packing clears media and pieces, copies the page beside the HTML, reads its copied font and generates cards. The server has the required CSS/JS/SVG/font/text types. `winds.js`, `winds.css`, `paper.js`, `address.js` and `start.js` match p8798; [out/motion-equality.json](/home/user/work-build/runs/p4/out/motion-equality.json) records the comparison. Layout and motion rules were not edited.

Rebuild commands, from R:

```sh
TMPDIR=/home/user/work-build/runs/p4/tmp python3 tools/media.py --out /home/user/work-build/media-real
python3 tools/apply-picks.py --input /home/user/work-build/runs/p4/data-before.json --books
node tools/pack.mjs --media /home/user/work-build/media-real --make-cards
node tools/serve.mjs --dist dist --port 8791
```

## Data and books

Jobs: 41 to 31. Parts: 61 to 49. Six case studies remain. Both held jobs and the unticked parts are absent. Xd remains because a kept part uses it. New words are marked as drafts. No quoted rationale from the private picks was put into the data.

| Road | Before | After | Full kinds before | Full kinds after |
| --- | ---: | ---: | --- | --- |
| Print | 31 | 21 | 21 flyers, 4 boards, 2 posters, 2 marks, 1 booklet, 1 report | 11 flyers, 4 boards, 2 posters, 2 marks, 1 booklet, 1 report |
| Video | 7 | 7 | 5 videos, 1 phone screen, 1 TV | 5 videos, 1 phone screen, 1 TV |
| Motion | 7 | 7 | 5 videos, 1 phone screen, 1 TV | 5 videos, 1 phone screen, 1 TV |
| Screen | 16 | 14 | 9 posts, 4 web pages, 1 email, 1 board, 1 phone screen | 6 posts, 5 web pages, 1 email, 1 board, 1 phone screen |

The signposts derive these counts and kinds, and shorten the displayed kinds by available room. Actual signpost text per measured size is included in [out/first-view.json](/home/user/work-build/runs/p4/out/first-view.json). Road stops and other-road buttons continue to come from the parts.

| Part | PDF pictures | Views | Printed pages | Model |
| --- | ---: | ---: | ---: | --- |
| 324dundas-1 | 12 | 12 | 22 | booklet, spreads |
| 1270central-1 | 9 | 9 | 16 | booklet, spreads |
| 401logan-1 | 17 | 17 | 17 | sheets |
| 2198third-1 | 14 | 14 | 26 | booklet, spreads |
| 1york-1 | 6 | 6 | 6 | sheets |
| crossargus-1 | 11 | 11 | 11 | sheets |
| 300geary-1 | 19 | 19 | 19 | sheets |
| 1king-1 | 11 | 11 | 20 | booklet, spreads |
| 1352tonolli-1 | 9 | 9 | 16 | booklet, spreads |
| 530richmond-1 | 16 | 9 | 16 | booklet, facing pages |
| melanoma-1 | 9 | 5 | 56 | booklet, facing pages |

## Checks, commands and results

| Check | Command entry points | Result |
| --- | --- | --- |
| 1. Reproducibility | `python3 tools/media.py --out M` twice; `python3 P/hashes.py P/sha256-runN.json` | PASS: all 192 names, byte lengths and SHA-256 values match. 185 pictures + 6 clips + index. Successful logs: media-run1c.log and media-run2.log; initial failed attempts are recorded below. |
| 2. Labels and containers | `python3 P/check-data.py`; `python3 P/check-packed-chunks.py`; `python3 P/negative.py` | PASS: neither marker in M or any packed file, including pieces. All 370 packed WebPs have only allowed chunks; generated MP4s have no uuid box. Both synthetic markers and the unsafe output-root negative test are refused before output. |
| 3. Data | `python3 tools/apply-picks.py --input P/data-before.json --books`; `python3 P/check-data.py` | PASS: every made picture is used, every used picture is indexed, pictureSizes values equal the new index, and packed media/cards contain exactly the used files. Counts, key order, reapplication and book table pass. |
| 4. Gate | `python3 P/run-check4.py`; `python3 P/complete-layout.py`; quiet `timeout 300 node G/gate-input.mjs <base> <out>` retries on both builds below | FAILED: raw old-data expectations, actual new title clipping, one new side-mark cell, known turn tags and the E case are separated below. Supplemental copies change only expected counts/years, retaining assertions. |
| 5. First second | `python3 P/run-check5.py` | FAILED task budget: two of five current desktop loads exceed 100 ms. Arrival, request and waiting assertions pass. Arrival: both sizes, holds 0/1200. Requests: 1440x900, 412x730, 1920x950, holds 0/1200. Waiting: both sizes, hold 5000, with a supplemental real-gallery fixture. Five quiet long-task loads per size/build are retained below. |
| 6. Flyers | `node P/flyers.mjs`; `node P/flyers-resume.mjs` | PASS: 22 cells, both flyers at all eleven required sizes, every view there/back by stepper and keys; real touch swipes at all phone/sideways sizes. First nine cells used a driven clock; the remaining 13 used real time after the reader stalled. Last pictures and all counter texts are recorded. |
| 7. Listing players | `node P/youtube.mjs`; `node P/extra-players.mjs`; `node P/closing-touch.mjs` | Final full matrix FAILS 0. 96 cases: exact address/title/permissions/default policy, focus, box within 1 px, zero request before press, synchronous removal and next-frame absence, no iframe in a flight. Resize, round Back, native address to another piece and physical touch are supplemental. Actual YouTube playback was not attempted; all five addresses were aborted. |
| 8. Live page | `node P/live.mjs`; `node P/live-fallback.mjs`; `node P/extra-players.mjs`; `node P/closing-touch.mjs`; `python3 P/casts.py` | Final matrix FAILS 0; fallback FAILS 0; supplemental contracts FAILS 0; closing/touch FAILS 0. Both views, three sizes, normal/reduced motion; exact inner viewport, box, same frame on resize, Tab, Escape, drag/unhook, toggle, no storage key and no early pieces request. Presented frames around swaps retain nonblank content. |
| 9. School clips | `node P/schools.mjs`; `python3 P/clip-diff.py`; `python3 P/clip-metadata.py` | PASS: each starts on a press, muted and looped. Source dimensions/frame rates preserved, high/yuv420p, limited BT.709 tags, no audio. RGB differences below. |
| 10. Pictures | `node P/pictures.mjs`; `python3 P/compare-pictures.py` | PASS for page/crop/completeness, with named differences below. 112 screenshots: 47 shared cards, 2 new cards and the requested opened comparisons. Technical comparison is not person approval. |
| 11. Sizes | `python3 P/check-data.py`; `node P/first-view.mjs` | Counts and bytes below, including first-view names, weights and browser priorities. |
| 12. Errors | `P/guard.cjs` in every browser command; final event audit | FAILED in the earlier overlap attempt: 3066 repeated null.ms page errors. No console errors or later unexpected errors in the final-pack matrices/quiet overlap repetitions; all earlier errors remain in the audit. |
| 13. A person looks | External review, as requested | PENDING. No agent sign-off substitutes for it. First-look priorities are at the end. |

Details are in [out/data-release.log](/home/user/work-build/runs/p4/out/data-release.log), [out/negative.json](/home/user/work-build/runs/p4/out/negative.json), [out/packed-chunks.json](/home/user/work-build/runs/p4/out/packed-chunks.json), [out/flyers-final.json](/home/user/work-build/runs/p4/out/flyers-final.json), [out/youtube.json](/home/user/work-build/runs/p4/out/youtube.json), [out/live.json](/home/user/work-build/runs/p4/out/live.json), [out/extra-players.json](/home/user/work-build/runs/p4/out/extra-players.json) and [out/closing-touch.json](/home/user/work-build/runs/p4/out/closing-touch.json).

### Gate failures and p8798 comparison

The mandated gate files were left untouched. Their fixed LEN values are 31/7/7/16 and their old Motion year line omits 2021. The raw current run therefore reports correct new counts as failures. Copies under P/data-gate replace only those expected counts/year lines and runner paths, using 21/7/7/14. They preserve every layout/open assertion. Both raw and supplemental results remain available.

| Group | Current failures | p8798 failures | Interpretation |
| --- | ---: | ---: | --- |
| Raw layout, eleven sizes | 65 | 0 | A1 more 22, walk 22, C4 years 11, Q Print 3, Q Screen 3, C2 pill 4 |
| Data-aware layout, eleven sizes | 4 | 0 | C2 pill 4 |
| Data-aware open, 49 parts at four sizes | 4 | 0 | C2 pill 4 |
| Raw crossroads sweep, 433 cells | 988 | 1 | A1 more 866, Q Print 60, Q Screen 60, A1 form 2 |
| Data-aware crossroads sweep | 2 | 1 | A1 form 2 |
| Raw phone sweep, eight groups | 784 | 2 | A1 more 452, Q Print 165, Q Screen 165, C2 pill 2 |
| Data-aware phone sweep | 2 | 2 | C2 pill 2 |
| Stepped turn, both sizes/all roads | 8 | 8 | name over 4, name over fading 4 |

- New, visible: four C2 pill cells at 360x640, Print 17/18 and Motion 3/4. The approved next titles for magdalena and imaginable take three lines (152x42 in a 152x41 clip). The same parts pass on p8798 with their older shorter titles. Open-360 reports the same four cells; other open sizes pass. No title was shortened and no font/pill layout changed to conceal this failure.
- Crossroads A1 form at 1260x1000 is inherited. At 1520x1000 it is new: the side marks stay stacked although a 64 px row fits (77 px on Video, 65.4 px on Screen). The new Screen stop geometry/counts expose this unchanged layout decision. It remains unresolved because Part 4 freezes layout.
- The narrow 320x568 Video/Motion C2 pill cells remain inherited.

- Stepped turn: 8 name-over/name-over-fading reports; 8 match p8798 by size/road/direction/tag. No new speed/opacity tag is claimed as passing if the gate reported it.

- E p8791: 1 failing cases. 1440x900 Screen/other20: B1 e: no hand-over (signpost to heading) seen; B1 e letters: no hand-over (signpost to heading) seen

- E p8798: 1 failing cases. 1440x900 Screen/other20: B1 e: no hand-over (signpost to heading) seen; B1 e letters: no hand-over (signpost to heading) seen

Both builds report the same desktop Screen/other20 case at frame 13 of 64: the Print control has opacity 0.48 and pointer-events none, so the input is inert and no hand-over occurs. The fixture presses an inert control and expects a hand-over. This same-cell report is inherited; it is not a new data or motion regression. Exact same-cell comparisons, all raw messages and classifications are in [out/failure-audit.json](/home/user/work-build/runs/p4/out/failure-audit.json).

The original gate-all attempt was interrupted; the final bounded attempt reached exit 124 with input stuck in the CDP wheel-glide group. Raw open exits early after the new Print end because it expects 31 parts; the supplemental open run covers all 49. The original full layout was separately completed without that timeout. Quiet input repeats and the resize/Back investigation:

- input-quiet-p8798.log: exit 0; FAILS 0; [out/input-quiet-p8798.log](/home/user/work-build/runs/p4/out/input-quiet-p8798.log).
- input-quiet-p8791.log: exit 0; FAILS 1; [out/input-quiet-p8791.log](/home/user/work-build/runs/p4/out/input-quiet-p8791.log).
- resize-back.log: exit 0; ]; [out/resize-back.log](/home/user/work-build/runs/p4/out/resize-back.log).

Resize/Back quiet repetitions: p8798 5 trials, 0 idle errors, p8791 5 trials, 0 idle errors. The earlier overlapping resize/Back timeout remains recorded even if it did not recur.


The quiet input comparison reports p8798 FAILS0 and current FAILS1: the six-drag fixture starts at Print11, and 2+2+2+2+1 reaches the new end20, so the final0 is correct. This is an old-fixture/data-length mismatch. The raw gates still report failures; this is not an all-gates pass. Where the new data cannot satisfy the frozen layout, the fix is left out and the failure is reported.

### First second and size measurements

No load may request pieces or YouTube. Every first-view file below is the exact path requested by the browser; KiB means bytes/1024. p8798 has WK_CARDS=[] and requests full files, whereas the prescribed current --make-cards pack activates the existing 292-long card path. This explains both the weight reduction and softer long-page thumbnails.

| Size | Build | Picture count | KiB | Files and initial priorities |
| --- | --- | ---: | ---: | --- |
| 1440x900 | p8798 | 10 | 1532.1 | `f-324dundas-p01.webp` 155.5 High, `f-1270central-p01.webp` 147.5 High, `cs-nbs-w1.webp` 105.8 High, `cs-ltv-open.webp` 56.4 High, `cs-nbs-g-stat.webp` 198.0 High, `l-324dundas-p1.webp` 125.0 High, `l-1270central-p1.webp` 121.3 High, `l-401logan.webp` 259.5 High, `l-401partner.webp` 121.8 High, `cs-nbs-t1.webp` 241.2 High |
| 412x730 | p8798 | 4 | 584.4 | `f-324dundas-p01.webp` 155.5 High, `cs-nbs-w1.webp` 105.8 High, `cs-nbs-g-stat.webp` 198.0 High, `l-324dundas-p1.webp` 125.0 High |
| 1920x950 | p8798 | 15 | 2716.1 | `f-324dundas-p01.webp` 155.5 High, `f-1270central-p01.webp` 147.5 High, `f-401logan-p01.webp` 165.4 High, `cs-nbs-w1.webp` 105.8 High, `cs-ltv-open.webp` 56.4 High, `cs-nbs-g-stat.webp` 198.0 High, `cs-mtm-final.webp` 117.7 High, `l-324dundas-p1.webp` 125.0 High, `l-1270central-p1.webp` 121.3 High, `l-401logan.webp` 259.5 High, `l-401partner.webp` 121.8 High, `cs-nbs-t1.webp` 241.2 High, `cs-spa-web.webp` 475.2 High, `l-2198third.webp` 218.1 High, `l-365bloor.webp` 207.7 High |
| 1440x900 | p8791 | 11 | 116.2 | `card/f-324dundas-p01.webp` 13.5 High, `card/f-1270central-p01.webp` 13.4 High, `card/cs-nbs-w1.webp` 9.8 High, `card/cs-ltv-open.webp` 5.3 High, `card/cs-nbs-g-stat.webp` 9.8 High, `card/cs-ltv-title.webp` 7.8 High, `card/holding-desktop.webp` 6.8 High, `card/l-1270central-p1.webp` 15.2 High, `card/l-401logan.webp` 14.9 High, `card/l-401partner.webp` 13.3 High, `card/cs-nbs-t1.webp` 6.3 High |
| 412x730 | p8791 | 4 | 39.9 | `card/f-324dundas-p01.webp` 13.5 High, `card/cs-nbs-w1.webp` 9.8 High, `card/cs-nbs-g-stat.webp` 9.8 High, `card/holding-desktop.webp` 6.8 High |
| 1920x950 | p8791 | 15 | 174.9 | `card/f-324dundas-p01.webp` 13.5 High, `card/f-1270central-p01.webp` 13.4 High, `card/f-401logan-p01.webp` 17.3 High, `card/cs-nbs-w1.webp` 9.8 High, `card/cs-ltv-open.webp` 5.3 High, `card/cs-nbs-g-stat.webp` 9.8 High, `card/cs-ltv-title.webp` 7.8 High, `card/holding-desktop.webp` 6.8 High, `card/l-1270central-p1.webp` 15.2 High, `card/l-401logan.webp` 14.9 High, `card/l-401partner.webp` 13.3 High, `card/cs-nbs-t1.webp` 6.3 High, `card/cs-spa-web.webp` 15.5 High, `card/l-2198third.webp` 14.8 High, `card/l-crossargus.webp` 11.1 High |

| Size | Build | Longest tasks in five quiet loads (ms) | Median | Worst |
| --- | --- | --- | ---: | ---: |
| 1440x900 | p8798 | 81, 88, 82, 86, 81 | 82 | 88 |
| 1440x900 | p8791 | 119, 84, 107, 80, 81 | 84 | 119 |
| 412x730 | p8798 | 91, 66, 70, 65, 74 | 70 | 91 |
| 412x730 | p8791 | 74, 68, 63, 66, 62 | 66 | 74 |

The 100 ms load-task budget is missed in two of five current desktop loads (119 and 107 ms). Current desktop median84 ms is 2 ms above p8798 median82; phone median66 is 4 ms below p8798 median70, with all current phone loads at or below74 ms. These are the original quiet samples, not replaced with a better repeat.


Probe results (printed FAILS, not merely exit status):

- `arrive-8791-1440x900-0.log`: 1440x900 hold 0 | chart shown 147 ms, ready 471, idle 535 (58 ms), 88 frames, view cross | first view 11 objects (11 in time, 0 late): pictures 174 to 174 ms, fades start 238 to 238, end 506 to 506 | step 0.067 a frame (raw 0.067) | together 0.000 | seated 0.0 px | spur off 0.00 | failed pictures 0, never 0, pending 0 | FAILS 0
- `arrive-8791-1440x900-1200.log`: 1440x900 hold 1200 | chart shown 159 ms, ready 975, idle 2308 (1315 ms), 167 frames, view cross | first view 11 objects (0 in time, 11 late): pictures 1372 to 1388 ms, fades start 1405 to 1440, end 1638 to 1683 | step 0.067 a frame (raw 0.067) | together 0.000 | seated 0.0 px | spur off 0.00 | failed pictures 0, never 0, pending 0 | FAILS 0
- `arrive-8791-412x730-0.log`: 412x730 hold 0 | chart shown 164 ms, ready 461, idle 531 (68 ms), 87 frames, view cross | first view 4 objects (4 in time, 0 late): pictures 193 to 193 ms, fades start 227 to 227, end 478 to 478 | step 0.067 a frame (raw 0.067) | together 0.000 | seated 0.0 px | spur off 0.00 | failed pictures 0, never 0, pending 0 | FAILS 0
- `arrive-8791-412x730-1200.log`: 412x730 hold 1200 | chart shown 138 ms, ready 950, idle 2277 (1316 ms), 165 frames, view cross | first view 4 objects (0 in time, 4 late): pictures 1357 to 1357 ms, fades start 1390 to 1407, end 1623 to 1640 | step 0.067 a frame (raw 0.067) | together 0.000 | seated 0.0 px | spur off 0.00 | failed pictures 0, never 0, pending 0 | FAILS 0
- `arrive-8798-1440x900-0.log`: 1440x900 hold 0 | chart shown 238 ms, ready 740, idle 1560 (815 ms), 115 frames, view cross | first view 10 objects (10 in time, 0 late): pictures 268 to 285 ms, fades start 502 to 502, end 760 to 760 | step 0.067 a frame (raw 0.067) | together 0.000 | seated 0.0 px | spur off 0.00 | failed pictures 0, never 0, pending 0 | FAILS 0
- `arrive-8798-1440x900-1200.log`: 1440x900 hold 1200 | chart shown 173 ms, ready 989, idle 3104 (2106 ms), 214 frames, view cross | first view 10 objects (0 in time, 10 late): pictures 1396 to 1428 ms, fades start 1467 to 1695, end 1695 to 1931 | step 0.067 a frame (raw 0.067) | together 0.000 | seated 0.0 px | spur off 0.00 | failed pictures 0, never 0, pending 0 | FAILS 0
- `arrive-8798-412x730-0.log`: 412x730 hold 0 | chart shown 150 ms, ready 530, idle 1405 (872 ms), 112 frames, view cross | first view 4 objects (4 in time, 0 late): pictures 166 to 166 ms, fades start 285 to 285, end 516 to 516 | step 0.067 a frame (raw 0.067) | together 0.000 | seated 0.0 px | spur off 0.00 | failed pictures 0, never 0, pending 0 | FAILS 0
- `arrive-8798-412x730-1200.log`: 412x730 hold 1200 | chart shown 149 ms, ready 963, idle 3053 (2079 ms), 210 frames, view cross | first view 4 objects (0 in time, 4 late): pictures 1374 to 1374 ms, fades start 1449 to 1499, end 1683 to 1732 | step 0.085 a frame (raw 0.085) | together 0.000 | seated 0.0 px | spur off 0.00 | failed pictures 0, never 0, pending 0 | FAILS 0
- `requests-8791-0.log`: 1440x900 hold 0 | pictures asked for: 44 | first view 11: {"High":11}, asked -8 to -7 ms after the chart, last arrived 28 | others 33: {"Low":33}, asked 42 to 45 ms after the chart | FAILS 0; 412x730 hold 0 | pictures asked for: 44 | first view 4: {"High":4}, asked -6 to -6 ms after the chart, last arrived 8 | others 40: {"Low":40}, asked 20 to 23 ms after the chart | FAILS 0; 1920x950 hold 0 | pictures asked for: 44 | first view 15: {"High":15}, asked -9 to -7 ms after the chart, last arrived 28 | others 29: {"Low":29}, asked 50 to 52 ms after the chart | FAILS 0
- `requests-8791-1200.log`: 1440x900 hold 1200 | pictures asked for: 44 | first view 11: {"High":11}, asked -10 to -9 ms after the chart, last arrived 1220 | others 33: {"Low":33}, asked 790 to 792 ms after the chart | FAILS 0; 412x730 hold 1200 | pictures asked for: 44 | first view 4: {"High":4}, asked -6 to -6 ms after the chart, last arrived 1207 | others 40: {"Low":40}, asked 794 to 797 ms after the chart | FAILS 0; 1920x950 hold 1200 | pictures asked for: 44 | first view 15: {"High":15}, asked -7 to -6 ms after the chart, last arrived 1229 | others 29: {"Low":29}, asked 793 to 795 ms after the chart | FAILS 0
- `requests-8798-0.log`: 1440x900 hold 0 | pictures asked for: 55 | first view 10: {"High":10}, asked -10 to -9 ms after the chart, last arrived 29 | others 45: {"Low":45}, asked 236 to 239 ms after the chart | FAILS 0; 412x730 hold 0 | pictures asked for: 55 | first view 4: {"High":4}, asked -7 to -7 ms after the chart, last arrived 12 | others 51: {"Low":51}, asked 90 to 94 ms after the chart | FAILS 0; 1920x950 hold 0 | pictures asked for: 55 | first view 15: {"High":15}, asked -8 to -7 ms after the chart, last arrived 36 | others 40: {"Low":40}, asked 373 to 375 ms after the chart | FAILS 0
- `requests-8798-1200.log`: 1440x900 hold 1200 | pictures asked for: 55 | first view 10: {"High":10}, asked -11 to -10 ms after the chart, last arrived 1218 | others 45: {"Low":45}, asked 789 to 794 ms after the chart | FAILS 0; 412x730 hold 1200 | pictures asked for: 55 | first view 4: {"High":4}, asked -8 to -7 ms after the chart, last arrived 1210 | others 51: {"Low":51}, asked 793 to 796 ms after the chart | FAILS 0; 1920x950 hold 1200 | pictures asked for: 55 | first view 15: {"High":15}, asked -12 to -11 ms after the chart, last arrived 1228 | others 40: {"Low":40}, asked 788 to 790 ms after the chart | FAILS 0
- `waiting-8791-1440x900.log`: 1440x900 Print hold 5000 | FAILS 0
- `waiting-8791-412x730.log`: 412x730 Print hold 5000 | FAILS 0
- `waiting-8798-1440x900.log`: 1440x900 Print hold 5000 | FAILS 0
- `waiting-8798-412x730.log`: 412x730 Print hold 5000 | FAILS 0
- `waiting-gallery-8791-1440x900.log`: 1440x900 Print hold 5000 | FAILS 0
- `waiting-gallery-8791-412x730.log`: 412x730 Print hold 5000 | FAILS 0
- `waiting-gallery-8798-1440x900.log`: 1440x900 Print hold 5000 | FAILS 0
- `waiting-gallery-8798-412x730.log`: 412x730 Print hold 5000 | FAILS 0

With the new data, the unchanged waiting fixture walks six steps to a non-gallery; on p8798 that stop is a gallery. Its note is retained; the supplemental copy selects the first actual Print gallery from the data, so thumbnail frames and fades are genuinely exercised on both builds. No assertion was removed.

| Folder | Files | Bytes | Decimal MB |
| --- | ---: | ---: | ---: |
| media-real including index | 192 | 36183640 | 36.184 |
| packed media including cards | 376 | 37854703 | 37.855 |

### Flyer counter text

`300geary-1`: ["1 of 19", "2 of 19", "3 of 19", "4 of 19", "5 of 19", "6 of 19", "7 of 19", "8 of 19", "9 of 19", "10 of 19", "11 of 19", "12 of 19", "13 of 19", "14 of 19", "15 of 19", "16 of 19", "17 of 19", "18 of 19", "19 of 19"].

`2198third-1`: ["1 of 26", "2 \u00b7 3 of 26", "4 \u00b7 5 of 26", "6 \u00b7 7 of 26", "8 \u00b7 9 of 26", "10 \u00b7 11 of 26", "12 \u00b7 13 of 26", "14 \u00b7 15 of 26", "16 \u00b7 17 of 26", "18 \u00b7 19 of 26", "20 \u00b7 21 of 26", "22 \u00b7 23 of 26", "24 \u00b7 25 of 26", "26 of 26"].

`\u00b7` denotes the actual middle dot in a spread counter. Text and named pictures at every forward/back view, for every method/size, are in [out/flyers-final.json](/home/user/work-build/runs/p4/out/flyers-final.json). Last booklet view: The first 9 of 56 pages. No page/view cap was found in src; the scan is [out/page-cap-search.txt](/home/user/work-build/runs/p4/out/page-cap-search.txt).

### Live copy and school frame comparison

| Copy file | Bytes | Gzip bytes | Type |
| --- | ---: | ---: | --- |
| chain.svg | 12265 | 1283 | image/svg+xml |
| field.js | 5668 | 2163 | text/javascript; charset=utf-8 |
| fonts/OFL.txt | 4387 | 1957 | text/plain; charset=utf-8 |
| fonts/outfit-latin-wght-normal.woff2 | 32292 | 32139 | font/woff2 |
| holding.css | 14213 | 4366 | text/css; charset=utf-8 |
| holding.js | 32443 | 10254 | text/javascript; charset=utf-8 |
| index.html | 5744 | 2146 | text/html; charset=utf-8 |
| title.js | 5381 | 2152 | text/javascript; charset=utf-8 |

Copy total: 8 files, 112393 bytes, 56460 gzip bytes (sum of individual level-9 gzip streams, mtime 0). A cold press makes six local requests: index.html, holding.css, holding.js, field.js, title.js and the font. Those six total 95741 bytes, 53220 gzip bytes. chain.svg and OFL.txt are not requested by a successful press. There is no fetch before Try it.

| Still id | Time (s) | Mean absolute R/G/B difference from encoded clip frame |
| --- | ---: | --- |
| galaxy-bites-anim | 12.0 | 2.5566, 2.0553, 2.5095 |
| magdalena-anim | 9.0 | 0.1766, 0.1321, 0.3933 |
| imaginable-anim | 9.0 | 0.2106, 0.1202, 0.2189 |

The clip frame is decoded with limited BT.709 to RGB, then compared to the WebP. Playback state and all tags are in [out/schools.json](/home/user/work-build/runs/p4/out/schools.json) and [out/clip-metadata.json](/home/user/work-build/runs/p4/out/clip-metadata.json).

### Picture comparison and differences

All shared objects retain width/height within 0.1 px. Required opened views retain their crop and page. Named differences:

- `300geary-1` ends at f-300geary-p19 rather than p08; the counter becomes 19 of 19. Other flyers gain all their additional views and printed-page totals. `melanoma-1` still ends on mel-p08/p09 with the first 9 of 56 label.
- `galaxy-bites-2` and `magdalena-2` replace static logo pictures with animation frames; `imaginable-2` and `holding-1` are new. The four oldest jobs get approved titles/years/client and notes; these change card text and some ordering.
- Ten cards switch above/below the road because indices change: 2198third-1, 1york-1, crossargus-1, 1352tonolli-1, cs-lennietv-2, cs-spadina-2, galaxy-bites-2, magdalena-2, sdu-1, spill-the-beans-1. The placement rule itself is unchanged.
- `q-cover` is 1600x1068 instead of 1400x934 by the supplied recipe. `cs-hmc-cover` is 1546x2000 instead of 1545x2000, and `cs-hmc-r1` is 2000x1295 instead of 2000x1294 from Poppler rounding.
- New renders/encodes are not pixel-identical. BT.709 stills have small colour/frame differences; full opened comparisons keep the same composition. Long-page card thumbnails, particularly cs-hmc-home and nm-web-desktop, are softer than p8798 full-file cards until full media is requested. No sharpening or crop change was added.
- The new live stills and frames align; live interaction, including chain entrance/drag/unhook and theme changes, naturally changes the picture. No blank swap frame was found.

Per-id dimensions, picture names and screenshot pixel comparisons are in [out/picture-comparison.json](/home/user/work-build/runs/p4/out/picture-comparison.json). The six paired card sheets are [cards 1](/home/user/work-build/runs/p4/shots/comparisons/cards-1.png), [cards 2](/home/user/work-build/runs/p4/shots/comparisons/cards-2.png), [cards 3](/home/user/work-build/runs/p4/shots/comparisons/cards-3.png), [cards 4](/home/user/work-build/runs/p4/shots/comparisons/cards-4.png), [cards 5](/home/user/work-build/runs/p4/shots/comparisons/cards-5.png), [cards 6](/home/user/work-build/runs/p4/shots/comparisons/cards-6.png). Opened comparisons are under P/shots/comparisons, including [shots/comparisons/300geary-1-last.png](/home/user/work-build/runs/p4/shots/comparisons/300geary-1-last.png), [shots/comparisons/melanoma-1-last.png](/home/user/work-build/runs/p4/shots/comparisons/melanoma-1-last.png), [shots/comparisons/holding-1-still-desktop.png](/home/user/work-build/runs/p4/shots/comparisons/holding-1-still-desktop.png) and [shots/comparisons/holding-1-live-phone.png](/home/user/work-build/runs/p4/shots/comparisons/holding-1-live-phone.png). Raw screenshots are under P/shots/cards and P/shots/open; swap casts under P/shots/live-cast-*.

### Errors, failed attempts and run limits

{"outsideRequests": 392, "outsideAddresses": {"https://www.youtube-nocookie.com/embed/HV70gReir_U?autoplay=1&rel=0&playsinline=1": 76, "https://www.youtube-nocookie.com/embed/M8UT-LS7ILI?autoplay=1&rel=0&playsinline=1": 78, "https://www.youtube-nocookie.com/embed/f1KEeYf5Gjw?autoplay=1&rel=0&playsinline=1": 73, "https://www.youtube-nocookie.com/embed/kXU7LIztqmQ?autoplay=1&rel=0&playsinline=1": 91, "https://www.youtube-nocookie.com/embed/qRuiSGesjy4?autoplay=1&rel=0&playsinline=1": 74}, "pageErrors": 3066, "consoleErrors": 0, "expectedAbortedResourceErrors": 0, "unexpectedCount": 3066, "unexpectedGroups": [{"command": ["/home/user/work-build/runs/p4/extra-players.mjs"], "message": "Cannot read properties of null (reading 'ms')", "url": "http://127.0.0.1:8791/open-me.html?probe=3#video/cs-lennietv-1", "count": 628, "first": "2026-12-05T01:08:09.195Z", "last": "2026-12-05T01:08:35.785Z"}, {"command": ["/home/user/work-build/runs/p4/extra-players.mjs"], "message": "Cannot read properties of null (reading 'ms')", "url": "http://127.0.0.1:8791/open-me.html?probe=10#video/poyntz-1", "count": 793, "first": "2026-12-05T01:08:49.933Z", "last": "2026-12-05T01:09:04.261Z"}, {"command": ["/home/user/work-build/runs/p4/extra-players.mjs"], "message": "Cannot read properties of null (reading 'ms')", "url": "http://127.0.0.1:8791/open-me.html?probe=13#video/stanfield-1", "count": 817, "first": "2026-12-05T01:09:10.459Z", "last": "2026-12-05T01:09:25.043Z"}, {"command": ["/home/user/work-build/runs/p4/extra-players.mjs"], "message": "Cannot read properties of null (reading 'ms')", "url": "http://127.0.0.1:8791/open-me.html?probe=14#video/lawrence-1", "count": 828, "first": "2026-12-05T01:09:27.284Z", "last": "2026-12-05T01:09:42.193Z"}], "afterFinalPackUnexpected": 0}

The five aborted outside targets are the exact no-cookie embeds for stanfield-1, poyntz-1, lawrence-1, 1352tonolli-2 and addison-1. Actual playback from that host was not tested or reached. Unexpected page/console errors, if any, are included in the audit rather than hidden.

Earlier attempts are retained, not substituted with passes: initial media cleanup failed on managed mounts; initial flyer timing produced three premature-turn readings and one inherited focus-boundary failure; the first corrected clock reader later stalled after nine completed cells; the initial YouTube matrix had ten swipe failures fixed by pointer capture; the first full live attempt was interrupted after a failing first cell before its final JSON was written; the initial supplemental player probe had invalid relative URLs, a next-frame reader cancelled with its child realm, and one resize/Back idle timeout. Corrected matrices and the quiet resize/Back repeat are listed above. Logs with before/initial names preserve these results. A diagnostic attempted to print the first line of a one-line frame dump and was truncated; no result is inferred from that truncated text.

No git, installs, publication, delegation or outside network was used. The managed media root contains read-only .git/.agents/.codex/.aws mounts, which cannot be removed; the generator preserves these control mounts and clears all generated contents. Initial baseline gate source grep used its legacy default preview-source directory before subsequent calls explicitly selected current src/css. No picture or clip from /mnt/project-files was read, and no reference media was copied, converted or packed into this output. Scratch stayed under P, including browser profiles. Helper preparation overlapped media rendering; the copy/generation/data/book dependency order was retained.

New title clipping and the new side-mark cell are left unresolved under the instruction to keep layout fixed. The quiet original input retry reports one data-dependent C8 e failure: it starts its six drags at Print stop 11; 2+2+2+2+1 reaches the new last stop 20, so the sixth drag correctly moves zero. The old 31-stop data still has room and passes. The earlier concurrent input stalls remain recorded, but both quiet retries finish. Designed listing thumbnails and the two explicitly held pieces remain for Part 5.

### What a person should look at first

Start with both holding views live at 412x730 and 844x390: the still/live swap, drag, unhook, focus and theme reset. Then look at the four clipped Next labels at 360x640 and stacked side marks at 1520x1000, the last flyer pages/spreads and counters, the three school animation stills/playback, and the softer long-page card thumbnails. Also inspect Back during an in-progress resize under load: the earlier null.ms loop did not reproduce in five quiet trials per build and was not fixed by changing frozen motion code. The technical comparisons above are evidence for that review; they are not its approval.

---

# Work page, part 3

Status: Part 3e partial; clock anchor built, but the required battery comparison and real-time limits fail. Full final results are recorded below.
This is a static prototype.
Part 2's report is preserved unchanged as BUILD-p2.md. No git, install, deploy or
publish commands were run. Only local HTTP servers were used. All helper sources,
logs and artifacts explicitly created for this run are under
/home/user/work-build/runs/p3/ (P below). Early browser baselines ran before
TMPDIR was set; Playwright may have used its default /tmp for browser profiles.
All later runs set TMPDIR to P/tmp. This is a run-rule deviation, not a check pass.

## Changes

- src/core.js: shared stepper font measurement and a cached per-width answer.
  Enumerates the data's actual Head, Next, final-stop and opened-piece labels.
  Tests 14, 13, then 12 px with a batched layout read per font. A ResizeObserver
  reuses the cache; resize planning synchronizes the font before copying the chart.
  One boolean, sharedStepperLabel, disables the font-size change.
- css/base.css: three isolated blocks set the round Back's size, arrow hover
  translate and pressed scale. Each block can be removed independently. The
  reduced-motion and hover media queries disable the corresponding movement.
- src/winds.js: planned label timing, interrupted road steps, velocity carry,
  per-card ghost and safety schedules, and cooperative resize layout. Resting
  layouts and content data are unchanged. Pill geometry measurements undo its
  independent pressed scale, keeping the star and road endpoint stable on press.
- dist/: repacked with tools/pack.mjs and the existing reviewed preview media.
  No media was re-encoded or replaced.
- BUILD.md and BUILD-p2.md: this report and the unchanged prior report.

## Items, in the required work order

3.7, shared step control. P/p3-stepper.mjs first caught part 2's 12 px type,
44 px round Back, and absent hover/press movement. All 130 reachable label states
per size are exercised with real inputs, including 61 opened pieces. The
implementation picks one size per viewport and preserves the recorded pill
width, gap, bottom offset and keyboard focus ring. Four independent switches
are the font boolean and the three final CSS blocks.

3.6, resize. Baseline loaf-rs found a 101 ms task in the 3440x1300 again window.
The 1440x900 hold-0 remount probe reproduced the transient cross-back failure:
2 frames, worst 218.9 px. The viewport's CSS changed chart offsets before the
ResizeObserver's queued frame recomputed the chart; old chart coordinates were
painted at the new offset. Subsequent resizes now retain the prior seated chart,
plan in an isolated copy in 6 ms pieces, and commit geometry to the original
nodes together. Pure placement search yields every 64 candidates. The original
media nodes survive. Initial seating stays synchronous. Size deduplication
prevents ResizeObserver from canceling a continuation it then refuses to replace.
The targeted corrected remount probe has FAILS 0; targeted 3440 resize/again
windows have no task above 50 ms. Full repetitions are reported below.

3.1, pill label. The required three baseline chains each had 21 frames under .1.
The label now fades on its own 192 ms clock, switches at .04 after a <=.05
frame, and fades in immediately. A target that brings back the current text
reverses the fade from the current value. Corrected targeted chains have a
longest run of 3 frames below .1 at all three sizes. Existing crossroads/return/native-step handoffs
still change text at opacity 1: the existing chain verdict reports
that inherited tag. PART3 also requires a from-rest turn to keep its frames
and permits only 3.2/3.3 opacity changes there. I preserved that constraint, including the original .4/.6 label schedule
on a road-to-road turn from rest (which can leave the label below .1 for
16 frames), and have not claimed the from-rest text handoff satisfies 3.1; this remains a
question for review. Native steps from rest also retain the existing immediate
label update in words(); the old turn-only text-change verdict does not judge
that update. I have not claimed those updates obey the <=.05 text rule.

3.4, interrupted steps. Part 2's named phone chain had 7 empty frames against
single-step 0 (its held count was already 0, unlike the older preview's 7).
A new step during a step captures the current pose and composed alphas, then
uses the retarget planner, a 450 ms minimum and immediate crossfade. Native
steps from rest retain their original motion. Pill, round Back, Enter, keys,
wheel and a swipe during motion use the shared route. A swipe during an active
step keeps that step running until release, then retargets from the current
screen. Targeted corrected phone chains have 0 empty frames, at most 1 held,
fades <=.089, and the star on the same ring as a fresh target.

3.5, carried speed. The baseline reader caught zero first-frame displacement
against 2.7-23.6 px before forward inputs at all three targeted sizes.
Retargeting records the painted compass velocity. If its dot product with the
new path's tangent is non-negative, the first frame extrapolates that velocity
before planning. A monotone curve starts with that derivative. Rotation carries
only when translation carries and its angular sense continues. Reversals hold
the allowed first frame and restart from rest. Duration measures the actual
carried and corrected paths. A detached start pose prevents live interpolation
from changing its own start. Targeted final speed and own chain verdicts pass;
carried held counts are 0, reversal held counts 1.

3.2, arriving ghosts. Baseline readers caught 160 violating chains in the
full matrix, including 41-45 frames in the named wide example. A cached numeric
path sample finds an arrival's last obstruction to the inner line, heading,
compass words and earlier arrivals. Safe schedules wait at <=.05 and fade
monotonically. When a measured B and clearance conflict, one or more faint hints are
allowed earlier; final frame intervals are indexed below. The earlier 13/1
frame counts in the named wide development check are superseded by the final
schedule, which starts B-priority hints earlier to survive a later interruption.

This item is incomplete. Some from-rest paths leave too little fade time in
the current planner while T must remain unchanged; they retain the prior
envelope and are recorded as conflicts. Interrupted crossroads moves without
a measured single-road reference also retain the prior envelope when a strict
wait risks the minimum empty-run budget. That fallback is explicitly marked
in data-motion-notes and is an unresolved ghost-rule failure, not a pass or an
accepted B-priority exception. A final safeguard also retains the prior envelope on an interrupted turn
when the scheduled waits would exceed its measured empty-run bound, including
a later input that inherits a partly empty board. This general fallback is
an unresolved 3.2 failure, not a B-priority exception. The exact previously
failing 768x1024 chain now has 5 empty frames against B 13. Interrupted turns
with a measured reference may lengthen to leave the full fade after the last obstruction. The model and
corrected paths are checked again at that T. A learned B is carried into a
return instead of being discarded.

3.3, inside line and controls. Corrected fresh-target references first found
4 staying-card cases and 5 control cases in part 2. The planner caps a staying
card at .095 along unsafe path intervals, with 192 ms distance ramps. Text
uses composed opacity, so a parent fade cannot cause an excessive text fade.
Early/late crossings or short blinks use box-derived path corrections. The
route stays on a fixed side of the occupied control strip while bright;
interpolating two opposite safe boxes was not sufficient between samples.
Middle sections dim and release the correction while faint, avoiding the
bright clumps seen in an initial film. The travelling name is untouched.
Ring/star seats stay fixed; the spur endpoint follows its corrected card.
Ring and spur opacity keep their original schedules; only the named card
object, words and year receive the new caps. The corrected spur retains the
original minimum .25 px stub so it never acquires a zero box.
Targeted development stay/under readers were zero, with c/c2, fades and end passing.
An additional matrix fault came from a card already outside when a new
input made it a staying card. A cheap correction from its current box now
seats that first frame when the move fits a 56 px margin for the c/c2 budget;
the following plan starts from the corrected box. Compass velocity and the
travelling name are untouched. Larger initial corrections are not forced.
The exact failing chain now has stay/under 0 and its own verdict passes.
Every observed corrected path and its frame range is indexed below when
that artifact was generated; this includes cases where 3.3's path fallback changes a from-rest path.
That fallback conflicts with the blanket from-rest path-preservation sentence;
I used the specific 3.3 fallback and report the changed cells plainly.

## Verification

P/out/commands.txt contains the exact commands, printed with actual date -u
at invocation. P/out/exits.tsv contains every command's exit status. Exit 0
alone is not a gate pass; printed FAIL tags are included in the results below.
P/progress.md contains dated implementation and check milestones.

The expanded commands and exit statuses are in [commands.txt](/home/user/work-build/runs/p3/out/commands.txt)
and [exits.tsv](/home/user/work-build/runs/p3/out/exits.tsv). All commands use the
existing local servers. The stage scripts below contain the complete argument
lists and size matrices; no gate source was edited.

| Check | Command entry point | Result and part 2 comparison |
| --- | --- | --- |
| 1 | `bash P/run-check1-2.sh`, first four commands | Basics FAILS 0; 1,246 strings, 41 jobs, 61 parts and 202 dimensions unchanged; JS syntax passes; all 206 media SHA256 hashes equal the reviewed preview. |
| 2 | `bash P/run-check1-2.sh`, gate and sweep commands; corrected turn commands at the start of `P/run-check3.sh` | All layout sizes, input and 61 opened pieces at each of four sizes pass. The crossroads sweep retains part 2's 1260x1000 A1 form failure (side marks stacked although a row fits). The phone sweep retains the two part-2 320x568 C2 pill tags. Turn results and every changed cell are detailed below. |
| 3 | `bash P/run-check3.sh`, then `bash P/run-final-check3.sh` after fixes | Incomplete; unique own-verdict chains (count, failures): {'8795': (209, 14), '8791': (20, 0)}. E: 7 logs, 5 finished commands. Reader totals are below. |
| 4 | `bash P/run-check4.sh` | Finished; unique own-verdict chains (count, failures): {'8795': (52, 6), '8791': (52, 0)}. 2 logs, 2 finished commands. |
| 5 | `bash P/final-quiet-subset.sh`, press/back loops (full plan: P/run-check5-6-quiet.sh) | Partial; 2 logs, 2 finished commands press, 2 logs, 2 finished commands back, 0 logs, 0 finished commands mid. Median comparisons below. |
| 6 | `bash P/final-quiet-subset.sh`, final LoAF loop (unrun full plans: P/run-check5-6-quiet.sh and P/run-check6-rest.sh) | Partial; 2 logs, 2 finished commands LoAF (10 required), 0 logs, 0 finished commands idle (10 required), 0 logs, 0 finished commands profiler (2 required), 0 logs, 0 finished commands cross-return groups, 0 logs, 0 finished commands remount (40 required). |
| 7 | `bash P/run-check7-9.sh`, first-second stages and loads | Not run; 0 logs, 0 finished commands first-second stages, 0 logs, 0 finished commands five-load cells. |
| 8 | `bash P/run-check7-9.sh`, focus/history | Not run; 0 logs, 0 finished commands focus cells; history not run. |
| 9 | `bash P/run-check7-9.sh`, stepper/low-height sweep | Not run on the final build; stepper not run; low sweep: cross not run, Print not run. |
| 10 | `bash P/run-check10.sh` | Required film matrix not run; 0 paired sheets (10 required). The two earlier targeted hybrid sheets were inspected. |
| 11 | `bash P/run-check11.sh` | Not run; 0 crops (6 required). |

Check 2's initial runs found new B1 b failures: zero-box spurs, fixed before
the corrected pack. These gate runs preceded the final chained-motion fixes and were not
rerun on the last pack. The corrected stepped run prints FAILS 9, consisting of
5 `name over` and 4 `name over fading` cell tags, against a fresh part-2
FAILS 10 (4 and 6 respectively). It has no B1 b tag. The corrected real-time
run prints FAILS 14, including 6 `B1 c over two frames` cells and travelling-name
overlap tags. These are failures, not a clean gate. The comparison uses both
the saved part-2 results and a fresh part-2 stepped run because overlap tags
move between `shown` and `fading` with a frame's phase.

Every changed summary cell and every raw changed class/road/part is in
[turn-changed-cells-corrected.txt](/home/user/work-build/runs/p3/out/turn-changed-cells-corrected.txt).
All 16 raw cells include the expected stepper geometry/type differences.
The raw comparison also exposes the specific 3.3 path corrections and one-frame
sampling differences; it does not claim that only opacity changed. The
summary differences are reproduced in the appendix below. The maximum
corrected stepped c/c2 remains within 120 px.

[gate-failure-audit.txt](/home/user/work-build/runs/p3/out/gate-failure-audit.txt)
contains every initial and corrected gate failure with its matching part-2
cell/tag and message, including any new cell/tag. It compares the full
crossroads sweep rather than assuming matching group partitions.

The phone sweep's inherited C2 pill cases are Video -1 and Motion -1 at
320x568: "Next: Toronto's Notable Building Series", 112x42 in a 112x41 text
box. The reviewed phone pill width and minimum 12 px size leave that case
unresolved. The requested new stepper matrix starts at 360 px; no words were
shortened to hide the 320 px tags.

## Development checks and corrections

The baseline commands are the same helper invocations with port 8795 and the
baseline output paths listed here. Each new check caught its intended fault
before the corresponding implementation changed. Targeted corrected values
are development checkpoints, not substitutes for the final matrix. The final
pack additionally preserves the original non-chained label schedule; final
check 3/4 data takes precedence over earlier development measurements. Earlier unsuccessful probes
are retained as logs; [development-audit.txt](/home/user/work-build/runs/p3/development-audit.txt)
records the probe faults, failed implementations and fixes. Initial failed
outputs have not been described as passes.

| Item | Baseline evidence | Targeted corrected evidence |
| --- | --- | --- |
| 3.7 | `node P/p3-stepper.mjs http://127.0.0.1:8795/open-me.html P/out/stepper-p2-fixed.json`; all seven sizes fail shared-control checks, FAILS 892 | P/out/stepper-p3-initial.json has every label fit and round size correct. Its first pointer assertions wrongly expected horizontal phone arrows. Offline correction of that expectation gives FAILS 0 from the recorded real-pointer reads (P/out/stepper-initial-corrected-reading.txt); this is not a new final-build browser run. Check 9 states whether that ran. |
| 3.6 | `node G/r4/loaf-rs.mjs http://127.0.0.1:8795/open-me.html p2 --sizes 1440x900,1920x950,2560x1300,3440x1300`; maxima 52/80/79/101 ms, last exceeds 100 | P/out/resize-p3-fixed-loaf.txt: at 3440, no resize/again task above 50; idle pieces <=24. Full repetitions are check 6. |
| 3.6 transient | `node G/p1-probe-remount.mjs http://127.0.0.1:8795/open-me.html P/out/remount-baseline-5 1440x900 0 --frames`; cross-back fails 2 frames, 218.9 px | P/out/remount-p3-fixed.txt FAILS 0, no empty/pile; full 40 are check 6. |
| 3.1 | `bash P/run-chain.sh 8795 SIZE Screen label-baseline 'sign:Screen,word:Video@f10,esc@f10,sign:Print@f10'`, at 1440x900, 412x730, 2560x1300; `python3 P/p3-label.py ...`; all 21 under-.1 frames | P/out/label-fixed-reader.txt: 3 at all three sizes, FAILS 0. |
| 3.4 | P/out/steps-baseline-reader.txt: named phone chain 7 empty frames versus single-step 0 | P/out/steps-fixed-reader.txt: four targeted chains 0 empty, held <=1; own verdict and end pass. |
| 3.5 | P/out/speed-baseline-reader.txt: all three forward chains fail, old displacement 2.7-23.6 px then first 0 | P/out/speed-fixed-reader.txt: six chains pass, carried held 0, reversal held 1. Final matrix reader also checks angular carry and uses the stronger zero-first-displacement test on reversal. |
| 3.2 | P/out/ghost-baseline-reader-with-subtitle.txt catches named road/return faults | Earlier development reader P/out/ghost-final-reader-with-subtitle.txt reported 13/1 B-priority frames; superseded by the indexed partial-matrix intervals below. Not a final pass. |
| 3.3 | P/out/safety-confirm-stay-8795.txt FAILS 4 and safety-confirm-under-8795.txt FAILS 5, using fresh target references | Targeted development staying/control readers are 0; final matrix, path intervals and films are reported with checks 3/4/10. |

## Questions and limits

- From-rest label handoffs: 3.1 says text changes only at <=.05, while the
  blanket rule preserves from-rest frames and allows only 3.2/3.3 opacity
  changes. Existing from-rest handoffs remain immediate and print their
  inherited text-change tag. Road-to-road turns from rest retain the original .4/.6 label schedule
  (including inherited 16-frame waits). Native steps from rest also retain
  their immediate label update; the old
  turn-only text-change verdict does not judge it. This piece is left
  unresolved for review.
- 3.3 explicitly allows a box-derived path correction for early/late/blink
  cases; the blanket rule and stepped-turn check permit only opacity changes
  from rest. The specific fallback was applied, and all visible path cases
  and changed cells are disclosed rather than called identical.
- The stepper changes necessarily alter label and round-Back boxes, while
  the stepped-turn and cross-return wording allows only opacity differences.
  Those literal equality requirements conflict with 3.7; changed boxes are
  disclosed, not filtered out of the raw comparison.
- B wins over ghost clearance in the named wide cases. Ghost-only failures
  for those precise frames are exceptions under 3.2, not zero results.
- No real-original media replacement, header/case-study linking, YouTube
  playback change, word change, publishing or deployment was attempted.

Development baseline command details (P and G as defined above):

```
bash P/run-chain.sh 8795 412x730 Screen steps-baseline 'go,down;go,down,pill@f12,down@f12'
python3 P/p3-steps.py P/out/steps-baseline-8795/*.json
# Speed: each SIZE in 1440x900,412x730,2560x1300
bash P/run-chain.sh 8795 SIZE Screen speed-baseline 'sign:Screen,word:Video@f10,word:Motion@f20;sign:Screen,esc@50'
python3 P/p3-speed.py P/out/speed-baseline-8795/*.json
# Ghost: each SIZE in 2560x1300,3440x1300
bash P/run-chain.sh 8795 SIZE Screen ghost-baseline 'go,down,down@f28,down@f28;go,esc'
python3 P/p3-ghost.py P/out/ghost-baseline-8795/*.json
# Staying/control: fresh target references, before the 3.3 edit
bash P/run-chain.sh 8795 1024x768 Screen safety-confirm 'go,word:Video,word:Motion@f34;sign:Print'
bash P/run-chain.sh 8795 1440x900 Screen safety-confirm 'go,esc'
bash P/run-chain.sh 8795 2560x1300 Screen safety-confirm 'go,esc;go,word:Video,word:Motion@f34'
bash P/run-chain.sh 8795 412x730 Screen safety-confirm 'sign:Screen,esc@50'
python3 P/p3-stay.py P/out/safety-confirm-8795/*.json
python3 P/p3-under.py P/out/safety-confirm-8795/*.json
```

Final-pack angular boundary check: `bash P/angular-boundary.sh`, with
`sign:Screen,word:Print@75` at 1440x900, part 2 first. Part 2's centre moved
0 after 11.239 px and angle 0 after -3.8794 degrees, with held 1. The final
pack moved 11.231 px and -3.8793 degrees on the first frame, held 0; own
verdict/end pass. [Current reader](/home/user/work-build/runs/p3/out/angular-boundary-reader-8791.txt),
[part 2 reader](/home/user/work-build/runs/p3/out/angular-boundary-reader-8795.txt).

The steps reader was later strengthened to compare each size/road with a
measured single step, rather than assuming a phone bound of zero. The speed
reader was later strengthened to check carried held count and angular speed.
These changes and the heading-subtitle addition run on part 2 first in the
full matrix. All checks use real inputs; page evaluations only read state.
The endpoint-reference cache is keyed by the packed source hash and viewport;
its states are first reached through the original real-input route. This
reuses reference values, not the chain's observed frames or verdict.


Final matrix corrections and remaining gaps:

`bash P/matrix-fix-targets.sh` first showed that the initial return-B fix was
insufficient. `bash P/matrix-fix2-targets.sh` then reran five exact chains on
the last pack. All five own verdicts pass; label, speed, stay and under readers
print FAILS 0, and overlap prints ENVELOPE 0 and FADES BACK 0. Ghost prints
FAILS 2 and is not claimed as solved. Logs are P/out/matrix-fixed2-8791/ and
P/out/matrix-fix2-*-reader.txt. The prior broad final-build run is preserved in
[P/out/matrix-v1/](/home/user/work-build/runs/p3/out/matrix-v1), with its
[failure comparison](/home/user/work-build/runs/p3/out/matrix-v1-failure-comparison.txt).
Its results are not substituted for final-build repetitions.

The staying failure was `sign:R,esc@30,sign:R@30` on Print at 1440x900:
Screen#3 was already outside at the first held frame. The current-box correction
removes that frame; the subsequent plan begins at its corrected box. The B
failure was `go,down,down@15,esc@30` at 1920x950: 23 empty frames against 13.
After carrying the reference into returns and starting the one-card hint
earlier, its exact rerun passes. The phone label chain also regressed to 24
empty frames under strict waits; preserving the prior envelope when no
reference has been measured removes that B regression, while leaving 3.2
explicitly incomplete in that case.

Final hand-back correction:

The final partial E matrix found a new 3 px B1(e) hand-back jump on Print,
including esc10/25/50/75/90 at 1920x950 and 2560x1300. Part 2 has no E
failure. A read-only trace showed the saved sign had an explicit inline
translate:none, while the retarget endpoint applied a -3 px hover lift.
The endpoint now respects that saved inline value; a genuinely CSS-controlled
sign still uses its hover lift. Failed logs are P/out/handoff-corrected-*.txt
and the partial P/out/chains/e-8791-*.txt. A prior attempted measurement fix
also introduced ReferenceError: signBase is not defined in idle prepareTurn;
that was removed before the endpoint fix. P/out/handoff-*.txt preserves it.
The final focused rerun uses the unchanged gate/r4/e-check.mjs, at 1440x900,
1920x950 and 2560x1300, Print plain/esc10/esc25/esc50. Each prints FAILS 0;
logs are P/out/handoff-final-*.txt. This is 12 focused cases, not a completed
five-size E matrix. The broad partial dumps and gate turn comparisons were
captured before this final hand-back change and are not final-build reruns.

The exact final hand-back commands, earlier failed variants, and all other
commands are in P/out/commands.txt. These final focused passes do not replace
the failed partial E matrix in the failure comparison.

Final static rerun after the last pack: P/out/final-basics.txt FAILS 0;
P/out/final-data.txt FAILS 0 (1246 strings, 41 jobs, 61 parts, 202 dimensions);
P/out/final-syntax.txt exit 0; P/out/final-assets.txt 206 files, FAILS 0.
BUILD-p2.md SHA-256 remains
7c89d2e5c3170f38fba16f6eb1bc8bfdbbabb408b719ab7f9c6a95811d2e6d23.

Partial-dump reader failures on the latest broad subset (before the final
hand-back fix): ENVELOPE 0, FADES BACK 1. The fade-back is on
`sign:R,esc@30,sign:R@30`, Screen at 2560x1300: Screen#3 card text .99 to .96
at f+83. Label FAILS 1: `go,word:Video,word:Motion@60`, Screen at 3440x1300,
27 frames below .1. Ghost FAILS 6 on this subset; its per-input ranges are
indexed below. Stay/under FAILS 0 on this subset. Steps FAILS 2 because this
partial subset lacks measured single-step references at 2560x1300; those
lines are missing evidence, not measured motion failures or passes. The
quick-step check separately collects one-step references at its required sizes.
These results leave the envelope/fade-back and universal label requirements
unsatisfied. The exact failed lines and current subset results are in
P/out/chains/{overlap,label,ghost,stay,under,steps,speed}-8791.txt.

[All printed failure lines](/home/user/work-build/runs/p3/out/all-check-failures.txt)
indexes the retained development and check logs, including initial attempts,
helper runtime/shell errors and interrupted runs. Unpaired development errors
have no established part-2 match; they are not called inherited. Earlier
speed-carry attempts had excessive moves caused by a live/from-pose alias;
the detached snapshot fixed the targeted reruns. Initial safety attempts
changed ring/spur opacity and introduced zero spur boxes; independent original
schedules and a minimum stub corrected that regression. Earlier ghost attempts
broke B and prompted the reported fallback. These failure logs remain evidence.

Development shared-stepper choices (recorded before later motion fixes; not a final check-9 rerun):

- 360x640: 12 px, 130 label states, minimum arrow gap 8.34 px; clipped labels 0.
- 390x844: 14 px, 130 label states, minimum arrow gap 8.17 px; clipped labels 0.
- 412x730: 14 px, 130 label states, minimum arrow gap 9.09 px; clipped labels 0.
- 844x390: 14 px, 130 label states, minimum arrow gap 8.14 px; clipped labels 0.
- 1024x768: 14 px, 130 label states, minimum arrow gap 8.14 px; clipped labels 0.
- 1440x900: 14 px, 130 label states, minimum arrow gap 8.14 px; clipped labels 0.
- 1920x950: 14 px, 130 label states, minimum arrow gap 8.14 px; clipped labels 0.

The [artifact guide](/home/user/work-build/runs/p3/out/artifact-guide.txt)
distinguishes the frozen baseline, current focused checks, incomplete broad
subset and earlier development versions. [Final fingerprints](/home/user/work-build/runs/p3/out/final-build-sha256.txt)
identify the final source and packed page. [Scratch cleanup](/home/user/work-build/runs/p3/out/scratch-cleanup.txt)
lists deleted intermediate dump/images; failure text logs remain.

The final quiet attempt is deliberately a subset: press/back at 1440x900,
five presses per cell, Screen and Print (both Back and Escape where the
unchanged back-d.mjs defaults require them), part 2 then part 3 per tool.
One browser runs at a time after all quick-step browsers and readers finish.
The full other-size timing matrix, mid-gap and idle are not claimed run.
If the resize loop is reached, it is one LoAF sample at 3440x1300 per build,
part 2 first. It cannot replace the five-repeat/four-size check. Counts,
errors, medians and deltas are in the timing appendix; censored event values
are not passes. The hard cutoff may interrupt even this subset.

Check 4's final quick-step readers: both builds have ENVELOPE 0 and FADES
BACK 0. The new build has no empty run longer than its measured single step,
and its own verdicts pass. Its label/ghost/stay/under/speed readers are zero.
The steps reader still prints FAILS 4, all two-held-frame readings on the
first from-rest input: 1440x900 Screen next and wheel, 1440x900 Print next,
and 1920x950 Screen next. Only the first case has the same two-held-frame
failure in this part-2 run; the other three are new failure cells in this
comparison. They are not called inherited or clean passes. The native from-rest implementation retains the original ease and duration;
exact frame equality has not been established, and the universal held bound
is not met.
Part 2's steps reader prints FAILS 16, under prints FAILS 6, and its own
verdicts fail the six added swipe cases on excessive fades. Detailed current
and matching part-2 lines are in the quick-step comparison appendix.

Quiet timing result: check 5 FAILS the +8 ms bound in one measured cell.
At 1440x900, Screen sign press g12 median is 16.7 ms on part 2 and 33.4 ms
on part 3 (+16.7 ms), five samples each. Other compared numerical press/back
median deltas are <=8 ms, including some exactly +8; that does not remove
the failing cell or establish the omitted sizes. No timing source fix was
attempted after these final measurements.

Check 6's single 3440x1300 comparison records part-2 resize/again tasks of
98/123 ms. Part 3 has no task above the observer's 50 ms threshold in either
window. Its 771 plan pieces have maximum 22 ms across all windows; resize
and again each max 16 ms, zero pieces over 50. This is one sample, not the
required repetitions/state/remount matrix. See the complete sample counts
and medians below and [timing verdict](/home/user/work-build/runs/p3/out/timing-verdict.txt).

[Quick-step comparison](/home/user/work-build/runs/p3/out/quick-failure-comparison.txt)
contains all four remaining held failures and each exact part-2 result.
The required final film/picture matrices and checks 7-9 were not started.
The internal verification cutoff was 07:01 UTC, leaving report time before
the 220-minute hard stop at 07:03:07 UTC. Final source was frozen before
check 4 and the quiet subset; no unfinished check is counted as a pass.


## Check details and failure comparison
Check status is based on completed commands, not merely existing log files.
Unfinished and not-run cells have no pass claim. Required repetitions beyond
the observed counts were left out at the run limit.

Part 2 dump-reader results:
- out/chains/overlap-8795.txt: STRICT 1795; ENVELOPE 0; FADES BACK 0.
- out/chains/label-8795.txt: FAILS 51.
- out/chains/ghost-8795.txt: FAILS 160.
- out/chains/stay-8795.txt: FAILS 71.
- out/chains/under-8795.txt: FAILS 111.
- out/chains/steps-8795.txt: FAILS 14.
- out/chains/speed-8795.txt: FAILS 36.
- out/quick-8795/overlap.txt: STRICT 0; ENVELOPE 0; FADES BACK 0.
- out/quick-8795/label.txt: FAILS 0.
- out/quick-8795/ghost.txt: FAILS 0.
- out/quick-8795/stay.txt: FAILS 0.
- out/quick-8795/under.txt: FAILS 6.
- out/quick-8795/steps.txt: FAILS 16.
- out/quick-8795/speed.txt: FAILS 0.

Part 3 dump-reader results:
- out/chains/overlap-8791.txt: STRICT 35; ENVELOPE 0; FADES BACK 1.
- out/chains/label-8791.txt: FAILS 1.
- out/chains/ghost-8791.txt: FAILS 6.
- out/chains/stay-8791.txt: FAILS 0.
- out/chains/under-8791.txt: FAILS 0.
- out/chains/steps-8791.txt: FAILS 2.
- out/chains/speed-8791.txt: FAILS 0.
- out/quick-8791/overlap.txt: STRICT 0; ENVELOPE 0; FADES BACK 0.
- out/quick-8791/label.txt: FAILS 0.
- out/quick-8791/ghost.txt: FAILS 0.
- out/quick-8791/stay.txt: FAILS 0.
- out/quick-8791/under.txt: FAILS 0.
- out/quick-8791/steps.txt: FAILS 4.
- out/quick-8791/speed.txt: FAILS 0.

Every gate failure and its part-2 comparison: [gate-failure-audit.txt](/home/user/work-build/runs/p3/out/gate-failure-audit.txt).

```text
gate/layout-768x1024/gate.json FAILS 0 part2 0 reference /home/user/work-build/runs/p2/out/gate-final/layout-768x1024/gate.json
gate/layout-360x640/gate.json FAILS 0 part2 0 reference /home/user/work-build/runs/p2/out/gate-final/layout-360x640/gate.json
gate/layout-1920x950/gate.json FAILS 0 part2 0 reference /home/user/work-build/runs/p2/out/gate-final/layout-1920x950/gate.json
gate/layout-1440x900/gate.json FAILS 0 part2 0 reference /home/user/work-build/runs/p2/out/gate-final/layout-1440x900/gate.json
sweep-cross/sweep.json FAILS 1 part2 1 reference /home/user/work-build/runs/p2/out/sweep-cross-8791/sweep.json
  INHERITED CELL/TAG {"size": "1260x1000", "where": "cross", "id": "A1 form", "msg": "the side marks are stacked though a one-row mark (65.7 px) fits on both sides (Video 81.3 px, Screen 67.9 px beyond the last ring)"} | part2 ["the side marks are stacked though a one-row mark (65.7 px) fits on both sides (Video 81.3 px, Screen 67.9 px beyond the last ring)"]
sweep-phones/lowA/gate.json FAILS 0 part2 0 reference /home/user/work-build/runs/p2/out/sweep-phones-final/lowA/gate.json
sweep-phones/w640/gate.json FAILS 0 part2 0 reference /home/user/work-build/runs/p2/out/sweep-phones-final/w640/gate.json
sweep-phones/up2/gate.json FAILS 0 part2 0 reference /home/user/work-build/runs/p2/out/sweep-phones-final/up2/gate.json
sweep-phones/lowB/gate.json FAILS 0 part2 0 reference /home/user/work-build/runs/p2/out/sweep-phones-final/lowB/gate.json
sweep-phones/shorts/gate.json FAILS 0 part2 0 reference /home/user/work-build/runs/p2/out/sweep-phones-final/shorts/gate.json
sweep-phones/low/gate.json FAILS 2 part2 2 reference /home/user/work-build/runs/p2/out/sweep-phones-final/low/gate.json
  INHERITED CELL/TAG {"size": "320x568", "where": "Video -1", "id": "C2 pill", "msg": "\"Next: Toronto's Notable Building Series\" 112x42 in 112x41 clip"} | part2 ["\"Next: Toronto's Notable Building Series\" 112x42 in 112x41 clip"]
  INHERITED CELL/TAG {"size": "320x568", "where": "Motion -1", "id": "C2 pill", "msg": "\"Next: Toronto's Notable Building Series\" 112x42 in 112x41 clip"} | part2 ["\"Next: Toronto's Notable Building Series\" 112x42 in 112x41 clip"]
sweep-phones/side/gate.json FAILS 0 part2 0 reference /home/user/work-build/runs/p2/out/sweep-phones-final/side/gate.json
sweep-phones/up1/gate.json FAILS 0 part2 0 reference /home/user/work-build/runs/p2/out/sweep-phones-final/up1/gate.json
gate/turn/turn.json FAILS 18 part2 30 reference /home/user/work-build/runs/p2/out/gate-final/turn/turn.json
  NEW CELL/TAG {"size": "1440x900", "where": "Video back", "id": "B1 c over two frames", "msg": "1 moves above 120 px between frames two apart: strong.wk-title Video \"Video\" 131 px in 33 ms at frame 24"} | part2 []
  NEW CELL/TAG {"size": "1440x900", "where": "Screen out", "id": "B1 c over two frames", "msg": "18 moves above 120 px between frames two apart: div.w-more 154 px in 33 ms at frame 15; button.w-card Video4 123 px in 33 ms at frame 15; div.w-object Video4 126 px in 33 ms at frame 15; div.wk-object Video4 126 px in 33 ms at frame 15; div.w-more 124 px in 33 ms at frame 15"} | part2 []
  INHERITED CELL/TAG {"size": "1440x900", "where": "Screen out", "id": "B1 b", "msg": "2 opacity steps above 0.35: path.w-spur 0.562 to 0 at frame 11; path.w-spur 0 to 0.38 at frame 40"} | part2 ["2 opacity steps above 0.35: span.wk-title \"Everything else\" 0.717 to 0.366 at frame 7; p.wk-eyebrow \"A chart of the rest of the wor\" 0.717 to 0.366 at frame 7"]
  INHERITED CELL/TAG {"size": "1440x900", "where": "Screen out", "id": "name over", "msg": "1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1"} | part2 ["1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1"]
  NEW CELL/TAG {"size": "1440x900", "where": "Screen back", "id": "B1 c over two frames", "msg": "9 moves above 120 px between frames two apart: button.w-card Screen5 135 px in 33 ms at frame 11; div.w-object Screen5 132 px in 33 ms at frame 11; div.wk-object Screen5 132 px in 33 ms at frame 11; div.w-card-text Screen5 133 px in 33 ms at frame 11; button.w-card Screen6 151 px in 33 ms at frame 11"} | part2 []
  NEW CELL/TAG {"size": "1440x900", "where": "Screen back", "id": "B1 b", "msg": "2 opacity steps above 0.35: path.w-spur Screen 0.431 to 0 at frame 10; path.w-spur Screen 0 to 0.598 at frame 46"} | part2 []
  INHERITED CELL/TAG {"size": "1440x900", "where": "Screen back", "id": "name over", "msg": "1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1"} | part2 ["1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1"]
  NEW CELL/TAG {"size": "412x730", "where": "Print out", "id": "name over", "msg": "1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1 | and over fading things in 7 frames: w-object Screen0 x7; wk-object Screen0 x7"} | part2 []
  INHERITED CELL/TAG {"size": "412x730", "where": "Print back", "id": "name over fading", "msg": "9 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Screen0 x9; wk-object Screen0 x9"} | part2 ["6 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Screen0 x6; wk-object Screen0 x6"]
  NEW CELL/TAG {"size": "412x730", "where": "Video out", "id": "name over fading", "msg": "2 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Print0 x2; wk-object Print0 x2"} | part2 []
  INHERITED CELL/TAG {"size": "412x730", "where": "Motion out", "id": "B1 c over two frames", "msg": "1 moves above 120 px between frames two apart: strong.d Motion \"Motion\" 131 px in 33 ms at frame 40"} | part2 ["1 moves above 120 px between frames two apart: strong.d Motion \"Motion\" 189 px in 33 ms at frame 30"]
  INHERITED CELL/TAG {"size": "412x730", "where": "Motion out", "id": "name over fading", "msg": "1 frames with the travelling name's box over a fading thing (0.1 to 0.5): \"7 pieces\" x1"} | part2 ["1 frames with the travelling name's box over a fading thing (0.1 to 0.5): \"7 pieces\" x1"]
  NEW CELL/TAG {"size": "412x730", "where": "Motion back", "id": "B1 c over two frames", "msg": "1 moves above 120 px between frames two apart: strong.wk-title Motion \"Motion\" 147 px in 33 ms at frame 20"} | part2 []
  NEW CELL/TAG {"size": "412x730", "where": "Motion back", "id": "name over fading", "msg": "1 frames with the travelling name's box over a fading thing (0.1 to 0.5): \"7 pieces\" x1"} | part2 []
  NEW CELL/TAG {"size": "412x730", "where": "Screen out", "id": "B1 b", "msg": "1 opacity steps above 0.35: path.w-spur 0 to 1 at frame 41"} | part2 []
  INHERITED CELL/TAG {"size": "412x730", "where": "Screen out", "id": "name over", "msg": "1 frames with the travelling name's box over a shown thing: w-point-word Screen x1 | and over fading things in 3 frames: w-object Screen0 x2; wk-object Screen0 x2; w-more x1"} | part2 ["3 frames with the travelling name's box over a shown thing: w-point-word Screen x1; w-object Screen0 x2; wk-object Screen0 x2"]
  INHERITED CELL/TAG {"size": "412x730", "where": "Screen back", "id": "B1 b", "msg": "1 opacity steps above 0.35: path.w-spur Screen 1 to 0 at frame 15"} | part2 ["48 opacity steps above 0.35: circle.w-ring Print0 0.644 to 1 at frame 27; circle.w-ring Video0 0.644 to 1 at frame 27; circle.w-ring Motion0 0.644 to 1 at frame 27; path.w-spur Screen 0.644 to 1 at frame 27; path.w-spur Screen 0.644 to 1 at frame 27; path.w-spur Screen 0.644 to 1 at frame 27"]
  INHERITED CELL/TAG {"size": "412x730", "where": "Screen back", "id": "name over", "msg": "2 frames with the travelling name's box over a shown thing: w-point-word Screen x2 | and over fading things in 4 frames: w-more Screen x1; w-object Screen0 x3; wk-object Screen0 x3"} | part2 ["2 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1; w-point-word Screen x1"]
gate/turn-film/turn.json FAILS 6 part2 13 reference /home/user/work-build/runs/p2/out/gate-final/turn-film/turn.json
  NEW CELL/TAG {"size": "1440x900", "where": "Video out", "id": "B1 c over two frames", "msg": "1 moves above 120 px between frames two apart: strong.d Video \"Video\" 122 px in 33 ms at frame 32"} | part2 []
  NEW CELL/TAG {"size": "1440x900", "where": "Video back", "id": "B1 c over two frames", "msg": "1 moves above 120 px between frames two apart: strong.wk-title Video \"Video\" 129 px in 33 ms at frame 24"} | part2 []
  NEW CELL/TAG {"size": "1440x900", "where": "Video back", "id": "B1 c", "msg": "1 jumps above 120 px: strong.wk-title Video \"Video\" 135 px in 33 ms at frame 22"} | part2 []
  NEW CELL/TAG {"size": "412x730", "where": "Print out", "id": "name over", "msg": "1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1 | and over fading things in 8 frames: w-object Screen0 x8; wk-object Screen0 x8"} | part2 []
  INHERITED CELL/TAG {"size": "412x730", "where": "Print back", "id": "name over fading", "msg": "8 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Screen0 x8; wk-object Screen0 x8"} | part2 ["3 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Screen0 x3; wk-object Screen0 x3"]
  INHERITED CELL/TAG {"size": "412x730", "where": "Video out", "id": "name over fading", "msg": "1 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Print0 x1; wk-object Print0 x1"} | part2 ["1 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Print0 x1; wk-object Print0 x1"]
gate/turn-corrected/turn.json FAILS 14 part2 30 reference /home/user/work-build/runs/p2/out/gate-final/turn/turn.json
  NEW CELL/TAG {"size": "1440x900", "where": "Video out", "id": "B1 c over two frames", "msg": "1 moves above 120 px between frames two apart: strong.d Video \"Video\" 134 px in 33 ms at frame 27"} | part2 []
  NEW CELL/TAG {"size": "1440x900", "where": "Video back", "id": "B1 c over two frames", "msg": "1 moves above 120 px between frames two apart: strong.wk-title Video \"Video\" 135 px in 33 ms at frame 28"} | part2 []
  NEW CELL/TAG {"size": "1440x900", "where": "Screen out", "id": "B1 c over two frames", "msg": "15 moves above 120 px between frames two apart: div.w-more 151 px in 33 ms at frame 15; div.w-object Video4 122 px in 33 ms at frame 15; div.wk-object Video4 122 px in 33 ms at frame 15; div.w-more 126 px in 33 ms at frame 15; button.w-card Screen3 128 px in 33 ms at frame 44"} | part2 []
  NEW CELL/TAG {"size": "1440x900", "where": "Screen back", "id": "B1 c over two frames", "msg": "13 moves above 120 px between frames two apart: button.w-card Screen5 135 px in 33 ms at frame 11; div.w-object Screen5 132 px in 33 ms at frame 11; div.wk-object Screen5 132 px in 33 ms at frame 11; div.w-card-text Screen5 133 px in 33 ms at frame 11; button.w-card Screen6 151 px in 33 ms at frame 11"} | part2 []
  INHERITED CELL/TAG {"size": "1440x900", "where": "Screen back", "id": "name over", "msg": "1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1"} | part2 ["1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1"]
  NEW CELL/TAG {"size": "412x730", "where": "Print out", "id": "name over", "msg": "1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1 | and over fading things in 6 frames: w-object Screen0 x6; wk-object Screen0 x6"} | part2 []
  INHERITED CELL/TAG {"size": "412x730", "where": "Print back", "id": "name over fading", "msg": "8 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Screen0 x8; wk-object Screen0 x8"} | part2 ["6 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Screen0 x6; wk-object Screen0 x6"]
  NEW CELL/TAG {"size": "412x730", "where": "Video out", "id": "name over fading", "msg": "2 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Print0 x2; wk-object Print0 x2"} | part2 []
  INHERITED CELL/TAG {"size": "412x730", "where": "Motion out", "id": "B1 c over two frames", "msg": "1 moves above 120 px between frames two apart: strong.d Motion \"Motion\" 145 px in 33 ms at frame 38"} | part2 ["1 moves above 120 px between frames two apart: strong.d Motion \"Motion\" 189 px in 33 ms at frame 30"]
  INHERITED CELL/TAG {"size": "412x730", "where": "Motion out", "id": "name over fading", "msg": "1 frames with the travelling name's box over a fading thing (0.1 to 0.5): \"7 pieces\" x1"} | part2 ["1 frames with the travelling name's box over a fading thing (0.1 to 0.5): \"7 pieces\" x1"]
  NEW CELL/TAG {"size": "412x730", "where": "Motion back", "id": "B1 c over two frames", "msg": "1 moves above 120 px between frames two apart: strong.wk-title Motion \"Motion\" 147 px in 33 ms at frame 19"} | part2 []
  NEW CELL/TAG {"size": "412x730", "where": "Motion back", "id": "name over fading", "msg": "1 frames with the travelling name's box over a fading thing (0.1 to 0.5): \"7 pieces\" x1"} | part2 []
  INHERITED CELL/TAG {"size": "412x730", "where": "Screen out", "id": "name over", "msg": "1 frames with the travelling name's box over a shown thing: w-point-word Screen x1 | and over fading things in 3 frames: w-object Screen0 x2; wk-object Screen0 x2; w-more x1"} | part2 ["3 frames with the travelling name's box over a shown thing: w-point-word Screen x1; w-object Screen0 x2; wk-object Screen0 x2"]
  INHERITED CELL/TAG {"size": "412x730", "where": "Screen back", "id": "name over", "msg": "1 frames with the travelling name's box over a shown thing: w-point-word Screen x1 | and over fading things in 3 frames: w-more Screen x1; w-object Screen0 x2; wk-object Screen0 x2"} | part2 ["2 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1; w-point-word Screen x1"]
turn-clock-p3/turn.json FAILS 13 part2 10 reference /home/user/work-build/runs/p3/out/turn-clock-p2/turn.json
  NEW CELL/TAG {"size": "1440x900", "where": "Screen out", "id": "B1 b", "msg": "1 opacity steps above 0.35: path.w-spur 0.621 to 0 at frame 12"} | part2 []
  INHERITED CELL/TAG {"size": "1440x900", "where": "Screen out", "id": "name over", "msg": "1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1"} | part2 ["1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1"]
  NEW CELL/TAG {"size": "1440x900", "where": "Screen back", "id": "B1 b", "msg": "2 opacity steps above 0.35: path.w-spur Screen 0.396 to 0 at frame 11; path.w-spur Screen 0 to 0.574 at frame 52"} | part2 []
  INHERITED CELL/TAG {"size": "1440x900", "where": "Screen back", "id": "name over", "msg": "1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1"} | part2 ["1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1"]
  INHERITED CELL/TAG {"size": "412x730", "where": "Print out", "id": "name over fading", "msg": "9 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Screen0 x9; wk-object Screen0 x9"} | part2 ["9 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Screen0 x9; wk-object Screen0 x9"]
  INHERITED CELL/TAG {"size": "412x730", "where": "Print back", "id": "name over fading", "msg": "9 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Screen0 x9; wk-object Screen0 x9"} | part2 ["9 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Screen0 x9; wk-object Screen0 x9"]
  INHERITED CELL/TAG {"size": "412x730", "where": "Video out", "id": "name over fading", "msg": "2 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Print0 x2; wk-object Print0 x2"} | part2 ["2 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Print0 x2; wk-object Print0 x2"]
  INHERITED CELL/TAG {"size": "412x730", "where": "Motion out", "id": "name over fading", "msg": "1 frames with the travelling name's box over a fading thing (0.1 to 0.5): \"7 pieces\" x1"} | part2 ["1 frames with the travelling name's box over a fading thing (0.1 to 0.5): \"7 pieces\" x1"]
  INHERITED CELL/TAG {"size": "412x730", "where": "Motion back", "id": "name over fading", "msg": "1 frames with the travelling name's box over a fading thing (0.1 to 0.5): \"7 pieces\" x1"} | part2 ["1 frames with the travelling name's box over a fading thing (0.1 to 0.5): \"7 pieces\" x1"]
  NEW CELL/TAG {"size": "412x730", "where": "Screen out", "id": "B1 b", "msg": "1 opacity steps above 0.35: path.w-spur 0 to 1 at frame 48"} | part2 []
  INHERITED CELL/TAG {"size": "412x730", "where": "Screen out", "id": "name over", "msg": "2 frames with the travelling name's box over a shown thing: w-point-word Screen x2 | and over fading things in 2 frames: w-object Screen0 x2; wk-object Screen0 x2"} | part2 ["5 frames with the travelling name's box over a shown thing: w-point-word Screen x2; w-object Screen0 x3; wk-object Screen0 x3 | and over fading things in 1 frames: w-more x1"]
  NEW CELL/TAG {"size": "412x730", "where": "Screen back", "id": "B1 b", "msg": "1 opacity steps above 0.35: path.w-spur Screen 1 to 0 at frame 15"} | part2 []
  INHERITED CELL/TAG {"size": "412x730", "where": "Screen back", "id": "name over", "msg": "2 frames with the travelling name's box over a shown thing: w-point-word Screen x2 | and over fading things in 3 frames: w-more Screen x1; w-object Screen0 x2; wk-object Screen0 x2"} | part2 ["5 frames with the travelling name's box over a shown thing: w-object Screen0 x3; wk-object Screen0 x3; w-point-word Screen x2"]
turn-clock-p3/turn.json FAILS 13 part2 10 reference /home/user/work-build/runs/p2/out/turn-clock/turn.json
  NEW CELL/TAG {"size": "1440x900", "where": "Screen out", "id": "B1 b", "msg": "1 opacity steps above 0.35: path.w-spur 0.621 to 0 at frame 12"} | part2 []
  INHERITED CELL/TAG {"size": "1440x900", "where": "Screen out", "id": "name over", "msg": "1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1"} | part2 ["1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1"]
  NEW CELL/TAG {"size": "1440x900", "where": "Screen back", "id": "B1 b", "msg": "2 opacity steps above 0.35: path.w-spur Screen 0.396 to 0 at frame 11; path.w-spur Screen 0 to 0.574 at frame 52"} | part2 []
  INHERITED CELL/TAG {"size": "1440x900", "where": "Screen back", "id": "name over", "msg": "1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1"} | part2 ["1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1"]
  NEW CELL/TAG {"size": "412x730", "where": "Print out", "id": "name over fading", "msg": "9 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Screen0 x9; wk-object Screen0 x9"} | part2 []
  NEW CELL/TAG {"size": "412x730", "where": "Print back", "id": "name over fading", "msg": "9 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Screen0 x9; wk-object Screen0 x9"} | part2 []
  INHERITED CELL/TAG {"size": "412x730", "where": "Video out", "id": "name over fading", "msg": "2 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Print0 x2; wk-object Print0 x2"} | part2 ["2 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Print0 x2; wk-object Print0 x2"]
  INHERITED CELL/TAG {"size": "412x730", "where": "Motion out", "id": "name over fading", "msg": "1 frames with the travelling name's box over a fading thing (0.1 to 0.5): \"7 pieces\" x1"} | part2 ["2 frames with the travelling name's box over a fading thing (0.1 to 0.5): \"7 pieces\" x2"]
  INHERITED CELL/TAG {"size": "412x730", "where": "Motion back", "id": "name over fading", "msg": "1 frames with the travelling name's box over a fading thing (0.1 to 0.5): \"7 pieces\" x1"} | part2 ["1 frames with the travelling name's box over a fading thing (0.1 to 0.5): \"7 pieces\" x1"]
  NEW CELL/TAG {"size": "412x730", "where": "Screen out", "id": "B1 b", "msg": "1 opacity steps above 0.35: path.w-spur 0 to 1 at frame 48"} | part2 []
  INHERITED CELL/TAG {"size": "412x730", "where": "Screen out", "id": "name over", "msg": "2 frames with the travelling name's box over a shown thing: w-point-word Screen x2 | and over fading things in 2 frames: w-object Screen0 x2; wk-object Screen0 x2"} | part2 ["5 frames with the travelling name's box over a shown thing: w-point-word Screen x2; w-object Screen0 x3; wk-object Screen0 x3 | and over fading things in 1 frames: w-more x1"]
  NEW CELL/TAG {"size": "412x730", "where": "Screen back", "id": "B1 b", "msg": "1 opacity steps above 0.35: path.w-spur Screen 1 to 0 at frame 15"} | part2 []
  INHERITED CELL/TAG {"size": "412x730", "where": "Screen back", "id": "name over", "msg": "2 frames with the travelling name's box over a shown thing: w-point-word Screen x2 | and over fading things in 3 frames: w-more Screen x1; w-object Screen0 x2; wk-object Screen0 x2"} | part2 ["4 frames with the travelling name's box over a shown thing: w-object Screen0 x2; wk-object Screen0 x2; w-point-word Screen x2 | and over fading things in 1 frames: w-more Screen x1"]
turn-clock-p3-corrected/turn.json FAILS 9 part2 10 reference /home/user/work-build/runs/p3/out/turn-clock-p2/turn.json
  INHERITED CELL/TAG {"size": "1440x900", "where": "Screen out", "id": "name over", "msg": "1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1"} | part2 ["1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1"]
  INHERITED CELL/TAG {"size": "1440x900", "where": "Screen back", "id": "name over", "msg": "1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1"} | part2 ["1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1"]
  NEW CELL/TAG {"size": "412x730", "where": "Print out", "id": "name over", "msg": "1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1 | and over fading things in 8 frames: w-object Screen0 x8; wk-object Screen0 x8"} | part2 []
  INHERITED CELL/TAG {"size": "412x730", "where": "Print back", "id": "name over fading", "msg": "9 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Screen0 x9; wk-object Screen0 x9"} | part2 ["9 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Screen0 x9; wk-object Screen0 x9"]
  INHERITED CELL/TAG {"size": "412x730", "where": "Video out", "id": "name over fading", "msg": "2 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Print0 x2; wk-object Print0 x2"} | part2 ["2 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Print0 x2; wk-object Print0 x2"]
  INHERITED CELL/TAG {"size": "412x730", "where": "Motion out", "id": "name over fading", "msg": "1 frames with the travelling name's box over a fading thing (0.1 to 0.5): \"7 pieces\" x1"} | part2 ["1 frames with the travelling name's box over a fading thing (0.1 to 0.5): \"7 pieces\" x1"]
  INHERITED CELL/TAG {"size": "412x730", "where": "Motion back", "id": "name over fading", "msg": "1 frames with the travelling name's box over a fading thing (0.1 to 0.5): \"7 pieces\" x1"} | part2 ["1 frames with the travelling name's box over a fading thing (0.1 to 0.5): \"7 pieces\" x1"]
  INHERITED CELL/TAG {"size": "412x730", "where": "Screen out", "id": "name over", "msg": "2 frames with the travelling name's box over a shown thing: w-point-word Screen x2 | and over fading things in 4 frames: w-object Screen0 x3; wk-object Screen0 x3; w-more x1"} | part2 ["5 frames with the travelling name's box over a shown thing: w-point-word Screen x2; w-object Screen0 x3; wk-object Screen0 x3 | and over fading things in 1 frames: w-more x1"]
  INHERITED CELL/TAG {"size": "412x730", "where": "Screen back", "id": "name over", "msg": "2 frames with the travelling name's box over a shown thing: w-point-word Screen x2 | and over fading things in 4 frames: w-more Screen x1; w-object Screen0 x3; wk-object Screen0 x3"} | part2 ["5 frames with the travelling name's box over a shown thing: w-object Screen0 x3; wk-object Screen0 x3; w-point-word Screen x2"]
turn-clock-p3-corrected/turn.json FAILS 9 part2 10 reference /home/user/work-build/runs/p2/out/turn-clock/turn.json
  INHERITED CELL/TAG {"size": "1440x900", "where": "Screen out", "id": "name over", "msg": "1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1"} | part2 ["1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1"]
  INHERITED CELL/TAG {"size": "1440x900", "where": "Screen back", "id": "name over", "msg": "1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1"} | part2 ["1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1"]
  INHERITED CELL/TAG {"size": "412x730", "where": "Print out", "id": "name over", "msg": "1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1 | and over fading things in 8 frames: w-object Screen0 x8; wk-object Screen0 x8"} | part2 ["1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1 | and over fading things in 9 frames: w-object Screen0 x9; wk-object Screen0 x9"]
  NEW CELL/TAG {"size": "412x730", "where": "Print back", "id": "name over fading", "msg": "9 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Screen0 x9; wk-object Screen0 x9"} | part2 []
  INHERITED CELL/TAG {"size": "412x730", "where": "Video out", "id": "name over fading", "msg": "2 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Print0 x2; wk-object Print0 x2"} | part2 ["2 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Print0 x2; wk-object Print0 x2"]
  INHERITED CELL/TAG {"size": "412x730", "where": "Motion out", "id": "name over fading", "msg": "1 frames with the travelling name's box over a fading thing (0.1 to 0.5): \"7 pieces\" x1"} | part2 ["2 frames with the travelling name's box over a fading thing (0.1 to 0.5): \"7 pieces\" x2"]
  INHERITED CELL/TAG {"size": "412x730", "where": "Motion back", "id": "name over fading", "msg": "1 frames with the travelling name's box over a fading thing (0.1 to 0.5): \"7 pieces\" x1"} | part2 ["1 frames with the travelling name's box over a fading thing (0.1 to 0.5): \"7 pieces\" x1"]
  INHERITED CELL/TAG {"size": "412x730", "where": "Screen out", "id": "name over", "msg": "2 frames with the travelling name's box over a shown thing: w-point-word Screen x2 | and over fading things in 4 frames: w-object Screen0 x3; wk-object Screen0 x3; w-more x1"} | part2 ["5 frames with the travelling name's box over a shown thing: w-point-word Screen x2; w-object Screen0 x3; wk-object Screen0 x3 | and over fading things in 1 frames: w-more x1"]
  INHERITED CELL/TAG {"size": "412x730", "where": "Screen back", "id": "name over", "msg": "2 frames with the travelling name's box over a shown thing: w-point-word Screen x2 | and over fading things in 4 frames: w-more Screen x1; w-object Screen0 x3; wk-object Screen0 x3"} | part2 ["4 frames with the travelling name's box over a shown thing: w-object Screen0 x2; wk-object Screen0 x2; w-point-word Screen x2 | and over fading things in 1 frames: w-more Screen x1"]
```

Every chain failure and its part-2 comparison: [chain-failure-comparison.txt](/home/user/work-build/runs/p3/out/chain-failure-comparison.txt).

```text
TOTAL 8795 261 own failures 20 tags {'name wait': 4, 'label wait': 5, 'text change': 6, 'fade': 6}
TOTAL 8791 72 own failures 0 tags {}
CELL ('1024x768', 'Screen', 'sign:Print') part2 ['text change'] part3 missing
CELL ('1440x900', 'Print', 'go down') part2 ['label wait', 'name wait'] part3 missing
CELL ('1440x900', 'Print', 'go sign:O') part2 ['label wait'] part3 missing
CELL ('1440x900', 'Screen', 'go down') part2 ['name wait'] part3 missing
CELL ('1440x900', 'Screen', 'go esc') part2 ['text change'] part3 missing
CELL ('1440x900', 'Screen', 'sign:Screen word:Video@f10 esc@f10 sign:Print@f10') part2 ['label wait'] part3 missing
CELL ('2560x1300', 'Screen', 'go down') part2 ['name wait'] part3 missing
CELL ('2560x1300', 'Screen', 'go esc') part2 ['text change'] part3 missing
CELL ('2560x1300', 'Screen', 'sign:Print') part2 ['text change'] part3 missing
CELL ('2560x1300', 'Screen', 'sign:R esc@50 sign:O@50') part2 ['text change'] part3 missing
CELL ('2560x1300', 'Screen', 'sign:Screen word:Video@f10 esc@f10 sign:Print@f10') part2 ['label wait'] part3 missing
CELL ('360x640', 'Print', 'go pill swipe@f12 swipe@f12') part2 ['fade'] part3 pass
CELL ('360x640', 'Screen', 'go pill swipe@f12 swipe@f12') part2 ['fade'] part3 pass
CELL ('390x844', 'Print', 'go pill swipe@f12 swipe@f12') part2 ['fade'] part3 pass
CELL ('390x844', 'Screen', 'go pill swipe@f12 swipe@f12') part2 ['fade'] part3 pass
CELL ('412x730', 'Print', 'go pill swipe@f12 swipe@f12') part2 ['fade'] part3 pass
CELL ('412x730', 'Screen', 'go esc') part2 ['text change'] part3 missing
CELL ('412x730', 'Screen', 'go pill swipe@f12 swipe@f12') part2 ['fade'] part3 pass
CELL ('412x730', 'Screen', 'go word:O') part2 ['name wait'] part3 missing
CELL ('412x730', 'Screen', 'sign:Screen word:Video@f10 esc@f10 sign:Print@f10') part2 ['label wait'] part3 missing
```

Every E failure and its part-2 comparison: [e-failure-comparison.txt](/home/user/work-build/runs/p3/out/e-failure-comparison.txt).

```text
E TOTAL 8795 214 case verdicts 0 failures
E TOTAL 8791 31 case verdicts 11 failures
E CELL ('1920x950', 'Print', 'esc10') part2 ok part3 FAIL
P3 e-8791-1920x950.txt FAIL 1920x950 p8791 Print esc10 (input at frame 6 of 57): 58 frames to rest, turn 900 ms | held 1 | c 5 c2 5 (button.w-card Video6 f27) | largest step 0.084 (span.wk-next-label "Head north for Print" 0.339>0.255 f10) | d 0/0 e f58 0,3,0,0 / f58 0,3,0,-0.3 | moving false mid-way 0 | end crossroads: boxes within 0.00 px (-), opacity within 0.000 (-) | focus w-sign Print o 1 ring (want the start control), lowest on the way 1 () | first frames after the input (largest move and opacity change against the frame before): +1 0.0 px, o 0.000; +2 0.0 px, o 0.078 w-back; +3 0.1 px, o 0.083 wk-next-label; +4 0.1 px, o 0.084 w-back; +5 0.2 px, o 0.083 wk-next-label; +6 0.3 px, o 0.083 wk-next-label; +7 0.3 px, o 0.084 wk-next-label; +8 0.4 px, o 0.083 wk-next-label | B1 e: at f58 the name moves x 0 y 3 w 0 h 0 px | B1 e letters: at f58 the name moves x 0 y 3 w 0 h -0.3 px
E CELL ('1920x950', 'Print', 'esc25') part2 ok part3 FAIL
P3 e-8791-1920x950.txt FAIL 1920x950 p8791 Print esc25 (input at frame 14 of 57): 58 frames to rest, turn 900 ms | held 1 | c 75 c2 75 (button.w-card Screen7 f3) | largest step 0.084 (button.w-back "Back to the crossroads" 0.659>0.575 f4) | d 0/0 e f58 0,3,0,0 / f58 0,3,0,-0.3 | moving false mid-way 0 | end crossroads: boxes within 0.00 px (-), opacity within 0.000 (-) | focus w-sign Print o 1 ring (want the start control), lowest on the way 1 () | first frames after the input (largest move and opacity change against the frame before): +1 0.0 px, o 0.000; +2 74.8 px w-card Screen#7, o 0.079 w-card Screen#7; +3 0.7 px w-card Screen#7, o 0.083 wk-next-label; +4 1.1 px w-card Screen#7, o 0.084 w-back; +5 1.6 px w-card Screen#7, o 0.084 w-card Screen#7; +6 6.7 px w-card Screen#7, o 0.083 wk-next-label; +7 14.5 px w-card Screen#7, o 0.084 w-back; +8 14.1 px w-card Screen#7, o 0.083 w-back | B1 e: at f58 the name moves x 0 y 3 w 0 h 0 px | B1 e letters: at f58 the name moves x 0 y 3 w 0 h -0.3 px
E CELL ('1920x950', 'Print', 'esc50') part2 ok part3 FAIL
P3 e-8791-1920x950.txt FAIL 1920x950 p8791 Print esc50 (input at frame 29 of 57): 75 frames to rest, turn 1168 ms | held 1 | c 13 c2 25 (div.w-more f59) | largest step 0.086 (button.w-card Video3 0.257>0.343 f36) | d 0/0 e f75 0,3,0,0 / f75 0,3,0,-0.3 | moving false mid-way 0 | end crossroads: boxes within 0.00 px (-), opacity within 0.000 (-) | focus w-sign Print o 1 ring (want the start control), lowest on the way 1 () | first frames after the input (largest move and opacity change against the frame before): +1 0.0 px, o 0.000; +2 0.2 px, o 0.078 w-back; +3 0.7 px w-point-word Video, o 0.083 w-back; +4 1.2 px w-point-word Video, o 0.084 w-back; +5 1.8 px w-point-word Video, o 0.083 w-back; +6 2.3 px w-point-word Video, o 0.083 w-back; +7 2.8 px w-point-word Video, o 0.084 w-back; +8 3.3 px w-point-word Video, o 0.083 w-back | B1 e: at f75 the name moves x 0 y 3 w 0 h 0 px | B1 e letters: at f75 the name moves x 0 y 3 w 0 h -0.3 px
E CELL ('1920x950', 'Print', 'esc75') part2 ok part3 FAIL
P3 e-8791-1920x950.txt FAIL 1920x950 p8791 Print esc75 (input at frame 43 of 57): 96 frames to rest, turn 1504 ms | held 1 | c 16 c2 32 (div.w-more f77) | largest step 0.086 (button.w-card Video1 0.257>0.343 f37) | d 0/0 e f96 0,3,0,0 / f96 0,3,0,-0.3 | moving false mid-way 0 | end crossroads: boxes within 0.00 px (-), opacity within 0.000 (-) | focus w-sign Print o 1 ring (want the start control), lowest on the way 1 () | first frames after the input (largest move and opacity change against the frame before): +1 0.0 px, o 0.000; +2 0.5 px, o 0.078 w-card Print#8; +3 1.3 px w-object Print#9, o 0.083 w-back; +4 2.2 px w-object Print#9, o 0.084 w-back; +5 3.1 px w-object Print#9, o 0.084 w-card-text Print#0; +6 4.0 px w-object Print#9, o 0.083 w-back; +7 2.8 px w-point Video, o 0.084 w-back; +8 3.3 px w-point Video, o 0.083 w-back | B1 e: at f96 the name moves x 0 y 3 w 0 h 0 px | B1 e letters: at f96 the name moves x 0 y 3 w 0 h -0.3 px
E CELL ('1920x950', 'Print', 'esc90') part2 ok part3 FAIL
P3 e-8791-1920x950.txt FAIL 1920x950 p8791 Print esc90 (input at frame 51 of 57): 102 frames to rest, turn 1600 ms | held 1 | c 18 c2 35 (button.w-card Video6 f70) | largest step 0.086 (button.w-card Video1 0.257>0.343 f48) | d 0/0 e f102 0,3,0,0 / f102 0,3,0,-0.3 | moving false mid-way 0 | end crossroads: boxes within 0.00 px (-), opacity within 0.000 (-) | focus w-sign Print o 1 ring (want the start control), lowest on the way 1 () | first frames after the input (largest move and opacity change against the frame before): +1 0.0 px, o 0.000; +2 0.6 px w-card-text Print#10, o 0.078 w-card Print#7; +3 2.0 px w-card-text Print#10, o 0.084 w-card-text Print#0; +4 3.4 px w-card-text Print#10, o 0.084 w-card Print#7; +5 4.8 px w-card-text Print#10, o 0.083 w-card Print#7; +6 6.2 px w-card-text Print#10, o 0.084 w-card-text Print#0; +7 7.5 px w-card-text Print#10, o 0.084 w-card Print#7; +8 8.8 px w-card-text Print#10, o 0.083 w-back | B1 e: at f102 the name moves x 0 y 3 w 0 h 0 px | B1 e letters: at f102 the name moves x 0 y 3 w 0 h -0.3 px
E CELL ('2560x1300', 'Print', 'esc10') part2 ok part3 FAIL
P3 e-8791-2560x1300.txt FAIL 2560x1300 p8791 Print esc10 (input at frame 7 of 72): 58 frames to rest, turn 900 ms | held 1 | c 5 c2 5 (button.w-card Video6 f31) | largest step 0.084 (span.wk-next-label "Head north for Print" 0.339>0.255 f10) | d 0/0 e f58 0,3,0,0 / f58 0,3,0,-0.3 | moving false mid-way 0 | end crossroads: boxes within 0.00 px (-), opacity within 0.000 (-) | focus w-sign Print o 1 ring (want the start control), lowest on the way 1 () | first frames after the input (largest move and opacity change against the frame before): +1 0.0 px, o 0.000; +2 0.0 px, o 0.078 w-back; +3 0.1 px, o 0.083 wk-next-label; +4 0.2 px, o 0.084 w-back; +5 0.3 px, o 0.083 w-back; +6 0.4 px, o 0.083 wk-next-label; +7 0.5 px, o 0.084 wk-next-label; +8 0.6 px w-more, o 0.083 wk-next-label | B1 e: at f58 the name moves x 0 y 3 w 0 h 0 px | B1 e letters: at f58 the name moves x 0 y 3 w 0 h -0.3 px
E CELL ('2560x1300', 'Print', 'esc25') part2 ok part3 FAIL
P3 e-8791-2560x1300.txt FAIL 2560x1300 p8791 Print esc25 (input at frame 18 of 72): 58 frames to rest, turn 900 ms | held 1 | c 80 c2 80 (div.w-object Screen12 f3) | largest step 0.084 (button.w-card Screen11 0.271>0.187 f4) | d 0/0 e f58 0,3,0,0 / f58 0,3,0,-0.3 | moving false mid-way 0 | end crossroads: boxes within 0.00 px (-), opacity within 0.000 (-) | focus w-sign Print o 1 ring (want the start control), lowest on the way 1 () | first frames after the input (largest move and opacity change against the frame before): +1 0.0 px, o 0.000; +2 79.9 px w-object Screen#12, o 0.078 w-card Screen#11; +3 0.9 px w-more, o 0.083 w-back; +4 1.5 px w-more, o 0.084 w-card Screen#11; +5 2.1 px w-more, o 0.083 w-card Screen#11; +6 7.1 px w-card Screen#12, o 0.083 w-back; +7 15.4 px w-card Screen#12, o 0.084 w-back; +8 14.9 px w-card Screen#12, o 0.083 w-back | B1 e: at f58 the name moves x 0 y 3 w 0 h 0 px | B1 e letters: at f58 the name moves x 0 y 3 w 0 h -0.3 px
E CELL ('2560x1300', 'Print', 'esc50') part2 ok part3 FAIL
P3 e-8791-2560x1300.txt FAIL 2560x1300 p8791 Print esc50 (input at frame 36 of 72): 65 frames to rest, turn 1008 ms | held 1 | c 20 c2 40 (button.w-card Screen11 f51) | largest step 0.086 (button.w-card Motion2 0.257>0.343 f22) | d 0/0 e f65 0,3,0,0 / f65 0,3,0,-0.3 | moving false mid-way 0 | end crossroads: boxes within 0.00 px (-), opacity within 0.000 (-) | focus w-sign Print o 1 ring (want the start control), lowest on the way 1 () | first frames after the input (largest move and opacity change against the frame before): +1 0.0 px, o 0.000; +2 0.4 px, o 0.078 w-back; +3 1.3 px wk-title, o 0.083 w-back; +4 2.2 px w-point-word Video, o 0.084 w-back; +5 3.1 px w-point-word Video, o 0.083 w-back; +6 4.0 px w-point-word Video, o 0.083 w-back; +7 4.9 px w-point-word Video, o 0.084 w-back; +8 5.8 px w-point-word Motion, o 0.083 w-back | B1 e: at f65 the name moves x 0 y 3 w 0 h 0 px | B1 e letters: at f65 the name moves x 0 y 3 w 0 h -0.3 px
E CELL ('2560x1300', 'Print', 'esc75') part2 ok part3 FAIL
P3 e-8791-2560x1300.txt FAIL 2560x1300 p8791 Print esc75 (input at frame 54 of 72): 84 frames to rest, turn 1312 ms | held 1 | c 23 c2 45 (div.w-more f66) | largest step 0.086 (button.w-card Video1 0.257>0.343 f33) | d 0/0 e f84 0,3,0,0 / f84 0,3,0,-0.3 | moving false mid-way 0 | end crossroads: boxes within 0.00 px (-), opacity within 0.000 (-) | focus w-sign Print o 1 ring (want the start control), lowest on the way 1 () | first frames after the input (largest move and opacity change against the frame before): +1 0.0 px, o 0.000; +2 1.0 px w-year Print#14, o 0.078 w-card-text Print#0; +3 3.4 px w-year Print#14, o 0.084 w-card-text Print#0; +4 3.7 px w-card-text Print#12, o 0.084 w-card Print#9; +5 5.2 px w-card-text Print#12, o 0.083 w-card-text Print#0; +6 6.7 px w-card-text Print#12, o 0.083 w-back; +7 5.0 px w-point Video, o 0.084 w-back; +8 5.9 px w-point Video, o 0.083 w-back | B1 e: at f84 the name moves x 0 y 3 w 0 h 0 px | B1 e letters: at f84 the name moves x 0 y 3 w 0 h -0.3 px
E CELL ('2560x1300', 'Print', 'esc90') part2 ok part3 FAIL
P3 e-8791-2560x1300.txt FAIL 2560x1300 p8791 Print esc90 (input at frame 65 of 72): 96 frames to rest, turn 1504 ms | held 1 | c 24 c2 47 (div.w-more f76) | largest step 0.086 (button.w-card Video3 0.257>0.343 f67) | d 0/0 e f96 0,3,0,0 / f96 0,3,0,-0.3 | moving false mid-way 0 | end crossroads: boxes within 0.00 px (-), opacity within 0.000 (-) | focus w-sign Print o 1 ring (want the start control), lowest on the way 1 () | first frames after the input (largest move and opacity change against the frame before): +1 0.0 px, o 0.000; +2 1.0 px w-year Print#14, o 0.078 w-card-text Print#0; +3 3.3 px w-year Print#14, o 0.084 w-card Print#15; +4 5.6 px w-year Print#14, o 0.084 w-back; +5 7.9 px w-year Print#14, o 0.084 w-card-text Print#0; +6 10.2 px w-year Print#14, o 0.084 w-card Print#15; +7 12.5 px w-year Print#14, o 0.084 w-back; +8 14.8 px w-year Print#14, o 0.084 w-card-text Print#0 | B1 e: at f96 the name moves x 0 y 3 w 0 h 0 px | B1 e letters: at f96 the name moves x 0 y 3 w 0 h -0.3 px
E CELL ('2560x1300', 'Print', 'same10') part2 ok part3 FAIL
P3 e-8791-2560x1300.txt FAIL 2560x1300 p8791 Print same10 (input at frame 7 of 72; own control o 0.8 pe auto): 66 frames to rest, turn 1136 ms | c 111 c2 111 (div.w-heading f66) | largest step 0.086 (button.w-card Print9 0.14>0.226 f47) | d 0/0 e - / - | moving false mid-way 0 | end on Print stop -1, star null px off its ring | focus wk-next o 1 (want the pill), lowest on the way 1 () | against its pointer-only twin (msame10): boxes within 2 px (w-card Screen#2 f6; opacity w-card Print#5 f41), opacity within 0.036, frames 83/84 (against the plain turn: 5.4 px, 0.02)
```

Every changed stepped-turn summary cell: [turn-changed-cells-corrected.txt](/home/user/work-build/runs/p3/out/turn-changed-cells-corrected.txt).

```text
1440x900 Print out: {}
1440x900 Print back: {}
1440x900 Video out: {}
1440x900 Video back: {"ms": [912, 896], "frames": [90, 89]}
1440x900 Motion out: {}
1440x900 Motion back: {}
1440x900 Screen out: {"c2": [110, 114], "c2Who": ["button.w-card Screen5", "div.w-object Screen6"]}
1440x900 Screen back: {"c2": [111, 112], "ms": [928, 912], "frames": [91, 90]}
412x730 Print out: {"ms": [896, 912], "overGhost": [9, 8], "ghostList": ["w-object Screen0 x9; wk-object Screen0 x9", "w-object Screen0 x8; wk-object Screen0 x8"], "frames": [89, 90], "over": [0, 1]}
412x730 Print back: {}
412x730 Video out: {"ms": [912, 896], "frames": [90, 89]}
412x730 Video back: {"ms": [912, 896], "overGhost": [2, 0], "ghostList": ["w-object Print0 x2; wk-object Print0 x2", ""], "frames": [90, 89]}
412x730 Motion out: {}
412x730 Motion back: {"c": [49, 48]}
412x730 Screen out: {"overGhost": [1, 4], "ghostList": ["w-more x1", "w-object Screen0 x3; wk-object Screen0 x3; w-more x1"], "over": [5, 2]}
412x730 Screen back: {"c2": [84, 83], "ms": [912, 896], "overGhost": [0, 4], "ghostList": ["", "w-more Screen x1; w-object Screen0 x3; wk-object Screen0 x3"], "frames": [90, 89], "over": [5, 2]}
```

Every ghost-rule interval and planned B exception: [ghost-frame-index-8791.txt](/home/user/work-build/runs/p3/out/ghost-frame-index-8791.txt).

```text
9 violating input intervals; explicit plans 2 unplanned 7
3440x1300 Screen go,word:Print,word:Video@20,word:Motion@20 word:Video@20 [[14, 21]] planned NONE fallback True lateConflicts NONE out/chains/dumps-8791/ch-p8791-3440x1300-Screen-go_wordPrint_wordVideo@20_wordMotion@20.json
3440x1300 Screen go,word:Print,word:Video@20,word:Motion@20 word:Motion@20 [[10, 45]] planned NONE fallback True lateConflicts NONE out/chains/dumps-8791/ch-p8791-3440x1300-Screen-go_wordPrint_wordVideo@20_wordMotion@20.json
3440x1300 Screen go,down,down@50,down@50 down@50 [[14, 49]] planned cs-buildings-1,cs-lennietv-1,poyntz-1,stanfield-1,1352tonolli-2,lawrence-1,addison-1 fallback False lateConflicts NONE out/chains/dumps-8791/ch-p8791-3440x1300-Screen-go_down_down@50_down@50.json
3440x1300 Screen go,down,down@15,esc@30 down@15 [[14, 32]] planned NONE fallback True lateConflicts NONE out/chains/dumps-8791/ch-p8791-3440x1300-Screen-go_down_down@15_esc@30.json
3440x1300 Screen go,down,down@15,down@15 down@15 [[14, 16]] planned NONE fallback True lateConflicts NONE out/chains/dumps-8791/ch-p8791-3440x1300-Screen-go_down_down@15_down@15.json
3440x1300 Screen go,down,down@15,down@15 down@15 [[5, 42]] planned NONE fallback True lateConflicts NONE out/chains/dumps-8791/ch-p8791-3440x1300-Screen-go_down_down@15_down@15.json
3440x1300 Screen go,down,down@15,down@15,down@15 down@15 [[14, 16]] planned NONE fallback True lateConflicts NONE out/chains/dumps-8791/ch-p8791-3440x1300-Screen-go_down_down@15_down@15_down@15.json
3440x1300 Screen go,down,down@15,down@15,down@15 down@15 [[5, 13]] planned NONE fallback True lateConflicts NONE out/chains/dumps-8791/ch-p8791-3440x1300-Screen-go_down_down@15_down@15_down@15.json
2560x1300 Screen go,down,down@15,down@15 down@15 [[3, 11]] planned cs-lennietv-2 fallback False lateConflicts NONE out/chains/dumps-8791/ch-p8791-2560x1300-Screen-go_down_down@15_down@15.json
```

Quiet timing and resize values: [timing-summary.txt](/home/user/work-build/runs/p3/out/timing-summary.txt).

```text
QUIET RESIZE SUMMARY (maximum observed task; tasks <=50 are unreported)
8795 3440x1300 again maxTask 123 maxPiece 20 piecesOver50 0 nWindows 1
8795 3440x1300 hover maxTask 0 maxPiece 17 piecesOver50 0 nWindows 1
8795 3440x1300 resize maxTask 98 maxPiece 19 piecesOver50 0 nWindows 1
8795 3440x1300 rest maxTask 0 maxPiece 23 piecesOver50 0 nWindows 1
8795 3440x1300 turn maxTask 0 maxPiece 27 piecesOver50 0 nWindows 1
8791 3440x1300 again maxTask 0 maxPiece 16 piecesOver50 0 nWindows 1
8791 3440x1300 hover maxTask 0 maxPiece 15 piecesOver50 0 nWindows 1
8791 3440x1300 resize maxTask 0 maxPiece 16 piecesOver50 0 nWindows 1
8791 3440x1300 rest maxTask 0 maxPiece 22 piecesOver50 0 nWindows 1
8791 3440x1300 turn maxTask 0 maxPiece 19 piecesOver50 0 nWindows 1
PRESS/BACK/MID MEDIANS
SAMPLES press ('1440x900', 'sign', 'Print') 8795 5 expected5
SAMPLES press ('1440x900', 'sign', 'Print') 8791 5 expected5
press ('1440x900', 'sign', 'Print') P2 {'gap': 16.7, 'g12': 16.7, 'g200': 33.3, 'clickDur': 56, 'clickProc': 26.1} P3 {'gap': 16.7, 'g12': 16.7, 'g200': 33.3, 'clickDur': 56, 'clickProc': 29.2} delta {'gap': 0.0, 'g12': 0.0, 'g200': 0.0, 'clickDur': 0, 'clickProc': 3.1}
SAMPLES press ('1440x900', 'sign', 'Screen') 8795 5 expected5
SAMPLES press ('1440x900', 'sign', 'Screen') 8791 5 expected5
press ('1440x900', 'sign', 'Screen') P2 {'gap': 16.7, 'g12': 16.7, 'g200': 33.2, 'clickDur': 48, 'clickProc': 25.3} P3 {'gap': 16.7, 'g12': 33.4, 'g200': 33.4, 'clickDur': 56, 'clickProc': 30} delta {'gap': 0.0, 'g12': 16.7, 'g200': 0.2, 'clickDur': 8, 'clickProc': 4.7}
SAMPLES back ('1440x900', 'back', 'Print') 8795 5 expected5
SAMPLES back ('1440x900', 'back', 'Print') 8791 5 expected5
back ('1440x900', 'back', 'Print') P2 {'gap': 16.7, 'g12': 16.7, 'dur': 48, 'proc': 20} P3 {'gap': 16.7, 'g12': 16.6, 'dur': 56, 'proc': 27.4} delta {'gap': 0.0, 'g12': -0.1, 'dur': 8, 'proc': 7.4}
SAMPLES back ('1440x900', 'back', 'Screen') 8795 5 expected5
SAMPLES back ('1440x900', 'back', 'Screen') 8791 5 expected5
back ('1440x900', 'back', 'Screen') P2 {'gap': 16.7, 'g12': 16.6, 'dur': 56, 'proc': 21.6} P3 {'gap': 16.7, 'g12': 16.8, 'dur': 56, 'proc': 24.9} delta {'gap': 0.0, 'g12': 0.2, 'dur': 0, 'proc': 3.3}
SAMPLES back ('1440x900', 'esc', 'Print') 8795 5 expected5
SAMPLES back ('1440x900', 'esc', 'Print') 8791 5 expected5
back ('1440x900', 'esc', 'Print') P2 {'gap': 16.7, 'g12': 16.6, 'dur': 48, 'proc': 19.6} P3 {'gap': 16.7, 'g12': 16.7, 'dur': 48, 'proc': 20.9} delta {'gap': 0.0, 'g12': 0.1, 'dur': 0, 'proc': 1.3}
SAMPLES back ('1440x900', 'esc', 'Screen') 8795 5 expected5
SAMPLES back ('1440x900', 'esc', 'Screen') 8791 5 expected5
back ('1440x900', 'esc', 'Screen') P2 {'gap': 16.6, 'g12': 33.3, 'dur': 64, 'proc': 31.2} P3 {'gap': 16.6, 'g12': 16.7, 'dur': 56, 'proc': 25.2} delta {'gap': 0.0, 'g12': -16.6, 'dur': -8, 'proc': -6.0}
DELTAS OVER 8 MS MUST BE REPORTED AS FAILURES; censored/unobserved event medians have no pass claim.
```

Quick-step failures and exact part-2 comparison: [quick-failure-comparison.txt](/home/user/work-build/runs/p3/out/quick-failure-comparison.txt).

```text
label P2 52 cases 0 failures; P3 52 cases 0 failures
ghost P2 52 cases 0 failures; P3 52 cases 0 failures
stay P2 52 cases 0 failures; P3 52 cases 0 failures
under P2 52 cases 6 failures; P3 52 cases 0 failures
steps P2 52 cases 16 failures; P3 52 cases 4 failures
P3 1440x900-Screen-go_next_next@f6_next@f6.json empty 0 versus measured single-step 0; held [('next', 2), ('next@f6', 1), ('next@f6', 1)]
P2 ('FAIL', "empty 0 versus measured single-step 0; held [('next', 2), ('next@f6', 1), ('next@f6', 1)]")
P3 1440x900-Screen-go_wheel_wheel@f8_wheel@f8.json empty 0 versus measured single-step 0; held [('wheel', 2), ('wheel@f8', 0), ('wheel@f8', 0)]
P2 ('ok', "empty 0 versus measured single-step 0; held [('wheel', 1), ('wheel@f8', 0), ('wheel@f8', 0)]")
P3 1440x900-Print-go_next_next@f6_next@f6.json empty 0 versus measured single-step 0; held [('next', 2), ('next@f6', 1), ('next@f6', 1)]
P2 ('ok', "empty 0 versus measured single-step 0; held [('next', 1), ('next@f6', 1), ('next@f6', 0)]")
P3 1920x950-Screen-go_next_next@f6_next@f6.json empty 0 versus measured single-step 0; held [('next', 2), ('next@f6', 1), ('next@f6', 1)]
P2 ('ok', "empty 0 versus measured single-step 0; held [('next', 1), ('next@f6', 1), ('next@f6', 1)]")
speed P2 52 cases 0 failures; P3 52 cases 0 failures
```

Timing bound verdict: [timing-verdict.txt](/home/user/work-build/runs/p3/out/timing-verdict.txt).

```text
FAIL check 5, quiet 1440x900 Screen sign press: g12 median 16.7 ms on part 2, 33.4 ms on part 3; delta +16.7 ms exceeds +8 ms. Five samples in each build. This is a new timing regression.
Other compared press/back numerical median deltas are <=8 ms (some exactly +8). Only this size was measured; other sizes, mid-gap and idle were not run.
Check 6 subset: one 3440x1300 sample per build. Part 2 resize/again maxima 98/123 ms; part 3 has no task above the observer's 50 ms reporting threshold in either window. Part 3's maximum measured planning piece is 22 ms across all windows; resize/again pieces max 16 ms, over-50 count 0. This single sample meets those bounds and does not establish the full five-repeat/four-size result.
```

Visible path corrections: [path-index.tsv](/home/user/work-build/runs/p3/out/path-index.tsv) lists every
observed chain, input, part, first/last relative frame and maximum correction.
The corresponding detailed planned reasons are in [path-index.json](/home/user/work-build/runs/p3/out/path-index.json).
Cases without a captured film are not fully documented to 3.3's requested standard.

## Films, pictures and unfinished work

Earlier inspected hybrid sheets: [desktop return](/home/user/work-build/runs/p3/films/p3-back-1440x900-sheet.jpg)
and [phone Escape](/home/user/work-build/runs/p3/films/p3-esc50-412x730-sheet.jpg).
The frame folders are [desktop](/home/user/work-build/runs/p3/films/p3-back-1440x900) and [phone](/home/user/work-build/runs/p3/films/p3-esc50-412x730).
The desktop return dims the middle of the move instead of gathering bright
cards at the bottom; the phone Escape keeps the bright card inside the line.
The initial full-path correction sheets ([desktop](/home/user/work-build/runs/p3/films/development-full-path-back-1440x900-sheet.jpg),
[phone](/home/user/work-build/runs/p3/films/development-full-path-esc50-412x730-sheet.jpg)) showed bright clumps, which prompted
the hybrid dimming. Their intermediate frame folders were deleted after inspection. These are development films before the final independent ring/spur and
chained-motion fixes. These targeted looks do not count as inspecting the full
required part-2/part-3 film matrix.

Incomplete numbered checks: 3, 5, 6, 7, 8, 9, 10, 11.
The command ledger shows exactly where execution stopped. No remaining
command, repetition, film or picture is marked as passed.

The three part-2 Screen battery wrappers exited 2 after their Node checks
completed all 29/30 cases: an in-place edit shifted Bash's read position.
Errors remain in the command logs; only summary footers were recovered after
counting completed verdicts/dumps. Later wrapper invocations use unchanged
final text and pass bash -n.


## Part 3b

This section supersedes the open questions and development results in the Part 3
report above. P is /home/user/work-build/runs/p3b and G is
/home/user/work-build/gate. The final source fingerprint is linked below.
No git, install, deployment or external-network command was run. All new
scratch files, browser temporary files, logs and films are under P. Gate and
review sources were read without modification.

### Fixes and mechanisms

2.1. Sign and compass-word presses were still measuring road dimensions and
projecting an endpoint on the press, while card presses could use an idle-prepared
start. The final code uses that prepared start for signs, words and phones too,
preserves the phone's measured font, and prioritizes the aimed road's idle plan.
It also caches the live reduced-motion media query, removes repeated selector
work from card opacity, skips identical transform/text writes, and uses the
measured progress width instead of reading layout mid-paint. The first-200-ms
CPU profiles compare part 2, the prior build and the final source; the analysis
starts at the first sampled input handler and omits the pre-click actionability
lead-in. Profiles are diagnostic; the quiet press medians are the budget check.

The native step's ease, duration and immediate label update stay unchanged.
The quick-step comparison aligns real presses to the same RAF clock boundary:
the former arbitrary pause phase could put one build's first frame about 1 ms
after its start and the other's about 7 ms after it. From-rest held counts are
compared with the exact matched part-2 case; interrupted inputs still have the
one-frame limit. The test only controls its own clock and reads page state.

This does not establish a universal held-frame pass: the broader unaligned
battery still reports two held-frame failures (one exact part-2 case also fails,
one does not). The aligned quick set required for 2.1 passes all 16 cases.

2.2. The old-envelope fallback is removed. The numeric path sampler finds the
last obstruction to each arrival, then waits at <=.05 until it is permanently
clear. If the strict schedule exceeds B, it selects one hint by clear area /
least overlap at the first excess and retains that card for the run. Other
arrivals wait until clear of it and earlier arrivals. The hint stays within
the envelope; no two arriving objects above .05 may overlap. The reader checks
that the hint exception is needed against the supplied B reference (zero for a
native step), rejects overlapping arriving pairs, and lists every actual unclear
hint frame. Strict raw counts from overlap.py and rev3.py are also retained;
those readers do not recognize the new one-hint exception.

This scheduling is still incomplete. The final E run at 1440x900 on Screen
finds Screen#5 still capped near .57 before the last frame, then jumping to 1
(a .429 step in the plain turn). The repeated turn also fails. The unchanged
from-rest T and the ban on an old-envelope fallback have not been reconciled
for that late-clearance case. These are current-build regressions; the complete
E failure list and matching part-2 results below govern.
The stepped turn gate also catches end-of-turn opacity jumps on Motion back
at 1440x900 (Screen#4) and Print back at 412x730 (Motion#0), as well as Screen
out at 1440x900 (Screen#5). They have no matching part-2 opacity-step tag.

The broader ghost reader also still fails the 2560x1300 Screen chain
`go,word:Print,word:Video@20,word:Motion@20`: 37 unsafe observations, against
42 in part 2. The four required ghost fixtures pass, but this additional size
is not fixed. All broad arriving fades are monotone and within the old envelope.

2.3. The reported 27-frame wide-window label run consists of 25 from-rest frames
before the interruption and two after it. Under PART3B section 1, the bound is
applied after the interrupted input. The label reader now uses that scope; the
from-rest .4/.6 schedule and immediate text hand-offs have not been changed.
The raw rev3.py whole-chain label count is reported, not hidden.

Prior-source reproductions are in [before-overlap.txt](/home/user/work-build/runs/p3b/out/before-overlap.txt),
[before-rev3.txt](/home/user/work-build/runs/p3b/out/before-rev3.txt), and the
[before dumps](/home/user/work-build/runs/p3b/out/before-8791).

2.4. The final Part 3 build still reproduced the arriving-text fade-back. Its
parent card first let the words rise, then dimmed for safety. The text now waits
at the parent's .095 safety floor through the parent's last dim interval and
uses its matching 192 ms ramp. This cap is only used for text on a staying
parent that dims; an arriving parent on a corrected path does not get an
unnecessary delay. Both painting and the numeric path model use the same rule.
An earlier version applied that delay too broadly and caused end-of-turn opacity
jumps; those failed checks are preserved separately.

2.5. The safety planner now covers fading crossroads cards as well as immediate
stayers, so a later Escape can bring them back without exposing an outside
card. It plans the dim or box correction ahead. A caption/year's correction
extent grows during the 192 ms before it first becomes bright, rather than
suddenly adding the full caption box when its opacity crosses .01. This removes
the earlier Print path kink, but the final full E run finds a separate Screen
repeatability failure at 2560x1300 (2.9 px for ordinary boxes and 10.2 px when
year labels are included). That new failure remains unresolved. The travelling name,
compass paths and from-rest nominal durations are untouched. All old path cases
remain listed, and the new index lists every observed correction and frame.

### Final-code checks

The entry point is `python3 P/check-final.py`. Exact expanded commands and
exit statuses are in [commands.txt](/home/user/work-build/runs/p3b/out/commands.txt)
and [exits.tsv](/home/user/work-build/runs/p3b/out/exits.tsv). The unchanged part-2
70-press and 16-chain baselines were run first and reused after source fixes;
their original commands and failed earlier current-build runs are preserved in
P/out/candidate-a and P/out/candidate-b. The eight part-2 named fixtures and two
films were also completed before the final current-build runs. Existing Part 3
part-2 dumps supply the matched baseline for check 3, as PART3B permits.

All reported final current-build checks use the final packed source. Earlier
candidate passes are not substituted for a final-source check. A command's
exit status alone does not establish a gate pass; the printed failure tags and
raw-reader limits are included below.

| Check | Command | Final result |
| --- | --- | --- |
| 1 | `First four commands of P/check-final.py` | Commands completed. Basics/data/syntax/media hashes; see exact logs. |
| 2 | `G/r4/press-d.mjs; P/p3-chain-step.mjs; P/p3-*.py; G/r4/overlap.py; rev3.py; G/r4/sheet.py` | Commands completed. All named fault fixtures, four-size quiet timing, matched quick steps and four 0-64 frame films. |
| 3 | `P/p3-road-chains.sh (four sizes); P/p3-chain-battery.sh (1440 Screen); G/r4/e-check.mjs (three sizes)` | Commands completed. Original verdicts and all readers, matched frozen part-2 dumps. Every failure is below. |
| 4 | `G/gate-turn.mjs, --clock and real time, part 2 first` | Commands completed. Fresh baseline/current gates; only the accepted stepper label and round Back are excluded from the raw geometry comparison. |

Current static-check logs: [basics](/home/user/work-build/runs/p3b/out/basics.txt), [data](/home/user/work-build/runs/p3b/out/data.txt), [syntax](/home/user/work-build/runs/p3b/out/syntax.txt), [media hashes](/home/user/work-build/runs/p3b/out/assets.txt).

Check 1: basics FAILS 0 (1440x900 and 412x730, no browser errors); data FAILS 0 (1246 strings, 41 jobs, 61 parts and 202 picture dimensions); every JS/MJS syntax command exited 0; all 206 media hashes match.

### Timing and held bounds

| Size / control / road | g12 part 2 / current (ms) | Handler part 2 / current (ms) | Delta worst 200 ms | Delta press-to-paint | Result |
| --- | --- | --- | --- | --- | --- |
| 1440x900 / sign / Screen | 16.7 / 16.7 | 28.1 / 12.1 | 16.5 | -8 | FAIL in additional metric |
| 1440x900 / sign / Print | 33.3 / 16.7 | 30.6 / 7.7 | -16.5 | -16 | within bounds |
| 412x730 / sign / Screen | 16.7 / 16.7 | 27.4 / 15.4 | 16.7 | -8 | FAIL in additional metric |
| 412x730 / sign / Print | 16.7 / 16.6 | 22.6 / 10.1 | 16.5 | 0 | FAIL in additional metric |
| 412x730 / word / Screen | 16.6 / 16.6 | 24.7 / 10.9 | 0.1 | -8 | within bounds |
| 412x730 / word / Print | 16.7 / 16.7 | 23.4 / 8.9 | -16.5 | -8 | within bounds |
| 1920x950 / sign / Screen | 16.7 / 16.7 | 23.1 / 9.9 | 0.0 | -8 | within bounds |
| 1920x950 / sign / Print | 16.7 / 16.7 | 21.4 / 8.7 | 0.1 | -8 | within bounds |
| 1920x950 / card / Screen | 16.7 / 16.7 | 8.4 / 8.5 | 0.0 | 0 | within bounds |
| 1920x950 / card / Print | 16.7 / 16.6 | 8.7 / 8.3 | 16.5 | 0 | FAIL in additional metric |
| 2560x1300 / sign / Screen | 16.8 / 16.6 | 23.5 / 9.7 | 0.0 | -16 | within bounds |
| 2560x1300 / sign / Print | 16.7 / 16.7 | 26.8 / 10.1 | 0.0 | -16 | within bounds |
| 2560x1300 / card / Screen | 16.7 / 16.7 | 8.4 / 9.4 | 0.1 | 16 | FAIL in additional metric |
| 2560x1300 / card / Print | 16.7 / 16.7 | 8.6 / 8.4 | 0.0 | 16 | FAIL in additional metric |

Five presses per cell, 70 per build. [All medians, counts and deltas](/home/user/work-build/runs/p3b/out/timing/compare.txt) include press-to-paint and the first-200-ms maximum frame gap, as well as the specified g12 (+8 ms) and handler (+5 ms) bounds.

All specified g12/handler cells meet +8/+5 ms in this run. Four additional worst-first-200-ms median gap comparisons and two press-to-paint comparisons exceed the older +8 ms bound. These are unresolved performance failures, even though the specific initial-gap/handler fault is improved. The detailed numbers above and raw logs take precedence over earlier candidate passes.

Quick-step held comparison: 16 matched chains per build, all from-rest held counts 1 against part 2 held 1; every interrupted input <=1, and empty runs 0. [Current counts and matched limits](/home/user/work-build/runs/p3b/out/quick-8791/steps.txt); [part 2](/home/user/work-build/runs/p3b/out/quick-8795/steps.txt).

The first timing attempt failed five specified gap/handler cells and one additional press-to-paint cell; the second candidate fixed timing but revealed end pops in broader checks. [Candidate A](/home/user/work-build/runs/p3b/out/candidate-a) and [candidate B](/home/user/work-build/runs/p3b/out/candidate-b) preserve those failures. They are not final-source results. Diagnostic CPU samples and the filtered 200 ms analysis are [here](/home/user/work-build/runs/p3b/out/profile-comparison.txt).

### Every verdict and reader result


quick dump readers (part 2 / current):

- overlap: STRICT 0; ENVELOPE 0; FADES BACK 0 / STRICT 0; ENVELOPE 0; FADES BACK 0.
- label: FAILS 0 / FAILS 0.
- ghost: FAILS 0 / FAILS 0.
- stay: FAILS 0 / FAILS 0.
- under: FAILS 0 / FAILS 0.
- speed: FAILS 0 / FAILS 0.
- steps: FAILS 0 / FAILS 0.

fixes dump readers (part 2 / current):

- overlap: STRICT 74; ENVELOPE 0; FADES BACK 0 / STRICT 24; ENVELOPE 0; FADES BACK 0.
- label: FAILS 0 / FAILS 0.
- ghost: FAILS 7 / FAILS 0.
- stay: FAILS 3 / FAILS 0.
- under: FAILS 4 / FAILS 0.
- speed: FAILS 2 / FAILS 0.

matrix dump readers (part 2 / current):

- overlap: STRICT 430; ENVELOPE 0; FADES BACK 0 / STRICT 98; ENVELOPE 0; FADES BACK 0.
- label: FAILS 12 / FAILS 0.
- ghost: FAILS 53 / FAILS 1.
- stay: FAILS 25 / FAILS 0.
- under: FAILS 41 / FAILS 0.
- speed: FAILS 13 / FAILS 0.
- steps: FAILS 6 / FAILS 2.

Raw rev3.py observations (counts of rows with nonzero values, not adjusted verdicts):

| Group / build | Cases | Label | Ghost | Stay | Under | Log |
| --- | --- | --- | --- | --- | --- | --- |
| fixes / 8795 | 8 | 8 | 7 | 3 | 4 | [raw](/home/user/work-build/runs/p3b/out/fixes-8795/rev3.txt) |
| fixes / 8791 | 8 | 8 | 4 | 0 | 0 | [raw](/home/user/work-build/runs/p3b/out/fixes-8791/rev3.txt) |
| matrix / 8795 | 81 | 53 | 51 | 28 | 41 | [raw](/home/user/work-build/runs/p3b/out/matrix-8795/rev3.txt) |
| matrix / 8791 | 81 | 63 | 32 | 2 | 0 | [raw](/home/user/work-build/runs/p3b/out/matrix-8791/rev3.txt) |

Matched broad baseline dump files missing: 0. [List](/home/user/work-build/runs/p3b/out/matrix/baseline-missing.txt).

[Every failing current verdict/tag and its exact part-2 result](/home/user/work-build/runs/p3b/out/failure-comparison.txt). Matching a cell/tag does not imply the messages have the same cause.

```text
quick: current 16 original verdicts, 0 failures; matching part 2 16 verdicts, 0 failures
fixes: current 8 original verdicts, 0 failures; matching part 2 8 verdicts, 0 failures
matrix: current 65 original verdicts, 1 failures; matching part 2 65 verdicts, 1 failures
quick/label: current 16 cases, 0 failures; part 2 16 cases, 0 failures
quick/ghost: current 16 cases, 0 failures; part 2 16 cases, 0 failures
quick/stay: current 16 cases, 0 failures; part 2 16 cases, 0 failures
quick/under: current 16 cases, 0 failures; part 2 16 cases, 0 failures
quick/steps: current 16 cases, 0 failures; part 2 16 cases, 0 failures
quick/speed: current 16 cases, 0 failures; part 2 16 cases, 0 failures
fixes/label: current 8 cases, 0 failures; part 2 8 cases, 0 failures
fixes/ghost: current 8 cases, 0 failures; part 2 8 cases, 7 failures
fixes/stay: current 8 cases, 0 failures; part 2 8 cases, 3 failures
fixes/under: current 8 cases, 0 failures; part 2 8 cases, 4 failures
fixes/steps: current 0 cases, 0 failures; part 2 0 cases, 0 failures
fixes/speed: current 8 cases, 0 failures; part 2 8 cases, 2 failures
matrix/label: current 81 cases, 0 failures; part 2 81 cases, 12 failures
matrix/ghost: current 81 cases, 1 failures; part 2 81 cases, 53 failures
matrix/stay: current 81 cases, 0 failures; part 2 81 cases, 25 failures
matrix/under: current 81 cases, 0 failures; part 2 81 cases, 41 failures
matrix/steps: current 33 cases, 2 failures; part 2 33 cases, 6 failures
matrix/speed: current 81 cases, 0 failures; part 2 81 cases, 13 failures
E: current 128 case verdicts, 9 failures; matching part 2 128 verdicts, 0 failures
gate clock: part 2 FAILS 10; current FAILS 11
gate real: part 2 FAILS 15; current FAILS 13
```

[All retained printed failures](/home/user/work-build/runs/p3b/out/all-failure-lines.txt) includes canceled and unsuccessful development candidates. The early parallel development wrapper exited 143 with no verdict; a later controlled rerun produced the results. One read-only inspection command had an unmatched-parenthesis SyntaxError and was corrected; it did not change the page. A read-only lookup for an old comparison text file exited 2 because that file was absent; the current comparison was subsequently generated successfully. [Development command errors](/home/user/work-build/runs/p3b/out/development-errors.txt).

### Hint exceptions, paths and films

- [Every unclear hint frame, grouped into inclusive ranges](/home/user/work-build/runs/p3b/out/hint-exceptions.txt).
- [The complete individual frame lists](/home/user/work-build/runs/p3b/out/hint-exceptions.json).
- [Every prior case plus observed current path corrections and visible frames](/home/user/work-build/runs/p3b/out/path-index.tsv).
- [Planned reasons and correction distances](/home/user/work-build/runs/p3b/out/path-index.json).
- [The unchanged prior Part 3 path-case list](/home/user/work-build/runs/p3b/out/path-index-p3.tsv).

No two overlapping arriving objects above .05 are exempted. The hint-aware reader also checks the B exception against the supplied reference. Raw overlap.py/rev3.py can still report the documented one-hint obstruction; their strict counts are not zero claims. A raw whole-chain label count may include the explicitly exempted from-rest frames.

I inspected all four final sheets and the comparison crop. In part 2, several faint objects gather near the heading and compass around f24-f48. In the revised build the weaker silhouettes remain at <=.05, one stronger hint persists, and the other cards brighten after separating. At f56 some cards are deliberately dimmer than part 2; the recorded chains continue to their final target.

- 2560x1300: [part 2 sheet](/home/user/work-build/runs/p3b/films/down-8795-2560x1300-sheet.jpg), [current sheet](/home/user/work-build/runs/p3b/films/down-8791-2560x1300-sheet.jpg); [part 2 frames 0-64](/home/user/work-build/runs/p3b/films/down-8795-2560x1300), [current frames 0-64](/home/user/work-build/runs/p3b/films/down-8791-2560x1300).
- 3440x1300: [part 2 sheet](/home/user/work-build/runs/p3b/films/down-8795-3440x1300-sheet.jpg), [current sheet](/home/user/work-build/runs/p3b/films/down-8791-3440x1300-sheet.jpg); [part 2 frames 0-64](/home/user/work-build/runs/p3b/films/down-8795-3440x1300), [current frames 0-64](/home/user/work-build/runs/p3b/films/down-8791-3440x1300).
- [Comparison crop](/home/user/work-build/runs/p3b/films/hint-comparison.jpg).

[Film completeness](/home/user/work-build/runs/p3b/out/film-completeness.txt): all four folders contain exactly 65 indexed frames, 0-64. Frame 1 is named f001u.png by the recorder; the u marks an unpainted snapshot, not an omitted frame. All four cleaned sheets were regenerated and inspected.

### Turn comparison and remaining scope

The comparison omits only the stepper label (including its own text record) and round Back, as PART3B directs. The pill and all other elements remain compared. Every changed stepped summary/raw cell is in [turn-comparison-clock.txt](/home/user/work-build/runs/p3b/out/turn-comparison-clock.txt). Accepted 3.3 paths remain in the path index; other differences or failures are not filtered away.

Files changed: src/core.js (cached live motion query), src/winds.js (prepared starts and the planned ghost/text/safety corrections), dist/ (repacked), BUILD.md (status and this appended section), part-3 checker helpers (new clarified rules, clock alignment and usable run wrappers), and P (all new tools/evidence). css/base.css and content/media data were not changed in 3b. BUILD-p2.md remains unchanged. [Final hashes](/home/user/work-build/runs/p3b/out/final-sha256.txt); [unchanged-through-checks verification](/home/user/work-build/runs/p3b/out/final-source-check.txt).

Per instruction, I did not run the remaining timing modes, resize repetitions/state/remount sweep, first-second tests, focus/addresses, low sweep or the additional films/pictures for Dan. The original `runs/p3/run-check*.sh` entry points still work through the updated common helper; matching scripts and helpers are also under P. They use P/tmp and P/out and no longer have the expired Part 3 cutoff. No gate or rev file was edited.

[Final report/source integrity results](/home/user/work-build/runs/p3b/out/report-integrity.txt).

[Scratch cleanup record](/home/user/work-build/runs/p3b/out/scratch-cleanup.txt). Uncited development dumps and duplicate frame-zero pictures were removed after inspection; cited comparison dumps and frames 0-64 are retained.

Incomplete requested check groups: none by command completion; see every printed failure above.


## Part 3c

P is /home/user/work-build/runs/p3c; G is /home/user/work-build/gate.
This section includes PART3C's 09:07 addendum and section 6 correction. The exact-size budget table from
the first development checkpoint was removed before the final-source freeze.
No git, install, deployment or external-network command was run. New scratch,
browser temporary files, logs and films are under P. Gate/review files were
read without modification.

Final checks completed on unchanged C2. All 128 applicable E cases, all 14 quiet timing cells, all 15 required ghost zero-opacity fixtures, and all 36 road-chain verdicts pass.

Remaining failures are reported without changing C2, as PART3C section 6 directs:

- Battery steps: go1,round holds 2 on the initial Round against part 2's 1; go,pill,round@40,pill@40 holds 2 on the initial pill against part 2's 1. Its interrupted Round holds 1 here versus part 2's 2. The specifically requested first Next holds 1 on both builds.
- Off-list 1920x1080 go,down,down@15,down@15: empty run 9 against part 2's 8. All other added-size fixture empty runs are within the matched baseline.
- The battery's original go,down verdict still fails the from-rest name gap: 15 frames here, 16 in part 2, bound 13. The accepted from-rest schedule is retained.

The stepped gate has no new tag or excess opacity cell; the corrected three-run rule has no new recurrence fault. Six cases are skipped by E's unchanged applicability rules, rather than counted as passes.

### Fixes and mechanisms

2.1. Arriving cards wait at zero, rather than .05, while their planned object
boxes are obstructed. The old envelope still limits their rise. A 192 ms fade
starts at the safe sampled boundary; no old-envelope fallback is restored.
The planner uses the same rule at every size: the longest empty run of this
turn's old envelope is its bound; a native step retains zero. If strict waiting
would exceed that bound, it selects one clear or least-overlap hint, retains
that hint, and schedules all other arrivals clear of it. The candidate overlap
scores and selection time are included in the recorded motion notes.

The reader checks zero for every obstructed non-hint arrival, permits at most
one hint, rejects overlapping arriving pairs, and prints every unclear hint
frame. The addendum allows the same-turn rule to choose a hint even when B
alone would not require it; those cases are separately indexed below. B remains
the empty-run check where defined. At off-list sizes the complete chain is
compared with the matched part-2 chain, without any exact-size product rule.

2.2. A turn's pose still reaches its target at the original data-turn-ms. Its
card opacity clock may continue there until each remaining cap reaches full.
The other positions, labels and controls have already reached their targets;
inputs can retarget during the remaining fade. data-moving stays true until
the last planned fade is complete, so E and the gate read the settled end.
The final layout no longer removes a late card's cap while it is still faint.
The former ghost-conflict duration stretch is removed: the speed/path budget
chooses the pose duration, and visibility finishes on its separate elapsed clock.

2.3. The diagnostic plain/again pairs had identical captured prepared-plan fields, yet
sampling from performance.now() at different points between RAF callbacks
painted different points near the safety path's bends. Turns now start on the
last actual RAF timestamp. A lightweight callback maintains that timestamp and
is canceled on destroy. The native step's ease and duration are unchanged.
A trial using document.timeline.currentTime was wrong under Playwright's clock
and stretched turns; it was replaced, and all of those failed development
outputs remain separate from the final-source results.

E creates a fresh page for each case. Its second case therefore does not reuse
the first page's in-memory turn plan. Idle preparation can still finish at a
different point in those pages; the RAF start gives both paths the same clock.
The shared learned empty bound was also removed, so a prior turn or idle job
cannot change the next turn's bound.

2.4. The 2560 word chain previously used a learned bound of 18 while B allowed
31; that raised an unclear hint the former reader rejected. After the addendum,
the page uses its same-turn bound, and the reader recognizes the permitted
extra hint while retaining zero/non-overlap/envelope checks and the independent
B check. No B values are embedded in the page.

2.5. The previous first-200-ms profile showed clipping's opacity ancestry as a
large cost. The clip painter now reads the inline opacity values that this
component owns, instead of repeatedly computing style through the same tree.
Repeated opacity/ARIA writes are skipped, each static card's picture nodes are
cached, and the prepared start supplies the measured sign box to seatName,
avoiding another live layout read on the press. The existing cold path still
runs immediately; no wait for idle preparation was added. The exact held Next
case and the quiet medians/retakes below are the acceptance evidence.

2.6. Three real-time gates per build are compared by size, direction and tag.
Under section 6, a current tag in at least two runs is a new fault only when
part 2 never shows that tag. Every tag seen in part 2 is listed as its behavior;
the two earlier 2/3-versus-1/3 recurrences do not trigger a source change. The identical 3b part-2 real-time
run supplies run 1, followed by two fresh part-2 runs before the three current
runs. The stepped comparison omits only the accepted stepper label and round
Back; all other boxes and raw tags remain visible.

### Final-code commands and evidence

The run starts with `python3 P/check-final.py`; after the deliberate user stop,
`python3 P/resume-pool.py` restarts only the remaining pool and readers. It logs expanded commands,
actual UTC dates and exit statuses. A zero process exit is not treated as a
passing gate: the printed verdicts and raw JSON are audited below. The source
fingerprint and final unchanged-through-checks verification are linked below.

The unchanged part-2 five-press baseline, stepped gate, one real-time gate,
known ghost/battery/road dumps and E results are reused where the command is
identical, as PART3C permits. The two new sizes were run on part 2 first in
this part. Each receives all five listed fixture instances; those five entries
contain three distinct input sequences, so the duplicated source fixtures are
recorded as separate repetitions.

| Check | Commands | Result |
| --- | --- | --- |
| 1 | `node p3-basics.mjs; node tools/p2-data-check.mjs; node --check; SHA-256 media comparison` | Commands completed. Basics/data/syntax/media hashes. |
| 2 | `G/r4/press-d.mjs; G/gate-turn.mjs; G/r4/e-check.mjs; p3-chain-battery.sh; p3-chain-step.mjs; ghost/overlap/rev3/steps readers; sheet.py` | Commands completed. Every fix and both addendum sizes. |
| 3 | `p3-road-chains.sh at four sizes, all readers` | Commands completed. Every own verdict and matched part-2 dump. |

[Expanded commands and actual dates](/home/user/work-build/runs/p3c/out/commands.txt); [all exit statuses](/home/user/work-build/runs/p3c/out/exits.tsv); [progress notes](/home/user/work-build/runs/p3c/progress.md).

Syntax check: PASS, node --check exited 0, as recorded in exits.tsv.

Check 1 results: basics: FAILS 0; data: FAILS 0; syntax: see exit status; assets: media 206 FAILS 0 []. The data check compares 1246 strings, 41 jobs, 61 parts and 202 dimensions; the media check compares 206 files.

### Quiet timing and held frames

| Size / input / road | Five-press result | Final count per build | g12 P2 / current | g200 P2 / current | Paint P2 / current | Handler P2 / current | Final result |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1440x900 / sign / Screen | pass | [5, 5] | 16.7 / 16.7 | 16.8 / 16.8 | 56 / 40 | 28.1 / 8 | within bounds |
| 1440x900 / sign / Print | pass | [5, 5] | 33.3 / 16.6 | 33.3 / 16.7 | 56 / 40 | 30.6 / 7.6 | within bounds |
| 412x730 / sign / Screen | pass | [5, 5] | 16.7 / 16.7 | 16.7 / 16.8 | 56 / 48 | 27.4 / 8.2 | within bounds |
| 412x730 / sign / Print | pass | [5, 5] | 16.7 / 16.6 | 16.8 / 16.7 | 56 / 48 | 22.6 / 7.6 | within bounds |
| 412x730 / word / Screen | pass | [5, 5] | 16.6 / 16.7 | 16.7 / 16.7 | 56 / 48 | 24.7 / 9.5 | within bounds |
| 412x730 / word / Print | pass | [5, 5] | 16.7 / 16.7 | 33.3 / 16.7 | 56 / 48 | 23.4 / 7.4 | within bounds |
| 1920x950 / sign / Screen | pass | [5, 5] | 16.7 / 16.6 | 33.3 / 33.3 | 56 / 48 | 23.1 / 8.4 | within bounds |
| 1920x950 / sign / Print | pass | [5, 5] | 16.7 / 16.7 | 33.3 / 33.4 | 56 / 56 | 21.4 / 7.6 | within bounds |
| 1920x950 / card / Screen | pass | [5, 5] | 16.7 / 16.7 | 33.3 / 33.3 | 48 / 56 | 8.4 / 8.4 | within bounds |
| 1920x950 / card / Print | pass | [5, 5] | 16.7 / 16.6 | 16.8 / 16.8 | 48 / 48 | 8.7 / 8.2 | within bounds |
| 2560x1300 / sign / Screen | pass | [5, 5] | 16.8 / 16.7 | 33.4 / 33.5 | 64 / 64 | 23.5 / 8.1 | within bounds |
| 2560x1300 / sign / Print | pass | [5, 5] | 16.7 / 16.7 | 33.4 / 33.4 | 64 / 64 | 26.8 / 10.4 | within bounds |
| 2560x1300 / card / Screen | pass | [5, 5] | 16.7 / 16.6 | 33.3 / 33.4 | 48 / 56 | 8.4 / 9.3 | within bounds |
| 2560x1300 / card / Print | pass | [5, 5] | 16.7 / 16.7 | 33.4 / 33.3 | 56 / 56 | 8.6 / 8.5 | within bounds |

Five-press misses: 0. Final comparison misses: 0. Every missed cell receives ten presses/build, part 2 first; the original press-d command also records sign presses when it retakes a card cell. The table uses the requested target cell. [Five-press results](/home/user/work-build/runs/p3c/out/timing/compare-five.txt); [final medians and deltas](/home/user/work-build/runs/p3c/out/timing/compare.txt); [superseded C1 retake logs](/home/user/work-build/runs/p3c/out/candidate-c1/timing/retakes). No five-press failure is erased by a retake pass.

No final-source cell required a ten-press retake.

Battery steps 8795: FAILS 1. [Every held count and matched limit](/home/user/work-build/runs/p3c/out/battery-8795/steps.txt).

Battery steps 8791: FAILS 2. [Every held count and matched limit](/home/user/work-build/runs/p3c/out/battery-8791/steps.txt).

A fresh current go,pill calibration supplies the measured single-step empty bound. From-rest held counts use the exact matched part-2 case; interrupted inputs keep the one-frame limit. The requested go,next,esc@30,next@30 line is retained in the steps log, including its first Next.

### Every chain and reader result

- ghost-own: {"cases": 5, "failures": 0, "baselineMatched": 5, "baselineFailures": 0}.
- offlist-own: {"cases": 10, "failures": 0, "baselineMatched": 10, "baselineFailures": 0}.
- battery-own: {"cases": 31, "failures": 1, "baselineMatched": 31, "baselineFailures": 1}.
- roads-own: {"cases": 36, "failures": 0, "baselineMatched": 36, "baselineFailures": 0}.
- E: {"cases": 128, "failures": 0, "baselineMatched": 128, "baselineFailures": 0, "skippedByE": 12}.

ghost readers (part 2 / current):

- ghost: ['FAILS 5'] / ['FAILS 0']. [part 2](/home/user/work-build/runs/p3c/out/ghost-8795/ghost.txt); [current](/home/user/work-build/runs/p3c/out/ghost-8791/ghost.txt).
  Zero-line cases / highest unsafe non-hint opacity: 5 / 0.4499 on part 2; 5 / 0.0 current.
- overlap: ['STRICT 31', 'ENVELOPE 0', 'FADES BACK 0'] / ['STRICT 22', 'ENVELOPE 0', 'FADES BACK 0']. [part 2](/home/user/work-build/runs/p3c/out/ghost-8795/overlap.txt); [current](/home/user/work-build/runs/p3c/out/ghost-8791/overlap.txt).
- rev3: ['observation rows 5; nonzero label 5, ghost 5, stay 0, under 2; maxima label 3, ghost 424, stay 0, under 5, empty 12'] / ['observation rows 5; nonzero label 5, ghost 5, stay 0, under 0; maxima label 3, ghost 46, stay 0, under 0, empty 12']. [part 2](/home/user/work-build/runs/p3c/out/ghost-8795/rev3.txt); [current](/home/user/work-build/runs/p3c/out/ghost-8791/rev3.txt).

offlist readers (part 2 / current):

- ghost: ['FAILS 10'] / ['FAILS 0']. [part 2](/home/user/work-build/runs/p3c/out/offlist-8795/ghost.txt); [current](/home/user/work-build/runs/p3c/out/offlist-8791/ghost.txt).
  Zero-line cases / highest unsafe non-hint opacity: 10 / 0.4753 on part 2; 10 / 0.0 current.
- overlap: ['STRICT 65', 'ENVELOPE 0', 'FADES BACK 0'] / ['STRICT 24', 'ENVELOPE 0', 'FADES BACK 0']. [part 2](/home/user/work-build/runs/p3c/out/offlist-8795/overlap.txt); [current](/home/user/work-build/runs/p3c/out/offlist-8791/overlap.txt).
- rev3: ['observation rows 10; nonzero label 10, ghost 10, stay 0, under 10; maxima label 4, ghost 403, stay 0, under 16, empty 19'] / ['observation rows 10; nonzero label 10, ghost 10, stay 0, under 0; maxima label 4, ghost 45, stay 0, under 0, empty 19']. [part 2](/home/user/work-build/runs/p3c/out/offlist-8795/rev3.txt); [current](/home/user/work-build/runs/p3c/out/offlist-8791/rev3.txt).

battery readers (part 2 / current):

- steps: ['FAILS 1'] / ['FAILS 2']. [part 2](/home/user/work-build/runs/p3c/out/battery-8795/steps.txt); [current](/home/user/work-build/runs/p3c/out/battery-8791/steps.txt).

roads readers (part 2 / current):

- overlap: ['STRICT 222', 'ENVELOPE 0', 'FADES BACK 0'] / ['STRICT 56', 'ENVELOPE 0', 'FADES BACK 0']. [part 2](/home/user/work-build/runs/p3c/out/roads-8795/overlap.txt); [current](/home/user/work-build/runs/p3c/out/roads-8791/overlap.txt).
- label: ['FAILS 7'] / ['FAILS 0']. [part 2](/home/user/work-build/runs/p3c/out/roads-8795/label.txt); [current](/home/user/work-build/runs/p3c/out/roads-8791/label.txt).
- ghost: ['FAILS 33'] / ['FAILS 0']. [part 2](/home/user/work-build/runs/p3c/out/roads-8795/ghost.txt); [current](/home/user/work-build/runs/p3c/out/roads-8791/ghost.txt).
  Zero-line cases / highest unsafe non-hint opacity: 36 / 1.0 on part 2; 36 / 0.0 current.
- stay: ['FAILS 7'] / ['FAILS 0']. [part 2](/home/user/work-build/runs/p3c/out/roads-8795/stay.txt); [current](/home/user/work-build/runs/p3c/out/roads-8791/stay.txt).
- under: ['FAILS 21'] / ['FAILS 0']. [part 2](/home/user/work-build/runs/p3c/out/roads-8795/under.txt); [current](/home/user/work-build/runs/p3c/out/roads-8791/under.txt).
- speed: ['FAILS 12'] / ['FAILS 0']. [part 2](/home/user/work-build/runs/p3c/out/roads-8795/speed.txt); [current](/home/user/work-build/runs/p3c/out/roads-8791/speed.txt).
- steps: ['FAILS 0'] / ['FAILS 0']. [part 2](/home/user/work-build/runs/p3c/out/roads-8795/steps.txt); [current](/home/user/work-build/runs/p3c/out/roads-8791/steps.txt).
- rev3: ['observation rows 36; nonzero label 32, ghost 31, stay 10, under 21; maxima label 27, ghost 871, stay 52, under 35, empty 36'] / ['observation rows 36; nonzero label 32, ghost 25, stay 0, under 0; maxima label 27, ghost 71, stay 0, under 0, empty 36']. [part 2](/home/user/work-build/runs/p3c/out/roads-8795/rev3.txt); [current](/home/user/work-build/runs/p3c/out/roads-8791/rev3.txt).

The raw STRICT and rev3 observations include allowed one-hint obstructions and the accepted from-rest label schedule; they are retained without filtering. Raw rev3 empty counts cover the whole chain; f5 uses its own post-interruption window. The added-size comparison uses the complete recorded chain on both builds. The hint-aware zero reader is the new arrival rule. [Every current failure and exact part-2 verdict/tag](/home/user/work-build/runs/p3c/out/failure-comparison.txt); [all retained printed failures, including development](/home/user/work-build/runs/p3c/out/all-failure-lines.txt). Matching a cell/tag alone does not assert the same cause.

E 1440x900: [every verdict](/home/user/work-build/runs/p3c/out/e-1440x900.txt); [raw case frames](/home/user/work-build/runs/p3c/out/e-1440x900).

E 412x730: [every verdict](/home/user/work-build/runs/p3c/out/e-412x730.txt); [raw case frames](/home/user/work-build/runs/p3c/out/e-412x730).

E 2560x1300: [every verdict](/home/user/work-build/runs/p3c/out/e-2560x1300.txt); [raw case frames](/home/user/work-build/runs/p3c/out/e-2560x1300).

[Every case E itself skipped and its stated reason](/home/user/work-build/runs/p3c/out/e-skips.txt). Skips follow the unchanged E applicability rules; they are not counted as passes.

Off-list empty-run comparisons: [all ten matched fixture results](/home/user/work-build/runs/p3c/out/offlist-empty.txt).

```text
FAIL ch-p8791-1920x1080-Screen-go_down_down@15_down@15-fixture3.json empty 9 part 2 8
ok ch-p8791-1920x1080-Screen-go_down_down@f28_down@f28-fixture1.json empty 19 part 2 19
ok ch-p8791-1920x1080-Screen-go_down_down@f28_down@f28-fixture2.json empty 19 part 2 19
ok ch-p8791-1920x1080-Screen-go_wordPrint_wordVideo@20_wordMotion@20-fixture4.json empty 11 part 2 11
ok ch-p8791-1920x1080-Screen-go_wordPrint_wordVideo@20_wordMotion@20-fixture5.json empty 11 part 2 11
ok ch-p8791-2560x1440-Screen-go_down_down@15_down@15-fixture3.json empty 9 part 2 9
ok ch-p8791-2560x1440-Screen-go_down_down@f28_down@f28-fixture1.json empty 12 part 2 12
ok ch-p8791-2560x1440-Screen-go_down_down@f28_down@f28-fixture2.json empty 12 part 2 12
ok ch-p8791-2560x1440-Screen-go_wordPrint_wordVideo@20_wordMotion@20-fixture4.json empty 10 part 2 10
ok ch-p8791-2560x1440-Screen-go_wordPrint_wordVideo@20_wordMotion@20-fixture5.json empty 10 part 2 10
FAILS 1
```

### Turn gates

Stepped raw tags: part 2 10, current 8. New current cell/tags: []. Opacity cells over max(part 2, .09): [].

| Cell | Largest step P2 | Current | Allowed |
| --- | --- | --- | --- |
| 1440x900 Print out | 0.09 | 0.09 | 0.09 |
| 1440x900 Print back | 0.09 | 0.09 | 0.09 |
| 1440x900 Video out | 0.09 | 0.09 | 0.09 |
| 1440x900 Video back | 0.09 | 0.09 | 0.09 |
| 1440x900 Motion out | 0.09 | 0.09 | 0.09 |
| 1440x900 Motion back | 0.09 | 0.09 | 0.09 |
| 1440x900 Screen out | 0.09 | 0.09 | 0.09 |
| 1440x900 Screen back | 0.09 | 0.09 | 0.09 |
| 412x730 Print out | 0.09 | 0.09 | 0.09 |
| 412x730 Print back | 0.09 | 0.09 | 0.09 |
| 412x730 Video out | 0.09 | 0.09 | 0.09 |
| 412x730 Video back | 0.09 | 0.09 | 0.09 |
| 412x730 Motion out | 0.09 | 0.09 | 0.09 |
| 412x730 Motion back | 0.09 | 0.09 | 0.09 |
| 412x730 Screen out | 0.09 | 0.09 | 0.09 |
| 412x730 Screen back | 0.09 | 0.09 | 0.09 |

Real-time raw tag totals: part 2 [15, 12, 14]; current [11, 11, 11]. Recurrence faults: 0 (completion counts also apply). [Every tag and its three-run frequency](/home/user/work-build/runs/p3c/out/real-tag-frequency.tsv); [every message in every run](/home/user/work-build/runs/p3c/out/real-all-tags.json).

| Size / direction / tag | Part 2 occurrences | Current | Fault |
| --- | --- | --- | --- |
| 1440x900 / Motion out / B1 c | 0 | 1 | listed; current once |
| 1440x900 / Motion out / B1 c over two frames | 1 | 0 | Part 2 behavior |
| 1440x900 / Screen back / B1 c | 0 | 1 | listed; current once |
| 1440x900 / Screen back / B1 c over two frames | 3 | 2 | Part 2 behavior |
| 1440x900 / Screen back / name over | 3 | 1 | Part 2 behavior |
| 1440x900 / Screen out / B1 c | 1 | 1 | Part 2 behavior |
| 1440x900 / Screen out / B1 c over two frames | 2 | 2 | Part 2 behavior |
| 1440x900 / Screen out / name over | 1 | 2 | Part 2 behavior |
| 1440x900 / Video back / B1 c over two frames | 1 | 2 | Part 2 behavior |
| 1440x900 / Video out / B1 c | 1 | 0 | Part 2 behavior |
| 1440x900 / Video out / B1 c over two frames | 1 | 1 | Part 2 behavior |
| 412x730 / Motion back / B1 c over two frames | 1 | 0 | Part 2 behavior |
| 412x730 / Motion back / name over fading | 2 | 3 | Part 2 behavior |
| 412x730 / Motion out / B1 c over two frames | 1 | 1 | Part 2 behavior |
| 412x730 / Motion out / name over fading | 3 | 3 | Part 2 behavior |
| 412x730 / Print back / name over | 1 | 0 | Part 2 behavior |
| 412x730 / Print back / name over fading | 2 | 0 | Part 2 behavior |
| 412x730 / Print out / name over fading | 3 | 3 | Part 2 behavior |
| 412x730 / Screen back / B1 b | 1 | 0 | Part 2 behavior |
| 412x730 / Screen back / B1 c over two frames | 0 | 1 | listed; current once |
| 412x730 / Screen back / name over | 3 | 3 | Part 2 behavior |
| 412x730 / Screen out / B1 c over two frames | 1 | 0 | Part 2 behavior |
| 412x730 / Screen out / name over | 3 | 3 | Part 2 behavior |
| 412x730 / Video back / name over fading | 3 | 0 | Part 2 behavior |
| 412x730 / Video out / name over fading | 3 | 3 | Part 2 behavior |

[All stepped summary and raw painted-cell changes](/home/user/work-build/runs/p3c/out/turn-comparison-clock.txt). The stepper label and round Back, and only those accepted elements, are excluded from this geometry comparison.

### Hints, paths and inspected films

- [Every unclear hint frame, grouped into inclusive ranges](/home/user/work-build/runs/p3c/out/hint-exceptions.txt).
- [Full individual exception-frame lists](/home/user/work-build/runs/p3c/out/hint-exceptions.json).
- [All selected hints and candidate overlap scores](/home/user/work-build/runs/p3c/out/hint-selections.json).
- [Every rule-selected hint B alone did not need](/home/user/work-build/runs/p3c/out/hints-not-needed-by-B.txt).
- [All retained and current path cases/frames](/home/user/work-build/runs/p3c/out/path-index.tsv).
- [Current path reasons and distances](/home/user/work-build/runs/p3c/out/path-index.json).
- [Unchanged prior path list](/home/user/work-build/runs/p3c/out/path-index-p3b.tsv).

Hint selection summary: {'total': 45, 'notNeededByB': 19, 'offList': 12, 'moreThanOne': 0}. Path rows: {'retained': 529, 'current': 487}.

2560x1300: [current sheet](/home/user/work-build/runs/p3c/films/down-8791-2560x1300-sheet.jpg); [frames 0-64](/home/user/work-build/runs/p3c/films/down-8791-2560x1300).

3440x1300: [current sheet](/home/user/work-build/runs/p3c/films/down-8791-3440x1300-sheet.jpg); [frames 0-64](/home/user/work-build/runs/p3c/films/down-8791-3440x1300).

I inspected both current sheets (f0, f8, ..., f64), plus the full-size 3440 f32 and 2560 f40 frames. At those samples two cards are visible: Motion#2 is a clear arrival higher up the road, and Motion#0 is the recorded hint beside the compass. Its own caption is visible too. The other obstructed arrivals have no .05 silhouettes. Later frames show clear cards brightening separately and the road filling in. Both folders contain every frame 0-64 (frame 1 uses the recorder u suffix). The [visible-object geometry check](/home/user/work-build/runs/p3c/out/film-visible-objects.txt) confirms those two classifications; the sheet hashes are retained for comparison after final regeneration.


### Development failures, files and remaining scope

The initial size table was rejected by the addendum and removed. C1 quiet timing missed five five-press cells; all three completed ten-press retakes passed; two retakes were not completed before that checkpoint stopped. That source was then stopped to remove a half-sample visibility lead that could rise before conservative clearance between samples. Its printed results and interrupted command are retained under out/candidate-c1 and are superseded by C2 final-source checks. Development Screen E repeatability failed by 5.4 px before RAF normalization. The document-timeline trial stretched a turn to 151 frames, failed E and caused a stepped-gate click timeout; it was replaced by actual RAF timestamps. One isolated steps-reader run reported a missing calibration reference, while measuring the requested first Next as 1; the final battery adds that reference. Two orchestration calls had JavaScript parse errors before any command ran and were corrected. [failed development gate](/home/user/work-build/runs/p3c/out/preflight-clock.txt); [earlier repeatability failure](/home/user/work-build/runs/p3c/out/develop-e1440x900.txt); [invalid-clock development E](/home/user/work-build/runs/p3c/out/preflight-e1440x900.txt). None is substituted for a final-source pass.

[captured model fields](/home/user/work-build/runs/p3c/out/develop-model1440.txt); [three native checkpoint runs and dumps](/home/user/work-build/runs/p3c/out/native-repeat); [every historical C1 retake result](/home/user/work-build/runs/p3c/out/candidate-c1/timing/retake-summary.txt); [tooling errors and cancellations](/home/user/work-build/runs/p3c/out/development-errors.txt).

Section 6 reclassified the two C2 2/3-versus-1/3 real-time recurrences as Part 2 behavior. The pool was interrupted before C3 began; all C2 source hashes still matched, and the pool was restarted unchanged. Canceled commands and partial outputs are preserved in [interrupted-pool](/home/user/work-build/runs/p3c/out/interrupted-pool). No C3 product change was made.

Files changed: src/winds.js (zero waits, one universal hint bound, settled opacity tail, RAF start and painting cost); src/core.js (static picture-node cache); packed dist; BUILD.md; original part-3 common helper/readers and run-check3/run-check4 step baselines; P tools and evidence. Content/media data and css/base.css were not edited. [Frozen source hashes](/home/user/work-build/runs/p3c/out/final-sha256.txt); [unchanged-through-checks result](/home/user/work-build/runs/p3c/out/final-source-check.txt); [temporary-model-log scan](/home/user/work-build/runs/p3c/out/debug-scan.txt); [report/protected-file integrity](/home/user/work-build/runs/p3c/out/report-integrity.txt).

The original runs/p3/run-check*.sh entry points remain usable through the p3c common helper and current readers; all outputs and browser temporary files go under P. I did not run the other old timing modes, resize/state/remount repetitions, first-second/focus/address checks, low sweep, or additional films for Dan. No gate/review file was edited. [Scratch cleanup record](/home/user/work-build/runs/p3c/out/scratch-cleanup.txt).

Unreadable retained current dumps: [].

Incomplete requested check groups: none by command completion; all failures and comparisons above still apply.

## Part 3d

Report updated: Fri Dec  4 13:54:44 UTC 2026. Start was the recorded Fri Dec 4 12:35:05 UTC 2026.

**Section 2.1 is not fixed.** Final source retains C2 motion, including synchronous startPending and the old frameClock start. The motion experiment was removed after it regressed E. This is a partial Part 3d result, not a passing no-stall build.

Final retained changes are the picture fade clock/parent-opacity cache in src/core.js, picture-only guards against updating or releasing live fades during planning/projected layouts in src/winds.js, and publication of the freshly resized kind-list HTML. CSS is back to C2. dist/open-me.html and dist/work.html were repacked. Data and media content were retained.

The fade clock begins on its first RAF. Recomposition reuses that frame time and ceiling. The guards keep unpainted endpoint/idle layouts from modifying the live picture fade. Resize publication copies the kind lists computed in the resized measuring world, along with their styles and boxes.

Verification of retained scope: normalized winds exactly equals the original C2 snapshot after removing only those picture/resize edits: True; CSS byte-for-byte C2: True. [retention-proof.txt](/home/user/work-build/runs/p3d/out/final/retention-proof.txt); [final source/packed hashes](/home/user/work-build/runs/p3d/out/final/final-sha256.txt).

### Final-source checks

Only out/final/ contains checks of this final source. Earlier out/ and out/final-c2/ results are superseded candidates, not final-code passes.

| Check / command | Completion | Result |
|---|---|---|
| node P/p3-basics.mjs | done, exit 0 | ok 8791 412x730 errors ; ok 8791 one h1; FAILS 0 |
| node tools/p2-data-check.mjs | done, exit 0 | Compared every original string character-for-character in data and packed output: 1246 each strings; jobs 41 parts 61; Compared picture dimensions with reviewed packed page: 202; FAILS 0 |
| node --check, each src/*.js and tools/*.mjs | done, exit 0 | NOT RUN |
| SHA-256 every dist/media file against ref18d/media | done, exit 0 | media 206 FAILS 0 [] |

Picture command: `node G/probe-arrive.mjs <8791> F/arrive-N 412x730 1200 --early Print`, five quiet runs. P2 review q2 has 0/5 failures.

| Run | Completion | FAILS | Largest step/frame |
|---|---|---:|---:|
| 1 | done, exit 0 | 0 | 0.081 |
| 2 | done, exit 0 | 0 | 0.073 |
| 3 | done, exit 0 | 0 | 0.085 |
| 4 | done, exit 0 | 0 | 0.085 |
| 5 | done, exit 0 | 0 | 0.085 |

Resize command: byte-identical supplied `cross-return-x.mjs --builds p2=<8795>,p3=<8791> --sizes <group> --resize`; all 50 sizes distributed over eight groups. P2 is read first at each size. These are reduced-motion geometry reads, after the quiet fade browsers closed.

| Group | Completion |
|---|---|
| 0 | done, exit 0 |
| 1 | done, exit 0 |
| 2 | done, exit 0 |
| 3 | done, exit 0 |
| 4 | done, exit 0 |
| 5 | done, exit 0 |
| 6 | done, exit 0 |
| 7 | done, exit 0 |

Recorded size blocks: 50/50 (50 unique). Shared tap-timeout sizes: ['320x480', '800x260'], 12 state comparisons. Extra differences: 0; page-error blocks: 0.

| Retained-motion check | Completion | Printed result |
|---|---|---|
| road-chains 1440x900 | NOT COMPLETE | 7 own ok; 0 own FAIL; raw output retained |
| gate-turn --clock | done, exit 0 | 0 own ok; 0 own FAIL; raw output retained |
| ghost fixture 1, 2560x1300 | done, exit 0 | 1 own ok; 0 own FAIL; raw output retained |
| ghost fixture 2, 2560x1300 | done, exit 0 | 1 own ok; 0 own FAIL; raw output retained |
| ghost fixture 3, 2560x1300 | done, exit 0 | 1 own ok; 0 own FAIL; raw output retained |
| ghost fixture 4, 2560x1300 | done, exit 0 | 1 own ok; 0 own FAIL; raw output retained |
| ghost fixture 5, 2560x1300 | done, exit 0 | 1 own ok; 0 own FAIL; raw output retained |
| roads overlap | NOT COMPLETE | no summary yet |
| roads label | NOT COMPLETE | no summary yet |
| roads ghost | NOT COMPLETE | no summary yet |
| roads stay | NOT COMPLETE | no summary yet |
| roads under | NOT COMPLETE | no summary yet |
| roads speed | NOT COMPLETE | no summary yet |
| roads steps | NOT COMPLETE | no summary yet |
| roads rev3 | NOT COMPLETE | no summary yet |
| ghost-1 ghost | NOT COMPLETE | no summary yet |
| ghost-1 overlap | NOT COMPLETE | no summary yet |
| ghost-1 rev3 | NOT COMPLETE | no summary yet |
| ghost-2 ghost | NOT COMPLETE | no summary yet |
| ghost-2 overlap | NOT COMPLETE | no summary yet |
| ghost-2 rev3 | NOT COMPLETE | no summary yet |
| ghost-3 ghost | NOT COMPLETE | no summary yet |
| ghost-3 overlap | NOT COMPLETE | no summary yet |
| ghost-3 rev3 | NOT COMPLETE | no summary yet |
| ghost-4 ghost | NOT COMPLETE | no summary yet |
| ghost-4 overlap | NOT COMPLETE | no summary yet |
| ghost-4 rev3 | NOT COMPLETE | no summary yet |
| ghost-5 ghost | NOT COMPLETE | no summary yet |
| ghost-5 overlap | NOT COMPLETE | no summary yet |
| ghost-5 rev3 | NOT COMPLETE | no summary yet |

Clock gate P2/current raw failures: 10/8; tags P2 lacks: []; opacity-cell excesses: [].


### Discarded experiment and failures

I first profiled sign10 at 2560x1300 on P2 and C2 before editing. The matched 300 ms profile put about 97 ms in C2's complete numeric planning job versus about 34 ms in P2. Peak samples dominated, with ghost/safety passes and layout/clipping reads also costly. The first exploratory profile missed the retarget; it was repeated with the supplied reader sequence before choosing the change.

I tried (c), both slicing and cheaper planning: deterministic work counts, 16 ms peak samples with 8 ms safety guards, fewer passes, cached measurements, a fixed future handover and a first-painted-pose clock. It did not meet the six-ms ceiling or timing bounds. The experiment's full quiet suite reached 17.6 ms per numeric piece and 36.2 ms per idle piece; 114/114 held/rest and 7/40 continuing planned starts missed their deadline. Three from-rest timing cells failed the +8 ms comparison. E produced 81 ok and 47 FAIL across 128 applicable cases, with six skips; new failures included two-frame holds and missing picked-name/hand-over frames.

The motion, geometry/cache and containment changes were therefore removed. The remaining picture/resize edits do not change the plan's decisions. The earlier five-run fade result passed on the experiment; a subsequent C2 candidate without the picture guards failed 1/5 at 0.103. That failure was retained and led to the final picture guards and another five-run check above.

The experimental pool was interrupted. The first attempt to stop it by enumerating cross-session PIDs found none; Ctrl-C of its execution session then returned 130, just after a repack. Any recording active during that repack is invalid. The later final-c2 candidate pool was interrupted before the final guard edits. Neither interrupted batch is presented as a final-code check.

[experimental/baseline profiles](/home/user/work-build/runs/p3d/out/profiles.md); [experimental bounds table](/home/user/work-build/runs/p3d/out/real-bounds.md); [every experimental/P2 emitted long task](/home/user/work-build/runs/p3d/out/long-tasks.md); [experimental rest timing](/home/user/work-build/runs/p3d/out/rest-timing.md); [development checks](/home/user/work-build/runs/p3d/out/development-audit.md). All completed and partial output remains under P. A report-helper compile failed once on an unescaped apostrophe, was corrected, and the helper syntax then passed.

### Not run on the final source

The full required mid-real/early-real matrix, fresh final CPU profiles, press-d/back-d matrix and full E at 1440/2560 were not rerun after removing the motion experiment. They are NOT RUN on this final source, not passes. Section 2.1 remains the original C2 fault. Additional E at 412, roads at 412/2560 and the 1440 Screen battery are not triggered by the retained picture/resize-only changes; the conditional experiment recordings are non-final. No extra history/focus/remount/film matrix was run.

Any unfinished final commands in the tables above remain NOT COMPLETE. The 80-minute limit stopped further work; no complete Part 3d claim is made. No git, install, external-network or deployment command was run. All new scratch/output is under P. Gate/review files were not edited. Existing p3 check wrappers route to P with their supporting tools and passed shell syntax. BUILD-p2.md retains SHA-256 7c89d2e5c3170f38fba16f6eb1bc8bfdbbabb408b719ab7f9c6a95811d2e6d23.

[expanded commands](/home/user/work-build/runs/p3d/out/commands.txt); [process exits](/home/user/work-build/runs/p3d/out/exits.tsv); [actual date -u notes](/home/user/work-build/runs/p3d/progress.md).


| Section 2.1 bound | Required / P2 comparison | Final source |
|---|---|---|
| Long tasks after input | none, except the specified P2 allowances | NOT RUN; C2 synchronous job retained |
| Planning pieces | <=6 ms everywhere | NOT FIXED; full synchronous planning retained |
| RAF gaps | median/worst <= P2 +17/+17 ms | NOT RUN |
| Continuing still frames | 0 | NOT RUN |
| Sign/next/escape/early skip | <=1.5 | NOT RUN |
| Reversal/rest hold | median <= P2 +8 ms | NOT RUN |
| Moving gaps | median/worst <= P2 +8/+17 ms | NOT RUN |
| First step | no greater than prepared reference | NOT RUN |
| word20 skip | no greater than P2 worst at that size | NOT RUN |
| Clock | first painted pose after planning | NOT FIXED; old frameClock behavior retained |
| Same frames / 15-percent first speed | full E/stepped checks | Full final E NOT RUN; available reader results above |


Combined final ghost readers (all five completed fixtures):
```text
ZERO ch-p8791-2560x1300-Screen-go_down_down@f28_down@f28.json: highest neither-clear-nor-hint arriving opacity 0
ZERO ch-p8791-2560x1300-Screen-go_down_down@f28_down@f28.json: highest neither-clear-nor-hint arriving opacity 0
ZERO ch-p8791-2560x1300-Screen-go_down_down@15_down@15.json: highest neither-clear-nor-hint arriving opacity 0
ZERO ch-p8791-2560x1300-Screen-go_wordPrint_wordVideo@20_wordMotion@20.json: highest neither-clear-nor-hint arriving opacity 0
ZERO ch-p8791-2560x1300-Screen-go_wordPrint_wordVideo@20_wordMotion@20.json: highest neither-clear-nor-hint arriving opacity 0
FAILS 0
STRICT 23
ENVELOPE 0
FADES BACK 0
```

Final source SHA-256 verification and debug/model-log scan: [source-check.txt](/home/user/work-build/runs/p3d/out/final/source-check.txt); [debug-scan.txt](/home/user/work-build/runs/p3d/out/final/debug-scan.txt).

[every printed final failure line](/home/user/work-build/runs/p3d/out/final/failures.txt)

## Part 3e

P = /home/user/work-build/runs/p3e; G = /home/user/work-build/gate. This section reports only Part 3e. Earlier sections remain historical. Start: 17:38:22 UTC, 4 December 2026. Report written: Fri Dec  4 18:26:28 UTC 2026.

Final result: partial. The exact RAF anchor is implemented. Both road comparisons pass, all 128 applicable E cases pass, and there is no new turn-gate tag ID. The required battery comparison fails (15/30 differing chains). Six mid-turn runs exceed skip limits, one early-start hold median exceeds its limit, and two arrival probes fail. Every result is listed below.

The planned-turn clock is now anchored in its first painting RAF: that callback timestamp minus the interval between the last two painted frames before input, clamped to 4-34 ms. The ongoing RAF clock and velocity sampler retain their previous readings. The saved interval travels with pending turns, retarget snapshots and prepared starts. All turn q/elapsed values, fades, name handover, card paths and tails retain their existing shared elapsed clock. The original RAF argument can be stale after a long task; the measured recurrence and alternate-probe failures below remain unresolved. Native motions already read performance.now() after their work and are unchanged. The velocity sampler is unchanged. The plan, its decisions, synchronous startPending loop, duration and geometry are unchanged. Only src/winds.js and the two packed HTML files changed for this fix; core.js and CSS are unchanged.

Picture arrival review: core._fadeOpacity already sets its first timestamp from its first RAF, rather than the passed pre-read start option. No pre-plan arrival clock was found; core.js was left byte-identical to part 3d. The ten-run results below are the observation, including any failure. Item 4 consumed only the ten sequential probes plus source review, under 15 minutes.

### Check 1: basics, data, syntax, media

Commands, from design/work:
```text
node tools/pack.mjs --media /home/user/work-build/ref18d/media
node P/p3-basics.mjs
node tools/p2-data-check.mjs
for f in src/*.js tools/*.mjs; do node --check "$f" || exit; done
python3 - (inline media bodies preserved as P/media-all-reference.py and P/media-packed.py; outputs in P/out/media*.txt)
python3 P/audit-source.py (final source, debug-log and served-build audit)
```
pack-final.txt:
```text
Packed 41 jobs, 61 parts, 206 media files into /home/user/dangroove.github.io/design/work/dist
```
basics.txt:
```text
ok 8791 forbidden words
ok 8791 no ellipsis or clamp
ok 8791 address scan ["https://www.youtube.com/watch?v="]
ok 8791 1440x900 errors 
ok 8791 one h1
ok 8791 412x730 errors 
ok 8791 one h1
FAILS 0
```
data.txt:
```text
Compared every original string character-for-character in data and packed output: 1246 each strings; jobs 41 parts 61
Compared picture dimensions with reviewed packed page: 202
FAILS 0
```
syntax.txt:
```text
No stdout; exit 0.
```
media-packed.txt:
```text
Packed media 206 SHA-256 comparisons; FAILS 0 []
Unpacked reference-only files: ['cs-hmc-home-top.webp', 'cs-ltv-board.webp', 'cs-obu-anim-1b.webp', 'cs-obu-old.webp', 'index.json']
```
source-final-audit.txt:
```text
core.js byte-identical to Part 3d: True
BUILD-p2.md SHA-256: 7c89d2e5c3170f38fba16f6eb1bc8bfdbbabb408b719ab7f9c6a95811d2e6d23
Debug/model/log lines in source and packed HTML: []
Served 8791 2559f807aa4e5b5bd261eb04484b059e917fce019cf6f3fa84c66d8dcbaecad2 matches expected: True
Served 8797 b18308031be726268bd2b5500311b2d60beef46d318b0282d3101184aa99fd32 matches expected: True
FAILS 0 []
```
```text
media 206 reference 211 FAILS 5 ['cs-obu-anim-1b.webp', 'cs-ltv-board.webp', 'cs-obu-old.webp', 'cs-hmc-home-top.webp', 'index.json']
```
The initial all-reference-set media check reported five missing files because it included five reference files that the pack does not ship. It is retained as a failed check definition, not erased. Every one of the 206 shipped files then matched its reference SHA-256; the unused reference extras are listed above.

### Check 2: paired stepped frames, E and turn gate

Each road/battery command included both builds in one call. Tags: p8797 = unchanged part 3d on 8797; p8791 = final part 3e on 8791.
```text
BUILDS=p8797=http://127.0.0.1:8797/open-me.html,p8791=http://127.0.0.1:8791/open-me.html
bash P/p3-road-chains.sh P/out/roads-1440x900.txt 1440x900 "$BUILDS" P/out/dumps-roads-1440x900
bash P/p3-road-chains.sh P/out/roads-412x730.txt 412x730 "$BUILDS" P/out/dumps-roads-412x730
bash P/p3-chain-battery.sh P/out/battery.txt 1440x900 Screen "$BUILDS" P/out/dumps-battery
python3 /home/user/work-build/rev/p3d/tools/dump-compare.py <each dump folder> p8797 p8791
node G/r4/e-check.mjs http://127.0.0.1:8791/open-me.html --size <412x730,1440x900,2560x1300 each> --roads Print,Screen --tag p8791 --out P/out/e-<size>
node G/gate-turn.mjs http://127.0.0.1:8791/open-me.html P/out/gate --clock
```
roads-1440x900:
```text
ok 1440x900 p8791 Screen [sign:Video sign:Motion@20]: 69 frames from sign:Motion@20 | held sign:Motion@20 0 | largest opacity step 0.083 (w-ring Print#0 0.428>0.344 f+3 after sign:Motion@20) | largest move 101.7 px (wk-eyebrow Motion f+2 after sign:Motion@20), two apart 101.7 (wk-eyebrow Motion f+2 after sign:Motion@20) | end on Motion stop -1, star null px off its ring | f5 (single, B 13): no card 0; label under 0.1 0 (bound 13, leaving: w-card Print#0, w-object Print#0, wk-object Print#0); name under 0.1 -; two names 0; text changes 0; first arrival w-card-text Motion#0 at f+13 with leaving at 0.00; end against rest boxes within 0.00 px (-), opacity within 0.000 (-) | sign:Video o 1 pe auto; sign:Motion@20 o 0.51 pe auto
  ok 1440x900 p8791 Screen [sign:Print sign:Video@20 sign:Motion@20 esc@50]: 108 frames from sign:Video@20 | held sign:Video@20 0, sign:Motion@20 0, esc@50 1 | largest opacity step 0.083 (w-ring Motion#0 0.428>0.344 f+3 after sign:Video@20) | largest move 111.9 px (wk-eyebrow Video f+2 after sign:Video@20), two apart 111.9 (wk-eyebrow Video f+2 after sign:Video@20) | end crossroads: boxes within 0.00 px (-), opacity within 0.000 (-) | f5 (single, B 13): no card 1 from f+13 after sign:Motion@20; label under 0.1 3 (bound 13); name under 0.1 -; two names 0; text changes 0; first arrival w-card Print#1 at f+13 with leaving at 0.00; end against rest - | sign:Print o 1 pe auto; sign:Video@20 o 0.51 pe auto; sign:Motion@20 o 1 pe auto
  ok 1440x900 p8791 Screen [go word:Print word:Video@20 word:Motion@20]: 81 frames from word:Video@20 | held word:Video@20 1, word:Motion@20 1 | largest opacity step 0.083 (w-ring Screen#0 0.428>0.344 f+3 after word:Video@20) | largest move 43.4 px (w-year Motion#0 f+40 after word:Motion@20), two apart 63.0 (w-card Motion#6 f+50 after word:Motion@20) | end on Motion stop -1, star null px off its ring | f5 (word, B 15): no card 8 from f+7 after word:Video@20; label under 0.1 3 (bound 15); name under 0.1 9; two names 0; text changes 0; first arrival w-card Motion#0 at f+3 with leaving at 0.00; end against rest boxes within 0.00 px (-), opacity within 0.000 (-) | word:Print o 1 pe auto; word:Video@20 o 1 pe auto; word:Motion@20 o 1 pe auto
FAILS 0 of 20 lines; done 18:09:43
```
```text
same 1440x900-Screen-go_down_down@15_down@15 (86 frames)
same 1440x900-Screen-go_down_down@15_down@15_down@15 (96 frames)
same 1440x900-Screen-go_down_down@15_esc@30 (100 frames)
same 1440x900-Screen-go_down_down@50_down@50 (131 frames)
same 1440x900-Screen-go_wordPrint_wordVideo@20_wordMotion@20 (93 frames)
same 1440x900-Screen-go_wordVideo_wordMotion@20 (81 frames)
same 1440x900-Screen-go_wordVideo_wordMotion@60 (104 frames)
same 1440x900-Screen-signPrint_signVideo@20_signMotion@20 (91 frames)
same 1440x900-Screen-signPrint_signVideo@20_signMotion@20_esc@50 (119 frames)
same 1440x900-Screen-signVideo_signMotion@20 (80 frames)
DIFFER 0 of 10 chains
```
roads-412x730:
```text
ok 412x730 p8791 Screen [word:Video word:Motion@20]: 69 frames from word:Motion@20 | held word:Motion@20 0 | largest opacity step 0.083 (w-ring Print#0 0.428>0.344 f+3 after word:Motion@20) | largest move 33.8 px (wk-eyebrow Motion f+2 after word:Motion@20), two apart 33.8 (wk-eyebrow Motion f+2 after word:Motion@20) | end on Motion stop -1, star null px off its ring | f5 (word, B 13): no card 0; label under 0.1 0 (bound 13, leaving: w-card Print#0, w-object Print#0, wk-object Print#0); name under 0.1 -; two names 0; text changes 0; first arrival w-card-text Motion#0 at f+13 with leaving at 0.00; end against rest boxes within 0.00 px (-), opacity within 0.000 (-) | word:Video o 1 pe auto; word:Motion@20 o 1 pe auto
  ok 412x730 p8791 Screen [go word:Print word:Video@20 word:Motion@20]: 81 frames from word:Video@20 | held word:Video@20 1, word:Motion@20 1 | largest opacity step 0.083 (wk-next-label Video 0.417>0.333 f+9 after word:Video@20) | largest move 9.8 px (w-card Motion#1 f+39 after word:Motion@20), two apart 19.6 (w-card Motion#1 f+40 after word:Motion@20) | end on Motion stop -1, star null px off its ring | f5 (word, B 13): no card 7 from f+8 after word:Video@20; label under 0.1 3 (bound 13); name under 0.1 8; two names 0; text changes 0; first arrival w-card Motion#1 at f+3 with leaving at 0.00; end against rest boxes within 0.00 px (-), opacity within 0.000 (-) | word:Print o 1 pe auto; word:Video@20 o 1 pe auto; word:Motion@20 o 1 pe auto
  ok 412x730 p8791 Screen [word:Print word:Video@20 word:Motion@20 esc@50]: 108 frames from word:Video@20 | held word:Video@20 0, word:Motion@20 0, esc@50 1 | largest opacity step 0.083 (w-ring Motion#0 0.428>0.344 f+3 after word:Video@20) | largest move 39.7 px (wk-eyebrow Video f+2 after word:Video@20), two apart 39.7 (wk-eyebrow Video f+2 after word:Video@20) | end crossroads: boxes within 0.00 px (-), opacity within 0.000 (-) | f5 (single, B 13): no card 4 from f+5 after word:Motion@20; label under 0.1 3 (bound 13); name under 0.1 -; two names 0; text changes 0; first arrival w-card Print#0 at f+13 with leaving at 0.00; end against rest - | word:Print o 1 pe auto; word:Video@20 o 1 pe auto; word:Motion@20 o 1 pe auto
FAILS 0 of 12 lines; done 18:16:39
```
```text
same 412x730-Screen-go_wordPrint_wordVideo@20_wordMotion@20 (92 frames)
same 412x730-Screen-go_wordVideo_wordMotion@20 (80 frames)
same 412x730-Screen-go_wordVideo_wordMotion@60 (103 frames)
same 412x730-Screen-wordPrint_wordVideo@20_wordMotion@20 (92 frames)
same 412x730-Screen-wordPrint_wordVideo@20_wordMotion@20_esc@50 (119 frames)
same 412x730-Screen-wordVideo_wordMotion@20 (80 frames)
DIFFER 0 of 6 chains
```
battery:
```text
FAIL 1440x900 p8791 Screen [go down]: 69 frames from down | held - | largest opacity step 0.083 (w-card Screen#5 0.762>0.678 f+5 after down) | largest move 35.9 px (w-card Screen#6 f+15 after down), two apart 71.9 (w-card Screen#6 f+15 after down) | end on Print stop -1, star null px off its ring | f5 (down, B 13): no card 13 from f+23 after down; label under 0.1 0 (bound 13); name under 0.1 15; two names 0; text changes 0; first arrival -; end against rest boxes within 0.00 px (-), opacity within 0.000 (-) | the road's name under 0.1 for 15 frames from f+22 after down (B 13)
  ok 1440x900 p8791 Screen [go1 pill]: 40 frames from pill | held - | largest opacity step 0.000 (-) | largest move 0.0 px (wk-next-label Screen f+1 after pill), two apart 0.0 (wk-next-label Screen f+2 after pill) | end on Screen stop 1, star 0 px off its ring | f5 (single, B 13): no card 0; label under 0.1 0 (bound 13); name under 0.1 0; two names 0; text changes 0; first arrival -; end against rest boxes within 0.00 px (-), opacity within 0.000 (-) | pill o 1 pe auto
  ok 1440x900 p8791 Screen [go1 round]: 40 frames from round | held - | largest opacity step 0.000 (-) | largest move 0.0 px (-), two apart 0.0 (-) | end on Screen stop -1, star null px off its ring | f5 (single, B 13): no card 0; label under 0.1 0 (bound 13); name under 0.1 -; two names 0; text changes 0; first arrival -; end against rest boxes within 0.00 px (-), opacity within 0.000 (-) | round o 1 pe auto
FAILS 2 of 60 lines; done 18:18:54
```
```text
same 1440x900-Screen-go1_pill (40 frames)
DIFF 1440x900-Screen-go1_pill_pill@f28_esc@f28: frame 2: w-star Screen box 0.052 px, opacity 1.000/1.000
DIFF 1440x900-Screen-go1_round: frame 1: w-star Screen box 0.070 px, opacity 1.000/1.000
DIFF 1440x900-Screen-go1_round_esc@f28: frame 1: w-star Screen box 0.233 px, opacity 1.000/1.000
DIFF 1440x900-Screen-go1_round_signO@f28: frame 1: w-star Screen box 0.135 px, opacity 1.000/1.000
same 1440x900-Screen-go_back_pill@50_back@40 (121 frames)
same 1440x900-Screen-go_down (69 frames)
same 1440x900-Screen-go_down_down@15_down@15 (86 frames)
same 1440x900-Screen-go_esc_pill@50_esc@30 (115 frames)
same 1440x900-Screen-go_esc_pill@f1 (70 frames)
same 1440x900-Screen-go_esc_signO@50_esc@30 (120 frames)
same 1440x900-Screen-go_esc_signR@30 (86 frames)
DIFF 1440x900-Screen-go_next_esc@30_next@30: frame 1: w-star Screen box 0.212 px, opacity 1.000/1.000
DIFF 1440x900-Screen-go_pill_back@30: frame 1: w-star Screen box 0.293 px, opacity 1.000/1.000
DIFF 1440x900-Screen-go_pill_back@f28: frame 1: w-star Screen box 0.280 px, opacity 1.000/1.000
same 1440x900-Screen-go_pill_esc@30_pill@30 (87 frames)
DIFF 1440x900-Screen-go_pill_esc@f1: frame 1: w-star Screen box 0.119 px, opacity 1.000/1.000
DIFF 1440x900-Screen-go_pill_esc@f28: frame 1: w-star Screen box 0.280 px, opacity 1.000/1.000
DIFF 1440x900-Screen-go_pill_pill@30_pill@30: frame 1: w-star Screen box 0.052 px, opacity 1.000/1.000
DIFF 1440x900-Screen-go_pill_round@40_pill@40: frame 1: w-star Screen box 0.296 px, opacity 1.000/1.000
DIFF 1440x900-Screen-go_pill_signO@30: frame 1: w-star Screen box 0.042 px, opacity 1.000/1.000
DIFF 1440x900-Screen-go_pill_signO@f28: frame 1: w-star Screen box 0.200 px, opacity 1.000/1.000
same 1440x900-Screen-go_rs_esc_pill@50_esc@30 (115 frames)
same 1440x900-Screen-go_rs_esc_signO@50_esc@30 (120 frames)
DIFF 1440x900-Screen-go_rs_pill_esc@30: frame 1: w-star Screen box 0.041 px, opacity 1.000/1.000
same 1440x900-Screen-go_signO (69 frames)
DIFF 1440x900-Screen-go_wheel_wheel@10_wheel@10: frame 1: w-star Screen box 0.214 px, opacity 1.000/1.000
same 1440x900-Screen-signR_esc@30_signR@30 (104 frames)
same 1440x900-Screen-signR_esc@50_signO@50 (126 frames)
same 1440x900-Screen-signR_signO@20_signMotion@20_esc@50 (122 frames)
DIFFER 15 of 30 chains
```
Raw failing chain verdicts (both builds retained):
```text
FAIL 1440x900 p8797 Screen [go down]: 69 frames from down | held - | largest opacity step 0.083 (w-card Screen#5 0.762>0.678 f+5 after down) | largest move 35.9 px (w-card Screen#6 f+15 after down), two apart 71.9 (w-card Screen#6 f+15 after down) | end on Print stop -1, star null px off its ring | f5 (down, B 13): no card 13 from f+23 after down; label under 0.1 0 (bound 13); name under 0.1 15; two names 0; text changes 0; first arrival -; end against rest boxes within 0.00 px (-), opacity within 0.000 (-) | the road's name under 0.1 for 15 frames from f+22 after down (B 13)
FAIL 1440x900 p8791 Screen [go down]: 69 frames from down | held - | largest opacity step 0.083 (w-card Screen#5 0.762>0.678 f+5 after down) | largest move 35.9 px (w-card Screen#6 f+15 after down), two apart 71.9 (w-card Screen#6 f+15 after down) | end on Print stop -1, star null px off its ring | f5 (down, B 13): no card 13 from f+23 after down; label under 0.1 0 (bound 13); name under 0.1 15; two names 0; text changes 0; first arrival -; end against rest boxes within 0.00 px (-), opacity within 0.000 (-) | the road's name under 0.1 for 15 frames from f+22 after down (B 13)
```
e-412x730.txt:
```text
ok 412x730 p8791 Screen next30 (input at frame 17 of 58; focus on wk-next o 1): 58 frames to rest, turn 900 ms | held 0 | c 32 c2 32 (div.w-heading f58) | largest step 0.084 (span.wk-next-label "Head north for Print" 0.917>0.833 f3) | d 0/0 e - / - | moving false mid-way 0 | end on Screen stop 0, star 0 px off its ring | focus wk-next o 1 ring (want the pill), lowest on the way 1 () | first frames after the input (largest move and opacity change against the frame before): +1 9.6 px w-object Video#0, o 0.000; +2 8.7 px w-more Screen, o 0.083 w-sign Print; +3 9.0 px w-more Screen, o 0.084 wk-next-label Screen; +4 9.2 px w-more Screen, o 0.084 w-sign Print; +5 9.4 px w-more Screen, o 0.083 w-sign Print; +6 7.2 px w-point-word Video, o 0.084 wk-next-label Screen; +7 7.3 px w-point-word Video, o 0.083 wk-next-label Screen; +8 7.4 px w-point-word Video, o 0.083 wk-next-label Screen
  ok 412x730 p8791 Screen next60 (input at frame 35 of 58; focus on wk-next o 1): 58 frames to rest, turn 900 ms | held 0 | c 32 c2 32 (div.w-heading f58) | largest step 0.084 (span.wk-next-label "Head north for Print" 0.917>0.833 f3) | d 0/0 e - / - | moving false mid-way 0 | end on Screen stop 0, star 0 px off its ring | focus wk-next o 1 ring (want the pill), lowest on the way 1 () | first frames after the input (largest move and opacity change against the frame before): +1 6.6 px w-card Screen#0, o 0.000; +2 6.2 px w-point-word Motion, o 0.083 wk-next-label Screen; +3 6.3 px w-point-word Motion, o 0.084 wk-next-label Screen; +4 6.3 px w-point-word Motion, o 0.083 wk-next-label Screen; +5 6.4 px w-point-word Motion, o 0.083 wk-next-label Screen; +6 6.4 px w-point-word Motion, o 0.084 wk-next-label Screen; +7 6.4 px w-point-word Motion, o 0.083 wk-next-label Screen; +8 6.4 px w-point-word Motion, o 0.083 wk-next-label Screen
  ok 412x730 p8791 Screen down30 (input at frame 17 of 58; focus on wk-next): 58 frames to rest, turn 900 ms | held 0 | c 32 c2 32 (div.w-heading f58) | largest step 0.084 (span.wk-next-label "Head north for Print" 0.917>0.833 f3) | d 0/0 e - / - | moving false mid-way 0 | end on Screen stop 0, star 0 px off its ring | focus wk-next o 1 ring (want the pill), lowest on the way 1 () | first frames after the input (largest move and opacity change against the frame before): +1 9.6 px w-object Video#0, o 0.000; +2 8.7 px w-more Screen, o 0.083 w-sign Print; +3 9.0 px w-more Screen, o 0.084 wk-next-label Screen; +4 9.2 px w-more Screen, o 0.084 w-sign Print; +5 9.4 px w-more Screen, o 0.083 w-sign Print; +6 7.2 px w-point-word Video, o 0.084 wk-next-label Screen; +7 7.3 px w-point-word Video, o 0.083 wk-next-label Screen; +8 7.4 px w-point-word Video, o 0.083 wk-next-label Screen
412x730 p8791 FAILS 0
```
e-1440x900.txt:
```text
ok 1440x900 p8791 Screen wheel30 (input at frame 19 of 64): 58 frames to rest, turn 900 ms | held 0 | c 91 c2 91 (div.w-heading f58) | largest step 0.084 (span.wk-next-label "Head west for Screen" 0.917>0.833 f3) | d 0/0 e - / - | moving false mid-way 0 | end on Screen stop 0, star 0 px off its ring | focus wk-next o 1 (want the pill), lowest on the way 1 () | first frames after the input (largest move and opacity change against the frame before): +1 51.8 px w-more Screen, o 0.000; +2 51.9 px w-more Screen, o 0.083 w-sign Print; +3 51.8 px w-more Screen, o 0.084 wk-next-label Screen; +4 51.6 px w-more Screen, o 0.083 wk-next-label Screen; +5 34.3 px w-card Screen#4, o 0.083 wk-next-label Screen; +6 33.7 px w-card Screen#4, o 0.084 wk-next-label Screen; +7 33.1 px w-card Screen#4, o 0.083 wk-next-label Screen; +8 32.6 px w-card Screen#4, o 0.083 wk-next-label Screen
  ok 1440x900 p8791 Screen wheel60 (input at frame 38 of 64): 58 frames to rest, turn 900 ms | held 0 | c 91 c2 94 (button.w-card Screen6 f4) | largest step 0.084 (span.wk-next-label "Head west for Screen" 0.917>0.833 f3) | d 0/0 e - / - | moving false mid-way 0 | end on Screen stop 0, star 0 px off its ring | focus wk-next o 1 (want the pill), lowest on the way 1 () | first frames after the input (largest move and opacity change against the frame before): +1 51.6 px w-card Screen#6, o 0.000; +2 49.6 px w-card Screen#6, o 0.083 wk-next-label Screen; +3 47.7 px w-card Screen#6, o 0.084 wk-next-label Screen; +4 45.9 px w-card Screen#6, o 0.083 wk-next-label Screen; +5 44.1 px w-card Screen#6, o 0.083 w-card Screen#1; +6 42.3 px w-card Screen#6, o 0.084 wk-next-label Screen; +7 40.6 px w-card Screen#6, o 0.083 w-card Screen#1; +8 38.9 px w-card Screen#6, o 0.083 w-card Screen#1
  ok 1440x900 p8791 Screen down30 (input at frame 19 of 64; focus on wk-next): 58 frames to rest, turn 900 ms | held 0 | c 111 c2 111 (div.w-heading f58) | largest step 0.084 (circle.w-ring Screen0 0.917>0.833 f3) | d 0/0 e f1 0,0,0,0 / f1 0,0,0,0.3 | moving false mid-way 0 | end on Print stop -1, star null px off its ring | focus wk-next o 1 ring (want the pill), lowest on the way 1 () | first frames after the input (largest move and opacity change against the frame before): +1 12.6 px w-object Video#0, o 0.000; +2 12.4 px w-more Print, o 0.083 w-sign Print; +3 14.8 px w-more Print, o 0.084 w-sign Print; +4 17.5 px w-more Print, o 0.064 w-card Print#0; +5 12.4 px w-point-word Motion, o 0.064 w-card Print#0; +6 12.8 px w-point-word Motion, o 0.064 w-card Print#0; +7 13.1 px w-point-word Motion, o 0.064 w-card Print#0; +8 13.5 px w-point-word Motion, o 0.064 w-card Print#0
1440x900 p8791 FAILS 0
```
e-2560x1300.txt:
```text
ok 2560x1300 p8791 Screen wheel30 (input at frame 36 of 121): 70 frames to rest, turn 1104 ms | held 0 | c 91 c2 108 (div.w-year Screen13 "'22" f55) | largest step 0.084 (span.wk-next-label "Head west for Screen" 0.917>0.833 f3) | d 0/0 e - / - | moving false mid-way 0 | end on Screen stop 0, star 0 px off its ring | focus wk-next o 1 (want the pill), lowest on the way 1 () | first frames after the input (largest move and opacity change against the frame before): +1 36.6 px w-card Screen#12, o 0.000; +2 63.3 px w-object Screen#5, o 0.084 w-card Screen#4; +3 35.3 px w-card Screen#12, o 0.084 wk-next-label Screen; +4 36.3 px w-card Screen#12, o 0.083 w-card Screen#2; +5 37.1 px w-card Screen#12, o 0.084 w-card Screen#3; +6 39.7 px w-object Screen#5, o 0.084 wk-next-label Screen; +7 45.6 px w-object Screen#5, o 0.083 w-card Screen#2; +8 39.4 px w-card Screen#12, o 0.083 wk-next-label Screen
  ok 2560x1300 p8791 Screen wheel60 (input at frame 73 of 121): 58 frames to rest, turn 900 ms | held 0 | c 91 c2 91 (div.w-heading f58) | largest step 0.084 (span.wk-next-label "Head west for Screen" 0.917>0.833 f3) | d 0/0 e - / - | moving false mid-way 0 | end on Screen stop 0, star 0 px off its ring | focus wk-next o 1 (want the pill), lowest on the way 1 () | first frames after the input (largest move and opacity change against the frame before): +1 38.1 px w-card Screen#12, o 0.000; +2 37.1 px w-object Screen#12, o 0.083 wk-next-label Screen; +3 37.2 px w-object Screen#12, o 0.084 wk-next-label Screen; +4 37.3 px w-object Screen#12, o 0.084 w-card Screen#3; +5 37.4 px w-object Screen#12, o 0.083 w-card Screen#3; +6 37.5 px w-object Screen#12, o 0.084 wk-next-label Screen; +7 37.7 px w-object Screen#12, o 0.083 w-card Screen#2; +8 37.8 px w-object Screen#12, o 0.084 w-card Screen#2
  ok 2560x1300 p8791 Screen down30 (input at frame 36 of 121; focus on wk-next): 97 frames to rest, turn 1536 ms | held 0 | c 111 c2 111 (div.w-heading f97) | largest step 0.084 (circle.w-ring Screen0 0.917>0.833 f3) | d 0/0 e f1 0,0,0,0 / f1 0,0,0,0.3 | moving false mid-way 0 | end on Print stop -1, star null px off its ring | focus wk-next o 1 ring (want the pill), lowest on the way 1 () | first frames after the input (largest move and opacity change against the frame before): +1 13.8 px w-object Screen#11, o 0.000; +2 12.0 px w-card Screen#11, o 0.084 w-card Screen#4; +3 13.5 px w-object Screen#11, o 0.084 w-card Screen#0; +4 15.0 px w-more Print, o 0.083 w-sign Print; +5 16.6 px w-more Print, o 0.084 w-card Screen#3; +6 14.8 px w-card Screen#3, o 0.084 w-card Screen#0; +7 15.7 px w-object Screen#3, o 0.083 w-card Screen#4; +8 16.5 px w-card Screen#3, o 0.084 w-card Screen#3
2560x1300 p8791 FAILS 0
```
E applicability skips (not passes):
```text
-- 412x730 p8791 Screen minert60: a live control (button.w-point[Print] at 1.00) is under the point where Print's control was, at this frame; case skipped
  -- 412x730 p8791 Screen inert60: a live control (button.w-point[Print] at 1.00) is under the point where Print's control was, at this frame; case skipped
  -- 2560x1300 p8791 Print msame30: a live control (button.w-card[Print]#0 at 1.00) is under the point of the own control, at this frame; case skipped
  -- 2560x1300 p8791 Print same30: a live control (button.w-card[Print]#0 at 1.00) is under the point of the own control, at this frame; case skipped
  -- 2560x1300 p8791 Screen msame30: a live control (button.w-compass at 1.00) is under the point of the own control, at this frame; case skipped
  -- 2560x1300 p8791 Screen same30: a live control (button.w-compass at 1.00) is under the point of the own control, at this frame; case skipped
```
Supplementary aligned diagnostic (does not replace the required comparison):
```text
python3 P/aligned-followup.py
```
The existing --aligned flag aligns each input with a RAF. The helper reruns only the 15 differing battery chains, both builds sequentially in one call, with separate dumps; the exact expanded node commands are in P/out/aligned-followup.txt.
```text
same 1440x900-Screen-go1_pill_pill@f28_esc@f28 (125 frames)
same 1440x900-Screen-go1_round (40 frames)
same 1440x900-Screen-go1_round_esc@f28 (98 frames)
same 1440x900-Screen-go1_round_signO@f28 (97 frames)
same 1440x900-Screen-go_next_esc@30_next@30 (87 frames)
same 1440x900-Screen-go_pill_back@30 (79 frames)
same 1440x900-Screen-go_pill_back@f28 (98 frames)
same 1440x900-Screen-go_pill_esc@f1 (71 frames)
same 1440x900-Screen-go_pill_esc@f28 (98 frames)
same 1440x900-Screen-go_pill_pill@30_pill@30 (59 frames)
same 1440x900-Screen-go_pill_round@40_pill@40 (65 frames)
same 1440x900-Screen-go_pill_signO@30 (78 frames)
same 1440x900-Screen-go_pill_signO@f28 (97 frames)
same 1440x900-Screen-go_rs_pill_esc@30 (79 frames)
same 1440x900-Screen-go_wheel_wheel@10_wheel@10 (40 frames)
DIFFER 0 of 15 chains
```
The required unaligned DIFFER 15/30 above remains a failure. The unchanged-build native calibration also failed 1/1. Aligned DIFFER 0/15 supports input-to-frame phase variation as the explanation for these native differences; it does not replace the required result.

Gate raw output summary:
```text
412x730 Print out: 9 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Screen0 x9; wk-object Screen0 x9
   412x730 Video out: 2 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Print0 x2; wk-object Print0 x2
   412x730 Motion out: 1 frames with the travelling name's box over a fading thing (0.1 to 0.5): "7 pieces" x1
   412x730 Motion back: 2 frames with the travelling name's box over a fading thing (0.1 to 0.5): "7 pieces" x2
```
The required P2 comparison reuses /home/user/work-build/runs/p3c/out/gate-p2-clock/turn.json. Raw tags and new-tag comparison are listed below.

### Check 3: quiet real time

```text
node P/mid-real.mjs http://127.0.0.1:8791/open-me.html p8791 --size <412x730,1440x900,2560x1300,3440x1300 each> --runs 5 --kinds esc50,sign10,next6,word20
node P/early-real.mjs http://127.0.0.1:8791/open-me.html p8791 --size <412x730,1440x900,2560x1300 each> --runs 5
node P/early-real.mjs http://127.0.0.1:8791/open-me.html p8791 --size <412x730,1440x900,2560x1300 each> --runs 5 --idle --rest 2500
```
All real-time commands ran sequentially, one browser at a time. The supplied 12:50 readers were copied without changes. The director part 3d baselines are /home/user/work-build/rev/p3d/out/v/mid-8791-<size>.jsonl, early-8791-<size>.jsonl and idle2500-8791-<size>.jsonl. Every emitted long-task vector, including empty and negative-start vectors, is listed in [long-tasks.md](/home/user/work-build/runs/p3e/out/long-tasks.md). The plan remains synchronous and expensive; this patch changes the clock only.

### Check 4: ten early arrival probes

```text
for N in {1..10}; do node "$G/probe-arrive.mjs" http://127.0.0.1:8791/open-me.html "$P/out/arrive-$N" 412x730 1200 --early Print; done
```
Part 3d reference: nine of ten largest steps 0.073-0.090; one 0.103 on the first fade frame. Every current run is listed below.

## Quiet mid-turn readings

Times are ms. Current/baseline medians are shown in that order. Baseline is the director part 3d file. Each skip value must meet its cap; all timing medians must be at most baseline + 8 ms.

| Size | Kind | n | All five skips | Cap | holdMs current/base | stillMs current/base | gmax current/base | Result |
|---|---|---:|---|---:|---|---|---|---|
| 412x730 | esc50 | 5 | 1, 1, 1.01, 1, 1 | 1.5 | 73.4/81.2 | 83.4/81.2 | 33.4/50.0 | PASS |
| 412x730 | sign10 | 5 | 1.02, 1.02, 1, 1.18, 1.04 | 1.5 | 4.2/12.4 | 50.1/100.1 | 50.1/100.1 | PASS |
| 412x730 | next6 | 5 | 1, 1, 1, 1, 1 | 1.5 | 5.9/6.5 | 33.3/33.4 | 33.3/33.4 | PASS |
| 412x730 | word20 | 5 | 1.5, 1.29, 1.29, 1.29, 1.29 | 1.5 | 23.9/21.0 | 133.3/133.3 | 16.8/33.4 | PASS |
| 1440x900 | esc50 | 5 | 1, 1, 1, 1, 1 | 1.5 | 23.7/16.7 | 33.4/50.1 | 33.3/50.0 | PASS |
| 1440x900 | sign10 | 5 | 1.18, 1.07, 1.1, 1.19, 1.07 | 1.5 | 10.4/13.2 | 50.0/66.7 | 50.0/66.7 | PASS |
| 1440x900 | next6 | 5 | 1.01, 1, 1.01, 1, 1 | 1.5 | 22.8/21.5 | 33.3/33.4 | 16.7/16.8 | PASS |
| 1440x900 | word20 | 5 | 1.23, 4.32, 1.08, 1.08, 1.08 | 1.5 | 19.7/20.2 | 366.6/366.7 | 33.4/66.7 | FAIL: skip r1=4.32 > 1.5 |
| 2560x1300 | esc50 | 5 | 1, 1, 1, 1, 1 | 1.5 | 25.8/24.8 | 50.0/66.6 | 33.4/66.6 | PASS |
| 2560x1300 | sign10 | 5 | 1.15, 1.09, 1.2, 1.22, 1.17 | 1.5 | 15.6/30.3 | 66.6/83.4 | 66.6/83.4 | PASS |
| 2560x1300 | next6 | 5 | 1, 1, 1.01, 1, 1 | 1.5 | 23.9/22.7 | 33.5/49.9 | 16.8/33.4 | PASS |
| 2560x1300 | word20 | 5 | 1.29, 1.53, 1.29, 1.53, 1.5 | 2.5 | 21.6/18.0 | 133.3/133.4 | 33.4/66.7 | PASS |
| 3440x1300 | esc50 | 5 | 1, 1, 1, 1, 1 | 1.5 | 18.0/25.8 | 50.1/66.7 | 49.9/66.7 | PASS |
| 3440x1300 | sign10 | 5 | 1.54, 1.2, 1.52, 1.22, 1.13 | 1.5 | 28.5/27.7 | 83.3/116.7 | 83.3/116.7 | FAIL: skip r0=1.54 > 1.5; skip r2=1.52 > 1.5 |
| 3440x1300 | next6 | 5 | 1, 1.99, 1, 1, 1 | 1.5 | 22.8/16.8 | 33.3/33.4 | 16.8/33.4 | FAIL: skip r1=1.99 > 1.5 |
| 3440x1300 | word20 | 5 | 3.54, 5.96, 1.56, 1.56, 1.12 | 1.6 | 19.4/11.7 | 133.4/166.7 | 50.0/50.1 | FAIL: skip r0=3.54 > 1.6; skip r1=5.96 > 1.6 |

Word-change skip comparison with part 3d:

| Size | Current median/worst | Part 3d median/worst |
|---|---:|---:|
| 412x730 | 1.29/1.50 | 1.80/2.00 |
| 1440x900 | 1.08/4.32 | 4.35/4.35 |
| 2560x1300 | 1.50/1.53 | 4.32/5.23 |
| 3440x1300 | 1.56/5.96 | 3.46/5.02 |

## Quiet early readings

| Size | Kind | n | All five skips | holdMs current/base | Result |
|---|---|---:|---|---|---|
| 412x730 | early | 5 | 1, 1, 1, 1, 1 | 68.4/50.5 | FAIL: holdMs median 68.4 > 58.5 |
| 412x730 | idle2500 | 5 | 1, 1, 1, 1, 1 | 53.1/45.5 | PASS |
| 1440x900 | early | 5 | 1.19, 1.19, 1.19, 1.19, 1.19 | 23.2/47.1 | PASS |
| 1440x900 | idle2500 | 5 | 1.19, 1.02, 1.19, 1.19, 1.13 | 21.9/41.2 | PASS |
| 2560x1300 | early | 5 | 0.94, 0.95, 0.94, 0.99, 0.95 | 36.1/59.0 | PASS |
| 2560x1300 | idle2500 | 5 | 0.96, 0.96, 0.96, 0.95, 0.99 | 21.8/53.2 | PASS |

## Arrival probe

| Run | Largest step/frame | Verdict |
|---:|---:|---|
| 1 | 0.090 | FAILS 0 |
| 2 | 0.085 | FAILS 0 |
| 3 | 0.090 | FAILS 0 |
| 4 | 0.090 | FAILS 0 |
| 5 | 0.090 | FAILS 0 |
| 6 | 0.081 | FAILS 0 |
| 7 | 0.091 | FAILS 1 |
| 8 | 0.090 | FAILS 0 |
| 9 | 0.090 | FAILS 0 |
| 10 | 0.093 | FAILS 1 |

## Turn gate comparison

Current raw failures 8; P2 raw failures 10. New tag IDs: 0. New size/direction/tag cells: 1.

The one additional size/direction/tag tuple is 412x730 Print out, name over fading. P2 reported one shown overlap plus nine fading overlaps under name over; current reports only the same nine fading overlaps. The hard-overlap category is absent. This changes the category of that cell; it does not introduce a new tag ID or additional fading frames.

```json
{
 "current_raw": [
  {
   "size": "1440x900",
   "where": "Screen out",
   "id": "name over",
   "msg": "1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1"
  },
  {
   "size": "1440x900",
   "where": "Screen back",
   "id": "name over",
   "msg": "1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1"
  },
  {
   "size": "412x730",
   "where": "Print out",
   "id": "name over fading",
   "msg": "9 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Screen0 x9; wk-object Screen0 x9"
  },
  {
   "size": "412x730",
   "where": "Video out",
   "id": "name over fading",
   "msg": "2 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Print0 x2; wk-object Print0 x2"
  },
  {
   "size": "412x730",
   "where": "Motion out",
   "id": "name over fading",
   "msg": "1 frames with the travelling name's box over a fading thing (0.1 to 0.5): \"7 pieces\" x1"
  },
  {
   "size": "412x730",
   "where": "Motion back",
   "id": "name over fading",
   "msg": "2 frames with the travelling name's box over a fading thing (0.1 to 0.5): \"7 pieces\" x2"
  },
  {
   "size": "412x730",
   "where": "Screen out",
   "id": "name over",
   "msg": "2 frames with the travelling name's box over a shown thing: w-point-word Screen x2 | and over fading things in 3 frames: w-object Screen0 x2; wk-object Screen0 x2; w-more x1"
  },
  {
   "size": "412x730",
   "where": "Screen back",
   "id": "name over",
   "msg": "2 frames with the travelling name's box over a shown thing: w-point-word Screen x2 | and over fading things in 4 frames: w-more Screen x1; w-object Screen0 x3; wk-object Screen0 x3"
  }
 ],
 "new_ids": [],
 "new_cells": [
  {
   "size": "412x730",
   "where": "Print out",
   "id": "name over fading",
   "msg": "9 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Screen0 x9; wk-object Screen0 x9"
  }
 ]
}
```

## Failed or incomplete required cells

- 1440x900 word20: skip r1=4.32 > 1.5
- 3440x1300 sign10: skip r0=1.54 > 1.5; skip r2=1.52 > 1.5
- 3440x1300 next6: skip r1=1.99 > 1.5
- 3440x1300 word20: skip r0=3.54 > 1.6; skip r1=5.96 > 1.6
- 412x730 early: holdMs median 68.4 > 58.5
- arrive 7: FAILS 1
- arrive 10: FAILS 1


### Development checks and limitations

The first overbroad clock experiment changed native motion and reset its velocity timestamp: native-chain preflight DIFFER 1/2 (0.380 px); retarget chain identical. Restricting anchoring to planned turns and restoring the sampler gave DIFFER 1/2 (0.046 px) on the native/retarget pair. Those were pre-final development results. The first complete 1440 timing cell on this final timestamp-anchor source retained a 4.32 word20 skip. A response-only runtime probe found a callback with RAF time 21 ms after input but live time 83 ms after input, after a 69 ms plan. The following RAF then charged that delay again. Response-only probes of alternate clock handling are preserved in P/out/clock-probe*.txt; they were not production edits. A live-time-on-every-tick source experiment was then packed; its 412 readings introduced sign skips 2.49 and 2.40 and a Next skip 2.13. That experiment was stopped with exit 130 and removed. The exact first final-source bytes were restored and verified against the original manifest, including both packed HTML files (all OK). The completed 412 and 1440 cells on those same bytes are final evidence; every remaining cell ran after restoration. No live-time override or extra frame scheduling remains. The stopped earlier timing batch returned exit 130 and its partial readings are in P/out/development-clock1; they are not counted in the final results. A two-run unchanged p8797 native-chain calibration also differed, by 0.264 px at its first star frame (DIFFER 1/1). The final requested paired results above are reported as measured; that calibration does not convert any final DIFFER into a pass.

Response-only probe commands used TMPDIR=P/tmp and NODE_OPTIONS=--require P/runtime-probe[-perf,-fresh,-once,-timeline].cjs with node P/mid-real.mjs http://127.0.0.1:8791/open-me.html <probe-tag> --size 1440x900 --runs <5,3,3,3,1 respectively> --kinds word20. They changed only the HTTP response in the browser; no log was added to repository code. Results:

clock-probe.txt:
Runs 5; skips [4.37, 4.96, 1.08, 1.08, 1.44]; holdMs [20.9, 19.9, 18.1, 23.3, 20.6]. [Full output](/home/user/work-build/runs/p3e/out/clock-probe.txt).
clock-probe-perf.txt:
Runs 3; skips [1.75, 1.13, 1.44]; holdMs [20.4, 23.6, 21.2]. [Full output](/home/user/work-build/runs/p3e/out/clock-probe-perf.txt).
clock-probe-fresh.txt:
Runs 3; skips [1.13, 1.13, 1.13]; holdMs [89.2, 73.2, 55.6]. [Full output](/home/user/work-build/runs/p3e/out/clock-probe-fresh.txt).
clock-probe-once.txt:
Runs 3; skips [3.03, 1.64, 1.98]; holdMs [12.4, 23.7, 21]. [Full output](/home/user/work-build/runs/p3e/out/clock-probe-once.txt).
clock-probe-timeline.txt:
Runs 1; skips [1.13]; holdMs [23.6]. [Full output](/home/user/work-build/runs/p3e/out/clock-probe-timeline.txt).
Report-helper verification: a py_compile check initially found a SyntaxError after the optional diagnostic section was inserted on a compound-statement line. It was corrected immediately; the final helper compile passed. This helper failure did not change product code or browser results.

No git, installs, deployment or external network commands were run. New helpers, temporary browser profiles, logs and outputs are under P; TMPDIR=P/tmp for every browser. Gate/review tools and protected briefs were not edited. No temporary model/debug log remains in src or packed output. Part 2 report preservation and core equality are recorded above.

Exact expanded check commands and actual UTC dates: [commands.txt](/home/user/work-build/runs/p3e/out/commands.txt). Process exit statuses: [exits.tsv](/home/user/work-build/runs/p3e/out/exits.tsv). A zero exit is not treated as proof of a gate pass. Progress: [progress.md](/home/user/work-build/runs/p3e/progress.md). Final source: [SHA-256 manifest](/home/user/work-build/runs/p3e/out/final-sha256.txt), [patch](/home/user/work-build/runs/p3e/out/final-source.diff), [unchanged-through-checks](/home/user/work-build/runs/p3e/out/final-source-check.txt).

Completion audit:
```text
mid 412x730 esc50: runs [0, 1, 2, 3, 4]
mid 412x730 sign10: runs [0, 1, 2, 3, 4]
mid 412x730 next6: runs [0, 1, 2, 3, 4]
mid 412x730 word20: runs [0, 1, 2, 3, 4]
mid 1440x900 esc50: runs [0, 1, 2, 3, 4]
mid 1440x900 sign10: runs [0, 1, 2, 3, 4]
mid 1440x900 next6: runs [0, 1, 2, 3, 4]
mid 1440x900 word20: runs [0, 1, 2, 3, 4]
mid 2560x1300 esc50: runs [0, 1, 2, 3, 4]
mid 2560x1300 sign10: runs [0, 1, 2, 3, 4]
mid 2560x1300 next6: runs [0, 1, 2, 3, 4]
mid 2560x1300 word20: runs [0, 1, 2, 3, 4]
mid 3440x1300 esc50: runs [0, 1, 2, 3, 4]
mid 3440x1300 sign10: runs [0, 1, 2, 3, 4]
mid 3440x1300 next6: runs [0, 1, 2, 3, 4]
mid 3440x1300 word20: runs [0, 1, 2, 3, 4]
early 412x730 early0: runs [0, 1, 2, 3, 4]
early 1440x900 early0: runs [0, 1, 2, 3, 4]
early 2560x1300 early0: runs [0, 1, 2, 3, 4]
idle2500 412x730 idle2500: runs [0, 1, 2, 3, 4]
idle2500 1440x900 idle2500: runs [0, 1, 2, 3, 4]
idle2500 2560x1300 idle2500: runs [0, 1, 2, 3, 4]
roads-1440x900: 20/20 original verdicts
roads-1440x900 p8797: 10/10 dumps
roads-1440x900 p8791: 10/10 dumps
roads-1440x900: DIFFER 0 of 10 chains
roads-412x730: 12/12 original verdicts
roads-412x730 p8797: 6/6 dumps
roads-412x730 p8791: 6/6 dumps
roads-412x730: DIFFER 0 of 6 chains
battery: 60/60 original verdicts
battery p8797: 30/30 dumps
battery p8791: 30/30 dumps
battery: DIFFER 15 of 30 chains
E 412x730: 40 pass, 0 fail, 2 applicability skips; 412x730 p8791 FAILS 0
E 1440x900: 46 pass, 0 fail, 0 applicability skips; 1440x900 p8791 FAILS 0
E 2560x1300: 42 pass, 0 fail, 4 applicability skips; 2560x1300 p8791 FAILS 0
arrive 1: FAILS 0
arrive 2: FAILS 0
arrive 3: FAILS 0
arrive 4: FAILS 0
arrive 5: FAILS 0
arrive 6: FAILS 0
arrive 7: FAILS 1
arrive 8: FAILS 0
arrive 9: FAILS 0
arrive 10: FAILS 1
gate final JSON: True
Incomplete cells / browser errors: 0
```
Report validation:
```text
PASS one Part 3e section
PASS earlier report preserved except status
PASS appended section matches saved report
PASS Part 3e section ASCII
PASS all required final cells completed
PASS battery failure stated
PASS arrival failures stated
PASS real-time skip failure stated
PASS partial status stated
```
Process statuses:
```text
pack-final.txt	0
basics.txt	0
data.txt	0
syntax.txt	0
media.txt	0
media-packed.txt	0
source-audit.txt	0
mid-8791-412x730.jsonl	0
mid-8791-1440x900.jsonl	0
pack-restored-final.txt	0
restored-source-check.txt	0
mid-8791-2560x1300.jsonl	0
mid-8791-3440x1300.jsonl	0
early-8791-412x730.jsonl	0
idle2500-8791-412x730.jsonl	0
early-8791-1440x900.jsonl	0
idle2500-8791-1440x900.jsonl	0
early-8791-2560x1300.jsonl	0
idle2500-8791-2560x1300.jsonl	0
arrive-1.txt	0
arrive-2.txt	0
arrive-3.txt	0
arrive-4.txt	0
arrive-5.txt	0
arrive-6.txt	0
arrive-7.txt	0
arrive-8.txt	0
arrive-9.txt	0
arrive-10.txt	0
quiet-audit.txt	0
completion-checkpoint.txt	0
report-checkpoint.txt	0
roads-1440x900-run.txt	0
roads-1440x900-compare.txt	0
e-1440x900.txt	0
e-2560x1300.txt	0
roads-412x730-run.txt	0
roads-412x730-compare.txt	0
gate.txt	0
e-412x730.txt	0
battery-run.txt	0
battery-compare.txt	0
final-audit.txt	0
helper-syntax-final.txt	0
completion-final.txt	0
final-audit.txt	0
aligned-followup.txt	0
helper-syntax-final.txt	0
source-final-audit.txt	0
final-source-check.txt	0
report-final.txt	0
report-validation.txt	0
```

Required final command cells not completed: none. Every required final command completed; the failed verdicts above remain failures.
