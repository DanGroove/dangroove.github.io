# Work page, part 3e: a turn planned after a frame never jumps

Part 3d kept 3c's motion (section 2.1 of PART3D.md is still open). This part fixes one piece of it, with one small
change: the clock of a turn whose plan is made after a painted frame. Nothing else changes: the plan, its decisions, its
cost and the time it takes stay as they are (no slicing, no handover, no cheaper plan). Write scope as before:
`design/work` (except BRIEF.md and PART*.md) and `/home/user/work-build/runs/p3e/` (your tools in runs/p3 to p3d may be
copied and reused); never edit gate/ or rev/.

## 1. The fault

`move()` starts a turn at `frameClock` (`start: turnMove ? frameClock : performance.now()`), the time of the last frame
painted before it. `startPending()` makes the whole plan in one task and then calls `move()`. When the plan takes longer
than a frame, the first frame after it shows the turn already advanced by the plan's time: the chart stops for the plan
and then jumps ahead. My readings of your final part 3d build (`rev/p3c/tools/mid-real.mjs`, 12:50 version, 5 runs,
real time, quiet; files `rev/p3d/out/v/mid-8791-<size>.jsonl`), `skip` median/worst (the largest ratio of a frame's speed
to the faster of its neighbours' in the 300 ms after the input; 1.0 is even motion):

| Size | esc50 | sign10 | next6 | word20 | part 2 word20 |
|---|---|---|---|---|---|
| 412x730 | 1.00/1.01 | 1.00/1.00 | 1.00/1.00 | 1.80/2.00 | 1.23/1.28 |
| 1440x900 | 1.00/1.00 | 1.07/1.19 | 1.00/1.00 | 4.35/4.35 | 1.26/1.31 |
| 2560x1300 | 1.00/1.00 | 1.51/1.57 | 1.00/1.00 | 4.32/5.23 | 1.22/2.50 |
| 3440x1300 | 1.00/1.00 | 1.18/1.31 | 1.00/1.00 | 3.46/5.02 | 1.33/1.58 |

The word20 skips fall on the first frame after the plan's task (`skipAt` 85 to 90 ms at 1440x900, after a long task of
52 to 78 ms that starts 11 to 14 ms after the input; the run without a long task reads 1.08).

## 2. Fix

Every motion whose clock would start from a time read before work done since the last painted frame (a plan made in the
input's task or in a task after a frame, a pending turn, a retarget, a turn started before its idle plan was ready)
starts its clock so that its first painted frame advances it by exactly one frame interval, however long the plan took:
`start = (time of the first frame that paints it) - (the interval between the last two frames painted before the
input)`. That interval is 16 ms on Playwright's stepped clock, 16.7 at 60 Hz and 4.2 at 240 Hz; clamp it to 4 to 34 ms.
Apply the same rule to every clock that starts with that motion (the turn's fades, the road fade, the name's hand-over,
card paths, tail fades): none may use a time read before the plan.

On the stepped clock `performance.now()` does not move inside a task, so today's start and the new rule give the same
times there: the stepped frames must not change at all (checked below). In real time the stop for the plan stays; the
jump after it goes.

## 3. Checks, on the final code only

Your part 3d build is served unchanged on port 8797 (tag it p8797), part 2 on 8795; yours on 8791. Outputs under
`runs/p3e/`. Every real-time reading quiet, one browser at a time.

1. Basics, data, syntax and the media hashes.
2. Same frames on the stepped clock: `runs/p3c/p3-road-chains.sh` at 1440x900 and 412x730 and
   `runs/p3c/p3-chain-battery.sh` at 1440x900 on Screen, each with a dump folder and both builds in one call
   (`p8797=http://127.0.0.1:8797/open-me.html,p8791=http://127.0.0.1:8791/open-me.html`), then
   `python3 /home/user/work-build/rev/p3d/tools/dump-compare.py <dumpdir> p8797 p8791`: DIFFER 0 (two copies of the same
   build read DIFFER 0 in my calibration, `rev/p3d/out/cal/`). E (`gate/r4/e-check.mjs`) at 412x730, 1440x900 and
   2560x1300 on Print and Screen: FAILS 0. The turn gate `--clock` once: no tag part 2 lacks.
3. Real time: `rev/p3c/tools/mid-real.mjs` at 412x730, 1440x900, 2560x1300 and 3440x1300, kinds esc50, sign10, next6
   and word20, 5 runs: `skip` at most 1.5 in every run, word20 at most 1.5 at 412x730 and 1440x900, 2.5 at 2560x1300 and
   1.6 at 3440x1300 (part 2's worst there); `holdMs`, `stillMs` and `gmax` medians no more than part 3d's plus 8 ms
   (my files above); list the long tasks (they are the plan's, unchanged). `rev/p3c/tools/early-real.mjs` at 412x730,
   1440x900 and 2560x1300, 5 runs, plain and `--idle --rest 2500`: `skip` at most 1.5, `holdMs` median no more than
   part 3d's plus 8 ms (`rev/p3d/out/v/early-8791-<size>.jsonl`, `idle2500-8791-<size>.jsonl`).
4. `gate/probe-arrive.mjs <base> <out> 412x730 1200 --early Print`, 10 runs: report each largest step (part 3d: 9 of
   10 runs at 0.073 to 0.090, one at 0.103 on the fade's first frame). If a fade still starts from a time read before
   its first painted frame, give it the same rule; spend at most 15 minutes on this item and say what you found.

## 4. Report and rules

- Add a section "Part 3e" at the end of `BUILD.md` and update its status line: the change, each check's command,
  result and comparison, failures, what did not run. Plain ASCII punctuation.
- No git, no installs, no network but the local servers. Progress notes to `/home/user/work-build/runs/p3e/progress.md`,
  each with the time from `date -u`, at the start, after the fix and after each check.
- If a rule stops you, leave that piece out and say so.
- Time: aim to be done in 40 minutes; stop at 60 whatever is left, with the report written.
