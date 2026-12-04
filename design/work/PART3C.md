# Work page, part 3c: the faults left in part 3b

Read first: `PART3B.md` (its rules all still hold, except where this file changes them) and your "Part 3b" section
of `BUILD.md`. Then do sections 2 and 3 of this file and nothing else. Part 2 is still served at
http://127.0.0.1:8795/open-me.html and your build at http://127.0.0.1:8791/open-me.html.

You may write only: `/home/user/dangroove.github.io/design/work/` (except `BRIEF.md` and the `PART*.md` files),
`/home/user/work-build/runs/p3/` and `/home/user/work-build/runs/p3b/` (your tools; change them freely) and
`/home/user/work-build/runs/p3c/` (this part's outputs, logs, films and scratch). Never edit a file in
`/home/user/work-build/gate/` or `rev/`.

## 1. What I saw in your part 3b build

Your report lists most of this; one item is mine.

- **The silhouettes (mine).** In your films of `go,down,down@f28,down@f28` on Screen at 2560x1300 and 3440x1300 every
  arriving card that is not clear waits at exactly 0.05, and at 0.05 the cards still read as a faint cluster under
  "Motion" and "7 pieces" and by the compass from about f+15 to f+47, half as strong as part 2's but the same shape.
  My annotated frames (yellow box = 0.05, green = above): `/home/user/work-build/rev/p3b/annot-2560-p3b.jpg`,
  `annot-3440-p3b.jpg`.
- **End pops.** E at 1440x900 on Screen, 8 cases: Screen#5 enters from below the frame, is clear only from about
  frame 52 of 59, rises at 0.085 a frame and is set to 1 on the last frame (0.57 to 0.64, then 1). The turn gate
  (`--clock` and real time) shows the same at 1440x900 Screen out (Screen#5) and Motion back (Screen#4) and at 412x730
  Print back (Motion#0); the `--clock` comparison also shows new largest steps of 0.29 (412x730 Video back) and 0.2
  (412x730 Screen back) where part 2 has 0.09.
- **Repeatability.** E at 2560x1300 Screen `again50`: the plain turn run a second time differs from the first (2.9 px
  boxes, 10.2 px with the years, and opacity); part 2's two runs match.
- **One ghost chain.** `go,word:Print,word:Video@20,word:Motion@20` on Screen at 2560x1300: your hint-aware reader
  fails it (37 frames, Motion#0 at 0.064 to 0.1 from f43).
- **Held frames and the first 200 ms.** The battery's `go,next,esc@30,next@30` at 1440x900 Screen holds 2 frames on
  the first Next (part 2: 1). In your timing table the worst gap in the first 200 ms has a median of 33.3 ms against
  part 2's 16.8 at 1440x900 sign Screen, 412x730 sign Screen and Print and 1920x950 card Print, and press-to-paint is
  16 ms later at 2560x1300 card Screen and Print.
- **Real-time turn gate.** New tags at 1440x900: Motion out "B1 c over two frames" (the Motion name 157 px in 33 ms)
  and Motion back "B1 c" (the title 127 px in 33 ms), besides the opacity steps above. One run each; part 2 has no such
  tag there.

## 2. Fix

### 2.1 The silhouettes

An arriving card that is not clear waits at 0 (not drawn), not at 0.05. It starts to rise on the first frame on which
it is clear (or becomes the hint) and rises from 0 at 0.09 a frame or less. The hint is unchanged: one at most, chosen
and kept as in 3b section 2.2. Everything else in 3b's 2.2 holds (no fade back, B, the envelope).

### 2.2 No end pops

No opacity step above 0.09 a frame on any turn, from rest or not, at its end too. Where a card clears too late to
reach full by the turn's end at that rate, let it keep rising after the motion has ended, at the same rate, until it
is full; the motion itself ends on time, and nothing else waits for that card. The page must report itself moving (or
not yet settled) until the last card is full, so that E and the gate read the settled end; E's own rules are
unchanged. If you find a better mechanism that keeps every rule of 3b, use it and say why.

### 2.3 The same turn paints the same frames

Two runs of the same input from the same rest paint the same frames, within part 2's own differences, whether the
turn's start was prepared at idle or computed on the press, and whatever an earlier turn left planned or cached.
Find what the second run of E's 2560x1300 Screen turn takes from the first, and remove that dependence.

### 2.4 The 2560 word chain

Make `go,word:Print,word:Video@20,word:Motion@20` on Screen at 2560x1300 pass the hint-aware reader: a hint only where
B for that input and size needs one (B-p17g.json), and only the clear card or the least-overlap one.

### 2.5 Held frames and the first 200 ms

The first Next from rest in `go,next,esc@30,next@30` (1440x900 Screen) holds no more frames than part 2's. In the
six timing cells above, the median worst gap in the first 200 ms and the median press-to-paint come within 8 ms of
part 2's, with the g12 and handler bounds of 3b still met everywhere. If the cause is idle preparation that is not
done when the press comes (a press soon after load, or after another turn), make the press's own path as cheap as
part 2's rather than waiting for the preparation.

### 2.6 The real-time turn gate

Run it three times per build (part 2 first). A tag that shows in two of three current runs and in fewer than two of
part 2's is a fault: fix it. List the rest.

## 3. Checks, on the final code only

Part 2 first wherever a check compares (reuse 3b's part 2 runs where the command is the same). Outputs under
`/home/user/work-build/runs/p3c/`.

1. Basics, data, syntax and the media hashes.
2. Each fix:
   - 2.1: with dumps, the five ghost chains (3b's four, and 2.4's) with the hint-aware ghost reader, `overlap.py` and
     `rev3.py`, plus one new reader line per chain: the highest opacity of any arriving card on a frame on which it is
     neither clear nor the hint (must be 0). Films with sheets of `go,down,down@f28,down@f28` at 2560x1300 and
     3440x1300, current build, frames 0 to 64 after the last input. Look at them and say what you saw.
   - 2.2 and 2.3: E at 1440x900, 412x730 and 2560x1300 on Print and Screen: every case passes. The turn gate
     `--clock`: no tag part 2 lacks, and in every cell the largest opacity step no more than part 2's or 0.09,
     whichever is higher.
   - 2.5: `chain-battery.sh` at 1440x900 on Screen with the steps reader; `press-d.mjs`, quiet, at 1440x900, 412x730,
     1920x950 and 2560x1300, 5 presses a cell, then 10 presses a cell, part 2 then current, for every cell that
     misses a bound on 5.
   - 2.6: the real-time gate, three runs per build.
3. `road-chains.sh` at 1440x900, 412x730, 2560x1300 and 3440x1300: every chain's own verdict, ENVELOPE 0, FADES BACK 0,
   and every reader against part 2's results, as in 3b.

## 4. Report and rules

- Add a section "Part 3c" at the end of `BUILD.md` and update its status line: each fix and its mechanism; each
  check's command, result and comparison with part 2; failures; what did not run. Plain ASCII punctuation.
- No git, no installs, no network but the local servers. Every scratch file under `runs/p3c/`. Progress notes to
  `/home/user/work-build/runs/p3c/progress.md`, each with the time from `date -u`, at the start and after each fix and
  each check.
- Keep `runs/p3/run-check*.sh` working: I run them after this part.
- If a rule stops you, leave that piece out and say so.
- Time: aim to be done in 70 minutes; stop at 90 whatever is left, with the report written.

## 5. Addendum (09:07 UTC, after your 09:05 note)

- The page must not hold values keyed to exact window sizes. The `budgets` table in `winds.js` copies B-p17g.json
  for nine sizes, so a window one pixel off a checked size takes another path, and real windows (a bookmarks bar,
  other screens) mostly are off them. Use one rule at every size, for example your `single` (never emptier than the
  old envelope on this same turn), and nothing that breaks B's zeros. B stays the check where it is defined: empty
  runs no longer than B. A hint that your rule raises where B alone would not need one is acceptable if it is the
  clear card or the least-overlap one; list those cases.
- Also run 2.1's five ghost chains at 2560x1440 and 1920x1080 (sizes not in B's list), part 2 and current, and report
  them the same way (the zero line, one hint at most, never two overlapping, no fade back, empty runs no longer than
  part 2's on the same chain).
- Everything else stands. Your clock still runs from your 08:57 start: aim 70 minutes, stop at 90.

## 6. Correction to 2.6 (09:46 UTC)

Three runs cannot tell 2 of 3 from 1 of 3. A real-time tag that part 2 also shows in any of its runs is part 2's
behavior, not a new fault: list it, do not fix it. Only a tag that part 2 never shows in its three runs and the
current build shows in two or more counts. So the two you found at 09:45 (1440x900 Screen out "name over", 1440x900
Video back "B1 c over two frames") stand as listed. Keep C2 as the final source and finish the remaining checks on it.
