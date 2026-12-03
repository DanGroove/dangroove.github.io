# Case studies page, part 2m: the critique loop's round 4 corrections (the last)

The two critics re-reviewed part 2l (4bc147f) with real input. Items 24 and 26 pass. Item 25 passes on a fresh load
but not on the paths visitors use. They found four defects, debated, and signed the corrections below
(`AGREEMENT-r4.md`, items 27 to 30). Build exactly these and nothing else. Round 5 is the last round: it checks each
item on every path a visitor can take to it, so a check that passes only on a fresh load is not a pass. Everything in
`PART1.md` to `PART2L.md` and `SCENES.md` still holds unless this file changes it. Same run folder (RUN) and rules:
write only inside `design/case-studies/` and `RUN/out/`; no git, installs or network; never touch the critics'
folders.

The critics' papers, for the evidence behind each item (read-only):
`/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/crit/`. `AGREEMENT-r4.md` is the signed
list; `r4/visual/` and `r4/integrity/` hold each `VERDICT.md`, `DEBATE.md` and `SIGN.md` with their scripts and logs
(integrity's `v21.mjs`, `f25.mjs`, `o25.mjs`, `e24b.mjs` and `cap22.mjs` count the way round 5 will). The director's
measurements are in `director/r4/`: `v21/` (item 27's cause), `debate/h10-r4.log` and `i12/` (item 28's cause),
`surf.mjs` and `i11/sim-r4.log` (item 29), and `cmp25.mjs` (item 25's proofs against build-r3). Reuse their scripts
where they help.

Time: about 85 minutes. Order: 28, then 27 (they share a cause), then 30, then 29. Send your message before the
100-minute mark even if something is open, and say what.

Sizes. The nine stacked sizes: 360x640, 360x740, 375x667, 390x664, 390x844 and 412x730 (phones, on the touch
profile), 768x1024, 900x800 and 959x800. The 13 viewports of item 24: 1416x900, 1920x1080, 1366x768, 768x1024,
412x730, 390x844, 1133x720 at device scale 1.25, 1024x768, 1280x720, 1280x800, 1440x900, 1536x864 and 1600x900. The
five side-by-side sizes: 960x800, 1024x768, 1366x768, 1416x900 and 1920x1080. "The fade top" is the window's height
− 132 on desktop and 768, − 104 on phones. "Unchanged" means against `crit/build-r4/case-studies.html` (4bc147f,
frozen; read it, never write there) unless a check names build-r3.

## One cause behind items 27 and 28

A picture that has not started loading has no `src` yet, and it draws its alt text. Where that text is taller than the
picture's proportion, it stretches the picture's box until the file arrives. The box is hidden while it waits, but it
still takes its space. Two measurements made from that state go wrong:

- **Item 27.** On a first open, Spadina's window unit in the final cut (`.w-win`) is 103.3 × 122.3 px. Its proportion
  gives about 71. `layoutOpening` reads that live height (`director/r4/v21/why.mjs`).
- **Item 28.** The Similar work tiles are taller before their pictures arrive. At 960x800 the first and last tiles
  are 99.6 and 108.7 px tall against 95.7 (their `--iar`), and 95.7 once loaded. At 360x740 the last tile is 108.7
  against 99.7 (`director/r4/i12/which-r4.log`). `cMeasure` computes the emails stop before those pictures load.

## 28. The emails stop lands its heading at the Similar eyebrow's height (I12, item 24's proof 3)

At the emails stop the heading lands above the Similar eyebrow: 3.4 px at 1024x768, 9.1 at 360x740 and 360x640, 3.3
at 375x667 and 13.2 at 960x800, the same on build-r3. The band under "Scroll the page" exceeds 48 px by the same
amount each time. The stop is 7 to 16 px short of the page end, so the page end is not the cause
(`director/r4/debate/h10-r4.log`).

**The cause, measured** (`director/r4/i12/why-r4.log`): the Similar pieces' box (`.a-similar-pieces`) shrinks when its
pictures arrive:

| Size | Before | After | Heading error |
|---|---|---|---|
| 1024x768 | 177.4 | 173.9 | 3.4 |
| 960x800 | 196.3 | 183.3 | 13.2 |
| 360x740 | 697.9 | 689.0 | 9.1 |
| 375x667 | 715.3 | 712.2 | 3.3 |

Each shrink is the heading's error. The stop was computed against the taller box.

- **Fix it at that source.** Every Similar tile keeps its proportion (`--iar`) from the first frame, whatever its
  picture's state. Then the pieces' box has the same height before and after the pictures arrive, and `cMeasure`
  measures the layout the visitor sees. Do not re-measure stops when pictures arrive.
- **The rule** is item 19's, unchanged, now at every size:
  - the heading's top within 1 px of the Similar eyebrow's at its own stop;
  - every Similar box ends at or above 0;
  - "Scroll the page" ends 8 to 48 px above the fade top.
- Item 24's gap rule and the Similar stop are unchanged.
- **Your own check, not a new rule.** Open each case at the nine stacked sizes and the five side-by-side sizes. Record
  every section's position (`.a-row`, `.a-bed`, `.a-similar`, `.a-similar-emails` and their headings) at open, and
  again after walking through every stop with Next. Nothing may move by more than 0.5 px. On build-r4 only Spadina's
  emails section moves (`director/r4/i12/shift-r4.log`). If anything else moves after your fix, say so in your
  message.

Check at the 13 viewports, the nine stacked sizes, 960x800 and 1200x800. Run each on a fresh load and on the tap path
(item 27's path b):
(i) Item 19's three numbers.
(ii) The Similar stop, and the emails heading's position at it, unchanged (1 px).
(iii) Item 24's resizes again (part 2l's check iv). Then a resize at the emails stop on a stacked size, 412x730 to
360x740 and back, each state equal to a fresh load at that size (1 px).
(iv) The page end is still reachable below the emails stop.

## 27. The opening view on the paths visitors use (V21)

Opened from the landing (a tap, Tab and Enter, or a hash change), Spadina stands in one row:

- a void of 133 to 149 px at 360x740, 375x667 and 390x664;
- still too much void at 390x844 (140 px) and 412x730 (58 px).

A fresh load with `#spadina`, a second open, and back then forward are right. The six other cases are right on every
path (`director/r4/v21/v21-others-r4.log`). Item 25's proofs passed in round 4 because they ran on fresh loads.

**The cause.** `layoutOpening` (`src/20-widgets.js`, in `wFinal`) takes each unit's height from its live box
(`getBoundingClientRect`). On a first open the window unit is still stretched (see above). Spadina's one-row height
then reads 122 instead of 71, so the wrap test fails.

- **Fix.** In `layoutOpening`, each unit's height is its width divided by its own proportion: the same `far(item)`
  that the markup uses for its width (page `ar`, phone 632/1332, window 1/(1/ar + WINBAR)). The width stays the live
  one, its share of the column.
- Nothing in `layoutOpening` reads a unit's live height. Item 25's rule is unchanged.
- **Where a unit's own box is still stretched** before its picture arrives, give it its proportion from the first
  frame too, as for the Similar tiles. Then the case's first painted frame equals rest.

**The paths.** Use a new browser context for each, and real input:

- (a) a fresh load with the case's hash;
- (b) the first open of the session from the landing: a tap on the chest's "See the case study" button on the touch
  sizes, or a click at 768, 900 and 959;
- (c) Tab from the landing to that button, then Enter;
- (d) a hash change from the landing: load the landing, then set the hash;
- (e) browser back to the landing, then forward to the case;
- (f) "Back to the surface" from deep in the case;
- (g) a second open: "All case studies", then the same case again;
- (h) the first open of a case by the previous case's next-case button (`.a-nextc`, in the bedrock), a real tap or
  click. Spadina from One Burlington's button (the order wraps), and one other case, at 360x740 and 412x730.

Run each path with 0 ms and with 1200 ms delay on every media response. That is about a thousand opens. Checks (i),
(ii) and (v) measure at rest, so run them in parallel browser contexts, up to six at once. Run the timed checks (iii)
and (iv) one at a time.

Check at the nine stacked sizes, all seven cases:
(i) On every path, these equal the fresh-load view at that size (1 px): the head, the final cut's box and every
piece's box. The final cut's box height equals the drawn lineup's height (top of its highest piece to the ground
line, 1 px).
(ii) Item 25's proofs 1, 2, 3 and 6 (part 2l's checks i, ii, iii and vi) against build-r3, measured on path b. "The
lede's bottom" is the bottom of the lede element's box. Spadina stays in one row at 360x640 on every path.
(iii) Limit 2 on path b: the case's first painted frame equals rest (1 px), and the flight's target does not move.
(iv) Item 2's flight for Spadina on path b at 360x740, 375x667 and 390x664, frame by frame:
- the cover visible in every frame;
- every frame painted with its decoded picture;
- no jump over 40 px after the flight.
(v) Item 25's proof 10 (part 2l's check x), plus 412x730 to 360x740 and back on Spadina, each state equal to a fresh
load.
(vi) Part 2l's check ix: at the five side-by-side sizes, each case's opening view at rest pixel-identical to
build-r4's.

## 30. The flipbook's page label is never cut (V22)

The pager's label (`.w-cap`, `css/widgets.css`; its text is set by `paint` in `wFlip`, `src/20-widgets.js`) is cut
with an ellipsis wherever its text is wider than its box. This happens in both books, Spadina's flyer (8 pages) and the
HMC report (6):

- on phones: the box is 102 px at 360, 140 at 390 and 168 at 412;
- from 900 to 1024: 107 to 195 px;
- at 960x800 even "Cover · 1 of 8" is cut.

The longest label needs 252.7 px.

- Where the full label fits, it shows as now.
- Where it does not fit, the label shows the page count alone, in the same words and style: `${k + 1}${UI.of}${n}`,
  "3 of 6", uppercase like the rest. That needs 45 to 48 px.
- Make the check on each page turn and on resize. The same label can fit at one width and not at another.
- The live region's accessible text keeps the full label, so a screen reader still hears the page's name.
- No layout change: the pager's height and the book's stops stay as they are. The zoom viewer's caption (`.zm-cap`)
  is not part of this item.

Check at the 13 viewports, the nine stacked sizes and 720x900, every page of both books:
(i) The label's scrollWidth at most its clientWidth.
(ii) Its visible text contains "n of N".
(iii) The full label shows wherever its full text fits (1 px).
(iv) The accessible text holds the full label.
(v) Real presses on the next arrow at 412x730, 360x740, 960x800 and 1024x768.
(vi) A resize across a fit boundary updates the label.
(vii) The pager's height and the book's stop unchanged (1 px).
(viii) Pictures of the control row at 360x740, 412x730, 900x800, 960x800 and 1024x768, in RUN/out (never in the
repository).
(ix) Rerun `tools/book-turns.mjs` and `tools/back-covers.mjs`. The latter records the label (`caption`); report its
captions against this item's rule.

## 29. The surface stop keeps its own heading on screen on stacked layouts (I11)

In 11 stacked case and size pairs, the surface stop puts the eyebrow and "Final cut." above the screen's top edge. At
360x640 and 375x667 part of the lede goes too. The pairs:

- Spadina at 900x800, 959x800, 360x640, 375x667 and 390x664;
- Notable Building Series at 360x740, 375x667, 390x664, 900x800, 959x800 and 360x640.

Build-r3 is the same (`director/r4/surf-r4.log`). There are two causes, both in `surfacePosition` (`src/30-dig.js`,
in `cMeasure`):

- **At 900 and 959**, the contents list is kept whole above the fade (`lo` from the last row), which pushes the
  heading off.
- **On short phones**, everything from the eyebrow to the crafts is taller than the room (615 to 636 px against 520
  to 547). `lo = low − room` then pushes the heading off.

**The rule.** Below 960 px wide, look at where item 18's landing (today's `surfacePosition`) would put each box of its
(B) list: the eyebrow, "Final cut.", its line (the lede), the facts (`dt`, `dd`) and the crafts.

- If any of those boxes would start above 8 px from the top, the stop lands the eyebrow at the section height
  instead: `reference` in `cMeasure`, the height the bedrock and Similar work eyebrows land at their stops at that
  size (1 px).
- If a contents row would then cross the fade top, move the content down (a smaller scroll) by less than one row's
  height, until no row crosses. The eyebrow then sits lower than the section height, never higher.
- Whatever does not fit continues under the fade: the lower facts, the crafts, the contents rows.
- Everywhere else the stop is unchanged.
- The final cut stays wholly above the top edge ((T)). The contents heading never stands above the fade without its
  first row, as today on phones.

Do not turn this into a plain clamp ("never above the section height"). That would also move passing phone stops whose
eyebrow item 18 puts above the section height to fit its list rule: at 360x740, Spadina at 35, Make the Move at 28,
LennieTV at 50.

My simulation on build-r4 (`director/r4/i11/sim-r4.log`) shifts each of the 11 stops by hand:

- the eyebrow lands at 71.4 to 72 px on the phones, with no move needed for the rows;
- at 900 and 959 it lands at 84 to 113, after moves of 0.5 to 29 px against 48 px rows;
- the final cut's bottom stays at −40 to −69;
- no contents heading is left alone above the fade.

Check at the nine stacked sizes, all seven cases:
(i) In the 11 pairs: the eyebrow at the section height (1 px), or lower by less than one row; every (B) box's top at
8 or more; no contents row crossing the fade top (1 px).
(ii) In the other 52 pairs, at the five side-by-side sizes and at 1133x720 at 1.25: the stop unchanged (1 px).
(iii) At every pair:
- (T);
- item 9's sweep at the surface stop and the next stop;
- Next and the up arrow from the surface stop;
- each contents row, pressed, lands on its layer's stop (900x800 and 360x640, all rows);
- a resize made at the surface stop equals a fresh load;
- Tab to the last contents row at 900x800 and 360x640 ends with that row whole above the fade top − 8.

## Also

- The amendments to earlier items in `AGREEMENT-r4.md` change no code:
  - item 10's page area: 560 to 680 px at 1366 and above; from 960 to 1365, the column's width, at least 400 px;
  - item 24's title;
  - item 25's step 1: the lede element's box.
- Run the checks one at a time with real input (mouse, keyboard, touch). Scripts may measure.
- Also re-run, since items 27 to 30 touch them:
  - `node --check`, `node tools/check.mjs`, the row audit for 7 chests and `tools/quick-2c.mjs`;
  - part 2l's checks for items 24, 25 and 26 (`tools/part2l-*.mjs`);
  - item 9's stop sweep at the 13 viewports and the nine stacked sizes.
- Add a part 2m section to `BUILD.md` and repack both pages (`--media "$RUN/ref2/media"`). Leave git to me.
- End with a five-line message: the files changed, each item with its check's numbers, and anything you could not do.

## Follow-up after part 2m (1a3df2e): item 30 amended, item 31 new

Both critics signed these on 12-03 between 10:08 and 10:25Z. The record is in the scratchpad's `crit/`:
`AGREEMENT-r4-addendum.md` ("Resolution"), `r4/visual/ADDENDUM.md` and `r4/integrity/ADDENDUM.md`. Read them for the
evidence and never write there. Build exactly these two; everything else stays as part 2m built it.

Time: about 30 minutes. Order: 31, then 30. Send your message before the 45-minute mark even if something is open,
and say what.

**My review is reading `dist/` while you work, so do not write `dist/`.** Pack to `RUN/2mf/` instead
(`node tools/pack.mjs --media "$RUN/ref2/media" --out "$RUN/2mf"`) and run every check against that page
(`BASE=file://$RUN/2mf/case-studies.html`, `tools/check.mjs --packed "$RUN/2mf/case-studies.html"`). You may read
`dist/case-studies.html`: it is part 2m as built, the "before" for item 30. I will repack `dist/` after my review. The
machine is busier than usual for the same reason, so timed checks wait for the page to settle, never a fixed time.

Sizes are as above. "Item 9's six sizes" are 1416x900, 1920x1080, 1366x768, 412x730, 390x844 and 768x1024. Item 9's
(B): everything the visitor reads or presses in the layer ends at or above the fade top − 8. (T): nothing of another
section is cut by the top edge. (F): no h1 to h3 of another section inside the fade band.

### 31. The layer's eyebrow and badge on short phone windows

Measured (`crit/director/r5/short/marks.log`, the same on build-r4 and part 2m): at 360x640, at four layer stops the pit
is at its 240 px floor and the date has already left (item 20's fallback). The eyebrow (`.a-txt .eyebrow`) and the tool
badge beside it (`.a-mark`) then land at or past the top edge:

| Stop | Eyebrow | Badge | Title top |
|---|---|---|---|
| Spadina, the email ("HubSpot") | −16.2 to −0.6 | −23.3 to 4.6 | 16.6 |
| Spadina, the animation ("After Effects") | −24.2 to −8.6 | −31.4 to −3.5 | 8.6 (already complies) |
| Make the Move, the animation ("After Effects") | −14.4 to 1.2 | −21.5 to 6.3 | 18.4 |
| LennieTV, the show ("After Effects") | −2.6 to 13.0 | −9.8 to 18.1 | 30.2 |

Rule. At every layer stop the eyebrow's top is at 8 or more, or the eyebrow has left wholly (its bottom at or above 0).
The badge beside it is whole on screen (its top at 0 or more) or has left wholly. Where the eyebrow leaves, the badge
leaves with it. Never a sliver of either. The title's top stays at 8 or more.

- Where: one check in the layer stop's `position(r)` in `src/30-dig.js`, beside item 20's date fallback, so the gap
  rule (`addGap`), `v.stops`, Next, the up arrow and the contents rows all use the same landing.
- What it does: if the eyebrow's top would be under 8 at the stop, the stop moves down just far enough that the eyebrow
  and the badge have both left (both bottoms at or above 0), rounded up to a whole pixel, and no further.
- If that would put a title's top under 8 anywhere, stop and tell me. Do not invent another rule or shrink the pit.
- Expected: at 360x640 three stops move, Spadina's email by 4.6 px, Make the Move's animation by 6.3 and LennieTV's
  show by 18.1; their titles land at about 12.0. No other stop at the sizes below moves.

Check at the nine stacked sizes and item 9's six sizes, every layer stop of all seven cases:
(i) The eyebrow's top at 8 or more, or its bottom at or above 0; the badge's top at 0 or more, or its bottom at or
above 0; where the eyebrow has left, the badge has too (1 px).
(ii) The title's top at 8 or more.
(iii) Item 9's (B), (T) and (F).
(iv) Every layer stop other than the three moved ones unchanged from build-r4 (1 px).
(v) At the three moved stops: the title at 12.0, 12.1 and 12.1 (1 px); real presses on Next and the up arrow land
there; a resize 360x640 to 360x740 and back equals a fresh load (1 px); LennieTV's player controls end at or above the
fade top − 8; a contents row pressed on the surface stop lands there too.
(vi) Pictures at device scale 2 of the three moved stops and one unchanged neighbour (Spadina's animation stop) at
360x640, in RUN/out (never in the repository).

### 30, amended. What a screen reader hears from the flipbook label

Why: when a live region changes, screen readers announce its new text, not its name. As built in part 2m, the region's
text at narrow widths is the count alone ("7 of 8") and its `aria-label` holds the full label. A screen-reader user on a
phone turning to "Photo gallery" would hear "7 of 8" without the page's name, and some readers would read the name and
the text together, which repeats the count.

Rule. One structure on every page at every width:
- The live region (`.w-cap`, `role="status"`, `aria-live="polite"`, `aria-atomic="true"`) holds the full label as
  visually hidden text (the page's `.sr` class).
- The visible text is a span with `aria-hidden="true"`: the full label where it fits, otherwise "n of N".
- No `aria-label` on the region.
- The fit test measures the visible span. The visible label looks exactly as in part 2m: same text, same box, no
  ellipsis, same pager height.

Check at the 13 viewports, the nine stacked sizes and 720x900, every page of both books:
(i) The visible label unchanged from part 2m as built (`dist/case-studies.html`): text and box (1 px).
(ii) The pager's height unchanged from build-r4 (1 px).
(iii) The region's text without its `aria-hidden` parts is exactly the full label.
(iv) After each real press on the next arrow, the region in the accessibility tree (Playwright `ariaSnapshot` of
`.w-cap`) holds exactly the full label, with the count once, and it changes on every turn: at 412x730 (count-only
pages) and 1416x900 (full labels), every page of both books.
(v) A resize across a fit boundary still updates the visible label.
(vi) Re-run part 2m's item 30 check (now on the visible span), `tools/book-turns.mjs` and `tools/back-covers.mjs`.
(vii) Pictures of the control row on one count-only page and one full-label page at 412x730, in RUN/out.

### Also

- Re-run against `RUN/2mf`: `node --check`, `tools/check.mjs --packed`, part 2m's checks for items 28 and 29, and item
  9's sweep at all 21 sizes (`tools/part2m-audit.mjs`).
- Name new tools `tools/part2mf-*.mjs`. Add a short "Follow-up" paragraph to BUILD.md's part 2m section. Leave git to me.
- End with the five-line message: the files changed, each item with its check's numbers, and anything you could not do.
