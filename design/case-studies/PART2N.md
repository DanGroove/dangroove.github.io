# Part 2n: the opening phone fills its screen, and the stepper's pill loses its resting ring

Two small changes on top of e22fe28. Everything else must behave exactly as e22fe28 builds it.

## 1. 39 Spadina Road: the phone in the opening spread fills its screen

Dan's note on the staging preview (12-06), on the phone in 39 Spadina Road's opening spread (the final spread): "pls
make it fit". The phone's screen is about 9:19.5; its picture, `spa-email-phone`, is 9:16 (1080x1920), so it sits
between two bars of the screen's background. The staging preview already shows the fix as a patch on the packed page.
Build the same in the source:

- `data.js`, case `spadina`, the final spread's `phone` item: `"img": "spa-email-2026-04-p"` in place of
  `"spa-email-phone"`, and a new field `"fill": 1`. Keep its `h` and `alt`. `spa-email-2026-04-p` is the full-length
  phone capture of the April 2026 email (1080x10806), already used by the emails layer; `spa-email-phone` is its top
  1920 rows.
- `src/20-widgets.js`, `wFinal`: a phone item with `fill` gets `<div class="dev-scr fill">` (write it as
  `class="dev-scr${it.fill ? ' fill' : ''}"`).
- `css/widgets.css`, on the line after the `.dev-scr > img, .dev-scr > video` rule:
  `.dev-scr.fill > img { position: absolute; inset: 0; width: 100%; height: 100%; aspect-ratio: auto; object-fit: cover; object-position: 50% 0; }`
- `spa-email-phone` is then referenced nowhere, so it drops out of the pack. Change the one expectation in
  `tools/part2h.mjs` that names it to the new picture. No new media, and no media edits.

**Proof.** Before you change anything, pack the current source to `$RUN/2n/before/` with `--out` and record the
opening view's unit boxes. Then, on the new page, by a fresh load of `#spadina` and by a first open with a click (a tap
on phones) from the landing, at 1920x890, 1440x900, 390x844 and 360x740:
- the phone's picture box equals its screen box (0.5 px);
- the picture is drawn at the screen's width (rendered scale = screen width / 1080), from the email's top row;
- no background shows at any edge of the screen: sample the screen's outer 2 px on all four sides in a screenshot,
  against the screen's background colour;
- every unit box of the opening view equals the before's (0.5 px).

## 2. The stepper's pill loses its resting ring

`css/base.css`, `.go-next`: delete `box-shadow: 0 0 0 3px var(--ink), 0 0 0 4px var(--paper)`. Nothing else uses it.
Keyboard focus keeps the page's `:focus-visible` (2 px Paper outline, 2 px out), which until now landed on the ring and
only thickened it by about 1 px. The journey map's and the Work page's pills have no ring at rest, so across the site
a ring on the pill means focus.

**Proof.** At 1440x900 and 390x844, at three stops (the landing, the first chest's stop in the row, and a layer stop
inside a case): computed `box-shadow` is `none` at rest; after real Tab presses until the pill has focus, a 2 px Paper
ring shows 2 px outside the pill (count its pixels in a crop, before and after focus); the pill's size, its arrow's
nudge under the pointer and its press to 97% are unchanged.

## Checks and limits

- `node --check` on every script; `node tools/check.mjs`; pack into `dist/` (`node tools/pack.mjs --media <media>`)
  and `node tools/check.mjs --packed dist/case-studies.html`: 0 errors each.
- Real input only (mouse, keyboard, touch on phones). Name new tools `tools/part2n-*.mjs`; write their output to
  `$RUN/2n/`.
- Keep it light: about 20 minutes, no timing runs, no sizes beyond the ones above.
- Add a short "Part 2n" section to `BUILD.md`. No git commands that write; no client media in the repository.
