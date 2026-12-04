# Work page, part 3: the motion notes left for the build, a resize's long task, and the shared step control

Read first, in this folder: `BRIEF.md` (the rules for the whole page), `PART2.md` (what part 2 did, and the paths in its
section 2, which still hold) and `BUILD.md` (part 2's report; part 1's is `BUILD-p1.md`). Where this file and those
disagree, this file is right for part 3. Where any of them disagrees with the reviewed preview's source, stop and say so
in your report instead of guessing.

## 1. What this part builds

Seven items on top of part 2 (section 3). Everything else stays as part 2 has it, and every check part 2 passed must
still pass.

- 3.1 The pill's label stays readable across quick choices (`BRIEF.md` section 7, "Left for the build", (a)).
- 3.2 Arriving cards never gather in a faint cluster ((e)).
- 3.3 Cards that stay through a turn keep inside the frame's inner line, and no card passes under a control ((f), (g)).
- 3.4 Quick steps along a road keep the bounds of a turn ("Quick steps along the road on a phone").
- 3.5 Speed carried over into a turn started during a turn ("Speed carried over").
- 3.6 A resize's long task, and the transient fault after a resize during a turn back ((d); part 2's check 8).
- 3.7 The shared step control (new: from the review of the three pages' step controls for the whole site).

Section 7 of `BRIEF.md` is the rule for the turn; read all of it again before 3.1, with section 13's lessons 7, 8, 9,
21, 22, 23 and 25. The round 5 notes behind (a) to (g) are in `/home/user/work-build/critique/r5-integrity-verdict.md`
(section 2) and `r5-visual-verdict.md` (section 2); round 4's agreement (`AGREEMENT-r4.md`, sections 1 and 3) has the
chain rules, B and the speed note.

## 2. Where things are

- Part 2's build, packed, is kept at `/home/user/work-build/p2dist/` and served at **http://127.0.0.1:8795/open-me.html**
  ("part 2" below). Part 1 is still at 8794 and 18d at 8790. Do not stop any of these servers.
- Part 2's outputs: `/home/user/work-build/runs/p2/out/`, films in `runs/p2/films/`, pictures in `runs/p2/shots/`.
- Your build with the preview's media stays at **http://127.0.0.1:8791/open-me.html** (the running server serves
  `design/work/dist/`; restart it with `node tools/serve.mjs --dist dist --port 8791` from `design/work/` if needed).
- The gate: `/home/user/work-build/gate/`. The chain tools are `gate/director/chain-step.mjs` (stepped clock, painted
  reads, `--dump` and `--dumpall` for box dumps, `--f5 gate/director/B-p17g.json` for round 4's finding 5 bounds,
  `--shots` and `--shot-at` for films), `gate/director/road-chains.sh`, `gate/director/chain-battery.sh`,
  `gate/r4/e-check.mjs`, and the dump readers `gate/r4/overlap.py` (the envelope), `gate/r4/ghost.py`,
  `gate/r4/staytrace.py` and `gate/r4/sheet.py` (film sheets). `gate/r4/film9.sh` and `film-tail.sh` show how the review
  filmed chains. Timing: `gate/r4/press-d.mjs`, `back-d.mjs`, `mid-gap.mjs`, `idle-lt.mjs`, `loaf-rs.mjs`, `prof-rs.mjs`,
  `cross-return.mjs`, and `gate/probe-longtask.mjs`, `gate/p1-probe-remount.mjs`.
- B per size (the longest empty run a single road change from rest leaves) is `gate/director/B-p17g.json`.

You may write only:
- `/home/user/dangroove.github.io/design/work/` (except `BRIEF.md`, `PART1.md`, `PART2.md` and `PART3.md`, which you must
  not edit);
- `/home/user/work-build/runs/p3/` (your outputs, logs, films, pictures, scratch copies);
- new files named `p3-*` in `/home/user/work-build/gate/` and its subfolders (never edit a file that is already there:
  copy it to a `p3-` name and change the copy).

## 3. The work

Every item below changes what moves or fades. Three rules hold for all of them:
- **Measure part 2 first.** Each item's check runs on part 2 (8795) before you change anything and must catch the fault
  there; put that baseline in the report. If a check cannot catch it on part 2, fix the check first.
- **A turn from rest keeps its paths, its T and its frames.** Only the opacities that 3.2 and 3.3 name may change in it.
  B1 (a) to (h), c and c2 at most 120 px, the envelope (ENVELOPE 0, FADES BACK 0), B, "every fade 0.09 a frame or
  less", the held count of E's check at most 1, and "the end equals the same target reached from rest" all keep holding
  everywhere.
- **Plan it, do not chase it.** A turn's paths are known before its first frame (they are planned at idle, or worked out
  after the first frame of a turn started during a turn). Where an item needs a thing to be faint at some frame, work out
  from the planned paths when it must start fading so that no step exceeds 0.09 a frame, rather than reacting on the
  frame it arrives. Whatever is worked out per frame must stay inside the frame budgets of section 7 (no press waits for
  planning; idle plan pieces under 50 ms).

### 3.1 The pill's label stays readable across quick choices

Round 5 (a): in the chain `sign:Screen,word:Video@f10,esc@f10,sign:Print@f10` the pill's label is under 0.1 for 21 frames
in a row (0.35 s) at 1440x900, 412x730 and 2560x1300. After Escape its text changes, so it fades out; after Print's press
it then waits for Video's leaving cards, as the rule for arriving things says.

- The pill's label waits for nothing but its own fade. When its text changes it fades out to 0.05 or less, takes the new
  text in that frame, and fades in at once (0.09 a frame or less). Leaving cards do not hold it back: they cannot cover it,
  since the pill is drawn above them.
- If a later input brings back the text the label still has, it fades back in from where it is, without reaching 0.05.
- Its text still changes only at 0.05 or less, and it never shows a text that is not the old view's or the new target's.
- **Bound:** over every frame from a chain's first input to rest, the pill's label is under 0.1 for at most 8 frames in a
  row, in every chain of section 5.

### 3.2 Arriving cards never gather in a faint cluster

Round 5 (e): under the envelope, the arriving cards of a road change made during a road change wait at 0.1 or less for
25 to 35 frames, and at 2560x1300 and 3440x1300 they gather by the compass and the title in a faint overlapping cluster
for about half a second (the review's film `downtail-2560x1300`, frames 20 to 48 after the input, of
`go,down,down@f28,down@f28` on Screen). The ghosts themselves stay: Dan saw, and the reviewers accepted, that the new road
shows itself coming as faint cards instead of an empty board.

- A ghost is drawn only where it is clear. An arriving card (its object, words and year label) is at 0.05 or less on any
  frame on which its object overlaps another arriving card's object that is above 0.05, overlaps heading text above 0.1
  or a compass word above 0.1, or is not wholly inside the inner dotted line. Elsewhere the envelope's limits are
  unchanged (at most 0.1 until 60 percent, then the ramp).
- Nothing arriving fades back (more than 0.01 below its own peak once past 0.05). So a card whose path will cross such
  a place later waits at 0.05 or less until its path is clear for good: let its fade follow its own path, planned
  ahead (the review's second suggestion: "let their fade follow the distance left to travel").
- B still holds (no run with no card and no card word above 0.05 longer than a single road change from rest leaves at
  that size). If B and this item cannot both hold in a case, B wins: report the case, its frames and its film.

### 3.3 Cards that stay keep inside the line, and no card passes under a control

Round 5 (f): a card shown at both ends of a turn ("staying") may cross the inner dotted line at full opacity while it
travels: 7 to 10 px on a phone's Escape at half the Screen turn (412x730), and on a desktop's turn back from rest up to
466 px out, cut by the frame. Round 5 (g): at 1024x768 cards pass under "Back to the crossroads" at 0.59 to 0.8 during a
turn from rest to Print (6 frames) and in Video's chain (10 frames, worst 0.68), and at 2560x1300 a card lands under the
pill at full opacity near the end of `go,word:Video,word:Motion@f34`.

- **Inside the line:** a staying card is at 0.1 or less on any frame on which any part of its object, words or year
  label lies outside the inner dotted line (the frame inset by 6.5 px, as `gate-turn.mjs` reads it).
- **Clear of the controls:** no card (staying, arriving or leaving) above 0.1 has its object, words or year label under
  a control drawn above 0.1: the top-right Back button, the stepper's round Back and its pill, and the key.
- **How:** dim on the clock of the move, planned from the paths so the dimming starts in time and every step stays at
  0.09 a frame or less, and bring the card back to its end value by the turn's last frame. Where that cannot be done
  (the crossing comes too early or too late in the turn for the fade, or the card would blink: down and back up within
  a few frames), keep that card's path inside the line, or clear of the control, instead: a correction from its box,
  c and c2 at most 120 px, the travelling name's path untouched. List every case solved by a path change, with its
  frames and its film.
- At rest nothing changes: the rest layouts already keep cards inside the line and clear of the controls.

### 3.4 Quick steps along a road keep the bounds of a turn

`BRIEF.md` section 7: at 412x730, ArrowDown along Screen's road, Next 12 frames into that move and ArrowDown 12 frames after
it (`go,down,pill@f12,down@f12`) leave no card above 0.05 for 19 frames, and 7 frames with no move after the last
ArrowDown (on 18d as on 17g; E's checks do not judge moves along the road).

- Chained steps along a road (the pill, the round Back, Enter, the arrow keys along the road, the wheel, a swipe) keep
  the bounds of one step from rest at that size: no longer run with no card and no card word above 0.05 than one step
  from rest leaves (none at 412x730), at most one held frame after each input, every fade 0.09 a frame or less, c and c2
  at most 120 px, and the end equal to the same stop reached from rest (the star on its ring).
- A step started during a step starts from what is on screen, as a turn does (section 7, "Input during a turn"):
  positions from their current boxes, opacities from their present values.

### 3.5 Speed carried over

Round 4's agreement, section 3: a new turn whose path goes on in the same sense (the compass's old and new velocities
within 90 degrees of each other) starts at the old speed; a reversal starts from rest.

- "Velocity" is the compass's centre: the old one over the last frame before the input, the new one along the new path's
  start. Where the chart's angle also goes on turning the same way, its turn carries its angular speed the same way.
- T is still worked out on the paths as drawn, the carried speed included (c and c2 at most 120 px), and every rule of
  section 7 for input during a turn holds. The held count of E's check becomes 0 where the speed is carried.
- **Bound:** where the sense goes on, the compass's move on the new turn's first frame is within 15 percent (or 1 px,
  whichever is larger) of its move on the frame before the input; on a reversal it is no larger than on the first frame
  of the same turn made from rest.

### 3.6 A resize's long task, and the transient fault after a resize during a turn back

`BRIEF.md` section 10, "A resize pays it again": in the preview a resize's own layout is one task of up to 109 ms at
2560x1300 (profiled 163 ms of work there and 204 ms at 3440x1300). Budget: no task over 100 ms for a resize at any size,
by splitting the crossroads' layout across frames, while the frame is never emptied and never shows a pile, and every
state after a resize still equals a fresh load at that size.

Part 2's check 8: `p1-probe-remount.mjs` failed once on part 2 at 1440x900 with nothing held, in its "resize (cross
back)" step: 2 frames out of place, worst 218.9 px (part 1 had the same tag once at 412x730). Find the cause, say what it
was, and fix it.

### 3.7 The shared step control

The site's three pages (the journey map, Case studies, Work) are being joined into one site, and the step control is to
look and behave the same on all three. Work differs in four ways; part 3 makes it match, except where a recorded
decision of Work's review stands:

1. **The label's size.** Work's pill label is 12 px bold; the other two pages use 14 px bold and let a long label take two
   lines. Here: one size per window size, the largest of 14, 13 and 12 px at which every label the pill can show at that
   size (the crossroads' "Head ... for ..." labels, every stop's "Next: ..." and "Back to the crossroads" on every road,
   and the opened piece's labels) fits in two lines inside the pill, its letters still 8 px or more from the arrow. No
   label is ever cut (lesson 4). Measure each label once per width and size, and reuse the answer (section 10's budget).
   Expect 14 px on a desktop and 12 px on narrow phones (at 360 wide the text room is 152 px).
2. **Hover:** on a device that hovers, the pill's arrow moves 2 px along its own direction under the pointer (up for an
   up arrow), with a 0.2 s transition. Use the `translate` property for this alone, so that nothing a turn or a label
   change writes is ever transitioned (lesson 22).
3. **Press:** while pressed, the pill shrinks to 97 percent (`scale: .97`, the `scale` property, so no transform the
   page writes is replaced).
4. **The round Back** is as tall and as wide as the pill is tall: 46 px on a desktop, 48 px on Work's phones (it is 44
   now), on the chart and in the opened piece.

With reduced motion nothing in 2 and 3 moves. Unchanged, as recorded decisions of Work's review (`critique/decided-r2.md`,
item 4): on phones the pill is the window's width less 144 px and there are 8 px between the round Back and the pill;
on a desktop the pill is 328 px with 12 px to the round Back; the pill's distance from the bottom; the keyboard focus
ring. Put the four changes where one edit each can take them back out, since the joint review of the step control may
still change them.

## 4. Not in this part

Real pictures from Dan's originals, links for the header and the case studies, how YouTube videos play, any change to
the words. 375x553 and 360x560 (section 9) were looked at on part 2 and need no change. Do not deploy, publish or commit.

## 5. Checks

The rules of `PART2.md` section 5 hold: real input, the page's state only read, timing runs with nothing else running
(one browser at a time, part 2 and part 3 in turn), outputs under `/home/user/work-build/runs/p3/out/`, and in the report
each check's command, its result and its comparison with part 2, with every failure tag a run printed and whether part 2
has it too. Each new check for an item runs on part 2 (8795) first and must catch the fault there: say so.

1. **Basics**, as part 2's check 1, on 8791.
2. **The gate** on 8791, all four stages (layout, input, turn, open), and `sweep-cross.sh` and `sweep-phones.sh`: no failure
   and no failing size that part 2's outputs lack. The turn stage's stepped run (`gate-turn.mjs --clock`) may differ from
   part 2 only by the opacities of 3.2 and 3.3: report every changed cell.
3. **Chains, with dumps** (`chain-step.mjs --dump <dir> --dumpall --f5 gate/director/B-p17g.json`), on part 2 first,
   then on 8791:
   - `road-chains.sh` at the nine sizes 1440x900, 1920x950, 2560x1300, 3440x1300, 1024x768, 768x1024, 412x730, 844x390
     and 390x844;
   - `chain-battery.sh` at 1440x900, 412x730 and 2560x1300 on Screen, and at 1440x900 on Print;
   - E's check (`gate/r4/e-check.mjs`) at 1440x900, 412x730, 844x390, 1920x950 and 2560x1300 on Print and Screen;
   - the chains of 3.1 to 3.4 named in section 3 at the sizes named there, plus `go,word:Video,word:Motion@f34` at
     2560x1300 and 1024x768, and the turn back from rest (`go,esc`) at 1440x900, 2560x1300 and 412x730.
   Over the dumps: `overlap.py` ENVELOPE 0 and FADES BACK 0; and new readers, each run on part 2's dumps first:
   - `p3-label.py` (3.1): the longest run of frames with the pill's label under 0.1, per chain: 8 at most;
   - `p3-ghost.py` (3.2): frames on which an arriving card above 0.05 overlaps another arriving card above 0.05, heading
     text above 0.1 or a compass word above 0.1, or lies outside the inner line: 0;
   - `p3-stay.py` (3.3, from `staytrace.py`): frames on which a staying card above 0.1 lies outside the inner line: 0;
   - `p3-under.py` (3.3): frames on which a card above 0.1 lies under a control drawn above 0.1: 0;
   - `p3-steps.py` (3.4): the longest run with no card and no card word above 0.05, and the held frames, in moves along
     the road, against one step from rest at that size;
   - `p3-speed.py` (3.5): per input made during a turn, the sense (carried or reversed) and the compass's move on the
     frame before the input and on the new turn's first two frames, against 3.5's bound.
   Every chain still passes `chain-step.mjs`'s own verdict (c, c2, fades, held, end).
4. **Quick steps (3.4):** at 412x730, 390x844 and 360x640 touch: `go,down,pill@f12,down@f12`, `go,down,down@f6,down@f6`,
   `go,wheel,wheel@f8,wheel@f8`, `go,pill,round@f10,pill@f10`; at 1440x900 and 1920x950: `go,pill,pill@f12,pill@f12`,
   `go,next,next@f6,next@f6`, `go,wheel,wheel@f8,wheel@f8`. On Screen and on Print.
5. **Timing, on a quiet machine**, part 2 and part 3 in turn: `press-d.mjs` and `back-d.mjs` at 1440x900, 412x730,
   1920x950 and 2560x1300 (5 presses a cell), `mid-gap.mjs` at 2560x1300 (esc50 and sign10, 5 runs): medians no worse than
   part 2's by more than 8 ms; `idle-lt.mjs`: no idle plan piece over 50 ms.
6. **A resize (3.6):** `loaf-rs.mjs` and `idle-lt.mjs` at 1440x900, 1920x950, 2560x1300 and 3440x1300, 5 runs each, quiet:
   no task over 100 ms in the "resize" and "again" windows on part 3 (part 2's values beside them); `prof-rs.mjs` once per
   size for where the time goes; `cross-return.mjs --resize` at its 50 sizes, part 2 against part 3: no state differs;
   `p1-probe-remount.mjs` (or a `p3-` copy) at 1440x900 and 412x730, holds 0 and 1500, each 10 times: FAILS 0, and no
   empty frame and no pile in any.
7. **The first second:** `w15-check.sh` stages `arrive`, `requests` and `waiting` on 8791, and `probe-longtask.mjs`, 5 loads at
   1440x900 and at 412x730, part 2 and part 3 in turn: no failure that part 2 lacks; medians no worse than part 2's by more
   than 10 ms.
8. **Focus and addresses:** `gate/r4/f-check.mjs` at 1440x900, 412x730 and 844x390; `tools/p2-history.mjs` at 1440x900
   and 412x730: FAILS 0.
9. **The step control (3.7):** a `p3-stepper.mjs` at 360x640, 390x844, 412x730, 844x390, 1024x768, 1440x900 and 1920x950:
   the label size chosen at each size, every label at every stop of every road, at the crossroads and in 61 opened pieces
   checked for two lines at most and no cut text (`scrollWidth`, `scrollHeight` against the pill's box) and 8 px from the
   arrow; the round Back's size; the arrow's 2 px under the pointer and the 97 percent press, read from computed styles
   with real pointer input; none of that with reduced motion. Then the too-low sweep of part 2's check 9 at widths 412,
   844 and 1280, heights 240 to 300 every 4 px, crossroads and Print: say where the switch now falls.
10. **Films for the director**, with sheets (`sheet.py`), in `runs/p3/films/`, part 2 and part 3 side by side where the
    tools allow: the chain of 3.1 at 1440x900 and 412x730; `go,down,down@f28,down@f28` on Screen at 2560x1300 and
    3440x1300 to the end of the turn (as `film-tail.sh`); Escape at 50 percent of the Screen turn at 412x730; the turn
    back from rest at 1440x900; Video's chain and the turn from rest to Print at 1024x768; `go,down,pill@f12,down@f12`
    at 412x730; `go,word:Video,word:Motion@f20` at 1440x900. Look at them yourself before you write the report, and say
    what you saw.
11. **Pictures for the director**, at device scale 1, in `runs/p3/shots/`: the stepper at rest at 1440x900, 412x730 and
    360x640 (on a road at its first stop, with the longest "Next" label there is at that size), part 2 and part 3.

## 6. Report

Rename part 2's `BUILD.md` to `BUILD-p2.md`, unchanged, and write a new `BUILD.md` for part 3: the files changed and why;
every item of section 3, the mechanism you chose and any case solved by a path change; every check's command and result
with its comparison with part 2; failures; questions. Plain ASCII punctuation. Then end with a short final message: what
was done, what failed, what was left out.

## 7. Rules for this run

- No git commands. No installs. No network access but the local servers on 127.0.0.1. Playwright and Chromium are
  installed (`require('playwright')` works from any folder; never run `playwright install`).
- Start a server apart from the commands you wait on (a server piped into `tail` never returns).
- Check free disk with `df -h /` before a long job; under 2 GB free, stop and report. Delete your own scratch films and
  dumps that the report does not cite once you have read them.
- If a rule stops you, leave that piece out and say so. Do not get round it.
- Time: aim to be done in 180 minutes, and stop at 220 whatever is left. Do the work in the order 3.7, 3.6, 3.1, 3.4, 3.5,
  3.2, 3.3 (the smaller items first, so that each later one is measured on top of them), each with its part 2 baseline
  first, then the checks in the order of section 5; say which did not run.
- Write a short progress note to `/home/user/work-build/runs/p3/progress.md` when you start and after each item of
  section 3 and each check of section 5 (the time from `date -u`, what is done, what is next).
