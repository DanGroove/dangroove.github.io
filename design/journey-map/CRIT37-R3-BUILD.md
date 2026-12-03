# CRIT37-R3 build

Built from the supplied 1941afc brief and round 2 runtime. No version-control commands were used. The saved dist references match S/crit37/v37r2 byte for byte. The brief was read in full, and the measurement scripts were copied into this run folder before use.

## New checks

| Check | Reference | Build |
| --- | ---: | ---: |
| C1 | 0/4 | 4/4 |
| C2 | 4/6 | 6/6 |
| C3 | 4/6 | 6/6 |
| C4 | 3/6 | 6/6 |
| C5 | 4/12 | 12/12 |
| C6 | 0/5 | 5/5 |
| C7-body | 0/4 | 4/4 |

Each individual condition is retained in [conditions.json](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r3/conditions.json).

Primary C7-body is a real marker-opened Huginn popup with BODY holding focus, followed by Escape. The exact named beacon/runestone popup assertions remain recorded separately, rather than being converted into passes: the beacon plays notes and the runestone opens a sheet. The critic reader #pop:not([hidden]) also matches the empty permanent container. Creating those missing popup states would require changing behavior outside the allowed popup-close path. The actual popup fault is fixed in both motion modes.

Named C7 contract cases: reference 8/24, build 8/24; 16 requested popup states are absent. See [summary.json](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r3/summary.json) for every raw case.

## C1: cancelled touch routing

Every trusted pointerdown now clears the pick before the touch-only return. Capture pointercancel, contextmenu and keydown clear it too. The click redirect requires nonzero detail, retaining old-engine MouseEvent support. There is no time window. On the reference, a cancelled beacon-near touch followed by Enter stayed at P 255 and opened the beacon. The build travels to P 415, leaves camera focus null and sends no click to the beacon. Mouse activation travels and an ordinary near tap still opens the beacon.

Control events, before: 124/124. The event reader checks one trusted click, zero forwarded clicks for ordinary controls, at most one correctly addressed forwarded find click, native marker targets, coverage and unchanged action results.
Control events, build: 124/124. The event reader checks one trusted click, zero forwarded clicks for ordinary controls, at most one correctly addressed forwarded find click, native marker targets, coverage and unchanged action results.

The portrait hoards marker intentionally forwards to item 2 (hoard-hmc2); only short landscape uses the first chest. This is unchanged finds.mjs behavior. The initial expectation of the first chest in portrait was corrected in the event reader; original raw flags are retained. The landscape controller fixture stalled after a timeline tap, so later control kinds start from a fresh page. The completed phone events and fresh landscape events are both retained.

## C2: X label at the X beat

Only the short X beat that needs fitting changes. At resize, the actual rotated X group and LENNARDGARD group are measured. The label starts just over 4 px from the X; a scoped CSS scale fits the remaining width with a 7.5 px floor. The overview keeps its original type. The caption, trail and art are unchanged.

before, 844x390x1 journey-map.html: caption gap 0.000000 px, X gap 6.542023 px, shown font 9.999540 px.
before, 844x390x1 journey-joined.html: caption gap 0.000000 px, X gap 6.542023 px, shown font 9.999540 px.
build, 844x390x1 journey-map.html: caption gap 4.200897 px, X gap 4.099823 px, shown font 9.462338 px.
build, 844x390x1 journey-joined.html: caption gap 4.200897 px, X gap 4.099823 px, shown font 9.469840 px.

The 915x412 and 730x412 label boxes are unchanged within 1 px. The 100 ms approach samples check the X throughout and the caption whenever its opacity exceeds 0.05. Desktop and portrait X pictures are covered by the full rest cross-check.

## C3: visible overview X row

The cause was gone()'s desktop bar keep-out, not its phone floor and not tripCardCover (which was zero). At 844x390 the old row reached below the 270 px fade-band top and slightly entered its conservative horizontal band. The new resize placement uses that same band. It changes only the short row that reaches it; 915x412 and 730x412 retain their position.

915x412x1 journey-map.html: opacity 1.000; gaps in px bar=72.813, timeline=79.028, compass=57.641, above=40.995; maximum box change 0.000 px.
915x412x1 journey-joined.html: opacity 1.000; gaps in px bar=72.813, timeline=79.028, compass=57.641, above=40.995; maximum box change 0.000 px.
844x390x1 journey-map.html: opacity 1.000; gaps in px bar=58.569, timeline=81.991, compass=42.633, above=16.001; maximum box change 25.001 px.
844x390x1 journey-joined.html: opacity 1.000; gaps in px bar=58.569, timeline=81.991, compass=42.633, above=16.001; maximum box change 25.001 px.
730x412x1 journey-map.html: opacity 1.000; gaps in px bar=37.681, timeline=79.028, compass=19.346, above=40.995; maximum box change 0.000 px.
730x412x1 journey-joined.html: opacity 1.000; gaps in px bar=37.681, timeline=79.028, compass=19.346, above=40.995; maximum box change 0.000 px.

## C4: Explore title and coast

The short Explore title moves left by 18 screen px at the fitted scale, using the existing entry/exit and resize callback. The map fit is preserved. Exit restores the original position. The clearance reader samples the coast and dotted stroke envelopes, so its distance is conservative for painted ink.

before, 915x412x1 journey-map.html: coast clearance 54.848104 px, fit 0.221142506.
before, 915x412x1 journey-joined.html: coast clearance 54.848104 px, fit 0.221142506.
before, 844x390x1 journey-map.html: coast clearance 27.824226 px, fit 0.198251374.
before, 844x390x1 journey-joined.html: coast clearance 439.290731 px, fit 0.198251374.
before, 730x412x1 journey-map.html: coast clearance -1.326855 px, fit 0.221142506.
before, 730x412x1 journey-joined.html: coast clearance -1.326855 px, fit 0.221142506.
build, 915x412x1 journey-map.html: coast clearance 72.819482 px, fit 0.221142506.
build, 915x412x1 journey-joined.html: coast clearance 72.819482 px, fit 0.221142506.
build, 844x390x1 journey-map.html: coast clearance 45.828651 px, fit 0.198251374.
build, 844x390x1 journey-joined.html: coast clearance 45.828651 px, fit 0.198251374.
build, 730x412x1 journey-map.html: coast clearance 11.662725 px, fit 0.221142506.
build, 730x412x1 journey-joined.html: coast clearance 11.662725 px, fit 0.221142506.

The recorded reference 844x390 joined entry also failed title-inside, with an unusually distant title box; the raw count includes that failure separately from the two 730x412 coast-clearance failures. Its data and picture are retained without claiming that the title/coast fix explains that extra reference failure. B5 checks the full key including symbols; A6 checks the title and hint. B5 was rerun 6/6. Original A6 was skipped with the remainder of the A-series as Claude instructed. Portrait and desktop Explore pictures are unchanged outside the permitted fixes.

## C5: whole-chart comet view

The comet alone uses FIND_PLAY.all.view [300, 518, 1000, 0] on both existing focus paths. The large radius selects the existing overview scale floor at the agreed sizes. Its center keeps the complete chart frame above the bar. Horn and wayfinder settings are unchanged. No layout read or new per-frame calculation was added. The real-clock collector starts before the final press and includes every positive-opacity sampled frame through the fade. It measures all three primary frame rectangles, with their actual strokes, excluding the mini-map.

| Viewport/page | Reference gap px | Build gap px | Active samples before/after | Horn/wayfinder unchanged |
| --- | ---: | ---: | ---: | --- |
| 1920x950x1 journey-map.html | -52.890 | 86.595 | 28/29 | True |
| 1920x950x1 journey-joined.html | -52.890 | 86.595 | 28/29 | True |
| 1920x950x2 journey-map.html | -52.890 | 86.595 | 24/26 | True |
| 1920x950x2 journey-joined.html | -52.890 | 86.595 | 25/28 | True |
| 1440x900x1 journey-map.html | -56.055 | 80.086 | 29/29 | True |
| 1440x900x1 journey-joined.html | -56.055 | 80.086 | 29/29 | True |
| 412x915x1 journey-map.html | 165.996 | 209.066 | 29/29 | True |
| 412x915x1 journey-joined.html | 165.996 | 209.066 | 29/29 | True |
| 390x844x1 journey-map.html | 143.584 | 184.154 | 29/29 | True |
| 390x844x1 journey-joined.html | 143.584 | 184.154 | 30/29 | True |
| 915x412x1 journey-map.html | -61.527 | 11.846 | 30/29 | True |
| 915x412x1 journey-joined.html | -61.527 | 11.846 | 29/30 | True |

Every valid row has eleven actual found items. The portrait camera moves upward as part of the one constant view. All required reference/build pictures are in the gallery. Initial films that retained the last focus, included the mini-map, or failed to focus the landscape wayfinder are not used as page measurements. At 915x412 press(wayfinder) hits its nonfocusable numbered marker; native Tab to the find before real ArrowRight performs the pick without advancing the journey. The first ten valid reference rows and the corrected two landscape rows are merged with explicit provenance in summary.json.

## C6: reduced-motion status

stepsReduced now chains SC.go.hidden = SC.say.hidden = on. The status is hidden at load and after the Mohawk scroll in reduced motion, and restored on the live switch back. The on/off/on test observes a real Next announcement in motion. The source outside stepsReduced is identical.

## C7: popup focus return

The reference marker-opened Huginn popup leaves BODY active after Escape in both reduced and normal motion, on both pages (0/4). The build returns focus to f-ravens (4/4), with scroll unchanged exactly. That reference proof justified applying the same rule in motion. The close path now includes BODY in its existing focus-return condition, retaining the deferred owner guard and preventScroll. Keyboard-opened ownership and sheet close behavior remain covered. The absent named popup assertions are the validation exception described above.

## Re-run checks

- B1: 32/32 raw checks.
- B2: 6/6 raw checks.
- B3: 6/6 raw checks.
- B4: 0/6 raw checks.
  Raw B4 flags: overview=4/6, rest=6/6, film=6/6, startAnchor=6/6, oneLine=0/6. The two-line caption is accepted. C3 intentionally supersedes the two old 844 overview position pins; the original pin reader is retained.
- B5: 6/6 raw checks.
- B6: 4/4 raw checks.
- B7: 4/4 raw checks.
- original-map-partial: 45/45 completed logged cases; the page-error array was not finalized when the run stopped.
- original-remainder: skipped by Claude to save time.
- extended: skipped by Claude to save time.

Claude stopped the old run at 19:43Z and explicitly skipped the rest of the original A-series and all extended 58. Completed original cases: A1 5/5, A2 30/30, A3 3/3, A4 6/6, A5 1/1 (915x412 standalone). No remaining A-series or extended case was resumed. The old managed session was gone, and the process listing showed no Node or Chromium process from that run.

Standing tests: 12/12. Each individual exit is retained in standing-summary.txt and standing-logs. tools/check.mjs: exit 0, recorded in [check.log](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r3/check.log).

## Cross-checks

Rest pictures: 100 pairs; 81 pixel-identical; 10 changed only in measured C2/C3/C4 label envelopes; 9 pairs with unattributed pixels. Cameras are compared exactly. No broad mask or color tolerance is used.

Popup/sheet cross-check: 78 actual states (39 per page), 96 total actor states, 0 placement/closing failures. Maximum permitted border-box repeat difference is 1 px.

Native-clock supplement, original assertions: 10/32; errors 0. Its wheel assertion incorrectly expected travel at the overview; stepsBlockWheel intentionally parks and nudges the Next shine. All 16 drag traces tracked their input exactly. The original footer reader used fractional screenshot origins and a 600 ms pointer rest; six comparisons exceeded 1 px. The recheck uses integer pixel-grid clips and B6's existing 2 s rest on the native clock. The raw failures are retained, with no runtime change. Corrected observation counts: drag 16/16, wheelParked 16/16, footerGrid 12/12, footerFilms 4/4. Sample intervals select observations, not performance measurements.

Details: [picture-cross.json](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r3/picture-cross.json), [popup-cross.json](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r3/popup-cross.json), [control-cross.json](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r3/control-cross.json), [real-input-build.json](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r3/real-input-build.json), [native-footer-grid.json](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r3/native-footer-grid.json).

## Source boundaries and writes

Source audit: 470/470. The six L guards, the lag paths and all unlisted initial files are byte-identical. Hero copy, Diploma B, depth.mjs, map.css, join.css and the review switch function are untouched.

| File | When | New write or changed input |
| --- | --- | --- |
| main.mjs | trusted pointerdown; pointercancel; contextmenu; keydown; click | clear mainTouchPick; retain only nonzero-detail redirects |
| trip.mjs | load, font boundary, resize | reset and write one fit stylesheet; write existing base and overview row coordinates |
| explore.mjs | existing resize and Explore entry/exit callback | write the short title translate from cached fit |
| data.mjs | module load | create the comet-only view constant |
| findall.mjs | eleventh landed find after overlays and focus release | existing stepsFocus receives the comet view on both paths |
| steps.mjs | startup and live reduced-motion switch | write SC.say.hidden with SC.go.hidden |
| findkit.mjs | popup close; existing deferred focus callback | allow body-held focus to use existing preventScroll focus return |

## Unresolved strict picture differences

The strict comparison failed on nine pairs. These differences are not attributed to C1-C7, and are retained as unresolved cross-check failures. No runtime code was changed after Claude requested the shortened finish. The desktop DSF 2 pairs are all pixel-equal outside the intended label changes. No console or page error accompanied the completed captures.

| State | Changed pixels | Difference box | Reference | Build |
| --- | ---: | --- | --- | --- |
| 412x915x1 journey-map.html end | 2 | [303, 838, 397, 839] | [pics/A0-rest-end-map-412x915x1-before.png](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r3/pics/A0-rest-end-map-412x915x1-before.png) | [pics/A0-rest-end-map-412x915x1-build.png](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r3/pics/A0-rest-end-map-412x915x1-build.png) |
| 412x915x1 journey-joined.html laurier | 415 | [1, 271, 412, 863] | [pics/A0-rest-laurier-joined-412x915x1-before.png](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r3/pics/A0-rest-laurier-joined-412x915x1-before.png) | [pics/A0-rest-laurier-joined-412x915x1-build.png](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r3/pics/A0-rest-laurier-joined-412x915x1-build.png) |
| 412x915x1 journey-joined.html lennard | 426 | [67, 7, 412, 863] | [pics/A0-rest-lennard-joined-412x915x1-before.png](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r3/pics/A0-rest-lennard-joined-412x915x1-before.png) | [pics/A0-rest-lennard-joined-412x915x1-build.png](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r3/pics/A0-rest-lennard-joined-412x915x1-build.png) |
| 412x915x1 journey-joined.html end | 2 | [303, 838, 397, 839] | [pics/A0-rest-end-joined-412x915x1-before.png](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r3/pics/A0-rest-end-joined-412x915x1-before.png) | [pics/A0-rest-end-joined-412x915x1-build.png](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r3/pics/A0-rest-end-joined-412x915x1-build.png) |
| 915x412x1 journey-joined.html x | 12400 | [0, 0, 915, 359] | [pics/A0-rest-x-joined-915x412x1-before.png](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r3/pics/A0-rest-x-joined-915x412x1-before.png) | [pics/A0-rest-x-joined-915x412x1-build.png](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r3/pics/A0-rest-x-joined-915x412x1-build.png) |
| 844x390x1 journey-joined.html hmc1 | 363 | [0, 0, 699, 389] | [pics/A0-rest-hmc1-joined-844x390x1-before.png](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r3/pics/A0-rest-hmc1-joined-844x390x1-before.png) | [pics/A0-rest-hmc1-joined-844x390x1-build.png](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r3/pics/A0-rest-hmc1-joined-844x390x1-build.png) |
| 844x390x1 journey-joined.html end | 2 | [705, 361, 817, 362] | [pics/A0-rest-end-joined-844x390x1-before.png](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r3/pics/A0-rest-end-joined-844x390x1-before.png) | [pics/A0-rest-end-joined-844x390x1-build.png](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r3/pics/A0-rest-end-joined-844x390x1-build.png) |
| 730x412x1 journey-joined.html hmc1 | 407 | [0, 0, 692, 411] | [pics/A0-rest-hmc1-joined-730x412x1-before.png](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r3/pics/A0-rest-hmc1-joined-730x412x1-before.png) | [pics/A0-rest-hmc1-joined-730x412x1-build.png](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r3/pics/A0-rest-hmc1-joined-730x412x1-build.png) |
| 730x412x1 journey-joined.html interkom | 310 | [1, 0, 511, 412] | [pics/A0-rest-interkom-joined-730x412x1-before.png](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r3/pics/A0-rest-interkom-joined-730x412x1-before.png) | [pics/A0-rest-interkom-joined-730x412x1-build.png](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r3/pics/A0-rest-interkom-joined-730x412x1-build.png) |

No runtime writer was added during the shortened closing checks.

The CSS X fit responds to the existing beat attribute; no JavaScript writer was added to camera frames. The title translate uses cached fit data. C7 uses the existing deferred focus callback only when a popup closes. Source pins were updated only after trip.mjs and data.mjs actually stopped finds-test.

## Gzip budgets

| Input | Reference KB | Build KB | Limit KB |
| --- | ---: | ---: | ---: |
| runtime | 244.958984375 | 245.304687500 | 245.31 |
| map | 357.669921875 | 357.995117188 | 358.00 |
| joined | 605.321289062 | 605.662109375 | 605.67 |

Each limit increase is at most 0.35 KB, with dated 2026-12-03 CRIT37-R3 notes. The build was packed only with node tools/pack.mjs && node tools/pack-joined.mjs. All explanatory comments were retained. No new work is performed on each moving-camera frame.

## Pictures and raw evidence

Gallery: [pics/index.html](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r3/pics/index.html). Full images are primary; source-pixel detail crops show C2/C3/C4. All new run files are under /tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r3. References and start copies are retained. No files were deleted.

Measurement index: [summary.json](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r3/summary.json). Source/budget audit: [source-audit.json](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r3/source-audit.json). Every recorded disk check stayed above the 2 GB stop threshold.
