# NOTES-1209B build report: Pause and Play on the first screen

Date: 2026-12-09. Base: 2bfb08a (NOTES-1209, the minimap box). Coded by hand, no Codex run.

## Dan's ask

- On the live site, 12-09 04:19Z: "pause and play on the home page dont work".
- The button is the hero's Pause (Play while paused), bottom right of the journey's first screen.

## Cause

- The hero's `draw()` wrote Pause's word on every frame (`pause.textContent = stopped || reduced.matches ? 'Play' : 'Pause'`), so the button's text node was replaced 60 to 240 times a second.
- The button has a bigger press area, an absolutely placed `::after` over the word (journey.css; join.css trims it to `inset: -7px 0`). With that under the pointer, Chrome (157 here) sends no click for a mouse press when the button's text is replaced between the press and the release. A real click takes longer than one frame, so Pause never answered a mouse.
- Shown on the live site's own files (gh-pages e0097f3) after the entrance at 640 x 400, 1024 x 640 and 1440 x 900: pointerdown, mousedown, pointerup and mouseup all reach the button, then no click. Every press was lost, from an instant press after the pointer rested on the button to a 250 ms hold. With the `::after` removed, or with the word written only on a change, every press clicks.
- Why no test caught it: Playwright's `mouse.click` presses and releases within one frame, before a redraw. A tap on a phone clicked too (390 x 844, holds of 0 to 250 ms).
- Not the new first-screen pill or the name-behind-loader change: the per-frame write and the press area are both from the hero copy of 11-23. Nothing else on the page rewrites a control's contents per frame (a 2 s MutationObserver watch on the first screen, at the first stop and while moving found only Pause). The crafts and the picture (which changes the craft) clicked with held presses on the live files.

## What changed

1. **hero-copy/design/journey-hero/take-2/play.mjs, `draw()`.** The word is written only when it differs from the one shown. Marked `// LIVE (2026-12-09)` and listed in hero-copy/CHANGES.md.
2. **tools/check.mjs.** The joined page's limit +0.10 KB with one dated note (641.41 KB of 641.50).
3. **dist** rebuilt (journey-joined.html; journey-map.html has no hero).

## Checks

- **Held presses** on the rebuilt joined page after the entrance, 0, 30, 60, 100, 150 and 250 ms, each after the pointer rests on the button: all click at 640 x 400 and 1440 x 900 by mouse and at 390 x 844 by touch. The same presses on the live files: none click by mouse.
- **Every first-screen control** with a 300 ms rest and a 100 ms hold at 1024 x 640: the picture, the four crafts and Pause all click (Pause was the only one lost on the live files).
- **Pause holds the picture**: after the click the label reads Play and the loop time stays still for 700 ms; Play resumes it.
- **Ways back to the first screen** on the live files (instant clicks; the fix does not touch them): a reload, a return from Work through the header, Back to the top from the first stop, and the wheel down to the first stop and back up. Each lands with Pause on top under the pointer and working.
- **Tests**: check.mjs; the 12 standing tests (finds, explore, steps, check and comb-r-compass, comb-s-raster, comb-s-idle, comb-t-words, comb-t-legend, comb-t-ash, comb-t-beacon, comb-t-spatial), launch-test, keep-test and handoff-test on the built pages.

## For staging

- Pin this commit; only dist/journey-joined.html changed (the map page has no hero). Hooks unchanged.
- A check that clicks Pause should press and release with a pause between them (or rest the pointer first): an instant click passed on the broken build.
