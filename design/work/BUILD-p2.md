# Work page, part 2

The unchanged part 1 report is BUILD-p1.md. This report covers the local static prototype only. No publication or human visual sign-off is claimed.

The reviewed-media preview is http://127.0.0.1:8791/open-me.html. The scratch CARD/FULL build is http://127.0.0.1:8793/open-me.html. Outputs, progress notes, films, and director pictures are under /home/user/work-build/runs/p2/.

**Files and implementation**

- src/winds.js: preview-height crossroads scale; measured too-low decision; message state and seating after it; full-image intent from pointer, keyboard focus, and a completed stop move; immediate own-pill focus callback.
- src/core.js: card-file manifest lookup, shared full-image requests and decode state, priority hints for reused requests, pending paths and four-second stalls, decoded stand-ins, bounded painted opacity, reseating cohorts, and picture/fade handoffs across flights.
- src/open.js: one scrolling landscape layer with sticky stage, explicit forward/reverse control order, immediate own-pill focus transfer, full-size stages and zoom, preserved pictures while selecting or stepping, and next-view/next-piece prefetch.
- src/paper.js: decoded card/full sources in page-turn halves and strip backgrounds, continued quality fades, and flat-sheet handoffs. The reviewed paper geometry and turn paths remain.
- css/base.css: landscape scrolling/sticky stage/footer rules and chart-pill visibility during the piece's own return.
- css/winds.css: the centred message and hidden/inert chart state.
- data.json: only two new message strings and their draft flags. The 1,246 original strings, 41 jobs, 61 parts, and 202 dimensions remain unchanged.
- tools/pack.mjs: --cards and --make-cards, WebP/dimension/proportion validation, credential preflight before any output, and packed card manifest. No-card packing retains the preview's files unchanged.
- tools/p2-history.mjs: copy of p1-history.mjs with normal direct-load browser Back expectations. The old probe remains.
- Other tools/p2-*.mjs: basics/data/pack checks, calibrated object-box comparison, immediate focus, landscape controls, combined fades, network/picture matrix, low-state resize, and director captures. New gate/p2-low-gate.mjs is a copy of the original geometry gate with a message branch and fresh Print loads.
- BUILD-p1.md: unchanged original report. BUILD.md: this report. dist/ remains ignored; test media and other artifacts are outside the repository.

**Section 3, in order**

3.1. Only the upright desktop crossroads scale uses the preview's former frame height: fh - 54 when the window is at least 720 wide and more than 420 high, otherwise fh. The scale remains clamp(min(fw / 1500, previewHeight / 900), .45, .8). The phone and low scales, road sizes, layout selection, and placement procedure remain the reviewed ones. The comparisons below include all eleven standard sizes, 1366x657, 1280x650, and the two same-frame reference windows.

3.2. Browser Back from a directly loaded road or piece leaves to the actual preceding browser entry. No parent entries are seeded. Own inward controls still replace an unowned direct-load entry. p2-history checks both direct roads and direct pieces against their real preceding entry.

3.3. A landscape phone at 420 high or less has one outer scrolling layer, with the stage and words beside each other and the stage sticky in view. The words and thumbnails do not create inner scrolling boxes; the long screen keeps its own permitted scrolling. Tab and Shift+Tab use the visible enabled controls in DOM order. The piece's final pill transfers focus to the chart pill synchronously before awaiting an entrance or close; the chart becomes non-inert for that transfer. In message state the header mark receives focus, since no chart control may take focus there. The existing moving/idle hold continues through close and turn-back. Other close paths retain their existing focus destination.

The picture arrival uses a 250 ms linear clock for painted opacity, divided by the current ancestor opacity rather than multiplying independent ramps. A .085 per-frame ceiling and a final composition pass after chart layout leave room below .09; page-turn proxies use the same ceiling. Reduced motion is immediate. Page-turn proxies continue the same decoded picture and fade phase across their handoffs.

3.4. The low crossroads requires a card on each horizontal road, matching the gate's A1 short rule. The message decision measures the low plan's whole compass and words, title, marks and pill, their gaps, and each of the four road starts with its first card. It does not compare the viewport with a new height cutoff. The round Back retains its reviewed gutter position; only the pill has the specified frame-bounds requirement, and the round button still participates in gap checks. Both crossroads and roads use the same decision. The header, border, dotted line and knots remain. The two draft strings are in data; the title chooses 18 down to 15 px by fit, and help is 13 px Dim. There is still one h1.

The address, view and stop survive the message. History changes the hidden chart state without a turn. Returning to enough room seats the current view before showing it and groups its pictures with the 800 ms cap. Shrinking hides the chart immediately. An opened piece remains usable; its close has no flight to the hidden chart. Ready and idle settle in this state.

3.5. The pack supplies a manifest without changing data for different media. Card paths are media/card/<name>.webp. A source no larger than 292 is its own card file. Generated cards use ImageMagick convert, long side 292 and WebP quality 82. Supplied cards must be WebP, the prescribed long side, and within one pixel of the full file's short-side proportion. Missing and wrong names stop the pack before writing.

--make-cards scans every named source, including the clips, for the bytes c2pa before creating output. It refuses the reviewed media. The actual test set has 202 original flat FULL pictures at the data dimensions, 202 independently drawn CARD pictures, and the four reviewed clips copied unchanged. Because those clips are labelled, --make-cards also correctly refuses that direct test folder. Its successful size test uses the identical test full pictures in a separate scratch source plus four solid-colour scratch clips. The actual 8793 build retains the unchanged reviewed clips. No reviewed picture or clip was re-encoded.

Only card files load with the chart. The first view is high priority, the rest low after arrival/cap/input. Full requests come from opening, pointer/focus intent, a completed focused-stop move, the next stage view, and the next piece after the current piece's full file arrives. A press sets High hints on an existing Low request; Chromium may retain the original network priority, as recorded in check 7. Stages, zoom, reading sheets and page turns retain decoded CARD until FULL decodes, then fade FULL over it. Selection keeps the old picture until its replacement has a decoded stand-in. Flights use the displayed source and continue its quality phase at the handoff. Full failures leave CARD, stalls cease holding idle after four seconds, and pending uses paths relative to media/. No-card preview mode uses the full file as the card source and copies all reviewed media unchanged.

**Pack, serve, and check commands**

Run from /home/user/dangroove.github.io/design/work:

```sh
node tools/pack.mjs --media /home/user/work-build/ref18d/media
node tools/pack.mjs --media /home/user/work-build/runs/p2/testmedia --cards /home/user/work-build/runs/p2/testmedia/card --out /home/user/work-build/runs/p2/dist-test
node tools/pack.mjs --media /home/user/work-build/runs/p2/make-source --make-cards --out /home/user/work-build/runs/p2/dist-made
node tools/serve.mjs --dist dist --port 8791
node tools/serve.mjs --dist /home/user/work-build/runs/p2/dist-test --port 8793
```

The 8791 server already existed. The 8793 server was started separately, with its log at runs/p2/server8793.log. The 8790 and 8794 servers were left running. --review still supports the existing review mode. The runnable check commands and captured outputs are also in runs/p2/run-check*.sh, run-tail-checks.sh and run-rest.sh.

**Checks, commands, results, and comparisons**

The commands below use R=/home/user/dangroove.github.io/design/work, P=/home/user/work-build/runs/p2, G=/home/user/work-build/gate, and B=http://127.0.0.1. Unless stated otherwise they ran sequentially, with one browser. Full stdout/stderr and JSON are in P/out; films are in P/films. A nonzero failure count is a failure, even where part 1 has the same tag.

1. Basics. From R: `node tools/p2-basics.mjs`, `node tools/p2-data-check.mjs`, and `for file in src/*.js tools/*.mjs; do node --check "$file"; done`. Initial basics: FAILS 0 on both 8791 and 8793, desktop and touch, no page errors, one h1. The address scan finds only the reviewed YouTube URL. Original p1-data-check initially printed two failures for the two new message strings; the p2 copy allows exactly those additions and checks all 1,246 original strings character-for-character in source and packed page and all 202 dimensions: FAILS 0. Final repeats are recorded below.

2. Gate. `SRC="$R/src,$R/css" bash "$G/gate-all.sh" "$B:8791/open-me.html" "$P/out/gate-final" layout input turn open`. All eleven layout sizes: FAILS 0. Input: FAILS 0. Open: all 61 parts at each of 360x640, 390x844, 412x730 and 1440x900, FAILS 0. Realtime turn: FAILS 30; film turn: FAILS 13. These are NOT clean motion passes. Every tag/cell comparison is in the failure appendix; a quieter repeat is check 3. The first gate attempt was killed with exit 143 before completion (P/out/gate); its input wheel result failed once. The complete monitored repeat above passed input. The original results remain.

`bash "$G/sweep-cross.sh" "$B:$port/open-me.html" "$P/out/sweep-cross-$port"` and the corresponding `sweep-phones.sh`, for 8791 and 8794. Cross: 433 sizes; p2 has A1 form at 1260x1000, p1 has that size and 1360x800. No new failing size, and all 433 upright/low choices match. Final phone sweep (`out/sweep-phones-final`) has only C2 pill at 320x568, Video -1 and Motion -1: 112x42 text in 112x41 clip. The p1 sweep has exactly those same two failures. The initial p2 phone sweep wrongly hid the chart in several otherwise usable short windows: tags A1 more, A1 short, A3 points, A3 compass, P tap, press, C4 years, walk, plus C2 pill. Those new failures were real; they came from applying frame bounds to the reviewed round Back in its gutter. Corrected the measurement and repeated the entire phone sweep. Initial logs are retained.

`node tools/p2-boxes.mjs "$B:$port/open-me.html" "$P/out/boxes-*.json"`, 8794 first, then 8791. Final calibrated p1 comparison: FAILS 2, at 1280x720 and 1440x900. Final p2: FAILS 0, largest same-layout object width/height error 0.000 px, every count floor met. The first box run omitted #winds on 18d and measured its other demo instead, giving empty reference boxes; that apparent pass was invalid. The probe now explicitly opens #winds; both comparisons were repeated and retained as boxes-*-final.

Counts below are Print/Video/Motion/Screen (N/E/S/W). The first two extra rows use different layouts, so their object-box comparison is intentionally not asserted. The same-frame 18d windows are included separately.

| Window | 18d | p2 | Layout |
| --- | --- | --- | --- |
| 360x640 | 1/1/1/1 | 1/1/1/1 | upright |
| 390x844 | 1/1/1/1 | 1/1/1/1 | upright |
| 412x730 | 1/1/1/1 | 1/1/1/1 | upright |
| 768x1024 | 5/2/3/2 | 6/2/3/2 | upright |
| 1024x768 | 1/3/1/2 | 2/3/1/2 | upright |
| 1280x720 | 1/6/1/4 | 2/6/1/4 | upright |
| 1440x900 | 2/6/1/5 | 2/6/1/5 | upright |
| 1920x950 | 2/7/1/8 | 3/7/2/8 | upright |
| 2560x1300 | 5/7/5/13 | 6/7/5/13 | upright |
| 730x412 | 0/3/1/2 | 0/3/1/2 | low |
| 844x390 | 0/3/0/3 | 0/3/0/3 | low |
| 1366x657 | 0/6/5/6 | 1/7/1/6 | 18d low, p2 upright |
| 1280x650 | 0/6/5/6 | 1/6/1/5 | 18d low, p2 upright |
| 1366x711 (18d same frame) | 1/7/0/5 | - | upright |
| 1280x704 (18d same frame) | 1/6/0/4 | - | upright |

3. Turn/input. From G: `node gate-turn.mjs "$B:8791/open-me.html" "$P/out/turn-clock" --clock`; `node r4/e-check.mjs "$B:8791/open-me.html" --size "$size" --roads Print,Screen --tag p2 --out "$P/out/e"`; `bash director/road-chains.sh "$P/out/chains/road-$size.txt" "$size" p2="$B:8791/open-me.html" "$P/out/chains"`, sizes 1440x900 and 412x730. Stepped turn: FAILS 10 (name over 6, name over fading 4); all ten tag/cells also occur in saved p1 outputs. No stepped speed/opacity failure. E: FAILS 0 at both sizes. Road chains: 0 of 10 desktop and 0 of 6 phone. The initial desktop chain call failed because its output directory was missing; created it and repeated that call before check 4.

An additional quiet realtime `gate-turn.mjs` run in out/turn-quiet printed FAILS 14: B1 c over two frames 5, B1 c 1, name over fading 6, name over 2. All tag/cells occur in saved p1 except B1 c over two frames at 412x730 Motion out: p1 has that tag elsewhere, not that cell. This unmatched realtime sample remains a failure; no motion change outside part 2 was made to chase it.

4. Focus. `node "$G/r4/f-check.mjs" "$B:8791/open-me.html" p2 --size "$size"`, sizes 1440x900, 412x730, 844x390: each FAILS 0, including Video in landscape. `node tools/p2-focus.mjs "$B:$port/open-me.html" "$P/out/focus-*.json"`, 8794 first: p1 FAILS 3, with 33/31/32 frames respectively on the fading pill. P2 FAILS 0, zero frames on an old pill, card, or other target. The observed p1 count is larger than the brief's approximate 19, but catches the same defect. Native Enter 80 ms into own-pill close (`tools/p2-enter-close.mjs`, p1 first): p1 FAILS 3, p2 FAILS 0 at all three sizes, with chart activation during close and the original card enabled afterwards.

5. Sideways piece. `node tools/p2-sideways.mjs "$B:8794/open-me.html" "$P/out/sideways-p1.json" 844x390`, then the same probe on 8791 with default sizes 844x390 and 740x304. P1 FAILS 61: inner wk-column scrolling and the Tab order trap. P2 FAILS 0: 61/61 distinct parts at each size, native forward and reverse Tab order, the stepper included, no unwanted inner scroller, stage still in view after scrolling. Parts with short words need no scrolling; other parts use the layer, with the long screen's permitted internal scroll.

6. Combined fades. `node tools/p2-fade.mjs "$B:$port/open-me.html" "$P/out/fade-$port-raw.json"`, 8794 first, then 8791 and 8793, five arrival offsets 0/30/60/90/120 ms. The held opened-piece picture is q-cover; the chart case holds Print 4. Unrelated decodes finish via WK.idle before the piece press. Only visibly overlapping fades count, and the final probe measures the raw opacity change between successive recorded frames.

P1 catches the defect: FAILS 10, chart worst 0.1847 and piece worst 0.2175 in this realtime run. Those raw values include slower frames; they are not a claim that the review's approximately 0.109 reading was wrong. P2's complete corrected run: FAILS 0 on both builds, largest raw step 0.085 for chart, piece, and the test build's FULL-over-CARD overlay. The final cleanup also lets permanently hidden arrivals settle instead of scheduling an endless animation; a two-offset repeat against that exact pack is in fade-*-seated.

Earlier attempts are retained: fade-p1/fade-8791 had a valid chart case but an invalid piece calibration (zero visible rise while the layer faded); fade-debug had the same issue. fade-debug2 drains other decodes and correctly catches all five p1 piece offsets, worst 0.1202 in the then-normalized calculation. The first 8793 run failed with ERR_CONNECTION_REFUSED. The first corrected fixture run (fade-*-final) exposed real raw chart failures on p2, 5 on 8791 (worst 0.1170) and 4 on 8793 (worst 0.1195), while piece and FULL overlay passed. Fixed the parent/picture RAF ordering with the final layout composition pass, then ran p1 first and both p2 builds again as above. None of those earlier failures is discarded.

7. Pictures. `node tools/p2-media.mjs "$B:8794/open-me.html" "$P/out/media-p1" 1440x900,412x730 --baseline` ran first and caught p1 loading 55 full files on a plain load: FAILS 2. Then `node tools/p2-media.mjs "$B:8793/open-me.html" "$P/out/media-final-run"` ran at 1440x900 and 412x730 touch: FAILS 0. Network records and frame readings for every case are in that directory; final films of all (c) and (d) cases at both sizes are in P/films.

(a) Load, ten seconds at rest, idle, turn and interrupted walking ask only for card files; first-view requests are High. (b) Hover (desktop), keyboard focus and a stop coming to rest request the right full file Low within a frame; event-to-request readings are 0-1 ms, stop-to-request 0 ms. (c) Holds of 0, 1200 and 5000 ms, 404 and abort: no visible sheet/device without a decoded picture, failed FULL leaves CARD, successful FULL appears, fade stays within .09. (d) Stepping, thumbnail, Look closer, flyer and booklet turns with 1200 ms holds: no pictureless visible object or blank strip; largest measured quality step about .085. (e) The next piece is requested after the current full file arrives. (f) Pending includes the full paths, and idle stops waiting at four seconds while the five-second file remains pending. (g) Reduced-motion overlay has no intermediate opacity. (h) Direct CARD/FULL requests are both High, and a faster FULL paints before delayed CARD.

The probe's diagnostic `empty` counts hidden object slots during a flight and initial zero-opacity seating; it is not the blank-sheet assertion. The blank-sheet/device assertion checks every visible object for a decoded visible picture, including zoom; strip backgrounds are checked separately. The films and full frame records allow the director to inspect the handoffs themselves.

Priority choice and limitation: an already-started Low request from a valid hover/focus intent is reused when the piece opens. Opening sets its image hint to High and adds a matching High image preload while that transfer is pending; this coalesces with the existing transfer. Chromium's network log retains Low for the intercepted in-flight request; no actual network reprioritization is claimed. New direct-load full requests are High. The final probe accepts a Low reuse only when its request matches a recorded preceding intent within a frame. `node tools/p2-priority.mjs` confirms one full transfer plus the High opening hint (priority-final.txt, FAILS 0). Touch pointer entry and pointer-created focus no longer count as hover or keyboard intent.

Failures retained: initial out/media failed with ERR_CONNECTION_REFUSED before testing a case. The first full run in media-final printed FAILS 8: four `c opened full raised high` assertions and four `d full fade limit` failures (desktop flyer .2000/booklet .2672, touch flyer .1336/booklet .8000). The page-turn proxy had bypassed the cap; corrected it. The media-capped repeat printed FAILS 4, only the overstrict High assertions for legal pre-existing Low intent requests. The first priority diagnostic also wrongly included the card URL in its transfer count, and printed FAILS 1; corrected that filter and retained priority.txt. The media-accepted repeat then stopped with `page.evaluate: Target page, context or browser has been closed` because the new intent assertion read the page after finish() closed it. Capturing those events before closing fixed the probe. The final full repeat above passes. Earlier films are kept in films-initial, films-capped and films-probe-error; no failure film was overwritten by a pass.

8. First second. From G, for ports 8791 and 8793: `BASE="$B:$port/open-me.html" OUT="$P/out/w15-$port" bash w15-check.sh arrive` (then requests and waiting). Original probes understand the card path through their media URL matching, so no copies were needed. Both builds: arrive 22/22 FAILS 0; requests 7/7 FAILS 0; waiting 6/6 FAILS 0. Waiting cases include keyboard rings, no flight from waiting cards, focus restoration, thumbnails and combined picture rise about .067-.068.

`node p1-probe-remount.mjs "$B:$port/open-me.html" "$P/out/w15-$port/remount" "$size" "$hold" --shots`, sizes 1440x900/412x730 and holds 0/1500. 8793: all four FAILS 0. 8791: FAILS 1 on the zero-hold desktop cross-back resize (2 frames out of place, 218.9 px worst); other three pass. P1's saved w15/remount.txt has the same `resize (cross back)` tag, two frames on its phone zero-hold case. Thus this is an existing transient class, at a different size in this run; it is still reported as failed. The later fade composition and input-modality fixes were checked by the full picture matrix and raw fade probes; the full w15 group was not repeated after those fixes.

9. Too low. From G: `node p2-low-gate.mjs "$B:$port/open-me.html" "$P/out/low-$entry" --only cross,roads --stops 1 --entry "$entry" --sizes "$sizes"`. The full size list is in run-check9.sh: widths 320,375,412,568,667,740,844,932,1280,1920 and heights 200..340 every 4 px. Each case is a fresh browser context and load. Separate cross and Print entries give 720 loads. Final corrected cross output is low-cross-fixed; Print is low-print. Both FAILS 0, 360 cases each, and their message/chart choices agree at every size. Each message case has one h1, no shown chart and no focusable chart control; every chart case runs the existing geometry rules.

The p1-first baseline at 844x240, 1280x250 and 320x200 catches the broken chart: cross FAILS 18 (A1 short 6, A3 points 3, A3 compass 3, A1 mark 3, 8px 3); Print FAILS 21 (8px 12, C1 focus 6, S card 3). These are expected baseline failures of the new check.

The switch brackets in the required fresh-load grid are below. Both entries have the same result. These are 4 px brackets, not a new viewport cutoff in the implementation. No first viable height beyond the tested 340 px is claimed for the two narrowest widths.

| Width | Last message height in grid | First chart height in grid |
| --- | --- | --- |
| 320 | 340 | none through 340 |
| 375 | 340 | none through 340 |
| 412 | 328 | 332 |
| 568 | 284 | 288 |
| 667 | 284 | 288 |
| 740 | 264 | 268 |
| 844 | 264 | 268 |
| 932 | 264 | 268 |
| 1280 | 264 | 268 |
| 1920 | 264 | 268 |

`node tools/p2-low-resize.mjs "$B:8791/open-me.html" "$P/out/low-resize-clean.json"`: FAILS 0. At 844 and 1280, a focused road stop survives shrink/growth, native Back/Forward changes the hidden view without motion, the first visible compass (when present) and every shown card box agree with rest within .5 px, and an opened piece survives both directions and closes in the message state without a flight. Final recordings contain 149 and 157 frames respectively. The observed adjacent-pixel switch at 844 and 1280 is 267 message / 268 chart. Ready and idle settle in all message cases.

Probe/setup failures retained: the first wrapper changed the shared ROADS array to Print, which also shortened cross counts. It threw `TypeError: Cannot read properties of undefined (reading 'length')` in the p1 cross baseline and the first p2 cross sweep. Restored all four cross roads and restricted only the road loop; repeated p1 first and the complete cross sweep before continuing Print. The first resize reader used compass visibility for chart visibility (initial FAILS 1 at 844), then its revised reader called getComputedStyle before the chart existed, leaving empty recordings (FAILS 2). Guarded startup and used chart visibility plus card boxes; the final clean repeat passes. Ad hoc inspection of those empty/unmounted rows also hit IndexError and KeyError before using guarded rows.

An extra resize-based bisection across 200..640 produced later narrow-window boundaries than the fresh grid. It is not proof of the first viable height across changes of layout mode, and is not used in the table. P/read-sizes.mjs (out/low-profile.txt) confirms fresh loads and growth from 200 agree at 412x332, 568x288 and 667x288, in all twelve combinations of mobile/desktop and reduced/normal motion. The final resize probe omits the broad bisection and retains the required two bidirectional cases. No full sweep outside 200..340 is claimed.

10. Addresses. `node tools/p2-history.mjs "$B:8791/open-me.html" --out "$P/out/history"`: FAILS 0 at 1440x900 and 412x730. Includes direct-road and direct-piece native Back leaving the page, own controls replacing an unowned entry, stop restoration, turns interrupted by history, matching control/history flights, and reduced motion. The old p1-history file remains unchanged. P1's two direct-load failures are resolved as changed expectations under PART2, not by seeded history.

11. Longest load task. From G: `node probe-longtask.mjs "$B:$port/open-me.html" "$size" 5`, ports 8791/8794, sizes 1440x900/412x730. Twenty loads, one browser at a time with other work waiting. Required median comparison passes at both sizes; every p2 sample is also below 100 ms.

| Size | p2 samples (ms) | p2 median | p1 samples (ms) | p1 median | Difference |
| --- | --- | --- | --- | --- | --- |
| 1440x900 | 87,76,76,80,77 | 77 | 77,77,83,74,86 | 77 | 0 |
| 412x730 | 69,85,62,58,62 | 62 | 60,59,62,61,58 | 60 | +2 |

12. Director images. `node tools/p2-capture.mjs "$P/shots"`: all 11 requested PNGs captured at device scale 1. Six crossroads comparisons (p1/p2 at 1280x720, 1440x900, 1366x657), flyer top/half at 844x390, message at 844x240 and 1280x250, and CARD/FULL halfway at 1440x900. The last frame's FULL opacity is .384. I inspected the message, scrolled flyer, half-quality stage and 1440x900 cross captures; the director/person's review remains separate.

Final verification: basics on both ports FAILS 0; original-string/dimension comparison FAILS 0; syntax checks for src/*.js and tools/*.mjs pass. Pack/asset verification FAILS 0. The final small test-asset fix wraps the complete nm-web-phone filename inside its 75 px card; other test pictures, full files and dimensions are unchanged. All required films show CARD/FULL labels clearly.

**Pack and asset checks**

The preview and CARD/FULL packs complete with 41 jobs, 61 parts and 206 media files. `node tools/p2-pack-check.mjs` checks the 202 generated card sizes, packed data equality in both builds, every reviewed preview picture's unchanged SHA-256, the four unchanged clip hashes, and refusal output directories. Its final result is recorded below.

Negative commands (all from R):

- `node tools/pack.mjs --media "$P/testmedia" --cards "$P/cards-missing" --out "$P/rejected-missing"`: names all 202 missing card files (including f-324dundas-p01.webp) and exits 1 before output.
- The same with `--cards "$P/cards-wrong" --out "$P/rejected-wrong"`: names the wrong-proportion f-324dundas-p01.webp and exits 1 before output.
- The same with `--cards "$P/cards-rotated" --out "$P/rejected-rotated"`: names the rotated-dimension f-324dundas-p01.webp and exits 1 before output. Supplied-card validation checks width and height against the full orientation, as well as the prescribed long side and WebP format.
- `node tools/pack.mjs --media /home/user/work-build/ref18d/media --make-cards --out "$P/refused"`: exits 1, names all 206 credentialled sources, writes nothing.
- `node tools/pack.mjs --media "$P/testmedia" --make-cards --out "$P/dist-made"`: correctly refuses the four unchanged labelled clips. The successful run instead uses `--media "$P/make-source" --make-cards --out "$P/dist-made"`, with the identical freshly drawn full pictures and four independently made solid-colour scratch clips. All 202 prescribed card sizes are checked. Actual 8793 clips are the unchanged reviewed clips.

These expected refusals are negative-test passes, not successful card-generation commands. Their raw errors and filenames are in out/cards-*.txt, make-refusal.txt, make-cards.txt, make-cards-scratch.txt and make-cards-final.txt.

**Motion failure comparison**

Every printed tag is retained. In the table, "same cell" means the same size, turn and tag occurs in saved p1 JSON. "Tag elsewhere" means p1 has that failure class but not that exact cell. "Absent" means no saved p1 JSON has the tag. This is a comparison, not a waiver: the realtime runs with nonzero counts failed. Details, sizes, messages and comparisons for all attempts are in P/out/failure-audit.txt.

| Run | Failure tag | Saved p1 comparison |
| --- | --- | --- |
| gate/turn/turn.json | B1 b | 7 p1 same cell, 4 p1 tag elsewhere |
| gate/turn/turn.json | B1 c | 5 p1 tag elsewhere, 2 p1 same cell |
| gate/turn/turn.json | B1 e | 2 p1 same cell, 1 p1 tag elsewhere |
| gate/turn/turn.json | B1 e ink | 2 p1 same cell, 1 p1 tag elsewhere |
| gate/turn/turn.json | sign still | 2 p1 same cell, 1 p1 tag elsewhere |
| gate/turn/turn.json | name over fading | 5 p1 same cell |
| gate/turn/turn.json | B1 c over two frames | 1 p1 tag elsewhere |
| gate/turn/turn.json | name over | 2 p1 same cell |
| gate/turn-film/turn.json | B1 b | 2 p1 same cell |
| gate/turn-film/turn.json | B1 c | 2 p1 tag elsewhere, 2 p1 same cell |
| gate/turn-film/turn.json | name over fading | 3 p1 same cell |
| gate/turn-film/turn.json | B1 h | 1 p1 absent |
| gate-final/turn/turn.json | B1 b | 2 p1 same cell, 5 p1 tag elsewhere |
| gate-final/turn/turn.json | B1 e | 1 p1 same cell, 1 p1 tag elsewhere |
| gate-final/turn/turn.json | B1 e ink | 1 p1 same cell, 1 p1 tag elsewhere |
| gate-final/turn/turn.json | sign still | 1 p1 same cell, 1 p1 tag elsewhere |
| gate-final/turn/turn.json | B1 c | 3 p1 same cell, 3 p1 tag elsewhere |
| gate-final/turn/turn.json | name over | 4 p1 same cell |
| gate-final/turn/turn.json | name over fading | 4 p1 same cell |
| gate-final/turn/turn.json | B1 c over two frames | 2 p1 same cell, 1 p1 tag elsewhere |
| gate-final/turn-film/turn.json | B1 b | 5 p1 same cell, 2 p1 tag elsewhere |
| gate-final/turn-film/turn.json | B1 c | 1 p1 tag elsewhere, 1 p1 same cell |
| gate-final/turn-film/turn.json | name over fading | 4 p1 same cell |
| turn-clock/turn.json | name over | 6 p1 same cell |
| turn-clock/turn.json | name over fading | 4 p1 same cell |
| turn-quiet/turn.json | B1 c over two frames | 4 p1 same cell, 1 p1 tag elsewhere |
| turn-quiet/turn.json | B1 c | 1 p1 same cell |
| turn-quiet/turn.json | name over fading | 6 p1 same cell |
| turn-quiet/turn.json | name over | 2 p1 same cell |

The first gate's B1 h is new in the saved comparison: 412x730 Print back, a 12.6 percent ring-width change in one sampled frame. It does not recur in the complete gate, stepped turn or quiet repeat. Initial C8 c (wheel glide moved five stops) occurs in p1's initial gate too; the completed p2 input repeat passes. The complete stepped turn has only the ten known overlap cells; the quiet realtime repeat retains the unmatched Motion-out two-frame sample described in check 3. The initial false-message sweep, corrected media/proxy fades and probe/setup errors are described with their repeats in the numbered checks above.

**Unfinished and questions**

The five section 3 changes are implemented. All requested check groups were attempted, and failed/invalid attempts were retained and repeated where described. Nonzero motion and the transient remount result remain; there is no clean all-gates sign-off. The in-flight-priority limitation is explicit in check 7. The director's and person's review happens elsewhere, as requested; the pictures are evidence for that review, not a claim of approval.

Part 3 work is left out: notes (a), (e), (f), (g), phone quick steps, carried speed, resize long task (d), the transient first remount issue and p1's 103 ms sample. Real stills, links, site header and cards made from Dan's originals are also left out. The count-floor and native Back questions are answered by PART2; no parent-history entries are seeded. No additional design decision is requested here.

**Run rules and limitations**

No git commands, installs, external network, agent delegation, publication or messages to others were used. Local 8790/8794 servers were left running. Disk checks reported about 58-59 GB free. The initial 8793 server stopped and a detached restart did not survive; a separately started, monitored server restored it. This caused the recorded connection failures. The recovery order repeated checks 6 and 7 after check 8 and before check 9; later low-wrapper corrections repeated the affected baseline/cross group before continuing Print. Those are deviations from a single uninterrupted 1-12 run, not omitted failures.

One scope mistake: four editing-helper Python files were initially written under /tmp, outside PART2's allowed write paths. They were moved into P; further task helpers and outputs stayed in the allowed locations. That earlier write was a rule violation even though the files were temporary.

Finished 2026-12-04 03:09:29 UTC. Started at 00:43 UTC; within the 150-minute aim and the 180-minute hard stop. All required groups ran; remaining failed results and invalid attempts are listed above.
