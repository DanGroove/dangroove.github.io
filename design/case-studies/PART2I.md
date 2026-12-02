# Case studies page, part 2i: Similar work, their HubSpot emails

Dan, on preview 14 (12-01, 11:37 PM ET), asked to add the HubSpot emails of the Similar work listings that have
saved test emails: 324–326 Dundas Street W, 141 Adelaide Street W and 1270 Central Parkway W. They are rendered the
way Spadina's were in 2h and 2h2: their own pictures, no mail gateway tag, Gelasio for Georgia, Liberation Sans for
Arial; a wide picture (680 CSS px at 2x) and a narrow one (360 CSS px at 3x) for each.

Everything in `PART1.md` to `PART2H.md` and `SCENES.md` still holds unless this file changes it. Same run folder (RUN)
and rules. Keep it fast: about 25 minutes, only the checks in section 3.

New pictures, already in `RUN/ref2/media/` (private, never in the repository):

One email per listing, its latest test send. Wide: the 600 px email on its own dotted background, 680 CSS px at 2x.
Narrow: the email at 360 CSS px wide, full length, at 3x (1270 Central at 2.8x, to stay under WebP's 16383 px limit).

- 324–326 Dundas Street W, "Retail & Office Space Across from the AGO", 10 November 2026:
  `sim-email-324-dundas` (1360x7048), `sim-email-324-dundas-p` (1080x15846)
- 141 Adelaide Street W, "Don’t Miss Out! 7,568 SF of Office Space", 28 May 2025:
  `sim-email-141-adelaide` (1360x7058), `sim-email-141-adelaide-p` (1080x10845)
- 1270 Central Parkway W, "Big fees & No Rent!!! (Until July 2027) Sublease", 13 November 2026:
  `sim-email-1270-central` (1360x7972), `sim-email-1270-central-p` (1008x16346)

So the pages are, in this order:
`{ name: "324 Dundas", img: "sim-email-324-dundas", w: 1360, h: 7048, imgp: "sim-email-324-dundas-p", wp: 1080, hp: 15846 }`,
`{ name: "141 Adelaide", img: "sim-email-141-adelaide", w: 1360, h: 7058, imgp: "sim-email-141-adelaide-p", wp: 1080, hp: 10845 }`,
`{ name: "1270 Central", img: "sim-email-1270-central", w: 1360, h: 7972, imgp: "sim-email-1270-central-p", wp: 1008, hp: 16346 }`.

## 1. The emails, under the eight covers

- After the covers row, a sub-heading and one line, then the email window from 2h (kind `long`, the same widget with
  its narrow pictures under 480 px), with one tab per listing in the covers' order: "324 Dundas", "141 Adelaide",
  "1270 Central". What "HubSpot email".
- Sub-heading: "Their HubSpot emails." Line: "Here are the emails I built in HubSpot for three of these listings."
- Data on the case: `similar.emails: { title, text, what, pages: [{ name, img, w, h, imgp, wp, hp }] }`.
- Size: on desktop the window's page area is about 560 to 680 px wide, like Spadina's email window, and the window
  with its button bar fits one screen; on a phone it fills the width. The three tabs fit the bar at 412x730 without
  wrapping or clipping; if they cannot at today's tab size, this window may drop its three dots below 720 px.
- Next: one more stop after Similar work, "Their HubSpot emails" (a new `UI` string), with the window in view, then
  "Back to the surface". The contents list and the replay do not change.
- Everything else stays as it is: the covers, their closer look, Spadina's layers and the other six cases.

## 2. Words

Use the sub-heading and line above exactly (curly apostrophes as `’` escapes, as data.js stores them). No mail
addresses, phone numbers or web addresses in the page's own words.

## 3. Quick checks

1. `node --check` on every script and `node tools/check.mjs`.
2. Spadina at 1416x900 and at 412x730 with touch: Next walks to Similar work, then to the emails, then back to the
   surface; each tab opens its own email (a click or tap, and the arrow keys on the tabs at 1416); the button rolls the
   first email to its end and back; wide pictures at 1416 and narrow ones at 412, with the other tabs and the other
   size's pictures never fetched; report the window's page-area width at both sizes. One picture of the emails at
   each size in `RUN/out/shots-2i/`.
3. The row audit for 7 chests and `tools/quick-2c.mjs`; no `.mp4` asked for before a hover or a press.

Add a short part 2i section to `BUILD.md`, repack both pages as before (`--media "$RUN/ref2/media"`), leave git to
me, and end with a five-line message: the files changed, each check and its numbers, anything you could not do.
