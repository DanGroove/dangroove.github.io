# Work page, part 1: the real page's prototype, ported from the reviewed preview

Read `BRIEF.md` in this folder first: it is the build brief, and its sections 1 to 13 are the rules for the whole
page. This part does the first piece of it. Where this file and `BRIEF.md` disagree, this file is right for part 1.
Where either disagrees with the preview's source, stop and say so in your report instead of guessing.

## 1. What this part builds

A static prototype of the Work page ("Four winds") in `design/work/`, ported from the preview that went through the
critique loop (its last build, part 18d). **Port it; do not redesign it.** Every size, timing, drawing, layout rule
and behaviour stays as the preview has it, at every window size, except the changes in section 3. The preview passed
two reviewers at 95 or more in every category; the measure of this part is that every check it passed still passes,
plus the new items.

## 2. Where things are

Read only:
- The preview's source as reviewed: `/home/user/work-build/ref18d/source/build-2/` (`kit/`, `concepts/winds/`,
  `tools/`; `kit/KIT.md` explains the kit), its data `/home/user/work-build/ref18d/source/data/work-2.json`, its
  older briefs `/home/user/work-build/ref18d/source/briefs/`.
- The preview as packed and reviewed: `/home/user/work-build/ref18d/open-me.html` with `media/` beside it, served at
  **http://127.0.0.1:8790/open-me.html** (a server is already running; do not stop it). This is "18d" below.
- Pictures and clips for the prototype: `/home/user/work-build/ref18d/media/` (`index.json` has each picture's width
  and height). These are private preview copies: they never go into the repository.
- The critique record: `/home/user/work-build/critique/` (`AGREEMENT-r1.md` to `AGREEMENT-r4.md`, `decided-r2.md`,
  `BRIEF-r5.md`, the round 5 verdicts, `record.md`, and `diff-p18d-against-p17g.txt`, which shows how part 18d moved
  the rays' fade onto the turn's clock).
- The checks: `/home/user/work-build/gate/` (the director's gate: `gate-all.sh`, `gate.mjs`, `gate-turn.mjs`,
  `gate-open.mjs`, `gate-input.mjs`, the `probe-*.mjs` first-load probes and `w15-check.sh`), `gate/r4/` (`e-check.mjs`,
  `f-check.mjs`, `cross-return.mjs`, `press-d.mjs`, `mid-gap.mjs`, ...) and `gate/director/` (`chain-step.mjs`,
  `chain-battery.sh`, `road-chains.sh`, `rays-rt.mjs`). Their paths already point at this container.
- 18d's results on the gate (layout and input at the eleven sizes, the turn, the opened piece):
  `/home/user/work-build/out/base18d/`. Compare against these instead of running 18d through them again.
- The font: `/home/user/dangroove.github.io/public/holding/fonts/outfit-latin-wght-normal.woff2`.

You may write only:
- `/home/user/dangroove.github.io/design/work/` (except `BRIEF.md` and `PART1.md`, which you must not edit);
- `/home/user/work-build/runs/p1/` (your outputs, logs, films, pictures, scratch copies);
- new files named `p1-*` in `/home/user/work-build/gate/` (never edit a file that is already there; copy it to a
  `p1-` name and change the copy).

## 3. The work

### 3.1 The folder

```
design/work/
  BRIEF.md     the build brief (read only)
  PART1.md     this file (read only)
  BUILD.md     your report (section 6)
  .gitignore   dist/ (already there)
  data.json    every fact, date, colour, label and line of copy (3.3)
  shell.html   the page's markup
  css/         the kit's styles this page uses, and the chart's
  src/         the kit's scripts this page uses, the chart, and the page's start-up and addresses
  tools/       pack.mjs, serve.mjs, and the checks you add
  dist/        packed output, ignored by git (3.7)
```

Split files as you see fit inside `css/`, `src/` and `tools/`. Keep code that does not change as the preview has it,
so a diff against the preview's source shows only what this part changed.

### 3.2 Only Four winds, and no preview strip

- Remove Sift and Layers with everything in the kit that only they use, the "Preview only" strip (`#pv`), the About
  panel (`#pv-note`) and its draft switch, the tab routing in `kit/shell.js`, and `kit/demo.js`. Keep everything Four
  winds and the opened piece use.
- The page's section fills the window: no strip above it (`--pv-h` goes, or is 0 everywhere). The header and the
  chart's frame stand as in the preview, measured from the top of the window: the frame is 54 px taller than the
  preview's at windows 720 px wide or more and 50 px taller under that. A phone on its side (a landscape window 420 px
  tall or less) already had no strip, so nothing changes there.
- Do not re-tune anything to the taller frame. The layout is made by rules (sections 6 to 9 of `BRIEF.md`); where a
  rule now gives a different result because the frame is taller (more cards on a road, a window that was laid out
  low becoming upright), that is the point. Every view must still show what `BRIEF.md` says it shows: every road its
  first card wherever one can stand, both side roads a card in an upright frame, every rule of the 8 px gap.
- Keep the stand-in header (the mark, Journey, Case studies, Work, with Work current) with its links inert.

### 3.3 One data file

- `data.json` holds: the preview's `work-2.json` content unchanged (41 jobs, 61 parts, the three corrections of the
  review kept); `tokens` (the kit's `tokens.json`, with each client's chip colours in one place only); and `words`:
  every word the page shows or gives a screen reader, keyed, with placeholders for numbers and names. That covers the
  title and subtitle, the signposts' counts and kinds (singular and plural for each object kind, "and more"), the
  "+N more" marks, the key, every pill label ("Head north for Print" and the other three, "Next: ...", "Back to the
  crossroads"), the round Back's and every button's accessible names, the opened piece's words (Look closer, See the
  case study, Same job, other roads, the page labels such as "2 · 3 of 12" and "The first 8 of 12 pages", the
  YouTube line and "Watch it on YouTube" with the watch address's base, Still to come, the stand-in lines "On the live
  site this opens the case study." and "On the live site this goes to that page."), the header's words, and the
  document's title for each view (3.5).
- Every sentence is a draft (`BRIEF.md` section 11): keep the draft flags in the data.
- No copy and no colour literal anywhere outside `data.json`: the pack writes the tokens as CSS custom properties,
  and scripts read words from the data. Numbers for sizes and timings stay in the code as in the preview.
  `transparent`, `currentColor` and `inherit` are not colour literals.
- Counts, kinds lines and year marks stay computed from the data, never typed.
- After writing `data.json`, compare every string in it with `work-2.json` and the preview's source: none may differ
  in a single character (a run once turned a non-ASCII letter into "?"). Say in the report that you did.

### 3.4 Draft marks only in a review mode

The dotted underline on draft words (class `d`) shows only in review mode: when the page's address has `?review`
(for example `open-me.html?review#print`), or when the pack was run with `--review`, which bakes review mode in.
Otherwise there is no underline. Review mode stays on through every change of address.

### 3.5 Addresses: one per view, and the browser's Back goes back one view

This was agreed by both reviewers as a requirement for the real page (`AGREEMENT-r1.md`, section E; `BRIEF.md`
section 3). The preview had one address, `#winds`.

**The views and their addresses** (in the hash; the page's path and query stay as they are):
- the crossroads: no hash;
- a road: `#print`, `#video`, `#motion` or `#screen` (the craft's name from the data, in lower case);
- an opened piece: `#<road>/<part id>`, for example `#print/324dundas-1`, where the road is that part's craft.

**History.**
- A move outward pushes one entry: from the crossroads to a road (by any control or key that picks a road), and from
  a road to an opened piece.
- Everything else replaces the current entry or leaves it as it is: walking along a road (the address does not
  change), changing from one road to another without going back to the crossroads (the arrow keys across a road, a
  compass word on a road, and any other control that does that), Next and Back inside the opened piece, a road chosen
  under "Same job, other roads", and a new target chosen during a turn.
- A move inward made with the page's own controls (Escape, "Back to the crossroads" at the top right, the pill at a
  road's last stop, the round Back where it leads to the crossroads, the opened piece's close button and its own
  "Back to the crossroads"): when the current entry was pushed by this page for the view being left, go back in the
  browser's history, so that the list never grows; otherwise replace the entry. So the browser's Back always goes up
  one level: from a piece to its road, from a road to the crossroads, from the crossroads to wherever the visitor
  was before the page.
- The browser's Back and Forward make the same moves as the page's controls, with the same motion, timing and focus:
  Back from an opened piece closes it as its close button does; Back from a road turns back to the crossroads as
  Escape does (focus as `BRIEF.md` section 7); Forward to a road turns to it as its signpost does; Forward to a piece
  opens it as its card does. A history move that arrives during a turn is an input during a turn (`BRIEF.md`
  section 7, "Input during a turn"). A history move to the view already shown, or to the view a running turn is
  already heading for, does nothing.
- Keep the road's stop in focus in the history entry's state, not in the address, so that Back from a piece returns
  to the road at that stop, and Forward to a road returns to the stop it had.

**Loading an address.**
- A load or a reload with an address shows that view at once: the chart is seated in that view before anything in
  the frame is drawn (`BRIEF.md` section 10: the frame stays empty until the first seating, then everything stands in
  its place), and no turn plays. On a road the star rests at the road's start.
- For a piece: the road behind it is seated with the star on that part's stop, then the piece is shown open with no
  flight (there is no card to fly from), and its object waits for its picture and fades in as section 10 says.
  Closing it (its close button, Escape, the browser's Back) leaves the road at that stop and replaces the address
  with the road's.
- An address that names no view (`#winds`, an unknown road, a part id that does not exist) is replaced by the
  crossroads' (no hash), with no new entry. A part id under the wrong road is replaced by that part's own road.
  Because `#winds` loads the crossroads, the gate's scripts, which all open `base + '#winds'`, run unchanged.
- The first view's pictures (section 10, "The first view comes in together") are those of the view loaded.

**Also.** A resize keeps the view, its address and the stop in focus (`BRIEF.md` lesson 16). Reduced motion keeps the
same addresses and history; the changes are instant. The document's title names the view (words from the data).

### 3.6 The compass's fade: fault (c), which the real page must not have

`BRIEF.md` section 7, "Left for the build", item (c). Dan accepted it for the build on 2026-12-03 instead of a sixth
round on the preview, on the condition that the real page does not have it.

- On an upright phone, Back pressed during a move along the road cuts short the 0.3 s CSS opacity transition of the
  compass, its four words and the road lines (`.w-compass`, `.w-point`, `.w-road-line`): in real time the road lines
  step 0.224 in one 16.7 ms frame (18d, 3 of 3 runs), and once the compass stepped from 1.00 to 0.34.
- Do what part 18d did for the rays (`.w-rhumb`, see `diff-p18d-against-p17g.txt`): no CSS transition on any of these,
  and every fade of the compass, its words, its rays and the road lines runs on the clock of the turn or of the move
  along the road that causes it, including a fade that starts at rest, so that a turn started during it picks each
  one up at its present value. The rule is `BRIEF.md` section 7, "What leaves with the compass fades on the clock of
  the move": out over the first 40 percent of a turn, back in over the last 40 percent of the turn back reaching 1 on
  its last frame, every step 0.09 a frame or less, and under 0.5 inert (no tap, click or Tab reaches them).
- In a move along the road (no turn), keep the timing the preview's 0.3 s fade gave as nearly as the move's clock
  allows, and say in the report what you chose.

### 3.7 Pack and serve

- `node design/work/tools/pack.mjs --media <folder> [--review] [--out <folder>]` reads `data.json`, `shell.html`,
  `css/`, `src/` and the font, and writes into `design/work/dist/` (or `--out`): `open-me.html`, the whole page as one
  file (font, styles, data and scripts inline), and `work.html`, the same page as a body fragment for a preview, with
  its own `<title>`. It copies every picture and clip the data names from `<folder>` into `dist/media/`, and stops
  with their names if any is missing. The page asks for nothing but its own `media/` files.
- `node design/work/tools/serve.mjs --dist <folder> --port <n>` serves a dist folder with byte ranges and no cache,
  `/` being `open-me.html` (the preview's `serve.mjs`, adapted).
- For this part: `--media /home/user/work-build/ref18d/media`. Serve your build on **port 8791** and leave it running.

### 3.8 What must stay the same, so the reviewed checks still run

- `window.WK` with `ready`, `idle()`, `pending`, `opened`, `part()`, `job()`, `parts`, `jobs` and `data`, and the hooks
  the probes use; the root `.c-winds` with `data-moving`, `data-turn-ms` and the class `w-turning`.
- Every class name and data attribute of the preview's Four winds and of the opened piece (`.w-frame`, `.w-card` with
  `data-road`, `data-index` and `data-part`, `.w-sign`, `.w-point`, `.w-point-word`, `.w-compass`, `.w-heading`,
  `.w-back`, `.w-key`, `.w-more`, `.w-year`, `.w-ring`, `.w-spur`, `.w-star`, `.wk-stepper`, `.wk-next`,
  `.wk-next-label`, `.wk-back`, `.wk-open`, `.wk-object`, `.wk-title-card`, and the rest). If one has to change, keep
  the old name too and say so.

## 4. Not in this part

Later parts will do these; leave them as the preview has them: pictures made for the cards and the full-size file
asked for only when a piece opens (section 10); the notes (a), (e), (f), (g), quick steps along a road on a phone, the
speed carried over, and the resize's long task (d) in section 7; the kit's opened-piece items at the end of section
15; a message for windows too low for the chart; real stills, real links, the real site header; site media made from
Dan's originals.

## 5. Checks

Every check uses real input (clicks, taps, keys, the wheel, drags); the page's state is only read. Run the timing
checks with nothing else running. Put every output under `/home/user/work-build/runs/p1/out/`. In the report, give
each check's command, its result, and the comparison with 18d; list every failure tag a run printed
(`grep -o "\[[A-Z][^]]*\]"` over the outputs and every `FAIL` line), and say for each one whether 18d has it too.

1. **Basics.** `node --check` on every script; pack; open your build at 1440x900 and at 412x730 (touch): no page error
   and no console error. Search `dist/open-me.html`: no mention of AI as a word, Claude, Codex, OpenAI, GPT, "generated"
   or Midjourney; no web address but the YouTube watch base from the data; no ellipsis and no line clamp.
2. **The gate**, from `/home/user/work-build/gate`:
   `SRC=/home/user/dangroove.github.io/design/work/src,/home/user/dangroove.github.io/design/work/css bash gate-all.sh http://127.0.0.1:8791/open-me.html /home/user/work-build/runs/p1/out/gate layout input turn open`.
   No failure that 18d's outputs in `/home/user/work-build/out/base18d/` do not have. At each of the eleven sizes and on
   each road, where your build and 18d lay the frame out the same way (upright or low), your crossroads shows at least
   as many cards as 18d's; where the taller frame changes the layout, say so and show that the new layout meets
   section 9.
3. **The compass's fade.** Copy `gate/director/rays-rt.mjs` to `gate/p1-fades-rt.mjs` and give it a mode that reads the
   compass, its words, the road lines and the rays, and reports the fastest fade of each per 16.7 ms frame. At 412x730
   touch, `--runs 3 --chain "word:Screen,rest,pill,ms:145,back"` on 18d and on your build: every fastest fade on your
   build is 0.09 or less in all three runs. Then `gate/director/chain-step.mjs` at 412x730 on the chains
   `go,next,esc@30,next@30` and `go,pill,back@30` on Screen and Print, in a `p1-` copy whose verdict judges the compass,
   its words and the road lines in every frame (the original leaves CSS-faded frames out): no fade over 0.095 a frame.
   Also show that none of the four classes has an opacity transition in its computed style.
4. **Input during a turn**: `gate/r4/e-check.mjs` at 1440x900 and 412x730 on Print and Screen, and
   `gate/director/road-chains.sh` at 1440x900 and 412x730, on your build: no failure that 18d does not have.
5. **Focus**: `gate/r4/f-check.mjs` at 1440x900 and 412x730 on your build: the same.
6. **The first second** (`BRIEF.md` section 10), with `BASE=http://127.0.0.1:8791/open-me.html OUT=/home/user/work-build/runs/p1/out/w15`
   and `w15-check.sh` stages `arrive`, `requests` and `waiting`; and `probe-remount.mjs` in a `p1-` copy without the
   steps that switch to Sift and Layers (they no longer exist), keeping the window changes. FAILS 0, or only what 18d
   shows on the same runs.

For checks 4 to 6 the director is running 18d through the same commands while you build: its outputs land in
`/home/user/work-build/out/base18d/` (`e-<size>.txt`, `chains/road-<size>.txt`, `f/f-<size>.txt`, `w15/` and
`w15-*.log`; `run.log` says `end2` when all are written). Compare against those; run 18d yourself only for checks 3
and 9.
7. **Addresses**: a new check `tools/p1-history.mjs` (keep it in the repository; it runs against any base address)
   that tests 3.5 with real input at 1440x900 and 412x730 touch: the history list after each kind of move (outward,
   inward by each control, road to road, walking, steps inside the piece); Back and Forward through crossroads, road
   and piece, each making the same move as the matching control (read `data-moving`, `WK.opened` and the boxes frame by
   frame); a Back at 30 and 60 percent of a turn out behaving as Escape does there; loads of `#screen`,
   `#print/<a print part id>`, `#video/<a print part id>`, `#winds`, `#nope` and `#print/nope` (the address after the
   load, the view shown, no turn played: the compass stands where it rests from the first frame that shows it, and no
   frame shows the chart unseated); a reload on a piece; reduced motion. Print one line per case and `FAILS n`.
8. **Low windows.** Which layout 375x553, 360x560, 1366x657 and 1280x585 get, with the counts per road, and where the
   switch between upright and low now falls at 1280 px wide (18d: between 704 and 703 px tall). Pictures of the
   crossroads and of a road's start at 375x553 and 1280x585.
9. **The longest task of a load**: `gate/probe-longtask.mjs`, 5 loads at 1440x900 and 5 at 412x730, on each build, one
   browser at a time with nothing else running. Report the medians; yours must not be worse than 18d's by more than
   10 ms at either size.
10. **Pictures for the director**, at device scale 1: the crossroads, a road with a few steps taken, and an opened piece
    at 1920x950 and 412x730, and the crossroads at 844x390, in `/home/user/work-build/runs/p1/shots/`.

## 6. Report

Write `design/work/BUILD.md`: the files and what each holds; how to pack, serve and run the checks; every change
against the preview, item by item from section 3; every check's command and result with the comparison against 18d;
anything you left out and why; questions. Plain ASCII punctuation. Then end with a short final message: what was done,
what failed, what was left out.

## 7. Rules for this run

- No git commands. No installs. No network access but the local servers on 127.0.0.1. Playwright and Chromium are
  installed (`require('playwright')` works from any folder; never run `playwright install`).
- Start a server apart from the commands you wait on (a server piped into `tail` never returns).
- Check free disk with `df -h /` before a long job; under 2 GB free, stop and report.
- If a rule stops you, leave that piece out and say so. Do not get round it.
- Time: aim to be done in 90 minutes, and stop at 120 whatever is left. Do 3.1 to 3.5 first, then 3.6, then the
  checks in the order of section 5; say which did not run.
- Write a short progress note to `/home/user/work-build/runs/p1/progress.md` when you start and after each item of
  section 3 and each check of section 5 (time, what is done, what is next).
