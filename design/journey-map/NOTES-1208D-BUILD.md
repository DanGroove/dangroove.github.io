# NOTES-1208 build report (fourth part): the name behind the loader, and a sooner burst

Date: 2026-12-08. Base: 7000966. Coded by hand, no Codex run.

## Dan's asks

- 21:49Z, "why does my name load in while the loading animation is loading?" and "can you show me all 3 options?". A private preview page filmed three versions on desktop and a throttled phone: 1, as it was (the jury's fix 3: the name painted under a mask and wiped in once measured, while the stars gather); 2, the name back behind the loader, typing in after the burst; 3, the name first with the loader choreographed around it.
- 22:27Z, "why does it take soooooo long for it to burst on phone??"
- 22:39Z, "im def going with 2 so lets fix those slowdowns".

## Why the burst came late on a phone

The burst waits for the hero's three boot gates (fonts, atlas, first frame), then the loader's own 0.76 s squeeze. Timed on staging's build 50 page in the cloud at 390x844 with 4x CPU and slow 4G (562.5 ms, 1.44 Mbps), boot marks read from the loader's worker messages:

| Step | Ends at | Takes |
| --- | --- | --- |
| The page arrives and parses (the hero's module is deferred) | 4.3 s | 4.3 s |
| Renderer, spark bursts, fonts | 5.1 s | 0.8 s |
| The atlas (every building, window and label drawn once) | 10.9 s | 5.8 s |
| Measures and the first frame | 11.6 s | 0.7 s |
| The loader's hold, shrink and swell | 12.3 s | 0.76 s |

The atlas is about 1.5 s of drawing at 4x CPU. The rest was waiting: it drew in 3 ms bites with a whole frame between each, and the map's own sliced build ran back to back beside it. Unthrottled at phone size the burst comes at 3.6 s, held by the loader's own clock (the stars take 2.4 s to form).

## What changed

1. **The name behind the loader (Dan's pick 2).** The jury's fix 3 is withdrawn: under motion the hero never takes `name-first`, so the name and the intro stay hidden behind the loader and type in after its burst, as before 6c3a84c. Its parts are gone: the wiping mask in join.css, `name-first` under motion and `readMarkAvoid` and `markCentre` in the hero copy (the mark forms at the screen's centre again; `star-labels.mjs` and `tools/page.mjs` are as they were before 6c3a84c, `loader-stars.mjs` too apart from item 2). The jury's fix 6 stays: under reduced motion there is no loader and the hero takes `name-first` once Outfit is in and the words are measured. join.css now holds the say block's mask only while the hero loads, so a later switch to reduced motion cannot hide the words.
2. **Bigger bites while the loader paints in its worker** (hero copy, `// LOAD (2026-12-08)`, listed in hero-copy/CHANGES.md): the boot's yield carries a bite, 16 ms while the loader's stars paint in their own worker (nothing of the main thread's own is on screen), else 3 ms as before. Used by the atlas, the mark's samples and the callouts' words.
3. **The map's sliced build waits for the hero** (main.mjs): while the hero still loads at the top, the slices wait until its loader has ended (or 12 s). The map stays unseen until built, input at the top waits for the hero (join.mjs), and early input or the 15 s deadline still finish the build at once, as before. A page opened at a stop (`jm-opening`) builds at once.
4. **The loader's script right after the hero's markup** (tools/pack-joined.mjs, dist only): before the hero fonts, the map's data and both modules, so its stars start once the hero is parsed. It is a classic script and still runs before both modules.

## Measured

Timed in the cloud on staging-like copies of both builds (the page as staging's build 50 serves it: its head line, Outfit by url, gzip), build 50 against this change, the runs alternated. Phone: 390x844, 4x CPU, slow 4G (562.5 ms, 1.44 Mbps), three runs each. Desktop: 1440x900, no throttling, two runs each. Medians, from the start of the navigation:

| | Build 50, phone | Now, phone | Build 50, desktop | Now, desktop |
| --- | --- | --- | --- | --- |
| The loader's stars start | 3.4 s | 1.9 s | 0.47 s | 0.35 s |
| The hero is ready (fonts, atlas, first frame) | 11.0 s | 7.5 s | 2.4 s | 1.2 s |
| The burst | 11.7 s | 8.5 s | 3.6 s | 3.5 s |
| The name starts to type in | shown at 4.3 s (fix 3) | 10.2 s | shown at 0.15 s | 5.4 s |
| The name has landed | 4.3 s | 12.1 s | 0.15 s | 8.3 s |
| Long tasks, in all | 8.0 s | 4.8 s | 6.6 s | 4.1 s |
| First contentful paint | 1.7 s | 8.5 s | 0.11 s | 1.5 s |
| Largest contentful paint | 1.7 s (the name) | 8.8 s (the intro) | 0.17 s (the name) | 3.7 s (the name) |

- On the phone the burst comes 3.2 s sooner and the main thread is blocked 3.2 s less. Of the three changes, the bigger bites gave about 1.7 s (medians 10.2 s and 11.9 s in the earlier runs), and the loader's script moved up and the map's build waiting for the hero gave the rest.
- On desktop the burst is held by the loader's own clock (its stars take 2.4 s to form, then the hold and the squeeze), so it hardly moves; the hero is ready 1.2 s sooner.
- First and largest paint: in build 50 the hero's words and controls painted over the loader (the jury's fix 3), so words showed at 1.7 s on the phone. With the name behind the loader again, nothing the browser counts as content paints on the phone until the burst, so the jury's speed numbers (its WPO area, phone LCP 0.84 s on build 50) will drop back. Keeping the header on screen through the loader, with the name still after the burst, would bring the first paint back near the start; that is Dan's call.

## Checks

- tools/check.mjs: pass; budgets unchanged (275.04 of 275.14, 386.54 of 386.65, 636.44 of 637.35 KB gzip).
- tools/launch-test.mjs L1 to L6: pass. L5 is rewritten for Dan's pick: under motion the hero never takes `name-first`, the name and the intro stay hidden while it loads, its letters type in after the burst (three or more distinct clips of the first letter after it), and at rest the name is whole, with no mask (1440x900 and 390x844).
- tools/keep-test.mjs K1 to K5: pass (K5 opens the page at a kept stop without the test clock: unseen until the map is built, then whole; the map builds at once there).
- tools/handoff-test.mjs H1 to H3: pass.
- The rebuild after the runs changed one comment in play.mjs only (the dist pages otherwise byte for byte as timed).

## For staging

- Hooks unchanged. `name-first` is no longer set on a first visit under motion (staging's LCP check expected it); it is set under reduced motion.
- In dist/journey-joined.html the loader's inline script now follows the hero's section directly (it came after the map's module).
