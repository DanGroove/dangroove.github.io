# NOTES-1207: Dan's two staging notes, and round 2 of the sideways cards

Date: 2026-12-07. Starting point: 97bb588 (SIDEWAYS-1206 round 1). Frozen copies: S/crit37/v37s1/ (97bb588) and S/crit37/v37w1/ (1c50e5a, before round 1). Dan's two notes came from the whole-site staging preview at 03:57Z and 03:58Z; the staging thread measured them in /mnt/project-files/site-staging/comments/map-notes-12-07.md (the brief below carries what you need; do not open that folder).

Three items, in this order.

## N1. The step row animates in

Dan, on the overview ("The saga so far"), with a box drawn round the back arrow and Set out: "can we have these buttons animate in?"

Today the row waits for the camera to land, then `.go-reveal` runs `goReveal`, a plain 0.3 s opacity fade of the whole row (`--go-reveal`, from `STEPS.reveal`), and the row's own `animationend` starts the first shine (steps.mjs, `stepsFirstShine`). Next to the markers (about 0.8 s), the timeline (0.4 s) and the found count (0.7 s) fading in, the row reads as popping on.

Design calls:
- Each button rises 14 px as it fades in, over 0.5 s with an ease-out (`cubic-bezier(.2,.7,.2,1)`): the back arrow first, Set out 80 ms after it. Move the buttons with the `translate` property; the row keeps its own `transform: translateX(-50%)`.
- The first shine starts once Set out has landed (the row's reveal ends after its last button).
- The same entrance wherever `.go-reveal` runs: the map's first reveal, and the end row with Explore the map; on phones the bar fades in as today and its buttons rise inside it.
- A press during the entrance still works (no change to pointer events or the press lock).
- `STEPS.reveal` stays 0.3 s for the arrow nudge; give the entrance its own numbers next to it in STEPS.
- Reduced motion has no step row (it scrolls); if a row ever shows with reduced motion, a plain fade.

## N2. The red star on the timeline

Dan, with the HMC, again card open: "where the red star is isnt accurate at times, pls double check the timline".

Measured by staging at 1440x900 and 390x844: every stop rests the star inside its own bar except HMC Connections (hmc1), which rests at 2019.46, over Mohawk's bar and between its own two summer bars; and from there the star runs backward, from August 2020 to January 2019, on the way to Mohawk. Cause: `STOP_DATES` (trip.mjs) runs from a stop's first span's start to its last span's end, so hmc1's hold spans April 2018 to August 2020.

Design call: a stop's dates are its first unbroken run of spans (spans that touch or overlap merge). hmc1 then rests in summer 2018 and its leg runs forward to Mohawk; Lennard stays October 2023 to now; the other stops have one span and do not change.

Checks: `dateAt` never goes down as P goes up (sample it densely over the whole trip); every stop's rest (`progressForStop`) sits inside one of its own spans, and on screen the star sits inside that stop's bar at 1440x900 and 390x844; a drag along the timeline still lands on the date under the finger (`progressForDate`); pressing the 2020 HMC bar still goes to HMC Connections; for every other stop, `STOP_DATES`, its rest date and its pieces are unchanged.

## S2. Sideways cards, round 2

Do the "Round 2" section of SIDEWAYS-1206.md as written (no scroll for a small overflow; a scrolling card keeps its button in its bottom row, `.c-body` scrolls and `.c-foot` stays pinned; fades on the scroll box only), with its checks in tools/sideways-test.mjs. Its output folder moves from S/codex/sideways1206/ to S/codex/notes1207/.

## Checks for the whole pass

- tools/notes1207-test.mjs (new) for N1 and N2. N1 at 1440x900 and 390x844 on dist/journey-joined.html: real presses from the hero to the overview, per-frame opacity and translate of both buttons through the entrance (the back arrow leads, both end at rest, the first shine starts after Set out lands), one real press on Set out during its entrance goes to Laurier, and the end row (Explore the map) gets the same entrance. N2 as listed above.
- tools/sideways-test.mjs as in SIDEWAYS-1206.md round 2, once on S/crit37/v37s1/ and once on the build.
- At 1440x900 and 390x844 every card's box and picture still match S/crit37/v37w1/.
- Then `bash S/p56/tests26.sh` once (12 standing tests, about 5 minutes) and `node tools/check.mjs`.

Limits: no new work per frame while the camera moves; the lag parts' paths and the six L-guard sections (glidePrep, glideEval, pathWalk, tripRasters, tripLiveFrame, tripApply) byte-identical; the staging site's hooks exactly as they are (the hero's `a.hero-mark` and `.hero-links`; `button.c-btn` in `.c-card`; `h2.c-h` with id `h-<stop>`; `button.pop-link` with `.pop-k`; `data-chest`; `.ft-links`, `button.ft-talk`, `.ft-big .ft-link`, `.ft-small .ft-link`; `skip-loader`, `.hero-loader`, `.hero.is-entering`, `.hero-nav`, `.hero-say`, `window.__ready`, `window.__hero`); explanatory comments kept, and a new one for each new piece; the "Preview only | Depth" switch keeps its function; Diploma B untouched; Dan's copy, pictures and media byte for byte; red stays reserved for the traveller, the X, the find markers and the playhead.

## N3. Muninn's reel opens to his right (follow-up, by hand)

Dan, on the staging preview at 04:55Z: "the animation needs to be to the right of munin, its inconsistent on where it pops up and stays". Staging measured it from the overview: at 1366x768 and 1440x900 the memory reel opens to Muninn's right, but at 1920x1080 and 2560x1440 it opens above the tree, centred on the screen, because `o.sheetResize` (findcreatures.mjs) put it above whenever the tree's top cleared the ceiling by the reel's height plus 62 px.

Design call: a laptop or desktop window with room for the reel to the right of the birds and tree always opens it there, 12 px from them, level with Muninn (its middle on his), clamped inside the window and clear of the step buttons, and it stays there while it plays. A narrower window opens it above the birds when it clears them by 12 px; otherwise it keeps the old clamp. Phones are unchanged. A small placement change, so it was made by hand after the Codex pass; tools/notes1207-reel-test.mjs checks it.
