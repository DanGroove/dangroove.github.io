# Case studies page, part 2c: a scroll bar for the chests, and no line through a chest

Dan saw the preview with the real case studies and the row moves of part 2b, and wrote two notes:
"can we have a scroll bar for the chests as well?" and "also when it scrolls, the line goes infront of the chests".
This part adds the scroll bar (section 1), stops the line showing through a chest (section 2), and fixes one small
thing my review of part 2 found (section 3). Everything in `PART1.md` to `PART2B.md` still holds unless this file
changes it. Same run folder (RUN) and the same rules (`PART1.md` section 2, with the media change of `PART2.md`
section 2).

## 1. A scroll bar for the chests

### Where it is and what it looks like

- It shows while the row is a track and has been dug, from the dig stop down to the last stop of the row, for every
  kind of pointer (mouse, pen and touch). Never at the surface, on Bedrock, in a case study, or when the row fits one
  screen. It fades in and out in 0.3 s (no fade with reduced motion), as the edge arrows do.
- It stands still while the chests move: like the edge arrows it is outside the moving world, in `.h-dig`.
- Across: it spans the row's content box, the box the whole chests stand in (from the left padding edge `gl` to
  `W - gr`), at every size.
- Up and down: centred in the gap between the bottom of the pictures' band (`.t-cell`) and the top of the words
  under it (`.lede`). The gap is 20 px at 1416x900, 1440x900 and 1024x768 and 16 px on the phones I measured at the
  dig stop; check it at every size and stop. If any size leaves less than 3 px clear above or below the track, report
  it with its numbers and do not move the words.
- The look follows the long web page's bar (`.w-long-rail` in `widgets.css`: a track with a rounded thumb that
  darkens on hover and while dragged), laid on its side and toned for the dark trench: a track 6 px tall with fully
  round ends, and a thumb of the same height and shape on it. Track in a dim tone, thumb in a light tone, the thumb
  brighter while the pointer is over the bar and while it is dragged (0.15 s). Colours are tokens, as everywhere: add
  new ones to the tokens in `data.js` if none of the existing ones fit, and report each colour and its contrast
  against the band and the ground.
- The thumb's width is the track's width times the share of the row that shows: `room / total`, where `room` is the
  content box's width and `total` is from the first column's left edge to the last column's right edge. Never
  narrower than 32 px.
- The thumb's place is the camera's place: `left = (track - thumb) * offset / lastStop`. At the first stop it touches
  the left end, at the last stop the right end.
- What takes a press: the whole gap (from the bottom edge of the band to the top of the words) across the bar's width
  with a mouse; with a finger, 28 px tall centred on the track, but never over a picture. The cursor is `grab` over
  the thumb and `grabbing` while dragging, the default arrow over the rest of the track.
- Out of the Tab order and hidden from screen readers (`aria-hidden`, not focusable), as the edge arrows are: Tab,
  the stepper and the arrow keys already move the row.

### What it does

1. **It follows every move of the row.** The stepper, the arrow keys, Tab, the edge arrows, the wheel, a finger's
   swipe, a mouse pull and its settle, a resize and a turned phone, coming back from a case study: the thumb moves
   with the camera frame by frame, with the camera's own duration and easing, and follows a pull 1:1. Past an end
   (the 0.3 pull), the thumb stays at that end of the track. When the row jumps under the veil (a move of more than
   one stop by the stepper), the thumb glides to its new place in the veil's time.
2. **Drag the thumb** (left mouse button, pen or finger): the drag starts on the press, with no threshold. The row
   follows 1:1 at the bar's scale (`offset = lastStop * thumbLeft / (track - thumb)`, kept between the first and last
   stop, no pull past the ends). On letting go, the row settles on the nearest stop with the settle of a mouse pull
   (420 to 950 ms by how far is left, no veil), and the thumb with it. While dragging: the earlier columns show (as
   in a pull), pointing does not change the current chest, no text gets selected, no case study opens, the page does
   not scroll (`touch-action: none` on the bar). After it: the star follows the swipe rule of 1c.
3. **Press the track** beside the thumb (a click or a tap): the row moves one stop towards the press, with the
   stepper's move. Presses during a move add up, as the edge arrows' presses do. Holding the button down does not
   repeat. Nothing happens at the end the press points to.
4. On a resize or a turned phone, the bar measures again: its width, the thumb's width and its place stay true to
   the camera.

## 2. The line must never show through a chest

What Dan saw: when the camera moves, the column that leaves to the left gets `left-out` at the start of the move and
fades over the whole move (`.h-item { transition: opacity var(--tx) }`), so its chest is see-through while it slides
past the dug line, and the line shows through it, as if it were in front. Frames of an edge-arrow press at 1416x900,
every 80 to 160 ms: `RUN/ref2c/line-frames.png` (left to right: 0, 140, 300, 460, 560, 700 and 900 ms). The same
happens the other way: a column that comes back from the left fades in while it slides in.

The rule: a chest is never see-through while any part of it is in the window.
- When the camera moves forward, the columns that leave to the left stay fully opaque during the move. Once the
  camera has settled, they fade out in 0.3 s (by then only their sliver in the left margin is left to hide).
- When the camera moves back, the columns that come in from the left are fully opaque from the first frame of the
  move.
- This holds for every move: the stepper, the arrow keys, Tab, the edge arrows, the wheel, a finger's swipe, the
  settle after a mouse pull, the scroll bar (drag and press), a resize and coming back from a case study. A jump
  under the veil stays as it is (the whole world fades together). With reduced motion nothing fades, as now.
- The dug line and the dotted trail stay behind every chest, as at rest. The star stays as it is.

## 3. One fix from my review of part 2

On the HMC website's long page, "Scroll the page" pressed while the arrival hint plays (it starts 700 ms after the
layer arrives and lasts 2.2 s) only stops the hint, and a second press is needed. A press must always do what the
button says: if the hint is playing, stop it and roll the page from where it is. A press while a roll the person
started is running still stops it.

## 4. Tests

Real input, also with reduced motion, as before.
1. `node --check` and `node tools/check.mjs` as in part 2.
2. The bar's box, the gap above and below it, the thumb's width and place against the formulas (to 0.5 px), and
   whether it shows, at every stop of the row at 1416x900 (also at a device scale of 1.25), 1440x900, 1440x780,
   1366x650, 1280x720, 1024x768, 1000x850, 768x1024 with a mouse, and with touch at 768x1024, 412x730, 390x844 and
   360x640. Absent at 1748 px wide and wider, at 1920x950, at the surface, on Bedrock and in a case study. Report a
   table like the arrows' one in part 2b.
3. The thumb in step with the camera, sampled every frame, during each kind of move in section 1 item 1, at
   1416x900 and 412x730: the largest gap between the thumb's place and the place the camera gives it.
4. Thumb drags with the mouse at 1416x900 (and at 1.25), of 30, 100, 250 and 600 px each way, from the first stop,
   a middle stop and the last: where each settles against the nearest-stop rule; the star rule; no case study
   opened; no text selected; the cursors. With a finger at 412x730 and 768x1024: the same, and a swipe on the row
   right next to the bar still moves one stop.
5. Track presses: one stop each way; two quick presses move two; nothing at the ends; nothing in the address or the
   history.
6. The line: at 1416x900, 1024x768 and 412x730 (touch), for each kind of move in section 2, sample every frame: the
   opacity of every column with any part of its chest in the window must be 1; after the camera settles, the
   left-out columns reach 0 within 0.35 s. Frame strips like mine for an edge-arrow press, a Next that moves the
   camera, the settle after a mouse pull, a wheel step, a finger swipe, a thumb drag and a move back, in
   `RUN/out/shots-2c/`.
7. The long page: "Scroll the page" pressed 1 s and 2 s after arriving at the style guide layer rolls the page; a
   second press stops it; with reduced motion it goes one screen per press as before.
8. No change elsewhere: the 2b mouse, wheel and arrow set; the 1c real-input set; the row audit for 4 and 7 chests
   (the stops must not move); the nine regress runs; the opened case study audit at the 21 sizes.
9. Pictures in `RUN/out/shots-2c/`: the row with the bar at 1416x900 at stops 0, 1 and the last; the pointer over
   the thumb; a thumb drag halfway; 1024x768 at stop 1; 412x730 at stops 0 and 3.

Add a part 2c section to `BUILD.md` with each rule and its numbers, and end with the same kind of final message.
