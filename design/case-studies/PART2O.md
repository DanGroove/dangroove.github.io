# Part 2o: Dan's fifteen notes from the staging preview (12-06)

Dan left fifteen comments on the case studies page in the whole-site staging preview, all on 39 Spadina Road except
the last. His exact words, and which note is which, are in `$RUN/2o/cases-notes-12-06.md`. Eleven of them the staging
thread already shows as patches on our packed page (`$RUN/2o/patches/*.json`: exact find and replace pairs on the
packed `case-studies.html`, each with its own `why`). The other four are ours to build (A to D below), plus one rule
that comes with D (E).

Work on top of be4513b. Everything not named here must behave exactly as be4513b builds it.

## 1. Fold the eleven patches into the source

Make the change each patch makes, in `data.js`, `src/*.js` and `css/*.css`. Where a pair's find text does not occur in
the source exactly (the pack reformats nothing, but check), make the same change by hand. Keep every word exactly as
the patches have it. The three proposed-words patches (`cases-flyer-part-words`, `cases-anim-part-words`,
`cases-spadina-bedrock-words`) stay `draft: true`; Dan has not answered them yet.

- `cases-phone-camera`: the phone model's punch-hole camera. Its two colours become tokens in `data.js`
  (`tools/check.mjs` bans colour literals outside it); use the patch's values.
- `cases-toc-tools`: Jump to a layer shows each layer's software (`s.tool`) in place of its dates. Every case study.
- `cases-drupal-words`: Dan's words for the web listing's part line, and the same fix in the line above it.
- `cases-spadina-no-steps-button`: no replay button on a process-order case study (only 39 Spadina Road).
- `cases-similar-approved`: Similar work keeps 324-326 Dundas Street W and 1270 Central Parkway W, says "two more",
  and the spare grid track keeps the two tiles at the size they had in the row of eight.
- `cases-no-similar-emails`: the "Their HubSpot emails" section, its view and its stop go.
- `cases-email-latest`: the email view keeps April 2026 only; its words end "Here’s the latest version."
- `cases-email-room`: the email at most 600 px wide, centred, on the capture's own margin colour (a token, from the
  patch's value); phones keep the full width; the long view measures the page by its picture's own width.
- `cases-flyer-part-words`, `cases-anim-part-words`, `cases-spadina-bedrock-words`: as the patches have them.

Media that are no longer referenced drop out of the pack by themselves.

## 2. E and D: the openings' right edge, and a framed cover flies with its frame

**E.** Dan, on the Notable Building Series opening: "these phones should be right aligned to the right margin". On
side-by-side layouts the opening's units sit against the right margin: the right edge of the last unit on the right
edge of the opening's column (the page's right margin, the same as the header's). This is the rule for every case
study's opening, not just this one: today five of the seven leave a gap on the right (322 px for Make the Move at
1440x900, up to 694 px at 1920x890). Stacked layouts (phones) do not change.

**D.** Dan: "this phone doesnt animate in with the thumbnail, it just pops in once the thumbnail rests". `fly()` hides
the whole cover unit and flies only its picture, then shows the unit when the picture lands. That is invisible for a
page cover, but a framed cover (the Notable Building Series phone: its body, screen and screen background; Make the
Move's and HMC Website's browser window: its frame and bar) pops in after the landing, and on the way home it vanishes
at the start. Make the frame travel with the picture: in both flights, a copy of the whole unit moves so that its
picture coincides with the flying picture at every frame, and its frame fades in over the first half of the flight
out and out over the second half of the flight home. At the landing the settled unit is exactly where the last frame
of the flight left it: nothing pops, jumps or changes size. A page cover flies as it does now.

## 3. C: the flyer's photo gallery page, from the label-free original

Dan: "this is weird on the flyer, can you align this gap to the gap above it" (`spa-s6`, the Photo gallery spread).
In the bottom row of the middle two columns, the gap between the two classroom photos sits about 36 px (at 2000 px
wide) right of the gap above it, between the hallway and staircase photos and between the office and meeting room
photos.

- Source: `/mnt/user-data/uploads/39 Spadina Road/39SpadinaRoad_Flyer.pdf`, page 10 (1224 x 792 pt; the current
  `spa-s6.webp` is that page rendered 2000 px wide). It was staged straight from Dan's computer and carries no
  label. Read only. Use nothing from `/mnt/project-files/` and nothing from `$RUN/ref2/media` for this picture.
- Measure the gap in the upper rows (its left and right edges, where photo meets white). In the bottom row, the left
  classroom photo's frame ends at the gap's left edge and the right classroom photo's frame starts at its right edge;
  their outer edges, tops and bottoms stay. Each photo fills its new frame at one uniform scale, centred (the left one
  loses width; the right one has no image data beyond its frame, so it grows about 10.5% and loses a little top and
  bottom). Nothing else on the page changes.
- Write it as a script, `tools/part2o-gallery.py <pdf> <out.webp>`, so the launch build can make it again from Dan's
  original. Render at a higher scale and reduce to 2000 px wide; save WebP at the quality the other spreads use
  (match the current file's size and look).
- Output: `$RUN/2o/media/spa-s6.webp` only. Never write it into the repository or into `/mnt/project-files/`. Pack
  with a media folder of your own (`$RUN/2o/media-pack/`: the files of `$RUN/ref2/media`, linked, with this
  `spa-s6.webp` in place of that one). Keep `$RUN/ref2/media` unchanged.
- Proof: the bottom gap's edges equal the upper gap's within 1 px at 2000 px wide; outside the bottom middle region
  the page matches a plain render of page 10 made the same way (report the largest difference); no stretch (report
  each photo's x and y scale), no seam, no white sliver.

## 4. A: the animation frame in a LinkedIn post, on a phone

Dan, on 39 Spadina Road's opening: "this should be on a phone in a linkedin post" (the fourth unit, the animation
frame `spa-anim-details`; the animation was made for LinkedIn). The fourth unit becomes a phone, the same model and
height as the email phone (camera included), showing a LinkedIn feed with the animation's post in it:

- In `data.js`, the item becomes `{"k": "phone", "img": "spa-anim-details", "h": 1, "post": {...}, "alt": "The
  listing animation in a LinkedIn post on a phone"}`. `post` holds the poster's name, `Lennard Commercial Realty`,
  and the post's words, `{"text": "39 Spadina Road, Toronto: 8,368 SF available for sale near the corner of Spadina
  Road and Bloor Street W, 10 minutes from Toronto’s downtown core.", "draft": true}` (the animation frame's own
  words). The app's own words (Search, Follow, Like, Comment, Repost, Send, Home, Video, My Network, Notifications,
  Jobs) go in `data.ui`. No other words.
- What the screen shows, top to bottom, filling it edge to edge: the app's top bar (a small round profile picture, a
  rounded search field with a magnifier and "Search", a message icon); the feed's light grey; one white post card: a
  rounded square logo tile in Lennard's colour (`--client-lennard`) with a white "L", the name in bold, a globe icon
  under it, and "+ Follow" in LinkedIn's blue on the right; the post's words in two or three lines; the animation
  frame, square, the card's full width; a row of the four actions, each a simple line icon over its word; then the
  top of the next card (its tile and two grey lines), cut off by the bottom tab bar (five simple icons with their
  words). Draw it in markup and inline SVG, scaled with the phone (container units), with LinkedIn's look (feed
  `#f4f2ee`, white cards, near-black and grey text, blue `#0a66c2`), all colours as tokens. No LinkedIn logo, no
  numbers (no followers, likes, comments or times), no picture file other than `spa-anim-details`.
- It is a picture of a post, not a control: the unit's accessible name is its alt; the app's words are hidden from
  screen readers. In review mode the draft underline does not show inside the phone (it is too small to read).
- The opening keeps all its rules: it fits the room, nothing sits under the fade, the units wait for their pictures
  as now, the stacked layout on phones picks its rows as now (the second row becomes the two phones).

## 5. B: page turns in the enlarged view

Dan: "the pages dont flip in this enlarged view" (the flyer's Look closer view, on "To Bay and Bloor"). In a booklet's
enlarged view, Next and Previous, the arrow keys and a sideways swipe swap pages with a fade. They should turn the
page with the same paper turn as on the page: the strips, bend, shading, gutter and shadows, `flipTurn` and
`flipEase`, at the enlarged size, above the veil.

- A turn between two spreads happens in place at the spreads' enlarged size.
- The covers are single pages, enlarged on their own, so they are larger than half a spread. A turn from the front
  cover or to the back cover carries that change of size within the turn, the way the page's own cover turn slides
  the booklet: no jump in size before or after the turn, no blank frame, no page shown at its home size.
- The caption, the dots and the page's own pager stay in step; closing the view leaves the booklet on the page you
  turned to; reduced motion switches at once, as on the page. Everything else in the enlarged view stays as it is
  (veil, close, Escape, the Tab loop, the swipe, where focus goes back to).
- It is one widget: the HMC annual report gets the same.

## Checks

Real input only (mouse, keyboard, touch on phones). New tools `tools/part2o-*.mjs` (and the `.py` above), output to
`$RUN/2o/`. Run the timed checks one at a time. Keep it light: the sizes named here, no long matrices.

- `node --check` on every script; `node tools/check.mjs`; pack into `dist/` with `--media $RUN/2o/media-pack` and
  `node tools/check.mjs --packed dist/case-studies.html`: 0 errors each.
- The eleven patches: at 1440x900 and 390x844, a screenshot and a DOM fact for each changed place.
- E: every case's opening at 1440x900 and 1920x890: the last unit's right edge on the column's right edge (0.5 px);
  at 390x844 and 360x740 the stacked units unchanged from be4513b.
- D: film the flight out and home (CDP screencast or similar) for the Notable Building Series, Make the Move and
  39 Spadina Road, from the landing by a click at 1440x900 and by a tap at 390x844: the frame's box follows the
  picture in every frame; the settled unit equals the last flight frame (0.5 px); the frame never pops in at the end
  or out at the start of the flight home.
- C: the numbers above.
- A: screenshots of 39 Spadina Road's opening at 1920x890, 1440x900, 390x844 and 360x740, by a fresh load and by a
  tap or click from the landing; the post's parts measured (the frame square at the card's full width, nothing
  outside the screen); the opening's units inside the room and above the fade.
- B: film turns in the enlarged view of both booklets, spread to spread, front cover to spread and spread to back
  cover, at 1440x900 (buttons and keys) and 390x844 (swipe): no blank frame, no size jump at the start or end, the
  caption right after each turn, close lands on the right page; reduced motion switches at once; turns on the page
  itself unchanged.

Add a short "Part 2o" section to `BUILD.md`. No git commands that write. No client media in the repository.

## Follow-up (2o-b): cover turns in the enlarged view on phones

Work on top of 1b66383. Everything not named here stays as 1b66383 builds it.

On phones a booklet's cover, enlarged on its own, is about twice the size of a page of an enlarged spread (at 390x844 the
cover is 366 px wide, a spread page 183 px). In 1b66383 the turn from the front cover carries that change on the leaf
alone: the pages under it are drawn at the spread's size from the first frame, so while the cover lifts it reveals a
page half its size, and the inside left page then swings out at the cover's size, past the screen's left edge (for
about 300 ms at 390x844), before it shrinks into the spread. The turn to the back cover does the same in mirror, past
the right edge. Make these two turns read as one booklet that turns while the view pulls back (front cover) or moves in
(back cover):

- At every frame, every page of the turn (the leaf, both its faces, and the pages under it) is drawn at one common
  scale. That scale goes from the cover's enlarged scale to the spreads' enlarged scale (front cover), or back (back
  cover), within the turn, as its paper turn runs (`flipTurn`, `flipEase`).
- At every frame, nothing of the turn is drawn outside the enlarged view's side margins (12 px on phones, 40 px
  wider), within 2 px, and nothing leaves the room above the pager. One way that holds: keep the scale while the leaf
  is still over the page it covers, and change it as the leaf comes down on the other side, so the edge of the page
  that stays (the front cover's right edge, the back cover's left edge) holds its place.
- The first frame of the turn is the enlarged cover or spread as it sat, and the last is the enlarged spread or cover
  as it then sits (0.5 px), as now. No blank frame, no page at its home size.
- Unchanged from 1b66383: turns between spreads, every turn where the cover and the spreads already share a scale (for
  example 1440x900), captions, dots, pager, close, Escape, the Tab loop, the swipe, where focus goes back to, reduced
  motion, and every turn on the page itself.

In `BUILD.md`, the Part 2o section calls the flyer's new My part line "approved": it is a proposed draft. Say so, and add
a short "Part 2o-b" section.

Checks (real input; one at a time; output to `$RUN/2ob/`): film the front cover turn and the turn to the back cover of
both booklets at 390x844 and 360x740 (swipe) and at 768x1024 (buttons): per frame, the scales of the leaf and of the
pages under it (equal within 0.5%), the drawn box of the turn against the margins, and the endpoints. At 1440x900 one
front cover and one back cover turn of the flyer against 1b66383, frame for frame (unchanged). `node --check`,
`node tools/check.mjs` and the packed check: 0 errors.
