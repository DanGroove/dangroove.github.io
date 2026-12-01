# Case studies page, part 2e: Dan's notes on the scenes, and scenes that come alive on hover

Dan saw the second pass of the scenes and wrote: "more phones for the building series. spadina needs to have a closed
flyer, and open one, and a phone for the linkedin post. the tv needs to be bigger for lennietv. the hmc report needs to
have a closed and open reports. when hovered, these should animate as well". This part does all of it, in the scenes
module (`scenes/`) and in the row. Everything in `PART1.md` to `PART2D.md` and `SCENES.md` section 2 (the look) still
holds unless this file changes it. Same run folder (RUN) and rules.

Keep it fast: about 45 minutes, only the checks in section 5.

## 1. The scenes that change

| Chest | Scene now | Pictures |
| --- | --- | --- |
| spadina | three things: the open flyer lying behind (the spread), the closed flyer on top of its right part turned -3 degrees (as now), and a phone standing at the right showing the square animation as a social post. The phone must not cover the closed flyer, which is where the cover flies from. | `spa-cover-26` (closed, the cover), `spa-s1` (open), `spa-anim` (post) |
| buildings | three phones standing side by side on the floor line, a small even gap between them, weeks 1, 4 and 8 from left to right | `nbs-t1` (the cover), `nbs-t4`, `nbs-t8` |
| lennietv | the same TV on its stand, as big as the box allows: it fills the box up to the inner margin, by its height with the stand | `ltv-title` |
| hmc-report | two reports: an open one lying behind showing a spread (bound: a gutter shadow down the middle, page edges at the bottom), and the closed one on top of its right part turned -2 degrees with its page edges (as now) | `hmc-cover` (closed, the cover), `hmc-r1` (open) |

- The post on the spadina phone: the square picture on a plain light post card, with a small grey circle and two short
  grey bars above it and a few small grey marks below it. No words, no logos, no brand colours: it reads as a post
  without being any one app.
- move, hmc-website and oneburlington stay as they are.
- The first picture of each chest is still its `cover` and the cover flight still starts and lands on it.

## 2. On hover, each scene comes alive

With a mouse (`(hover: hover) and (pointer: fine)`), when the pointer comes over a chest's pit:

| Chest | What moves |
| --- | --- |
| spadina | the closed flyer lifts a little and straightens to 0 degrees; the phone plays the animation (`spa-anim.mp4`) in its post |
| buildings | the phones of weeks 1 and 4 play their weeks (`nbs-w1.mp4`, `nbs-w4.mp4`), week 8 stays still |
| move | the laptop plays the cards' animation (`mtm-anim.mp4`), centred on its white screen as the still is |
| lennietv | the TV plays the title card (`ltv-title.mp4`) |
| hmc-website | the monitor's page scrolls down the whole home page (`hmc-home`, whose top is the still `hmc-home-top`) in about 4 s, eased, and stops at the bottom |
| hmc-report | the closed report lifts a little and straightens to 0 degrees |
| oneburlington | the two cards part: the front one slides down and right, the back one up and left, a few percent of the box each, both still whole in the box |

- Moves take 0.5 s with the page's ease, and go back the same way when the pointer leaves (the website scrolls back
  to its top in 0.6 s).
- Clips: muted, inline, looping, from the start. Nothing loads before the first hover of that chest (`preload="none"`
  and no `src` until then); the still stays until the clip's first frame is ready, then the clip fades in (0.2 s). On
  leave the clip fades out, pauses and goes back to its start. A clip shows the same box as its still (whole, centred,
  on the same screen colour).
- Only real hovers: nothing starts while the row moves under a resting pointer (a wheel or arrow move, the scroll bar,
  a settle), or during a mouse pull; it starts once the row is at rest and the pointer moves over the pit.
- Never on touch, and never with reduced motion (the stills only, nothing plays).
- Opening a case study while a scene is lifted or playing: the cover flies from where the eye sees it at that moment,
  then the scene goes back to rest under the veil.
- No CSS `filter` (as in 2d); animate only `transform` and `opacity`.

## 3. One fix to the 2d flight

While the cover flies home, and while it leaves, the closed flyer's sheet stays in the scene as a blank white sheet
(frames `home 52 ms` and `home 135 ms` of `RUN/out/shots-2d/flight-spadina.png`). When the flying picture is the whole
face of an object (the closed flyer, the closed report, the front business card), hide that whole object while the copy
flies, page edges and shadow included, and show it again in the same frame the copy lands. On a screen (phone, laptop,
TV, monitor) keep hiding only the picture: the screen shows its dark glass meanwhile.

## 4. The demo page

`demo.html` shows the new scenes, hover included, with the chest and kind labels only.

## 5. Quick checks

1. `node --check` on every script and `node tools/check.mjs`.
2. Pictures in `RUN/out/shots-2e/` at a device scale of 2: `row-1416-stop0.png` and `row-1416-last.png` (the row at
   1416x900 at the dig stop and the last stop), `scenes-hover.png` (each of the seven scenes at 560x350, at rest and
   1.2 s into a hover, side by side, one line per chest), `row-412-stop0.png` (touch). Every picture in the row loaded.
3. Clips: for each clip, a hover starts it within 2 s (`currentTime` moving) and a leave pauses it; with touch and with
   reduced motion nothing plays; before any hover, no `.mp4` was requested.
4. A wheel step with the pointer resting over the row: no scene starts while the row moves.
5. The cover flight still starts and lands on the cover for spadina and buildings (frames every 60 ms, one strip each),
   also once while hovered; no blank sheet in any frame.
6. One edge-arrow move at 1416x900: frame times against 2d. The row audit for 7 chests and `tools/quick-2c.mjs`.

Add a short part 2e section to `BUILD.md`, repack both pages as before (`--media "$RUN/ref2/media"`), leave git to me,
and end with a five-line message: the files changed, each check and its numbers, anything you could not do.
