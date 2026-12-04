# Work page, part 3d: no stall after a press, and two small faults

Read first: `PART3C.md` (its rules, and the rules of `PART3B.md` it keeps, all still hold) and your "Part 3c" section
of `BUILD.md`. Then do sections 2 and 3 of this file and nothing else. Part 2 is still served at
http://127.0.0.1:8795/open-me.html and your build at http://127.0.0.1:8791/open-me.html.

You may write only: `/home/user/dangroove.github.io/design/work/` (except `BRIEF.md` and the `PART*.md` files),
`/home/user/work-build/runs/p3/`, `runs/p3b/` and `runs/p3c/` (your tools; change them freely) and
`/home/user/work-build/runs/p3d/` (this part's outputs, logs and scratch). Never edit a file in
`/home/user/work-build/gate/` or `rev/`.

## 1. What I saw in your part 3c build

My checks on 3c's final code are in `/home/user/work-build/rev/p3c/out/`. Resize (no task over 100 ms, part 2 up to
157), the 40 remounts, idle, focus, the step control at seven sizes, the too-low sweep (the switch still between 264
and 268 px tall), the films, Back's timing at 2560x1300 again (medians within 8 ms of part 2's) and history (its
real-time path differences are part 2's too) pass. Three things do not: a stall after inputs (here, fixed by 2.1), a
picture's first fade step (2.2) and the kind lists after a resize (2.3). No stepped check can see the stall, because
the stepped clock stops while the page works:

**A press during a turn stalls the frames, and the chart then jumps.** `prepareRetarget` ends in `startPending()`,
which runs the whole `turnDuration` job in one task (`do{result=p.job.next();}while(!result.done);`): `peak`,
`ghostPaths` twice, `safetyPaths` and, on a chained turn, up to three correction passes. `move()` then starts the new
turn at `frameClock`, the time of the last frame painted before that task, so its first frame is posed as if the
whole stall had been motion: the chart freezes, then skips ahead.

Real time, quiet, one browser, 5 runs per cell, `rev/p3c/tools/mid-real-v1.mjs` (the version before 12:50 UTC; outputs
`rev/p3c/out/q2/mid-real-<port>-<size>.jsonl`, 8795 = part 2, 8791 = yours). Kinds: sign10 = on the way out to Screen,
Print's signpost at 10 percent; esc50 = on the way out, Escape at 50 percent; next6 = on Screen at rest, Next, then
Next again 100 ms later; word20 = on Screen at rest, Print's compass word, then Video's at 20 percent.

| Press, size | Longest frame gap in the 300 ms after it, median / worst (part 2) | Long tasks starting in those 300 ms (part 2) | Worst first frame after the gap |
|---|---|---|---|
| sign10, 2560x1300 | 67 / 133 ms (33 / 67) | 4 runs of 5, 56 to 109 ms (none) | a card moves 141 px (the compass up to 82 px in that run), after 21 px on the frame before the press |
| sign10, 1440x900 | 50 / 100 (33 / 33) | 3 of 5, 51 to 60 (none) | |
| sign10, 412x730 | 67 / 83 (33 / 33) | 3 of 5, 54 to 74 (none) | a card moves 30 px, after 4 px |
| esc50, 2560x1300 | 50 / 67 (33 / 50) | 5 of 5, 50 to 65 (none) | |
| next6, 412x730 | 50 / 50 (17 / 33) | 1 of 5, 52 (none) | |
| word20, 2560x1300 | 50 / 67 (33 / 50) | 1 of 5, 64 (none) | |
| sign10, 3440x1300 | 83 / 117 (67 / 67) | 5 of 5, 59 to 97 (3 of 5, 52 to 56) | |
| esc50, 3440x1300 | 50 / 67 (50 / 50) | 2 of 5, 61 to 75 (none) | |
| word20, 3440x1300 | 83 / 100 (50 / 50) | 5 of 5, 67 to 102 (none) | |

At 2560x1300 and 3440x1300 this container's software rendering drops frames by itself: part 2 has gaps of 50 to 67 ms
there with no long task.

The carried frame comes at once, then the picture stops and goes on at full speed or further: a stutter in a moving
chart, the thing carried speed (3.5) was meant to remove. Part 2 holds the picture about as long, but its frames keep
coming and it starts again from rest, which reads as a pause.

A press from rest before the idle plan for it is ready takes the same path (`afterHeldFrame(startPending)`; your 3c
report: "the existing cold path still runs immediately"). `rev/p3c/tools/early-real-v1.mjs`, a press on Screen's signpost
right at `WK.ready` on a fresh load, 5 runs (outputs `rev/p3c/out/q2/early-real-<port>-<size>.jsonl`):

| Size | Longest frame gap in the 400 ms after the press, median / worst (part 2) | Long tasks after the press (part 2) |
|---|---|---|
| 2560x1300 | 117 / 150 ms (83 / 83) | every run, 95 to 125 ms, starting 45 to 65 ms after the press (every run, 52 to 67 ms) |
| 1440x900 | 83 / 100 (50 / 50) | every run, 55 to 66 ms (none) |
| 412x730 | 67 / 83 (50 / 67) | 1 of 5, 65 ms (none) |

With the new readings (`rev/p3c/out/q4/`, 5 runs at 1440x900): a press at `WK.ready` moves the chart 34 to 70 ms after
the press (part 2: 82 to 116), then no frame comes for 83 ms in every run (`gmaxMoving`; part 2: 33), behind a long
task of 52 to 73 ms (part 2: none after its press); at 2560x1300 (3 runs) that stop is 133 to 167 ms (part 2: 50). Even
with the plan ready (`--idle --rest 2500`, the first press 2.5 s after `WK.idle()`), yours moves at 32 to 42 ms and then
stops for 50 to 67 ms in every run, mostly with no long task (part 2: moves at 61 to 98 ms, then 33), probably the work
the press leaves for after its first frame. So the first turn after a load starts, then stops. (After a turn out and back, as
`press-d.mjs` presses, it does not: 3c's own table.)

## 2. Fix

### 2.1 No input ever waits on a plan made in one task

Every input that starts or changes a turn or a step, from rest or during one (a signpost, a compass word, a card,
Escape, the top Back, the round Back, Next, the wheel, the arrow keys, a swipe or drag, the browser's Back and Forward),
keeps the frames coming and the motion continuous. The readings are those of `rev/p3c/tools/mid-real.mjs` and
`early-real.mjs` (both updated at 12:50 UTC: they now also read `skip`, `stepBefore`, `gmaxBefore`, `holdMs`,
`gmaxMoving`, `stillFrames` and, in `early-real.mjs`, `firstStep`, and `early-real.mjs` samples only shown cards; the
header of each says how; the earlier versions are kept as `-v1`). My part 2 and 3c readings with them (or with the
versions just before) are in `rev/p3c/out/q3/` and `q4/`.

- **Frames:** no long task starts in the 300 ms after the input (part 2 has them only in sign10 at 3440x1300, up to
  56 ms, and after a press at `WK.ready` at 2560x1300, up to 76 ms: none longer there), no piece of the plan runs over
  6 ms anywhere, and the longest gap between animation frames
  in those 300 ms is within a frame of part 2's at that size and kind: median over 5 runs at most part 2's median plus
  17 ms, worst run at most part 2's worst plus 17 ms (part 2: `rev/p3c/out/q2/mid-real-8795-<size>.jsonl`). This
  container's rendering alone gives gaps of 33 to 67 ms at 2560x1300 and 3440x1300, before inputs and after them, in
  both builds (`gmaxBefore`), which is why the bound is relative. List every long task from the input to the end of the
  new turn, part 2's beside.
- **Where the sense goes on (3.5; in your build sign10 and next6):** the picture changes on every painted frame from
  the input to the end of the new turn (`stillFrames` 0; yours holds one frame after the second Next of next6 today,
  3 runs of 3), and no frame in the 300 ms after the input moves further than its own time allows (`skip` at most 1.5 in
  every run; part 2 reads 1.0 to 1.32 on sign10, esc50 and next6, yours 1.57 and 1.59 just after the stall at
  2560x1300). 3.5's own bound on the new turn's first frame (15 percent) still holds on the stepped clock.
- **On a reversal, and from rest (esc50; a press from rest, early or with its plan ready):** the chart holds still,
  painted on every frame, until the new turn starts from rest. That hold (`holdMs`) is no longer than part 2's median at
  that size and kind plus 8 ms; once the chart moves, its frames keep coming (`gmaxMoving` within a frame of part 2's:
  median at most part 2's median plus 8 ms, worst at most part 2's worst plus 17); the new turn's first frame moves no
  further than the first frame of the same turn from rest with its plan ready (`firstStep` against `early-real.mjs
  --idle --rest 2500`), and `skip` is at most 1.5.
- **word20** (a compass word during a road change; yours stops the old road's cards and fades them, part 2 lets them fly
  out): the frames bound above, and `skip` no higher than part 2's worst at that size (1.30 at 1440x900 and 2.50 at
  2560x1300 in my runs: part 2's new cards start at speed too; yours read 4.99 and 5.23 after the stall).
- **The new turn's clock** starts at the frame on which its first pose is painted, never at a time from before its plan
  was made.
- **Same frames:** what a turn paints must not depend on how long its plan took on this machine: where the plan's
  length would decide when something happens, decide it in advance (for example: the new turn starts at the first
  frame at or after a fixed time from the input, planned from the state the chart will be in then), so that the
  stepped clock and real time paint the same frames and two runs of the same input paint the same frames (3c's 2.3).
  If a slow machine is not done by then, hold still, painted, until it is, and say how often that happened in your
  runs. Note: on the stepped clock `performance.now()` does not move inside a task, so a time budget measured with it
  never runs out there (the plan is made in one piece on the stepped clock and in pieces in real time); both must paint
  the same frames.

Profile the 300 ms after a sign10 press at 2560x1300 first, part 2 and current, and say where the time goes. Then
choose, and say why:
- (a) make the plan in pieces of at most 6 ms across frames while the chart goes on: where the sense goes on, the
  running turn carries on along its own path (its pose at any later frame is known in advance), and the new turn starts
  at a time fixed in advance, planned from the running turn's pose and speed at that time; on a reversal and from rest,
  hold still as above;
- (b) make the plan cheaper: for example 16 ms samples where 8 ms are not needed, only the cards that can arrive, cross
  the inner line or meet a control, the running turn's samples reused, passes whose result cannot change skipped;
- (c) both.

Everything of 3b and 3c holds: the ghost and hint rules, B, E, the envelope, no fade back, no end pops, the same turn
painting the same frames, the timing from rest, the step control, resize.

### 2.2 A picture's first fade step after an early turn

`gate/probe-arrive.mjs <base> <out> 412x730 1200 --early Print` (pictures held 1200 ms, a turn onto Print before they
arrive; mine in `rev/p3c/out/q2/arrive-early-<port>.txt`, 5 runs each): your build fails `fade` in 3 of 5 runs, with a
largest step of 0.101, 0.103 and 0.115 a frame (0.085 and 0.090 in the other two; bound 0.09), always Print0 on the
fade's first frame, in a frame of 16.7 ms. Part 2: 0 of 5 (0.067 to 0.085). The fade lasts about as long in both
(about 230 ms), so the first step carries about one and a half frames of it: the fade's clock seems to start before
the frame that paints its first step. Start every fade's clock at the frame that paints its first step (as 2.1 asks of
a turn's clock) and make the 5 runs pass.

### 2.3 After a resize on a road, the turn back keeps the old size's kind lists

`rev/p3c/tools/cross-return-x.mjs --resize` (my copy of `cross-return.mjs` that leaves out the step control's boxes;
load at a size, turn out to Video, make the window 41 px wider and 27 px taller, Escape back, read the crossroads),
part 2 against yours at the 50 sizes of its list (mine: `rev/p3c/out/q2/cross-return-x-*.txt`): the crossroads after
that turn back differs at 768x1024, 780x800 and 1366x625, and part 2's is the one a fresh load at the new size draws.
At 768x1024 to 809x1051 (`rev/p3c/tools/kinds-fresh.mjs` and `kinds-resize.mjs`): a fresh load at 809x1051, in both
builds, lists three kinds on two lines under each signpost (Print: "21 flyers, 4 boards, 2 posters and more", 150 by 27
px at x 234.5). After the resize and the turn back, yours still shows the old size's one line ("21 flyers and more",
110 by 13.5 px, at x 274.75; Screen's list 48 px right of a fresh load's), and keeps it after `WK.idle()`. At 1366x625
the box is the same but the list's elements are not (319 against 331). 320x480 and 800x260 end in a tap timeout on both
builds (the tool's limit, not a difference). Make the crossroads after a resize and a turn back match a fresh load at the
new size at every size of the list.


## 3. Checks, on the final code only

Part 2 first wherever a check compares; reuse my part 2 runs where the command is the same (`rev/p3c/out/q2/`, `q3/`,
`q4/`, and 3c's own under `runs/p3c/out/`). Outputs under `/home/user/work-build/runs/p3d/`. Every real-time reading
quiet, one browser at a time.

1. Basics, data, syntax and the media hashes.
2. 2.1 in real time: `mid-real.mjs` (copy `rev/p3c/tools/mid-real.mjs` into `runs/p3d/`; change only paths) at
   412x730, 1440x900, 2560x1300 and 3440x1300, kinds esc50, sign10, next6 and word20, 5 runs; `early-real.mjs` (copied
   the same way) at 412x730, 1440x900 and 2560x1300, 5 runs, plain (a press at `WK.ready`) and `--idle --rest 2500`;
   a CPU profile of a sign10 at 2560x1300 and of a press at `WK.ready` at 2560x1300: no piece of the plan over 6 ms.
   Every bound of 2.1 in a table, part 2's values beside. Part 2's `gmax` and long tasks are in my `rev/p3c/out/q2/`;
   with the new readings I have part 2 only at 1440x900 (`q4/`: early and `--idle --rest 2500`, 5 runs; esc50, sign10
   and next6, 3 runs) and early at 2560x1300 (3 runs): run part 2 yourself, 5 runs, wherever a bound needs a value I do
   not have (esc50 and word20 at the four sizes, early and `--idle --rest 2500` at 412x730 and 2560x1300).
3. 2.2: `gate/probe-arrive.mjs <base> <out> 412x730 1200 --early Print`, 5 runs: FAILS 0 in each. 2.3:
   `cross-return-x.mjs --resize` (copy `rev/p3c/tools/cross-return-x.mjs`) at its 50 sizes: no difference from part 2
   but the two tap timeouts.
4. Timing from rest and Back: `press-d.mjs` and `back-d.mjs` at 1440x900 and 2560x1300, 5 presses a cell: medians within
   8 ms of part 2's.
5. Stepped, as in 3c: E at 1440x900 and 2560x1300 on Print and Screen, every case passes; `road-chains.sh` at 1440x900:
   every chain's own verdict, ENVELOPE 0, FADES BACK 0, the readers against part 2's; the five ghost chains of 3c's 2.1
   at 2560x1300 with the zero line; the turn gate `--clock` once: no tag part 2 lacks. If your fix changes what a plan
   decides (not only when it is made), also E at 412x730, `road-chains.sh` at 412x730 and 2560x1300, and
   `chain-battery.sh` at 1440x900 on Screen. I run the rest after you.

## 4. Report and rules

- Add a section "Part 3d" at the end of `BUILD.md` and update its status line: the profile, the fix and its mechanism,
  each check's command, result and comparison with part 2, failures, what did not run. Plain ASCII punctuation.
- No git, no installs, no network but the local servers. Every scratch file under `runs/p3d/`. Progress notes to
  `/home/user/work-build/runs/p3d/progress.md`, each with the time from `date -u`, at the start, after the fix and
  after each check.
- Keep `runs/p3/run-check*.sh` working.
- If a rule stops you, leave that piece out and say so.
- Time: aim to be done in 60 minutes; stop at 80 whatever is left, with the report written.
