# NOTES-1222 build report: the comet after all twelve finds

Date: 2026-12-22, made more dramatic 2026-12-23. Base: 8421dd1 (NOTES-1209C, Explore the map). Coded by hand, no Codex run.
Not live: it waits for Dan's OK.

## Dan's asks

- "can you also fix the comet?", then "the one that crosses the map after you find all the secrets, it just doesnt look good".
- Shown three moving versions he took the first, the finds' twelve stars, with two notes: "the stars should come out single
  file first then go into becoming a comet" and "also lets have the comet shoot at a nicer arc".
- 12-23, on that build (2105365): "Can you make it more dramatic?", "Not just the flight, but the whole animation".
- 12-23, on the dramatic build (2eaf87d): "Love it, just remove the part that goes around the edge of the map".

## What was wrong with the old one

Its tail was a dash on the map's frame drawn in screen px (`vector-effect: non-scaling-stroke`) and its head a ball that
followed the frame in map units. At any scale but 1 the two came apart: the tail fell behind the head on big windows and ran
ahead of it on laptops and phones.

## What it does

Seconds are the lap's age at 2048x1065; phones are about half a second shorter.

1. **The dark (0).** When the camera is out the page goes dark, the cards' bar and the count too. Every light below opens its own
   soft hole in it, so the map shows where the light is.
2. **The file (0.3 to 2.75).** The stars leave the count one behind the other, evenly spaced, each with a short trail. The first
   slows, the rest run up into it, faster and faster.
3. **The hold (2.75 to 3.85).** The one star is held. Light is pulled in from all around it, the dark gets deepest, and it draws
   back along its way and tightens.
4. **The launch (3.85).** It is let go: a front of light runs out over the map and thins the dark, and a cone of sparks flies back.
5. **The flight (to about 6.25).** The comet is thrown from rest, hangs over the top of the map and falls away faster. Its
   tail is 1.6 times as long as on 12-22, it sheds sparks, and it lights the map it passes.
6. **The arc.** File and comet keep to one ellipse: up from the count, over the top of the map, down past the window's left
   edge. It always turns the same way, with no straight stretch, at every size. With room beside the map its top is wide
   and flat; on phones and portrait tablets it starts further round, so that its top stays round too.
7. **The last light (6.66 to 9.56).** After a breath in the dark, light comes back from where the comet fell and sweeps the dark
   off the page. Each find opens a star and answers as it is reached (its own `hear`, the one the horn uses), the corner knots
   turn (and invert, once every chest is open), and a shower of falling stars follows.
8. **Around it.** The camera, the knots' rules, kept progress and the count are as before. Input still hands the camera back;
   the comet then stays on the map and fades as the map grows, and the dark lifts in 0.35 s. If the reader stops the camera with
   only part of the map in view, the comet crosses the window by itself, with no dark. Reduced motion has
   no comet; turned on during a lap it ends it at once, with the knots inverted.

Nothing is lit along the map's frame. Until 2eaf87d the comet lit it where it crossed, and that light ran both ways round to the
knots; Dan had it taken out. The frame still ends a little brighter, as before: it changes in the dark, before the last light.

Nothing flashes (Dan on the supernova: "nope no more flashing"): every light swells and fades, and no speed jumps.

## How it is drawn

- `comet.mjs` is new: one canvas, put in right after the sky and there for the lap only. While the dark is on it lies over
  everything in the stage (`.over`), then over the clouds and markers and under the cards. A drawing is a function of the
  lap's age, so a dropped frame changes nothing after it.
- Every mark is a line, a circle, a soft sprite, a gradient or a small shape. Chrome pays for any other path by the area of its
  box on every frame (part 10, lag-5), so the tail's long lines are drawn in short straight pieces.
- Wide glows are gradients, not sprites: Chrome dithers a gradient but not a small picture scaled up, which shows as rings in the
  dark. The held star's hole is a picture with a little grain in it, for the same reason.
- The numbers are `FIND_PLAY.all.comet` in `data.mjs`; pairs are [room beside the map, no room].
- `findall.mjs` starts the lap between frames (a microtask), as the stars' flights do, so nothing is measured in a frame. It
  passes the finds' places too, for the last light.
- Cost at 2048x1065, 125 %, in a cloud container with no GPU: 0.8 ms of script a frame in flight (1.2 at the 95th percentile),
  9 ms once at the start.

## Checks

- `tools/comet-test.mjs` (new): the file, the arc, the held star, the dark, the order of the layers, a frame that stays unlit
  (it fails on 2eaf87d), the last light with the finds and the knots, and the end, at eleven sizes (320x568 to 3440x1440); a
  resize, reduced motion and Set out during a lap; a hidden tab; a map partly in view.
- `finds`, `keep`, `explore-map`, `launch`, `handoff` and `notes1207b` (N7, N8, N9) tests. `notes1207b` and `keep` follow the canvas
  instead of the dash and ball; `notes1207b` records five seconds longer. `crit37` C5 follows the canvas too; its D5 checked the
  old drawing and has nothing left to run on.
- `check.mjs`: +12 KB gzip of code and numbers, no picture files; limits moved with dated notes.
- Not run: a real GPU, Safari, Firefox, a real phone.
