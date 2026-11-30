# Lag, part 17s-b: the page-load drops again, with bars that fit the phone (PART17SB)

On commit 30e0848 (the diploma climb, after part 17s). Read PART17S.md, then PART17-LAG.md's "Part 17s" and Claude's
review under it, before you change anything. Keep everything parts 15 to 17r did.

You write the code, run the tests and run the measuring on this machine (Linux, Chromium through Playwright, no GPU).
Claude reviews your build by hand afterwards and measures it on Dan's phone, so report what you measured; do not sign
anything off as "looks right".

S below is /tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad; O17 is S/codex/r17s.

## Why

Part 17s kept nothing, but its trials worked. With the map's start-up in yielding slices and the hero's set-up spread
(trials E, H2 and I: O17/j17se.html, j17sh2.html, j17si.html), the longest start-up task at 4x CPU was 83, 75 and 97 ms,
against 17r's 771 to 886 ms (map) and 467 to 553 ms (hero). They were left out under three bars that were wrong for this
work:
- "No task over 50 ms at 4x CPU" was in the wrong units. The map's evaluation takes 600 to 740 ms here at 4x and 35 to
  157 ms on Dan's phone (Galaxy S24 Ultra), so 50 ms here is a few ms there. What stayed over 50 ms was each module's
  compile and top-level evaluation.
- The raw-DOM bar caught only the order of width and height declarations in the cards' inline styles.
- The GPU bar cannot be judged in the cloud: here the long GPU tasks are Chromium's software presentation reading frames
  back (glReadPixelsRobustANGLE), which a phone does not do. GPU work waits for a trace on the phone.

What the trials also showed, and this part must settle: on the joined page at 411 x 750 only (412 x 915 matched), trial
I's rest pictures differed from 17r's in the sky's stars and in the timeline's year labels (O17/map-rest-i-phone,
diff-*.png: map 5,110 pixels over 3), and trial N, the hero's handTime shortcut alone, differed in the years only
(O17/joined-map-n-phone: 1,123 pixels over 3, max 25). 17r against itself matched exactly. The years look the same to
the eye at 2x zoom, so this is likely raster state (the timeline track is a layer of its own, map.css and tlFrame) or a
twinkle phase that depends on when things ran, not on what is drawn. Find out which.

## What to do

1. Rebuild the combined trial from your 17s scripts (map-slices*.py, map-f.py, map-styles-g.py, map-h.py, hero-cpu.py,
   map-prototype.patch, hero-load-cpu-trial.patch, cards-m.mjs): the map's start-up in yielding slices as in C to I, and
   the hero's set-up spread as in L/M (the handTime straight-route shortcut, the burst metadata yields, the deferred
   program linking). Keep 17s's rules for the slices: join places the hero in the stage before the first yield; nothing
   of the map shows half-built; anything that can show or act on the map first finishes the remaining slices at once
   (`?t`, reduced motion, a resize, a key, a scroll, a press on Start, the 15 s fallback). Leave the atlas upload and warm
   (trial J) out. Do not precompute at pack time unless it fits the budgets below.
2. Settle the 411 x 750 differences before anything else is judged:
   - Show whether 17r itself changes there when only its start-up timing changes (for example 17r at 1x against 4x CPU,
     or a test-only copy of 17r that delays the map module by 300 ms). If it does, the difference is old: make the result
     independent of start-up timing (for the years, for example, have the track raster at its rest scale), and show that
     two different timings of your build give identical pictures there.
   - If 17r does not change with timing, the difference is yours: find it and remove it.
   - The stars may differ only by twinkle phase: same stars in the same places. Show it (for example the star canvases
     hidden in both pictures for the main comparison, and the star positions compared on their own).
3. The cards' declaration order: compare the DOM by values (below); do not add code only to keep that order.

## Bars (all must hold; if an approach cannot meet them, leave it out and say so)

- **Start-up tasks:** in the cloud at 411 x 750 on a 2.625 screen and CPU 4x, three loads of each build interleaved
  (17r, yours, 17r, yours, 17r, yours), from navigation to the loader's end: no main-thread task of the map's or the
  hero's start-up over 100 ms, module compile and top-level evaluation included (if a module's evaluation is over 100 ms,
  move its top-level work into the sliced start-up or make it lazy); nothing new over 50 ms elsewhere; the map complete
  before the loader ends. List every main-thread task over 50 ms with its owner ([map], [hero], [loader]). List GPU-process
  tasks too, but do not judge them, nor main-thread tasks whose time is a wait on the cloud's software presentation
  (Commit with GLES2::ReadPixels and WaitForCmd).
- **The hero is the same:** pictures every 100 ms from navigation to 8 s under the virtual clock, joined page and the
  hero's own page, at 411 x 750 on 2.625 and 1920 x 950 at 2: 0 pixels over 3 against 17r; the hero's state change frames
  (loading, the entrance's start and end, bootDone steps) the same frames; the loader ends in the same frame.
- **The hero's own checks:** as in 17s (the same results on the unchanged source and on your patch applied to a copy).
- **The map is the same:** once complete, at 411 x 750 and 412 x 915 on 2.625, and 1920 x 950 at 1 and 2, on the joined
  page and the map's own page: the stage's DOM compared by values (elements and text in order; attributes, and the
  declarations of each inline style, as maps, order ignored), canvas sizes, the root's classes and custom properties:
  identical. Pictures at map, hmc1, end and explore at rest: 0 pixels over 3, except what step 2 shows is old timing
  dependence or twinkle phase, with that evidence.
- **The edges:** `?t`, reduced motion (emulated), a resize at +150 ms, a key at +150 ms, a scroll at +150 ms, and Start
  pressed the moment it is allowed: no error, and the map complete and the same as above.
- **Tests:** `bash S/p56/tests26.sh` (S/p56/t26/summary.txt, all 12 exit 0). If finds-test fails only on a source pin
  because that file changed, re-record that pin with a dated comment. tools/check.mjs budgets: raise by at most 2.5 KB in
  all, with a dated note. `node tools/check.mjs` passes.

## The hero's code

As in PART17S.md: changes marked `// LOAD:` in hero-copy, a "Load drops (part 17s-b)" table appended to
hero-copy/CHANGES.md listing only what is kept, and S/codex/r17sb/hero-load.patch against S/hero-src (applies with
`patch -p1`). JOIN changes stay as they are.

## How to build and probe

From design/journey-map: `node tools/pack.mjs && node tools/pack-joined.mjs`. First, before any change, pack the
commit you start on and copy dist/journey-joined.html to S/codex/r17sb/j-ref.html and dist/journey-map.html to
S/codex/r17sb/m-ref.html: these are "17r" everywhere above (17r plus the diploma climb; S/load17/j17r.html is 17r
without it). Copy probes from O17 (loadtrace-gpu.cjs, visual-clock.cjs, visual-matrix.cjs, map-control.cjs,
compare-*.py) into S/codex/r17sb/ and change the copies. Run probes one at a time, each with a timeout.

## Report

Append `## Part 17s-b` to PART17-LAG.md in plain ASCII punctuation: what changed (files and functions), what step 2
found, the before and after task tables, and each bar's result. Leave tables, pictures and probe outputs in
S/codex/r17sb/.
