# Work page, part 3b: the faults left in part 3

Read first: `PART3.md` (its rules all still hold, except where this file answers them) and `BUILD.md` (your part 3
report). Then do sections 2 and 3 of this file and nothing else. My review of part 3's final build is in
`/home/user/work-build/rev/p3/` (files named below). Part 2 is still served at http://127.0.0.1:8795/open-me.html and
your build at http://127.0.0.1:8791/open-me.html.

You may write only: `/home/user/dangroove.github.io/design/work/` (except `BRIEF.md` and the `PART*.md` files),
`/home/user/work-build/runs/p3/` (your part 3 tools; change them freely) and `/home/user/work-build/runs/p3b/` (this
part's outputs, logs, films and scratch). Never edit a file in `/home/user/work-build/gate/` or `rev/`.

## 1. Answers to part 3's questions

- **From-rest turns keep their frames**, including the label's 0.4/0.6 schedule on a road-to-road turn and its
  immediate text hand-offs, and the native step's immediate label update. 3.1's bound (8 frames) applies to the frames
  after an input made during a turn or a step, not to a turn or step from rest.
- **3.3's path correction in a turn from rest is accepted** where dimming cannot be planned. Keep every case listed in
  `path-index.tsv`.
- **The step control's new label and round Back boxes are expected differences** in the stepped-turn and
  cross-return comparisons. Leave out those elements (and only those) when you compare part 2 with part 3, and say so.
- **3.2: falling back to the old envelope is not accepted.** Section 2.2 replaces it.

## 2. Fix

### 2.1 A turn or step from rest starts as fast as part 2's

- Quiet, one browser, 10 real presses each (`press-d.mjs`, 1440x900, Screen's signpost): the gap between the turn's
  first and second frames has a median of 33.3 ms on part 3 against 16.6 ms on part 2; 3 of the 10 part 3 presses
  had 50 ms there, none of part 2's; the click's handler time has a median of 33 ms against 27. Print shows no
  difference. My runs: `rev/p3/timing/press-*.jsonl`.
- Your check 4: 2 held frames after the first Next from rest (1440x900 Screen and Print, 1920x950 Screen) and the
  first wheel from rest (1440x900 Screen), where part 2 holds 1.

Find the work part 3 added to the press and to the first frames of a turn or step from rest (a profile of the
first 200 ms against part 2's; my own showed per-frame costs up in `setVisible`, `at`, `W.rm`, `paintCardOpacity`
and `getBoundingClientRect`, nothing that stands out alone), and plan it at idle or spread it so that no frame of
the first 200 ms costs more than part 2's. Bounds: at 1440x900, 412x730, 1920x950 and 2560x1300 the median gap
between the first and second frame within 8 ms of part 2's, the handler time within 5 ms, and the held frames of
every from-rest input in check 4's set no more than part 2's.

### 2.2 Ghosts: one hint at most, never a cluster

The review's chain `go,down,down@f28,down@f28` on Screen at 2560x1300 still shows the faint cluster by the compass
and the title from about 24 to 48 frames after the last input, much as part 2 does: my films
`rev/p3/films/down-8795-2560x1300-sheet.jpg` (part 2) and `down-8791-2560x1300-sheet.jpg` (part 3), close-up
`rev/p3/films/down-2560-crop.jpg`, and the same at 3440x1300. Your final build falls back to the old envelope there.

Remove that fallback. The rule for arriving cards becomes:
- An arriving card waits at 0.05 or less on every frame on which it is not clear (3.2's list: over another arriving
  card above 0.05, over heading text or a compass word above 0.1, or not wholly inside the inner line).
- Where holding them all would leave a run with no card above 0.05 longer than B at that size, exactly one arriving
  card may rise above 0.05, no higher than the envelope allows: the one that is clear at that frame, or if none is,
  the one with the least overlap. Keep the same card for the whole of that run where you can.
- Never two arriving cards above 0.05 that overlap each other, whatever B needs.
- Nothing arriving fades back, every fade 0.09 a frame or less, B holds.
List every frame on which the hint card is not clear (B's exception), per chain.

### 2.3 The label on the widest window

`go,word:Video,word:Motion@60` on Screen at 3440x1300: the pill's label is under 0.1 for 27 frames in a row (your
`out/chains/label-8791.txt`). Bound 8, as in 3.1.

### 2.4 A fade back

`sign:R,esc@30,sign:R@30` on Screen at 2560x1300: Screen#3's text goes from 0.99 to 0.96 at f+83 (your broad subset,
before the hand-back fix). Run it on the final build; fix it if it is still there.

### 2.5 Cards that a later Escape brings back

My reader (`/home/user/work-build/tools/rev3.py`, read it; it calls a card staying when it is shown at both ends of
the chain) finds a card at 0.25, then 0.17, 7 to 27 px outside the inner line for 2 frames:
`signR,signO@20,signMotion@20,esc@50` at 2560x1300 (Screen#11 at f+21 to 22, Screen#15 at f+24 to 25) and
`signPrint,signVideo@20,signMotion@20,esc@50` at 3440x1300 (Screen#15 at f+24, 0.115, 12.5 px). These are crossroads
cards that the last Escape brings back while they are still fading out. A card shown in the target after an input is
staying from that input on (3.3): dim it before it crosses. If that cannot be done inside the frame budgets, say so
and leave it.

## 3. Checks, on the final code only

Part 2 first wherever a check compares, as in part 3. Outputs under `/home/user/work-build/runs/p3b/`.

1. Basics, data, syntax and the media hashes (your check 1 commands).
2. Each fix of section 2, with the bounds given there:
   - 2.1: `press-d.mjs` at 1440x900, 412x730, 1920x950 and 2560x1300, 5 presses a cell, quiet, part 2 then part 3;
     check 4's quick-step set at 1440x900 and 1920x950 with your steps reader.
   - 2.2: with dumps, `go,down,down@f28,down@f28` at 2560x1300 and 3440x1300, `go,down,down@15,down@15` and
     `go,word:Print,word:Video@20,word:Motion@20` at 3440x1300, all on Screen; `p3-ghost.py`, `overlap.py`, and a film
     with a sheet (`sheet.py`) of the first chain at both sizes, part 2 and part 3, frames 0 to 64 after the last input.
     Look at the films before you report, and say what you saw.
   - 2.3, 2.4 and 2.5: those chains with dumps and their readers (`p3-label.py`, `overlap.py`, `p3-stay.py`, and
     `rev3.py`).
3. Chains on the final code, with dumps and all your readers: `road-chains.sh` at 1440x900, 412x730, 2560x1300 and
   3440x1300; `chain-battery.sh` at 1440x900 on Screen; E's check at 1440x900, 412x730 and 2560x1300 on Print and
   Screen. Every chain's own verdict, ENVELOPE 0, FADES BACK 0, and each reader against part 2's results that you
   already have.
4. The gate's turn stage once, stepped (`--clock`) and in real time, against part 2's.

Then stop. I will run the rest (timing beyond 2.1, the resize repetitions, the first second, focus and addresses,
the low sweep and the films for Dan) myself with your `run-check*.sh` scripts, so leave them working.

## 4. Report and rules

- Add a section "Part 3b" at the end of `BUILD.md` and update its status line: each fix and its mechanism; each
  check's command, result and comparison with part 2; failures; what did not run. Plain ASCII punctuation.
- No git, no installs, no network but the local servers. Every scratch file under `runs/p3b/`. Progress notes to
  `/home/user/work-build/runs/p3b/progress.md`, each with the time from `date -u`, at the start and after each fix and
  each check.
- If a rule stops you, leave that piece out and say so.
- Time: aim to be done in 75 minutes; stop at 100 whatever is left, with the report written.
