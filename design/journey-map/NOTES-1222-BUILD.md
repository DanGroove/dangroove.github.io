# NOTES-1222 build report: the comet after all twelve finds

Date: 2026-12-22. Base: 8421dd1 (NOTES-1209C, Explore the map). Coded by hand, no Codex run. Not live: it waits for Dan's OK.

## Dan's asks

- "can you also fix the comet?", then "the one that crosses the map after you find all the secrets, it just doesnt look good".
- Shown three moving versions he took the first, the finds' twelve stars, with two notes: "the stars should come out single
  file first then go into becoming a comet" and "also lets have the comet shoot at a nicer arc".

## What was wrong with the old one

Its tail was a dash on the map's frame drawn in screen px (`vector-effect: non-scaling-stroke`) and its head a ball that
followed the frame in map units. At any scale but 1 the two came apart: the tail fell behind the head on big windows and ran
ahead of it on laptops and phones.

## What it does

1. **The file.** When the camera is out, the count's star glows and the stars leave it one behind the other, evenly spaced,
   each with a short trail.
2. **The comet.** Once the last is out the first slows, the rest run up into it, faster and faster, and it becomes the comet
   as the last ones reach it.
3. **The arc.** File and comet keep to one ellipse: up from the count, over the top of the map, down past the window's left
   edge. It always turns the same way, with no straight stretch, at every size. With room beside the map its top is wide
   and flat; on phones and portrait tablets it starts further round, so that its top stays round too.
4. **The frame.** Where the comet crosses the map's frame it lights, and that light runs both ways round to the corner knots,
   which turn (and invert, once every chest is open) as it reaches them. It ends where the runs meet, with a small star.
5. **Around it.** The camera, the knots' rules, kept progress and the count are as before. Input still hands the camera back;
   the comet then stays on the map and fades as the map grows. If the reader stops the camera with only part of the map in
   view, the comet crosses the window by itself and no frame is lit. Reduced motion has no comet; turned on during a lap it
   ends it at once, with the knots inverted.

## How it is drawn

- `comet.mjs` is new: one canvas, put in right after the sky (over the clouds and markers, under the cards), there for the lap
  only. A drawing is a function of the lap's age, so a dropped frame changes nothing after it.
- Every mark is a line, a circle, a soft sprite or a small shape. Chrome pays for any other path by the area of its box on every
  frame (part 10, lag-5), so the tail's long lines are drawn in short straight pieces.
- The numbers are `FIND_PLAY.all.comet` in `data.mjs`; pairs are [room beside the map, no room].
- `findall.mjs` starts the lap between frames (a microtask), as the stars' flights do, so nothing is measured in a frame.

## Checks

- `tools/comet-test.mjs` (new): the file, the arc, the frame, the order of the layers and the end at eleven sizes (320x568 to
  3440x1440); a resize, reduced motion and Set out during a lap; a hidden tab; a map partly in view.
- `finds`, `keep`, `explore-map`, `launch`, `handoff` and `notes1207b` (N7, N8, N9) tests. `notes1207b` and `keep` follow the canvas
  instead of the dash and ball. `crit37` C5 does too; its D5 checked the old drawing and has nothing left to run on.
- `check.mjs`: +8.2 KB gzip of code and numbers, no picture files; limits raised with a dated note.
- Not run: a real GPU, Safari, Firefox, a real phone.
