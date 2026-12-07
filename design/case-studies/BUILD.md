# Case studies prototype: part 2 build record

[Part 1b record](/home/user/dangroove.github.io/design/case-studies/BUILD-1b.md) and [part 1c record](/home/user/dangroove.github.io/design/case-studies/BUILD-1c.md). The part 1c record was copied before this report replaced BUILD.md.

Seven real projects and 20 process layers now use the hand-off data and pieces. The row retains the part 1c navigation. These are build measurements for a person to review. The content remains a draft.

## Files

| File(s) written | Contents |
| --- | --- |
| data.js | The exact project records from the design data, ROW, client tokens, all app marks, page vocabulary, colours and existing layout values. |
| src/00-core.js; src/10-content.js | Shared drawings, clip icons and time format; row variants, draft/title helpers, app tiles and relative media with pixel dimensions. |
| src/20-widgets.js | Kind registry and the hand-off widgets, look closer, one page sound switch and frame-aware final cut. |
| src/30-dig.js; src/90-main.js | Preserved trench; new case structure, measurement, replay, hash routing, return flight, focus and resize. |
| css/base.css; css/a.css; css/widgets.css; css/h.css | Token-based common rules, case bands/shapes, widgets/veil, preserved row plus immediate cold return. |
| tools/pack.mjs; tools/check.mjs; tools/import-data.mjs | Relative media packer/inventory, static checks, and repeatable data import. |
| tools/drive.mjs; tools/matrix.mjs; tools/history.mjs; tools/track-input.mjs | Updated ids, row audit/input and address/history measurements. |
| tools/margins.mjs; tools/margin-pixels.py; tools/compare.mjs | Margin image comparison and measurements against the new reference. |
| tools/serve.mjs; tools/audit.mjs; tools/regress.mjs | Range/no-range local server, 21-size case audit, bounded input batches with per-run checkpoints. |
| tools/clips.mjs; tools/variants.mjs; tools/shots.mjs | All clip playback, buried/eighth/unknown/missing fixtures and requested review pictures. |
| tools/steps/_h.js; t-zoom.js; t-clips.js; t-long.js; t-misc.js; t-row.js; p-row.js; p-case.js; t-ltv.js; p-ltv.js; x-focus.js; x-resize.js; x-wide.js; x-tiles.js | Adapted hand-off input steps. Selectors click by coordinates, focus uses Tab, route changes use controls, and touches use browser input. |
| BUILD-1c.md; BUILD.md | Archived record and this report. |
| dist/case-studies.html; dist/preview-body.html; dist/media/* | Ignored packed pages and the 67 supplied client media files. |

shell.html and .gitignore are retained. The older edge.mjs, cases.mjs, input.mjs, missing.mjs and pixels.py are retained files from part 1; their old scenario assumptions were superseded by the part 2 runners above. They were syntax checked, not used as part 2 scenario tests.

## Pack, open and repeat the checks

From the repository root:

```sh
RUN=/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1
node design/case-studies/tools/pack.mjs --media "$RUN/ref2/media"
node design/case-studies/tools/check.mjs
node design/case-studies/tools/checker-fixtures.mjs
node design/case-studies/tools/matrix.mjs
node design/case-studies/tools/audit.mjs
node design/case-studies/tools/track-input.mjs
node design/case-studies/tools/history.mjs
node design/case-studies/tools/margins.mjs
python design/case-studies/tools/margin-pixels.py
node design/case-studies/tools/variants.mjs "$RUN/ref2/media"
node design/case-studies/tools/clips.mjs
WINDOWS=1440x900 MOTION=normal REPORT=regress-1440-normal.json node design/case-studies/tools/regress.mjs
node design/case-studies/tools/shots.mjs
```

Repeat the bounded regress command for 412x730, 1920x950 and 768x1024 and for MOTION=reduce. Each combination has 13 steps (the nine runs plus four x checks). STEPS can select steps; WORKERS defaults to 4. Results are also saved individually in RUN/out/runs-2/. The no-range clip server is built into clips.mjs; serve.mjs also accepts NORANGE=1 when run separately. Run node --check on data.js, src/*.js, tools/*.mjs and tools/steps/*.js.

Open dist/case-studies.html with dist/media/ beside it, from disk or the local server. ?review adds draft underlines. --review sets review on in the whole page; the body fragment always has review on. The font remains in the page. --data and --out are fixture options used only with files under RUN/out/. Packing stops before writing when a media key is missing. Unreferenced media already in an output folder also stops packing with its names; the packer does not delete files.

## Data and later hand-offs

The project objects are byte-for-byte equivalent JSON values to CASES in the design data: 7 projects, 20 layers, identical field names, order, words, numbers and draft flags. The source import check reported identical: true. Non-ASCII characters are escaped in JavaScript. Client chip colours are moved to tokens. Script vocabulary is in DATA.ui.

| Data field | Use |
| --- | --- |
| id / short / client / when / crafts / cover / coverAr / open | Address, row and client chip. open defaults to true; false keeps the still-buried state. |
| role / tools / formats / withWhom / brief | Facts and the optional With line. Empty facts are omitted. Only Move has a supplied brief sentence. |
| final: {text, items} | Items keep k, img, ar, h, cover and alt; cover:1 marks the flight image. |
| layers, newest first | id, name, app, tool, when, title, text, part, kind, wide, nar, narp, nart and each widget's fields. Unrecognised fields remain in data and are ignored by rendering. |

For a later design version, run tools/import-data.mjs --source <new-10-data.js>. It replaces CASES, ROW, CLIENTS and CRAFTS while preserving tokens, UI words and layout values, and converts client colours to tokens. --check compares project values without writing. Update DATA.ui if script labels change; supply newly named media, pack, then run the audits. A new widget kind needs one EVIDENCE entry. The unknown-kind fixture rendered Piece to come. The empty-layer fixture omitted the contents list/replay and recorded Dig down, Next: Bedrock, Back to the surface at all three fixture sizes.

| Project/address | Layers | Kinds |
| --- | --- | --- |
| spadina | 4 | pic, flip, clip, wipe |
| buildings | 4 | set, clip, set, clip |
| move | 2 | clip, pic |
| lennietv | 2 | clip, clip |
| hmc-website | 3 | long, pic, pic |
| hmc-report | 1 | flip |
| oneburlington | 4 | set, clip, wipe, pic |

## Kinds and rules taken from the hand-off

| Kind/rule | Implementation |
| --- | --- |
| pic | One picture; grows as the same element. |
| wipe | Captions under the image; 3-97 percent limits, 5 percent keys, 6 px sideways touch guard, first hint and replay sweep. |
| flip | Pages/spreads and captions from data; pager, arrows and 36 px swipe; grows the same sheet with fade between pages; replay turns two pages. |
| clip | preload=none and no src until pressed; one playing clip; page sound switch; silent replay; visibility/layer/leave pause; phone/paper frames; responsive multi-clip tiles; whole-file retry and load-error label. |
| set | Data-driven grid and captions; one roving Tab stop; arrows, Home and End; enlarged tile navigation. |
| long | Transformed page image in a browser frame; tabs, rail, thumb, mouse drag, reading button and keys. Wheel/touch on the page scroll the case. Reduced motion advances one screen. |
| final | Real relative heights, page/phone/browser frames, bottom alignment, cover marker and frame-aware flight. |
| look closer | One veil, same elements, 0.5 s transforms, size limits, controls, focus loop, Escape/veil/X/repeat/scroll/resize close, 44 px swipe, hidden stepper/fade and blocked background scrolling. |
| case bands | Date, app tile, tool, words, My part and all four shapes; maximum pit height 62 percent, compression floor as in the design, measured stops. |
| replay | Deepest layer to surface; per-kind holds (clip 5200, long 3900, booklet 2900, other moves 2100, still 1100 ms); previous clip pauses; reduced motion cuts and adds 1000 ms per hold. |
| addresses | Empty hash is the row; case ids open directly; unknown/closed fall back. Next chest wraps and skips closed cases. Escape closes a grown piece before leaving the case. |
| row | Part 1c current/camera distinction, whole-card pointing, keys/focus, swipes, left-column fade, stops, resize, dig wave and buried state retained. |

Lessons 11-19 are represented by the fixed video grid track, container-query clip tiles, shrinking crafts, reserved caption room, focus moving with a clip, synchronous reduced-motion tween handles, immediate lowering, a per-layer reduced-motion replay, and no-range playback tests.

## Integration changes and measured misses

| Change from the preview or first integration | Reason / measurement |
| --- | --- |
| Build row and no preview bar | Part 2 requires the 1c row. There is no About, toast, layout switch or pinned preview strip. Header stand-ins remain inert. |
| Data/UI/tokens and registry | All content and paint remain data-driven; device and widget markup use the new hand-off. The sample data, sketch/maps/phone-screen/tablet-screen kinds and their styles were removed. |
| Row picture ratio | Pixel ratio added to the image element. The initial integration left intrinsic-height row images outside the pit; the final 66-configuration audit has 0 completed-stop flags. |
| Focus while grown and Escape | Focus clearance is suspended under the veil, whose stepper is hidden. A prevented widget key does not also trigger the page Escape handler. |
| Focus between enlarged phone clips | The old bar's focus is captured before it is moved into a hidden tile home; focus is then sent to the new bar. Both phone x-focus rechecks show focus inside the veil. |
| Cold return settles the row | The hand-off jump/still rules settle images/lids without a dig animation before flight. Six cold-link flights were measured; previously all six skipped the flight. |
| 375x600 Move animation stop | At the 240 px minimum pit, the nominal stop put words at -9.61 px. The actual clear space above the bar is used when the whole layer fits there: words 8.39 px, pit bottom 533.64 px, bar top 536 px; scroll 1506 -> 1488. |
| Settled audit observations | The probe now waits for the reached row and its reveal transform to settle. Four initial large-window probes caught the growth transition. Their rechecks have 0 misses. |
| Input driver adaptations | Direct focus, hash writes and scroll assignments in the design steps were replaced with real Tab, controls, wheel/stepper and coordinates. A phone second-card click first reveals that card. Veil taps use a point outside the piece. The phone focus test distinguishes the actual clip-bar button from the frame with the same Play label. |
| Bounded input batches | The combined long run ended with exit 143 before finishing. Eight bounded batches and a targeted 16-job focus recheck save a JSON record per job. Initial driver records and logs remain in RUN/out/. |

| Initial case audit miss | Window / stage | Observed flags |
| --- | --- | --- |
| hmc-website | 2560x1300 / pages | PIECE-OUT 156.00,252.95; TEXT-OUT  113.48..116.31; TEXT-OUT  116.41..119.82; TEXT-OUT  119.92..123.45; TEXT-OUT pill ghost sm w-long-go 64.00..71.23; TEXT-OUT w-note w-long-pos 121.28..124.00 |
| spadina | 3840x2000 / web | PIECE-OUT -274.83,1.75 |
| hmc-website | 3840x2000 / pages | PIECE-OUT -1105.73,10.11 |
| hmc-website | 3840x2000 / styles | PIECE-OUT -862.33,8.61 |
| move | 375x600 / anim | TOP-CUT -9.61 |

Initial audit: [2-case-audit-initial.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2-case-audit-initial.json). Final audit: [2-case-audit.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2-case-audit.json). The two targeted size rechecks are named in the final audit record.

## Check totals

| Check | Number |
| --- | --- |
| Node syntax scripts / errors | 40 / 0 |
| Static errors / colour literals / source media / forbidden packed hits | 0 / 0 / 0 / 0 |
| Word fixtures / mismatches | 9 / 0 |
| Referenced pictures / clips / files in dist/media | 57 / 10 / 67 |
| Default row configurations / stops | 66 / 454 |
| Buried-row configurations / stops | 11 / 97 |
| Case configurations / stops / final geometric misses | 147 / 714 / 0 |
| Row input observations / assertion failures | 461 / 0 |
| Focus rectangles / clipped / absent rings | 84 / 0 / 0 |
| History observations / open-return pairs / assertion failures | 173 / 126 / 0 |
| Adapted input runs / log-derived behavior assertions / flags | 104 / 576 / 0 |
| Clip playbacks / lazy-src observations / playback assertion failures | 80 / 40 / 0 |
| Variant observations / assertion failures | 37 / 0 |
| Margin pairs / compared pixels / pixels over tolerance 2 | 28 / 608225 / 0 |
| Browser MP4 request cancellations in final input + clip records | 50 |
| Other browser/console/request errors in final input + clip records | 0 |
| Review screenshots | 94 |

The uppercase AI fixture produces 1 forbidden-word hit and exit 1; the Ai tile fixture produces 0 and exit 0. Seven mixed-case name fixtures each produce 1 hit. Static and fixture records: [2-static.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2-static.json), [2-checker-fixtures.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2-checker-fixtures.json).

## Row tables

Total stops include landing and bedrock. Chest stops count current-chest selections; camera stops count distinct camera positions. Clearance is fade top minus the lowest visible button bottom after any Keep digging press.

### 4 chests

| Window | Layout | Stops | Chest | Camera | Keep | Dig / full scroll | Button clearance px | Crafts |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1920x950 | one screen | 3 | 1 | 1 | no | 471 / 471 | 16.87 | yes |
| 1440x900 | one screen | 3 | 1 | 1 | no | 442 / 442 | 16.7 | yes |
| 1440x780 | one screen | 4 | 1 | 1 | yes | 372 / 512 | 16.31 | yes |
| 1366x650 | one screen | 4 | 1 | 1 | yes | 340 / 457 | 15.83 | no |
| 1280x720 | one screen | 4 | 1 | 1 | yes | 340 / 464 | 15.83 | no |
| 1024x768 | one screen | 4 | 1 | 1 | yes | 365 / 406 | 16.09 | no |
| 1000x850 | one screen | 3 | 1 | 1 | no | 413 / 413 | 61.28 | no |
| 768x1024 | track, 2 up | 6 | 4 | 3 | no | 514 / 514 | 151.58 | yes |
| 412x730 | track, 1 up | 6 | 4 | 4 | no | 351 / 351 | 53.91 | no |
| 390x844 | track, 1 up | 6 | 4 | 4 | no | 418 / 418 | 157.97 | no |
| 375x600 | track, 1 up | 7 | 4 | 4 | yes | 348 / 443 | 16.39 | no |

### 7 chests

| Window | Layout | Stops | Chest | Camera | Keep | Dig / full scroll | Button clearance px | Crafts |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1920x950 | one screen | 3 | 1 | 1 | no | 471 / 471 | 21.78 | yes |
| 1440x900 | track, 4 up | 9 | 7 | 4 | no | 442 / 442 | 15.7 | yes |
| 1440x780 | track, 4 up | 10 | 7 | 4 | yes | 372 / 504 | 15.81 | yes |
| 1366x650 | track, 4 up | 10 | 7 | 4 | yes | 340 / 457 | 15.83 | no |
| 1280x720 | track, 4 up | 10 | 7 | 4 | yes | 340 / 480 | 15.53 | no |
| 1024x768 | track, 3 up | 9 | 7 | 5 | no | 365 / 365 | 15.39 | no |
| 1000x850 | track, 3 up | 9 | 7 | 5 | no | 413 / 413 | 47.17 | no |
| 768x1024 | track, 2 up | 9 | 7 | 6 | no | 514 / 514 | 151.58 | yes |
| 412x730 | track, 1 up | 9 | 7 | 7 | no | 351 / 351 | 31.52 | no |
| 390x844 | track, 1 up | 9 | 7 | 7 | no | 418 / 418 | 157.97 | no |
| 375x600 | track, 1 up | 10 | 7 | 7 | yes | 348 / 443 | 16.39 | no |

| Count | Configurations | Stops | Completed fit flags |
| --- | --- | --- | --- |
| 3 | 11 | 45 | 0 |
| 4 | 11 | 50 | 0 |
| 5 | 11 | 61 | 0 |
| 6 | 11 | 87 | 0 |
| 7 | 11 | 97 | 0 |
| 8 | 11 | 114 | 0 |

| Changed 7-chest measurement from 1c | Part 1c | Part 2 | Reason |
| --- | --- | --- | --- |
| 1920x950 button clearance px | 45.58 | 21.78 | New row copy wraps to one more 23.8 px line. |
| 1280x720 full row scroll / clearance px | 457 / 16.33 | 480 / 15.53 | New copy wrapping needs the extra Keep digging scroll; cap rounding changes clearance. |
| 412x730 button clearance px | 53.91 | 31.52 | New copy wraps to one more 22.4 px line. |

The four-chest table is unchanged. Other seven-chest measurements shown in the table are unchanged. The wrap explanation is inferred from the copy update and the exact row line-height increments; the row measurement code was retained.

Every completed row stop has 0 flags. The intermediate Keep digging captures before the vertical correction are retained below. This is the brief table's Keep digging, then fits state; landing/bedrock are outside the row-fit probe. The 19 px exception was not needed after Keep digging. Labels, scroll, fade, button/picture bottom, chest top, crafts and current id for every stop are in [2-row-stops.txt](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2-row-stops.txt).

| Count | Keep digging window | Button bottom minus fade top px |
| --- | --- | --- |
| 3 | 1440x780 | 128.7 |
| 3 | 1366x650 | 101.28 |
| 3 | 1280x720 | 121.28 |
| 3 | 375x600 | 78.61 |
| 4 | 1440x780 | 123.69 |
| 4 | 1366x650 | 101.17 |
| 4 | 1280x720 | 108.17 |
| 4 | 1024x768 | 24.91 |
| 4 | 375x600 | 78.61 |
| 5 | 1440x780 | 106.48 |
| 5 | 1366x650 | 118.97 |
| 5 | 1280x720 | 95.97 |
| 5 | 375x600 | 78.61 |
| 6 | 1440x780 | 116.19 |
| 6 | 1366x650 | 101.17 |
| 6 | 1280x720 | 124.47 |
| 6 | 375x600 | 78.61 |
| 7 | 1440x780 | 116.19 |
| 7 | 1366x650 | 101.17 |
| 7 | 1280x720 | 124.47 |
| 7 | 375x600 | 78.61 |
| 8 | 1440x780 | 116.19 |
| 8 | 1366x650 | 101.17 |
| 8 | 1280x720 | 124.47 |
| 8 | 375x600 | 78.61 |

The eight-chest matrix uses a repeated Spadina with its own generated id/address; a separate packed fixture copies Spadina under eighth. The buried fixture was also walked at all eleven row sizes. Fixture data and media live under RUN/out/variants-2/, and observations are in [2-variants.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2-variants.json) and [2-buried-row-matrix.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2-buried-row-matrix.json).

## Star, input, margins and history

| Star measurement | Number |
| --- | --- |
| Dug-state snapshots, including nested repeated before/after states | 1145 |
| Chest-to-star gap minimum / maximum px | 47.96 / 48.04 |
| Maximum line-end error px | 0.04 |
| Maximum trail-height error px | 0 |
| Errors beyond the 1 px rule | 0 |

Next walked current indices 0,1,2,3,4,5,6 and then bedrock at all four track-input sizes. Camera sequences were 0,0,0,0,1,2,3 at 1440; 0,0,0,1,2,3,4 at 1024; 0,0,1,2,3,4,5 at 768; and 0,1,2,3,4,5,6 at 412. Third-chest picture/button x All/Back x four widths returned to index 2 and Next selected 3 in all 16 trials. Pointing, peeks, both arrow directions, Tab/reverse Tab, swipe thresholds/resistance, vertical scroll and the later-chest/surface resizes are in [2-track-input.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2-track-input.json).

| Window | Margin pairs | Pixels | Exactly different | Over 2 | Earlier columns with nonzero opacity |
| --- | --- | --- | --- | --- | --- |
| 1440x900 | 7 | 263148 | 3 | 0 | 0 |
| 1024x768 | 7 | 132995 | 4 | 0 | 0 |
| 768x1024 | 7 | 160654 | 5 | 0 | 0 |
| 412x730 | 7 | 51428 | 0 | 0 | 0 |

The margin method is the part 1c method: a control row starts with the same first whole card; soil alpha is masked with a 2 px expansion, trail/root decoration boxes are excluded, and at most one mixed fractional column boundary is excluded. RGB tolerance is 2. Geometry, mask and exact counts remain in [2-margins.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2-margins.json) and [2-margin-pixels.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2-margin-pixels.json).

| History measurement | Number |
| --- | --- |
| Widths | 1920x950, 1440x900, 412x730 |
| Opening projects | 7 |
| Button/picture x Back/All/Escape returns | 126 |
| Maximum row scroll delta px | 0 |
| Cold-link home flights observed | 6 |
| Next chest chain | 7 -> first, all 3 widths |
| Escape with/without grown piece | First closes, next returns; all 3 widths |
| Unknown address | Empty hash and surface row; all 3 widths |

Hashes, current chests, camera positions and flight rectangles are in [2-history.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2-history.json). The six cold returns all have a flight transform and return dug at the linked chest.

## Opened case audit and interaction runs

The case probe follows the design audit: piece inside fit; text/pit above the visible stepper and not cut at the window; no page overflow or clipped widget text. The row probe uses the fade boundary. The case pit/background can enter the fade while remaining above the actual stepper, as in the hand-off measurement code.

| Window | Cases | Stops | Final misses |
| --- | --- | --- | --- |
| 1440x900 | 7 | 34 | 0 |
| 412x730 | 7 | 34 | 0 |
| 2560x1300 | 7 | 34 | 0 |
| 1920x950 | 7 | 34 | 0 |
| 1366x650 | 7 | 34 | 0 |
| 1280x720 | 7 | 34 | 0 |
| 1440x780 | 7 | 34 | 0 |
| 1024x768 | 7 | 34 | 0 |
| 1000x850 | 7 | 34 | 0 |
| 1100x700 | 7 | 34 | 0 |
| 1200x800 | 7 | 34 | 0 |
| 768x1024 | 7 | 34 | 0 |
| 820x1180 | 7 | 34 | 0 |
| 390x844 | 7 | 34 | 0 |
| 384x760 | 7 | 34 | 0 |
| 375x667 | 7 | 34 | 0 |
| 412x800 | 7 | 34 | 0 |
| 360x720 | 7 | 34 | 0 |
| 3840x2000 | 7 | 34 | 0 |
| 375x600 | 7 | 34 | 0 |
| 360x640 | 7 | 34 | 0 |

| Size / motion | Nine runs | Four x checks | Script exceptions | MP4 cancellations |
| --- | --- | --- | --- | --- |
| 1440x900 / normal | 9 | 4 | 0 | 7 |
| 1440x900 / reduce | 9 | 4 | 0 | 3 |
| 412x730 / normal | 9 | 4 | 0 | 6 |
| 412x730 / reduce | 9 | 4 | 0 | 3 |
| 1920x950 / normal | 9 | 4 | 0 | 5 |
| 1920x950 / reduce | 9 | 4 | 0 | 3 |
| 768x1024 / normal | 9 | 4 | 0 | 5 |
| 768x1024 / reduce | 9 | 4 | 0 | 3 |

Every adapted step ran at every size in both motion modes. The 576 log-derived assertions cover zoom closure/scroll blocking, clip pause/sound, set navigation, compare values, replay completion/interruption, wrapping/history, long-page controls, enlarged-clip focus, resize closure and video-track sizing. Raw logs and values: [2-regress.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2-regress.json) and [2-behavior-checks.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2-behavior-checks.json).

## Media requests and server behavior

| Test | Number |
| --- | --- |
| Clip source/playback samples | 10 clips x 2 sizes x 2 motion modes x 2 server modes = 80 |
| Idle active-case video source/preload samples | 40 |
| Video time advanced; one clip playing; playback flags | 80 / 80 / 0 |
| MP4 responses from range server / no-range server | 40 x 206 / 40 x 200 |
| Range/whole server errors other than cancellation | 0 |
| Clip-run canceled MP4 requests | 15 |
| Input-run canceled MP4 requests | 35 |
| Outside-folder requests / HTTP errors / page or console errors | 0 / 0 / 0 |

The zero-failed-request requirement was not met: the final logs contain 50 Chromium net::ERR_ABORTED events for MP4 requests. These are kept as errors and make the affected runners exit 1. The videos reported no media error and all 80 isolated playbacks advanced. The design driver excluded MP4 requestfailed events; this build records them. No transport/server change was made to hide the cancellations. Request URLs and MP4 response status/range headers are in [2-clips.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2-clips.json) and [2-regress.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2-regress.json).

A direct file:// Move clip check also advanced to 1.78 s, readyState 4, media error 0, with 0 failed requests: [2-file-clip.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2-file-clip.json).

## Reference measurements and review pictures

| LennieTV show pit / piece | Reference | Build |
| --- | --- | --- |
| 1920x950 pit height / piece size | 589 / 477.63 x 487.83 | 589 / 477.63 x 487.83 |
| 412x730 pit top / height | 320.22 / 326 | 281.22 / 364.44 |
| 412x730 piece size | 241.77 x 288.83 | 287.33 x 327.27 |

The desktop pit, piece and all three clip-frame rectangles match the reference measurements. The phone has the room previously occupied by the preview strip and uses the build's window origin. Source measurements and paired pictures are in [2-reference.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2-reference.json). A whole-page pixel comparison was not requested for part 2; the row intentionally retains the 1c rules.

| shots-2/ group | Count |
| --- | --- |
| Row, every stop at 1920x950 / 1440x900 / 412x730 | 21 |
| Every case stop at 1920x950 and 412x730 | 68 |
| Grown piece, both sizes | 2 |
| LennieTV clip tiles, both sizes | 2 |
| Long page part way down at 1440x900 | 1 |
| Total | 94 |

| Packed output | Bytes |
| --- | --- |
| case-studies.html | 205290 |
| preview-body.html | 205115 |
| dist/media/ total | 60833727 |
| Inlined Outfit font | 32292 |

Start review with lennietv-412x730-clip-tiles.png, grown-412x730.png and hmc-website-1440x900-long-part-way.png in RUN/out/shots-2/.

## Remaining review and limits

Dan still owns the seven layouts, every sentence and layer order, the three draft titles, and his brief/takeaway lines. The five pending design questions remain his: other brokerages in the infographic and its blank My part, HMC office contact details visible in the supplied work, the Spadina photography, the values-board wording, and episode sound. The build used only the supplied 57 pictures and 10 clips. It did not add the omitted pieces.

The Artifact viewer itself was not accessed under the no-network rule, so clip playback there remains unmeasured. The 900x500 orientation probe is outside the 21-size audit and retains the hand-off's very-short-window limitation; its words/pit coordinates are listed below. All requested local runs were executed. MP4 cancellations are the remaining numbered request failure above. No git, package installation, deletion, other agent, public deployment or source-media commit was performed. Browser runners close their contexts, servers and browsers. The final process scan recorded 0 live browser processes in 2-processes.json.

| 900x500 probe | Words top px | Pit bottom px | Bar top px |
| --- | --- | --- | --- |
| x-resize-1440x900-normal | -103 | 396 | 426 |
| x-resize-1440x900-reduce | -103 | 396 | 426 |
| x-resize-412x730-normal | -103 | 396 | 426 |
| x-resize-412x730-reduce | -103 | 396 | 426 |
| x-resize-1920x950-normal | -103 | 396 | 426 |
| x-resize-1920x950-reduce | -103 | 396 | 426 |
| x-resize-768x1024-normal | -103 | 396 | 426 |
| x-resize-768x1024-reduce | -103 | 396 | 426 |

## Part 2b - mouse and trackpad movement

This section records the newer row controls. The part 2 record above remains historical. Its unfinished items are carried forward below.

### Files and reproduction

| File written | Change |
| --- | --- |
| src/30-dig.js | Mouse drag, nearest-stop settle, wheel gate, edge buttons/position/visibility and pending-pointer release outside the trench. |
| css/h.css | Grab/grabbing cursors, revealed incoming columns and token-based 46 px arrows with 0.3 s opacity transition. |
| tools/mouse-input.mjs (new) | Mouse, wheel and arrow real-input checks; both motion modes and two pixel scales. |
| tools/mouse-margins.mjs (new); tools/margin-tools.mjs (new) | New-input pixel captures and shared read-only geometry/soil readers. |
| tools/drive.mjs; tools/matrix.mjs; tools/regress.mjs | Reduced-motion environment option, bounded audit workers and phase-specific regression artifacts. |
| tools/margins.mjs; tools/margin-pixels.py | Shared geometry, edge-button exclusion, physical-pixel comparison and spatial difference counts. |
| BUILD.md | This appended section. |
| dist/case-studies.html; dist/preview-body.html; dist/media/ | Repacked private review pages. All 67 media files still match their supplied source bytes. |

data.js, the project records, case widgets, case layout and copy were not edited. The import comparison still reports 7 projects, 20 layers, identical: true.

The runs used the existing pack command with --media "$RUN/ref2/media". To repeat the new checks from the repository root:

```sh
PHASE=2b TEST_GROUPS=drag,wheel,arrow node design/case-studies/tools/mouse-input.mjs
PHASE=2b COUNTS=4,7 NO_SHOTS=1 WORKERS=3 REPORT=row-normal.json node design/case-studies/tools/matrix.mjs
PHASE=2b RM=1 COUNTS=4,7 NO_SHOTS=1 WORKERS=3 REPORT=row-reduced.json node design/case-studies/tools/matrix.mjs
PHASE=2b REPORT=track-normal.json node design/case-studies/tools/track-input.mjs
PHASE=2b RM=1 REPORT=track-reduced.json node design/case-studies/tools/track-input.mjs
PHASE=2b node design/case-studies/tools/margins.mjs
PHASE=2b python design/case-studies/tools/margin-pixels.py
PHASE=2b node design/case-studies/tools/mouse-margins.mjs
PHASE=2b AUDIT=mouse-margins REPORT=mouse-margin-pixels python design/case-studies/tools/margin-pixels.py
```

The last pixel command records the remaining 1.25-scale SVG-edge differences and exits 1. The regression batches select the nine t-/p- steps, WINDOWS=1440x900, 412x730, 1920x950 or 768x1024, MOTION=normal or reduce, PHASE=2b and a unique REPORT. They write to RUN/out/runs-2b/ without replacing the part 2 baseline. TEST_GROUPS selects drag, wheel and arrow groups.

### Rules implemented

| Rule | Implementation / observation |
| --- | --- |
| Eligibility | Drag/wheel require more than one camera stop and a dug row. The case view and one-screen row do not move their camera. |
| Mouse start | Left button; more than 10 px sideways and sideways > 1.3 x vertical. Pictures, titles, buttons and a gap were used. A 12 x 10 diagonal stayed pending; 15 x 10 started. |
| Follow and ends | 1:1 within bounds; 0.3 beyond either end, including a pull crossing an end from an interior stop. |
| Settle | Nearest stop to starting offset minus dx; if displacement > 44 px would return to the same stop, one stop follows. Duration is 420 + 530 x min(1, remaining-distance/card-step) ms. The camera uses the existing cubic-bezier(.65,0,.35,1). No veil is added, including multi-stop settles. |
| Clicks and selection | The 350 ms post-drag click guard remains. Native image drag is prevented, draggable=false remains, and selection is disabled while eligible. Four explicit guarded clicks opened 0 cases; four later plain clicks opened LennieTV. |
| Pending release | Pointerup/cancel also clears the pending gesture at window scope. Four releases outside the trench followed by pointing selected chest 3; the camera stayed at stop 0. |
| Wheel | Dominant deltaX, or Shift + deltaY; Ctrl is returned to the browser. Sideways events are prevented at both ends. A real step requires 420 ms since the previous step and either a 160 ms pause or non-decreasing event strength. |
| Arrows | 46 x 46 px, ink/mid tokens, left/right glyph, 1 px border. Outside the moving camera, centred on the pit band, CSS gutter formulas as specified. Fine-hover query required by both style and controller. |
| Visibility and access | 0.3 s opacity transition, 0 s with reduced motion; hidden at surface/bedrock/in a case and on one-screen/coarse-pointer views. aria-hidden=true, tabindex=-1; arrow pointerdown preserves existing focus. |
| Star and columns | Each camera move keeps the current chest if it remains whole, otherwise selects the nearest whole chest. Earlier columns show during a pull and use the 1c fade again on release. Pointing is blocked while the gesture is pending/active. |
| Existing controls | Next, keys, focus and a finger's one-stop swipe retain their behavior. The 380 ms return guard remains. |

### Totals

| Check | Number |
| --- | --- |
| Node syntax scripts / errors | 43 / 0 |
| Static errors / colour literals / source media / packed forbidden hits | 0 / 0 / 0 / 0 |
| Word fixtures / mismatches | 9 / 0 |
| New-control observations / browser errors / assertion flags | 420 / 0 / 0 |
| Mouse pull trials / plain click opens | 28 / 4 |
| Existing row input observations / assertion flags | 922 / 0 |
| Focus rectangles / clipped / missing rings | 168 / 0 / 0 |
| 4/7 row configurations, both motion modes / stops | 44 / 294 |
| Regression runs / behavior assertions / flags | 72 / 488 / 0 |
| Exact regression line-label sequences / differences | 70 / 2 |
| Regression MP4 cancellations / other errors | 25 / 0 |
| Media SHA-256 matches / files | 67 / 67 |
| Requested pictures | 5 |

Static/fixture details: [2b-static.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2b-static.json), [2b-syntax.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2b-syntax.json), [2b-checker-fixtures.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2b-checker-fixtures.json).

### Mouse and wheel numbers

The following pulls were repeated at device scale 1 and 1.25, with normal and reduced motion. Normal duration values were identical at both scales. Reduced-motion computed transition duration was 0 s. All 28 pull releases left 0 selected characters and kept the address/history unchanged.

| Trial | Start stop | dx px | Displayed offset held px | End stop | Normal settle ms |
| --- | --- | --- | --- | --- | --- |
| 350 | 0 | -350 | 350 | 1 | 488 |
| 800 | 0 | -800 | 800 | 3 | 642 |
| right end spring | 0 | 100 | -30 | 0 | 471 |
| 30 | 0 | -30 | 30 | 0 | 471 |
| 50 | 0 | -50 | 50 | 1 | 865 |
| gap350 | 0 | -350 | 350 | 1 | 488 |
| 800 back | 1 | 800 | -147 | 0 | 671 |

Camera stops at 1416x900 are 0, 310, 620 and 930 px. The 350 px pull chooses 310; the 800 px pull chooses 930. The held -30 px end offset follows a 100 px outward pull at 0.3. The backwards 800 px pull from stop 1 crosses the start and displays -147 px before settling to 0. Cursors were grab while pending and grabbing while pulling.

| Coast mode | Events | Elapsed first-to-last ms | Minimum gap ms | Maximum gap ms | Camera targets |
| --- | --- | --- | --- | --- | --- |
| false | 13 | 1492.7 | 112.3 | 158.6 | 1,1,1,1,1,1,1,1,1,1,1,1,1 |
| true | 13 | 1190.5 | 90.7 | 101 | 1,1,1,1,1,1,1,1,1,1,1,1,1 |

| Steady mode | Observed step times from input start ms | Intervals between steps ms |
| --- | --- | --- |
| false | 87,606,1072 | 519,466 |
| true | 77,510,943 | 433,433 |

The coasting sequence used strictly decreasing powers 320,260,210,170,135,105,80,58,40,26,15,7,2. It moved one stop in both modes. The minimum step gate is 420 ms; actual delivery cadence gives the observed intervals above. Shift + vertical wheel moved one stop. At both ends the camera, URL and history length changed by 0. Plain wheel moved the page down and back to scroll 0. Ctrl-horizontal-wheel produced 0 camera steps.

| Mode | Plain wheel down scroll | Plain wheel up scroll |
| --- | --- | --- |
| false | 982 | 0 |
| true | 982 | 0 |

Raw mouse/wheel data: [2b-mouse-drag-final.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2b-mouse-drag-final.json) and [2b-mouse-wheel-recheck.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2b-mouse-wheel-recheck.json).

### Arrows at every stop

| Window | Left centre x | Right centre x | Left gutter / right gutter px | Diameter px |
| --- | --- | --- | --- | --- |
| 1416x900 | 32 | 1360 | 64 / 64 | 46 |
| 1440x900 | 32 | 1384 | 64 / 64 | 46 |
| 1366x650 | 32 | 1310 | 64 / 64 | 46 |
| 1280x720 | 32 | 1224 | 64 / 64 | 46 |
| 1024x768 | 31 | 980 | 40 / 40 | 46 |

The maximum arrow-centre-to-picture-band error was 0.016 px. X positions match left=max(8,gl/2-23)+23 and right=width-max(8,(gr+48)/2-23)-23. The following normal-motion table includes the initial Keep digging stop where present; reduced motion yielded the same coordinates and visibility.

| Window | Stop | Camera | Current | Bar label | Picture band / arrow centre y | Left / right shown |
| --- | --- | --- | --- | --- | --- | --- |
| 1416 | 0 | 0 | spadina | Next: Notable Building Series | 453.156 / 453.156 | 0 / 1 |
| 1440 | 0 | 0 | spadina | Next: Notable Building Series | 453.969 / 453.969 | 0 / 1 |
| 1366 | 0 | 0 | spadina | Keep digging | 396.781 / 396.766 | 0 / 1 |
| 1280 | 0 | 0 | spadina | Keep digging | 445.031 / 445.016 | 0 / 1 |
| 1416 | 1 | 0 | buildings | Next: Make the Move | 453.156 / 453.156 | 0 / 1 |
| 1440 | 1 | 0 | buildings | Next: Make the Move | 453.969 / 453.969 | 0 / 1 |
| 1366 | 1 | 0 | spadina | Next: Notable Building Series | 279.781 / 279.766 | 0 / 1 |
| 1280 | 1 | 0 | spadina | Next: Notable Building Series | 305.031 / 305.016 | 0 / 1 |
| 1416 | 2 | 0 | move | Next: LennieTV | 453.156 / 453.156 | 0 / 1 |
| 1440 | 2 | 0 | move | Next: LennieTV | 453.969 / 453.969 | 0 / 1 |
| 1366 | 2 | 0 | buildings | Next: Make the Move | 279.781 / 279.766 | 0 / 1 |
| 1280 | 2 | 0 | buildings | Next: Make the Move | 305.031 / 305.016 | 0 / 1 |
| 1416 | 3 | 0 | lennietv | Next: HMC website | 453.156 / 453.156 | 0 / 1 |
| 1440 | 3 | 0 | lennietv | Next: HMC website | 453.969 / 453.969 | 0 / 1 |
| 1366 | 3 | 0 | move | Next: LennieTV | 279.781 / 279.766 | 0 / 1 |
| 1280 | 3 | 0 | move | Next: LennieTV | 305.031 / 305.016 | 0 / 1 |
| 1416 | 4 | 1 | hmc-website | Next: HMC Annual Report | 453.156 / 453.156 | 1 / 1 |
| 1440 | 4 | 1 | hmc-website | Next: HMC Annual Report | 453.969 / 453.969 | 1 / 1 |
| 1366 | 4 | 0 | lennietv | Next: HMC website | 279.781 / 279.766 | 0 / 1 |
| 1280 | 4 | 0 | lennietv | Next: HMC website | 305.031 / 305.016 | 0 / 1 |
| 1416 | 5 | 2 | hmc-report | Next: OneBurlington logo | 453.156 / 453.156 | 1 / 1 |
| 1440 | 5 | 2 | hmc-report | Next: OneBurlington logo | 453.969 / 453.969 | 1 / 1 |
| 1366 | 5 | 1 | hmc-website | Next: HMC Annual Report | 279.781 / 279.766 | 1 / 1 |
| 1280 | 5 | 1 | hmc-website | Next: HMC Annual Report | 305.031 / 305.016 | 1 / 1 |
| 1416 | 6 | 3 | oneburlington | Next: Bedrock | 453.156 / 453.156 | 1 / 0 |
| 1440 | 6 | 3 | oneburlington | Next: Bedrock | 453.969 / 453.969 | 1 / 0 |
| 1280 | 6 | 2 | hmc-report | Next: OneBurlington logo | 305.031 / 305.016 | 1 / 1 |
| 1366 | 6 | 2 | hmc-report | Next: OneBurlington logo | 279.781 / 279.766 | 1 / 1 |
| 1416 | 7 | 3 | oneburlington | Back to the surface | -86.844 / -86.844 | 0 / 0 |
| 1440 | 7 | 3 | oneburlington | Back to the surface | -86.031 / -86.031 | 0 / 0 |
| 1280 | 7 | 3 | oneburlington | Next: Bedrock | 305.031 / 305.016 | 1 / 0 |
| 1366 | 7 | 3 | oneburlington | Next: Bedrock | 279.781 / 279.766 | 1 / 0 |
| 1280 | 8 | 3 | oneburlington | Back to the surface | -81.969 / -81.984 | 0 / 0 |
| 1366 | 8 | 3 | oneburlington | Back to the surface | -112.219 / -112.234 | 0 / 0 |
| 1024 | 0 | 0 | spadina | Next: Notable Building Series | 397.719 / 397.703 | 0 / 1 |
| 1024 | 1 | 0 | buildings | Next: Make the Move | 397.719 / 397.703 | 0 / 1 |
| 1024 | 2 | 0 | move | Next: LennieTV | 397.719 / 397.703 | 0 / 1 |
| 1024 | 3 | 1 | lennietv | Next: HMC website | 397.719 / 397.703 | 1 / 1 |
| 1024 | 4 | 2 | hmc-website | Next: HMC Annual Report | 397.719 / 397.703 | 1 / 1 |
| 1024 | 5 | 3 | hmc-report | Next: OneBurlington logo | 397.719 / 397.703 | 1 / 1 |
| 1024 | 6 | 4 | oneburlington | Next: Bedrock | 397.719 / 397.703 | 1 / 0 |
| 1024 | 7 | 4 | oneburlington | Back to the surface | -63.281 / -63.297 | 0 / 0 |

Both arrows were absent at the surface, bedrock and in the case view in all 22 visibility configurations. They were also absent when dug at 1748x900, 1920x950 and 2560x1300 (one screen), and at 412x730, 390x844 and 768x1024 with touch/coarse input. In the five track sizes, 64 single arrow presses each changed one stop; ten pairs of quick presses each ended at camera stop 2. Normal fades included intermediate opacity values; reduced-motion samples were only 0 or 1. Every arrow remained tabindex=-1 and aria-hidden=true.

Every recorded centre and fade sample: [2b-mouse-arrow-final.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2b-mouse-arrow-final.json).

### Star, labels and settled margins

| Settled new-input measurement | Number |
| --- | --- |
| Snapshots with star coordinates | 308 |
| Star gap minimum / maximum px | 47.96 / 48.04 |
| Maximum line-end / trail-height error px | 0.04 / 0 |
| Maximum actual camera minus target offset px | 0 |
| Earlier columns with nonzero settled opacity | 0 |

The current-chest preservation/nearest-whole policy and the following chest label were checked after every recorded settle. During each pull, pointing changed the current chest 0 times and the incoming earlier columns had opacity 1.

| Pixel group | Scale | Pairs | Compared physical pixels | Pixels over RGB tolerance 2 | Earlier opaque columns |
| --- | --- | --- | --- | --- | --- |
| Existing row stops | 1 | 28 | 567249 | 0 | 0 |
| New arrow/drag/wheel stops | 1 | 24 | 836040 | 0 | 0 |
| New arrow/drag/wheel stops | 1.25 | 24 | 1304518 | 1082 | 0 |

The comparison keeps the part 1c soil-alpha mask, trail/root exclusions and fractional first-column boundary exclusion. It also excludes the new arrow buttons' boxes, whose pixels intentionally differ from the first-stop control. The 1.25-scale differences are retained: 1082 pixels over tolerance, all in physical columns 78, 79. These columns are at the current first chest's SVG edge; differences also occur at camera 0, where there are no earlier columns. All earlier columns have measured opacity 0. The pattern is consistent with SVG/compositor antialiasing at the fractional device scale; that is an inference, and the raw comparisons remain flagged. No product clipping or drawing change was made to remove them.

An exploratory extra one-pixel border exclusion still left 437 differences; the final comparison does not use that exclusion. Raw pixels/coordinates: [2b-mouse-margin-pixels.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2b-mouse-margin-pixels.json), [2b-mouse-margins.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2b-mouse-margins.json); existing stops: [2b-margin-pixels.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2b-margin-pixels.json).

### Existing controls and regression comparison

The full part 1c input set ran twice: 461 observations in each motion mode, 0 assertion failures and 0 browser errors in each. This includes pointing, both arrow-key directions, Tab/reverse Tab, focus rings, touch at 768x1024 and 412x730, the 10/44 px swipe thresholds/end resistance, third-chest return/Next and the later-chest/surface resize. A finger still commits at most one stop.

| Count / mode | Windows | Stops | Completed fit flags |
| --- | --- | --- | --- |
| 4 normal | 11 | 50 | 0 |
| 4 reduced | 11 | 50 | 0 |
| 7 normal | 11 | 97 | 0 |
| 7 reduced | 11 | 97 | 0 |

The completed-stop coordinates and labels match the part 2 baseline with maximum coordinate delta 0 px. Hidden landing-image bounds differed by up to 21.33 px during their initial transform/load; the row-fit probe does not treat those invisible pictures as a completed stop. The intermediate Keep digging over-fade captures remain in the raw logs, as in part 2.

| Window / motion | Nine runs | Behavior flags | MP4 cancellations |
| --- | --- | --- | --- |
| 1440x900 / normal | 9 | 0 | 4 |
| 1440x900 / reduce | 9 | 0 | 3 |
| 412x730 / normal | 9 | 0 | 3 |
| 412x730 / reduce | 9 | 0 | 3 |
| 1920x950 / normal | 9 | 0 | 3 |
| 1920x950 / reduce | 9 | 0 | 3 |
| 768x1024 / normal | 9 | 0 | 3 |
| 768x1024 / reduce | 9 | 0 | 3 |

The nine steps ran in all eight size/motion combinations: 72 runs and 488 behavior assertions with 0 flags. Line-label sequences exactly match the part 2 records for 70 runs. Two reduced-motion touch-row traces have one extra stepper line, listed below. Their current chests and camera stops before the Next walk are unchanged; the vertical pans ended at a different scroll position, so Dig here first realigned the row. Native inertia/timing is the likely cause; exact trace equality was not obtained for those two runs. Video time and moving replay samples are also timing-dependent and were not treated as literal text matches.

| Touch trace | Part 2 down-pan end scroll | Part 2b down-pan end scroll | Current / camera before walk | Extra line |
| --- | --- | --- | --- | --- |
| 412x730 reduce | 427 | 280 | 2 / 2 in both | Dig here -> scroll 351 |
| 768x1024 reduce | 692 | 471 | 3 / 2 in both | Dig here -> scroll 514 |

Trace counts and differences: [2b-regression-comparison.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2b-regression-comparison.json). Behavior assertions: [2b-behavior-checks.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2b-behavior-checks.json). Row comparison: [2b-row-baseline-comparison.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2b-row-baseline-comparison.json).

### Diagnostics retained, pictures and remaining items

The first two exploratory jobs accidentally ran all groups because GROUPS is a reserved shell array. TEST_GROUPS replaced it. Those records each contain 416 observations and 13 initial flags: six one-screen label assertions, six coarse-pointer controller-class assertions and one coast assertion under concurrent load. The label probe was restricted to tracks; coarse arrows were already CSS-hidden, and the controller now also checks the fine-hover query. The original coast run did not record event gaps. Its focused recheck recorded sub-160 ms gaps and one step in each motion mode, without changing the wheel gate. The final groups contain 104 drag, 38 wheel and 278 arrow observations with 0 flags.

| Requested picture | File |
| --- | --- |
| 1416x900 camera 0 | [shots-2b/7-1416x900-camera-0.png](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/shots-2b/7-1416x900-camera-0.png) |
| 1416x900 camera 1 | [shots-2b/7-1416x900-camera-1.png](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/shots-2b/7-1416x900-camera-1.png) |
| 1416x900 last camera | [shots-2b/7-1416x900-camera-last.png](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/shots-2b/7-1416x900-camera-last.png) |
| 1024x768 camera 1 | [shots-2b/7-1024x768-camera-1.png](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/shots-2b/7-1024x768-camera-1.png) |
| 1416x900 halfway pull | [shots-2b/7-1416x900-drag-halfway.png](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/shots-2b/7-1416x900-drag-halfway.png) |

| Current packed output | Bytes |
| --- | --- |
| case-studies.html | 208951 |
| preview-body.html | 208776 |

Part 2 carry-forwards: its zero-failed-request requirement was unmet by 50 canceled MP4 requests; this part's 72 regression runs record 25 MP4 net::ERR_ABORTED events and 0 other browser/request errors. The affected regression runners exit 1. The 900x500 case words-top limitation (-103 px in the recorded orientation probe), unmeasured Artifact viewer clip playback, and Dan's draft/content/media decisions remain as recorded above. This part does not change case media or its loading.

Part 2b remaining numbered observations are the fractional-scale SVG-edge pixel differences and the two native-pan trace variations above. The direct input assertions, row-fit checks and script/static checks have 0 flags. A person still reviews the build.

The updated hand-off section 10 is respected: all 67 private review media files are byte-identical to RUN/ref2/media/, with their metadata intact. No public site/media files were written. No git, install, network fetch, deletion or other agent was used. All test contexts, local servers and browser processes were closed; the final process scan is [2b-processes.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2b-processes.json).

## Part 2c - shortened finish

The final scope follows Dan's request for a quick check. The earlier long runs were stopped; their partial artifacts remain in RUN/out/ and are not used as completion evidence here.

The scrollbar stands outside the moving camera, across the content box and centred in the existing picture-to-words gap. It follows the rendered camera each frame, clamps at the ends, accepts immediate thumb drags and one-stop track presses, and settles on the nearest stop without a veil. It keeps the swipe star policy. Touch has a 28 px hit area kept below the pictures. It is hidden from the Tab order and screen readers. Visibility, hover/drag tones and reduced-motion timing follow the brief. Reduced-motion camera jumps update the thumb synchronously; that corrected a stale-position observation in the earlier run.

Departing columns remain opaque until the camera settles, then fade out over 0.3 s. Returning columns become opaque before movement. The long-page button distinguishes its arrival hint from a person-started roll: the first press stops the hint and starts rolling from that position; the next press stops the roll.

| Files written | Contents |
| --- | --- |
| data.js; css/h.css | Three scrollbar colour tokens, bar/hit-area/cursor styles and column fade timing. |
| src/30-dig.js; src/20-widgets.js | Scrollbar measurement/input/camera following, opaque moving columns and long-page hint fix. |
| tools/quick-2c.mjs | The final two-window real-input check, frame samples and requested pictures. |
| tools/scrollbar-input.mjs; tools/scrollbar-frames.mjs; tools/scrollbar-touch.mjs | Earlier expanded scrollbar probes, retained but not rerun in the shortened finish. |
| tools/drive.mjs; tools/audit.mjs; tools/margin-tools.mjs | Earlier probe changes: wait for completed column hiding, bounded case-audit workers and scrollbar pixel exclusion. |
| BUILD.md; ignored dist/ outputs | This record and the repacked private review pages/media. |

Pack with `node design/case-studies/tools/pack.mjs --media "$RUN/ref2/media"`. The full document opens from dist/case-studies.html; dist/preview-body.html is the body-only review build. Run the short browser check with `PHASE=2c node design/case-studies/tools/quick-2c.mjs`.

| Final quick check | Measured result |
| --- | --- |
| Changed scripts checked with node --check | 10; 0 syntax errors |
| Packed-page check | 0 errors; 0 colour literals outside data; 0 forbidden-word hits; 67 media files |
| Real-input observations / flags / browser-request errors | 12 / 0 / 0 |
| Camera/thumb frame samples | 873; maximum position error 0.0000481 px |
| Edge-arrow line samples at 1416x900 | 94; 0 visible-chest opacity misses |
| Settled star offset / line-end error / height error | 48 / 0 / 0 px |
| Long-page press 1 s after layer activation | Position 9 -> 55 px after first press; second press stopped at 55 px, unchanged 400 ms later |
| Packed whole document / review body | 214240 / 214065 bytes |

| Window / input | Track x / width / height px | Thumb width px | Clear above / below px | +100 / -100 px thumb drag settles | Track press / Next / edge camera stops |
| --- | --- | --- | --- | --- | --- |
| 1416x900 / mouse | 64 / 1288 / 6 | 764.484 | 7 / 7 | 1 / 0 | 1 / 1 / 2 |
| 412x730 / touch | 16 / 380 / 6 | 62.125 | 5 / 5 | 2 / 0 | 1 / 1 / absent on touch |

Maximum thumb-width formula error was 0.0093 px. Both drag directions settled at the calculated nearest stop, with no selected text, opened case or history change. The mouse thumb cursor read grab, then grabbing. The desktop Next and edge-arrow presses each moved the camera; the phone Next moved one card. The page's final quick runs requested only local page/media files and data URIs. All contexts and the browser were closed in finally blocks; no server was started for these checks.

| Token / colour | Contrast against pit band (deep) | Contrast against ground (land) |
| --- | --- | --- |
| row-rail / #4A4541 | 2.04:1 | 1.79:1 |
| row-thumb / #9A948D | 6.42:1 | 5.63:1 |
| row-thumb-active / #C9C4BD | 11.12:1 | 9.75:1 |

The final checks did not run row matrices, regress runs, the 21-size case audit or reduced-motion repeats, as requested. Other sizes, pointer types, resize/history paths and the full media walk are not newly verified by this short finish. Earlier part 2/2b limitations remain recorded above, including canceled MP4 requests, fractional-scale edge pixels and the extra-short-window case limitation. Draft content still awaits Dan.

Raw results: [2c-quick.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2c-quick.json), [2c-quick-syntax.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2c-quick-syntax.json), [2c-quick-static.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2c-quick-static.json).

Requested pictures: [shots-2c/quick-1416x900-stop-0.png](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/shots-2c/quick-1416x900-stop-0.png), [shots-2c/quick-1416x900-stop-1.png](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/shots-2c/quick-1416x900-stop-1.png), [shots-2c/quick-1416x900-thumb-hover.png](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/shots-2c/quick-1416x900-thumb-hover.png), [shots-2c/quick-412x730-stop-1.png](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/shots-2c/quick-412x730-stop-1.png).

Look at the line strip first: [shots-2c/quick-1416-edge-strip.png](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/shots-2c/quick-1416-edge-strip.png). Its seven captures are labelled with their measured elapsed times; opacity was sampled on every rendered frame during the move.

Bar placement update: moved the track centre to exactly 28 px below the case-study buttons; its 28 px hit box stays below the buttons, paints above the fade, and hides whenever clearance to the stepper would be under 24 px. Changed src/30-dig.js, css/h.css and tools/bar-below.mjs; repacked both pages (214652 / 214477 bytes).
Quick check: 13 observations across the seven requested windows, 0 flags/errors; centre offset 28 px throughout, visible-hit-box clearance 29.516 to 167.578 px. At 1440x780 and 1366x650 the bar was hidden at the first dig stop and visible after Keep digging (31.812 / 31.828 px clearance); desktop thumb drag and track press ended at camera stops 1 and 2.
Checks: 2 changed scripts had 0 syntax errors; packed check had 0 errors. Three requested screenshots are in RUN/out/shots-2c/bar-below-*.png; sampled track pixels matched the full-strength token exactly in all three. Raw numbers: [2c-bar-below.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2c-bar-below.json). No matrices, regressions or reduced-motion repeats; browser closed.

## Part 2d - scenes in the row

Seven scene records now live beside their covers in data.js. The row uses the handed-off flyer, phone, laptop, TV, monitor, report and business-card drawings. Their material aliases moved into DATA.tokens; the contact shadow is a radial gradient, with no CSS filter. Scenes retain their own inner margin, grow from the chest and lift the object by 2 percent on hover while the contact shadow stays still. Buried entries still use Piece to come. No case-study copy or layout was changed.

### Files and data

| Files changed | Change |
| --- | --- |
| data.js | Each case gains scene: { kind, pics }; six material tokens. The first pic remains cover. |
| scenes/scenes.js; scenes/scenes.css | Image dimensions/load attributes, main-picture hook, moved aliases and radial contact shadow. Demo API remains usable. |
| css/h.css; src/30-dig.js | Height/width scene fit, hover lift and a separate cover copy above the page, with contain insets and rotation. |
| tools/pack.mjs; tools/check.mjs; tools/import-data.mjs | Pack both scene files/media keys; validate first pic against cover; retain scene choices on a later content import. |
| tools/quick-2c.mjs | Find the scrollbar in its current root overlay, outside the scroller. |
| tools/scenes-check.mjs; tools/scenes-perf.mjs | Requested scene, demo, flight and single-edge-move checks. |
| BUILD.md; ignored dist/ outputs | This record, both packed pages and the private before-2d.html comparison snapshot. |

Edit a case's scene.kind or scene.pics to change its scene. A later design-data import retains an existing scene unless the incoming record supplies one, and updates its first pic to the incoming cover. The second flyer/card pic stays in that same data field. Both packed pages include the module; the standalone demo reads the same tokens.

### Quick-check numbers

| Check | Number |
| --- | --- |
| Node syntax checks | 54, including demo and both packed inline scripts; 0 errors |
| Static packed check | 0 errors; 0 colour literals outside data; 0 forbidden-word hits; 67 media files |
| Scene/pit geometry | 21 scene measurements at three sizes; maximum fit error 0.0156 px, centre error 0.0078 px |
| Row pictures | 9/9 loaded with dimensions/data-im at each size; 27 loaded-picture observations |
| Standalone demo | 18/18 images loaded; 0 browser errors |
| Seven-chest row audit | 11 sizes, 97 stops; 0 completed-fit flags, 0 errors, 0 stop/label/scroll/track coordinate changes |
| quick-2c.mjs | 12 observations, 854 frames; 0 flags/errors |

| Window | Pit width x height px | Scene width x height px | Loaded row pictures |
| --- | --- | --- | --- |
| 1416x900 | 310 x 186 | 297.5938 x 185.9844 | 9/9 |
| 1366x650 | 297.5 x 130 | 208 x 130 | 9/9 |
| 412x730 | 332 x 174.7344 | 279.5625 x 174.7188 | 9/9 |

The first fit probe only compared equality/centring and missed a scene width override. The final CSS gives the fitted width higher specificity, and the probe also requires both scene dimensions to stay inside the pit. The final figures above include that correction.

### Cover flights and frame times

The copy flies above the page for 760 ms with QUART, outside every device/scene clipping box. Its picture plane accounts for contain letterboxes and the object's turn. Both endpoint images are hidden during flight; their visibility is restored before the copy is removed, in the same callback. Reduced motion retains the no-flight branch.

| Case | Departure corner error px | Return corner error px | Angles: row / case / row |
| --- | --- | --- | --- |
| spadina | 0.0008 | 0.0007 | -3 / 0 / -3 degrees |
| buildings | 0.0008 | 0.0004 | 0 / 0 / 0 degrees |

Corner distances compare browser content quads with the copy's initial/final matrices, including rotation; they are geometric measurements, not JPEG pixel comparisons. All four copies were above the page, and both return removals recorded the scene picture visible in that same callback. Each strip includes a before-input reference, then the nearest compositor frames to 60 ms targets through 780 ms. Exact 60 ms capture was not obtained: maximum target deviation was 22.2229 ms. Actual times are labelled. The initial full-page screenshot recorder was too slow; those diagnostics remain in RUN/out/.

| Same edge-arrow move at 1416x900 | Frames | Median interval ms | 95th percentile ms | Maximum ms | Intervals over 25 ms |
| --- | --- | --- | --- | --- | --- |
| Part 2c saved page | 78 | 16.7 | 33.3 | 49.9 | 6 |
| Scenes page | 84 | 16.7 | 16.7 | 33.3 | 1 |

This compares one move per version, in sequence with the same viewport/browser settings; it does not establish a general performance result.

### Reproduce and review

Pack: `node design/case-studies/tools/pack.mjs --media "$RUN/ref2/media"`. Outputs: case-studies.html 228769 bytes; preview-body.html 228594 bytes, review mode on. Media remains 57 pictures and 10 clips (60833727 bytes), loaded by relative paths; the font remains inline.

The section 4 runs used PHASE=2d: scenes-check.mjs with GROUP=scenes, flight or demo; scenes-perf.mjs with the saved before-2d.html and the new page; matrix.mjs with COUNTS=7; and quick-2c.mjs. No other chest counts, regress runs, 21-size case audit or reduced-motion repeats were run. All browser contexts/processes were closed; no server was started.

Five row pictures: [shots-2d/1416x900-dig.png](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/shots-2d/1416x900-dig.png), [shots-2d/1416x900-last.png](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/shots-2d/1416x900-last.png), [shots-2d/1366x650-dig.png](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/shots-2d/1366x650-dig.png), [shots-2d/412x730-dig.png](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/shots-2d/412x730-dig.png), [shots-2d/412x730-stop-3.png](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/shots-2d/412x730-stop-3.png).

Flight strips: [shots-2d/flight-spadina.png](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/shots-2d/flight-spadina.png), [shots-2d/flight-buildings.png](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/shots-2d/flight-buildings.png).

Raw numbers: [2d-summary.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2d-summary.json), [2d-scenes-geometry-final.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2d-scenes-geometry-final.json), [2d-scenes-flights-review.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2d-scenes-flights-review.json), [2d-row-comparison.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2d-row-comparison.json), [2d-quick.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2d-quick.json), [2d-perf-before-controlled.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2d-perf-before-controlled.json), [2d-perf-after-controlled.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2d-perf-after-controlled.json), [2d-syntax-final.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2d-syntax-final.json), [2d-static-final.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2d-static-final.json).

## Part 2e - scene revisions and hover

The scene records now add Spadina's post phone, weeks 4 and 8 beside week 1, and the open annual report. The TV uses the available inner height including its stand. The other three scenes retain their resting geometry. No project copy, row stop or case-study layout was changed.

| Files changed | Contents |
| --- | --- |
| data.js | Revised picture arrays; five clip sources by picture index; full-home-page key for the monitor. |
| scenes/scenes.js; scenes/scenes.css | Compound scenes, neutral post chrome, hover controller, lazy muted clips, page scroll and transform/opacity states. |
| scenes/demo.html | Uses DATA records, chest/kind captions and the same hover controller; visible heading removed. |
| src/30-dig.js; css/h.css | Stationary-row/real-movement guards, reset on row motion, current-transform flight and whole-paper-object hiding; remove unconditional hover scaling. |
| tools/scenes-hover.mjs; tools/scenes-check.mjs | Requested clip, quiet-motion, wheel, screenshot and rest/hover flight probes. |
| BUILD.md; ignored dist/ outputs | This record, packed pages and before-2e.html for the frame-time comparison. |

Pictures and hover media stay in each record's scene field. clips uses [{ at: pictureIndex, src: mediaKey }]; page uses { img: mediaKey }. The first pic remains cover, and the existing importer retains these fields. The packer already discovers their keys. No new media files or colours were needed.

Hover requires a fine mouse pointer, real pointer movement and a stationary row. It is blocked during a pull, camera/veil movement, scroll and cover flight. Movement resets active scenes; opening captures the current cover plane before resetting. Clips have no src before first hover, keep the still until a video frame is ready, fade over 0.2 s, pause on leave and reset after the fade. Paper/card motion uses 0.5 s; the monitor uses 4 s down and 0.6 s back. Touch and reduced motion retain stills. Only transform and opacity animate; scenes use no filter.

Whole paper faces, their page edges and their shadows are hidden for the cover flight. Device media is hidden inside its frame, leaving glass visible. Both are restored in the same callback that removes the copy.

### Section 5 quick checks

| Check | Number |
| --- | --- |
| Node syntax / packed static | 55 syntax checks, 0 syntax errors; 0 static errors, source media files, colour literals outside data or forbidden-word hits |
| Row pictures before hover | 13/13 loaded at both 1416x900 and 412x730; 0 MP4 requests |
| Review pictures | Three row images at scale 2; seven 560x350 rest/hover pairs in scenes-hover.png |
| Clips | 5/5 advanced currentTime within 216 ms and paused/returned to 0 on leave; 0 video error codes |
| Touch / reduced motion | 0 active scenes, 0 playing clips, 0 video sources and 0 MP4 requests in both checks |
| Resting-pointer wheel step | Camera stop 0 -> 1; 0 active scenes during motion, 0 incoming clip requests |
| Cover flights | 4 round trips (both projects, resting and hovered); 281 sampled copy frames, 0 blank-face frames, 0 playing clips under the veil |
| Seven-chest row audit | 11 sizes, 97 stops; 0 fit flags and 0 label/scroll/track/geometry changes against 2d |
| quick-2c.mjs | 12 observations, 855 frames; 0 flags/errors |

| Hover clip | Start bound ms | Leave result |
| --- | --- | --- |
| spa-anim | 67 | paused, time 0 |
| nbs-w1 and nbs-w4 | 216 | both paused, time 0 |
| mtm-anim | 143 | paused, time 0 |
| ltv-title | 163 | paused, time 0 |

The monitor reached within 0.23 px of the probe's bottom and returned to 0 after leave. An initial 1.48 px endpoint discrepancy was corrected by using fractional computed dimensions.

| Flight | Departure corner error px | Home corner error px |
| --- | --- | --- |
| spadina / rest | 0.0006 | 0.0006 |
| spadina / hover | 0.0008 | 0.0006 |
| buildings / rest | 0.0005 | 0.0005 |
| buildings / hover | 0.0005 | 0.0005 |

Corner measurements include the cover's turn and screen contain insets. The strips include resting and hovered departures/returns. They target 60 ms intervals using the nearest compositor frames, with actual times labelled; exact cadence was unavailable (maximum deviation 20.8643 ms).

| One edge move at 1416x900 | Frames | Median ms | 95th percentile ms | Maximum ms | Intervals over 25 ms |
| --- | --- | --- | --- | --- | --- |
| Saved 2d page | 85 | 16.7 | 16.7 | 16.8 | 0 |
| 2e page | 85 | 16.7 | 16.7 | 16.8 | 0 |

These were single moves run sequentially without screenshot recording, not a broader performance result. Earlier concurrent diagnostic samples remain in RUN/out/.

### Remaining observations and review files

Behavior assertions have 0 final flags. The media checks nevertheless recorded 7 MP4 net::ERR_ABORTED events: 2 in clip checks, 2 in the demo, 1 in the wheel check and 2 in flights, on spa-anim and nbs-w1. The affected runners exit 1. All five clips advanced and paused as measured above, with 0 other browser/page/request errors. The zero-failed-request requirement remains unmet; the cancellation entries are retained rather than suppressed.

Only section 5 checks were run: no other chest-count matrix, regress runs or full case-study audit. Both pages were repacked with --media "$RUN/ref2/media": case-studies.html 236368 bytes, preview-body.html 236193 bytes (review on). The 57 pictures and 10 clips remain relative media files. All test browsers/contexts are closed; no server was started.

Review pictures: [shots-2e/row-1416-stop0.png](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/shots-2e/row-1416-stop0.png), [shots-2e/row-1416-last.png](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/shots-2e/row-1416-last.png), [shots-2e/row-412-stop0.png](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/shots-2e/row-412-stop0.png), [shots-2e/scenes-hover.png](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/shots-2e/scenes-hover.png), [shots-2e/flight-spadina.png](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/shots-2e/flight-spadina.png), [shots-2e/flight-buildings.png](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/shots-2e/flight-buildings.png).

Raw numbers: [2e-summary.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2e-summary.json), [2e-scene-clips.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2e-scene-clips.json), [2e-scene-demo-final.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2e-scene-demo-final.json), [2e-scene-wheel.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2e-scene-wheel.json), [2e-scene-quiet.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2e-scene-quiet.json), [2e-scenes-flights-final.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2e-scenes-flights-final.json), [2e-row-comparison.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2e-row-comparison.json), [2e-quick.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2e-quick.json), [2e-syntax.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2e-syntax.json), [2e-static.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2e-static.json), [2e-perf-before-final.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2e-perf-before-final.json), [2e-perf-after-final.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2e-perf-after-final.json).

Spadina/report scale correction: scenes/scenes.js and scenes/scenes.css now size each closed copy from one half of its spread (height errors 0 px; largest width rounding error 0.008 px). Spadina has a top-aligned, uncropped cover crop over plain white paper, a 33.33 percent right overhang and a phone at 0.5400 of page height with uniformly scaled details; the phone gap is 16.69 px at 560x350. src/30-dig.js measures the pair on show/resize; tools/spadina-fix.mjs and the flight tool provide the quick checks.
Quick checks: 4 changed scripts have 0 syntax errors; packed check has 0 errors. The hovered Spadina flight has 74 sampled frames, 0 blank faces and corner errors 0.000549 / 0.000375 px; 1 MP4 net::ERR_ABORTED remains logged, with no other errors. Saved shots-2e/spadina-fix.png, row-1416-stop0-b.png and spadina-fix-flight.png in RUN/out/; raw results are 2e-spadina-fix.json and 2e-spadina-fix-flight-final.json. Both pages repacked (238241 / 238066 bytes); browsers closed.

PDF-face correction: data.js now names spa-page-1 as the closed face; scene/render/demo code shows the entire PDF page with no added paper and keeps spa-cover-26 as the loaded, invisible flight anchor over its top 1740/2001. The scene comparison has <0.01 px crop-alignment error; the hovered flight has PDF-region corner errors 0.00668 / 0.00651 px and 0 blank faces in 71 samples. 57 syntax checks and the packed check have 0 errors; 1 MP4 net::ERR_ABORTED remains recorded. Saved shots-2e/spadina-page.png and spadina-page-flight.png; raw results: 2e-spadina-page.json and 2e-spadina-page-flight-final.json. Both pages repacked (239045 / 238870 bytes; 58 pictures, 10 clips); browsers closed.

Full Spadina artwork correction: data.js now uses spa-page-1 and spa-page-25 throughout the cover, final cut, booklet, comparison and scene (1546x2001, ratio 0.7726136932); the scene flies the whole page without a crop overlay. Both pages repacked (238223 / 238048 bytes); 58 syntax checks and the packed check have 0 errors. At 1416x900 the surface, booklet cover and comparison loaded the full 2001 px pages; the out/home flight recorded 70 frames, 0 blank faces, scene corner errors 0.000649 / 0.000649 px and 0 browser/request errors. Requested pictures are shots-2e/spadina-case-cover.png and spadina-case-compare.png; the strip is spadina-full-page-flight.png; raw results are 2e-spadina-artwork.json and 2e-spadina-full-page-flight.json in RUN/out/. The two old crop files remain unused and undeleted, declared by dist/retained-media.json and counted by pack/check (67 referenced files plus 2 retained); no broader tests run, browsers closed.

Whole annual report spreads: data.js replaces every hmc-r2/r3/r4 reference with its -whole file and ratio 1.545595054095827 (2000x1294); the report layer already used this ratio. css/widgets.css constrains the booklet grid to its measured column, fixing a 57.06 px caption-driven overflow found on touch. tools/hmc-report-whole.mjs checked all 5 pages at 1416x900 by mouse and 412x730 by touch: 10 loaded pages, naturalWidth 1545 for the cover and 2000 for every spread, 0 final flags/browser/request errors; all spreads draw at 627.75x406.140625 px / 304x196.6875 px, maximum natural-shape width error 0.021059 px and height error 0.013625 px. Saved RUN/out/shots-2e/hmc-report-whole-1416.png and hmc-report-whole-412.png; raw measurements, syntax and packed checks are RUN/out/hmc-report-whole{,-syntax,-static}.json. All 61 syntax checks and the packed check have 0 errors; both pages repacked (238313 / 238138 bytes). Old hmc-r2/r3/r4 files remain unused and undeleted in the retained-media inventory (67 referenced media plus 5 retained including the prior Spadina crops); no wider checks run, browsers closed.


## Part 2f - paper turns and finished clips

Changed data.js, src/20-widgets.js and css/widgets.css; added tools/book-turns.mjs, tools/book-input-2f.mjs and tools/media-2f.mjs. Both packed pages and the ignored media inventory were rebuilt with --media "$RUN/ref2/media".

The flip registry entry now puts a rigid, two-sided leaf over the original resting sheets: cover opening and closing slide by one quarter of the spread, spread turns hinge at the spine, and each face takes its half from the original picture. The 800 ms duration and 2.5-box-width perspective are in data.layout; motion uses the page's --ease. Only transforms and opacity animate. Gradients use existing colour tokens for the leaf, cast shadow and resting gutter. Adjacent images are decoded ahead; a pending image keeps the preceding spread visible and retains input. A new press finishes the active turn before starting the next. Zoom and rest jump to whole sheets, the replay chains its two turns, and reduced motion creates no leaf or slide.

The building-series scene uses weeks 1, 4 and 7, with a clip on all three phones. Spadina's layer and scene phone use spa-anim-full; the layer names its 28-second duration and keeps the existing poster. The old spa-anim.mp4 remains unused and undeleted in dist/media/.

| Quick check | Measured result |
| --- | --- |
| Syntax and packed check | 64 syntax checks, 0 syntax errors; packed check 0 errors |
| Desktop turns, both booklets | 8 captured turns: cover to first to second and back; maximum resting-box difference from the saved part 2e baseline 0 px |
| Touch turn at 412x730 | 1 captured finger swipe; first spread reached |
| All sampled turning faces | 639 frames, 0 blank faces, 0 filter use |
| Mid-turn face mapping | 18 faces; source-half crop error 0 px; maximum drawn-image shape error 0.1651 px |
| Rapid input, zoom and keys | Both booklets: two Next presses ended on spread 2; whole-spread zoom and zoom browsing; 0 flags |
| Loading and mid-turn input | Held spa-s2 while pressing Next: request retained and spread 2 reached; a mid-turn page press opened the whole first spread; 0 flags |
| Reduced motion | Both booklets: 2 Next presses, 0 turning leaves |
| Replay | HMC: 2 sequential turns, ending on spread 2; 0 flags |
| Frame intervals, one turn without recording | 48 frames; median 16.7 ms, p95 16.8 ms, maximum 16.8 ms; 0 intervals over 25 ms |
| Three scene phones | All 3 clocks advanced within 172 ms from file and 246 ms from local HTTP; week 7 duration 18.201517 s |
| Whole Spadina clip | Scene and case duration 28 s in both runs; scene clock exceeded 27 s and looped, case ended at 28 s; 0 playback flags |
| Lazy clips | 0 MP4 requests before the first hover on the row or first press in the case study, in both media runs |
| Default row audit | 11 sizes, 97 stops; star offset error at most 0.04 px, dug-line error at most 0.04 px, trail-height error 0 px; 0 browser/request errors |
| tools/quick-2c.mjs | 12 observations, 845 frames, 0 flags/errors; maximum thumb tracking error 0.000050 px; 0 translucent chest frames |

The row audit retains four pre-"Keep digging" button/fade overlaps. The next press clears them; these entries are marked pending by the existing audit, whose exit code is 0.

| Window | First dig scroll | Button bottom minus fade top | Scroll after Keep digging | Button bottom minus fade top after Keep digging |
| --- | --- | --- | --- | --- |
| 1440x780 | 372 | 116.19 | 504 | -15.81 |
| 1366x650 | 340 | 101.17 | 457 | -15.83 |
| 1280x720 | 340 | 124.47 | 480 | -15.53 |
| 375x600 | 348 | 78.61 | 443 | -16.39 |

The 11 audited windows have 3, 9, 10, 10, 10, 9, 9, 9, 9, 9 and 10 stops respectively at 1920x950, 1440x900, 1440x780, 1366x650, 1280x720, 1024x768, 1000x850, 768x1024, 412x730, 390x844 and 375x600.

Two MP4 net::ERR_ABORTED events remain in each media run: nbs-w1 and nbs-w7, from file and from the local range server (4 events across 2 runs). Both media runners exit 1 on those request events, despite advancing all three phone clocks and reaching the full Spadina end. There were 0 other page/console/request errors. The zero-failed-request requirement remains unmet; no cancellation was filtered out. No changes to the scene player were made in this part.

Review strips are RUN/out/shots-2f/turn-spadina.png, turn-hmc.png and turn-412.png. They target 60 ms intervals using the nearest compositor frames, with actual elapsed times labelled; maximum deviation is 18.4051 ms, so exact 60 ms capture was not available. The first column shows the preceding rest frame. No other chest-count matrix, nine-run regression or 21-size case audit was run.

Raw records in RUN/out/: 2f-before.json, 2f-book-turns.json, 2f-book-summary.json, 2f-book-input.json, 2f-media-file.json, 2f-media-http.json, 2f-row-matrix.json, 2f-row-stops.txt, 2f-syntax.json and 2f-static.json. The quick-2c records and its pictures are in RUN/out/2f-quick/. To repeat the new checks: node tools/book-turns.mjs; node tools/book-input-2f.mjs; node tools/media-2f.mjs (also MEDIA_HTTP=1); PHASE=2f COUNTS=7 NO_SHOTS=1 node tools/matrix.mjs; PHASE=2f node tools/quick-2c.mjs, from design/case-studies/. The turn checker reads the saved baseline in RUN/out/2f-before.json.

Packed sizes: case-studies.html 243629 bytes; preview-body.html 243454 bytes (review on); 57 referenced pictures and 11 clips, 66881035 media bytes. The inventory has 68 referenced and 6 retained unused files; no file was deleted. All test browser contexts, browser processes and the local server were closed.

Turn easing update: data.layout.flipEase is cubic-bezier(.45, 0, .25, 1), shared by leaf rotation, shading, shadow and cover slide; flipTurn stays 800 ms. All 64 syntax checks and the packed check have 0 errors; tools/book-turns.mjs recorded 9 turns, 649 frames, 0 blank faces, 0 px resting drift, 0 flags and 0 browser/request errors. Cover Y rotations at 120/240/360/480 ms are -8.9/-49.9/-115.3/-153.5 deg for both booklets, interpolated between adjacent real browser frames using the animation clock; raw values are in RUN/out/2f-ease-summary.json. Replaced shots-2f/turn-spadina.png, turn-hmc.png and turn-412.png (60 ms targets, maximum compositor-frame deviation 25.9771 ms). Repacked both pages: 243641 / 243466 bytes; no other checks rerun, browser closed.

Paper bend update: data.layout now sets a 900 ms turn, 12 strips, 56 deg maximum model bend, 61 sampled poses and 1.2 px overlap. The chained strips keep overflow visible; inner front/back background slices carry the artwork, angle-based shading and a soft shadow that follows the free edge, with transform/opacity animation only. Both booklets and the touch strip were re-captured: 9 turns, 723 sampled frames, 0 blank faces, 0 px resting drift, 0 chain failures, 0 final flags/browser errors, and 0 background seams observed in the 153 saved frames and enlarged samples; maximum measured bend 55.9 deg. Representative spread-turn spine/free-edge Y angles at 120/240/360/480/600/720 ms are -0.2/-13.4, -10.1/-63.4, -100.7/-90.2, -167.4/-112.4, -178.7/-147.8 and -179.9/-169.8 deg (interpolated adjacent browser frames). One turn without screen recording: 57 frames, median/p95/worst intervals 16.7/16.7/16.8 ms, 0 intervals over 25 ms. All 64 syntax checks and the packed check have 0 errors. Replaced the three shots-2f/turn-*.png strips; 60 ms capture targets have up to 24.8431 ms compositor-frame deviation. Details: RUN/out/2f-bend-summary.json, 2f-bend-perf.json, 2f-bend-syntax.json and 2f-bend-static.json; the checker now checks background-slice crops and cumulative strip angles. Both pages repacked (246155 / 245980 bytes); only quick checks run, browsers closed.

Flat handover update: src/20-widgets.js and css/widgets.css now use measured sheet boxes and a pixel-valued cover slide, remove bleed from outer edges, carry the matching gutter and moving sheet shadow through the turn, and set cast/shading to zero at flat endpoints. The original sheets own those endpoints; permanent opacity layers prevent raster changes when the curved overlay starts or goes. tools/book-turns.mjs checks the revised outer slices; new tools/book-handover.mjs and tools/handover-pixels.py capture and compare lossless real-input frames. Both booklets, four turn types and 1416x900 mouse / 412x730 touch give 32 endpoint pairs with 0 pixels changing by more than 4 levels; no differences remain above threshold. Maximum difference is 2 levels on the phone HMC cover. The [per-pair table](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/2f-handover-report.md) defines the picture-plus-shadow region and masks only changing pager controls/ink. All 65 JavaScript syntax checks and the packed check have 0 errors; the booklet rerun has 9 captured turns, 723 frames, 0 blanks, 0 observed seams and 0 px resting drift. Updated the three review strips; raw PNG pairs and measurements are in RUN/out/shots-2f/handover/ and 2f-handover-pixels.json. Both pages repacked (249253 / 249078 bytes); only requested quick checks run, browsers closed.

Hold-flat/performance follow-up (2f5-2f6): the accepted 30 ms flat windows remain unchanged (the supplied 2f5 result was 383/416 zero-change pairs, maximum 12 levels). This build decodes all booklet pages ahead and removes only identical interior keyframe samples; image promotion, geometry, cross-fades and wording are retained. Two isolated DPR 2 frame-probe runs each have 888 intervals, median 16.7 ms, p95 16.8 ms, worst 33.3 ms and 4 intervals over 25 ms (3 in each first round, 1 in each later round). Mid-turn cover: 117 layers / 20.4 CSS megapixels; spread: 122 / 22.53, so both performance targets remain open. The final paused flat probe captured 416 pairs, 377 with no pixel over 4 levels, maximum 100; it uses the same pause times without the extra 80 ms screenshot delay. Book-turns has 17 records, 9 captured turns, 570 sampled frames, 0 blanks, 0 px resting drift, 0 observed seams and 0 assertions/errors; book-input-2f has 0 failures/errors. The concurrent screencast handover rerun captured 32 pairs with 119770 pixels over 4 levels, maximum 231; first captured overlay frames were 18-65 ms after insertion, so it did not establish the requested zero endpoint differences and needs an isolated rerun. Layer/background alternatives were reverted after pixel differences. The packed check and 61 script plus 2 source HTML inline syntax checks have 0 errors; data.js is byte-identical. Both pages are repacked: 252896 / 252721 bytes. Final logs are RUN/out/2f7-*.json and 2f7-final-*.log. No matrices were run. All test browsers closed.

First-turn frame study: kept the current build. A copy of the supplied probe resolves the flyer from its data order (now the first layer) and verifies all 12 turns; the supplied file is unchanged. Isolated DPR 2 measurements, first-round/all-round frames over 25 ms (worst interval), were baseline 2/2 (33.4 ms), backgrounds 1/6 (50.1 ms), no-blend 0/5 (33.4 ms), sparse 2/5 (33.3 ms), backgrounds-sparse 0/2 (33.3 ms), backgrounds-no-blend 1/1 (33.3 ms), no-blend-sparse 0/0 (16.8 ms), all 0/0 (16.8 ms). Sparse motion keeps the original fade samples. Backgrounds+sparse then gave first-round 0 twice consecutively (all-round totals 0 and 1), but its 624 paused pairs reached 183 levels between adjacent samples and 201 across each flat window, above the 64-level bar; projected geometry error was 0.0111084 px and all 48 picture registrations preferred zero-pixel displacement. No-blend variants change the cross-fade: midpoint median white fell from 253 to 193 (60 levels), so they were not retained. Bounded raster painting gave first-round/all-round 0/12 then 5/12 (worst 33.4/50 ms); relocating additive blending to the sheets gave 2/12 then 4/15 (33.4/50 ms), so neither met the repeat bar. No tested variant met all requirements. The original widget JS, CSS and full packed page are byte-identical. Final checks ran sequentially: book-turns 17 records, book-input-2f 4 records, back-covers 8 turns/0 blanks/0 px centre error, and check.mjs 0 errors. Repacked pages are 263150 / 262975 bytes. Per-variant samples, diagnostics and summaries are in RUN/out/turn-cost/. First-turn frames remain open; all browsers closed.

Opaque-swap follow-up: tested fully opaque first/last-frame swaps without plus-lighter or isolation and with 61 keyframe samples, retaining the 24 rasters, 30 ms flat windows, gutters, shadow boxes and all back-cover geometry. Two isolated DPR 2 frame-probe runs each recorded 888 intervals, 0 first-round and 0 all-round intervals over 25 ms, worst 16.8 ms. The actual resting-sheet/overlay swaps across six turn kinds, both booklets and both sizes exceeded 12 levels in all 48 pairs (pager excluded): maximum 239 levels and 318692 summed pixels above threshold; maximum projected leaf-box error 0.0111084 px. All 288 sampled poses had fully opaque loaded rasters and overlay, with the resting sheets hidden; flat-window white-paper medians differed by at most 6 levels, but an all-pixel brightness bound through the curved motion was not established after the swap limit failed. Kept the current widget source and packed page byte-identical. Sequential checks: book-turns 17 records, book-input-2f 4 records, back-covers 8 turns/0 blanks/0 px centre error, and check.mjs, all with 0 failures/errors; both candidate/probe syntax checks have 0 errors. Both pages repacked at 263150 / 262975 bytes. Measurements, candidate and 48-pair table are in RUN/out/swap-cost/. First-turn performance remains open in the retained build; all test browsers closed.

## Part 2g - back covers and Spadina process order

Spadina now has flyer, gallery, listing and animation layers in process order, a forward replay and Similar work after bedrock. Both booklets end on their back covers. ROW, layout values, tokens and existing UI/app words are unchanged. Other case records are unchanged except for the HMC back-cover page. The separate DPR 2 first-turn performance work was not attempted.

Files changed:

| Files | Change |
| --- | --- |
| data.js | Copy, process order, back-cover flags/pages, gallery/listing/related data, Dr/Hs and UI labels. |
| src/20-widgets.js; src/30-dig.js | Back-cover geometry, single-page window title, related covers, process replay and additional stop. |
| css/base.css; css/widgets.css; css/a.css | Neutral app tiles and new section/window layouts. |
| tools/book-flat-probe.mjs; book-turns.mjs; book-input-2f.mjs | Data-order arrival, cover comparisons, error collection and current-sheet drift measurement. |
| tools/back-covers.mjs; back-strips.py; flat-pixels.py; part2g.mjs | Captures, strips, pixel counts and new-flow checks. |
| BUILD.md | This record. |

New optional fields are `order: "process"`, `similar: { title, text, items: [{ img, ar, name }] }`, and booklet `backCover: true`. Later content revisions can replace these data records. The scenes still use front covers. Spadina first/web media remain unused in dist. Gallery captions also supply alt/closer-look text; related covers show addresses and use UI.flyerFor for alt text. Single-page windows show the page name without tabs or an address.

The new back-cover geometry reuses the existing bend, 900 ms turn, 30 ms flat windows, cross-fade and shadow boxes. Only new back turns normalize eased values within 0.000001 of flat to exactly flat, removing residual tilt through their cancelling image scales. Existing front/spread models are unchanged.

Repack with `node design/case-studies/tools/pack.mjs --media "$RUN/ref2/media"`. Run the named checks below sequentially. The cover probe command is `node design/case-studies/tools/book-flat-probe.mjs "$RUN/out/2g-flat-final" --covers`, followed by `python3 design/case-studies/tools/flat-pixels.py "$RUN/out/2g-flat-final"`. All timed browser checks ran one at a time, at DPR 1.

| Check | Measurements |
| --- | --- |
| Syntax/static | 63 JS files, 4 inline blocks including both packed pages, 5 Python tools: 0 syntax errors. check.mjs on both packed files: 0 errors, 0 colour literals outside data, 0 forbidden words, 0 source media files. |
| back-covers.mjs | 8 turns, 380 sampled frames, 0 blank faces, 0 assertions/errors. All four resting back-cover centres match the front covers by 0 px. Captions finish at 8 of 8 and 6 of 6. |
| book-turns.mjs | 17 records, 9 captured turns, 630 samples, 0 blanks, 0 px drift against the current unturned target sheets, 0 assertions/errors. The earlier 2f positions differ by at most 0.5 px, retained as legacyDelta. |
| book-input-2f.mjs | 4 records: delayed artwork, mid-turn closer look, frame sample and replay; 0 assertions/errors. |
| part2g.mjs | 10 records, 0 assertions/errors. Both contents/replays follow process order and return to scroll 0; all 13 gallery images and eight related covers open and browse at both sizes. |
| quick-2c.mjs | 12 observations, 874 frame samples, 0 flags/errors, 0 chest-opacity misses; maximum thumb/camera error 0.00005117 px. |

Paused comparisons use the same 26 times per turn and 0.5 ms pairs. The table excludes the pager; all raw results remain in 2g-flat-pixels.json. The probe recorded 0 console, page, request or outside-folder errors.

| Book | Viewport | Front zero / pairs | Front max level | Back zero / pairs | Back pixels over 4 | Back max level |
| --- | --- | --- | --- | --- | --- | --- |
| spadina | 1416x900 | 50/52 | 11 | 52/52 | 0 | 3 |
| spadina | 412x730 | 50/52 | 12 | 52/52 | 0 | 3 |
| hmc-report | 1416x900 | 48/52 | 8 | 52/52 | 0 | 4 |
| hmc-report | 412x730 | 44/52 | 11 | 52/52 | 0 | 3 |

Back images: 208/208 pairs have no pixel over 4 levels. Combined front/back: 400/416 with the pager excluded (maximum 12 levels), 399/416 raw (maximum 80). 1 phone back-opening pair contains the pressed pager-button change: 199 pixels, maximum 80 levels. No back-cover image pixel exceeds 4 levels.

Gallery columns are 4 desktop / 2 phone. Related-cover heights span 156.546875-156.5625 px at 1416 and 119.84375-119.859375 px at 412. The listing reaches its full-page bottom with errors -0.046875 / +0.296875 px; naturalWidth is 1440 in both.

| Spadina stop | 1416x900 scroll | 412x730 scroll | Next label |
| --- | --- | --- | --- |
| flyer | 1052 | 1293 | Next: The gallery images |
| gallery | 1940 | 2078 | Next: The web listing |
| listing | 2939 | 2864 | Next: The listing, in motion |
| anim | 3737 | 3622 | Next: Bedrock |
| bedrock | 4399 | 4211 | Next: Similar work |
| similar | 5078 | 4933 | Back to the surface |

The seven-chest audit (`PHASE=2g COUNTS=7 WORKERS=1 NO_SHOTS=1 node design/case-studies/tools/matrix.mjs`) has 97 stops, 0 non-pending flags and 0 browser errors. The four initial Keep digging states put buttons into the fade as listed; the next stop brings them clear and the bar stays hidden until clear.

| Viewport | Stops | Non-pending flags | Button overlap before Keep digging, px |
| --- | --- | --- | --- |
| 1920x950 | 3 | 0 | - |
| 1440x900 | 9 | 0 | - |
| 1440x780 | 10 | 0 | 116.19 |
| 1366x650 | 10 | 0 | 101.17 |
| 1280x720 | 10 | 0 | 124.47 |
| 1024x768 | 9 | 0 | - |
| 1000x850 | 9 | 0 | - |
| 768x1024 | 9 | 0 | - |
| 412x730 | 9 | 0 | - |
| 390x844 | 9 | 0 | - |
| 375x600 | 10 | 0 | 78.61 |

Maximum row star error: 0.04 px; dug-line error: 0.04 px. Row audit and quick check each requested 0 MP4s. All recorded console/page/request errors are 0.

Packed files: case-studies.html 262392 bytes; preview-body.html 262217 bytes (review on). Media: 80 referenced WebPs and 11 clips, 74550377 bytes; 8 unused files retained. The font stays inlined. Review pictures: 12 PNGs and 80 raw JPEGs in RUN/out/shots-2g/, including back-spadina.png, back-hmc.png and each new section at both sizes. Check numbers and per-turn/per-stop records are indexed by RUN/out/2g-summary.json.

All section 6 checks ran. No broader case matrix, other chest counts, broad regression suite or DPR 2 first-turn work ran. The phone Similar work section extends below one window and scrolls; its last step starts at the heading. No Git, installs, network fetches, deletes, symlinks or other agents were used. All browser contexts and processes from these checks closed.

Gallery/date follow-up: the flyer is dated "April 2025 to June 2026" and the gallery "April 2025 to May 2026". The gallery uses 5 desktop / 3 compact columns with an opt-in widget measurement hook that derives the pit ratio from the grid, gaps and caption; the existing one-screen height limit remains. Tiles measure 204.77x102.38 px at 1416x900 and 94.64x47.31 px at 412x730; all 11 row-audit sizes fill a limiting edge within 0.078125 px, with centred final rows and the layer above the stepper. Checks ran sequentially: 63 JS files plus 4 inline blocks and both packed checks have 0 errors; part2g has 21 records and 0 failures/errors; the row has 97 stops with 0 non-pending flags/errors; quick-2c has 12 observations, 872 frames and 0 flags/errors. The replay observer now records stable arrivals rather than a layer passed during the initial glide. Both requested gallery PNGs were replaced, both pages repacked (263150 / 262975 bytes), and results are in RUN/out/2g-gallery-summary.json. All browsers closed.

## Part 2h - the HubSpot email

Spadina now includes the three HubSpot emails between the web listing and animation, with the supplied words, dates, Hs tile and My part line. The contents, Next stops and process replay follow flyer, gallery, listing, email and animation. The final lineup adds spa-email-phone between the listing and animation, at h: 1 (the same height as the flyer). Similar work, existing layers, other cases and the booklet turn JS/CSS are unchanged.

Files changed: data.js; css/widgets.css; tools/part2h.mjs; tools/matrix.mjs (optional SIZES filter for short sequential audit batches); BUILD.md. Both ignored packed pages and their relative media inventory were updated. The existing long widget supplies tabs, lazy pictures, scrolling and replay without a widget fork. Email-only CSS rounds its window width down to whole CSS pixels, keeping its artwork aligned with the widget's client-width measurement; below 720 px, date-tab padding is 8 px. Layer sizing remains nar: 1.15, narp: 0.8.

| Window | Page area width | Email column width | Tabs | Maximum bottom alignment error |
| --- | --- | --- | --- | --- |
| 1416x900 | 629.00 px | 555.00 px | 3, no wrap/clip | 0.468750 px |
| 412x730 | 304.00 px | 268.24 px | 3, no wrap/clip | 0.359375 px |

Each version loaded its own 1360 px picture, rolled to its full end (100 percent) and returned to the top (0 percent), by the button. Click/tap and tab arrow keys selected the versions; later pictures had 0 requests before selection. The Next walks visited all seven stops from flyer through Similar work; both replays visited all five layers in order, rolled the email and returned to scroll 0. Six PNGs show the first screen, email end and final lineup at both sizes in RUN/out/shots-2h/.

| Check, run sequentially | Numbers |
| --- | --- |
| node --check | 64 source scripts and 2 packed blocks; 0 errors |
| check.mjs | 0 errors; 84 pictures, 11 clips, 8 retained unused files; 0 media files in source |
| part2h.mjs, per size and mode | 20 records, 6 version rolls, 4 Next walks and 2 replays; 0 failures, 0 errors |
| Seven-chest row audit | 11 sizes, 98 stops; 0 non-pending flags, 0 errors; star/dug-line errors at most 0.04/0.04 px |
| quick-2c.mjs | 12 observations, 875 sampled frames; 0 flags, 0 errors; maximum thumb/camera error 0.000069 px |

The longer supplied row line adds a Keep digging stop at 1024x768 (9 stops before, 10 now); row fitting code is unchanged.

Pending first-dig observations before Keep digging: 1440x780: BUTTON+129 (button 777.48, fade 648.00); 1366x650: BUTTON+119 (button 636.97, fade 518.00); 1280x720: BUTTON+124 (button 712.47, fade 588.00); 1024x768: BUTTON+64 (button 700.06, fade 636.00); 375x600: BUTTON+100 (button 595.75, fade 496.00). Later stops have 0 flags.

MP4 requests: row audit 0, quick check 0; both email-version runs also requested 0 MP4s. Page/console/failed/outside requests recorded 0 errors across the final runs. Both pages were packed with --media "$RUN/ref2/media": 265218 / 265043 bytes; 84 pictures and 11 clips total 77548783 media bytes. All client media stays in ignored dist/media/.

Only section 3 checks ran, one browser job at a time. An initial combined input attempt was terminated before its report; the final four size/mode jobs completed. All requested checks completed; no broad regression, other chest-count audit, turn frame study or 21-size case audit ran. All completed test contexts/browsers closed. Raw records and the complete 98-stop row table are indexed by RUN/out/2h-summary.json and RUN/out/2h-row-stops.txt.

### 2h2 - narrow email pictures

Spadina's three email pages now carry imgp/wp/hp. The long widget chooses the current page's narrow picture below 480 px of untransformed layout width, waits for a measurable window before fetching, and switches back to the wide picture at 480 px or above. A variant change keeps the scroll fraction and stops any old roll. Unselected tabs remain lazy. Pages without imgp keep their original source attributes, dimensions and controls; the web listing and HMC data, all other widgets, the final lineup, wording and CSS are unchanged.

Files: data.js; src/20-widgets.js; tools/pack.mjs (recognizes the imgp media key); tools/part2h.mjs (responsive expectations and short per-version runs); tools/email-responsive.mjs (real-input resize check); BUILD.md. No widget fork or media query was added.

| Viewport | Picture width | Email column width | Source render scale | Maximum end alignment error |
| --- | --- | --- | --- | --- |
| 1416 px | 629.00 px | 555.00 px | 92.50 percent | 0.468750 px |
| 412 px | 304.00 px | 287.11 px | 84.44 percent | 0.421875 px |

The phone renders contain a 340 CSS px white email column inside their 360 CSS px picture (1020 of 1080 source pixels, measured from all three files). The wide picture contains 600 CSS px inside 680. Column measurements above exclude these raster margins.

Checks ran sequentially: node --check on 65 source scripts and 2 packed blocks, and check.mjs, all with 0 errors. Part2h recorded 32 records, 6 complete version rolls to the end and back, 6 Next walks and 2 process replays, with 0 failures/errors. Click/tap and tab arrow keys used the matching assets and dimensions at both sizes. Phone rolls were separate short jobs; every version was checked.

| Email variant requests | Wide | Narrow |
| --- | --- | --- |
| 1416 px runs | 4 | 0 |
| 412 px touch runs | 0 | 10 |
| Resize round trip | 1 | 1 |

Only selected tabs fetched their pictures; desktop-only runs fetched 0 narrow files and phone-only runs 0 wide files. The one 1416 -> 412 -> 1416 resize switched wide -> narrow -> wide, kept its note at 37 percent, and changed the measured scroll fraction by at most 0.000128285 (0.012828 percentage points), with 0 failures/errors.

Both pages repacked with --media "$RUN/ref2/media": 266299 / 266124 bytes; 87 pictures, 11 clips and 8 retained unused files, 80290593 referenced media bytes. The requested touch picture is RUN/out/shots-2h/spadina-email-narrow-412.png; the measurements and raw-input index are RUN/out/2h2-summary.json. All section 4 checks completed; no row matrix, broad regressions or turn-frame study ran. All browsers closed.

## Part 2i - Similar work emails

Spadina's similar.emails data now holds the supplied heading, line and three wide/narrow email pairs, in covers order. One existing long-page widget sits below the eight covers, with a new UI.similarEmails label and Next stop; the following Next returns to the surface. The new section is outside the layer list, so the contents and replay remain unchanged. All 14 previous case-stop positions across the two review sizes are unchanged; the covers retain their earlier maximum-scroll clamp.

Files changed: data.js; src/30-dig.js; css/a.css; tools/part2i.mjs; BUILD.md. The long-page widget, its shared CSS, the packer and row CSS are byte-identical. Existing data matches the previous build after removing the new similar.emails and UI label. The covers' closer look was opened and closed with real input at both sizes.

The email box is at most 640 px wide; its height is min(600 px, window height - 280 px), with a 240 px minimum. Mobile tabs use 8 px side padding and omit only this window's three dots below 720 px. Width is rounded to whole CSS pixels for the existing widget's client-width measurement.

| Viewport | Page area | Widget height | Widget bottom / fade top | First-email end alignment error |
| --- | --- | --- | --- | --- |
| 1416 px | 640.00 x 514.00 px | 600.00 px | 750.359 / 768.000 px | 0.296875 px |
| 412 px | 328.00 x 364.00 px | 450.00 px | 609.641 / 626.000 px | 0.546875 px |

Each tab loaded its own natural dimensions. Unselected tabs remained unfetched during the entire first-email roll and until their selection. Desktop click and tab arrow keys, and phone taps, selected all three. Both first emails rolled to 100 percent and back to 0 by the button.

| Email variant requests | Wide | Narrow | Wrong-size requests |
| --- | --- | --- | --- |
| 1416 px | 3 | 0 | 0 |
| 412 px | 0 | 3 | 0 |

| Check, run sequentially | Numbers |
| --- | --- |
| node --check | 66 source scripts and 2 packed blocks; 0 errors |
| check.mjs | 0 errors; 93 referenced pictures, 11 clips, 8 retained unused files; 0 media files in source |
| part2i.mjs | 10 records; 2 Next walks, 6 email tabs, 2 full rolls, 2 covers closer checks; 0 failures/errors |
| Seven-chest row audit | 11 sizes, 98 stops; 0 non-pending flags/errors; star/dug-line errors at most 0.04/0.04 px |
| quick-2c.mjs | 12 observations, 869 sampled frames; 0 flags/errors |

The row retains 5 flagged first-dig observations before Keep digging, with 0 flags at later stops; its stop counts and scroll positions match the 2h audit. Row, quick and new-email input runs requested 0/0/0 MP4s. All recorded page/console/request errors are 0.

Both pages repacked with --media "$RUN/ref2/media": 269657 / 269482 bytes; referenced media totals 85753071 bytes. Review PNGs are RUN/out/shots-2i/similar-emails-1416.png and similar-emails-412.png. Measurements, request lists, scope checks and the complete row table are indexed by RUN/out/2i-summary.json and RUN/out/2i-row-stops.txt. Only section 3 checks ran; no other chest counts, broad regressions, turn-frame studies or 21-size case audit ran. All requested checks completed and all browsers closed.

## Part 2j - round 1 corrections

Changed data.js; src/10-content.js, 20-widgets.js, 30-dig.js and 90-main.js; css/base.css, widgets.css, a.css and h.css. The data changes add draft flags and curly apostrophes; they do not replace the case wording. The turn renderer, scene code, media, row fitting and camera model are unchanged. The row keyboard handler now moves focus with its star.

Tools: the part2j*.mjs and part2j*.py measurements, plus book-turns.mjs and back-covers.mjs (wait for requested neighbours rather than all pages), part2h.mjs (includes the related-email stop before returning to the surface), and part2i.mjs (separate report prefix). All input uses mouse, keyboard, touchscreen or CDP touch. No git, installs, external network, agents, deleted files or writes outside the permitted folders.

| Item | Change and measurements |
| --- | --- |
| 1 | The booklet view rises to z-index 6 while a sheet is raised, through its return; isolation stays. 280/280 required open/close hit points were its own image or allowed home button. Settled luminance differs by at most 1.515 percent. 9 turn strips and 8 back-cover strips recorded; the turn-renderer function is byte-identical. |
| 2 | High-priority final-cut intent fetch; decoded final units; initial final cut then first layer; current plus two-stop/free-scroll lookahead; booklet neighbours; selected long-page tab only; replay waits for decode, capped at 2 s. 28 first opens, 1573 samples: 0 empty final frames, 0 missing covers, maximum post-flight movement 0 px. Four delayed Next/replay walks sampled 6091 frames with 0 empty pieces; all four sets of three queued booklet presses landed on page 3. |
| 3 | Bedrock uses minmax(0,1fr); pills wrap with the arrow attached to the last word. 42 case/phone-width observations: maximum horizontal overflow 0 px, right-edge overrun 0 px, minimum pill height 44 px. The 375x600 pictures are in shots-2j/bedrock-375-*.png. |
| 4 | Final window radius is measured from its own width. At 1416, 1920 and 412: 4.1455/259.09375, 6.494/405.875 and 1.965/122.8125 px radius/width, each 1.6 percent. Layer windows retain 10 px. |
| 5 | Captions follow their individual covers. At 1416, 768, 412 and 390: maximum left-edge error 0.000 px. Bound short endings scale with narrow captions so Vaughan Road also fits at 390. Final ink-overrun and widow flags: 0. |
| 6 | Row-origin exits traverse back; cold exits replace their entry. Four exits at 1416/412 added 0 history entries; Forward restored only row-origin cases, and Back after leaving did not reopen them. The outgoing case stays above the row for a linear 350 ms fade. Title differences at 200 ms: 17.329 to 29.157 levels; at 400 ms at most 0.0026. All 12 sampled title hit points through 200 ms remained inside the case. |
| 7 | Eyebrows, facts labels, strata and book/zoom captions use 12 px, weight 500, 2.16 px tracking. Desktop surface baseline error: 0 px. The existing stacked phone surface is retained: its Surface/Role baseline separation is 140.969 px at 412, so the literal phone baseline check remains open. |
| 8 | Wide My part rules extend to the pit edge. Measured desktop wide-layer right-edge error: 0 px; the height-dependent wide long-page arrangement uses the same rule. |
| 9 | Stops prioritize whole words/pieces and 8 px fade clearance, shrink pits when needed, and leave complete earlier sections above. 180 stops across six sizes: minimum measured bottom clearance 8.00 px; 0 foreign boxes crossing the top, 0 headings in the fade, 0 px horizontal overflow. Stop rounding uses ceil to preserve the full 8 px. |
| 10 | Related-email words sit beside the desktop window, stacked below 960 px. Page areas at 1416x900 and 1920x1080 are 640 px wide; window/button bottoms are 607.813/608.000 px against fade tops 768/948 px. Review pictures: shots-2j/similar-1416-8.png and similar-1920-8.png. |
| 11 | The picture waits 240 ms, after the lid starts at 180 ms; the lid uses the non-overshooting page ease. Sampled lid scale never exceeded 1. Picture appearance followed the lid by 60.6 to 91.8 ms. 484 visible chip/title crops had at least 100.00 percent of pixels within 3 levels of rest. Metadata stays opaque above growing pictures after its own chest opens; the earlier dimmed state stays. |
| 12 | Past half-dig, 150 ms of idle starts a 300 ms settle. At 1416, wheel 400 settled to 442 with Next: Notable Building Series; wheel 150 stayed at 150 with Dig here. At 412, the 270 px finger gesture settled to 351; the button bottom was 594.48 against fade 626 px. |
| 13 | Draft content is wrapped; facts and interface words keep their marks. 28 review/live case/size combinations and 377 content checks: 0 missing marks or wrong underline states. Live underlines: 0. |
| 14 | Focus follows arrow navigation. At 1416x900 and 1920x950, Tab to Spadina, Right, Right, Enter focused move and opened #move; 0 flags. |
| 15 | Tabs have aria-controls and labelled tabpanels; Home/End prevent case scrolling. 2 multi-tab layers plus the related-email window: first/last selection and artwork changed; case scroll delta 0 px. |
| 16 | The talk label uses a curly apostrophe in the data escape. Rendered words and aria-labels had 0 straight apostrophes in all 28 case/mode/size checks. Caption line-box checks at 1416, 768, 412 and 390 found 0 lone short final words. |

The cold-open image sources below were the same at 1416 and 412. Bytes are the unique case image file total, including any already cached row cover. No later layer sources were assigned before movement; Spadina is below 1,500,000 bytes.

| Case | Bytes | Files |
| --- | --- | --- |
| spadina | 1480024 | spa-page-1.webp, spa-listing-top.webp, spa-email-phone.webp, spa-anim-details.webp, spa-s1.webp |
| buildings | 2229650 | nbs-t1.webp, nbs-w1.webp, nbs-w4.webp, nbs-t2.webp, nbs-t3.webp, nbs-t4.webp, nbs-t5.webp, nbs-t6.webp, nbs-t7.webp, nbs-t8.webp |
| move | 120516 | mtm-final.webp |
| lennietv | 229848 | ltv-title.webp, ltv-board.webp |
| hmc-website | 569772 | hmc-home-top.webp, hmc-home.webp |
| hmc-report | 415204 | hmc-cover.webp, hmc-r1.webp |
| oneburlington | 363898 | obu-mark.webp, obu-anim-1b.webp, obu-r1.webp, obu-r2.webp, obu-r3.webp, obu-r4.webp, obu-r5.webp, obu-r6.webp, obu-r7.webp, obu-r8.webp |

| Remaining sequential checks | Numbers |
| --- | --- |
| Row audit | 11 sizes, 98 stops; 0 non-pending flags, 0 errors. Star/line error at most 0.04/0.04 px. Five first-dig observations precede Keep digging. |
| quick-2c | 12 observations, 875 frames, 0 flags, 0 errors. |
| part2h and part2i | 8 completed size/mode jobs, 42 records, 0 combined flags/errors. |
| Booklet turns and back covers | 9 / 8 recorded turns; 0 flags and 0 errors. Maximum resting drift 0.000 px. |
| node --check | 77 source/packed script blocks, 0 errors. |
| check.mjs | See RUN/out/2j-check.json for the final counts. |

Row positions match 2i except the 375x600 bedrock stop, 787 -> 788 px, from the 12 px mobile eyebrow. The dig and camera stops did not change. The final-frame runs recorded 18 cancelled row-hover MP4 requests when opening a case stopped its preview; these are separated from page/console errors and other request failures (0). The critics identified those preview cancellations as expected.

Both pages repacked with --media "$RUN/ref2/media": 285507 / 285332 bytes. Referenced media stays 93 pictures and 11 clips, 85,753,071 bytes; 8 unused existing files remain in dist. Nothing was deleted. Both pages use the same scripts and font; preview-body has review mode on.

Open checks/departures: the phone surface remains stacked, so item 7's literal phone baseline target is not met. Luminance was measured at settled rest/zoom; the 100/300/540 ms checks measured hit ownership rather than per-frame luminance. The turn-renderer function is unchanged and turn strips were re-captured, but a pixel-aligned strip comparison against ff3c5f4 was not run. An exhaustive old/new comparison of every previously single-line label was not run. No broader regress matrix or unrelated changes were added.

Raw measurements and file lists: RUN/out/2j-summary.json; 2j-audit-*.json; 2j-bedrock-*.json; 2j-frames-*.json; 2j-pixels.json; 2j-drafts.json; 2j-tabs.json; 2j-input-*.json; 2j-related-input-*.json; 2j-books/. Review pictures are in RUN/out/shots-2j/. The six-size stop audit and all six phone widths completed before the restart; the linear exit fade and remaining input jobs were checked after it. All completed test browsers closed.

## Part 2k - round 2 corrections

Changed data.js; src/10-content.js, 20-widgets.js and 30-dig.js; css/a.css and widgets.css. The only data change is Make the Move's empty brief. The original first-line data comment is restored. The row's fitting, camera, scenes, media and booklet turn renderer are unchanged. The new surface stop uses the existing interface words.

Tools added: part2k-audit.mjs, part2k-settle.mjs, part2k-keys.mjs, part2k-leave.mjs, part2k-captions.mjs, part2k-nav.mjs, part2k-pits.mjs, part2k-opening-return.mjs, part2k-report.py and part2k-book-compare.py. Existing book-turns.mjs, back-covers.mjs, quick-2c.mjs, part2h.mjs, part2i.mjs and the part2j loading/exit/pixel tools now account for the additional stop or separate the report prefix. All browser jobs ran sequentially with real mouse, keyboard and touch input.

| Item | Change and final measurements |
| --- | --- |
| 17 | A gesture records its starting position and settles in its net direction after 150 ms of input/scroll idle, over 300 ms with the page ease. The 48 px zone, finger hold and free scrolling below D remain. 42 gesture observations and 17 keyboard/free-scroll observations: 0 flags/errors. The free-scroll rests are 982, 882, 782, 682, 582, 482, 442, 0. |
| 18 | Opening ground is fade top - 8; surface words/facts/contents begin below the screen. A separate Surface stop precedes the layers. 42 opening views, 222 stops, 42 returns to opening and 28 navigation/brief records: 0 flags/errors. All opening-ground errors are 0 px. Surface up, contents, resize, replay and return to opening use the extra index. |
| 19 | The related-email heading follows Similar work's eyebrow, with extra clearance after the captions. Maximum heading difference: 0.391 px; the highest remaining caption bottom is -0.609 px. Desktop page areas remain 640 px wide. See the six-size table below. |
| 20 | All 126 dates are whole, with minimum top 9 px; 0 date fallbacks. Against part 2j: 94 pit heights unchanged, 32 reduced, 0 increased. Native short phone pits stay 218.656 px at 412 and 204 px at 390. No min-height was added to .niche. |
| 21 | The leaving case is inert and ignores pointers from the first frame, while staying drawn above the row; focus returns with preventScroll and without the row's focus handlers moving it. 32 early-click/Tab observations: 0 flags/errors. Four row/cold exit walks add 0 history entries. Title differences at 200 ms are 17.258 to 34.077 levels; at 400 ms at most 0.0063. |
| 22 | Phone captions are 14 px, bind number/range to the next word, keep ranges intact and bind trailing single letters. Narrow covers use the rest of their cell. Five viewport observations: 0 flags/errors. At 360 the permitted last-column overrun is 1.531 px; cover/caption left-edge error is 0 px. Minimum neighbouring ink gap: 50.875 px. Both wide caption line sets match part 2j. |
| 23 | All seven briefs render briefBlank in review and live modes at 1416 and 412: 28 observations, 0 missing placeholders. No brief was written for Dan. |

Item 17's proof was corrected after the pause, as instructed: 300/500 ms downward notches are not held at D; later notches scroll freely below it. The final four-notch ends are 442, 442, 729, 742 px (100, 150, 300 and 500 ms spacing). Streams run down from 0 and up from D. The bedrock walk uses 1000 ms spacing. The frozen ff3c5f4 reference ends four upward notches at 42 px and four downward notches at 400 px; its assertions against the new settle targets are retained as reference differences, with 0 runtime errors.

Pit measurements reset the date cap and read the existing CSS box before shrinking it. The floor is min(native, max(2 * native / 3, 240)), so a naturally shorter box is never enlarged. Every final pit remains at or above its own floor. No earlier pit height changes except the 32 reductions required for item 20.

| Size | Opening ground | Whole dates | Minimum date top | Pits unchanged / reduced / enlarged | Email heading | Email box height | Email button bottom / fade top |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1416x900 | 760 | 21/21 | 9.000 | 18 / 3 / 0 | 121.391 | 599.000 | 720.391 / 768 |
| 1920x1080 | 940 | 21/21 | 9.047 | 18 / 3 / 0 | 120.219 | 779.812 | 900.031 / 948 |
| 1366x768 | 628 | 21/21 | 9.000 | 17 / 4 / 0 | 120.516 | 467.688 | 588.203 / 636 |
| 768x1024 | 884 | 21/21 | 9.000 | 10 / 11 / 0 | 85.391 | 658.406 | 844.391 / 892 |
| 412x730 touch | 618 | 21/21 | 9.000 | 10 / 11 / 0 | 72.953 | 387.625 | 577.953 / 626 |
| 390x844 touch | 732 | 21/21 | 30.672 | 21 / 0 / 0 | 72.703 | 501.875 | 691.953 / 740 |

Surface eyebrow tops in row order (Spadina, Buildings, Make the Move, LennieTV, HMC website, HMC report, OneBurlington):

| Size | Eyebrow tops, px |
| --- | --- |
| 1416x900 | 120.203, 119.203, 119.203, 119.203, 120.203, 119.203, 120.203 |
| 1920x1080 | 119.203, 119.203, 119.203, 120.203, 119.203, 119.203, 120.203 |
| 1366x768 | 119.203, 119.203, 120.203, 120.203, 119.203, 119.203, 120.203 |
| 768x1024 | 84.203, 84.203, 84.203, 84.203, 84.203, 84.203, 84.203 |
| 412x730 | 72.203, 67.203, 61.203, 45.203, 88.203, 71.203, 66.203 |
| 390x844 | 68.203, 91.203, 71.203, 72.203, 71.203, 71.203, 76.203 |

Desktop/tablet surface eyebrows are within 1 px of their bedrock eyebrows. The phone positions make complete facts and non-crossing contents rows fit. Across all stops, earlier text/pieces do not cross the top edge, other headings stay out of the fade, and horizontal overflow is 0 px.

| Other sequential checks | Numbers |
| --- | --- |
| Initial loading and final cuts | 28 first opens, 1571 samples; 0 empty final frames, 0 missing covers, 0 px maximum post-flight movement. Initial Spadina bytes: 1480024 at both sizes (unique assigned case images, including the first booklet neighbour, as in part 2j). |
| Delayed Next/replay | Four walks, 6483 sampled frames, 0 empty pieces; all four queued booklet checks land on page 3. |
| Row audit | 11 sizes, 98 stops, 0 non-pending flags/errors; 5 first-dig observations precede Keep digging. All 98 scroll positions and labels match part 2j; maximum star/line error is 0.04/0.04 px. |
| quick-2c | 12 observations, 876 frames, 0 flags/errors. |
| part2h and part2i | 8 jobs, 42 records, 0 flags/errors. |
| Frozen/new booklet checks | Each page: 9 regular and 8 back-cover turns, 0 flags/errors, 0 blanks, 0.000 px resting drift. |
| node --check | 85 source/packed blocks, 0 errors. |
| check.mjs | 0 errors; 93 referenced pictures, 11 clips, 8 retained unused files; 0 source media files. |

The booklet runs have separate OUT folders, 2k-books-base and 2k-books-new. All 17 paired strips were compared in shots-2k/*-compare.png. View widths/heights differ by 0 px. Compared with frozen ff3c5f4, the views sit higher by 37.141 px (Spadina desktop), 41.141 px (report desktop), 28.281 px (Spadina phone) and 27.984 px (report phone), from the case-stop changes. Captions use the current 12 px typography from part 2j. Recorded sample times differ by up to 26.748 ms; motion shapes and artwork match in the comparison boards. The turn renderer function is byte-identical to frozen ff3c5f4. The normalized image comparisons are from independent real-input recordings, not phase-locked frames; the comparison JSON preserves the actual sample times and pixel differences.

Both pages were repacked with --media "$RUN/ref2/media": 292930 / 292755 bytes (full/body). Referenced media stays 85,753,071 bytes; no media was added to source and no file was deleted. The loading runs recorded 18 expected cancelled row-hover MP4 requests, separated from other request/page/console errors (0). All browser processes from the checks are closed.

Final measurements are indexed in RUN/out/2k-summary.json. The six-size audits are 2k-audit-*-all-all.json; native-height comparisons are 2k-pits-*-2j.json and the summary's pitPairs; corrected gesture proofs are 2k-settle-*-full-new.json and 2k-keys-new.json. Opening and surface pictures are in shots-2k/. Earlier exploratory logs remain in OUT; the summary identifies the final runs. All requested part 2k checks completed. No broader regression matrix or 21-size case audit was run.

## Part 2l - round 3 corrections

Changed src/30-dig.js, src/20-widgets.js, css/a.css and css/widgets.css. New measurements are tools/part2l-*.mjs. data.js is byte-identical to 5a31d49; the turn renderer and long-page widget are unchanged. No scene or media changed. All browser jobs ran sequentially with real input.

| Item | Change and measurements |
| --- | --- |
| 24 | The email gap grows only when its heading would enter the fade band. At all 13 specified profiles, no heading remains in the band. Six section resize comparisons now differ from fresh loads by 0 px in scroll position, scroll height and heading position. The stale value was the cached document origin: height resets can clamp scrollTop partway through cMeasure. Per-read origins replace it. |
| 26 | Tab into a chest uses preventScroll, then the existing 300 ms page-ease glide to D. Pointer presses keep their origin. Focus follows the nearest camera stop. 48 focus observations at 1416, 1920 and 412: 0 flags/errors; D is 442, 546 and 351. Four click/tap trials at D and D + 80 move 0 px before flight. The home destination accounts for the return-to-D glide. |
| 25 | Stacked openings wrap, scale and split spare room before painting, using known picture sizes. All 63 openings and 63 returns meet the opening bounds; 35 wide opening pairs have 0 changed pixels. All 42 out/home flight pairs have 0 empty frames, 0 missing covers, 0 px first-paint drift and 0 px post-flight jumps. Maximum landing error: 0.045 px. All 21 cold-load file/byte comparisons are unchanged; 21 cold-link flights home also record 0 flags/errors. |

Item 24, heading top at the Similar stop (CSS pixels):

| Size | Before | After | Fade top | Screen bottom |
| --- | --- | --- | --- | --- |
| 1416x900 | 658.391 | 658.391 | 768 | 900 |
| 1920x1080 | 716.219 | 716.219 | 948 | 1080 |
| 1366x768 | 648.516 | 776.516 | 636 | 768 |
| 768x1024 | 1419.391 | 1419.391 | 892 | 1024 |
| 412x730 | 1127.953 | 1127.953 | 626 | 730 |
| 390x844 | 1093.703 | 1093.703 | 740 | 844 |
| 1133x720 @1.25 | 612.813 | 728.813 | 588 | 720 |
| 1024x768 | 592.797 | 592.797 | 636 | 768 |
| 1280x720 | 633.188 | 728.188 | 588 | 720 |
| 1280x800 | 632.891 | 808.891 | 668 | 800 |
| 1440x900 | 662.797 | 662.797 | 768 | 900 |
| 1536x864 | 659.125 | 659.125 | 732 | 864 |
| 1600x900 | 669.328 | 669.328 | 768 | 900 |

The frozen 1366 -> 1600 resize had max scroll 208 px short and the Similar eyebrow 78.203 px below its fresh-load position. Both differences are 0 now. The additional 20 stop-resize comparisons and 28 opening-resize comparisons record 0 flags/errors.

Spadina opening sizes; the other cases use the same rule:

| Size | Room | Rows | Piece height | Scale | Head drop | Lede gap |
| --- | --- | --- | --- | --- | --- | --- |
| 360x740 | 250.000 | 2 | 118.281 | 1.666 | 0.737 | 32.748 |
| 375x667 | 236.625 | 2 | 112.297 | 1.500 | 0.000 | 32.016 |
| 390x844 | 413.625 | 2 | 131.141 | 1.666 | 69.668 | 101.675 |
| 412x730 | 299.625 | 2 | 140.578 | 1.666 | 3.244 | 35.241 |
| 768x1024 | 514.797 | 2 | 246.859 | 1.666 | 4.529 | 36.549 |
| 900x800 | 289.234 | 1 | 182.109 | 1.000 | 53.558 | 85.567 |
| 959x800 | 286.688 | 1 | 197.281 | 1.000 | 44.698 | 76.708 |
| 360x640 | 150.000 | 1 | 70.984 | 1.000 | 39.500 | 71.516 |
| 390x664 | 233.625 | 2 | 110.813 | 1.408 | 0.000 | 32.016 |

Across all stacked cases, 7 lineups grow and 21 shrink; each shrink has negative original spare room. HMC website at 375 has L = -0.516 px, so its 0.997 scale is allowed. Spadina at 360x640 stays in one row because its one-row height is 47.3 percent of the room, above the 45 percent wrap threshold. Minimum natural-width / (3 * drawn-width) for enlarged pieces: 1.178.

Unchanged baseline limits were measured, not corrected outside the three items:

- 11 stacked Surface case/size pairs have core boxes above the 8 px top limit, exactly as in the frozen page. Item 25 requires those stops to stay unchanged. Their top coordinates and frozen comparisons are in 2l-opening-final.json and 2l-summary.json.
- At 1024x768, the email heading error is 3.359 px, its button clears the fade by 51.359 px, and its page area is 472 px wide. At 1280x720 and 1280x800 the page area is 556 px. These five item-19 limit misses match the frozen page. Only the gap was changed, as item 24 requires.
- At 360x740 the email heading is 63.906 px and the button ends at 578.906 px, also identical to the frozen page. The extra stacked sweeps check (T) and (B); item 19 reference-height/48 px targets were checked at its thirteen specified profiles.

| Other checks | Numbers |
| --- | --- |
| Stop sweep | 17 sizes, 748 opening/stop observations; 0 headings in the fade; 0 new flags/errors; inherited limits above retained |
| Row audit | 98 stops, 0 non-pending flags/errors; 5 before Keep digging; scrolls/labels identical to part 2k |
| quick-2c | 12 observations, 879 frames, 0 flags/errors |
| Item 17 keys | 17 observations, 0 flags/errors |
| Item 21 | 32 early-input observations, 0 flags/errors |
| Opening/section resizes | 28 / 6 records, 0 new flags/errors |
| node --check | 96 source/packed blocks, 0 errors |
| check.mjs | 0 errors; 93 pictures, 11 clips, 8 retained unused files; 0 source media files |

The 12 letterboxed home flights were re-measured against painted artwork rather than the larger img element box. No production change was made for that measurement correction. Booklet strips were not re-run: their renderer and CSS rules are unchanged, and the brief assigns those strips to round 4.

Both pages repacked with --media "$RUN/ref2/media": 296657 / 296482 bytes (full/body). Referenced media remains 85,753,071 bytes. No required check is left unrun; the inherited limits above remain. Measurements and request lists are indexed by RUN/out/2l-summary.json; review pictures are in RUN/out/shots-2l/. All test browsers are closed.

## Part 2m - round 4 corrections

Changed src/20-widgets.js, src/30-dig.js and css/widgets.css. New checks are tools/part2m-*.mjs. data.js, the page-turn renderer, long-page widget, scenes, row layout and media are unchanged. Resting entry-path checks used at most six independent browser contexts; timed browser checks ran one at a time. Frozen comparisons read crit/build-r4 only, with build-r3 used for item 25 sizing.

| Item | Change | Measurements |
| --- | --- | --- |
| 28 | Similar tile images are positioned inside their known aspect-ratio boxes. No image-load remeasure was added. | 42 fresh/tap views at 21 profiles; heading error at most 0.422 px; 8 resize states match fresh loads within 0.000 px. 147 case/size section comparisons move at most 0.000 px after walking all stops. |
| 27 | Opening heights use width / far(item), never live image height. Final page/window boxes hold their ratios before decoding. | 890 opening views across paths a-h, two media delays: maximum delta 0.000 px; 126 sequential tap-flight trials, first-painted geometry drift at most 0.000 px, 0 undecoded/empty frames, 0 missing-cover frames. |
| 30 | A fitting pager keeps the full label; a narrow pager shows the count. Its status name always holds the full label, rechecked on turn and resize. | 280 page labels and 8 resize labels; 0 clipped labels, 0 missing counts or full accessible labels; pager height and stop deltas <= 1 px. |
| 29 | Only a stacked surface landing with a core box above 8 px falls back to the section reference, then nudges down to clear a contents row. | 11 changed and 94 unchanged pairs; 42 real contents presses and 42 surface resize states; 0 flags/errors. |

Item 28 heading errors (emails heading minus Similar eyebrow, CSS px), and button clearance on the fresh path:

| Size | Before | After | Button clearance |
| --- | --- | --- | --- |
| 1416x900 | 0.391 | 0.391 | 47.609 |
| 1920x1080 | 0.031 | 0.031 | 47.969 |
| 1366x768 | 0.203 | 0.203 | 47.797 |
| 768x1024 | 0.391 | 0.391 | 47.609 |
| 412x730 | -0.047 | -0.047 | 48.047 |
| 390x844 | -0.047 | -0.047 | 48.047 |
| 1133x720 @1.25 | -0.359 | -0.359 | 48.359 |
| 1024x768 | -3.359 | -0.359 | 48.359 |
| 1280x720 | 0.422 | 0.422 | 47.578 |
| 1280x800 | 0.422 | 0.422 | 47.578 |
| 1440x900 | -0.203 | -0.203 | 48.203 |
| 1536x864 | -0.219 | -0.219 | 48.219 |
| 1600x900 | 0.328 | 0.328 | 47.672 |
| 360x640 | -9.094 | -0.094 | 48.094 |
| 360x740 | -9.094 | -0.094 | 48.094 |
| 375x667 | -3.250 | -0.250 | 48.250 |
| 390x664 | -0.047 | -0.047 | 48.047 |
| 900x800 | 0.094 | 0.094 | 47.906 |
| 959x800 | 0.375 | 0.375 | 47.625 |
| 960x800 | -13.219 | -0.219 | 48.219 |
| 1200x800 | -0.234 | -0.234 | 48.234 |

Item 29 changed surface stops:

| Case | Size | Before eyebrow | After eyebrow | Reference | Final cut bottom |
| --- | --- | --- | --- | --- | --- |
| spadina | 360x640 | -64.797 | 72.203 | 71.891 | -53.000 |
| buildings | 360x640 | -108.797 | 72.203 | 72.000 | -53.000 |
| buildings | 360x740 | -8.797 | 72.203 | 71.734 | -53.000 |
| spadina | 375x667 | 5.203 | 72.203 | 71.375 | -53.000 |
| buildings | 375x667 | -81.797 | 72.203 | 72.000 | -53.000 |
| spadina | 390x664 | 2.203 | 72.203 | 72.000 | -53.000 |
| buildings | 390x664 | -62.797 | 72.203 | 72.000 | -53.000 |
| spadina | 900x800 | -65.797 | 87.203 | 84.000 | -66.000 |
| buildings | 900x800 | -39.797 | 113.203 | 84.000 | -40.000 |
| spadina | 959x800 | -45.797 | 106.203 | 83.063 | -47.000 |
| buildings | 959x800 | -19.797 | 84.203 | 84.000 | -69.000 |

The other 52 stacked pairs and all 42 side-by-side/additional pairs keep their surface stop within 1 px. The 11 changes permit lower facts, crafts and contents to continue under the fade, as item 29 specifies. Passing stops such as Spadina, Make the Move and LennieTV at 360x740 retain their earlier positions.

| Other checks | Numbers |
| --- | --- |
| Entry paths | a: hash load; b: first tap/click; c: Tab/Enter; d: hash change; e: Back/Forward; f: Back to surface; g: second open; h: previous case. All use new contexts, at 0/1200 ms media delay. Six early End-scroll measurements were re-run after waiting for the Back to surface label; raw assertions remain in 2m-paths.json. |
| Item 25 / tap path | All 63 stacked case/size pairs at both delays meet split, ground, back-button, minimum-clearance and sharpness checks. Spadina remains one row at 360x640 on every path. |
| Opening pixels | 35 wide pairs against build-r4, 0 changed pixels. |
| Stop sweep | 21 profiles; 924 opening/stop observations and 147 section-position comparisons; 0 new flags/errors. |
| Part 2l focus / resize / loading | 48 focus, 42 opening-resize and 21 initial-media comparisons; 0 flags/errors. |
| Cold return / keys / leaving | 21 cold returns, 17 key observations and 32 early-input returns; 0 flags or other errors. 1 row-hover MP4 request was cancelled by navigation in the key test; the original request log is retained. |
| Row audit | 98 stops at 11 sizes; 0 non-pending flags/errors; 5 observations precede Keep digging. |
| quick-2c | 12 observations, 866 frames; 0 flags/errors. |
| Book turns / back covers | 17 / 8 records; 0 blanks, 0 resting drift, 0 flags/errors. |
| Static | 112 node --check script blocks; 0 errors. check.mjs: 0 errors. |

Unchanged short-window limits: 4 layer-tool eyebrows at 360x640 remain above the top edge, with the same stops and coordinates as build-r4. No additional section moves after loading, and no change outside items 27 to 30 was made to move these eyebrows. Raw flags are retained in the audit files.

| Size | Case / stop | Frozen top | Current top | Delta |
| --- | --- | --- | --- | --- |
| 360x640 | spadina / 5 | -16.172 | -16.172 | 0.000 |
| 360x640 | spadina / 6 | -24.234 | -24.234 | 0.000 |
| 360x640 | move / 2 | -14.391 | -14.391 | 0.000 |
| 360x640 | lennietv / 3 | -2.641 | -2.641 | 0.000 |

The first pager run measured its initial box during the 750 ms layer-arrival scale (about 32 px), then compared it with the resting 34 px controls. All 280 scroll positions already matched. The final run waits for the arrival transform to finish; the raw measurements remain in 2m-labels.json.

Back-cover captions recorded by back-covers.mjs (non-ASCII characters escaped):

| Book | Width | Page | Visible label |
| --- | --- | --- | --- |
| spadina | 1416 | 8 of 8 | Back cover \u00b7 8 of 8 |
| spadina | 1416 | 7 of 8 | Photo gallery \u00b7 7 of 8 |
| hmc-report | 1416 | 6 of 6 | Back cover \u00b7 6 of 6 |
| hmc-report | 1416 | 5 of 6 | Employment support \u00b7 5 of 6 |
| spadina | 412 | 8 of 8 | Back cover \u00b7 8 of 8 |
| spadina | 412 | 7 of 8 | 7 of 8 |
| hmc-report | 412 | 6 of 6 | Back cover \u00b7 6 of 6 |
| hmc-report | 412 | 5 of 6 | 5 of 6 |

Both pages repacked with --media "$RUN/ref2/media": 297639 / 297464 bytes (full/body); 93 pictures, 11 clips and 85,753,071 media bytes. Eight unused media files remain retained; no media was added to source. Measurement index: RUN/out/2m-summary.json. Pictures: RUN/out/shots-2m/ and the booklet strips under RUN/out/2m-regress/. All required checks completed; no browser remains running.

### Follow-up - items 31 and 30

Changed the shared layer landing, flipbook label markup and visible-span fit test; data and turn internals are unchanged. At 360x640 the three stops move 5/7/19 px; title tops are 11.625/11.406/11.156 px. The 21-profile sweep covers 441 layer stops: 0 flags, 438 unchanged. The full label now lives in .sr, the visible span is aria-hidden, and the region has no aria-label. 280 pages and 8 resize labels record 0 flags, one accessible count, unchanged visible boxes and a 34 px pager. Navigation: 12 observations; books/back covers: 17/8 records. Item 28: 42 fresh/tap views and 8 resizes. Item 29: 105 fresh surface comparisons (0.000 px delta), 10 contents presses and 0 resizes. Static: 122 script blocks, 0 errors; packed/media checks recorded. Only RUN/2mf was packed (298074/297899 bytes); 129 dist files retain their hashes and modification times. Unfinished: surface interrupted by time limit. Logs, pictures and summary.json: RUN/out/2mf/. All test browsers are closed.

## Part 2n

Item 1 changes only Spadina's opening phone picture to spa-email-2026-04-p, adds fill: 1 and its opt-in screen rule, and updates the part2h expectation. Before any page change, the current source was packed to RUN/2n/before and its opening units recorded. At 1920x890, 1440x900, 390x844 and 360x740, fresh #spadina and first landing click/tap give 8 views and 32 unit comparisons: maximum unit delta 0.000 px; image/screen box delta 0.000 px. The 1080x10806 image starts at row 0 with width scales 0.116304977, 0.076822917, 0.054716435 and 0.049348958 respectively. Screenshot samples cover the outer 2 px of all four sides inside the rounded screen clip: 7,766 pixels, 0 matching the screen background within channel tolerance 2.

Item 2 removes only the .go-next resting shadow. At 1440x900 and 390x844, landing, first chest and Spadina's first layer give 6 comparisons: resting box-shadow none, size delta 0.000 px, pointer arrow nudge 2 px and held pointer press scale 0.97, unchanged from before. Real Tab/Shift+Tab reaches the pill without changing the stop. Focus retains the 2 px Paper outline and 2 px gap. Crop counts of exterior Paper pixels (rest/focus) change from 564/1232 to 0/1224 on desktop, and 476/1064 to 0/1046 on phone. Top/bottom rays count exactly two Paper pixels after two gap pixels; curved side rays give 1.995-2.000 px equivalent coverage after antialiasing.

New tools are tools/part2n-{lib,phone,pill,pixels,static}.mjs. They read BASE and OUT from the environment; no part2mf writer was run. Reproduce against the final pack from this directory:

```sh
export OUT="$RUN/2n"
export BASE="file://$PWD/dist/case-studies.html"
node tools/pack.mjs --media "$RUN/ref2/media"
node tools/part2n-phone.mjs
node tools/part2n-pill.mjs
node tools/part2n-pixels.mjs
node tools/part2n-static.mjs
```

The before records are retained; baseline capture uses BASE pointing to RUN/2n/before/case-studies.html and the argument before on phone/pill. Final checks: 128 node --check scripts/packed blocks, 0 errors; check.mjs and check.mjs --packed dist/case-studies.html, 0 errors each; 28 before/after pixel records, 0 failures; 0 browser errors. Pack: 298130/297955 full/body bytes, 92 referenced pictures and 11 clips. The obsolete spa-email-phone file was removed from ignored dist/media; the 8 pre-existing retained files remain. No client media was added to source. All evidence is under RUN/2n; all test browsers are closed. Nothing unfinished.

## Part 2o

Built in order: 1, E, D, C, A, B. Changed data.js, src/{20-widgets,30-dig}.js and css/{a,h,widgets}.css; added tools/part2o-*.mjs and part2o-gallery.py. The unchanged page was packed to RUN/2o/before first; every comparison uses it. The exact patch-data contract passes, including the three proposed-word drafts.

| Item | Final measurements |
| --- | --- |
| 1 | 11 patches, 23 exact pairs; 18 changed-place screenshots and 14 all-case software contents views at 1440x900/390x844; 0 failures. |
| E | 14 desktop openings at 1440x900/1920x890: edge error <= 0.09375 px (final: 0.078125 px). Before A, all 14 stacked openings at 390x844/360x740 match before within 0 px. |
| D | Whole frames and browser corner clipping travel with the picture. 16 out/home flights, including HMC Website, at 1440x900/390x844: 746 picture samples, 915 film frames; registration <= 0.000550 px, landing/frame-corner delta 0 px, picture-corner delta <= 0.000002 px. |
| C | Original PDF page 10 only. Uniform 4000-to-2000 px reduction; 2000x1295 WebP, quality 87, 311064 bytes (within 1 percent of the old weight). Gap edges agree within 1 px. Photo x/y scales: 1/1 and 1.103498542/1.103498542; 0 seams/uncovered pixels. Outside-region maximum channel difference: 0 before encoding, 19/255 through the same WebP encoder. |
| A | 8 fresh/click/tap openings at all four requested sizes: square/full-width/phone-height errors 0 px, 3 text lines, 8 px fade clearance. Exact alt; app words hidden from accessibility; no draft underline. |
| B | Both books and sizes: 24 filmed turns, 954 turn samples, 952 film frames, 0 blanks; measured endpoint error <= 0.054616 px, endpoint-matrix error <= 0.026263 px. Captions, dots, close, focus and 4 immediate reduced-motion checks pass. 28 home pages retain their geometry except for a 42 px shift in Spadina's 390 px layout from its longer My part line, which remains a proposed draft. Four before/after interrupted-close and veil/focus comparisons pass. |

Rebuild C with `python3 tools/part2o-gallery.py <original.pdf> "$RUN/2o/media/spa-s6.webp"`. Set OUT to RUN/2o, run part2o-media.mjs, then `node tools/pack.mjs --media "$RUN/2o/media-pack"`. This links the originals with only spa-s6 overridden. All 103 initial packed media files retain their input hashes. Sixteen newly unused dist files were removed; the 8 older retained files remain. Final pack: 305958/305783 full/body bytes, 76 pictures, 11 clips, 74259449 referenced media bytes; no client media in source.

Checks use BASE and OUT. Run part2o-book.mjs separately with WIDTH=1440 or 390 and CASE=spadina or hmc-report; opening's `final` argument preserves E's earlier record while allowing A's two changed stacked views. Final: 142 Node script/packed syntax checks, Python syntax, source check.mjs and packed check.mjs: 0 errors. Evidence: RUN/2o/{summary.json,progress.md}, screenshots and films. The initial combined book run hit exit 143 (book-initial.json); bounded runs resolve missed 30 ms samples with endpoint matrices and measure the copy-height shift. All final checks pass; nothing remains open.

## Part 2o-b

Only enlarged cover turns with unequal cover/spread scales use a shared projected scene. The leaf, both faces and the pages beneath it share one scale; the stationary outside edge stays pinned while the bent outline, including strip overlaps, fits the room. This path samples the existing flipTurn/flipEase more densely to keep interpolation within tolerance. The baseline was packed to RUN/2ob/before before source changes. The flyer's My part line remains a proposed draft.

Scales below are relative to one page of the resting enlarged spread. L/R are the minimum distances from the drawn paper to the viewport edges, in px; required side margins are 12 on phones and 40 at 768. Both books used real swipes at 390/360 and buttons at 768.

| Book | Size | Front scale | Back scale | Front min L/R px | Back min L/R px |
| --- | --- | --- | --- | --- | --- |
| hmc-report | 360x740 | 2.000 to 1.000 | 1.000 to 2.000 | 11.898 / 12.015 | 11.986 / 11.897 |
| spadina | 360x740 | 2.000 to 1.000 | 1.000 to 2.000 | 11.892 / 12.013 | 11.994 / 11.897 |
| hmc-report | 390x844 | 2.000 to 1.000 | 1.000 to 2.000 | 11.896 / 12.000 | 11.996 / 11.880 |
| spadina | 390x844 | 2.000 to 1.000 | 1.000 to 2.000 | 11.890 / 11.999 | 12.001 / 11.876 |
| hmc-report | 768x1024 | 1.913 to 1.000 | 1.000 to 1.913 | 39.871 / 40.002 | 40.016 / 39.830 |
| spadina | 768x1024 | 1.913 to 1.000 | 1.000 to 1.913 | 39.881 / 40.001 | 40.016 / 39.828 |
| spadina | 1440x900 | 1.000 to 1.000 | 1.000 to 1.000 | 129.657 / 157.826 | 158.136 / 132.627 |

The 12 requested changed cover turns and four reverse turns have exactly equal leaf/under-page scales, no blank frames, endpoint error <= 0.375 px, side excursion <= 0.173 px and room excursion <= 0.019 px. The 1440 turns retain the baseline geometry, including its existing perspective-related vertical room excursions. Tools and evidence use tools/part2ob-*.mjs and RUN/2ob only; no part 2o writer was run and no client media was added to source.

Unchanged checks compare every animation keyframe and timing, plus exact endpoints: the flyer's two 1440 cover turns, and both books' 390 spread/home turns are identical to before. Four before/after interrupted-close, keyboard, Previous, veil and focus records are identical. Captions, dots, pager, close, Escape and the Tab loop pass throughout the films; eight reduced-motion checks switch immediately.

Final checks: 149 Node syntax checks, source check.mjs and packed check.mjs all report 0 errors. The 16 changed-direction films contain 802 turn samples and 774 screencast frames. Final pack: 308539/308364 full/body bytes, 76 pictures, 11 clips and 74259449 referenced media bytes. RUN/2ob/summary.json and summary.md index the measurements and unchanged comparisons. All browser contexts are closed; nothing is left open within this follow-up.

## Part 2p

Dan signed off Spadina's flyer My part, animation My part, brief and took lines on 12-06. Their words are unchanged and their draft flags are removed; the earlier notes calling them proposed drafts are history. The shared renderer now follows each field's flag, while fill-in brief/took lines and every other flagged line remain drafts.

Every case study's Bedrock actions now contain only Next chest. The replay button, state, input bindings, process-order flag and unused UI words are removed. Widget hooks and the hooks map remain intact. The layer hooks play, rest, hold and pause have no callers now; internal clip-player play/pause still have callers. Hit, load, stop and measure remain in use. Older part tools are unchanged and were not run.

The untouched source was packed to RUN/2p/before first; final output is in dist. Tools are tools/part2p-{proof,copy,static,compare}.mjs, with OUT set to RUN/2p. Proof takes before or after; optional CASES selects bounded reruns and preserves the other records. All evidence and scratch files are under RUN/2p.

Whole-page review .d counts at 1440x900: Spadina 38 to 34; buildings 34, move 26, lennietv 27, hmc-website 31, hmc-report 25 and oneburlington 34 remain unchanged, including draft text and fill-ins. Public case text is unchanged apart from the removed button. All seven cases have identical before/after step labels and Next chest labels/destinations with mouse at 1440x900 and touch at 390x844. Every Bedrock block remains 900 px and 844 px respectively; Spadina's height delta is 0 px. Spadina retains its existing Similar work stop after Bedrock. Fourteen after screenshots and the full label sequences are indexed by RUN/2p/summary.{json,md}.

Final checks: 153 Node script/packed-block syntax checks and both check.mjs runs, 0 errors; all comparisons, 0 failures. Initial Spadina return samples preceded the end of smooth scrolling; final reruns wait for scrollTop 0. An initial after run exited 143 after five cases; bounded reruns completed the remaining cases. Initial records are retained. Final pack: 306050/305875 full/body bytes, 76 pictures, 11 clips and 74259449 referenced media bytes. No client media was added to source; nothing remains open.

## Part 2q

Added the six signed brief/took pairs exactly as plain strings after tools in data.js, with apostrophes escaped as \u2019. Make the Move's empty brief is removed. Spadina and all other data, page code, styles and media are unchanged.

The untouched page was packed to RUN/2q/before first. Tools are tools/part2q-{proof,check}.mjs, with OUT=RUN/2q; proof accepts before/after and optional CASES for bounded reruns. Evidence, exact inner heights, page/case draft counts and 14 after-only screenshots are in RUN/2q; summary.md and summary.json index the results. Initial hit tests included points outside rounded pill corners; final tests follow the painted shape. An interrupted combined after run was completed with a bounded rerun.

All fresh review/public text comparisons pass. Each changed case loses exactly two .d spans; Spadina is unchanged. All 14 mouse/touch Next chest pills are on screen, clear of the step control and scrim, and open the expected case at 1440x900 and 390x844. Both packed HTML files match before exactly after substituting the old data.js; all 87 referenced media files match before byte for byte.

Final checks: 155 Node syntax checks and both check.mjs runs, 0 errors; all comparisons, 0 failures. Final dist pack: 307428/307253 full/body bytes, 76 pictures, 11 clips and 74259449 referenced media bytes. No client media was added to source; nothing remains open.

## Part 2r

Added app-hubspot (#FF7A59) and app-drupal (#009CDE) beside the colour tokens in data.js. In css/base.css, .app-hs and .app-dr now use those tiles with tone-1 letters and no ring. The .app-all rule retains its Land tile, Note letters and inset ring. No other page source changed.

The untouched source was packed to RUN/2r/before first. tools/part2r-proof.mjs uses fresh packed case-studies.html addresses at 1440x900 with mouse and 390x844 with touch; tools/part2r-check.mjs compares the packs and checks every script. Set OUT to RUN/2r. Evidence and scratch files are under RUN/2r, including before.json, after.json, summary.json, both packed HTML diffs and the two after-only spadina-under-surface screenshots.

In both lists and visible round layer marks, HubSpot computes to rgb(255, 122, 89), Drupal to rgb(0, 156, 222), both with rgb(255, 255, 255) letters and box-shadow none. All 76 other rendered badge instances across seven cases and both sizes retain their computed background, colour and box-shadow. No live .app-all element exists in any loaded page, so real-input-only checks cannot measure that unused badge; its exact rule and all three referenced tokens are verified unchanged.

Both packed HTML files differ only in the specified rules and tokens; all 87 referenced media files match the before pack byte for byte. Final pack: 307643/307468 full/body bytes, 76 pictures, 11 clips and 74259449 referenced media bytes. Final checks: 157 Node source/packed-script syntax checks and both check.mjs runs, 0 errors; browser checks and comparisons, 0 failures. No client media was added to source. All test browsers are closed.

## Part 2s

Mon Dec  7 01:58:11 UTC 2026

Changed only data.js, src/{20-widgets,30-dig}.js and css/{a,widgets}.css for the two web-page layouts, shared clip scrubber/recovery and Similar-work Bedrock spacing. Added tools/part2s-*.mjs. Before source changes, packed to RUN/2s/before; the final pack is in dist. No client media was added to source.

Spadina mock windows: 1112x362 to 652x486 at 1440x900, 1200x460 to 996x532 at 1920x1000; phone My part margin 22 to 18 px. The existing 62vh pit ceiling remains. Preplay scrub lands at 14 s paused; mouse, keyboard, touch, clip zoom and the four other clip studies pass. Range stalls show wait and fetch the whole file in about 3.1 s, resume within 0.2 s of the stopped frame / 21 s target and reach 28 s; 404, paused/drag guards, one-player, sound and offscreen pause pass.

At 1440x900, 1920x1000 and 390x844, space under Next chest is 82, 150 and 114 px. Similar work heading tops/bottoms are 717.77/767.16, 787.56/838.52 and 680.73/739.52; fade tops are 768, 868 and 740. The other six Bedrock heights and inner layouts are unchanged. HMC document stops shift -126/-4 px with its requested pages layout; the desktop surface stop rounds +1 px. All labels match.

Evidence and exact before/after numbers: RUN/2s/summary.{md,json}, raw JSON and four requested screenshots. Long-page Look closer and a Similar work emails stop do not exist in the supplied build/data; left out under the scope rule. Similar work retains its existing max-scroll alignment, with its eyebrow about 316/362/257 px down rather than at the viewport top. 164 Node syntax checks and both check.mjs runs report 0 errors; behavior suites report 0 failures. All 87 media hashes match the before pack. All browser contexts are closed.

## Part 2s-b

Mon Dec  7 02:16:44 UTC 2026

Changed only src/20-widgets.js and css/widgets.css for play-intent visuals, a delayed pulse, paused-seek whole-file recovery, active-only watchdogs and preload auto before load. Added tools/part2sb-*.mjs. Before packed to RUN/2sb/before before source edits; final pack is in dist.

Mouse/keyboard 1440x900 and touch 390x844 frame records show stable play icons and mark opacity 1 for paused jumps, hidden marks only during paused drags, pause icons and hidden marks throughout playing drags, and no pulses during either drag. The final third desktop Right seek exceeds 250 ms and produces one pulse frame, reported as a strict no-pulse proof mismatch. Pausedseek held-range recovery pulses after 276 ms, fetches once after 3017 ms and lands at 21 s paused without playing. Timers are 0 idle/paused/ended and one 250 ms interval while playing.

169 syntax checks and both check.mjs runs have 0 errors; icon/mark/drag, pausedseek and invariant checks pass; the frame suite reports one slow desktop Right-seek pulse. The original input suite reports two LennieTV End/Home fixed-delay mismatches while a previous seek is still active; latest-position-wins behavior is unchanged. Original play/seek/404/drag stall checks pass; the unchanged paused guard reports one expected failure because it forbids the newly required paused fallback. Initial valid first-load pulse assertions are documented in the retained proof. All 87 media hashes and all packed page bytes outside the specified player code/rules match before, preserving every listing and brief value. No client media added to source. Evidence: RUN/2sb/summary.{md,json} and note1 through note4. Reported timing assertions remain; hidden-tab suppression is retained but not separately browser-tested.

## Part 2t

Mon Dec  7 04:54:01 UTC 2026

Shared Look closer measures all complete captions once per open in the loaded page font, fixes the caption width/height and reserves clip controls; it remeasures while remaining open on resize. The brief and took blocks now follow Final cut in the surface words column, with unchanged data/copy flags. Compact surfaces expose two stops with aligned lazy/TOC indices; Bedrock retains only its line, spine end, label and chest button, with a minimal separate end stop at all measured sizes. Spadina has 72 px below the button and a clear Similar work heading at Bedrock.

Proof: RUN/2t/summary.md, arrows.md, surface-and-stops.md and raw JSON/screenshots. All 10 viewer walks have 0 box drift; all 35 case-size walks have 0 top-cut text or fade straddles. All layer dimensions, other widget code, index code, brief/took data and 87 media hashes match before. Both check.mjs runs have 0 errors; 174 script syntax checks pass. TOC and resize/public-mode input checks pass. Four stop pairs are under 120 px. One strict phone pager viewport-y comparison remains open: +71.5 px at the new flyer landing, with identical local pager boxes and unchanged flip-book code/styles. No change was made to chase this correct-layout mismatch.

## Part 2t-b

Mon Dec  7 05:09:40 UTC 2026

Removed the extra margins inside the phone facts, crafts and contents list. The first surface landing is unchanged; the continuation starts at the facts when the full side column fits, otherwise at the first incomplete box. Only whole-row bottom padding separates the following layer.

Spadina shares Bedrock and Similar work at 1440x900, 1920x1000 and 390x844. At 1366x768 they remain separate, 285 px apart, with the Similar work label on the usual line and its complete pieces/captions above the fade. All four retain exactly 72 px below Next chest. Removed the two overridden Bedrock min-height rules.

Before was packed to RUN/2tb/before before source changes; final pack is in dist. Tools are tools/part2tb-{proof,spacing,check}.mjs with OUT=RUN/2tb. Proof is indexed in RUN/2tb/summary.md, with all stop labels, scroll positions, distances, top/fade observations, phone surface screenshots and Spadina end screenshots. All seven phone box offsets/gaps match 0bca58d exactly. All 28 case-size walks have no stop pair below 120 px. The gallery viewer walks at 1440 and 390 each cover 37 frames with 0 px box drift from the before pack. Brief/took words, other widget code, layer dimensions, the other six end layouts and all 87 media hashes are unchanged.

177 Node syntax checks and both check.mjs runs pass with 0 errors; final proof has 0 failed assertions. The first checker misclassified the shared end from a Next label; the checker was corrected without changing the page. Recorded observations: the existing final artwork boxes cross the top at all six other desktop Bedrock ends; both Similar work picture tiles cross the fade at Spadina's 1366 Bedrock stop, whose heading clears the fade. The next stop shows them whole. No page changes were made to chase these observations. No client media was added to source.
