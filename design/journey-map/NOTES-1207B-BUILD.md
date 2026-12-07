# NOTES-1207B build report

Date: 2026-12-07, about 07:10Z. Base: 1d7a842 plus the brief (9cb296a). Coded by hand (Dan, 05:38Z: "have opus code everything for the comments i just made"), no Codex run. All five notes (N4, N5, N6, N7, N8) and the staging thread's 3b (the reel in small laptop windows) are in. The new checks pass at 1440x900 and 390x844, every card's box and picture match v37n4 at both sizes, `node tools/check.mjs` passes and the 12 standing tests pass (two of them now expect N6's behaviour; see "Test changes").

## N4: each leaf's popup sits above its own leaf; Interkom's leaf moves

`showPop` takes the ink to keep clear (`inkEl`, here the landed leaf), measured in its idle layer, and the tail then aims at that ink's middle, even when the window's edge holds the popup (findkit.mjs). The ceiling, bar and fallback-side rules are the existing ones. The leaf popups only hold the stop's name and dates, and they now sit over the tree, so presses pass through them to the ash (`.pop-thru`): the standing ash test found that at the 1920x950 overview a second press on the tree landed on the first leaf's popup.

Interkom's leaf rests at [326, 382.5], not the suggested [325, 386]: that spot is in the well's water. [326, 382.5] is the least move that clears the water and both neighbours, so the right-hand row reads Lennard, Interkom, HMC Connections.

| 1440x900 | Leaf (x1 y1 x2 y2) | Popup | Tail |
| --- | --- | --- | --- |
| Laurier | 492.9 502.3 523.8 542.8 | 417.1 432.8 599.6 490.3 | 504.4 to 514.4 |
| HMC Connections | 899.3 497.9 929.2 537.9 | 827.9 428.4 1000.6 485.9 | 910.3 to 920.3 |
| Mohawk | 365.0 524.7 397.9 566.0 | 329.9 455.2 433.0 512.7 | 377.4 to 387.4 |
| HMC, again | 1015.2 524.7 1049.1 566.4 | 943.0 455.3 1121.4 512.7 | 1028.2 to 1038.2 |
| Interkom | 783.9 522.9 820.3 565.3 | 748.3 453.4 856.0 510.9 | 798.1 to 808.1 |
| Lennard | 681.6 556.8 709.4 595.6 | 641.6 487.3 749.4 544.8 | 691.5 to 701.5 |

At 390x844 every tail is also within its leaf and every popup's bottom above its leaf's top (Interkom: leaf 222.7 to 238.5, tail 226.6 to 236.6, popup bottom 423.4 over the leaf's top 435.4). No two leaves overlap; every popup is inside the window and clear of the step buttons and the timeline.

## N5: the flame grows sideways too

Each step widens the flame as well as raising it: `FIND_PLAY.beacon.flameWide` [1, 1.2, 1.4, 1.6] against the heights [1, 1.35, 1.75, 2.2]; a press's heat widens it with the height, capped by `flameWideMax` 2.4 so the foot stays inside the brazier's 11-unit mouth. The clip is now 8 units each side (was 5): wide enough for the widest flame and its stroke at a phone's overview, so no step shows a cut side.

| Step | Width x | Height x | Flame box (units) | Foot width |
| --- | --- | --- | --- | --- |
| 0 | 1 | 1 | -2.60 to 2.73 | 5.18 |
| 1 | 1.2 | 1.35 | -2.69 to 2.81 | 5.30 |
| 2 | 1.4 | 1.75 | -2.85 to 2.99 | 5.57 |
| 3 | 1.69 (heat) | 2.4 (heat) | -3.66 to 3.84 | 7.15 |

## N6: flames and lights keep moving while the map moves

The beacon's flame, glow, light and beam (and its endless turn once lit), the longship's lamp and Toronto's lights keep their clocks through drags, wheel zooms, pinches and glides. They already had idle layers of their own; those layers are marked `q.live` (main.mjs) and keep their clock in a move (findkit.mjs). In a move a lit find draws only its `o.live` part (finds.mjs): the beacon's flame flicker and unlit sweep (findsheets.mjs), the lamp on its own clock while the ship holds still (findwater.mjs), and Toronto's lights (findcity.mjs). Every other find's idle life stays quiet in a move, as before.

Checked by trace, not by time (tools/notes1207b-trace.mjs): one Explore drag, one wheel zoom at the beacon and one stop-to-stop glide, at 1440x900 and 390x844, on v37n4 and the build, the beacon lit first and (on the build) Toronto, frame by frame on the virtual clock. Frame counts match exactly (1440: drag 80, wheel 88, glide 274; 390: drag 80, wheel 88, glide 283).

| Gesture | Writes while moving, live pieces | Writes while moving, everything else |
| --- | --- | --- |
| 1440 drag | 95 to 251 | 1752 to 1752 |
| 1440 wheel | 550 to 1067 | 6408 to 6408 |
| 1440 glide | 935 to 1707 | 17932 to 17932 |
| 390 drag | 0 to 106 | 545 to 545 |
| 390 wheel | 409 to 862 | 6023 to 6023 |
| 390 glide | 530 to 1123 | 15556 to 15556 |

Paint pixels per frame of the live layers (v37n4 to build): the flame 160 to 484 (1440 drag), 55 to 1637 (1440 wheel), 143 to 3520 (1440 glide), 119 to 334 (390 drag), 42 to 1090 (390 wheel), 131 to 1048 (390 glide); Toronto's lights 0 to 778 (1440 drag), 0 to 2821 (1440 wheel), 0 to 439 (390 drag), 0 to 1843 (390 wheel); the lit turn's clip 349403 to 488388 (1440 glide) and 37175 to 85728 (390 glide). These are small layers; no svg#map, base, names or trail layer paints or rasters more.

Outside the live layers:
- The document's paint step now runs in the moving frames (1440 drag 72 to 83 paints, 390 drag 54 to 81): that is the step that paints the live layers. No layer outside them rasters more.
- A single extra paint of some small idle layers (the rat, the ravens, the serpent's file and name) in one run flips sign in the next run of the same pages, v37n4 included: run-to-run noise. Traced twice, v37n4 against itself matches exactly at the 1440 drag.
- In the 1440 drag the particle layer is placed 21 times: a drop from the well was in the air when the drag began (the ash's own idle drop, frozen in the move as before, the layer following the camera as it always has when a drop is out). It happens only after Toronto was pressed (that shifts when the well drips) and is the same with N6 turned off.

## N7: Toronto lights up, the twelfth find

`toronto` (findcity.mjs, art.mjs `cityLights`): unnumbered, last in the tab order, `still: true` (its press keeps the camera). A press, a tap, or Enter or Space on its focus lights it: 215 windows scatter on over about 0.9 s, the CN Tower's pods and mast tip light, and a warm glow rises; 8 windows flicker slowly afterwards and a later press (or the horn) sends a ripple along the towers. Paper and `C.warm` only, never red. Reduced motion: lit at once, no flicker or ripple. The lights are in their own idle layer outside svg#map.

The hit covers the skyline: 100.7 x 63.5 px at the 1440x900 overview and 75.8 x 47.7 px at 390x844. The count reads 12 everywhere: the pill, the spoken count ("1 of 12 found."), and the comet starts once on the twelfth find.

## N8: the corner knots invert once everything is found

Once all 12 finds and all 5 chests are found, the four knots turn to paper bands with ink lines and an ink dot (`.knot-inv`, map.css), for the visit. Chests first: each knot inverts as the comet reaches it, with its turn (at 2150, 2350, 3100 and 3900 ms after the twelfth press, in the comet's order). The last chest after the comet: one after another in the comet's order, 0.2 s apart (1150 to 1750 ms), once the map is free and the camera still, so the steps happen on screen. Reduced motion: all four at once.

Design call: the literal swap almost vanished on a phone's overview (a thin paper band, and an ink dot on ink), so the inverted bands are a little wider (4.4) and the ink dot sits on a small paper ring.

## 3b: the reel in small laptop windows

Where there is room neither beside the birds nor above them (non-phone windows about 641 to 910 wide and under about 760 tall), the reel shrinks until it fits on Muninn's right, level with him (findcreatures.mjs). At 900x700 it is 344 px wide and starts 10.5 px right of Muninn; at 700x600 it is 261 px wide, 10.8 px right of him (laptop sizes keep their 10 px). Phones are unchanged. Its label keeps Dan's 9 px minimum, so below about 280 px wide it is tracked tighter (`--reel-k-ls`) to stay on one line clear of Close; elsewhere it is unchanged.

## Placeholders for Dan

- `FINDS` toronto label: "Toronto. Press to light it up."
- `FIND_COPY.hints.toronto`: "Toronto. Press to light it up."

## Checks

- tools/notes1207b-test.mjs (new): N4 at both sizes, N5 at 1440x900, N7 at both sizes, N8 in both orders and reduced motion, and every stop's card box and picture against v37n4 at both sizes. `ONLY=N5` (for example) runs one part.
- tools/notes1207b-trace.mjs (new): N6 as above. `TRACE_SIZES`, `TRACE_GESTURES`, `TRACE_PAGES` and `TRACE_TAG` narrow a run. Each page reaches the gesture at the same page time (the finds' idle life runs on the page clock).
- tools/notes1207-reel-test.mjs: 900x700 and 700x600 are now the "shrunk" kind.
- Standing tests (S/p56/tests26.sh): 9 passed on the first full run; comb-s-idle, comb-t-ash and comb-t-beacon failed and pass after the fixes and changes below (re-run with finds-test after the last change).
- `node tools/check.mjs`: limits +3.91/+3.43/+3.30 KB (runtime/map/joined), each within the 4 KB allowance.

## Test changes (each with a dated comment)

- tools/check.mjs, tools/finds-test.mjs, tools/comb-t-ash-test.mjs: twelve finds; finds-test re-pins data.mjs (540431734) for the items above.
- tools/comb-s-idle-test.mjs: the live pieces (beacon flame, glow, beam and light, the lamp, Toronto's lights) may write while the camera moves, every other idle loop still may not, and the flame must keep writing in the two moving samples.
- tools/comb-t-beacon-test.mjs: the lit turn must keep turning through the glide (it used to have to hold still), and the SVG beam must still never write in a move.
