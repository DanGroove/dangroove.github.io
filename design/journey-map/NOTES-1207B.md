# NOTES-1207B: Dan's five newer staging notes (leaves, flame, moving lights, Toronto, knots)

Date: 2026-12-07. Starting point: 1d7a842 (NOTES-1207 N3, Muninn's reel). Frozen copy of it: S/crit37/v37n4/. Dan wrote these on the whole-site staging preview at 04:57 to 05:01Z; the staging thread measured them on 1c50e5a, and this brief carries what you need (do not open /mnt/project-files/).

Five items, in this order: N4, N5, N7, N8, N6. If time runs short, finish the item in hand with its checks and leave the rest, N6 first (a light that freezes during a move is better than lag coming back).

## N4. Each leaf's popup sits above its own leaf; Interkom's leaf moves

Dan, with Yggdrasil shaken: "the pop-up should be above the respective leaf, also put interkom's between lennard's and hmc's so they are next to each other".

Today every leaf's popup opens in the same place, at the top of the crown with its tail on the trunk: `showPop(o, leaf.d.at, ...)` (findwater.mjs) finds none of its ink selectors in `#f-ash` (findkit.mjs `inkSelector`), so it boxes the whole tree and keeps the popup clear of it. At 1440x900 every popup sits at x 642 to 825, y 102 to 159, while the leaves land between y 498 and 593.

Design calls:
- A leaf's popup opens just above its own leaf: the box it keeps clear of is that leaf's drawn box, and its tail points down at the leaf with the usual gap. It is kept inside the window and clear of the step buttons and the timeline like every popup (the existing ceiling and bar rules). It may sit over the trunk and the roots. Where there is no room above, the usual fallback side. Same on phones.
- Interkom's leaf lands between Lennard's and HMC Connections' leaves, so the leaves on the right read as one row: Lennard, Interkom, HMC Connections, HMC, again. In map units Lennard lands at [300, 390], HMC Connections at [350, 377] and Interkom today at [352, 398] (`FIND_PLAY.ash.leaves[4].at`; its `from` stays). Move it to about [325, 386]: on a root, out of the well's water and clear of both leaves. If that spot touches a leaf or the water, move it by the least amount that clears them and say where.

Checks (1440x900 and 390x844, journey-joined.html): six real presses shake the ash; after each landing the popup's tail is within its leaf's left and right, the popup's bottom is above the leaf's top, the popup is inside the window and clear of `.go` and `#tl`; the six leaves' boxes do not overlap; Interkom's leaf lies between Lennard's and HMC Connections' in x. Pictures of three leaves' popups at each size.

## N5. The beacon's flame grows sideways too

Dan, on the beacon's tower: "now the flame has space to grow sideways when clicked. pls implement".

Since NOTES-1206 N2 the flame is clipped to a 10-unit column (`#beacon-flame-width`, x -5 to 5, findsheets.mjs) and each press makes it taller only (`FIND_PLAY.beacon.flame` [1, 1.35, 1.75, 2.2]), so it shows straight cut sides. On 12-06 Dan disliked a flame spreading past the brazier "where its not connected to anything on the sides".

Design calls: each press makes the flame wider as well as taller, the way a fire gets bigger: widths about 1, 1.2, 1.4 and 1.6 times today's, heights as today. Its foot stays seated in the brazier (the flame is never wider than the brazier's mouth where it leaves it, so no edge hangs in the air beside it); above the brazier it may flare out into the free space either side. No straight cut sides at any step. Keep a clip as the bound for the non-scaling stroke at the widest zoom, just wide enough for the widest step and its stroke, so it never touches the flame's outline. The glow and the flicker follow the bigger flame.

Checks (1440x900 only): at each of the four steps the clip box lies outside the flame's unclipped box (no cut edge), the flame's width where it leaves the brazier is at most the mouth's, and the four steps grow in both width and height. One picture of the four steps.

## N7. Toronto lights up: a 12th find

Dan: "clicking on Toronto makes it light up like a city would. this would be a 12th find".

Today the skyline (`MAP.toronto`, at [358, 752], drawn in art.mjs) is drawing only: a press lands on svg#map and nothing happens. At the overview it is about 97 x 49 px at 1440x900 and 73 x 36 px at 390x844.

Design calls:
- A 12th find, id `toronto`, unnumbered like the hammer, the horn and the longship (no red marker). Its FINDS label is the placeholder "Toronto. Press to light it up." until Dan gives words; use the same placeholder wherever finds carry hint words, mark each with a comment, and list every placeholder string in the report.
- A press (click, tap, or Enter or Space on its focus) lights the city where it stands, without moving the camera: windows come on across the towers in a quick scatter (about 1 s), the CN Tower's pod and mast tip light, and a soft glow rises over the skyline. Lights in the map's own colours: paper for most windows, a few in `C.warm`, the glow `C.warm` at a low alpha. Never red, not even the CN Tower's mast light: red is reserved for the traveller, the X, the find markers and the playhead. It counts as found on the first press and stays lit for the visit, with a little life (a few windows flicker slowly); a later press sends a quick ripple through the windows so the press is not dead.
- The lights live in their own small layer outside svg#map, like the finds' idle layers (main.mjs `FD.buildIdleLayers`), so lighting it and its flicker redraw nothing big. Their life keeps going through moves (N6).
- A hit area over the skyline, at least 44 px tall at the overview on a 390x844 phone; focus and keyboard order with the other finds, last (twelfth); its aria label is its FINDS label; the usual focus ring.
- The count reads 12 everywhere: the found pill (`n/12`), the spoken count, and the all-found moment (findall.mjs: the comet) starts on the twelfth find. Find every place that assumes 11.
- Reduced motion: the lights come on at once, no flicker or ripple.

Checks (1440x900 and 390x844): from the overview a real press on the skyline lights it (windows on, glow up) and the pill reads 1/12; the hit area is at least 44 px tall at 390x844; Enter on its focus works; with the other eleven found, the twelfth (Toronto) starts the comet once; reduced motion lights at once. A picture of the lit city at each size.

## N8. The corner knots invert once everything is found

Dan, on the frame's corners: "these corner pieces should invert color when all chests and finds are found" (the four interlace knots, `.chart-knot`, art.mjs).

Today each knot is an ink band under a 1.1 px paper line with a paper dot. When the last find lands, the comet runs round the frame and each knot turns as it passes (findall.mjs); no chest is needed for that (one opened chest counts the hoards find), and nothing changes colour.

Design calls: once every find (12 of 12, with Toronto) and every chest (5 of 5) are found, the four knots invert: paper bands with ink lines and an ink dot, and they stay so for the visit. If that moment is the comet's (the last chest came first), each knot inverts as the comet reaches it, with its turn. If the last chest comes after the comet, the knots invert one after another in the comet's order over about a second. Reduced motion: at once. The frame itself stays as it is.

Checks (1440x900): both orders (all chests first, then the twelfth find; and the twelfth find first, then the last chest), each by real presses or the existing test hooks: the knots invert in the comet's order and stay; colours read back (band fill paper, line and dot ink). One picture of a corner before and after.

## N6. Flames and lights keep moving while the map moves

Dan: "moving the map or zooming pauses the flame and light animations".

Today `findsFrame` (finds.mjs) quiets every find's idle life while the camera moves (`quiet = st.gliding || !!st.exploreMoving`), and the lit beacon's spin advances only while the camera is still (`beamFrame` in findsheets.mjs). Staging logged in Explore at 1440x900: at rest the beam and the longship write every frame (88 writes in 1.5 s), during a 3.1 s drag 14, during a 2.7 s wheel zoom 6; every frame again once the map stops.

Design calls:
- These keep animating through drags, pinches, wheel zooms and glides: the beacon's flame flicker, glow and beam (and its endless spin once lit), the longship's lamp, and Toronto's lights (N7). Every other find's idle life (the rat, the eagle, the drips, the ravens and the rest) stays quiet during moves, as today.
- They already sit in small idle layers outside svg#map (main.mjs `FD.buildIdleLayers`; the lit spin in `.bc-spin-clip`). Animate them there only, never inside svg#map, svg#map-base or the names and trail layers, so a move redraws nothing big. Prefer compositor-only changes (transform, opacity) where the look allows.
- No lag may come back (Dan's lag work ran 11-25 to 12-01). Check by trace, not by time: one explore drag, one wheel zoom and one stop-to-stop glide, at 1440x900 and 390x844, on v37n4 and on the build (S/p35/rastercensus.cjs and its neighbours show how; copy them, they are read only). Per frame, the raster and paint work of every layer other than the animated ones must not grow; report the animated layers' raster pixels per frame, and the per-element attribute writes during each gesture (they should now run every frame for the named pieces and stay as today for the rest). Make no timing measurements: frame times get checked on Dan's PC and phone afterwards.

## Checks for the whole pass

- tools/notes1207b-test.mjs (new) for N4, N5, N7 and N8, and N6's trace comparison (in it or in its own tools/notes1207b-trace.mjs), at the sizes each item names, on dist/journey-joined.html, against S/crit37/v37n4/ where a comparison is named. One desktop and one phone size, one page; no wider matrix. A check that fails on correct output gets reported, not chased.
- At 1440x900 and 390x844 every card's box and picture still match v37n4 (no card change is expected).
- Then `bash S/p56/tests26.sh` once (12 standing tests) and `node tools/check.mjs`. The tests that count eleven finds change to twelve with a dated comment each; never weaken or skip a check.

Limits: no new work per frame while the camera moves except N6's named pieces; trip.mjs untouched (the six L-guard sections glidePrep, glideEval, pathWalk, tripRasters, tripLiveFrame, tripApply byte-identical); the staging site's hooks exactly as they are (`a.hero-mark`, `.hero-links`; `button.c-btn` in `.c-card`; `h2.c-h` with id `h-<stop>`; `button.pop-link` with `.pop-k`; `data-chest`; `.ft-links`, `button.ft-talk`, `.ft-big .ft-link`, `.ft-small .ft-link`; `skip-loader`, `.hero-loader`, `.hero.is-entering`, `.hero-nav`, `.hero-say`, `window.__ready`, `window.__hero`); explanatory comments kept, and a new one for each new piece; the "Preview only | Depth" switch keeps its function; Diploma B untouched; Dan's copy, pictures and media byte for byte; red stays reserved for the traveller, the X, the find markers and the playhead. Size budgets: raise each of the three gzip limits by what the build needs, at most 4 KB each, with one dated note.
