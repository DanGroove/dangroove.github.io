# NOTES-1208 build report (fifth part): the stop cards' action buttons in the site's red

Date: 2026-12-08. Base: 3f4a901. Coded by hand, no Codex run.

## Dan's ask

- The build 50 jury's fix 5 (critic fix 4, "site-red action buttons on the employer cards"). Dan, 22:50Z, through the project chat: "ok lets do the employer colors thing, i assume that its ONLY the buttons and not the whole card?" Yes: only the buttons.

## What changed

1. **map.css.** `.c-btn` (See the case study, on every stop card) takes the site's red, `C.posterRed` #C0262E, with Paper #F7F6F3 words and arrow on every card (5.46:1). It is the red the cream pills fill with on hover (Next, Let's chat). On a real pointer's hover, not while a move holds the buttons, it deepens to 82% of the red with 18% Ink (#A12329, 6.97:1) and its arrow moves 6 px, as the other pills' arrows do; under reduced motion the colour changes and the arrow stays. The arrow follows the words (the Interkom card's own red arrow is gone with its dark button). The cards keep everything else: grounds, bands, panels, date pills, logos, crafts.
2. **cards.mjs.** The card no longer sets `--btn`, `--btx`, `--panel-btn`, `--panel-btx` or `--arrow`, and `.has-panel` no longer maps them, since nothing reads them. The palettes' button colours stay in data.mjs (its digest is pinned) and check.mjs still checks them as data.
3. **tools/check.mjs.** A new check reads the button rule as drawn (the red ground, Paper words) and its contrast at rest and on hover (4.5:1 or more). The runtime and map page budgets rise 0.3 KB each with a dated note (275.27 of 275.44 KB, 386.79 of 386.95 KB gzip); the joined page stays inside its own (636.67 of 637.35 KB).
4. **tools/sideways-test.mjs, crit37-test.mjs, notes1206-test.mjs.** Their boot waits poll every 100 ms (see Checks; a follow-up to 3f4a901, not part of the buttons).

## Checks

- tools/sideways-test.mjs on this build (`fix5b`) and on 3f4a901's dist (`pre5`), same harness: the 48 short landscape rows (gaps, pinned buttons, body scrolling, swipes, wheels, boxes) are identical; on all twelve normal cards (1440x900, 390x844) every changed pixel lies inside the button's box, and nowhere else. Both runs report the normal pictures as changed against the 12-07 baseline: `pre5` the seven it already differed in (hmc1, hmc2 and mohawk at the corners where the map shows behind, as noted on 12-07; laurier and lennard at 1440 by 1 level on a few edge pixels; 390 hmc1 byte for byte only, its pixels equal), `fix5b` all twelve, by the buttons.
- The frozen-clock tests (sideways-test, crit37-test, notes1206-test) waited for the map on a `waitForFunction` polled on `requestAnimationFrame`, which their clock freezes. 3f4a901's hold makes the map's sliced build wait for the hero, which under that clock only the 15 s fallback releases, so the first check failed and no second one came: all ten sideways cases timed out at 60 s. Those boot waits now poll every 100 ms (dated note in each file); nothing else in them changed. The joined page's boot is unchanged; a real browser releases the hold when the hero is ready (see NOTES-1208D-BUILD.md).
- tools/check.mjs: pass.
- Only the buttons changed: each stop opened by `?beat=` on dist/journey-map.html before and after, the card at rest (after the camera's last glide), pictured at 1440x900 and 390x844 at 2x. Over all twelve pairs, no pixel inside a card and outside its button's box (2 px margin) differs by more than 8 levels; inside, 28,267 to 62,855 pixels changed per button. The computed button is rgb(192, 38, 46) with rgb(247, 246, 243) words on all six cards, and a real pointer over it gives the hover red.
- Seen while picturing, not from this change: a card opened by `?beat=` usually glides about 12 px left over 2 to 3 s after load and leans slightly (its face grows 2.9 by 4.2 px), and in some loads it stays put without the lean. Both happen on the build before this change. Worth a look before launch, since a page opened at a kept stop takes the same path.

## For staging

- Hooks unchanged: `button.c-btn` inside `.c-card`, its words and aria-label are as they were.
