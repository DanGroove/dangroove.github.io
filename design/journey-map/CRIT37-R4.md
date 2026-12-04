# Journey map: the round 4 critique fixes (CRIT37-R4)

On this brief's commit, after the sideways build (bf8be99, CRIT37-SIDEWAYS-BUILD.md). Two critics reviewed the C, D, content and sideways builds together in round 4 of 5, debated, and both signed an agreement of seven fixes, F1 to F7. Build exactly those. Round 5, the last, judges your build.

You write the code, write and run the checks, and report what you measured. Claude reviews your build by hand afterwards, so report numbers and pictures; do not sign anything off as "looks right".

S below is /tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad. The frozen reference build is S/crit37/v37x/ (journey-joined.html, journey-map.html, media/), the same bytes as dist/ at this brief's commit. "v37x" below means that build. The agreement, with the measurements behind it, is S/crit37/r4/AGREEMENT.md (read only), and Claude's probes are in S/crit37/r4/agree/ (read only; copy a script into your output folder to reuse it).

## What to do

### F1. Larger card pieces on phones and short laptop windows (V25)
- Cards go compact when `VIEW.phone || VIEW.h <= 720` (cards.mjs:79), and a compact card's piece is an 84 px column today (map.css `.c-compact .c-body`), so phones and short laptop windows such as 1366x657 show 84x37 to 86x57 thumbnails.
- CSS only (map.css). Scope both rules to cards that have a piece and are not the reduced-motion document: `html:not(.rm) .c-compact .c-body:has(.c-side)` (only a card with a piece has `.c-side`, cards.mjs:47).
  - Portrait phones (the max-width 640 query): a 140 px piece column at 3:2, beside "Took with me" as now. map.css:748 sets 16:7 for every phone piece; keep 16:7 for the reduced-motion document and make these pieces 3:2.
  - Short laptop windows (min-width 641 px and min-height 441 px, compact cards): a 168 px column at 3:2, caption on one line.
- Laurier (no piece), the reduced-motion document, full desktop cards and short landscape (F2) do not change.
- Check, both pages:
  - 390x844, 412x915 and 360x740 (touch), each stop with a piece at rest after a real Next glide: piece 130 px wide or more at 3:2; caption 2 lines or fewer; the card's top 40 px or more below the stop's marker; the card inside the screen and 8 px or more above the go bar; no overflow in `.c-in`, `.c-body`, `.c-main`, `.c-take`, `.c-side` (scrollHeight <= clientHeight + 1).
  - 1366x657 and 1280x720 (mouse, no touch): piece 160 px wide or more at 3:2; caption on one line; the card inside the screen, 8 px or more from the go bar, the "Preview only | Depth" switch and the minimap; no overflow.
  - Pixel-equal to v37x: the Laurier card at those five sizes, the reduced-motion document at 412x915, every card at 1440x900 and 1920x950. Take the v37x side in the same run as your build's side (two runs of v37x at 1280x720 placed Laurier 7 px apart).

### F2. Sideways card pieces (V26)
- In the short-landscape query (max-height 440 and min-width 641), cards with a piece (F1's scope) get a 120 px third column, `minmax(0,1.6fr) minmax(0,1fr) 120px`, at 3:2. Today it is 76 px.
- Check, 915x412, 844x390 and 730x412, both pages, each stop at rest: piece 120 px wide or more; caption 2 lines or fewer; the card inside the screen; no overflow; Laurier pixel-equal to v37x.

### F3. The poster face: the Close clear of WANTED, the free height shared (V23, V24)
- Today `.rubbing-sheet .poster-back { display: block }` (map.css:370) overrides `.pz-back`'s flex column, so the stack starts at the 22 px padding, the round Close (44 px at 8 px from the corner, at every scale) sits on "WANTED", and 114 px of the paper's foot holds only the stamp. Moving the stack down alone puts REWARD on the stamp (REWARD's text box ends at x 287.6 and the stamp's box starts at 287.1 at 412x915).
- The rules Claude measured at six sizes (S/crit37/r4/agree/ev/poster.txt, candidate C). The `pz-` classes are used by the rune sheet alone (findsheets.mjs:125), so edit the base rules in place rather than adding overrides:
  - `.rubbing-sheet .poster-back`: no `display: block` (so `.pz-back`'s flex column applies), and `padding-top: calc(62px * var(--sheet-unit, 1))` (the Close's 8 + 44 px, WANTED's text box rising 6 px above its line box, plus 4).
  - The blocks' vertical margins become 0, and the free height is shared by auto margins above WANTED, above the photo, above "ONE DESIGNER", above REWARD and below REWARD. "ONE DESIGNER" keeps its 8 px to its two lines.
  - `.pz-stamp` moves to `right: 6px` (from 18 px).
- Check, on the poster face after "Rub it for me" and Flip by real taps (clicks at 1440), at 390x844, 412x915, 1440x900, 915x412, 844x390 and 730x412, and at 412x915 in reduced motion:
  - WANTED's text box (a Range over its text) 4 px or more from the Close's box.
  - The spaces between the blocks, measured between the text boxes (Range rects) of WANTED, the name, the lines and REWARD and the photo's box: at unit 1 (390x844, 412x915, 1440x900) the four from above WANTED (from the padding edge) to above REWARD equal within 8 px, and the space below REWARD (to the paper's bottom) 30 px or more, because the stamp sits in that band; sideways (915x412, 844x390, 730x412) all five equal within 4 px. The name 8 px above its lines.
  - The stamp's circle (its box centre plus or minus 23 px times the paper's scale) 8 px or more from REWARD's text box and from the photo, inside the paper and clear of `.pz-fold`.
  - The photo square at its v37x size (248, 138, 129 px); the controls inside the screen.
  - The rubbing face pixel-equal to v37x before the flip.

### F4. A brighter comet head, larger where there is room (V27)
- findall.mjs, `o.start` (lines 21 and 22 today; outside the lag parts and the L-guard sections):
  - The `comet-glow` gradient gets a solid core: stops paper at 0, paper at 0.35, paper with opacity 0 at 1.
  - The head's radius becomes `10 / VIEW.s0` when `VIEW.h > 720`, and stays `4.5 / VIEW.s0` otherwise (C5's frame clears the bar by only 8.7 px with today's head at 915x412).
- Check, with the comet probe (`DAN_COMET`, as run in round 4): at 1440x900, 412x915 and 390x844 the head is 18 to 22 px and C5's gap with the head counted is 8 px or more; at 915x412 the head and the gap are unchanged from v37x; at all four, the head's peak brightness at 50 % of the pass is above the dash's; D5's checks hold; no head in reduced motion.

### F5. The mist's done line (V28)
- After the mist is lifted, its hint still says "Press or wipe to clear it." (it did in v37r2 too). Add `doneHint: 'The mist of 2020 has lifted.'` to `FIND_PLAY.mist` (data.mjs), and follow ash's pattern (`FIND_PLAY.ash.doneHint`, findwater.mjs:80, findkit.mjs:484):
  - set the hint to it in `lift()` when the mist has the camera;
  - return it from `findHint('mist')` once `FD.list.mist.lifted`;
  - in motion and in reduced motion.
- The mist's accessible name drops its instruction after the lift: it becomes "The mist of 2020 has lifted." (today it stays "The mist of 2020. Press or wipe to clear it.").
- Check, 412x915 (touch wipe) and 1440x900 (mouse wipe, and Enter three times), motion and reduced motion: right after the lift, and after leaving the mist and focusing it again, the hint and the accessible name read the new line; the mist's focus camera unchanged within 1 px; no other find's hint or name changes.

### F6. No console warning on the fog lift (I10)
- findwater.mjs:18: the first keyframe copies the SVG `transform` attribute (`translate(7.3e-16 0)`, SVG syntax) into a CSS keyframe, which the browser rejects with a warning. Delete `transform:drift.getAttribute('transform')||'translate(0px,0px)',` so the first keyframe is `{opacity:1}`.
- Check, 412x915 (touch drag) and 1440x900 (mouse drag): no keyframe warning in the console; D12's samples (translate x and opacity at 0, 0.3, 0.6, 1.0 and 1.6 s) within 2 px and 0.05 of v37x.

### F7. The rune sheet opens on "Rub it for me" (I11)
- findkit.mjs:404 focuses the sheet's Close when the fade-in ends (motion only), so a keyboard user's Enter then closes the find. Focus `.rub-do:not([hidden])` when the sheet has one, and the Close otherwise, as now. Keep the DOM order, so the Close stays first in Tab order (D7).
- Check, 1440x900 (keyboard) and 412x915, motion and reduced motion: Enter on the stone opens the sheet with focus on "Rub it for me"; Enter rubs; at the end focus is on Flip; Shift+Tab from "Rub it for me" reaches the Close; Esc returns focus to the stone; the reel, the hammer and the chests still open with focus on their Close.

## Checks, tests and budget
1. Before any change, copy dist/journey-joined.html and dist/journey-map.html to S/codex/crit37y/ref/, and every file you will change to S/codex/crit37y/start/.
2. Write each F item's check as a new group in `tools/crit37-test.mjs` (R4=1 runs it, like SIDEWAYS=1). Run it once on v37x, where each item should fail (F4 at 915x412 and F2's Laurier clause pass on both, by design), and once on your build. Real input; no timing measurements; give any frame judged after a class change at least 400 ms of real time.
3. Cross-checks: rest pictures (the overview, each stop, the X, explore's entry) at 1920x950, 1440x900, 1366x657, 412x915, 390x844, 915x412, 844x390 and 730x412, v37x against your build. Every region that differs is a card piece (F1, F2) or the card around it; anything else is a regression to fix. The poster, the comet and the mist's hint are covered by their own checks.
4. The builder groups ROUND3, DAN, CONTENT and SIDEWAYS: run once on your build; report anything that changed from bf8be99's results and why.
5. `bash S/p56/tests26.sh`, all 12 exit 0, and `node tools/check.mjs` exit 0.
6. Budget: the runtime, standalone and joined limits may each rise by at most 0.44 KB in all, with one dated note (2026-12-04, CRIT37-R4). If the build measures more, leave out F4 first, then F5, then F2, and say so.
7. Report in CRIT37-R4-BUILD.md (new), with a picture gallery at S/codex/crit37y/pics/index.html: before and after for each F item at the sizes its check names (a crop around the card, the poster, the comet head, the hint).

Limits: no new work per frame while the camera moves; the lag parts' paths (17k to 17t-b) and the six L-guard sections (glidePrep, glideEval, pathWalk, tripRasters, tripLiveFrame, tripApply) byte-identical, and if an item can only be done through them, stop that item and report; explanatory comments kept, and a new one for each new piece; the "Preview only | Depth" switch keeps its function; Diploma B untouched; Dan's content (copy, pictures, media) byte for byte, except F5's new hint line.

## Sign-off
Both critics signed S/crit37/r4/AGREEMENT.md (round 4 of 5), with F3's gap check amended as written above. Watch two margins they named: the stamp's circle is only 8.6 px from REWARD at 844x390, and WANTED's text box sits 2 to 3 px above the photo sideways. Report both numbers. Claude reviews the build; the critics judge it in round 5.
