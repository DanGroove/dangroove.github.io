# Part 2t: arrows that stay put, and The brief inside The surface

Two changes on top of 0bca58d (part 2s-b). Everything else must behave exactly as 0bca58d builds it, including every
number parts 2s and 2s-b proved (the listing layout, the clip scrubber, Spadina's space between Bedrock and Similar work).

## 1. The Look closer arrows keep one place

Dan: "the forward and backward buttons keep moving depending on how long the text is. can we keep the buttons in the
same position so they can be easily clicked through?" (Spadina's gallery images, in the Look closer view).

`.zm-row` is a centred flex row and `.zm-cap` is as wide as its text, so every caption moves both arrows. On Spadina's
gallery at 1440 x 900, Next sits at x 825, 875, 819 for the first three images; at 390 x 844 the second caption wraps.

In the shared `zoomable`, so every Look closer gets it:
- When a viewer opens, size the caption box once for the whole set: as wide as the longest caption in it (with its
  " · 2 of 13" ending), centred text, but never wider than the room between the arrows on that screen. A caption longer
  than the box wraps inside it. The row's height is set by the tallest caption at that width, so a wrapped caption does
  not move the arrows up or down either.
- Prev and Next then keep the same box (x, y, width, height) for every piece in the open viewer, however you move:
  the arrows, the keys, a swipe. At the first and last piece the button that is off stays where it is.
- The clip controls in `.zm-ctl` above the row keep their place too, and a set that mixes clips and pictures does not
  move the row when the controls come and go.
- Measure again if the window size changes while a viewer is open. Measure with the page's font loaded.
- The flip-book's own pager on the page (`.w-cap`, already still) stays as it is.

**Proof** (real input; mouse at 1440 x 900, touch at 390 x 844). For each set below, open it with a real press on the
piece, then step through every piece with Next, back with Prev, and through again with the Right arrow key (desktop) or
swipes (phone). Record the boxes of Prev, Next, the caption and `.zm-ctl` at every piece: Prev and Next identical to
0.5 px on every piece, the caption box identical, its text inside it. Sets: Spadina's gallery (13), its flyer pages in
Look closer, its Similar work tiles (2), the Notable Building Series' two episodes and LennieTV's three show clips
(controls shown). Before and after numbers for Spadina's gallery. Screenshots of the first three gallery pieces at both
sizes. The flip-book pager on the page: same boxes as before.

## 2. The brief and What I took with me inside The surface

Dan: "can we put the brief and what i took with me inside "the surface" section?" (39 Spadina Road, The brief). We read
it as all seven case studies, so they stay alike.

### The surface row

Move The brief and What I took with me out of Bedrock into the surface row (`li[data-stage="final"]`), in its words
column after "Final cut." and the line under it, in this order: the brief, then What I took with me. On phones and in
one-column windows they come after that line and before the role, tools and formats, as the words column does now.

- Each is a small block in the row's own type scale, under "Final cut.": a heading styled like the layers' "My part"
  label (12 px, capitals, the same rule above it, `h3` elements), then the words. The brief in My part's size and colour
  (16 px, 15 px on phones). What I took with me a step up and bold, as the line the row ends on: 20 px, weight 800,
  18 px on phones, tight leading, balanced. Spacing as My part (26 px rule gap, 16 px from rule to label, 7 px from label
  to words; 18 and 12 on phones). As wide as My part at most.
- Labels: "The brief" and "What I took with me". The data.js word `brief` is "The brief." today (it was Bedrock's big
  heading); make it "The brief", with no full stop, as a label.
- Keep the words exactly as they are in data.js, with `copy()` and the draft flags working as now (a dot with
  `?review` only where the line is still a draft). The fill-in lines stay as they are for a case with no brief.

### Bedrock

Bedrock keeps the line across the page, the end dot of the spine, its "Bedrock" label and the Next chest button, and
nothing else. It is no longer a full window on a case study (the index page's own Bedrock is not part of this). How
the dig ends:

- On a case study without Similar work (six of them), the last stop is the end of the page, in one of two shapes:
  - one window holds the last layer as its own stop shows it (words and picture) and the Bedrock label and button above
    the fade: then the last layer and Bedrock share that stop, at the end of the page, and the stepper says Back to the
    surface there;
  - otherwise Bedrock is its own stop at the end of the page, and Bedrock is just tall enough that at that stop the last
    layer's words (label, heading, text and My part) are above the window, so no line is cut at the top; never shorter
    than its label, button and the usual space under them (150 px, 120 on phones). A picture may show cut at the top.
- At the last layer's own stop, Bedrock's label and button are either above the fade or below the window, never under
  the fade (as `addGap` does for the next heading today).
- On 39 Spadina Road, Similar work follows Bedrock as in 2s: Similar work's heading clears the fade at the Bedrock stop,
  pulling up first (never less than 72 px under the button), and the space under the button is never more than today.

### The stops at The surface

- Two-column windows: one stop, as today, and the whole row fits: the words through What I took with me, the facts, the
  crafts and the Under the surface list, between the top line and the fade.
- One-column windows (phones, and below 960 px wide) where the whole row does not fit at that stop: the surface gets a
  second stop.
  - The first lands as today (the label at its usual line) and shows the words through What I took with me whole.
  - The second lands with the first box that was not whole at the first stop (a pair of facts, the full-width fact, the
    crafts, the list's label or a list row) at the top line, so nothing is cut at the top, and shows as much of the rest
    as fits. Its name in the stepper is the list's label, Under the surface, so the first stop says "Next: Under the
    surface".
  - Keep every index-based list in step with the extra stop: the lazy loading per stop, the Under the surface buttons
    (they count two stops before the first layer today), and anything else that counts stops. Expose the number of
    surface stops on the case element as `data-surface-stops` (1 or 2, kept current on resize) next to the existing
    `data-surface-stop`.
- At every stop nothing straddles the fade (each fact pair, the crafts, the list's label and each list row is either
  whole above it or starts at or below it) and no line of text is cut at the top.

**Proof** (real input; mouse at desktop sizes, touch at 390 x 844, on `dist/case-studies.html`). On all seven case
studies at 1440 x 900, 1920 x 1000, 1366 x 768 and 390 x 844, walk every stop with the stepper and record its label,
its scroll position and, at each stop, anything under the fade or cut at the top. At the surface stop(s): where the words,
the two new blocks, the facts, the crafts and the list sit. At the end: which shape, the last layer's words against the
window top, Bedrock's label and button against the fade, the space under the button, Bedrock's height; and the distance
between each pair of stops (say so if two stops are less than 120 px apart). On Spadina: the 2s numbers at the Bedrock
and Similar work stops. The brief and took words byte for byte the same as before on all seven, in their new place. Also
1024 x 768 for the surface stop: report only. Screenshots of the surface stop(s) and the end stop(s) of all seven at
1440 x 900 and 390 x 844.

## Checks and limits

- Pack the current source to `$RUN/2t/before/` with `--out` before any change; when done, pack into `dist/`.
- `node --check` on every script; `node tools/check.mjs`; `node tools/check.mjs --packed dist/case-studies.html`:
  0 errors each. Colours only as tokens from `data.js`; words only in data.js.
- Real input only. New tools `tools/part2t-*.mjs`; output to `$RUN/2t/`.
- About 45 minutes. A check that fails on output you believe is right: report it, don't chase it.
- Add a short "Part 2t" section to `BUILD.md`. No git commands that write; no client media in the repository.
