# Lag, part 17t: the map's words leave svg#map-live on 2x desktops, each drawing held only inside the base layer's band (PART17T)

On commit a423e08 (part 17s-c). Keep everything parts 15 to 17s-c did: read PART17-LAG.md (parts 17i to 17s-c at least,
with Claude's reviews) and COMB-S.md's raster rules before you change anything.

You write the code, run the tests and run the measuring on this machine (Linux, Chromium through Playwright, no GPU:
tile counts and raster milliseconds are the measure here, not fps). Claude reviews your build by hand afterwards, so
report what you measured; do not sign anything off as "looks right".

S below is /tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad. Your 17r run is in S/codex/r17r/
(trials A, B and C of L: trip-a/b/c.mjs, build-a/b/c.py, native-audit.*, words-*.txt, layers.cjs, lr-layers.cjs,
lifecycle.cjs, STATE-NOW.md). Claude's review of 17r is in S/review17r/. Parts 17s, 17s-b and 17s-c changed the start-up
and the Next fill's paint order, not the moves, so 17r's numbers below still describe the moves; measure against 17s-c.

## Why

Dan's screen is 1920 x 950 at DPR 2 and 240 Hz. In 17r your trial A took the map's words out of svg#map-live on 2x
screens, and the pinches fell a long way (1920 x 950 at 2x, HZ=240, lr6, SPARSE=17; tiles / largest 17 ms window /
windows over 80 / over 120 / raster ms):

| Move | 17q | Trial A |
| --- | --- | --- |
| Pinches | 16,966 / 195 / 82 / 12 / 4,582 | 10,997 / 145 / 19 / 1 / 2,956 |
| Glide to Mohawk | 10,639 / 206 / 43 / 14 / 1,513 | 8,622 / 187 / 32 / 6 / 1,473 |

A was left out for two reasons, and both came from the rules Claude set in PART17R.md, not from the idea:

1. Held drawings were shown far outside their drawn scale (0.44 to 2.17 in desktop pinches, 113 frames), because a name
   could be drawn only in a frame with no map layer, one name a frame, oldest first: in a fast pinch all eight drawings
   drift together and the queue starved. B and C narrowed it (0.67 to 1.48, then 0.68 to 1.27) but never held a band.
2. The words svg (title, legend, subline) still changed content in frames where a map layer was drawn.

The one-a-frame and free-frames-only rules were there to keep the busiest window from growing. They are dropped as hard
rules here: the band is the hard rule, free frames are a preference. Phones stay as they are in this part (their gain
was smaller and their busiest window rose 62/63 to 66 and 62 to 70); a phone decision will come from runs on Dan's phone.

## What to do

1. Build L for desktops at DPR >= 2 (not VIEW.phone), starting from your trial A (or C, if its slot handling is the
   better base). Below DPR 2, and on phones, nothing changes. The rules for the new svgs (the seven names and the words
   svg; call each one a drawing):
   - **Hard band.** A drawing is never shown at more than 1.136 or less than 0.8 times the scale it was drawn at (17n's
     band for the base layer). In any frame where a drawing would leave the band, draw it again in that frame, every
     drawing that needs it, whether or not a map layer is drawn in that frame.
   - **Soft band, free frames.** In a frame where no map layer is drawn (tripRasters' bookings and the shared raster
     slot decide that), draw again the one drawing furthest outside 0.93 to 1.07 of its drawn scale, if any, so most
     drawings are renewed before they reach the hard band. Do not move or take any map layer's booking for this (17r
     trial B: taking booked slots moved word boxes up to 20 px).
   - **Content changes are drawings.** A change inside a drawing (a word's fade, the legend's layout, the subline) redraws
     it, so it follows the same two rules. Where a fade can be the drawing's own CSS opacity instead of a change inside,
     make it so: that costs no raster.
   - Between its drawings, a CSS matrix keeps each word's box exactly where and as big as the old writer put it.
   - At rest every drawing is drawn at its true scale (17k: a will-change layer keeps its last change's raster scale;
     give it 17k's 1 px change at rest if that is what it takes), so rest pictures stay identical.
   - Enter and leave restore the original nodes and styles (17o's lifecycle check: 4 cycles, no duplicate ids).
   Trim code, not comments, so the budgets hold (below): keep every explanatory comment, and write one for each new
   piece that says why it is there (17s-b removed 44 comment lines to fit its budget and 17s-c had to put them back).
2. Measure your build and 17s-c's page (S/p56/n17sc-g.html) in the same session, interleaved (17s-c, yours, 17s-c,
   yours): the largest window moves from session to session with the same tiles in every layer. A 240 Hz run takes
   about three minutes.
   - First, at 1920 x 950 at 2, HZ=240: the pinches and the glide to Mohawk, twice each.
   - Then the bars.
   - After the bars, if time remains: at 2x and HZ=240 the opening, Set out and Back from Laurier; at 2x and HZ=60 the
     pinches and the glide.
   Count every new svg's tiles with the names' work, as 17o did, and give map-live's tiles and ms on their own. Give the
   shown/drawn scale range and how many frames each drawing was drawn in, per move.
3. If time remains: (b) the four compass words redraw one tile each a frame in the pinches (563 tiles each; 17r found
   that snapping their translation does not stop it, and named the secondary-text fill/stroke fade writer as the lead).
   Isolate their writes (Chrome names a shared layer after one element in it), find which write repaints them, and stop
   it if the words bar holds. (c) The same for live-piece-0 in the glide to Mohawk (1,341 tiles in 926 frames).
4. Leave the 17m planner's booking of the map layers as it is, keep 17q's opacity hints and 17r's minimap hints.

## Bars (all must hold; if an approach cannot meet them, leave it out and say so)

- **The band:** at 2x in the pinches, the opening, Set out and the glide to Mohawk, every drawing's shown/drawn scale
  stays within 0.8 to 1.136 in every frame (record it per frame).
- **At rest it looks exactly as now:** S/p55/interact2.cjs with 17s-c's page and yours in one session
  (`SCEN=opening,explore,back`, then `python3 S/p50/cmpdir.py <outdir>`) at 1920 x 950 at 2x: 0 pixels over 3 in every
  rest picture (explore-rest, explore-*-after1500, back-*-1500 and later, opening-2100 and later, visit-2500 and later).
  One session takes about 24 minutes: run it alone with a 45-minute timeout. Phones and 1x run none of the new code; show
  that with a source check, not a picture run.
- **Mid-move it looks the same:** in the same run, look at the five most different mid-move pictures side by side with
  17s-c's and put crops in your folder, and look at explore-in-6, 12 and 18 whatever their rank. A difference may come
  from a word drawn at another frame or scale (anti-aliasing, a few percent softer), never from a word missing, moved,
  pixelated or blurred.
- **Words:** words17o.cjs (S/codex/r17p/ or your copy) against 17s-c's page in the opening, the eight pinches, Set out and
  the glide to Mohawk at 1920 x 950 at 2x: every word's and symbol's screen box within 0.5 px and size within 1 %, shown
  opacity within 0.02, in every frame.
- **Fewer spikes:** at 2x and HZ=240, in the pinches your windows over 80 and over 120 and your total tiles are below
  17s-c's in both pairs; in every move you run, your largest window is no more than 5 % above the larger of 17s-c's in
  the same session, and your windows over 120 are no more than 17s-c's.
- **At rest on a 60 Hz desktop nothing goes softer:** first run `bash S/p56/st60all.sh n17scref1` and
  `bash S/p56/st60all.sh n17scref2` (byte copies of 17s-c's page), then run it twice on your build. A cell passes if
  your value is one that a run of 17s-c, 17r, 17q or fe219cd shows: the two 17s-c runs, S/codex/r17r/st60-n17rg.txt and
  st60-n17rg2.txt, S/codex/r17q/st60-n17qa.txt and st60-n17qa2.txt, S/review17p/st60-*.txt and *-controls.txt. For a
  cell that does not, run that move four more times on each page (copy S/review17p/mohawk.sh) and say what you found.
- **Raster rules that stay:** COMB-S's (in explore a layer is never drawn ahead of the shown camera) and 17l's (in a
  zoom-out with no turn a layer is never landed below the shown camera).
- **Layers:** at most 12 composited layers added at any moment at 2x; give the peak.
- **Tests:** `bash S/p56/tests26.sh` (S/p56/t26/summary.txt, all 12 exit 0). If finds-test fails only on a source pin
  because that file changed, re-record that pin with a dated comment. tools/check.mjs budgets: raise by at most 2.5 KB in
  all, with a dated note like 17s-c's; if that is not enough without cutting comments, say how much more it needs.

## How to build and probe

- From design/journey-map: `node tools/pack.mjs && node tools/pack-joined.mjs` (pack-joined also rewrites joined.html with
  the same bytes; that is expected; the packers now stop on data that JSON would change, see 17s-c). Then
  `node S/p48/inject.cjs dist/journey-map.html S/p56/n17t<tag>-g.html`. Name builds n17ta, n17tb and so on. 17s-c's own
  page is S/p56/n17sc-g.html; byte copies of it for st60 controls are S/p56/n17scref1-g.html and n17scref2-g.html.
- S/p56/lr6.cjs, or S/codex/r17r/lr-layers.cjs for layer counts: `HZ=240 SPARSE=17 BUCKETS=700 node <probe> <page-g.html>
  pinch 1920 950 2 > out.txt`; journey moves take `next:<beat>` or `back:<beat>` and `WIN=8000`; PERFRAME=1 adds per-frame
  rows. S/codex/r17p/frames17n.py and S/codex/r17o/stats.py summarise.
- Every probe needs the whole machine: run them one at a time, each with a timeout.

## Report

Append `## Part 17t` to PART17-LAG.md in the style of 17s-c, in plain ASCII punctuation: what changed and why, what was
tried and left out, the numbers before and after (tiles, largest windows, windows over 80 and 120, raster ms, layers,
the band per drawing), and each bar's result. Leave tables, crops and probe outputs in S/codex/r17t/. Your final message:
what you changed (files and functions), the before and after tables, each bar's result, and anything you could not do.

## Addendum after Claude's review (2026-12-01)

Keep Codex's D build as it stands in the working tree, with Claude's one-line fix: main.mjs now imports TRIP_EL from
trip.mjs. Without it the module-form pages (index.html, joined.html) stopped on every frame at rest with "TRIP_EL is not
defined"; the packed pages read it from the shared scope, and their bytes do not change with the fix.

1. **Paint order.** D puts map-words and the seven name svgs after svg#map-live, and the idle-layer builder (main.mjs)
   later puts live-piece-0 (the dotted trail) directly after map-live, so on a normal visit the order is map-live,
   live-piece-0, map-words, name-6 ... name-0: the names and their halos now paint over the trail. In 17s-c every word in
   cam-live paints under the trail. It shows at rest wherever a name's halo touches the trail: in explore after a resize to
   1500 x 900 and back, Lennard's halo cuts a notch into the trail (resize-back-2000: 20 pixels over 3, max 189; Claude's
   S/review17t/ex1). With the new svgs inserted before map-live instead (`live.before(svg)` in tripLiveBuild), Claude
   measured every scene below pixel-identical to 17s-c at rest: the resize, drags, plain wheel zooms, a deep zoom with a
   pan, a zoom onto each of the six stops (tier-2 words shown), cards, the glide, the X, the compass and finds
   (S/review17t/ex2 to ex4, made from a patched copy of n17td-g.html). Make that change in the source, with a comment that
   says why. Tier 2 stays in map-live, so it now paints over the names; no rest picture showed an overlap.
2. **Measure the build again** (the order can change which layers Chrome groups): the full primary matrix (17s-c, yours,
   17s-c, yours) for the pinches and the glide to Mohawk, which D did only once, with the band records and the layer peak;
   the words bar; interact2's SCEN=opening,explore,back and Claude's SCEN=drag,wheel,deep,resize,stops
   (S/review17t/interact17t.cjs, copy it), all at 1920 x 950 at 2; the lifecycle crossings; tests26; the budgets. st60
   need not run again if the change touches only code that runs with L active: show that with a source check.
3. If time remains: the opening, Set out and Back from Laurier at 240 Hz, one pair each; and a device-pixel-ratio
   crossing (2 to 1 to 2 on a desktop) in the lifecycle check. Claude's CDP override (Emulation.setDeviceMetricsOverride)
   left devicePixelRatio at 2 in a context made with deviceScaleFactor 2: make the context without it.

Claude also measured, for the report (1920 x 950 at 2, HZ=240, one run each): the hand-off from the top to the map, where
L is built, 17s-c 14,391 tiles / peak 175 / 46 over 80 / 31 over 120, D 14,412 / 176 / 47 / 31 (the order change:
14,412 / 175 / 47 / 31); five mouse drags in explore, 17s-c 5,124 / 55 / 0 / 0, the order change 5,153 / 51 / 0 / 0.

The bars are the brief's. Report as "### Part 17t, after review" under Part 17t in PART17-LAG.md.
