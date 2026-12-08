# NOTES-1208 build report (first part): steady return, kept progress, Reset map, Let's chat

Date: 2026-12-08. Base: 7976b0f (map note 9). Coded by hand, no Codex run. Dan, 06:43Z: "some map elements pop in and out when clicking on journey. the map should remember progress and there should be a reset map button. wherever it says lets talk, change it to lets chat". The staging thread asked for the launch title and for the page to be findable (07:20Z). The second part (the phone step control in the desktop form, hovers, the jury's fixes) follows in its own commit.

## R1. Back on Journey, no map pieces pop in and out

Cause: back from another page the hero skips its loader and its art waits unseen until the hero is ready, then fades in (staging's return mode). Through that wait the map's finds, lights and compass showed for about 2.5 s and then faded out under the art. Now `#jm[data-under]` keeps the map, its compass words and the nova unseen until the hero's art is fully shown (join.mjs, join.css); starting the journey or 15 s lets it show at once. The test clock (`?t`) skips the hold. Filmed back from Work at 1440x900 and 390x844 (header link, real time): no map piece shows before the hero.

## R2. The map remembers progress

keep.mjs keeps, in this browser's local storage under `jm-progress` (version 1), what was found and the beat the map rests at: the found list, each find's own state (its `o.keep()` and `o.restore()`, in its module), the chests (digs, open, the order they opened in) and the comet's laps (done, knots turned). Nothing leaves the browser. It saves soon after a find counts or plays (at most once each 0.4 s), on arrival at a beat, every 5 s while the page is shown, and when the page is hidden or left. A later load, a reload or a return from another page opens at the kept beat with every find back in its settled state: no flights, popups, camera moves or comet. A kept beat of `top` (or none) opens at the hero as before. An address with the test clock (`?t`) or a fixed beat (`?beat=`, the tests' and reviews' openings) keeps nothing, neither reading nor saving, unless `?keep` is given too; then `?beat=` wins over the kept beat. A broken, unknown or older save is ignored, and one find that cannot be restored is left as new without stopping the rest.

Opened at a kept stop, nothing covers the map while its slices are built, and its markers, trail and buttons showed for about 0.2 s before the island. The page now waits unseen (`jm-opening`) until the map is built and drawn at that stop, then fades in whole in 0.4 s (main.mjs, map.css). Reduced motion scrolls to the kept stop after its first layout and then shows at once. Filmed at 1440x900 and 390x844, a later visit and a return from Work: dark, then the whole map at the stop with its card.

## R3. Reset map

A small reset arrow sits at the end of the found count once anything is found or a chest is open (timeline.mjs, aria-label and title "Reset map"). A press asks "Reset map?" in a bubble above the count (below it on a phone while the count sits at the top over a card), with Reset and Cancel, Cancel focused. Cancel, Escape, a second press of the arrow, a press anywhere else or a move to another beat puts the question away; the count keeps its width and the timeline is not covered. Reset forgets the kept progress and the hammer game's best, fades to ink and loads the page again from the top (at once under reduced motion).

## R4. Words

- The footer button reads "Let's chat" (was "Let's talk"); its class `ft-talk` stays.
- The tab and the joined page's served title read "Danial Endrawes | From first sketch to final cut" (COPY.docTitle, tools/pack-joined.mjs), and the joined page drops `noindex`: staging's words for launch, which go to Dan with the rest. Staging's head line keeps the description, share tags and icon.

## Hooks

No staging hook changed: the hero's, the cards', the chests' and the journey end's (`button.ft-talk` keeps its class; the kit finds it by either word).

## Checks

- tools/keep-test.mjs (new): K1 real presses at 1440x900 and 390x844 (Toronto, a chest dug three times and opened, Escape, Next to Laurier), a reload back at Laurier with 2/12 and 1/5, the chest open and Toronto lit; the question inside the window and clear of the count, the step buttons, the timeline and the open card; Cancel; Reset back to a fresh top with nothing kept. K2 a save of every find in its last state (12/12, 5/5, knots turned, serpent asleep, no comet) and one part-way come back and save again unchanged. K3 reduced motion opens at the kept stop (both sizes) and saves a find. K4 `?t` keeps nothing, `?beat=` alone (real clock) opens there and leaves the kept progress untouched, with `?keep` `?beat=` wins, a broken or version 2 save starts fresh. K5 opened at a kept stop on the real clock, traced: `jm-opening` holds until the map's build is done, then the page shows (both sizes). PASS, no page errors.
- tools/check.mjs: PASS with each gzip budget +6 KB (one dated note): runtime 269.21 / 269.34 KB, standalone 380.87 / 381.35 KB, joined 628.79 / 629.05 KB.
- Standing suite on a copy of this folder (finds, explore, steps, check, comb-r-compass, comb-s-raster, comb-s-idle, comb-t-words, comb-t-legend, comb-t-ash, comb-t-beacon, comb-t-spatial): two failed on f2a2eb9 and pass after its follow-up. finds-test pinned the old data.mjs; it is re-pinned (dated note) for the three copy changes only (Let's chat, COPY.reset, COPY.docTitle). comb-t-ash loads `?beat=` pages one after another in one browser, and the progress kept by one load changed the next; a `?beat=` address now keeps nothing unless `?keep` (keep.mjs, K4 has a real-clock run). The other ten passed unchanged.
