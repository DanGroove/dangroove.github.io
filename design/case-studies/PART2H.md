# Case studies page, part 2h: the HubSpot email

Dan, on preview 12 (12-01, 3:50 PM ET): "we need to show the hubspot portion as well as the website portion". At
10:36 PM ET he pointed to his saved test emails. Three versions of the 39 Spadina email were in his Downloads, each a
HubSpot test send to him. They are rendered as they arrived, with their own pictures from HubSpot's file host. The mail
gateway's "[EXTERNAL EMAIL]" tag is left out (it is not part of the email). The headings' Georgia is drawn by Gelasio
(same metrics) and Arial by Liberation Sans.

Everything in `PART1.md` to `PART2G.md` and `SCENES.md` still holds unless this file changes it. Same run folder (RUN)
and rules. Keep it fast: about 25 minutes, only the checks in section 3.

New pictures, already in `RUN/ref2/media/` (private, never in the repository). Each long one is the 600 px email on
its own dotted background, 680 CSS px wide, at 2x:

- `spa-email-2025-04` (1360x5634): "Unique School Space Available", 17 April 2025, pitched as a school
- `spa-email-2025-07` (1360x5866): "Flexible Office Space for Sale", 14 July 2025, pitched as offices
- `spa-email-2026-04` (1360x5994): "Reduced Price", 7 April 2026, with the price reduction
- `spa-email-phone` (1080x1920, 9:16): the April 2026 email's first screen on a 360x640 phone

## 1. The HubSpot email layer

A new Spadina layer between the web listing and the animation, so the process reads: the flyer, the gallery images,
the web listing, the HubSpot email, the animation.

- id `email`, name "The HubSpot email", app `hs` (the tile from 2g, "Hs", neutral look), tool "HubSpot", when
  "April 2025 to April 2026", title "The HubSpot email.", part "I built it in HubSpot and prepared its images".
- text: "I built the listing’s email in HubSpot and kept it up to date as the listing changed: first as school
  space, then as office space, then with the price reduction. Here are all three versions."
- The window widget from the web listing (kind `long`), what "HubSpot email", three pages shown as tabs in the
  window's bar, oldest first: `{ name: "April 2025", img: "spa-email-2025-04", w: 1360, h: 5634 }`,
  `{ name: "July 2025", img: "spa-email-2025-07", w: 1360, h: 5866 }`, `{ name: "April 2026", img:
  "spa-email-2026-04", w: 1360, h: 5994 }`. No web address and no mail addresses anywhere in the page's own words.
- Size: not `wide`; it sits beside its words like the animation. The email should read close to its real size: at
  1416x900 the window's page area should be about 560 to 680 px wide (the 600 px email column at 82 to 100 % of its
  size); at 412x730 the window fills the pit's width as the listing's does. Start from `nar: 1.15, narp: 0.8` and
  adjust to meet that; say what you used. The three tabs must fit the bar at 412x730 without wrapping or clipping.
- The replay, Next, the contents list, the strata labels and the row stops pick the layer up in its place.

## 2. Spadina's words

Use these exactly (curly apostrophes as `’` escapes, as data.js stores them):

- line: "I gave this listing a 12-page flyer, gallery images, a web listing, a HubSpot email and a 28-second
  animation."
- role: "Flyer layout and graphics, gallery images, web listing in Drupal, HubSpot email, listing animation"
- tools: "InDesign, Photoshop, Drupal, HubSpot, After Effects"
- formats: "12-page flyer, 13 gallery images, web listing, HubSpot email in three versions, 28-second square
  animation"
- final text: "One listing from start to finish: on paper, on the web, in the inbox and in motion."
- final items, in order: the flyer cover, the web listing window (both as now), then `{ k: "phone", img:
  "spa-email-phone", h: ?, alt: "The HubSpot email on a phone, top of the email" }`, then the animation frame as now.
  Pick the phone's `h` so the four stand well together at both sizes (the phone about as tall as the flyer cover);
  say what you used.
- Everything else on the case stays as it is, similar work included.

## 3. Quick checks

1. `node --check` on every script and `node tools/check.mjs`.
2. Spadina at 1416x900 and at 412x730 with touch: Next walks the flyer, gallery images, web listing, HubSpot email,
   animation, bedrock, similar work; the replay runs top to bottom through the email layer. In the email window each
   tab opens its own version (a click, and the arrow keys on the tabs), the button rolls that whole email to its end
   and back to the top, and the note under it reads the tab's name and the percentage. Report the email column's
   on-screen width at both sizes. The July and April 2026 pictures are not fetched before their tab is pressed.
   Pictures of the email layer (first screen and scrolled to the end) and of the final lineup at both sizes, in
   `RUN/out/shots-2h/`.
3. The row audit for 7 chests and `tools/quick-2c.mjs`; no `.mp4` asked for before a hover or a press.

Add a short part 2h section to `BUILD.md`, repack both pages as before (`--media "$RUN/ref2/media"`), leave git to
me, and end with a five-line message: the files changed, each check and its numbers, anything you could not do.

## 4. Follow-up 2h2: the phone version of each email in small windows

My review of 2h at 412x730: the email window's page area is 304 px wide, so the 600 px desktop email shows at 45 %
and its 16 px text at about 7 px. Emails reflow on phones, so small windows should show the email the way a phone
shows it. New pictures in `RUN/ref2/media/`, each the email at 360 CSS px wide, full length, at 3x:
`spa-email-2025-04-p` (1080x9894), `spa-email-2025-07-p` (1080x10194), `spa-email-2026-04-p` (1080x10806).

- A long page may carry a narrow picture: `{ name, img, w, h, imgp, wp, hp }`. The window shows `imgp` whenever its
  page area is narrower than 480 px, and `img` otherwise, deciding from its own measured width (not a media query) and
  switching if a resize crosses 480 (the page keeps its scroll fraction).
- Only the picture in use is fetched: on a phone the wide versions are never asked for, on a desktop the narrow ones
  never are, and the other tabs stay lazy as now. Alt text, tabs, the note and the button behave as now.
- Spadina's three email pages gain `imgp: "spa-email-2025-04-p", wp: 1080, hp: 9894`, and so on. The web listing and
  the HMC page designs carry no narrow pictures and do not change.

Checks: `node --check` and `check.mjs`; `tools/part2h.mjs` at 1416x900 and 412x730 with touch (at 412 the narrow
pictures, each tab, rolled to the end and back, the email column's width; at 1416 as in 2h); one resize from 1416 to
412 and back with the email in view (the picture swaps both ways and the note stays within 0 to 100 %); the requests
for wide and narrow pictures at each size. One picture of the email at 412x730 in `RUN/out/shots-2h/`.
