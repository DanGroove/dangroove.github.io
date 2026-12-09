# NOTES-1209 build report: the minimap's zoom box at 125%

Date: 2026-12-09. Base: a36c775 (NOTES-1208 part 7). Coded by hand, no Codex run.

## Dan's ask

- On the live site, 12-09 03:33Z, with a screenshot of the minimap taken at Windows 125%: "i still have see this", then "thats the zoom level rectangle, its still not accurate and its not attached".
- The box is the minimap's view rect: the part of the map on screen. On 12-06 it was fixed for wide windows (ac75cb4, clipped half a stroke inside the map), checked only at 100%.

## Cause

- The view rect is four strips (`.mm-edge`), each a 1 px box stretched by its transform (part 17c: a move needs no SVG layout). Chrome lays out and paints in device pixels and rounds a box to whole device pixels before its transform. At 125% a 1 px box is 1.25 device pixels and is drawn as 1, so every strip came out at 0.8 of its length: the top and bottom stopped short of the right side (about 20 device px in Dan's screenshot) and the sides stopped short of the bottom. At 150% and 175% the box rounds to 2 device pixels, so the strips ran 1.33 and 1.14 times too long, past the corners to the minimap's edge. At 100% and 200% the rounding is exact, which is why every earlier check (at 100%) drew a closed box.
- In the cloud it shows only with a real scale factor (`--force-device-scale-factor`). Playwright's emulated `deviceScaleFactor` does not round the box this way, so a check at an emulated 1.25 draws a closed box.

## What changed

1. **map.css.** `.mm-edge` is a 100 x 100 px box (a whole number of device pixels at 100, 110, 125, 150, 175, 200, 250 and 300%) with `transform: scale(0)` until it is placed.
2. **trip.mjs, tripApply.** The rect's numbers are unchanged (the screen's area of the map, clipped half a stroke inside the map's own area). Its outer edges are rounded to whole device pixels and each strip is placed and sized in device pixels (`translate(a/d px, b/d px) scale(w/d/100, h/d/100)`), so the four tile a stroke `max(1, floor(dpr))` device pixels thick (the rule Chrome uses for the frame's own 1 px border) with no overlap and no gap: top and bottom take the corners, the sides fit between them. The comment above it is updated.
3. **tools/finds-test.mjs** re-records its trip.mjs pin (dated note). **tools/check.mjs**: limits +0.20/+0.10/+0.10 KB (runtime/map/joined) with one dated note (276.57, 386.99 and 641.34 KB).
4. **dist** rebuilt (journey-map.html, journey-joined.html).

## Checks

All with a real scale factor. Each case is shot twice, with the box shown and hidden, so the box's own pixels are the difference. The expected box comes from the map itself, not from the minimap's code: a 600 x 900 rect added to svg#map's camera group, its bounds on screen intersected with the window and mapped into the minimap.

- **At rest, 34 cases**: 1536x864 at 125% (all six stops); 3072x1600 and 1535x863 at 125%; 1280x720 and 2560x1340 at 150%; 1097x617 at 175%; 1920x1080 and 1024x768 at 100%; 1440x900 at 200%; 1745x982 at 110%; 1536x864 at 250% (Laurier, Mohawk and Lennard each). Every box is closed with one even stroke (1 device px up to 175%, 2 at 200% and 250%), every side continuous (the only unlit pixels are where it crosses a paper-coloured stop ring, which is its own colour), and each side's centre line is within 0.9 device px of the edge of what is on screen.
- **Mid-glide, 36 frames** (the test clock; Next from a stop, stopped at 150 ms to 3.3 s): 125% from Laurier, 150% from HMC again, and 200% from Mohawk, where the strips are on their own layers while moving (17r). All closed, within 0.7 device px.
- **The joined page** at 125% (Laurier, Lennard): the same boxes as the map page.
- **The old build** (a36c775) at 125% and 150%: Dan's short, open sides at 125%, and strips past the corners at 150%.
- **Tests** on the built pages: the 12 standing tests (finds, explore, steps, check and comb-r-compass, comb-s-raster, comb-s-idle, comb-t-words, comb-t-legend, comb-t-ash, comb-t-beacon, comb-t-spatial), launch-test (L1 to L8), keep-test and handoff-test: all pass. A missing space in the new line was then put back (`const d = globalThis...`): the final pages differ from the tested ones by that one space only; finds-test (its pin re-recorded for it), check.mjs and the box probe at 125% (Laurier, Lennard) and 150% (the joined page) pass on them.

## For staging

- Pin the commit for a live update: Dan reported this on the live site and asked for it fixed there.
- Files: trip.mjs, map.css, the two dist pages, and the two tools above. No hook changes: `.mini`, `.mm-over`, `.mm-edge` and `.mm-stop` keep their names and places.
