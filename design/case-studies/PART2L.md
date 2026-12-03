# Case studies page, part 2l: the critique loop's round 3 corrections

The two critics re-reviewed part 2k (5a31d49) with real input. Items 17 to 23 pass for both. They found three
defects, debated, and signed the corrections below (`AGREEMENT-r3.md`, items 24 to 26). Build exactly these and
nothing else. Everything in `PART1.md` to `PART2K.md` and `SCENES.md` still holds unless this file changes it. Same run
folder (RUN) and rules: write only inside `design/case-studies/` and `RUN/out/`; no git, installs or network; never
touch the critics' folders.

The critics' papers, for the evidence behind each item (read-only):
`/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/crit/` (`AGREEMENT-r3.md` is the signed
list; `r3/visual/` and `r3/integrity/` hold each `VERDICT.md`, `DEBATE.md` and `SIGN.md` with their scripts and logs;
`director/r3/debate/` holds the director's measurements: `probe2.log` for the row below D, and `stops-<w>x<h>.log`
from the visual critic's sweep `r3/visual/scripts/stops.mjs`, which takes `<width> <height>` and reads `BASE` and
`OUT`). Reuse their scripts where they help, so you count the same way.

Time: about 70 minutes. Item 24 first (small), then 26, then 25 (the largest). Send your message before the
90-minute mark even if something is open, and say what.

The sizes below: the six usual ones are 1416x900, 1920x1080, 1366x768, 768x1024, 412x730 and 390x844 (phones on the
touch profile). "The fade band" runs from the fade top to the screen's bottom edge; the fade top is the window's
height − 132 on desktop and 768, − 104 on phones.

## 24. The emails heading shows at the Similar stop on shorter screens (V18, I10)

At Spadina's Similar stop, "Their HubSpot emails." lands inside the fade band wherever the screen is under about
830 px tall: 1366x768 at 649 against a fade top of 636, 1133x720 at device scale 1.25 at 613 against 588, 1280x720 at
633 against 588, and 1280x800 at 633 to 675 against 668. In round 2 it was below the screen. `cMeasure`
(`src/30-dig.js`, the `v.similarEmails` block) grows the margin above the heading only to hide the Similar captions
at the emails stop.

- At the Similar stop, wherever the heading would be inside the fade band (its bottom more than 1 px below the fade
  top and its top above the screen's bottom edge), grow that same margin until the heading's top is at or below the
  screen's bottom edge. The layers already do this with `addGap` (H + 8 − top); follow it.
- Only that gap grows. The Similar stop lands where it does now, and the emails stop keeps item 19's numbers. Where
  the heading is already clear, the gap stays as built. Work it out per viewport and again on every resize.

Check at 13 viewports: the six usual ones, 1133x720 at device scale 1.25, 1024x768, 1280x720, 1280x800, 1440x900,
1536x864 and 1600x900.
(i) The stop sweep (all seven cases, every stop): no h1 to h3 of another section inside the fade band (1 px
tolerance).
(ii) At the Similar stop: the heading's top at or below the screen's bottom edge where it was in the band; elsewhere
where 5a31d49 puts it (1 px); the Similar eyebrow at its 5a31d49 height (1 px).
(iii) At the emails stop, item 19: the heading's top within 1 px of the Similar eyebrow's; every Similar box ends at
or above 0; "Scroll the page" ends 8 to 48 px above the fade top; the page area 560 to 680 px wide on desktop.
(iv) Resizes at a stop, then (ii), (iii) and the bar's label again: 1366x768 to 1600x900 and back, at the Similar stop
and again at the emails stop; 1440x900 to 1280x720 at the Similar stop.

## 26. Tab into a chest sends the row past D (V20)

Tab from the landing focuses Spadina's "See the case study" button (`.pill`) and the row moves to 721 at 1416: the
browser's own focus scroll, then `keepFocus` and the chest's `focusin` (`src/30-dig.js`, near lines 31 and 112). The
titles are cut and "Bedrock" sits in the fade band. Going back from the bar at D, Shift+Tab passes "Let's talk" and
"Work" (the row goes to 982 for them) and the row stays at 982 when the last chest takes focus, with only its button on
screen. Rounds 1 and 2 did the same.

- Whenever a chest's button gains focus other than by a pointer press (Tab, Shift+Tab, the row's arrow keys, the
  focus returned after leaving a case), prevent the browser's own focus scroll, and end the row at D: a row above or
  below D glides to it (0.3 s, the page's ease, as item 17's keys: `verticalGlide`), and a row at D stays.
- The row moves sideways only as far as it takes to bring the chest into view, as item 14's arrow keys do, and the
  star follows focus as in item 14.
- A click or tap on a chest's button keeps today's behaviour (no glide while the cover's flight starts from it).
- "The chest whole" below: the chest's top (its highest visible part) at 0 or more and its button's bottom at or
  above fade top − 8. At D this holds with 113 px to spare at 1416 and 1920 and 104 px at 412.

Check at 1416x900 and 1920x1080, and at 412x730 by keyboard on the touch profile, with real keys, sampling the
row's `scrollTop` every 30 ms:
(i) Tab from the landing (row at 0) focuses Spadina's button; the row ends at D (442, 546, 351) within 1 px, never
below D + 1 on the way, with the chest whole.
(ii) The landing's Tab order is the seven chests' buttons, then "Work" and "Let's talk" (`button.up.a-stub`, at the
bottom of the landing), then the bar. From the bar at D, Shift+Tab passes "Let's talk" and "Work" (the browser brings
the row to the bottom stop for them; leave that as it is), and the third Shift+Tab focuses the last chest's button:
the row glides back to D (1 px), slides sideways, and that chest is whole. At 412 the star moves to it.
(iii) Tab and Shift+Tab across all seven chests at D keep the row at D (1 px), each focused chest whole.
(iv) From a rest at D + 80 with a chest's button focused, Tab to the next chest glides the row to D (1 px), with that
chest whole; no frame of a glide falls outside its start and D.
(v) A click at 1416 and a tap at 412 on a chest's button, at D and at D + 80, open the case as before: the row does
not move between the press and the flight's first frame.
(vi) Item 14 (Tab, ArrowRight twice, Enter opens #move), item 17's key checks (part 2k's (iv)) and item 21's focus
return (the row at D, no browser scroll) are unchanged.

## 25. The opening view on stacked layouts (V19)

Below 960 px wide the head stands above the final cut, and item 18 kept the final cut at its size on the ground line,
so phones open on a large empty field: Spadina at 412 shows 247 px of nothing over an 84 px lineup (390: 367 px over
79; 768: 399 over 148). On short phones the same rule draws the final cut over the lede: Make the Move hides
"Lennard's careers page." under its window bar at 375x667 and 390x664 and covers both lede lines at 360x640, where
part 2j (5439f29) kept it 37 px under the lede. Wherever the layout stacks (width under 960), in the opening
view:

1. **The room** runs from the lede's bottom + 32 px to the ground line (`--opening-ground`, fade top − 8), measured
   with the head where 5a31d49 puts it.
2. **Wrap.** A final cut of 4 or more pieces whose one-row height is under 45 % of the room wraps into two rows that
   keep the lineup's order: the upper row takes the first half, and an odd count puts the extra piece in the lower
   row. The rows are 12 px apart, and the lower row stands on the ground line. Today only Spadina has 4 pieces; it
   wraps at 360, 375, 390, 412 and 768, and not at 900 or 959. Its cover, spa-page-1, stays first, in the upper row.
3. **Scale.** The lineup, in one row or two, scales as one (every piece by the same factor) to the largest size that
   fits the column width and the room, and never below its 5a31d49 size except as step 5 says for L < 0. Keep one
   row wherever two rows would not come out larger.
   - **Limit 1, sharpness:** no piece is drawn wider than its file's pixel width ÷ 3. A lineup with a piece already
     past that keeps its 5a31d49 size (today only HMC website at 768).
4. **Limit 2, stability:** decide the wrap, the scale and the head's move in `cMeasure`, from the pieces' known
   proportions (their width and height attributes), before the case's first frame paints and before the cover's
   flight starts, never after a picture decodes. The flight's target never moves.
5. **Split.** What the final cut leaves of the room, L = room − the final cut's height, is split equally: the chip,
   title and lede move down by L/2, so the space from the lede to the final cut becomes 32 + L/2. "All case studies"
   (the `.a-back` button, which sits inside `.a-chead`) stays where it is, so move only the parts below it.
   **Where the final cut is taller than the room (L < 0),** the head and "All case studies" stay where they are, and
   the lineup scales down as one until it fits the room: it still stands on the ground line, with 32 px from the lede
   to its drawn top (frame, bar or picture). This is the only case where a piece may fall below its 5a31d49 size.
   Today: Make the Move at 360x640 (about 0.74), 375x667 (0.80), 390x664 (0.79) and 412x730 (0.93), and Notable
   Building Series at 360x640 (0.78). Decide it under Limit 2 like the rest.
6. The ground line stays at fade top − 8. At 960 and wider nothing changes, to the pixel.

By the director's estimate, Spadina's pieces grow from 84 to about 140 px tall at 412, 79 to 130 at 390 and 148 to
250 at 768. The single-piece and two-piece lineups already fill the column on phones, so for them only the split
changes the view.

Check at 360x740, 375x667, 390x844, 412x730, 768x1024, 900x800 and 959x800, plus 360x640 and 390x664, all seven
cases, in the opening view after the load and after "Back to the surface":
(i) The void from the lede's bottom to the final cut's top is at most max(48 px, half the final cut's height). Where
the column width or Limit 1 holds the final cut and L > 0, the void is 32 + L/2 and the chip has moved down by L/2,
each within 1 px. Where L ≤ 0, the head and "All case studies" are at their 5a31d49 boxes (1 px), and so is a final
cut that neither wrapped, grew nor shrank (Spadina at 375 wraps and fills the room, so L = 0 there).
(i b) The top of the final cut's drawn content (frame, bar or picture) is at least 32 px below the bottom of the lede's
last line (1 px), and `elementFromPoint` at 20, 50 and 80 % of every lede line's centre returns the lede.
(ii) Every piece at least its 5a31d49 size at the same viewport (CSS width, 0.5 px), except where L < 0; Spadina in
two rows of two at 360, 375, 390, 412 and 768, 12 px apart, its lower row on the ground line.
(iii) Every piece larger than in 5a31d49 has naturalWidth ≥ 3 × its CSS width.
(iv) The head's and the final cut's boxes in the case's first painted frame equal their boxes at rest (1 px). Item 2's
flight checks at 412, 390 and 768, all seven cases, 0 and 1200 ms delay: the cover visible in every frame, each frame
painted with its decoded picture, nothing jumping more than 40 px after the flight. Item 6's flight home at the same
sizes.
(v) The files fetched on open are the same list, with the same bytes, as 5a31d49's, each case, at 412, 390 and 768.
(vi) The ground line at fade top − 8 and "All case studies" at its 5a31d49 box, each within 1 px.
(vii) Item 18 at the surface stop, unchanged: the eyebrow at its 5a31d49 height (1 px), the final cut ending at or
above 0, the labels, Next and the up arrow, the contents rows.
(viii) The stop sweep at the seven stacked sizes, all cases, every stop.
(ix) At 960x800, 1024x768, 1366x768, 1416x900 and 1920x1080, each case's opening view at rest is pixel-identical to
5a31d49's (`crit/build-r3/case-studies.html` is that page, frozen; read it, never write there).
(x) Resizes made in the opening view, then (i), (ii) and (vi) against a fresh load at that size (1 px): 412x730 to
900x800 and back, and 959x800 to 960x800 and back.

## Also

- Item 11's proof is now measured on the glyphs (`AGREEMENT-r3.md`, "Amendments to earlier items" and 11a). It
  changes no code; the critics run it.
- Run the checks one at a time with real input (mouse, keyboard, touch); scripts may measure. Compare against
  `crit/build-r3` (5a31d49) wherever a check says "unchanged".
- Also re-run: `node --check`, `node tools/check.mjs`, the row audit for 7 chests, `tools/quick-2c.mjs`, and part
  2k's checks for item 17 (keys), item 18 (opening view and surface stop at the six sizes), item 19 and item 21, since
  items 24 to 26 touch them. The booklet strips need no new run unless you change code they exercise; the integrity
  critic runs them in round 4.
- Add a part 2l section to `BUILD.md`, repack both pages (`--media "$RUN/ref2/media"`), leave git to me, and end with
  a five-line message: the files changed, each item with its check's numbers, anything you could not do.
