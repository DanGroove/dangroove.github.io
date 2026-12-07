# Part 2t-b: the phone surface without holes, and Spadina's last stops

Three fixes on top of part 2t (the working tree as it stands; it builds on 0bca58d). Everything else must behave exactly
as part 2t builds it: the Look closer boxes, the two new blocks in The surface, the two-column surface stop, and the end
of the six case studies without Similar work.

## 1. No added space inside The surface on phones

Part 2t keeps boxes off the fade in one-column windows by adding `margin-top` to fact rows, the crafts and list rows.
That leaves holes in the page: at 390 x 844, 39 Spadina Road has about 120 px of empty space between the role/tools row
and the formats row, HMC report a gap between "Under the surface" and its only row. Anyone who scrolls by hand sees them.

- Add no space inside the facts, the crafts or the Under the surface list, at any size. Space may only be added below
  the whole surface row (its bottom padding, as `addGap` does).
- First surface stop: lands as in 2t (the label at its usual line) and shows the words through What I took with me whole.
  What follows may run under the fade at this stop; the second stop shows it whole.
- Second surface stop, Under the surface: lands with the facts' top at the top line when the facts, the crafts and the
  whole list fit above the fade from there. Only when they do not fit, it lands with the first box that was not whole at
  the first stop at the top line. If list rows still do not fit, they run under the fade; nothing is cut at the top.
- At the second stop the next layer's heading is either above the fade or below the window, as for every other stop.

## 2. Spadina: Bedrock and Similar work

At 1440 x 900 the Bedrock stop and the Similar work stop are 88 px apart (42 at 1920 x 1000, 50 at 390 x 844), so the
last press barely moves; at 1366 x 768 the last stop cuts the Next chest button at the top of the window.

- When one window at the end of the page shows Bedrock's label and button (nothing cut at the top) and Similar work
  whole above the fade (its label, heading, words, both pieces and their captions), they share one stop there, named
  Similar work: the last layer's stop says "Next: Similar work" and the shared stop says Back to the surface.
- Otherwise they keep two stops: Bedrock's as in 2t (Similar work's heading clears the fade there), and Similar work's
  lands with its label at the usual line (Similar work gets the space below it that this needs, and no more), so the two
  are well apart. No stop cuts the button or any text at the top.
- Keep 72 px under the Next chest button.

## 3. Tidy

`.a-case .a-bed { min-height: var(--vh); }` and the `:has(+ .a-similar)` rule after it are now overridden by the new
`--bed-height` rule: remove what is dead so the file says what the page does.

**Proof** (real input; mouse at desktop sizes, touch at 390 x 844, on `dist/case-studies.html`). All seven case studies at
1440 x 900, 1920 x 1000, 1366 x 768 and 390 x 844: every stop with its label and scroll position; at each stop anything
cut at the top, and (outside the first surface stop on phones) anything straddling the fade; the distance between each
pair of stops (none under 120 px; say which if any). On phones: the facts, crafts and list boxes against 0bca58d's
spacing (identical gaps between them), and screenshots of both surface stops for all seven. Spadina's end at all four
sizes: shape, screenshots. Re-run the 2t viewer walk for the gallery at both sizes: unchanged.

## Checks and limits

- Pack the current working tree to `$RUN/2tb/before/` with `--out` before any change; when done, pack into `dist/`.
- `node --check` on every script; `node tools/check.mjs`; `node tools/check.mjs --packed dist/case-studies.html`:
  0 errors each.
- Real input only. Update `tools/part2t-*.mjs` or add `tools/part2tb-*.mjs`; output to `$RUN/2tb/`.
- About 20 minutes. A check that fails on output you believe is right: report it, don't chase it.
- Add a short "Part 2t-b" section to `BUILD.md`. No git commands that write; no client media in the repository.
