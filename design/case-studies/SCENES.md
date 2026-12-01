# Case studies page: a scene for each chest's picture

Dan, on the row's pictures (the one picture in each chest's pit): "I don't like how these thumbnails look. can you
set up a scene for each one showing the asset and what its displayed on? (a flyer, a phone, a laptop screen, a
monitor screen, a tv, etc.)"

Today each pit shows the bare picture with a drop shadow. This task makes the seven scenes as a small module and a
demo page, so Dan can see them before they go into the page. Another run is changing the page itself at the same
time: do not touch anything outside `design/case-studies/scenes/` and your RUN folder.

Keep it fast: about 30 minutes, a quick check, no test matrices.

## 1. The seven scenes

The pictures are in `design/case-studies/dist/media/<key>.webp` (client work: never copy them, load them by
relative path from the demo).

| Chest | Scene | Picture(s) | Picture's shape (w/h) |
| --- | --- | --- | --- |
| spadina (39 Spadina Road flyer) | the printed flyer: an open copy lying flat showing a spread (`spa-s1`), and a closed copy on top of its right half showing the cover, turned -3 degrees | `spa-cover-26`, `spa-s1` | 0.889, 1.544 |
| buildings (weekly vertical videos) | a phone standing upright, the picture filling its screen (crop to fill) | `nbs-t1` | 0.5625 |
| move (animated cards for a careers page) | an open laptop seen from the front: screen and the thin edge of its base; the picture centred on a white screen | `mtm-final` | 1.115 |
| lennietv (the office screen show) | a flat TV on a wall, the picture filling its screen | `ltv-title` | 1.778 |
| hmc-website (website redesign) | a desktop monitor on a stand, the picture filling its screen | `hmc-home-top` | 1.6 |
| hmc-report (printed annual report) | a bound printed report: the cover, with the edges of its pages showing at the right and bottom, turned -2 degrees | `hmc-cover` | 0.772 |
| oneburlington (logo redesign) | two business cards, white, the logo centred on each: `obu-mark` in front, `obu-r4` behind and offset | `obu-mark`, `obu-r4` | 1.0 |

## 2. How they look

- Built from code only: HTML, CSS and inline SVG. No photographs, no generated pictures, no new picture files. The
  only pictures are the pieces above.
- Real-looking but quiet. Devices in graphite with a 1 px lighter edge, thin bezels, true proportions (a phone about
  9 by 19.5; a laptop screen and a monitor 16 by 10; a TV 16 by 9). Paper is off-white with a faint edge and a soft
  shadow. No glare stripes, reflections, hands, plants or props.
- One light for all seven, from the top left; one eye level (straight on, no perspective); every object stands on
  the same floor line near the bottom of its box, with the same soft contact shadow. The things lying down (flyer,
  report, cards) sit on that floor too.
- Every scene is drawn in a box of the same shape, 16 by 10, and scales cleanly from 180 to 600 px wide (size
  everything from the box: container query units). The same inner margin on all four sides of every box; the object
  fills the box up to that margin by its width or its height.
- The pictures stay sharp: shown at their own aspect ratio, never stretched, with `object-fit` as the table says.
- The scenes sit in the dark pit band (see `.t-cell` in `css/h.css` and `css/a.css`), so they must read on it.
  Colours come from the tokens in `data.js` (`ink`, `paper`, `line`, `mid`, `deep`, `land`, the `tone-*`); if you
  need new ones, put them as custom properties at the top of `scenes.css` with a comment, to move into `data.js`
  later.

## 3. What to write

- `design/case-studies/scenes/scenes.css` and `scenes.js`: `scene(kind, pics)` returns the markup for one scene
  (kinds `flyer`, `phone`, `laptop`, `tv`, `monitor`, `report`, `cards`), with the pictures' alt texts passed in.
  Plain classic script, no modules or libraries, every non-ASCII character in a string as a `\u` escape.
- `design/case-studies/scenes/demo.html`: (a) the seven scenes side by side at 280 by 175, each on a copy of the pit
  band's look, as the row shows them at 1416 px wide; (b) each scene again at 560 by 350, two to a line, with its
  chest's name under it.
- Pictures for my review, at a device scale of 2: `RUN/out/scenes-row.png` (part a, at 1416 px wide) and
  `RUN/out/scenes-large.png` (part b).

## 4. Rules

Write only in `design/case-studies/scenes/` and `RUN/`. No git, no installs, no network, no deleting, no writing to
`/mnt` or anywhere else. Check that the demo opens without errors and every picture loads, then end with a short
message: the files, each scene's kind and size, anything you could not do.
