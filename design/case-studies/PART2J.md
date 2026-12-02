# Case studies page, part 2j: the critique loop's round 1 corrections

Dan asked for the critique loop on preview 15 (12-02, 5:59 PM ET). Two independent critics reviewed the build at
ff3c5f4 with real input at 1416x900, 412x730 (touch) and four more sizes, debated, and agreed the corrections below.
Build exactly these and nothing else. Everything in `PART1.md` to `PART2I.md` and `SCENES.md` still holds unless this
file changes it. Same run folder (RUN) and rules: write only inside `design/case-studies/` and `RUN/out/`; no git,
installs or network; never touch the critics' folders.

The critics' papers, for the evidence behind each item (read-only):
`/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/crit/` (`AGREEMENT-r1.md` is the signed
list; `r1/visual/VERDICT.md`, `r1/integrity/VERDICT.md` and each `DEBATE.md` have the pictures and measurements).
Their scripts there measure each defect on the old build; reuse them where they help, so you count the same way.

Time: about 60 minutes. Blockers first (items 1 to 3), then the rest in order. Send your message before the
80-minute mark even if something is open, and say what.

## Blockers

1. **The booklet's closer look stays dark (V1).** The zoomed sheet is drawn under the veil: the sheet's `z-index: 6`
   is trapped in `.w-flip-view`'s stacking context (`isolation: isolate`), below `.zm` (5). While a sheet is zoomed,
   and until it is home again, give the booklet's view a z-index above the veil (6). Keep the isolation, so the turn's
   shading does not change.
   Check: at 1416x900 (click) and 412x730 (tap), Spadina's flyer and the HMC report, from the page and from the grow
   button, at rest and at 100, 300 and 540 ms into the open and the close: `elementFromPoint` at the zoomed sheet's
   centre and 20 px in from each corner is the sheet's own picture; the sheet's mean luminance in the closer look is
   within 3 % of the same picture at rest (at 540 ms into the close, when the page is home again, its own picture or
   button counts as the sheet); the strips of `tools/book-turns.mjs` and `tools/back-covers.mjs` match
   ff3c5f4.

2. **One loading rule (V2 and I1).** Today Spadina fetches 33 pictures (12.4 MB) the moment it opens: every piece gets
   its `src` when the case is built, and the booklet's `ahead()` (`src/20-widgets.js`) loads every page. And on a
   case's first open the final cut's device and window frames show empty (a black phone, a grey window) until their
   pictures load and fade in. The rule: no frame is ever painted without its picture, and nothing is fetched long
   before it can be seen.
   a. Intent: when a chest's picture or button is hovered, focused, pressed or touched, fetch that case's final-cut
      pictures at high priority. The flying cover is the row's own picture.
   b. Open (from the row or a cold link): fetch the final cut, then the first layer's pictures (for a booklet, its
      cover and first spread). Nothing else until the visitor moves the case: the lookahead in d starts with the first
      input that moves it (Next, a wheel, a drag, a key).
   c. Final-cut frames: each device or window frame and its picture are one unit. The frame keeps its place but is not
      painted until its picture has decoded (`img.decode()`); then both arrive together with the existing arrival
      (`a-in`). On a slow network the frame arrives later, whole, the same way. No placeholder state. The flying cover
      (a copy of the row's picture) stays until its own frame in the final cut is painted, so it never vanishes on
      landing.
   d. Layers: at each stop N, the pictures of layers N+1 and N+2 load; while scrolling freely, any layer within 1.5
      window heights below the window loads (one loader on the case scroller). A layer's piece stays in its app tile
      (as before it arrives) until its pictures have decoded, then grows out as now.
   e. Booklets: after the cover and first spread, only the page shown and one each side (as PART2F asked); a turn
      requests the next neighbour; a press during loading waits for the face and is not lost.
   f. Sets and Similar covers: all tiles of the set load with their layer or section. Windows and emails: the first
      tab's picture, in the right width variant, loads with its layer; other tabs on press, as now. Clips: as now.
   g. Replay: loads ahead of its glide like Next; a hold starts only when its layer's pictures have decoded, capped at
      2 s, then it moves on.
   Checks: (i) bytes on open with no input after it, at 1416 and 412: Spadina at most 1.5 MB, every other case only its
   final cut and first layer; list the files. (ii) Frames every 30 ms from the press to 1.2 s on the first open of all
   seven cases, at 1416 (mouse) and 412 (tap), with a 0 ms and a 1200 ms delay on every picture request (route the
   requests and hold them): in every frame, each visible final-cut frame has a decoded picture at an opacity of at
   least 0.99 of the frame's own; and the cover is visible in every frame, as the flying copy or as its frame (never
   neither), and once the flight has ended it never jumps more than 40 px. (iii) Next through every stop of Spadina
   and the HMC report with the 1200 ms delay: no layer piece grows out empty, no blank booklet face, every press lands.
   (iv) The replay with the 1200 ms delay: no empty piece.

3. **The bedrock button and brief line are cut on phones (V3).** In six cases the case scroller is 418 px wide in a
   412, 390 or 375 px window: `.a-bed-in` is a one-column grid whose auto track takes the width of the no-wrap pill
   "Watch it come together, from the bottom up" (350 px), and the brief line wraps to that track. Make the column
   `minmax(0, 1fr)`; the bedrock pills keep their words and may wrap them inside their round shape (max-width 100 %,
   at least 44 px tall, the arrow staying with the last word). The row's pills do not change.
   Check: at 360x640, 375x600, 390x844, 412x730, 430x932 and 480x800, Next to Bedrock in all seven cases: the case
   scroller's `scrollWidth` equals its `clientWidth`; each pill's and the brief line's right edge is at or inside the
   column's right edge; the arrow is wholly visible. One picture of a wrapped pill at 375x600.

## Minor

4. **Final-cut window radius (V4).** `.w-final .w-win`'s radius uses `1.6cqw` on the element that is itself the
   container, so it resolves against an ancestor (22.7 px on a 259 px window at 1416). Make it 1.6 % of that window's
   own width (4.1 px at 259 px). Layer windows keep 10 px. Check: at 1416, 1920 and 412 the radius equals 1.6 % of the
   window's width to 0.5 px.

5. **Similar work captions (V5).** Each caption starts at its cover's left edge and wraps within the cover's width, at
   every size. Check: at 768x1024, 412x730, 390x844 and 1416x900, left edges equal to 0.5 px, right edges inside.

6. **Leaving a case (V6, and history).** (i) Opened from the row on this page, Escape and "All case studies" go back in
   history (`history.back()`); opened cold from a link, they replace the entry with the row's address instead of
   adding one. (ii) The way out is a visible 0.35 s cross-fade: the case stays above the row while its opacity goes
   from 1 to 0, and its stratum labels leave inside it. (iii) The cover still flies home and the row stands dug at that
   chest. Check: `history.length` unchanged by Escape and by "All case studies"; Back afterwards does not reopen the
   case, and Forward does when the case was opened from the row (opened cold from a link there is nothing to go
   forward to). The fade is seen, not only computed: from 30 to 200 ms after the press, `elementFromPoint` at the
   centre of the current layer's title is inside the case, and the pixels in that title's box differ from the settled
   row's pixels by more than 10 levels in mean, falling steadily to under 2 by 400 ms; no stratum label shows once the
   case's opacity is under 0.05. At 1416 and 412. (Today the case's computed opacity already falls over 350 ms, but
   the row is drawn on top of it from the first frame, so the fade cannot be seen.)

7. **One small-label style (V7).** Eyebrows, the facts' labels (Role, Tools, Formats), stratum dates and the booklet and
   closer-look captions all use BRIEF.md section 4's small label: 12 px, weight 500, 0.18em (today some are 11 px or
   0.16em). On the surface row the facts' labels sit on the eyebrow's baseline. Check: computed styles of each kind at
   1416 and 412; the baselines of "The surface" and "Role" within 0.5 px; nothing that fitted on one line at ff3c5f4
   now wraps or clips (all seven cases, 412 and 1416).

8. **"My part" in wide layers (V8).** The block and its rule end on the pit's right edge (today 1200 px against a pit
   ending at 1352 at 1416). Check: at 1416 and 1920, every wide layer, rule's right edge equal to the pit's to 0.5 px.

9. **Where a stop lands (V9 and I4).** Hard: (B) everything the visitor reads or presses in the layer (the piece, its
   pager, "Scroll the page", tabs and notes) ends at least 8 px above the top of the Next bar's fade, on phones and
   desktops (today 8 px into it on phones); (T) nothing of another section is cut by the top edge: what shows of the
   section above shows whole or not at all, and the layer's own top edge, eyebrow and title are whole. Soft: the
   layer's mark on the star line. To make room, the pit gives way first (the existing rule: down to two thirds of its
   height, never under 240 px), then the mark may leave the star line. The same (T) at bedrock, Similar work and the
   emails stop, and at every stop no heading of the next section shows inside the fade band. Check: every stop of all
   seven cases at 1416x900, 1920x1080, 1366x768, 412x730, 390x844 and 768x1024: every control's bottom at or above
   fade top minus 8; no visible box of another section (text, picture, video, button, frame, pit, control bar) with
   top < 0 < bottom, the spine, the star and section backgrounds excepted (measure text by its line boxes, not by
   its containers, so the current layer's own band never counts); no heading inside the fade band.

10. **The emails window under Similar work (V10).** On desktop the sub-heading and its line stand beside the window, as
    the layers' words stand beside their pieces; the window keeps its 560 to 680 px page area and fits the screen with
    its button. Phones stay stacked as now. Check: pictures at 1416x900 and 1920x1080; page-area width; the window and
    its button above the fade.

11. **Digging in (V11).** Each chest's picture starts to grow only after its own lid has begun to open; the lid comes to
    rest without overshooting (today it reaches 1.099); the chip and title stay on top and readable while the picture
    passes (the HMC website monitor included). Check: frames every 30 ms of the dig at 1416 and 412: per column, the
    picture's first frame out is after its lid's first open frame; lid scale never above 1; the chip's and title's
    crops in every frame match the same crops at rest within 3 levels on 99 % of their pixels.

12. **A dig that stops short (V12).** When a wheel or finger gesture ends past half the dig distance but short of the
    dig stop, the page settles onto the dig stop about 150 ms after the input stops (0.3 s, the page's easing), and
    the bar names the next step. Free scrolling elsewhere is unchanged. Check: at 1416 a 400 px wheel ends at the dig
    stop (442) with "Next: Notable Building Series"; a 150 px wheel stays put with "Dig here"; at 412 a 270 px finger
    drag ends at the dig stop with the chest's button above the fade.

13. **Draft marks (I5).** Every case-content string Dan did not write carries the draft mark: the layer titles, the
    Similar title, the emails sub-heading and the role line join the sentences already marked. Facts (names, places,
    dates, tool names, formats, page and tab names) and interface words (buttons, hints, counters, eyebrows) stay as
    they are. Check: in `?review` each of those strings is inside `.d`; without `?review` no underline shows.

14. **Arrow keys on the row (I2).** When a chest's button has focus, an arrow key moves the focus with the star to the
    new current chest's button. Check: Tab to Spadina, ArrowRight twice, Enter opens Make the Move, at 1416 and 1920.

15. **Tabs (I3).** Home and End on a window's tab select the first and last tab (default prevented, so the case does
    not scroll); each tab has `aria-controls` and the view is its `tabpanel`. Check: Home and End on each window's tabs
    at 1416: the case's `scrollTop` unchanged, the selected tab and picture change.

16. **Words.** "Let’s talk" with a curly apostrophe (as a `’` escape); no Similar work caption ends with a lone
    short word (for example "W") at any size. Check: no straight apostrophe in the page's rendered text or its
    `aria-label`s (the packed file's code may keep its own); captions at 1416, 768, 412.

## Also

- Run the checks one at a time (two critics' browsers are not running now, but keep timings honest). Use real input
  for every behaviour (mouse, keyboard, touch); measuring with scripts is fine.
- Also re-run: `node --check`, `node tools/check.mjs`, the row audit for 7 chests and `tools/quick-2c.mjs`; and
  `tools/part2h.mjs` and `tools/part2i.mjs` (the email windows must behave as before, apart from item 10's layout and
  item 2's loading).
- Add a part 2j section to `BUILD.md`, repack both pages (`--media "$RUN/ref2/media"`), leave git to me, and end with
  a five-line message: the files changed, each item with its check's numbers, anything you could not do.
