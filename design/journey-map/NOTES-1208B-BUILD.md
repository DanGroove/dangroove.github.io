# NOTES-1208 build report (second part): phone step control, hovers, the jury's fixes 3, 4, 6, 9 and 14

Date: 2026-12-08. Base: 9f1cc45 (the first part). Coded by hand, no Codex run. Dan, 06:55Z: "also im not a fan of the buttons the span the entire bottom width of the screen on phone, can we make them the same as desktop?"; 07:01Z, to the Awwwards jury's fixes: "yes and show before and after". Staging's launch spec (A the phone control, B the hovers, D the jury's fixes by owner) set the targets; staging shows Dan each change before and after.

## A. The phone step control, as on desktop

Below the desktop breakpoint the desktop pieces now float, centred, 14 px above the bottom edge: the round back button (48 px) and the cream pill, 200 px wide whatever its words (the 14, 13 and 12 px steps and two balanced lines as before), 48 tall, gap 12, full round ends. No square bar and no band. The timeline sits 12 px above the control (`STEPS.nav.bar` 52 to 74, `STEPS.nav.phone` {h 48, w 200, up 14} in data.mjs; finds-test re-pinned). Explore keeps the band of its own buttons (explore.mjs). At 390 wide the back button and the pill take 260 px, 65 px clear each side (staging's mock: 258 with a 46 px back button).

## B. Hovers that answer (the jury's fix 1)

Only for a real pointer, `@media (hover: hover) and (pointer: fine)`, so nothing sticks after a tap; the focus ring and the 97% press stay. The cream pill floods to the poster red (`C.posterRed`, 5.5:1 with Paper; Paper on the traveller's red is 3.7:1) with Paper words and arrow, and the arrow moves 6 px its way (was 2); 200 ms on the background and the colour, the site's ease. The round back button and the outlined pill at the end (Back to the crossroads) fill Paper with Ink, border Paper. Let's chat answers like the pill; Start the journey's words go Paper and its arrow moves 6 px. Nothing answers while a move holds the buttons. Reduced motion keeps the colours and drops the move.

## D. The jury's fixes

**3, the name at once.** The name and the intro are painted from the first frame under a mask (join.css) and wait neither for the loader nor for the entrance. Once Outfit is in and their place is measured (the name's ink shift, the say block's rise), the hero takes `name-first` and the mask wipes them in (0.6 s, the intro 0.15 s behind). The entrance no longer types them; the camera settle, the crafts and the stars keep theirs. The loader's particle mark forms at the screen's centre as before unless it would cross the words; then beside them on a wide screen and above them on a tall one (hero copy, `// JURY:` and CHANGES.md). Its timing is unchanged: the spec's "cap the particle mark at about 0.8 s behind it" is read as "the words never wait on the mark", which now holds from the first frame. A shorter mark is one constant in the loader if Dan wants it.

Measured in the cloud (Chromium, the staged page served with gzip on localhost; the cloud runs about 2.3 times slower than the jury's machine, which read 5.7 s before):

| | Largest paint before | After |
| --- | --- | --- |
| 1440x900 | about 3.9 s (the name, once the entrance typed it) | 0.18 to 0.27 s (the name) |
| 390x844, 4x CPU, slow 4G | 12.97 s (the intro, after the loader) | 1.66 s (the name) |

On that throttled phone the words are painted at 1.66 s but wiped in at about 4.35 s: the module that measures them runs only once the whole page (576 KB gzip) has arrived, about 3.9 s on slow 4G. Showing them sooner there needs the page split (the other half of fix 14: the map's drawing as its own file), which is not part of this commit.

**4, one h1.** Joined under the hero, whose name is the page's h1, the map's hidden title is an h2 (main.mjs). The map on its own keeps its h1.

**6, reduced motion.** No loader at all: the words, the nav and the foot show from the first frame, on the picture's own ground (the hero's --ink) until its first draw; the say block shows at once when its fonts are in. The spark bursts are gathered after the hero shows (it never draws them under reduced motion), which shortens its boot. Empty find hints have no height (map.css), so nothing reads as hidden text. The jury's own pass (1440x900, frames every 400 ms from the load event): hidden texts 2 to 0, h1s 2 to 1, no loader. One change remains in its window: the picture and its stars drawing once, about 21% of the pixels at about load + 1.9 s in the cloud (before: the loader-to-hero swap, 25% at about 2.3 s). The hero's first draw waits on its atlas (about 1.2 s here); bringing it under the jury's 1.5 s needs work in the hero's art, not done here. The star field and the loop do not run under reduced motion, before or after.

**9, Pause.** 8 px of padding, taken back by a -8 px margin so its word stays put; its box is now 24 px tall or more and its press area is as before (join.css).

**14, the cheap part.** Traced, and already so before this commit: with the tab hidden (played to the page, since headless Chromium never hides one) and once the map is open, the hero's loop and stars draw nothing and its clock stands still; they draw again on return. No change. While the hero shows, the map's Explore label warm-up waits in a 120 ms timer (trip.mjs, untouched, its digest pinned): a class check that draws nothing, which browsers slow to once a second in a hidden tab.

## The tab's title

Dan's own words on staging's before and after page (09:31Z): "Danial Endrawes | Portfolio". COPY.docTitle (the tab, set at boot on both pages) and the joined page's served `<title>` (tools/pack-joined.mjs) now say exactly that, so staging's patch can stop. finds-test's data.mjs pin (4273674300) covers it with STEPS.nav.

## Hooks

Unchanged. The hero takes one new class, `name-first`, once the words are measured. Return mode (`skip-loader`) is untouched: no mask, no loader, the header steady, the rest fading in after `window.__ready`. It could also paint the name at once; staging's call.

## Checks

- tools/launch-test.mjs (new), all pass: L1 the phone control (390x844, 360x640, 320x568; the map and a stop), L2 the hovers by a real pointer, L3 one h1, Pause and the empty hints, L4 reduced motion, L5 the name or the intro as the largest paint while the loader runs, shown over it, L6 the pause trace.
- Pass: check (budgets: runtime and standalone +2 KB, joined +5 KB, one dated note: 270.68, 382.13, 632.71 KB gzip), finds (data.mjs re-pinned), explore, steps, keep K1 to K5 (K5 alone: under a heavy load it can read #jm at 0.996 opacity, the race noted in part 1).
- notes1207b and sideways: their card checks now expect every phone card exactly STEPS.nav.bar - 52 = 22 px higher (the taller band under the timeline), its size and its picture unchanged; desktop cards unchanged. The rest of notes1207b passes. The card pictures are the same before and after this commit, apart from one-level noise in a few edge pixels that comes and goes from run to run on 9f1cc45 too (notes1207b's desktop laurier: three pixels on its right edge, about one run in two). Four of sideways' pictures (desktop hmc1, mohawk, hmc2 and phone hmc2) already differed from its 12-07 baseline on 9f1cc45 (the map behind the corners; hmc2's took line went from 26 to 28 pages on 12-07).
- Pass on a snapshot (the cloud's browser): comb-r-compass, comb-s-raster, comb-s-idle, comb-t-words, comb-t-legend, comb-t-ash, comb-t-beacon, comb-t-spatial, comb-g-bar, comb-p-bar, comb-joined-reduced, comb-g-hero (its fixture's 24 s wait for the hero lengthened in the snapshot only; the cloud's software GL is slower than the PC).
- The same on 9f1cc45, so not from this commit: layout-test (its DOM stub has no canvas), notes1207 (Lennard's dates against its 12-07 baseline), crit37 (253 of 256: A9, the runestone sheet has two close buttons, at three sizes), comb-g-layout (G9: the compass tally Dan removed on 11-28), comb-g3-layout (H1, H2), comb-behaviour (4), comb-reduced (1). comb-m2-bar asserts the PC's Edge and cannot run in the cloud.
