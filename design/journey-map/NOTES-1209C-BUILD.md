# NOTES-1209C build report: Explore the map beside Set out

Date: 2026-12-09. Base: 0c30f62 (NOTES-1209B, Pause and Play). Coded by hand, no Codex run. Not live: it waits for Dan's
look at a preview, then staging pins it.

## Dan's ask

- 12-09, about 04:50Z: "lets add another button next to set out "explore the map" and anything that would entail".

## What it does

1. **The button.** On the Set out beat (the whole map) the row reads Back, Set out, Explore the map: an outlined pill (the
   round Back's ink fill and border) 12 px right of Set out, so Set out stays the lead. Its hover fills Paper with Ink like
   Back's. It is there only on that beat: not at the stops, the X or the end (the end keeps its own Explore the map), and
   reduced motion has no steps, so none.
2. **Pressed.** The journey's own cut (its cover in over 0.18 s, out over 0.32 s) opens explore on the whole map, as explore
   at the end shows it: the trail walked, the stops' badges, the X lit, the points of interest to play. The hint shows the
   first time explore opens. Back reads "Back to the map" (explore at the end still reads "Back to the end"), Back to the
   top stays, and the words read out are "Exploring the map. Back returns to the whole map."
3. **Back, Escape or 0.** A cut back to the map as it was: the trail not walked, Set out and Explore the map in their
   places. The row as it was (a still copy in explore's styles) fades while the cover comes; the map's row waits unseen
   and rises as on any arrival. Keys land on Explore the map (a second Enter on Back would have left for the top).
4. **Kept progress.** While exploring from the map the kept beat stays the map's (main.mjs `mainBeat`), so a reload or a
   return opens on the Set out beat, not the end.
5. **The row glides.** When the button comes (arriving on the beat) or goes (Set out pressed), Back and Set out would
   jump 81 px as the centred row changes width. Instead the widths change together over 0.32 s (`STEPS.rowGlide`) in the
   stylesheet (`#go.go-glide`), with nothing read from layout (the step test forbids layout reads). When the row is
   unseen or rising it is placed at once.
6. **Sizes.** Desktop: 150 px. Phones (640 px and narrower): the row spans the width less 16 px a side; Set out keeps its
   200 px while Explore has at least 86 px (so 200 from 390 px wide, 185 at 375, 170 at 360, 130 at 320, never on two
   lines) and Explore takes the rest up to 150 px, its words on two lines. Sideways phones (440 px tall and shorter): the row ends at
   least 12 px short of the legend; Set out min(230 px, 60% of the room), Explore min(150 px, 40%).

## Files

- `steps.mjs`: the button, `stepsExploreMap`, `stepsLeaveExplore`, `stepsExploreShow` (classes only), the focus back,
  `JOURNEY.exploreFrom` and `JOURNEY.exploreMap`.
- `explore.mjs`: `exploreOnLeave`, `exploreFit` (the whole map's fit) and `exploreResume` options (hint, words).
- `main.mjs`: `mainBeat` keeps the Set out beat while exploring from it.
- `map.css`: the button, its glide and its phone and sideways sizes.
- `data.mjs`: `COPY.explore.backMap`, `COPY.explore.sayMap`, `STEPS.rowGlide`.
- `tools/finds-test.mjs`: the data.mjs pin re-recorded with a dated note (words and one number, no drawing data).
- `tools/check.mjs`: limits +2.10/+2.05/+1.90 KB (runtime/map/joined) with one dated note.
- `tools/launch-test.mjs`: L1 (the phone control, Dan's 200 px pill from 12-08) now knows the Set out beat's third
  button: the pill's width there, Explore's width, gap and words, the three centred, Set out on one line; at a stop
  Explore is not there and the old checks hold.
- `tools/explore-map-test.mjs` (new), dist rebuilt.

## Checks

- **explore-map-test** (cloud Chromium, real presses on the joined page): M1 at 1440 x 900, 390 x 844 and 844 x 390: the
  button 12 px right of Set out on its line, the row inside the window and clear of the legend, the timeline and the count;
  pressed, explore opens whole with its words and buttons and the kept beat stays the map's; Back returns to the map with
  nothing walked; a reload while exploring opens on the map. M2 keys: Enter opens, Escape and 0 return with the focus on
  Explore the map, Back to the top leaves for the top. M3: not at Laurier, the X or the end; explore at the end unchanged.
  M4: reduced motion shows none. No page errors.
- **Frame-by-frame row traces** (real time, 1440 x 900, 390 x 844, 844 x 390): top to map (placed while the buttons
  rise), Set out (the row slides 81, 49 and 42 px over 0.32 s), Back to the map (slides back, Explore fading in after
  0.11 s): no jumps.
- finds, explore, steps and check.mjs pass; launch (L1 re-run after the phone sizes), keep and handoff pass in the cloud.
- **Dan's PC** (headless Edge, run t1209c, the first long run there by his 12-09 pick): comb-r-compass, comb-s-raster,
  comb-s-idle, comb-t-words, comb-t-legend, comb-t-ash and comb-t-beacon pass. comb-t-spatial fails one case on the PC
  only, "412 note one trail gap -1.15" (the beacon's first note at Interkom touches the trail under Edge's fonts), and
  fails the same way at 0c30f62, so it was there before this work; in the cloud it passes on 3a45685 (556 cases).

## For staging

- New hook: `#go button.go-explore`, always in the page. On the Set out beat `#go` has the class `go-map` and the button
  is shown and not inert; elsewhere it is inert with no width and hidden (`visibility: hidden`), and at the end and in
  explore it is not drawn.
- `window.__jm.exploreFrom` is 'map' while exploring from the Set out beat, else null; `window.__jm.exploreMap()` opens it
  as the button does.
- No other hook changes. The data.mjs pin in finds-test was re-recorded.
