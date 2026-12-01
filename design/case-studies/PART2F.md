# Case studies page, part 2f: booklets that turn their pages, the week 7 phone, the whole Spadina animation

Dan, on the preview: "for the flyer, can you have it actually flip the pages?", then "all the flyers/reports", then "and
for the spadina animation, put the whole thing not just the first 20 seconds". On the building series scene: "why does
08 not animate?" (week 8 was never edited into an episode: its folder has only the thumbnail), then "look through the
whole folder and replace with one that has clips". Everything in `PART1.md` to `PART2E.md` and `SCENES.md` still holds
unless this file changes it. Same run folder (RUN) and rules.

Keep it fast: about 40 minutes, only the checks in section 4.

## 1. The booklets turn their pages

Both booklets (`kind: "flip"`: the Spadina flyer and the HMC report, and any later one) turn their pages like paper
instead of fading. At rest nothing changes: every page and spread shows exactly as now (same picture boxes, to 0.5 px),
with the same controls, caption, dots and zoom.

- **Shape.** The box is the spread's shape (as now); a page is half of it. Closed, the cover stands centred, as now.
  Open, the spread fills the box with its spine down the middle.
- **From the cover to the first spread.** The cover turns over to the left around its left edge (the spine), and while
  it turns the whole booklet slides right by a quarter of the box, so the open spread ends centred. The cover's back is
  the left half of the first spread; the right half of the first spread lies under the cover from the start.
- **Between spreads.** The right half of the spread turns over to the left around the spine. Its back is the left half
  of the next spread; the right half of the next spread lies under it.
- **Backwards.** The same in reverse: the left half turns over to the right (its back is the right half of the spread
  before); back to the cover, the booklet slides left so the closed cover ends centred.
- **Feel.** One turn takes 0.8 s with the page's ease, a rigid leaf turning on the spine in perspective (about 2.5 times
  the box width away). The leaf darkens a little as it stands up and the page under it takes a soft shadow from it,
  both drawn with gradients whose opacity moves. A faint gutter shade down the middle of an open spread, as on the
  scenes' open flyer and report. No curl, nothing bouncy.
- **The pictures.** Each face shows its exact half of the same picture file (no new pictures, nothing stretched or
  cut). The pictures next to the page shown are loaded ahead, so no face is ever blank; if one is not loaded yet, the
  turn waits for it and the press is not lost.
- **Input.** Next and back, the arrow keys and a finger sideways all turn one page. A press during a turn finishes that
  turn at once and starts the next, so the booklet always ends on the page the presses add up to. Jumps of more than
  one page (browsing in the zoom, `rest`) change without a turn. `play` turns cover to first spread to second, each
  turn after the last ends. The caption and dots change when a turn starts. Pressing a page still looks closer at the
  whole page or spread, never mid-turn.
- **Reduced motion.** No turn and no slide: the pages change as now.
- Animate only `transform` and `opacity`. No CSS `filter`. Nothing else on the page moves.

## 2. The week 7 phone

The building series scene shows weeks 1, 4 and 7, and all three play on hover. Week 7's clip is new:
`RUN/ref2/media/nbs-w7.mp4` (18.2 s, 720x1280, cut from the finished week 7 episode, 0:30.2 to 0:48.4: the tenant
insight over the tower, then the question card; it stops before the end card). In `data.js`: scene `pics`
`nbs-t1`, `nbs-t4`, `nbs-t7`, and `clips` at 0 `nbs-w1`, at 1 `nbs-w4`, at 2 `nbs-w7`. Everything else in that chest
stays as it is.

## 3. The whole Spadina animation

`RUN/ref2/media/spa-anim-full.mp4` is the whole animation (28 s, 1080x1080, from Dan's finished render, no sound track,
as before). It replaces `spa-anim` in the case study's animation layer (`len` 28, caption "Square, 28 seconds", the
poster stays `spa-anim`) and on the scene's phone. Leave `spa-anim.mp4` unused; do not delete it.

## 4. Quick checks

1. `node --check` on every script and `node tools/check.mjs`.
2. At 1416x900, for each booklet: frames every 60 ms through cover to first spread, first to second, then second to
   first and first to cover, one strip each (`RUN/out/shots-2f/turn-spadina.png`, `turn-hmc.png`). Report: at rest
   after each turn, each picture box against part 2e (to 0.5 px); blank faces in all frames (must be 0); at one frame
   mid-turn, each face against its half of the picture.
3. Two quick presses of Next from the cover end on the second spread; the zoom opens the whole spread; with reduced
   motion no turn.
4. 412x730 with touch: a finger sideways turns the Spadina flyer, one strip (`turn-412.png`).
5. Frame times of one turn at 1416x900 (cloud numbers, for reference only).
6. Hover plays all three phones (`currentTime` moving within 2 s), the Spadina phone and the case study's animation play
   `spa-anim-full` for 28 s, and no `.mp4` is asked for before a hover or a press.
7. The row audit for 7 chests and `tools/quick-2c.mjs`.

Add a short part 2f section to `BUILD.md`, repack both pages as before (`--media "$RUN/ref2/media"`), leave git to me,
and end with a five-line message: the files changed, each check and its numbers, anything you could not do.
