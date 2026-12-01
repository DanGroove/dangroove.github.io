# Case studies page, part 2g: back covers, Spadina in process order, the web listing, similar work

Dan, on preview 12 (3:49 to 3:59 PM ET): "pls include back cover"; "also no need for the before and after" (he chose:
Spadina's first cover compare); "we need to show the hubspot portion as well as the website portion" with the live
listing's link; "also make sure to include that i created the web listing using drupal/wordpress UI" (the site runs
on Drupal: checked); "as well as prepared everything for it"; "lets include a "similar work" at the end that shows
that i did the same process for a lot of those Lennard listings"; "also we need to show the process in order" (he
chose: first step at the top); "since it might get taken down at some point maybe we grab a long screenshot?" (done).
Everything in `PART1.md` to `PART2F.md` and `SCENES.md` still holds unless this file changes it. Same run folder (RUN)
and rules. Keep it fast: about 45 minutes, only the checks in section 6.

All new pictures are in `RUN/ref2/media/` already (private, never in the repository):
`spa-page-12` (Spadina back cover, 1546x2001), `hmc-back` (HMC back cover, 1545x2000), `spa-listing` (the live
listing page, full length, 1440x2152), `spa-listing-top` (its first screen, 1440x900), `spa-g01` to `spa-g13` (the
listing's thirteen gallery images, 2000x1000), and eight covers for similar work (`sim-*`, 1201x1553, one 1553x1201).

## 1. Both booklets close on their back covers

Add a last page to each booklet: Spadina `["Back cover", "spa-page-12", 0.7726136931534233]`, HMC
`["Back cover", "hmc-back", 0.7725]`. The back cover mirrors the front cover:

- **At rest** it stands centred alone, exactly like the front cover (a page is half the box).
- **Last spread to back cover.** The right half of the last spread turns over to the left around the spine; its back
  is the back cover; nothing lies under it on the right. While it turns, the booklet slides right by a quarter of the
  box so the closed back cover ends centred.
- **Back cover to last spread.** The reverse: the back cover turns over to the right (its back is the right half of
  the last spread) while the booklet slides left a quarter, and the spread ends centred.
- The same feel as every other turn: 900 ms, the paper bend, the flat hold windows and hand-offs from part 2f5, the
  gutter (it fades out as the booklet closes and in as it opens), the shadow box (from the spread's box to the back
  cover's box), reduced motion, input and preloading rules. Captions read "Back cover · 8 of 8" and "Back cover · 6 of 6".
- The scenes keep showing the front cover. Nothing else changes in either booklet.

## 2. Spadina in process order, first step at the top

Spadina's layers now follow the process from the top down. This is for Spadina only (a case flag such as
`order: "process"`); the other six cases stay as they are.

- **Layers, top to bottom:** the flyer, the gallery images, the web listing, the animation. Take out the first cover
  compare (`first`) and the old web picture (`web`, `spa-web`); leave their files in place, unused.
- **The replay** ("Watch it come together") walks the layers top to bottom for this case instead of bottom up, then
  returns to the top as now; its button reads `UI.watchSteps`: "Watch it come together, step by step".
- The contents list ("Under the surface"), the strata labels, Next, the arrival hint and the row stops follow the new
  order. The case's surface, final cut and bedrock stay where they are.

## 3. The new layers

**The gallery images** (`gallery`, app `ps`, "Photoshop", "May 2026"): a set of thirteen 2:1 tiles (kind `set`, like the
building series thumbnails, sized to fit 2:1 tiles: four columns on desktop, two on a phone), pressing one looks
closer and browses all thirteen. Tiles in this order with these captions: `spa-g01` Main exterior, `spa-g02` Aerial
with the CN Tower, `spa-g03` Classroom 1, `spa-g04` Classroom 2, `spa-g05` Classroom 3, `spa-g06` Classroom 4,
`spa-g07` Kitchen, `spa-g08` Music room, `spa-g09` Room with a fireplace, `spa-g10` Teacher room, `spa-g11` Aerial with
transit and parking, `spa-g12` Aerial with transit and parking, closer, `spa-g13` Aerial with the outline. Noun
"images".

**The web listing** (`listing`, new app tile `dr` reading "Dr", tool "Drupal", "May 2026"): the browser window widget
used for the HMC page designs (kind `long`), with one page `{ name: "Listing page", img: "spa-listing", w: 1440,
h: 2152 }` and what "Web listing". With a single page, the window's bar shows that page's name instead of tabs. No web
address anywhere on the page.

The new `dr` tile (and an `hs` tile reading "Hs" for later) use the neutral look of `.app-all`, with no new colours.

## 4. Similar work, at the end of Spadina

After Spadina's bedrock, one more section, "Similar work", as the case's last stop (Next walks to it before "Back to
the surface"). An eyebrow (`UI.similar`: "Similar work"), a title, one line, and eight flyer covers in a row at one
height (they wrap to two columns on a phone), each with its address under it; pressing one looks closer and browses
all eight, like the other sets. Data on the case: `similar: { title, text, items: [{ img, ar, name }] }`.

- Title: "Same process, more listings."
- Text: "I’ve done the same for a lot of Lennard’s listings: the flyer, the web listing and the HubSpot images. Here
  are eight more."
- Items in this order: `sim-149-verobeach` 149 Verobeach Boulevard; `sim-210-vaughan` 210 Vaughan Road;
  `sim-2486-dunwin` 2486–2488 Dunwin Drive, Mississauga; `sim-324-dundas` 324–326 Dundas Street W;
  `sim-141-adelaide` 141 Adelaide Street W; `sim-2352-yonge` 2352 Yonge Street; `sim-174-spadina-ave`
  174 Spadina Avenue; `sim-1270-central-pkwy` 1270 Central Parkway W, Mississauga.

## 5. Spadina's words

Use these exactly (curly apostrophes as `’`, as in the rest of data.js):

- line: "I gave this listing a 12-page flyer, a web listing, gallery images and a 28-second animation."
- role: "Flyer layout and graphics, gallery images, web listing in Drupal, listing animation"
- tools: "InDesign, Photoshop, Drupal, After Effects"
- formats: "12-page flyer, 13 gallery images, web listing, 28-second square animation"
- final text: "One listing from start to finish: on paper, on the web and in motion."
- final items, in order: the flyer cover as now; `{ k: "win", img: "spa-listing-top", ar: 1.6, h: 1, alt: "The web
  listing on Lennard’s website, top of the page" }`; the animation frame as now. Drop the `spa-web` item.
- The flyer layer: name "The flyer", title "The flyer.", text "Here’s the flyer as it is today. Flip through it from
  the cover to the back cover." (part, tool and date as now).
- The gallery layer: name "The gallery images", title "The gallery images.", part "I prepared all thirteen", text
  "Before the listing went up, I cropped every gallery image to fit and added the outlines, street names and transit
  and parking markers."
- The web listing layer: name "The web listing", title "The web listing.", part "I built it in Drupal and prepared
  everything that went on it", text "I built the listing page on Lennard’s website in Drupal. Here’s the whole page,
  captured as it looks today."
- The animation layer: as now.

## 6. Quick checks

1. `node --check` on every script and `node tools/check.mjs`.
2. Back covers, at 1416x900 and 412x730 with touch, both booklets: the turn onto the back cover and back again, one
   strip each (`RUN/out/shots-2g/back-spadina.png`, `back-hmc.png`): 0 blank faces; the resting back cover's picture
   box centred like the front cover's (to 0.5 px); the swap probe (`RUN/probe-2f5/`) at the hand-offs of these two
   turns: 0 pixels changed by more than 4 levels. `tools/book-turns.mjs` and `tools/book-input-2f.mjs` still pass.
3. Spadina at 1416x900 and 412x730: Next walks flyer, gallery images, web listing, animation, bedrock, similar work;
   the replay runs top to bottom; the web listing scrolls its whole page; a gallery tile and a similar work cover each
   open the closer look and browse. One picture of each new section at both sizes (`RUN/out/shots-2g/`).
4. The row audit for 7 chests and `tools/quick-2c.mjs`; no `.mp4` asked for before a hover or a press.

Add a short part 2g section to `BUILD.md`, repack both pages as before (`--media "$RUN/ref2/media"`), leave git to me,
and end with a five-line message: the files changed, each check and its numbers, anything you could not do.
