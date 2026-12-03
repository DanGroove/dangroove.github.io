# CRIT37-R1 build

2026-12-03. A1-A15 are implemented. No agreement item was left out. This is a measurement report for the next critique round, not a visual sign-off.

The initial dist pages were copied to S/codex/crit37r1/ref/ before edits; original source backups are in start/. The archived pages still match S/crit37/v37/ byte for byte. All new run artifacts for this continuation are in /tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork1. The new picture location follows the resumed instruction to use fork1/.

[Picture index](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork1/pics/index.html) | [Reference measurements](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork1/reference-results-final.json) | [Build measurements](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork1/build-results-final.json) | [Full changed-region inventory](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork1/cross-differences.md)

## Agreement checks

The final per-item runs cover 208 cases: reference 10 pass / 198 fail; build 208 pass / 0 fail. Both have zero page errors. The final JSON files name the component runs used; affected checks were rerun after the last implementation changes. Reference passes are the two phone RM legends, desktop compass, four exact-beat status cases and three reader-resize cases. Every item fails on the reference where the critics identified its defect.

| Item | Reference pass/total | Build pass/total | Changed files and functions |
| --- | ---: | ---: | --- |
| A1 | 2/5 | 5/5 | trip.mjs: tripLabels/gone |
| A2 | 0/30 | 30/30 | timeline.mjs: TL_DIM, TL_SHRINK, tlStop, pointerup; steps.mjs: arrival/resize/release; trip.mjs: tripCardPlace |
| A3 | 0/3 | 3/3 | trip.mjs: tripLabels |
| A4 | 0/6 | 6/6 | footname.mjs: footnameMeasure |
| A5 | 0/3 | 3/3 | trip.mjs: tripResize/tripMeasureLabels; main.mjs: resize/marker input; map.css: short layout |
| A6 | 0/3 | 3/3 | explore.mjs: exploreResize; trip.mjs: tripMeasureExploreLabels; map.css: short explore controls |
| A7 | 0/10 | 10/10 | findcreatures.mjs: findRavens/sheetResize; findkit.mjs: showPop/findSheetBars; map.css: reel-close |
| A8 | 1/4 | 4/4 | steps.mjs: stepsCompass; map.css: jm-phone-x |
| A9 | 0/9 | 9/9 | findkit.mjs: findSheet, findSheetFrame, focus trap |
| A10 | 0/2 | 2/2 | findkit.mjs: showPop/placePop longship anchor |
| A11 | 4/32 | 32/32 | data.mjs: COPY.steps.say.between; timeline.mjs: release; steps.mjs: stepsScrub/stepsScrubEnd/stepsArrive |
| A12 | 0/25 | 25/25 | findkit.mjs: findView |
| A13 | 0/6 | 6/6 | map.css: .rm .jm-review |
| A14 | 3/48 | 48/48 | main.mjs: mainRememberReader/mainResizeSteps/RM scroll listener |
| A15 | 0/22 | 22/22 | finds.mjs: public press handle |

All picture patterns below refer to the picture index and its folder. A matching -reference.png and -build.png pair is the before/after pair. The raw frame samples remain in the measurement JSON.

### A1 - Reduced-motion legend

The zero factor was gone(), which applied the motion step bar clearance to the reduced-motion legend. The reduced layout has no such bar. gone() now returns 1 in reduced motion; no CSS opacity override was added. At 1440x900, both 1920x950 DSFs and both portrait phones, all four legend word groups and all four symbols are 1. The reference desktop words are 0, while its phones already pass. Motion rest pictures outside the agreed changes match. Pictures: A1-legend-*.png.

### A2 - Quiet timeline and phone framing

TL_DIM is .06 and TL_SHRINK is .45. At all 30 stop/viewport cases, rows retain 0.55 of their full height, every current block is visible and all 150 real presses at other stops' block x positions land at that exact beat. Minimum measured year-ink contrast is 5.239255:1; the reference minimum is 1:1 and its row ratio is 0.15. Pixel contrast uses the critics' luminance calculation. A strip press chooses the nearest block centre even when the pointer is over empty row space.

Two phone additions are beyond merely changing the dim/shrink constants. tlStop fits the date track to its viewport on arrival at a stop, and releases that fit away from stops. At 412x915, its width changes from 662.4 to 276 px; at 390x844, from 609.6 to 254 px. That arrival-only date fit changes neither camera scale nor camera position at any of the twelve phone stops. It makes the other stops reachable inside the clipped strip. Quiet dragging keeps its existing scale until release.

The card also previously covered the strip. tripCardPlace reserves an extra 44 px above the bottom controls. This lifts every phone card, its shield and the landing camera by 44 px, with unchanged scale and horizontal camera translation. This additional framing change was needed for the agreed year-pixel and press checks: making covered ink brighter cannot expose it, and a clipped offscreen block cannot accept the required press. Overview, X, end and explore camera framing remain unchanged.

Camera coordinates below use screen = world * s + (tx, ty). Reference/build pictures are linked for every stop. The separate A2-fit-before-ID / A2-fit-after-ID pictures isolate the date-width fit; their camera tuples are identical.

| Phone / stop | Reference (s, tx, ty) | Build (s, tx, ty) | Pictures |
| --- | --- | --- | --- |
| 412x915 / laurier | (2.2230, -145.2340, 29.7410) | (2.2230, -145.2340, -14.2590) | [reference](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork1/pics/A2-laurier-map-412x915x1-reference.png) / [build](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork1/pics/A2-laurier-map-412x915x1-build.png) |
| 412x915 / hmc1 | (2.2230, -798.7960, -99.9630) | (2.2230, -798.7960, -143.9630) | [reference](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork1/pics/A2-hmc1-map-412x915x1-reference.png) / [build](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork1/pics/A2-hmc1-map-412x915x1-build.png) |
| 412x915 / mohawk | (2.2230, -127.4500, -326.4930) | (2.2230, -127.4500, -370.4930) | [reference](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork1/pics/A2-mohawk-map-412x915x1-reference.png) / [build](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork1/pics/A2-mohawk-map-412x915x1-build.png) |
| 412x915 / hmc2 | (2.2230, -838.8100, -288.5730) | (2.2230, -838.8100, -332.5730) | [reference](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork1/pics/A2-hmc2-map-412x915x1-reference.png) / [build](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork1/pics/A2-hmc2-map-412x915x1-build.png) |
| 412x915 / interkom | (2.2230, -923.2840, -606.8070) | (2.2230, -923.2840, -650.8070) | [reference](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork1/pics/A2-interkom-map-412x915x1-reference.png) / [build](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork1/pics/A2-interkom-map-412x915x1-build.png) |
| 412x915 / lennard | (2.2230, -536.4820, -1158.3130) | (2.2230, -536.4820, -1202.3130) | [reference](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork1/pics/A2-lennard-map-412x915x1-reference.png) / [build](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork1/pics/A2-lennard-map-412x915x1-build.png) |
| 390x844 / laurier | (2.0943, -135.8994, -13.1187) | (2.0943, -135.8994, -57.1187) | [reference](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork1/pics/A2-laurier-map-390x844x1-reference.png) / [build](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork1/pics/A2-laurier-map-390x844x1-build.png) |
| 390x844 / hmc1 | (2.0943, -751.6236, -136.6451) | (2.0943, -751.6236, -180.6451) | [reference](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork1/pics/A2-hmc1-map-390x844x1-reference.png) / [build](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork1/pics/A2-hmc1-map-390x844x1-build.png) |
| 390x844 / mohawk | (2.0943, -119.1450, -349.0181) | (2.0943, -119.1450, -393.0181) | [reference](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork1/pics/A2-mohawk-map-390x844x1-reference.png) / [build](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork1/pics/A2-mohawk-map-390x844x1-build.png) |
| 390x844 / hmc2 | (2.0943, -789.3210, -316.2461) | (2.0943, -789.3210, -360.2461) | [reference](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork1/pics/A2-hmc2-map-390x844x1-reference.png) / [build](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork1/pics/A2-hmc2-map-390x844x1-build.png) |
| 390x844 / interkom | (2.0943, -868.9044, -614.1455) | (2.0943, -868.9044, -658.1455) | [reference](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork1/pics/A2-interkom-map-390x844x1-reference.png) / [build](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork1/pics/A2-interkom-map-390x844x1-build.png) |
| 390x844 / lennard | (2.0943, -504.4962, -1137.0801) | (2.0943, -504.4962, -1181.0801) | [reference](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork1/pics/A2-lennard-map-390x844x1-reference.png) / [build](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork1/pics/A2-lennard-map-390x844x1-build.png) |

Pictures: A2-ID-*.png, A2-fit-before-ID-*.png and A2-fit-after-ID-*.png. The JSON also records every block box, current-block visibility, contrast, camera and press destination.

### A3 - Legend fade at the X

Words and symbols use 1-xQuiet in their existing writers. The X is 0/hidden at all three specified sizes; explore is 1. Lennard is unchanged in the rest comparisons. Three films contain 360 fixed-clock frame samples each. The largest adjacent opacity changes are 1440x900x1: 0.056000, 1920x950x2: 0.059000, 412x915x1: 0.071686. Pictures: A3-lennard-*, A3-frame*, A3-X-* and A3-explore-*.

### A4 - Footer ink fit

Only the explicit resize fit in footnameMeasure writes the font size and bearing translation. It measures actualBoundingBoxLeft/Right with the computed font and letter spacing, refits twice for hinted glyph bounds, and includes 1.5 px for the bright-ink antialias fringe. Letter positions retain their existing batched read order. The red lens is a child of the shifted line; the existing explore inverse measures that same shifted box. footer.mjs is unchanged.

| Size / DSF | Reference left / right error, CSS px | Build left / right error, CSS px |
| --- | ---: | ---: |
| 1440x900x1 | 10.000 / 0.100 | 0.000 / 0.900 |
| 1920x950x1 | 14.000 / 2.100 | 0.000 / 0.100 |
| 1920x950x2 | 14.000 / 3.100 | 0.500 / 0.600 |
| 390x844x1 | 2.000 / 5.000 | 0.000 / 1.000 |
| 412x915x1 | 2.000 / 5.000 | 1.000 / 1.000 |
| 915x412x1 | 4.000 / 437.000 | 0.000 / 1.000 |

All six build cases meet the 1 CSS px limit at both edges, using the critic's bright-pixel threshold. Pictures: A4-ink-*.png.

### A5 - Short landscape overview

The side columns remain. The overview reserves the bottom control band, the clouds are clipped out of padded column areas, seven numbered markers have separated screen positions and 44 px touch boxes, and the touch picker respects the relocated marker target. The X title sits in the left column. Its sub-line is two short rows at 4 SVG units inside Lennard's coast, below the skyline. The original stop/find scale sT is preserved separately from the new short overview s0, so this overview fit does not change other focus framing. art.mjs is unchanged.

| Short size | Minimum marker gap, px | HMC, again cloud gap, px | Label collisions / caption outside coast |
| --- | ---: | ---: | --- |
| 730x412x1 | 2.1667 | 62.2901 | 0 / no |
| 844x390x1 | 2.1611 | 64.3982 | 0 / no |
| 915x412x1 | 2.1667 | 84.4223 | 0 / no |

No text is clipped. The reference has touching marker boxes and cloud collisions. Portrait overview pin delta is exactly 0. Pictures: A5-entry-*.png.

### A6 - Short landscape explore

exploreResize includes the title's left extent and reserves 150 px below the fit with an 8 px fit margin. Stop names use the existing two-column arrangement, centred at 23% and 76% of screen width, laid out once per resize. The hint is 96 px above the bottom; the bar is at left 24 px, bottom 44 px, clear of the legend. At all three sizes the title is inside the screen, names do not overlap, the hint misses the frame and sits above the bar, and the bar misses the legend. Desktop and portrait explore entries have zero changed pixels in the cross-check. Pictures: A6-entry-*.png.

### A7 - Ravens

Huginn's popup uses the union of both birds as its exclusion box, preferring the side away from Muninn and falling back above on narrow screens. The reel is fitted above both birds and the trunk; its fit is cached at open/resize. Close remains at least 72 x 45 screen px and below the frame. All ten real first/second-press cases pass: neither popup intersects a raven, the reel misses the trunk, and Close is outside with at least 8 px gap. Pictures: A7-press1-* and A7-press2-*.png.

### A8 - Phone compass words

stepsCompass sets the phone-X class on navigation, arrival, resize and drag release. CSS hides the painted text, including the text whose SVG wrappers remain visible. All 540 phone move/build-up samples have zero word opacity/visibility; desktop retains its four words at 1. The reference fails all three phones and passes desktop. Pictures: A8-move-frame*, A8-X-* and A8-build-frame*.png.

### A9 - Sheet Close controls

The top dismiss is hidden when a sheet has its own .reel-close, .pz-x or .hm-close. The focus trap excludes the hidden dismiss. Reveal focuses the internal close where appropriate; hammer retains its existing Start/field focus behavior. At all nine sheet/size cases exactly one visible Close works, and reopening then pressing Escape also works. Standing finds-test focus assertions pass. Back to the trail remains. Pictures: A9-ravens-*, A9-runestone-* and A9-hammer-*.png.

### A10 - Longship popup

Repeated pulls retain the same popup DOM element. Its anchor is the hull path's top, measured at open and followed by the ship's existing surge/bob model. While gliding or moving in explore it returns the cached anchor; no new hull layout read runs during camera motion. There are 183 samples per size, every 50 virtual ms for 3 s after each of the first three pulls. Every one has exactly one popup above opacity .05, the same DOM node, and a tail within 12 px. Maximum gap: 1920x950x1: 7.4424 px, 412x915x1: 7.5084 px. Reference maxima exceed 575 px and it replaces the popup. Pictures: A10-pullN-frameNNN-* and A10-pullN-*.png.

### A11 - Released drag status

The new draft line is Between {a} and {b}. Scrubbing calls the quiet arrival path. At release, the shared normal announcer handles a beat within 0.5; otherwise the status uses the two printed neighbour names. No P snapping is added. Seven date-addressable segments plus a beat endpoint are tested by mouse at 1440x900 and CDP touch at 412x915, on both pages: 32 cases and 416 silent in-drag samples. Every release has the correct line; Next/Back restores its normal line. aria-valuetext still follows the original holdStart logic. Reference segment lines fail, while its four beat cases already pass. Pictures: A11-neighbour-neighbour-* and A11-beat-*.png.

### A12 - Chest focus

findView measures the group and the controls/hint free band once per focus and returns a centred view. All five chests at all five sizes pass before and after opening. The minimum group-base/hint clearance is 81.2504 px (reference minimum -252.3773 px). Every opened body, lid and popup is on screen and above the hint. findhoards.mjs, including its open-lid popup anchor, is byte-identical to the original. Pictures: A12-hoard-ID-focused-* and A12-hoard-ID-*.png.

### A13 - Reduced-motion review switch

The reduced-motion review is absolute and scrolls away. The existing transparent phone-hero rule is unchanged. All six page/size cases pass, with 337 samples at 100 px scroll increments and zero intersections with cards, logos, footer elements or hero text/controls. Every reference case fails. Pictures: A13-scroll0-*, A13-scroll100-*, A13-scroll500-*, A13-scroll1000-* and A13-scroll-*.png.

### A14 - Reduced-motion reader position

mainRememberReader caches the nearest card and top offset during reduced-motion scrolling and after layout. This support cache is necessary because CSS reflow precedes the window resize event; a read only inside that event would already see the new layout. Actual scroll restoration runs once during resize, after JOIN.resize. No new scroll write runs during ordinary reading. All six stops on both pages survive the complete 1440x900 -> 412x915 -> 915x412 -> 844x390 -> 1440x900 chain: 48/48, same nearest card and offset within 2 px unless clamped. join.mjs is unchanged. Pictures: A14-ID-toWIDTH-*.png.

### A15 - Press handle

finds.press(id) returns the ash crown, the first chest for the hoards group, or the existing find point. All 22 desktop/phone handle presses reach the intended find and play/focus its existing interaction. The original place method and findPlace coordinates are unchanged by source comparison; the three standing place anchors still pass. Pictures: A15-ID-*.png.

## Cross-checks

Both pages have paired rest pictures at 1920x950 DSF 2, 412x915 and 390x844, for overview, all six stops, X, end and explore entry: 60 pairs. There are 139 connected changed regions across 48 pairs, totalling 11,786,051 changed device pixels. Every region is attributed in [cross-differences.md](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork1/cross-differences.md) and [cross-differences.json](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork1/cross-differences.json). Zero pixels remain outside the agreed change regions. All six overview pairs and all six explore-entry pairs are identical.

The changed regions are A2's strip/backing at stops and the disclosed 44 px phone card/camera shift; A3's X legend; A8's phone X words; and A4's end name and its resulting footer/rule layout. The timeline backing is 84 px high and is explicitly included. The inventory records every connected region's CSS box and device-pixel count. Portrait overview pins have exactly 0 px displacement. All desktop camera tuples are unchanged; phone stop camera deltas are tabulated above.

The fixture uses the seeded review17t RAF clock. Each rest state starts independently, avoiding earlier stop visits changing later idle clocks. Joined captures wait for the real hero API, seek its public handle to a fixed state, wait for the existing deferred star warm-up, and fix the initial star drift. Presented fixed-clock frames allow decoded rasters to reach the compositor; CSS animations use the same paused phase. One earlier 390x844 joined explore capture differed by 17 one-level RGB pixels even from an unchanged reference repeat. Two independent subsequent reference captures are identical to each other and to the build; the final comparison uses that independently confirmed reference image. No pixel tolerance or image alteration is applied. [Repeat calibration](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork1/raster-repeat.json) retains the earlier discrepancy.

There are 48 find/overlay cases per version at desktop, portrait and short landscape: 39 actual popup/sheet states and nine interactions with no popup type (wayfinder, beacon, mist). Every actual popup/sheet is reached and closes. Popup/sheet/Close/hint bounds are identical outside A7, A9, A10 and A12. The small unnumbered chests use supported keyboard activation for the placement fixture; the short ash cross-check also uses keyboard activation on both versions because the reference crown tap missed. Required real tap/click checks for A7, A9, A12 and A15 remain separate and pass. All six wheel/pinch/swipe cases have identical resulting states and cameras on reference and build. [Reference cross data](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork1/cross-reference.json) | [Build cross data](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork1/cross-build.json)

## New writes and execution paths

| Piece | What is written | When |
| --- | --- | --- |
| A2 track fit | TL.trackW and track width | Load/resize, stop arrival, drag release; not during quiet drag |
| A2 card clearance | Existing card/shield layout and landing-camera data | Existing load/resize card measurement |
| A1/A2/A3 timeline/legend factors | Existing opacity/scale writers | Same existing frame writes; no added layout read |
| A4 ink | Two font-size fits, bearing translate; existing batched letter positions | Explicit footerResize fit on load/resize; later default name measurement does not refit |
| A5 overview | Overview scale/offset, short labels and --mx/--my marker offsets | Load/resize; relocated-marker guard is in the existing pointerdown handler |
| A6 explore | Bounds, view, fit and column positions | Load/resize; existing frame application reads the cached values |
| A7 raven popup/reel | Cached exclusion box, reel fit/y | Popup/sheet open and resize |
| A8 compass | jm-phone-x class | Navigation target, arrival, resize, drag end |
| A9 Close/focus | Dismiss hidden state, trap membership, focus | Sheet open/close and its one inert-to-live transition while stationary |
| A10 ship popup | One popup at first pull; cached hull anchor follows pose | Open/pull; anchor updates only while stationary, guarded by !gliding and !exploreMoving |
| A11 status | Released SC.say and normal announcement state | Drag end; silent during movement |
| A12 chest | Focus-view tuple | Once per focus |
| A13 switch | Static reduced-motion CSS positioning | CSS layout |
| A14 reader | Cached nearest card/offset; one restored scroll position | RM scroll cache and resize; restore once after joined layout |
| A15 handle | Returned point only | Explicit handle query |

No new work was added to the moving-camera frame path. The shared mainFrameSteps function and the six L-guard sections glidePrep, glideEval, pathWalk, tripRasters, tripLiveFrame and tripApply are byte-identical. All original explanatory comments are retained. The 37 source/budget audits pass. art.mjs, footer.mjs, join.mjs, findhoards.mjs, join.css and generated joined.html match their backups. Hero copy, Diploma B content and Preview only | Depth remain untouched. [Source audit](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork1/source-audit.json)

## Standing tests and packing

Ran the unchanged bash S/p56/tests26.sh, all 12 exit 0, including all eight cloud-loader tests. The loader only rewrites the executable/output paths; its artifacts are in the now-authorized S/p43/runs/. Each test ran serially with its supplied 900 or 1500 second timeout; the suite also had an outer timeout. New test/probe files ran serially with timeouts of at least 900 seconds. Tests contain no performance timing measurements.

| Test | Exit |
| --- | ---: |
| finds | 0 |
| explore | 0 |
| steps | 0 |
| check | 0 |
| comb-r-compass | 0 |
| comb-s-raster | 0 |
| comb-s-idle | 0 |
| comb-t-words | 0 |
| comb-t-legend | 0 |
| comb-t-ash | 0 |
| comb-t-beacon | 0 |
| comb-t-spatial | 0 |

[Final standing summary](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork1/tests26-summary-final.txt) | [check output](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/p56/t26/check.out)

finds-test stopped on trip.mjs after the authorized changes; only its source pin and dated explanatory comments were updated (final trip digest 1123299005). The data pin reflects only the new draft status line. All other standing assertions are unchanged. tools/check.mjs changes only the three budget values and dated notes.

Dist was generated only with node tools/pack.mjs && node tools/pack-joined.mjs. joined.html was rewritten with the original bytes. node tools/check.mjs exits 0.

## Gzip budgets

| Bundle | Reference KB | Build KB | Old limit KB | New limit KB | Limit increase KB |
| --- | ---: | ---: | ---: | ---: | ---: |
| runtime | 240.120117 | 243.122070 | 240.13 | 243.13 | 3.00 |
| standalone | 352.952148 | 355.844727 | 353.12 | 356.12 | 3.00 |
| joined | 600.506836 | 603.439453 | 601.11 | 604.11 | 3.00 |

All three limits rise by exactly 3 KB, each with a 2026-12-03 note. Runtime is below 243.13 KB; both packed pages fit.

## Files and omissions

Changed runtime files: data.mjs, explore.mjs, findcreatures.mjs, findkit.mjs, finds.mjs, footname.mjs, main.mjs, map.css, steps.mjs, timeline.mjs, trip.mjs. Also changed only the authorized budget/pin lines and notes in tools/check.mjs and tools/finds-test.mjs; added tools/crit37-test.mjs and this report; regenerated the two dist pages through the pack pair. Other new artifacts are confined to fork1/, with standing-test artifacts in the explicitly authorized folders.

No A1-A15 item or standing test was left out. The brief's explicitly deferred round-2 topics (H6/H7 films, fog/comet/pyre investigation and the notes for Dan) are not additional fixes in this round. No git, network, installation or agents were used. Nothing was deleted.

Picture folder: /tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork1/pics. Use the curated index for final captures; earlier diagnostic captures remain in the folder for the requested later cleanup.

## Hand review fixes

2026-12-03. This appendix covers only the three overlaps found by hand in the completed round-1 build. Its before reference is that reviewed build, saved byte-for-byte in fork2/ref; it is not the original Preview 37 reference used above. Runtime source backups are in fork2/start. The original round-1 report remains above.

[Paired picture index](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/index.html) | [Complete before measurements](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/before-final.json) | [Complete after measurements](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/build-final.json) | [Measurement summary](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/metrics.json)

### A5: cloud ink across HMC Connections

The cloud really crossed the lower half of the label. The cause was #sky's display: contents: it has no CSS box, so the browser ignored its clip-path. The old check intersected a nominal SVG group box with that declared clip anyway, and sampled one instant. It therefore measured a clipped cloud the browser did not draw that way.

The short-overview rule in map.css now gives #sky a positioned box and cuts out both complete side-column label bands with clearance. It preserves the sky's existing paint level and pointer behavior. The rule excludes focused scenes; desktop and portrait rules are unchanged. This fixes the clipping cause for all drifting children rather than moving a single cloud away at one instant.

The extended check uses individual cloud path screen boxes including stroke, follows ancestor visibility, and applies only clips that the browser can actually paint. It also accounts for the separate SVG mist and canvas deck/mist drawing surfaces. It samples every 500 ms from 0 through 90,000 ms, covering every configured 50-90 second drift period. Both pages, motion and reduced motion, run at 915x412, 844x390 and 730x412: 12 cases and 2,172 snapshots per build. There are 66 cloud paths across the SVG layers; no active canvas cloud reaches the overview in these samples. The fixed exclusion bands also keep the label clearance independent of drift phase between samples.

Before: 6/12 pass (the six motion cases fail; reduced motion already passed). After: 12/12 pass. Minimum painted-cloud clearance changes from 0.00 px to 25.03 px, against 8 px required. Reduced motion has no visible cloud ink.

| Size | Map before | Map after | Joined before | Joined after |
| --- | --- | --- | --- | --- |
| 915x412, DSF 1 | [before](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A5-motion-start-map-915x412x1-before.png) | [build](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A5-motion-start-map-915x412x1-build.png) | [before](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A5-motion-start-joined-915x412x1-before.png) | [build](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A5-motion-start-joined-915x412x1-build.png) |
| 844x390, DSF 1 | [before](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A5-motion-start-map-844x390x1-before.png) | [build](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A5-motion-start-map-844x390x1-build.png) | [before](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A5-motion-start-joined-844x390x1-before.png) | [build](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A5-motion-start-joined-844x390x1-build.png) |
| 730x412, DSF 1 | [before](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A5-motion-start-map-730x412x1-before.png) | [build](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A5-motion-start-map-730x412x1-build.png) | [before](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A5-motion-start-joined-730x412x1-before.png) | [build](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A5-motion-start-joined-730x412x1-build.png) |

The index also pairs both pages in reduced motion and at 30 and 90 seconds.

### A7: Muninn's reel and Close across Huginn's words

The previous check compared each popup to the birds and its own Close. It did not compare all concurrently visible popups, Close against the other popup, the entire tree, or the free band. Growing the reel from the gift could also cross a bird before reaching its final placement.

findkit.mjs now includes the tree in Huginn's avoidance box and prefers below the tree on phones, keeping its thought clear of the reel above. Desktop and short landscape favor Huginn on the left. findcreatures.mjs caches the reel's fit and clear destination at opening and resize: above the tree on portrait/desktop, to its right in short landscape, within the controls' free band. The reel grows at that clear destination. findSheetFrame accepts the cached horizontal destination through its existing transform writer; other sheets keep their existing default. Huginn's original node and ordinary outgoing animation remain; there is no replacement copy.

The new check uses real mouse clicks or CDP taps, both presses, both pages, all eight size/DSF combinations below. It samples every 100 ms for 6 seconds after each press. On press two it holds the outgoing Huginn node's existing Web Animation at its first visible frame, deliberately retaining the simultaneous state in the reviewed picture while the reel completes its growth. It compares every visible popup pair, each Close against every popup and each drawing, the whole tree, and the free band below the review/top controls and above the timeline/bar with 8 px margins. It also verifies Huginn's node identity.

Before: 16/32 pass; every second-press case fails. After: 32/32 pass across 1,952 snapshots. The minimum popup-pair gap changes from 0.00 to 142.77 px (8 required). The minimum Close-to-any-popup gap changes from 0.00 to 0.56 px during growth, and is at least 8.99 px when settled. The minimum popup/Close-to-raven-or-tree gap is 8.93 px; no element leaves the free band.

| Size | Map before | Map after | Joined before | Joined after |
| --- | --- | --- | --- | --- |
| 1920x950, DSF 1 | [before](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A7-press2-4800-map-1920x950x1-before.png) | [build](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A7-press2-4800-map-1920x950x1-build.png) | [before](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A7-press2-4800-joined-1920x950x1-before.png) | [build](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A7-press2-4800-joined-1920x950x1-build.png) |
| 1920x950, DSF 2 | [before](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A7-press2-4800-map-1920x950x2-before.png) | [build](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A7-press2-4800-map-1920x950x2-build.png) | [before](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A7-press2-4800-joined-1920x950x2-before.png) | [build](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A7-press2-4800-joined-1920x950x2-build.png) |
| 1440x900, DSF 1 | [before](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A7-press2-4800-map-1440x900x1-before.png) | [build](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A7-press2-4800-map-1440x900x1-build.png) | [before](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A7-press2-4800-joined-1440x900x1-before.png) | [build](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A7-press2-4800-joined-1440x900x1-build.png) |
| 412x915, DSF 1 | [before](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A7-press2-4800-map-412x915x1-before.png) | [build](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A7-press2-4800-map-412x915x1-build.png) | [before](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A7-press2-4800-joined-412x915x1-before.png) | [build](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A7-press2-4800-joined-412x915x1-build.png) |
| 390x844, DSF 1 | [before](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A7-press2-4800-map-390x844x1-before.png) | [build](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A7-press2-4800-map-390x844x1-build.png) | [before](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A7-press2-4800-joined-390x844x1-before.png) | [build](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A7-press2-4800-joined-390x844x1-build.png) |
| 915x412, DSF 1 | [before](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A7-press2-4800-map-915x412x1-before.png) | [build](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A7-press2-4800-map-915x412x1-build.png) | [before](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A7-press2-4800-joined-915x412x1-before.png) | [build](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A7-press2-4800-joined-915x412x1-build.png) |
| 844x390, DSF 1 | [before](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A7-press2-4800-map-844x390x1-before.png) | [build](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A7-press2-4800-map-844x390x1-build.png) | [before](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A7-press2-4800-joined-844x390x1-before.png) | [build](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A7-press2-4800-joined-844x390x1-build.png) |
| 730x412, DSF 1 | [before](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A7-press2-4800-map-730x412x1-before.png) | [build](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A7-press2-4800-map-730x412x1-build.png) | [before](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A7-press2-4800-joined-730x412x1-before.png) | [build](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A7-press2-4800-joined-730x412x1-build.png) |

The index includes both presses, first visibility, 4.8 seconds and 6 seconds.

### A10: the popup across the longship's sail and hull

The old check enforced one popup and a tail near the hull, exactly as the original agreement asked. A tail can satisfy that while the popup covers the rest of the ship. It never checked the complete drawing's box or border clearance.

findkit.mjs now caches the ship's painted path/circle elements at opening, including the sail, mast, hull, shields, oars, and the optional lamp and pennant. It excludes the transparent interaction target and the separate water stroke. At rest its existing anchor callback refreshes their union from the current idle pose; those layout reads are guarded off while either camera-moving flag is set. The existing projection and popup writer use that complete box, an 8 px anchor gap and a 16 px horizontal edge reserve for the opening overshoot. The popup prefers above the mast, then beside the ship when needed. At every named size it fits above the mast, so no below-ship fallback is used. The same popup element survives all pulls and follows the ship.

The extended check measures the drawn paths/circles individually, including stroke and the mast's top. Both pages run three real pulls at 1920x950, 412x915, 390x844 and 844x390. Each pull is sampled every 50 ms for 3 seconds, inclusive. An additional test-only lit-beacon fixture plus three rapid real pulls exposes the optional lamp/pennant and repeats the same film. The total is 1,952 snapshots per build. Each sample requires exactly one popup above opacity 0.05, the same DOM node, at least 4 px border-box clearance from the whole ship, its tail tip within 12 px, and its border inside the free band. The region's own SVG words are measured separately and overlap is rejected wherever a clear placement exists.

Before: 0/8 pass. After: 8/8 pass. Minimum border-to-ship gap changes from 0.00 to 8.42 px; maximum tail distance is 9.97 px. All 1,952 samples retain exactly one popup and the same node, with no free-band failure. Up to 21 drawn ship parts are measured when optional parts show. There are 0 overlaps with the region's words and no size where an unavoidable overlap must be accepted.

| Size | Map before | Map after | Joined before | Joined after |
| --- | --- | --- | --- | --- |
| 1920x950, DSF 1 | [before](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A10-pull2-3000-map-1920x950x1-before.png) | [build](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A10-pull2-3000-map-1920x950x1-build.png) | [before](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A10-pull2-3000-joined-1920x950x1-before.png) | [build](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A10-pull2-3000-joined-1920x950x1-build.png) |
| 412x915, DSF 1 | [before](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A10-pull2-3000-map-412x915x1-before.png) | [build](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A10-pull2-3000-map-412x915x1-build.png) | [before](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A10-pull2-3000-joined-412x915x1-before.png) | [build](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A10-pull2-3000-joined-412x915x1-build.png) |
| 390x844, DSF 1 | [before](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A10-pull2-3000-map-390x844x1-before.png) | [build](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A10-pull2-3000-map-390x844x1-build.png) | [before](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A10-pull2-3000-joined-390x844x1-before.png) | [build](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A10-pull2-3000-joined-390x844x1-build.png) |
| 844x390, DSF 1 | [before](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A10-pull2-3000-map-844x390x1-before.png) | [build](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A10-pull2-3000-map-844x390x1-build.png) | [before](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A10-pull2-3000-joined-844x390x1-before.png) | [build](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A10-pull2-3000-joined-844x390x1-build.png) |

The index includes all three pulls at 0, 0.5 and 3 seconds, plus the optional-parts film.

### Extended checks and cross-checks

The corrected extended checks pass 22/52 on the saved reviewed build and 52/52 on the final build. Each of A5, A7 and A10 has demonstrated failures before the fix. Both complete results have zero page errors. tools/crit37-test.mjs calls fork2/hand-checks.mjs for these extended checks; LEGACY=1 retains the earlier agreement checks. The original A5/A6 checks now cover both pages.

The original A5/A6/A7/A9 regression run passes 31/31. A5 and A6 were also repeated on the final packed bytes: 12/12 pass. The full new A7/A10 checks were repeated after the final pack: 40/40 pass. All label boxes and controls outside these three fixes retain their previous placement.

The isolated overlay sweep opened and closed all 39 popup/sheet states (13 states at 1920x950, 412x915 and 844x390) on both the saved build and final build. Its nine additional non-popup interactions also completed: 48/48 states per version, no errors or unclosed state. All popup, sheet, Close, hint and visible-popup boxes outside ravens, ravens-reel and longship are exactly equal. Only those three intended placements differ. The extended A7/A10 tests above cover both dist pages as well.

The 1920x950 DSF 2 picture cross-check has 20 before/after pairs: overview, six stops, X, end and explore entry on both pages. Every camera matches. There are 0 changed device pixels and zero channel difference in every pair; no regression region or mask is needed. The three popup fixes have no open content in these closed-popup states, and the cloud rule only applies to short landscape. [Full cross-check measurements](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/cross-checks.json) | [Cross-check table](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/cross-checks.md) | [Rest picture pairs](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/index.html#A0-rest)

The first joined-overview capture differed at four device pixels, with maximum channel delta 2, along the go buttons' lower edge (device box 1634,1715 to 2139,1717). The unchanged new build's independent recapture differs by those same four pixels from its own first capture and exactly matches the original reference plus both additional independent reference captures. The other 19 picture pairs matched on their first capture. The curated joined-overview pair uses before-control2 and build-control1 and matches exactly without masks or pixel exclusions. No product code was changed for this native raster variation. The initial pictures, JSON and complete repeat matrix are retained. [Initial four-pixel comparison](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/cross-checks-first.json) | [Independent repeat matrix](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/rest-repeat.json) | [Initial before picture](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A0-initial-rest-map-joined-1920x950x2-before.png) | [Initial after picture](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/pics/A0-initial-rest-map-joined-1920x950x2-build.png)

During development I corrected a test-reader bug: passing visible directly to Array.filter let its index become the opacity threshold. The final measurements use an explicit predicate and rerun both the saved build and the fixes. Earlier diagnostic JSON files remain in fork2 but are not the final result sources; before-final.json and build-final.json name the exact corrected runs used above.

### Source limits and event paths

Only map.css, findcreatures.mjs and findkit.mjs change in the runtime for this hand review. The CSS clip is declarative at the existing short-overview state. The new raven fit/anchor assignments run on press and resize; popup drawing bounds are cached at opening. The generalized sheet destination replaces the existing transform's horizontal target with the cached value. Longship bounds update only at rest through its existing popup anchor callback, with no new moving-camera DOM read or frame writer. The six L-guard sections, all of trip.mjs, the shared main frame loop, the idle raster/style paths and historical findPlace coordinates are byte-identical to the saved reviewed build. Every original explanatory comment is retained and the new layout pieces have why comments.

All 73 source/budget audits pass. Hero copy, Preview only | Depth, Diploma B, art.mjs, footer.mjs, join.mjs, findhoards.mjs, join.css and generated joined.html remain unchanged. [Source and budget audit](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/source-audit.json)

### Standing tests, packing and budgets

The final pack used node tools/pack.mjs && node tools/pack-joined.mjs. Both dist pages were generated only by that pair. The unchanged bash S/p56/tests26.sh ran serially, all 12 tests exited 0, including all eight cloud-loader tests. Each test file had at least a 900 second timeout; the suite had an outer timeout. The separate final node tools/check.mjs also exits 0. No new performance timing measurements were made; frame timestamps above are fixed-clock sample positions.

| Test | Exit |
| --- | ---: |
| finds | 0 |
| explore | 0 |
| steps | 0 |
| check | 0 |
| comb-r-compass | 0 |
| comb-s-raster | 0 |
| comb-s-idle | 0 |
| comb-t-words | 0 |
| comb-t-legend | 0 |
| comb-t-ash | 0 |
| comb-t-beacon | 0 |
| comb-t-spatial | 0 |

[Final standing summary](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/tests26-summary-final.txt) | [Final check output](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork2/check-min-budget.log)

| Gzip bundle | Before KB | After KB | Old limit KB | New limit KB | Limit increase KB |
| --- | ---: | ---: | ---: | ---: | ---: |
| runtime | 243.122070 | 243.533203 | 243.13 | 243.54 | 0.41 |
| standalone | 355.844727 | 356.261719 | 356.12 | 356.27 | 0.15 |
| joined | 603.439453 | 603.866211 | 604.11 | 604.11 | 0.00 |

The runtime and standalone limits rise by only 0.41 KB and 0.15 KB; the joined limit is unchanged. Both increases have a 2026-12-03, CRIT37-R1 hand review note, and the note also records the retained joined limit. Every delivered bundle fits. tools/check.mjs changes only those budget lines and dated notes. tools/finds-test.mjs is unchanged in this hand-review task; no source pin needed updating.

No requested overlap fix, check, size, page, motion mode, picture set or standing test was left out. No git, network, installation, agents or deletion was used. New run artifacts and the paired picture index are confined to fork2/, apart from the explicitly authorized standing-test output folders.

## Hand review fixes, second pass

2026-12-03. A7 is fixed and verified. A5's runtime fix is left out under the allowed-file rule: its existing alpha writer, per-cloud projection and sway live in depth.mjs, which the writable-file list excludes. I requested scoped permission to edit that file and received no authorization during this pass. The user rule says, "If a rule stops you, leave that part out and say so in the report." I kept the cloud runtime and clip unchanged; removing the clip without the exclusion decision would restore the text overlaps. The new A5 check deliberately remains failing. A10 and Huginn's placements are unchanged.

Before pages are the reviewed first hand-review build, saved byte-for-byte in fork3/ref. Runtime, tooling and report backups are in fork3/start. All new run files and pictures for this pass are in fork3/.

[Picture index, including exact zoomed crops](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork3/pics/index.html) | [Final before results](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork3/before-final.json) | [Final after results](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork3/build-final.json) | [Numbers and scale table](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork3/metrics.json)

### A5: straight band edges cut the clouds

The clip made the label distance pass by deleting parts of clouds. A cloud that crossed y=314 on the left or y=268 on the right retained a bracket-shaped lower outline. The previous check measured those clipped fragments against stop labels; it never required an entire cloud and omitted the title, legend, found count and X sub-line from that comparison.

The extended A5 check now includes every stop name and sub-line, the complete title block, all legend rows, and the found count. It checks individual SVG path screen boxes including stroke, the separate SVG mist layer, and every active canvas deck/mist sprite. Every 500 ms over 90 seconds it rejects any clip-path or mask on a cloud's ancestor chain, and requires the visible path's ink box to remain whole relative to its unclipped drawing. The old clipped-fragment clearance calculation remains separately visible in the result.

Before and after both fail the new A5 check: 0/12 and 0/12. The no-clip rule passes 0/12 before and 0/12 after. Whole-ink cases pass 6/12 before and 6/12 after; the six reduced-motion cases have no visible cloud ink. The complete-text clearance check passes 6/12 before and 6/12 after, with minimum 0.00 px. Each version has 2,172 fixed-clock snapshots. There is no claim that A5 is fixed.

| Short size | Clouds hidden by this pass | Clouds moved by this pass | Left band before / after | Right band before / after |
| --- | ---: | ---: | --- | --- |
| 915x412x1 | 0 | 0 | [before](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork3/pics/A5-zoom-left-start-map-915x412x1-before.png) / [after](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork3/pics/A5-zoom-left-start-map-915x412x1-build.png) | [before](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork3/pics/A5-zoom-right-30000-map-915x412x1-before.png) / [after](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork3/pics/A5-zoom-right-30000-map-915x412x1-build.png) |
| 844x390x1 | 0 | 0 | [before](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork3/pics/A5-zoom-left-start-map-844x390x1-before.png) / [after](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork3/pics/A5-zoom-left-start-map-844x390x1-build.png) | [before](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork3/pics/A5-zoom-right-30000-map-844x390x1-before.png) / [after](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork3/pics/A5-zoom-right-30000-map-844x390x1-build.png) |
| 730x412x1 | 0 | 0 | [before](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork3/pics/A5-zoom-left-start-map-730x412x1-before.png) / [after](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork3/pics/A5-zoom-left-start-map-730x412x1-build.png) | [before](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork3/pics/A5-zoom-right-30000-map-730x412x1-before.png) / [after](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork3/pics/A5-zoom-right-30000-map-730x412x1-build.png) |

The index pairs both pages, motion and reduced motion, at 0, 30 and 90 seconds. Exact nearest-neighbor 3x crops at both old band edges show the unresolved cuts at every requested short size, on both pages, at 0 and 30 seconds. [Crop source rectangles](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork3/crops.json)

### A7: restore the reel's Preview 37 scale

The previous fit used the height left above the tree with fixed reserves of 80 and 96 px. It made the reel fit by shrinking its lettering, and the old placement check had no scale floor. Its Close test only required a positive gap during growth, so a gap under 1 px passed.

findcreatures.mjs now uses Preview 37's exact fit formula: min(1, (min(viewport width, viewport height) - kit.sheet.edge) / raven.reel.iris). With the current data this is min(1, (min(w,h)-24)/440). Placement chooses above the tree when the full reel and Close fit; otherwise it uses the right side, away from Huginn. This gives above-tree placement on both portrait phones and right-side placement on desktop and all three short sizes. The 62 px placement reserve is the actual 9 px Close gap, 45 px Close and 8 px drawing clearance; it does not reduce the scale. No raven camera or Huginn anchor changes.

findkit.mjs reuses the existing sheet scale calculation for the reel's inverse unit during growth and closing. This keeps Close at its rest screen size and roughly 9 px clear of the player throughout the animation. It updates that existing style property only while both camera-moving flags are false. The reel seeds its unit during creation, before the first animation callback, and restores the target fit at close so a subsequent sheet inherits its normal starting unit. Other sheet owners retain the original unit rule. There is one player and one Close element per opening; no replacement copy is introduced.

The full extended A7 check passes 16/32 before and 32/32 after, both pages, both presses, all eight sizes/DSF cases. The scale floor alone passes 4/16 reel states before and 16/16 after. The minimum Close-to-any-popup gap changes from 0.54 to 8.99 px, against 4 px during growth and 8 px when settled. The minimum popup-pair gap is 98.77 px after (8 required); the minimum popup/Close-to-raven-or-tree gap is 0.93 px. No element leaves the 8 px free-band margins. Each main run has 1,968 snapshots including the exact insertion states.

The 100 ms film alone missed the exact insertion frame before the first animation callback: the intermediate build's Close gap was 0.54 px there. The new observer reads every player insertion immediately after its DOM is created. It passes 0/16 before and 16/16 after, with minimum insertion gap 0.54 px before and 9.00 px after. A separate one-fixed-frame-at-a-time probe stops at k=0 and confirms 0.54 px before, 9.00 px after. Both first-frame images and the intermediate evidence are retained. [Before first paint](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork3/first-paint-before.json) | [After first paint](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork3/first-paint-build.json) | [Intermediate missed insertion](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork3/first-paint-intermediate.json)

| Size | Preview 37 floor | Before map | After map | Before joined | After joined | Reel crop before / after |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| 1920x950x1 | 1.000 | 0.754 | 1.000 | 0.754 | 1.000 | [before](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork3/pics/A7-zoom-reel-map-1920x950x1-before.png) / [after](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork3/pics/A7-zoom-reel-map-1920x950x1-build.png) |
| 1920x950x2 | 1.000 | 0.754 | 1.000 | 0.754 | 1.000 | [before](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork3/pics/A7-zoom-reel-map-1920x950x2-before.png) / [after](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork3/pics/A7-zoom-reel-map-1920x950x2-build.png) |
| 1440x900x1 | 1.000 | 0.693 | 1.000 | 0.693 | 1.000 | [before](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork3/pics/A7-zoom-reel-map-1440x900x1-before.png) / [after](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork3/pics/A7-zoom-reel-map-1440x900x1-build.png) |
| 412x915x1 | 0.882 | 0.969 | 0.882 | 0.969 | 0.882 | [before](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork3/pics/A7-zoom-reel-map-412x915x1-before.png) / [after](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork3/pics/A7-zoom-reel-map-412x915x1-build.png) |
| 390x844x1 | 0.832 | 0.848 | 0.832 | 0.848 | 0.832 | [before](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork3/pics/A7-zoom-reel-map-390x844x1-before.png) / [after](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork3/pics/A7-zoom-reel-map-390x844x1-build.png) |
| 915x412x1 | 0.882 | 0.760 | 0.882 | 0.760 | 0.882 | [before](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork3/pics/A7-zoom-reel-map-915x412x1-before.png) / [after](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork3/pics/A7-zoom-reel-map-915x412x1-build.png) |
| 844x390x1 | 0.832 | 0.671 | 0.832 | 0.671 | 0.832 | [before](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork3/pics/A7-zoom-reel-map-844x390x1-before.png) / [after](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork3/pics/A7-zoom-reel-map-844x390x1-build.png) |
| 730x412x1 | 0.882 | 0.760 | 0.882 | 0.760 | 0.882 | [before](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork3/pics/A7-zoom-reel-map-730x412x1-before.png) / [after](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork3/pics/A7-zoom-reel-map-730x412x1-build.png) |

The index pairs both presses at first visibility, 4.8 and 6 seconds on both pages, and gives 2x crops of the complete player and Close at every size. The measured player width divided by its layout width is the same measure as Claude's reel.cjs; the Preview floor formula is copied from the frozen Preview 37 source. The original 9.5 px desktop kicker is restored to 9.5 px shown size.

The narrowest 730x412 side placement also ran for 9 seconds after each press, through the full reel and closing, on both pages. It passes 2/4 before and 4/4 after. Its minimum drawing gap is 1.03 px and minimum Close gap 8.99 px. [Full-length narrow-side film](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork3/build-results-7-late.json)

The first fast fixed-RAF film sampled the native bar fade at inconsistent phases: it advanced simulated time faster than the stylesheet transition. The final paired A7 runs use the critics' fixed clock with render=true, presenting every frame so native control fades and the fixed-RAF player growth are read in the same displayed sequence. Outgoing Huginn's original Web Animation is still held at its first visible frame to test the worst concurrent state. The final result files name these presented-frame runs; the earlier diagnostic files remain in fork3.

### Other checks and source limits

Overall, the new extended checks pass 24/52 before and 40/52 after. All 12 remaining failures are the explicitly omitted A5 runtime fix. The longship passes 8/8 on both versions: three pulls at each requested size on both pages, 50 ms samples for 3 seconds after each pull, plus the lamp/pennant stress fixture. Both versions keep exactly one popup and the same node, minimum ship clearance 8.42 px, maximum tail distance 9.97 px, and zero word overlaps or free-band failures. showPop and placePop are byte-identical to this pass's backup, preserving A10's Preview 37 size and Huginn's placement.

The original A5, A6, A7 and A9 checks pass 31/31 on the delivered build. The 39 isolated popup/sheet states, plus nine non-popup interactions, all open and close on both the saved build and delivered build: 48/48 per version, zero errors or unclosed state. The only expected overlay geometry change is Muninn's reel; all Huginn, longship, other popup, sheet, Close and hint boxes match exactly.

The 1920x950 DSF 2 cross-check has 20 before/after rest pairs: overview, six stops, X, end and explore entry on both pages. There are 0 changed device pixels outside these fixes; every camera matches. A separate portrait/desktop overview cross-check at 1920x950 DSF 1 and 2, 1440x900, 412x915 and 390x844 on both pages has 10 pairs and 0 changed pixels. These prove cloud pixels outside short landscape remain unchanged. No mask or pixel exclusion is used. [Rest and overlay comparison](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork3/cross-checks.json) | [Portrait/desktop cloud comparison](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork3/cloud-cross.json)

The first picture batch had two different DSF 2 rest views and seven different portrait/desktop overview views. The initial results and pictures are preserved. The rest fixture now waits for pending animation-end callbacks before a second animation freeze: goReveal's callback can create goGlow after the first animation list was read. It then awaits the paused animations' ready state before taking the picture. This is a test-fixture correction only; no runtime source changed. The recaptured comparisons above include every pixel without masks or excluded regions.

| Initial view | Changed pixels | Maximum channel difference | Device-pixel difference box |
| --- | ---: | ---: | --- |
| journey-map.html x 1920x950x2 | 4 | 2 | [1634, 1715, 2139, 1717] |
| journey-joined.html interkom 1920x950x2 | 4616 | 35 | [499, 0, 3745, 1795] |
| journey-map.html overview [1920, 950, 1] | 7917 | 12 | [864, 826, 1112, 890] |
| journey-joined.html overview [1920, 950, 1] | 7256 | 16 | [873, 836, 1065, 880] |
| journey-map.html overview [1440, 900, 1] | 7377 | 8 | [577, 777, 871, 839] |
| journey-joined.html overview [1440, 900, 1] | 6490 | 16 | [633, 786, 807, 830] |
| journey-map.html overview [412, 915, 1] | 4373 | 12 | [41, 863, 412, 915] |
| journey-map.html overview [390, 844, 1] | 4163 | 12 | [41, 792, 390, 844] |
| journey-joined.html overview [390, 844, 1] | 12398 | 113 | [37, 792, 390, 844] |

[Initial rest comparison and preserved pictures](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork3/cross-checks-initial.json) | [Initial cloud-grid comparison and preserved pictures](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork3/cloud-cross-initial.json)

A second batch matched the joined Interkom view, but the map X retained four button-edge pixels and the cloud grid still showed variable button composites. The 390x844 joined diagnostic records opacity 0 on both versions, with no button animation on one and a paused goGlow/goSweep at progress 0 on the other. The final fixture puts the visible Next button in the same focused, paused first-shine state on both versions and presents twelve further fixed frames so the compositor commits that state. It uses the application's normal animation class and Web Animations pause/seek; it does not hide or mask any region. The final full rest grid and cloud grid use this common control state; every pixel is compared on both versions. All earlier image stages and their numeric differences remain available. [Before animation diagnostic](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork3/go-diagnostic-before.json) | [After animation diagnostic](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork3/go-diagnostic-build.json) | [Intermediate rest result](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork3/cross-checks-settled.json) | [Intermediate cloud-grid result](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork3/cloud-cross-settled.json) | [X reference capture](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork3/rest-normalized-before.json) | [X build capture](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork3/rest-normalized-build.json)

All 75 source/budget audits pass. Only findcreatures.mjs and findkit.mjs change in this pass's runtime. Main's shared frame loop, the six L-guard sections, all lag paths, the idle raster/style paths and historical place coordinates are byte-identical. The new fit reads and position assignments run on reel open and resize; the inverse unit updates through the existing property writer only during idle sheet animation. There is no new moving-camera DOM read or writer. map.css and depth.mjs are byte-identical to their backups, as are art.mjs, footer.mjs, join.mjs, findhoards.mjs, join.css and generated joined.html. Hero copy, Preview only | Depth and Diploma B are untouched. All original explanatory comments are retained and each new piece has a why comment. [Source audit](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork3/source-audit.json)

### Standing tests, pack and gzip limits

Dist was generated only by node tools/pack.mjs && node tools/pack-joined.mjs. The unchanged bash S/p56/tests26.sh ran all 12 tests serially; all exited 0, including every cloud-loader test. Each test file had at least a 900 second timeout, and the suite also had an outer timeout. The separate final node tools/check.mjs exits 0. No performance timing measurements were added; millisecond values in films select fixed-clock frames.

| Test | Exit |
| --- | ---: |
| finds | 0 |
| explore | 0 |
| steps | 0 |
| check | 0 |
| comb-r-compass | 0 |
| comb-s-raster | 0 |
| comb-s-idle | 0 |
| comb-t-words | 0 |
| comb-t-legend | 0 |
| comb-t-ash | 0 |
| comb-t-beacon | 0 |
| comb-t-spatial | 0 |

[Standing summary](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork3/tests26-summary-final.txt) | [Final check output](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork3/check-delivered.log)

| Gzip bundle | Before KB | After KB | Old limit KB | New limit KB | Increase KB |
| --- | ---: | ---: | ---: | ---: | ---: |
| runtime | 243.533203 | 243.803711 | 243.54 | 243.81 | 0.27 |
| standalone | 356.261719 | 356.524414 | 356.27 | 356.53 | 0.26 |
| joined | 603.866211 | 604.124023 | 604.11 | 604.13 | 0.02 |

The runtime and standalone limits rise, by 0.27 KB and 0.26 KB, both below the allowed 0.30 KB. Joined rises by only 0.02 KB. Each increase has a 2026-12-03, CRIT37-R1 hand review 2 note. tools/check.mjs changes only those budget lines and dated notes. No finds-test pin changes were needed.

A5's runtime exclusion decision and clip removal are the only requested work left out, because depth.mjs is outside the approved writable list. Its new checks, failures, reference, pictures and zooms are included. Nothing was installed, no network or git was used, no agents were started, and nothing was deleted. All new run files are in fork3/, with standing-test outputs only in the already authorized folders.

## Hand review fixes, third pass

2026-12-03. A5 now uses the authorized depth.mjs cloud alpha path. A7 preserves its accepted size and placement, with a small focus shift at the narrowest landscape size. Before is the second-pass build, copied byte-for-byte to fork4/ref before edits. All runtime/tooling/report originals are in fork4/start; new runs and pictures are in fork4/.

[Paired picture index with zoomed crops](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork4/pics/index.html) | [Before/after counts and minima](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork4/metrics.json) | [Reference films](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork4/before-final.json) | [Delivered films](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork4/build-final.json)

### A5: whole clouds beside short columns

The old band clip cut cloud outlines into bracket-shaped slivers. The second pass correctly left the cause in depth.mjs untouched until this pass authorized it. The fix removes both short-layout #sky clip rules, returning it to its existing display: contents behavior (reduced motion retains its existing display: none). Existing explanatory comments are retained, with a new comment identifying the replacement.

I chose conservative whole-set hiding: all 20 drifting sky clouds are suppressed while width is above 640 and height at most 440. This reserves every possible full-sway and maximum pointer-look position, including the overview and explore columns, without a partial cloud, a moved cloud, extra DOM measurements or a new frame callback. It intentionally hides clouds that might individually fit. A per-cloud geometric candidate was over budget; its source and size results remain in fork4/geometry-candidate-depth.mjs and budget-candidates.json. The delivered uniform decision is smaller and stable for the entire short layout. The literal all-layer A5 reference film was rerun; the unchanged raven/ship readers reuse their same reference films, with an identity assertion in collect.py.

The decision runs in depthResize, after tripMeasureLabels has laid out the columns. Every column layout is reached through that resize path. Each cloud stores keep; only the draw opacity argument and VIEW.skyPlan alpha read it. The existing base-alpha visibility flag keeps the shared sky clock ticking for the wolves; hiding a cloud cannot stop their return fade. A hidden cloud stays at alpha zero through Set out, later stops and explore until another resize changes the layout. The raster plan returns no requests for hidden clouds. A changed decision starts a native 500 ms opacity fade on the existing cloud alpha; it has no JavaScript animation callback. Fade-ins interpolate to the live underlying alpha instead of literal opacity one, so a partial cloud cannot snap at the end. The existing visibility writer remains responsible for the settled state. No new DOM read or write runs per frame.

The no-clip/no-mask assertion is literal across all cloud layers, including the interactive mist. Computed CSS includes SVG presentation attributes and tells which mask actually paints. In the short-layout media rule, :has(#mistWipes:empty) bypasses the mist's otherwise-empty white wipe mask. The first wipe child restores the original mask automatically. No new DOM API read or write is introduced, and the mist's drawing and wipe implementation remain unchanged. A zero-radius wipe-child probe confirms none before the first child and the original mask afterward. The provisional sky-only assertion was replaced; no mist exception remains in the delivered entry check.

| Size | Hidden before / after | Moved before / after |
| --- | ---: | ---: |
| 915x412x1 | 0 / 20 | 0 / 0 |
| 844x390x1 | 0 / 20 | 0 / 0 |
| 730x412x1 | 0 / 20 | 0 / 0 |

The complete 500 ms / 90 second films pass 0/12 before and 12/12 after for overview, including reduced motion on both pages. Explore entry passes 0/6 before and 6/6 after on both pages. Each version has 3,258 snapshots. The delivered minimum complete-text clearance across all painted layers is 27.441 px, from the unchanged interactive mist; no drifting sky-cloud ink is visible in short landscape. Every visible cloud layer is free of clips/masks at entry, and every visible drawing is whole, decisions stay unchanged through the full film, and hidden raster requests are 0.

The resize probe checks desktop -> 915x412 -> 844x390 -> 730x412 -> desktop, including explore at 730x412, on both pages. It seeks the native fade to its midpoint and end under the fixed clock. A layout change creates 20 fades of 500 ms; turns between short sizes create none. Midpoint opacity is half the existing alpha, including a test-only 0.4 cloud-alpha state (0.2 at midpoint, 0.4 at finish), and the same short decision persists through pointer-look input and explore. [Resize/fade evidence](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork4/resize-clouds-build.json)

A separate unpaused presented-frame probe found a remaining limitation on resize back to desktop: a late cloud raster can first appear at opacity 1 after the 500 ms resize fade has ended. Both the reference and build fail this extra probe on both pages (0/2 each); first-raster frame indices are identical. The paused/seeked fade probe above verifies interpolation but does not cover raster readiness. I left the first-raster pop unresolved: fixing its reveal would require a raster-ready hook or scheduling change beyond the authorized per-frame alpha lookups and unchanged remainder of depth.mjs. The short layout itself stays fully hidden without pops. [Reference presented-frame resize film](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork4/reveal-film-before.json) | [Build presented-frame resize film](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork4/reveal-film-build.json)

The empty-mask probe fails on all six entries in the intermediate candidate and passes all six after the fix; all three wipe-child restoration cases pass afterward. [Intermediate mask failure](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork4/cloud-smoke-mask-before.json) | [Literal mask and restoration passes](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork4/cloud-smoke-build.json) | [Intermediate partial-alpha fade failure](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork4/resize-clouds-fade-before.json)

The shared-clock regression probe reaches a wolf leg, settles its camera, reverses a tiny progress step and holds under the fixed clock. The intermediate all-hidden alpha flag froze both wolves at opacity 0.595204 after a second. With the draw-only gate, both pages fade to 0, exactly matching the original reference. No wolf path or per-frame callback changed. [Intermediate clock failure](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork4/sky-clock-clock-before.json) | [Clock passes](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork4/sky-clock-build.json) | [Original clock cross-check](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork4/sky-clock-reference.json)

The index pairs before/after overview and explore at 0, 30 and 90 seconds, both pages and all three short sizes, plus reduced-motion overview. Exact nearest-neighbor 3x crops show both old band edges at 0 and 30 seconds. [Crop rectangles and source pictures](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork4/crops.json)

### A7: eight pixels around the complete raven drawing

At 730x412 the reel was clamped against the right margin, leaving as little as 0.928 px to the raven/gift drawing. The prior check only forbade intersections; it did not require 8 px and did not independently include the gift after it left the bird group.

findView now returns a raven focus target six map units farther right only in narrow short landscape (640 < width < 780, height <= 440). The camera therefore frames the drawing six map units farther left, giving the accepted reel room on the right. The change is computed once per focus; the reel's scale floor, above/beside placement, Huginn anchor, one-player behavior and Close growth handling remain unchanged. Other sizes retain their existing target.

The extended reader includes both ravens, the tree and detached gift/play box. Every popup and Close must stay at least 8 px from them; the original popup-pair, Close-to-all-popups, free-band, insertion and scale-floor rules remain in force. Inputs are real clicks/taps on both pages, with both presses sampled through six seconds and the exact inserted frame observed before its first animation callback.

A7 passes 30/32 before and 32/32 after, with 1,968 snapshots per version. The two reference failures are press 2 at 730x412, on both pages. The table gives the minimum over every popup/Close, obstacle, press, page, growth frame and insertion state.

| Size | Before minimum gap px | After minimum gap px | Delivered scale / Preview floor |
| --- | ---: | ---: | ---: |
| 1920x950x1 | 8.612 | 8.612 | 1.000 / 1.000 |
| 1920x950x2 | 8.612 | 8.612 | 1.000 / 1.000 |
| 1440x900x1 | 8.830 | 8.830 | 1.000 / 1.000 |
| 412x915x1 | 12.000 | 12.000 | 0.882 / 0.882 |
| 390x844x1 | 12.000 | 12.000 | 0.832 / 0.832 |
| 915x412x1 | 10.998 | 10.998 | 0.882 / 0.882 |
| 844x390x1 | 11.096 | 11.096 | 0.832 / 0.832 |
| 730x412x1 | 0.928 | 10.998 | 0.882 / 0.882 |

A separate nine-second narrow film covers the complete reel and closing on both pages, including restoring the sheet unit for the next sheet. [Full narrow reel film](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork4/build-results-7-late-clock.json)

### Regression checks, source boundaries and budgets

A10 remains 8/8 before and 8/8 after: three pulls plus the lamp/pennant stress state on both pages, sampled every 50 ms for three seconds after each pull. Delivered minimum ship clearance is 8.417 px and maximum tail distance 9.969 px. Exactly one popup persists, inside the free band.

Original A5/A6/A7/A9 checks, before: 31/31. Original A5/A6/A7/A9 checks, build: 31/31. The 39 popup/sheet states plus nine non-popup interactions all open and close on each version: 48/48, zero errors or unclosed state. All unaffected popup, sheet, Close and hint geometry matches, apart from a live 844x390 ship pose: its popup differs by 0.030426 px in absolute position, while its hull-relative box differs by 0.001831 px (below the 1/64 px CSS layout quantum), with identical size and unchanged ship code. The absolute and relative differences remain recorded; no pixels are excluded from the rest comparison. [Rest/overlay comparison](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork4/cross-checks.json)

The 1920x950 DSF 2 comparison has 20 pairs (overview, all six stops, X, end and explore, both pages), with 0 changed pixels and matching cameras. The portrait/desktop cloud comparison has 10 pairs at 1920x950 DSF 1/2, 1440x900, 412x915 and 390x844, with 0 changed pixels. Both use the same presented, paused control-animation fixture established in the second pass, comparing every pixel without masks or exclusions. [Portrait/desktop cloud comparison](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork4/cloud-cross.json)

All 77 source and budget checks pass. Only depth.mjs, findkit.mjs and map.css differ in this pass's runtime. trip.mjs is entirely byte-identical, including all six L-guard sections. The shared main loop, lag paths, idle writers, showPop, placePop and historical find coordinates are unchanged. Hero copy, Diploma B, the review switch and generated joined.html are untouched. The rest of depth.mjs is verified byte-identical after normalizing only the new cloud-resize block (which retains the existing scale reset in that loop) and the two alpha factors. [Source audit](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork4/source-audit.json)

The changed depth lines are listed below using before/after source line numbers; the complete patch is [depth-lines.diff](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork4/depth-lines.diff) and the machine-readable list is [depth-lines.json](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork4/depth-lines.json).

| Before lines | After lines | Change |
| --- | --- | --- |
| 139 | 139-146 | replace |
| 346 | 353 | replace |
| 369 | 376 | replace |

The unchanged finds test first stopped on the depth source pin, as expected. Only that pin and a dated explanatory comment were updated; trip/data/art pins remain unchanged. [Pin failure before re-recording](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork4/finds-pin.log)

All 12 tests in bash S/p56/tests26.sh exit 0, including all cloud-loader tests. The final tools/check.mjs exits 0. Probes/tests ran one at a time, each test file with at least a 900 second timeout. No performance timing measurements were added; film times only select fixed-clock frames.

| Standing test | Exit |
| --- | ---: |
| finds | 0 |
| explore | 0 |
| steps | 0 |
| check | 0 |
| comb-r-compass | 0 |
| comb-s-raster | 0 |
| comb-s-idle | 0 |
| comb-t-words | 0 |
| comb-t-legend | 0 |
| comb-t-ash | 0 |
| comb-t-beacon | 0 |
| comb-t-spatial | 0 |

[Standing summary](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork4/tests26-summary.txt) | [Final check](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork4/check.log)

Dist was generated only by node tools/pack.mjs && node tools/pack-joined.mjs. [Final pack output](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37r1/fork4/pack-final.log)

| Gzip | Before KB | Build KB | Old limit KB | New limit KB | Increase KB |
| --- | ---: | ---: | ---: | ---: | ---: |
| runtime | 243.803711 | 244.006836 | 243.81 | 244.01 | 0.20 |
| standalone | 356.524414 | 356.709961 | 356.53 | 356.71 | 0.18 |
| joined | 604.124023 | 604.308594 | 604.13 | 604.31 | 0.18 |

Each increase is at most 0.20 KB and has a 2026-12-03, CRIT37-R1 hand review 3 note. The remaining first-raster resize pop is disclosed above; no other requested part is left out. The empty mist mask is bypassed at short entries and the active wipe mask is preserved without an exception in the entry check. No git, network, installations, agents or deletions were used.
