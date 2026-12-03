# Case studies page, part 2k: the critique loop's round 2 corrections

The two critics re-reviewed part 2j (5439f29) with real input at six sizes. Fifteen of the sixteen round 1 items pass;
they found three new blockers and four smaller defects, debated, and signed the corrections below
(`AGREEMENT-r2.md`, items 17 to 23). Build exactly these and nothing else. Everything in `PART1.md` to `PART2J.md` and
`SCENES.md` still holds unless this file changes it. Same run folder (RUN) and rules: write only inside
`design/case-studies/` and `RUN/out/`; no git, installs or network; never touch the critics' folders.

The critics' papers, for the evidence behind each item (read-only):
`/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/crit/` (`AGREEMENT-r2.md` is the signed
list; `r2/visual/` and `r2/integrity/` hold each `VERDICT.md`, `DEBATE.md` and `SIGN.md` with their scripts and logs;
`director/r2/agree/` holds the director's measurements: `keys.log`, `surface.log`, `similar.log`, `sections.log`).
Reuse their scripts where they help, so you count the same way.

Time: about 60 minutes. Blockers first (items 17 and 18), then the rest in order. Send your message before the
80-minute mark even if something is open, and say what.

## Blockers

17. **Scrolling up from the dug row is trapped (V15, I7).** Part 2j's settle (`src/30-dig.js`, the row's `scroll`
    listener near line 59) glides to the dig stop whenever the row pauses between half the dig distance and the stop,
    whichever way the visitor was going. Scrolling up notch by notch, or with short drags, is pulled back down, so a
    visitor cannot climb out (four −100 px notches 500 ms apart all end at 442 at 1416; round 1 reached 0). Replace it
    with a settle in the direction of travel, on the row only, between the landing (0) and the dig stop (D):
    - A gesture begins with the first input (wheel, finger, key or scrollbar) after the row has rested at least
      150 ms; where it rested then is the gesture's start. The settle fires 150 ms after the last input and the last
      scroll event, never while a finger is down, and only when the row rests strictly between 0 and D. Moves the
      page makes itself (Next, the bar's up arrow, a settle glide, a resize) are not gestures.
    - Direction is the net movement from the start to where the row rests (not the last wheel delta; a trackpad's
      tail can reverse, and momentum after lift-off counts).
    - Wheel, finger or scrollbar moving less than 48 px in all: back to the start.
    - Otherwise, moving down: to D. Moving up: to 0, or, for a gesture that began below D, to whichever of D and 0 is
      nearer.
    - Keys: from 0, ArrowDown, PageDown and Space go to D (today PageDown and Space pass it and stop at 787, and
      ArrowDown stops at 40 under "Dig here"); from D, ArrowUp, PageUp and Shift+Space go to 0. Home and End keep
      their moves. Keys have no 48 px zone.
    - The glide is 0.3 s with the page's easing; any input during it cancels it and begins a new gesture. Free
      scrolling below D is unchanged. Part 2j's item 12 cases: a 400 px wheel and a 270 px drag at 412 still end at
      D; a 150 px wheel now also goes on to D.
    Check, sampled every 30 ms, on the new page and on `crit/build-r1` for reference:
    (i) at 1416, mouse over the row, real wheel: from D, four −100 px notches spaced 100, 150, 300, 500, 600 and
    1000 ms each end at 0 within 0.7 s of the last notch, with "Dig here" and the lids closed, `scrollTop` never
    rising; from 0, four +100 px notches spaced 100, 150, 300 and 500 ms: `scrollTop` never falls and never ends
    between 0 and D; spaced 100 and 150 ms they end at D with "Next: Notable Building Series"; spaced 300 and 500 ms
    the first notch settles on D and the later ones scroll on below it (free scrolling; corrected 03:07Z, see
    `crit/AGREEMENT-r2.md`). (ii) One −100 notch from D ends at 0; one +100 from 0 ends at D; 150 px and
    400 px wheels from 0 end at D; a 30 px wheel ends where it began, from 0 and from D. (iii) Streams of 20 deltas of
    12 px every 16 ms, and 12 of 20 px, down from 0 and up from D: they end at the far stop, monotonic; 10 deltas of
    12 px from 0 end at D. (iv) Keys, once with the row focused and once from a focused chest button: the moves above;
    Home from D ends at 0 with "Dig here"; End from 0 ends at bedrock. (v) From D a 600 px wheel ends at bedrock (982)
    and stays; then −100 px notches 1 s apart rest at 882, 782, 682, 582 and 482, the next settles on D, and the
    next on 0. (vi) At 412, CDP touch: drags of 30, 60, 100, 200 and 270 px each way from each stop, at 10 and 25
    steps: 30 px ends where it began, the others at the far stop; at D the chest's button ends at or above fade
    top − 8. A 200 px drag held 1 s before lifting does not move until the finger lifts.

18. **The surface words are never shown whole (V14).** At a case's opening view the surface row ("The surface",
    "Final cut.", its line, the facts Role, Tools and Formats) runs into the fade under "Dig down", and "Dig down"
    then scrolls past it to the first layer, so those words are only ever seen in passing. Fix both ends:
    - **Opening view:** the ground line (the surface row's top edge, on which the final cut stands; today at 64 % of
      the window from `.a-csky`'s min-height in `css/a.css`) sits at fade top − 8, at every size. The case head stays
      where it is; the final cut keeps its size and stands on the ground line as now. Below the ground line only the
      eyebrow "The surface", the spine's star and chest and the row's own edge may show, and only inside the fade
      band; "Final cut.", its line, the facts, the crafts and the contents list are wholly below the screen (at 768
      and on phones the surface row's top padding grows as far as that needs). The bar reads "Dig down".
    - **A new surface stop:** "Dig down" lands on it; its bar reads "Next: <first layer's title>", and the bar's up
      arrow returns to the opening view. Its eyebrow lands at the height the bedrock and Similar work eyebrows land at
      their stops at that size (119 to 121 at 1416, 1920 and 1366; 84 to 85 at 768; 71 to 73 on phones); on phones as
      near to that as the list rules below allow, never above 8 px.
    - At the surface stop the eyebrow, "Final cut.", its line, every dt and dd and the crafts are whole: tops at least
      8, bottoms at or above fade top − 8.
    - The contents list ("Under the surface" and its rows): at 1416, 1920, 1366 and 768 the whole list is whole, its
      last row ending at or above fade top − 8. At 412 and 390, where it cannot all fit, no row crosses the fade top
      (each ends at or above it, or starts at or below it), and "Under the surface" shows above the fade only with at
      least its first row whole; otherwise it starts at or below the fade top with the list. These comparisons with
      the fade top take 1 px of tolerance. (Worked through from `surface.log` by both the director and a critic: the
      eyebrow lands at 72, 68, 61, 45, 88, 72 and 67 px at 412 and 68, 91, 73, 73, 73, 73 and 76 px at 390, in the
      order Spadina, Buildings, Make the Move, LennieTV, HMC website, HMC report, OneBurlington. Buildings at 390 and
      LennieTV at 412 land exactly on the fade top.)
    - (T) as at every stop: the final cut is wholly above the top edge; no heading of the first layer inside the fade
      band.
    - Next from the surface stop lands on the first layer's stop as before. "Back to the surface" lands on the opening
      view. The contents rows (`.a-toc` buttons index `v.stops` with a +1 today), the replay, the spine's star, resize
      (which keeps the current stop) and the history depth keep working with the extra stop.
    Check at the six sizes (1416x900, 1920x1080, 1366x768, 768x1024, 412x730 touch, 390x844 touch), all seven cases:
    at the opening view (after load and after "Back to the surface") and at the surface stop, the line boxes and boxes
    named above against these rules; the ground line's top at fade top − 8 to 1 px; the eyebrow's top against the
    bedrock eyebrow's top at the same size; the labels; Next and up from the surface stop; a contents row pressed at
    the surface stop lands on its layer's stop. One picture of the opening view and the surface stop at 1416 and 412.

## Minor

19. **The emails stop is jammed at the top edge (V13).** The section stops land the section's own top edge at 8 px,
    which puts the bedrock and Similar eyebrows at 119 to 121 on desktop and 71 to 73 on phones; the emails block has
    no top padding, so its heading lands at 7 or 8. Land "Their HubSpot emails." at the same height as the Similar
    work eyebrow at its own stop at that size, to 1 px (120 at 1416, 121 at 1920 and 1366, 85 at 768, 72 at 412, 73
    at 390). No box of Similar work shows: every cover and caption ends at or above 0, so the gap above the heading
    grows as needed (72 px today at 1416). The window's height (`.a-similar-email-box`, today `min(600px, vh − 280px)`)
    changes so that "Scroll the page" ends between fade top − 48 and fade top − 8: at 1416 it already ends at 720 once
    the heading moves; at 1920 the window grows by about 180 to 220 px; on phones it gives up about 20 px. Item 10's
    560 to 680 px page area on desktop stays. If both cannot hold at a size, the heading's height and the hidden
    captions win. Check at the six sizes: those numbers; the page-area width at 1416 and 1920; `tools/part2h.mjs` and
    `tools/part2i.mjs` as before.

20. **The layer's date leaves the top edge (I6).** At 31 of 126 layer stops the stratum date (12 px, 34 to 40 px under
    the layer's top) is wholly above the screen, and at Spadina's gallery at 1416 it sits 2 px from the edge; part 2j's
    stops sit 30 to 41 px higher than round 1's. At every layer stop the date, the eyebrow and the title are whole with
    tops at least 8. The pit gives way first, by the existing rule (down to two thirds of its own height, never under
    240 px). Only if the pit is at that floor and the date still does not fit, the date leaves wholly (bottom at or
    above 0), never a sliver. The wavy top edge is exempt. Check at all 126 layer stops: date top at least 8, or date
    bottom at or above 0 with the pit at its floor (list each such stop); eyebrow and title tops at least 8; item 9's
    (B) and the rest of it still hold; the pit at least the larger of two thirds of its own height and 240 px; at each
    size at least as many stops show the date whole as at ff3c5f4.

21. **Presses during the leaving fade are lost (V16, I8).** `.a-scroll.out` keeps `pointer-events: auto` and the case is
    not `inert` while it fades, so a click or tap on the row in those 0.35 s lands on the leaving case and nothing
    opens. From the first frame of the fade make the leaving case `inert` with no pointer events, still drawn above
    the row, and move focus at once (with `preventScroll`) to the chest button of the case just left. Check: a click at
    1416 and a tap at 412 on Buildings' "See the case study", 60 and 200 ms after Escape and after "All case studies",
    open #buildings within 1.5 s, `history.length` as item 6 sets it; Tab pressed 1 to 3 times at 30, 60, 100 and
    200 ms after Escape never puts `document.activeElement` inside the leaving case, and after the fade focus is on
    that chest button (or after it in the row when Tab was pressed). Item 6's fade check keeps its pixel half only:
    from 30 to 200 ms the title box differs from the settled row by more than 10 levels in mean, falling to under 2 by
    400 ms.

22. **Similar captions on phones (V17).** Item 5 made each caption wrap within its cover; covers are 77 to 93 px wide at
    360 to 412, so "210 / Vaughan Road" and "324–326 / Dundas / Street W" now break with the number alone. Keep each
    street number or range with the next word (a no-break space); join a trailing one-letter word to the word before
    it ("Street W", "Parkway W,"), or the wider room below leaves "W" alone; never break a number range at its dash
    (today "324–326" breaks as "324–" / "326 Dundas" at 360). When a cover is narrower than 120 px, let its caption,
    still starting on the cover's left edge, run to its cell's right edge (`css/widgets.css`; the phone grid centres
    each figure in its cell). "324–326 Dundas" is 104.6 px against 103 px of room at 360: it may pass the cell's right
    edge by up to 2 px there, because that edge is the grid's own right edge (into the 16 px page margin). Keep every
    caption at 14 px. Check at 360, 390 and 412: left edge equal to the cover's to 0.5 px; right edge inside the
    cover, or inside the cell when the cover is under 120 px (at most 2 px past it only where the cell's edge is the
    grid's right edge, never toward a neighbour, and no sideways scroll); neighbouring captions at least 24 px apart
    (49, 47 and 44 px are available); no line holding only a number, a number range or a word of three letters or
    fewer; no line ending at a dash inside a number range; at most 2 lines (5 or more words may take 3). The critics'
    expected breaks are in `crit/r2/integrity/debate/s22-wj.log` (for example "141 Adelaide" / "Street W" and
    "1270 Central" / "Parkway W," / "Mississauga"). At 768 and 1416, captions identical to 5439f29.

23. **Make the Move's brief (I9).** Its bedrock shows a written line, "Five animated cards for the careers page’s Make
    the Move section." (`data.js` near line 964), where the other six show the placeholder; nobody writes the brief
    for Dan. Remove the line so Make the Move shows the same `briefBlank` placeholder. Check: all seven bedrocks
    render the placeholder, with and without `?review`.

## Also

- Run the checks one at a time with real input (mouse, keyboard, touch); scripts may measure.
- Run `tools/book-turns.mjs` and `tools/back-covers.mjs` twice, each run into its own `OUT` folder under `RUN/out/`:
  with `BASE` set to the frozen ff3c5f4 page (`crit/build-r1/case-studies.html`, read-only) and to your new page.
  Compare the strips and say what differs (part 2j could not run this).
- Also re-run: `node --check`, `node tools/check.mjs`, the row audit for 7 chests, `tools/quick-2c.mjs`, and the
  part 2j checks for items 2, 6 and 9 (loading, leaving, stops), since items 17 to 21 touch them.
- Add a part 2k section to `BUILD.md`, repack both pages (`--media "$RUN/ref2/media"`), leave git to me, and end with
  a five-line message: the files changed, each item with its check's numbers, anything you could not do.
