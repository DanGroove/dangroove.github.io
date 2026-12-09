# NOTES-1208 build report (sixth part): the jury's first screen

Date: 2026-12-08. Base: 38c8477. Coded by hand, no Codex run.

## Dan's ask

- The build 50 jury's first fix for the home (`/mnt/project-files/jury/scorecard-build50.md`, "What would move the score", item 1): "the start button as the site's own pill under the intro, visible from first paint, with the trail and red X along the hero's lower edge". Its critic had counted against the home that the only way into the map was "START THE JOURNEY", small grey caps in a corner that appear late.
- A mock of it went to Dan on the review page (desktop and phone, flipped against today). Dan, 23:41Z in this thread: "ok approved"; the project chat relayed his "both" (23:42Z) as the same yes. Dan's loader pick still holds (the name after the loader, 22:39Z), so under motion the pill comes in with the intro after the loader's burst, not from the first paint.

## What changed

1. **tools/pack-joined.mjs.** The joined page's hero gets two pieces of markup from the first byte, both outside the hero's own page: a row after the intro, `div.jm-start-row[data-start]` holding `button.jm-start` (Start the journey and its arrow, the map's own words from `COPY.steps.start`), and `svg.jm-trail[data-trail]` after the foot. The build fails if the intro or the foot is not where it expects them.
2. **join.css.** The pill is the map's cream pill as Next draws it: Paper ground, Ink words, Outfit 700 at 14 px, 44 px tall and at least 230 wide with the arrow 20 px from its right end (200 by 48 up to 640 px wide, as Next), 26 px under the intro (18 px below 720 px wide). The corner's words stand down under motion (hidden) but keep the foot's 44 px row, so Pause stays exactly where it was. The trail is the walked trail's dots (Paper at 55%, 1.3 px, round dots 7 px apart) and its X is the map's red (#F0484F, which is reserved for the X).
   - **Short screens.** Where the pill under the intro would push the crafts or Pause off the first screen (a landscape phone, up to 679 px tall; a phone under 630 px tall), the pill takes the corner's place in the foot row instead, beside Pause, as the corner's words did; the crafts keep the place they had. The foot, drawn over that spot, lets presses through to the pill (Pause keeps its own).
   - **The very shortest landscape screens** (up to 369 px tall: 740x360, 640x360, 568x320) have the crafts reaching down into that row, so the pill moves along it to stand under the picture, whose column starts at 52% of the width.
   - Reduced motion (which scrolls and has no step control) shows neither the pill nor the trail, and the corner keeps its words, as before.
3. **join.mjs.** The pill opens the journey (`JOURNEY.next()`), as the corner button did; no corner button is made where the pill exists. The trail is drawn for the hero's width (a gentle double wave from the left edge to the X, which stops 280 px short of the right edge on a wide screen and 110 px on a phone, clear of Pause). It stands down (`is-off`) wherever its highest dot over the crafts or the pill would come within 8 px of them: on a wide screen the crafts' closing rule, on a phone their last row's words (the rows have no rules there). It measures again on every resize of the hero or its say block, and on a switch from reduced motion.
4. **map.css.** On a real pointer's hover the pill floods posterRed with Paper words and its arrow moves 6 px, like Next (the earlier rule for the corner link already gave the Paper words and the arrow).
5. **hero-copy: entrance.mjs (marked `// JURY`, listed in hero-copy/CHANGES.md).** The entrance raises the pill inside its row once the intro's words have landed (2.75 to 3.35 s after the burst; the crafts follow from 3.1 s), and wipes the trail in from the left with the foot (3.95 to 4.55 s). Both pieces are optional: the hero's own page has neither and enters as before. CHANGES.md's LOAD row also gets a correction: a return from another page takes the 16 ms boot bites too (the loader's worker runs, hidden), not 3 ms.
6. **tools/launch-test.mjs.** L2's Start the journey check now asks for the pill's colours (Paper with Ink at rest, posterRed with Paper and the 6 px arrow on hover). A new part, L7, checks the first screen (see Checks).
7. **tools/check.mjs.** Budgets with one dated note: runtime +1.01 KB (276.39 of 276.45 KB), joined page +2.05 KB (639.30 of 639.40 KB); the map page keeps its budget (386.83 of 386.95 KB, with the pill's hover rule in map.css).

## Checks

All on the final build (dist md5 4d62faa9... joined, bd69577d... map).

- **The first screen at 24 sizes**, pictured after the entrance at the approved mock's moment of the loop: 1920x1080, 1536x864, 1440x900, 1366x768, 1280x800, 1280x720, 1024x768, 768x1024, 390x844, 412x730, 384x704, 390x664, 375x667, 360x640, 375x600, 320x568, and landscape 915x412, 844x390, 740x360, 730x412, 667x375, 667x340, 640x360, 568x320. No errors at any size, and a press at the pill's centre reaches the pill at every size.
  - The pill sits under the intro on every desktop and portrait phone of 630 px or more (1440x900: 230 by 44 at y 489, the crafts from 573 to 712; 390x844: 200 by 48 at y 627, the crafts to 776). It is in the foot row beside Pause on the landscape phones (844x390: y 334) and on 375x600 and 320x568, and under the picture at 740x360, 667x340, 640x360 and 568x320.
  - The crafts and Pause stay on screen at every size. At 320x568 the foot reaches 4 px past the bottom, as it did before.
  - The trail shows on every desktop and on portrait phones from 360x640 up. It stands down on the landscape phones and on 375x600 and 320x568.
  - Pause's place is unchanged from 38c8477 at every size compared (360x640, 320x568, 844x390, 915x412, 740x360, 667x340).
  - At 320x568 the first craft's two words cross mid-roll in the picture; 38c8477 shows the same at that moment, so it is not from this part.
- **The approved mock.** 1440x900 and 390x844 match it: the X at about 1168 px on desktop and 288 px on the phone, the pill under the intro, no corner words. The pill is 44 px tall on desktop (the mock said 46) and 48 on a phone, which are Next's own sizes.
- **The entrance**, held by the hero's own review hold (`__hero.entrance(t)`): the pill is below its row until 2.75 s, 11.9 px low at 2.9 s and in place at 3.4 s; the trail is covered at 3.9 s, 29% covered at 4.2 s and whole at 4.6 s; `entrance(null)` leaves no styles behind.
- **tools/launch-test.mjs**, all parts: pass (L1 to L7). L7 checks the pill under the intro, the Tab order and ring (the pill after the hero's links and before the crafts), the foot row kept, the trail clear of the crafts and off on a landscape phone, the held entrance, and reduced motion showing neither.
- **tools/keep-test.mjs** and **tools/handoff-test.mjs**: pass.
- **tools/check.mjs**: pass.
- **tools/sideways-test.mjs**: every step control row and card box is the same as on 38c8477, and every card picture is pixel for pixel the same as 38c8477's. Its 12 "picture changed" faults are against its 12-07 baseline, from fix 5's red buttons (NOTES-1208E-BUILD.md), as on 38c8477.
- **The PC's comb suites, run on the cloud's Chromium** (paths only rewritten):
  - comb-joined-reduced: pass.
  - comb-g3-layout: only its known H1 and H2 (H2's button at 844 and 730, H1's runestone at 412), exactly as on 38c8477 (and 9f1cc45, see NOTES-1208B-BUILD.md).
  - comb-a-browser: 18 faults, the same on both pages, the same 18 as on 38c8477, and none about the hero: its Lennardgard skyline selector no longer matches (the city moved 10 units, to 358 752), and the Lennard card meets the count at 360 x 640.
  - comb-g-layout and comb-g-hero: in the cloud both stop at 1440 x 900, where the hero takes about 33 s to be ready under the cloud's software drawing at twice the pixels, past their 24 s wait; 38c8477 takes the same (32.6 s). With the wait lengthened in a scratch copy only, comb-g-layout fails only on its known G9 (the compass tally Dan removed), exactly as 38c8477 does; its G8 checks (no overlap of the hero's links, name, crafts, pill and Pause, all on screen) pass at every size, 1440 x 900 included. comb-g-hero (Pause pressed, then the same boxes): pass at all six sizes, as on 38c8477.

## For staging

- New markup in the joined page's hero: `div.jm-start-row[data-start]` with `button.jm-start` inside `.hero-say`, right after `p.hero-lede`; `svg.jm-trail[data-trail]` as the hero's last child, after the foot. `.jm-start` is the pill now (a click still opens the journey).
- `[data-cue]` keeps its words ("Scroll for the journey") but is hidden under motion, with its 44 px row kept; reduced motion shows it as before. No corner button is made on the joined page any more.
- The hooks staging relies on are unchanged: `a.hero-mark`, `.hero-links`, `.hero-nav`, `.hero-say`, `skip-loader`, `.hero-loader`, `.hero.is-entering`, `window.__ready`, `window.__hero.loading/entering/entrance`, `window.__jm.handOff`, the end links and the cards.
- A return from another page (the kit calls `__hero.entrance(null)` at `__ready`) shows the pill and the trail at once with the rest; nothing new to call.
