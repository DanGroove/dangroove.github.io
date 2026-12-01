# Case studies page, part 2d: the scenes go into the row

Dan asked for each chest's picture to be shown on what it was made for ("a flyer, a phone, a laptop screen, a monitor
screen, a tv, etc."). The seven scenes are drafted in `scenes/` (brief `SCENES.md`, code `scenes.js` and `scenes.css`,
`demo.html`) and the second pass looks right. This part puts them into the row's pits. Everything in `PART1.md` to
`PART2C.md` still holds unless this file changes it. Same run folder (RUN) and rules.

Keep it fast: about 40 minutes, only the checks in section 4, no test matrices.

## 1. What changes

- Each chest's pit shows its scene instead of the bare picture, with the kinds and pictures of `SCENES.md` section 1.
  Keep them in `data.js` on each record, for example `"scene": {"kind": "flyer", "pics": ["spa-cover-26", "spa-s1"]}`.
  The first picture is always the record's `cover`, as it is today for all seven.
- The scene fills the whole pit box (`.t-cell`), in place of the picture's padding (`--cp`): the scene's own inner
  margin is the air around the object. Where the pit is not 16 by 10 (the script's height cap `--ch`, or the 1.9 pit
  on phones), the scene fits the pit by its height or width and is centred, the band filling the rest as now.
- The pack includes `scenes/scenes.css` and `scenes/scenes.js` in both packed pages. Move the colour aliases at the top
  of `scenes.css` into the tokens in `data.js`, with the same values, as `SCENES.md` asked.
- Pictures inside a scene load as the row's pictures do today: `data-im` and its fade-in on load, width and height
  attributes, not draggable. Alt text: the main picture keeps today's alt (the case's title); the flyer's spread and
  the back business card get an empty alt (the pit's button already names the case). No new copy anywhere.
- What the bare picture does today, the scene does now: it comes out of the chest when the row is dug (the scene grows
  from the chest as the picture does now), and with a mouse over it the object lifts by the same 2 percent (the object,
  not its floor shadow). The drop shadow under today's bare picture goes: the scene has its own contact shadow.
  Buried chests keep "Piece to come".
- No CSS `filter` in the scenes: draw the contact shadow with a radial gradient instead of `filter: blur`, so the
  row's moves cost what they cost now.
- `demo.html` keeps working on its own.

## 2. The cover flight

Opening a case study flies its cover from the row to the case study; coming back flies it home. With the scenes:
- It starts from, and lands on, the picture the eye sees in the scene: the picture's own box, not the screen around it
  (the phone and the laptop show their picture whole inside a larger screen with `object-fit: contain`), and with the
  object's turn (flyer cover -3 degrees, report -2 degrees): leaving, the cover straightens as it flies; coming home,
  it turns back as it lands.
- The flying picture is never cut by the device's screen or the scene's box. Fly a copy above everything if needed,
  and hide the scene's picture only while the copy flies. When the copy lands in the row, the scene's picture shows in
  the same frame the copy goes: no blink, no jump.
- Same timing and easing as now (760 ms, `QUART`). With reduced motion there is no flight, as now; if the picture is
  too small or not fully on screen, no flight, as now (`visible()`).

## 3. Nothing else changes

The stops, the camera, the scroll bar, the edge arrows, the star, the line and the fades of part 2c, and the case
studies themselves.

## 4. Quick checks

1. `node --check` on every script and `node tools/check.mjs`.
2. Pictures in `RUN/out/shots-2d/`: 1416x900 at the dig stop and at the last stop (all seven scenes seen), 1366x650
   at the dig stop (capped pit), 412x730 with touch at stops 0 and 3. One measurement per size: each scene box against
   its pit box (equal on one side, centred on the other, to 0.5 px), and every picture in the row loaded
   (`naturalWidth` above 0).
3. The flight at 1416x900: open the flyer's and the phone's case studies and come back, frames every 60 ms in one strip
   each (`flight-spadina.png`, `flight-buildings.png`). Report how far the copy's first frame is from the scene's
   picture (corners, to 1 px, angle included) and how far its last frame on the way home is from it.
4. One edge-arrow move at 1416x900: frame times against the same move in part 2c.
5. The row audit for 7 chests (the stops must not move) and `tools/quick-2c.mjs`.

Add a short part 2d section to `BUILD.md`, repack both pages as before (`--media "$RUN/ref2/media"`), leave git to me,
and end with a five-line message: the files changed, each check and its numbers, anything you could not do.
