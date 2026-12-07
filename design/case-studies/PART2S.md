# Part 2s: the web listing like the flyer, a clip you can scrub, less space under The brief

Three changes on top of eec3006. Everything else must behave exactly as eec3006 builds it.

Dan left three comments on the staging preview (12-07), all on 39 Spadina Road. His words are quoted as he typed them.

## 1. The web listing beside its words, like the flyer

"this layout should be the same layout as the flyer with the demo on the right so more of the page can fit inside the
mock window" (on the web listing layer).

The listing layer has `"wide": "tall"`, so in windows 760 px tall or more its words sit over a full-width pit
(`nar` 1.85) and the mock window comes out wide and short (1112 x 362 at 1440 x 900). Wanted: the flyer's layout at
every desktop size, words on the left and the mock window on the right.

- `data.js`, Spadina's `listing` layer: drop `"wide": "tall"` and `"nart"`, and set `"nar": 1.3` (the shape it already
  has in short windows). Keep `"narp": 0.8`.
- Do the same for HMC website's `pages` layer ("The page designs."), which has the same `wide`, `nar`, `nart` and
  `narp` values: it is the same kind of long web page in a mock window, so it gets the same layout.
- No layer uses `wide: 'tall'` or `nart` after this. Remove the code that only served them (the `widet` class in
  `src/30-dig.js`, the `--nart` style, and the `.widet` rules in `css/a.css`), and nothing else.
- In one column (windows under 960 px wide) the two layers must now match the flyer's layer exactly. The only
  difference from before should be My part's top margin (22 px before, the flyer's value now). Report it.

**Proof** (`#spadina`, fresh load, mouse):
- At 1440 x 900 and 1920 x 1000: the listing's words column and pit have the same left, top-of-row offset and widths
  as the flyer's layer; the pit's aspect is 1.3; report the mock window's size before and after (staging measured
  1112 x 362 to about 652 x 486 at 1440 x 900, and 1200 x 460 to about 996 x 532 at 1920 x 1000).
- At the listing's stop (press Next until it lands): its eyebrow, heading, words, My part and the whole pit sit
  between the top and the stepper's fade, and the next layer's heading is not under the fade.
- Look closer on the listing at 1440 x 900: it opens, the page scrolls inside the window, it closes back into the pit.
- At 390 x 844 with touch (load `dist/case-studies.html`; `preview-body.html` has no viewport tag): the listing is one
  column like the flyer's layer, and its stop lands as before.
- `#hmc-website` at 1440 x 900 and 390 x 844: the page designs layer is side by side the same way, its three page tabs
  fit in the window bar, its stop lands cleanly, and Look closer works.

## 2. The clip: scrubbing, and playback that never looks frozen

"the animation doesnt work and it isnt letting me scroll in the video" (on The listing, in motion; the clip read
0:11 / 0:28 when he left it).

`.w-clip-line` is display only (`aria-hidden`, no handlers), so there is no way to move through a clip. Make it a
scrubber in the shared `makeClip` in `src/20-widgets.js`, so every clip on the page gets it:

- Press or drag anywhere along the line to jump there. The line and the time follow the pointer at once while
  dragging, and the picture follows too (at most one seek in flight; the latest position wins).
- It works before the first play: the file loads, jumps, and shows that frame paused (state `pause`, the poster
  gone). It does not start playing by itself.
- A playing clip carries on playing after a drag; a paused one stays paused.
- A taller invisible hit area, about 24 to 28 px, around the 3 px line. A small knob in the page's own colour tokens
  at the play point, shown on hover, while dragging and on keyboard focus, hidden otherwise. On touch, dragging along
  the line scrubs and does not scroll the page.
- Keyboard: focusable, `role="slider"`, `aria-valuemin` 0, `aria-valuemax` the length in seconds, `aria-valuenow` the
  time, `aria-valuetext` like "0:11 of 0:28" (use `UI.of`), and an `aria-label` from a new UI word in `data.js`,
  `"position": "Position: "`, followed by the clip's label (like `UI.play`). Left and Right step 1 s, Home goes to the
  start, End to the end. These keys must not scroll the page.
- In the Look closer view the bar moves into `.zm-ctl`, and the scrubber works there too. The view's own key handler
  (`onKey` in `zoomable`) catches Left and Right to turn pieces, swallows Home and End, and its Tab loop only lists
  buttons: when the scrubber has the focus, Left, Right, Home and End must go to the scrubber, and Tab must reach it.
- Everything else about the player stays: one clip plays at a time, it pauses when it leaves the screen, the sound
  button, the big play mark, Look closer and the tiles.

Playback. Staging could not make it fail (in a copy of the real artifact viewer it plays to the end, a seek to 20 s
works, fetch to blob works). His player got to 0:11, so it started. Two things will keep a stall from looking like a
frozen animation:
- On `waiting`, and on `stalled` when the picture has really stopped (`readyState` below `HAVE_FUTURE_DATA`), show the
  wait state (today the state stays `play` while the picture stands still). Back to `play` when it moves again.
- If the time has not moved for about 3 s while the clip should be playing, or a seek has not finished in about 3 s,
  switch to the existing whole-file road (fetch, blob URL) and carry on from the same time (or the seek's target),
  playing if it was playing. Take that road at most once per clip. Not while paused, dragging, off screen or with the
  tab hidden. Keep the error fallback as it is (one try by the same road, then "Couldn't load").

**Proof** (Spadina's clip, The listing, in motion):
- 1440 x 900, mouse: before any play, press the line at its middle: it loads, shows about 0:14 / 0:28 paused, poster
  gone, `aria-valuenow` 14. Play, then drag the knob from about a quarter to about three quarters: the time follows
  during the drag and playback carries on from there after release. A press about 10 px above the line's centre
  still jumps. The knob shows on hover and while dragging, not otherwise.
- Keyboard at 1440 x 900: Tab to the scrubber (the knob shows), Right three times adds 3 s, Left takes 1 s off, End
  ends it, Home goes back to 0:00; the page does not scroll; the ARIA values follow.
- Look closer at 1440 x 900: drag works in the view; with the scrubber focused, Left and Right move the time and do not
  turn the piece; Tab reaches it; Escape closes and the bar is back under the clip.
- 390 x 844 with touch (`dist/case-studies.html`): a tap on the line jumps; a sideways drag scrubs and the page does
  not scroll.
- A stall, by serving the page over a local http server: let the clip's range requests stop after about 40% of the
  file and hang. Playing shows the wait state within about a second of the picture stopping, switches to the whole
  file within about 4 s, and plays on from the same time (within half a second) to the end. Same for a seek whose
  range request hangs: it lands at the target after the switch. A 404 for the clip still ends at "Couldn't load".
- The other clip case studies (buildings, move, lennietv, oneburlington) at 1440 x 900: on one clip each, a press on
  the line jumps and play carries on; on lennietv's tiles, in Look closer.

## 3. Less space at the bottom of The brief

"why so much space on the bottom?" (on 39 Spadina Road's Bedrock, The brief).

`.a-case .a-bed { min-height: var(--vh); }` holds The brief to a full window even when Similar work follows it, so
its words fill the top half and the rest is empty (at 1440 x 900 the words end 481 px into a 900 px section).

- When Similar work follows The brief, `.a-bed` has no full-window `min-height`: it is as tall as its words plus the
  usual bottom space (150 px, 120 px on phones), and Similar work comes right after it.
- Keep the stop rule: at the Bedrock stop, Similar work's heading (`.a-similar > h2`) must not sit under the stepper's
  fade. Where it would, first pull Similar work up: take the overlap off the space under the Next chest pill, never
  leaving less than 72 px, so the heading ends at or above the fade's top. Only if that cannot clear it, push it fully
  below the window, as `addGap` does for layers. The space must never be more than today's (a full window).
- Measure it in `cMeasure`, starting from the CSS value on every run (resize, fonts), like the rows' bottom padding.
- Where The brief ends the page (the other six case studies), leave it exactly as it is.

**Proof:**
- `#spadina` at 1440 x 900, 1920 x 1000 and 390 x 844 (touch, `dist/case-studies.html`): press Next to the Bedrock
  stop. Report the space under the Next chest pill, the top and bottom of Similar work's heading, and the fade's top,
  before and after. Staging expects 1920 x 1000 to keep 150 px (its heading ends about 840, the fade starts at 868),
  and 1440 x 900 to pull up (with 150 px the heading lands at 786 to 838, under the fade at 768).
- From there, Next goes to Similar work (its eyebrow at the top, as before) and on to the emails stop, which still
  works; the stepper's labels are as before.
- The other six at 1440 x 900 and 390 x 844: Bedrock's height and every stop position are the same as before.

## Checks and limits

- Before you change anything, pack the current source to `$RUN/2s/before/` with `--out`: that is the before for every
  comparison. When done, pack into `dist/`.
- `node --check` on every script; `node tools/check.mjs`; `node tools/check.mjs --packed dist/case-studies.html`:
  0 errors each. Colours only as tokens from `data.js`; words only from `data.js`.
- Real input only: mouse, keyboard, touch. Serving files, routing and holding back network responses is fine for the
  stall checks. Name new tools `tools/part2s-*.mjs`; write their output to `$RUN/2s/`.
- Keep the checks to the sizes named above. A check that fails on output you believe is right: report it, don't chase
  it. About 45 minutes; if time runs short, drop the other four clip case studies first, then 1920 x 1000.
- One screenshot per note at 1440 x 900 after the change (the listing's stop, the scrubber mid-drag with the knob, the
  Bedrock stop), plus the Bedrock stop at 390 x 844.
- Add a short "Part 2s" section to `BUILD.md`. No git commands that write; no client media in the repository.
