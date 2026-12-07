# Part 2s-b: the scrubber without blinks

Four small fixes to the clip player on top of dbb3b29 (part 2s). Everything else must behave exactly as dbb3b29 builds
it, including every number part 2s proved for the listing layout and The brief.

## What is wrong

On a paused clip, every jump puts the player in the `wait` state until the seek lands: three Right presses, a press on
the line, or a drag each flip the play button to the pause icon, start the track's pulse and fade the big play mark out
and back in. With local files that is 5 to 12 frames per press (the mark dips to about 0.3 and comes back); on the real
host, seeks take longer and it shows more. Dan asked for a scrubber, so this is the part he will try first.

## 1. A jump keeps the player's look

- The button's icon says what a press will do: the play icon while the clip is paused and will stay paused (including
  during and after a jump on a paused clip, and while the first press before any play loads the file), the pause icon
  while it plays or is about to play again.
- The big play mark shows only while the clip is paused and not being dragged. It does not blink on a press, a tap or a
  key. During a drag it is hidden (so the frame shows), and after release it comes back only if the clip is paused.
- The track pulses only while the player is really waiting for data for more than about 250 ms: the first load, a slow
  seek, a stall. Never for a quick seek, and never during a drag.
- Everything else from 2s stays: one seek in flight, the latest position wins, a playing clip carries on after a drag,
  `waiting`/`stalled` show the wait look while playing.

## 2. A seek that hangs while paused takes the whole-file road too

If a seek has not landed after about 3 s, take the whole-file road even when the clip is paused, and land at the target
there, still paused. Still not while dragging, off screen or with the tab hidden. The road is still taken at most once
per clip.

## 3. No standing timers

The 250 ms watchdog runs only while a clip is playing (or about to play) or a seek is in flight. No timer runs for a clip
that is idle, paused or ended.

## 4. Loading for a jump

When a jump loads the file before the first play, set `preload` to `auto` before `load()`, so browsers that honour
`preload="none"` still load it.

**Proof** (Spadina's clip, The listing, in motion; mouse and keyboard at 1440 x 900, touch at 390 x 844 on
`dist/case-studies.html`). Record per animation frame the figure's state, the button's visible icon, the big play mark's
computed opacity and the track's animation name, for:
- three Right presses on a paused clip, and a press on the line of a paused clip: icon and mark unchanged on every frame,
  no pulse;
- a drag on a paused clip and a drag on a playing clip (touch drag on the phone): icon unchanged, mark hidden for the drag
  and back after release only when paused, no pulse; the playing one plays on;
- a press before the first play, through the local http range server: the icon stays play, it lands paused at the press.
Then re-run `tools/part2s-stall.mjs` for play, seek, 404, paused and drag, plus a new `pausedseek` scenario (seek on a
paused clip while the range is held): wait look after about 250 ms, the whole file after about 3 s, lands at the target,
paused, without playing. Count the player's live timers (wrap `setInterval`/`setTimeout` in an init script): none while
every clip is idle or paused, one while one plays. Re-run `tools/part2s-input.mjs` and `tools/part2s-invariants.mjs`:
same results as 2s.

## Checks and limits

- Pack the current source to `$RUN/2sb/before/` with `--out` before any change; when done, pack into `dist/`.
- `node --check` on every script; `node tools/check.mjs`; `node tools/check.mjs --packed dist/case-studies.html`:
  0 errors each. Colours only as tokens from `data.js`.
- Real input only (serving files and holding back responses is fine). New tools `tools/part2sb-*.mjs`; output to
  `$RUN/2sb/`.
- About 15 minutes. A check that fails on output you believe is right: report it, don't chase it.
- Add a short "Part 2s-b" section to `BUILD.md`. No git commands that write; no client media in the repository.
