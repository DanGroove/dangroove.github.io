# Work page, part 2: the crossroads' card size, pictures made for the cards, the opened piece's leftovers, and windows too low

Read first, in this folder: `BRIEF.md` (the rules for the whole page), `PART1.md` (what part 1 did, and the paths in its
section 2, which still hold) and `BUILD.md` (part 1's report). Where this file and those disagree, this file is right
for part 2. Where any of them disagrees with the reviewed preview's source, stop and say so in your report instead of
guessing.

## 1. What this part builds

Five items on top of part 1 (section 3). Everything else stays as part 1 has it, and every check part 1 passed must
still pass.

- 3.1 The crossroads' cards keep the reviewed preview's size, so the taller frame adds cards instead of growing them.
- 3.2 Part 1's two questions, answered.
- 3.3 The opened piece: the four items the review left for the build (`BRIEF.md` section 15, end).
- 3.4 A message for windows too low for the chart (`BRIEF.md` section 9, limits).
- 3.5 Pictures made for the cards, and a piece's full-size file asked for only when it opens or is about to
  (`BRIEF.md` section 10, "A card's picture is made for the card").

## 2. Where things are

- Part 1's build, packed, is kept at `/home/user/work-build/p1dist/` and served at
  **http://127.0.0.1:8794/open-me.html** ("part 1" below). 18d is still at http://127.0.0.1:8790/open-me.html. Do not
  stop either server.
- Part 1's outputs: `/home/user/work-build/runs/p1/out/` and its pictures in `/home/user/work-build/runs/p1/shots/`.
  Compare against these instead of running part 1 again, except where a check below says to run part 1.
- The critique record for section 3.3: `/home/user/work-build/critique/` (`r3-integrity-debate.md`,
  `r3-visual-debate.md`, `r3-integrity-signoff.md`, `BRIEF-r4.md`, `r4-integrity-verdict.md`, `r4-visual-debate.md`).
- Your build with the preview's media stays at **http://127.0.0.1:8791/open-me.html** (the running server serves
  `design/work/dist/`; restart it with `node tools/serve.mjs --dist dist --port 8791` from `design/work/` if needed).
  The test build of section 3.5 goes on **port 8793**.

You may write only:
- `/home/user/dangroove.github.io/design/work/` (except `BRIEF.md`, `PART1.md` and `PART2.md`, which you must not edit);
- `/home/user/work-build/runs/p2/` (your outputs, logs, films, pictures, test media, scratch copies);
- new files named `p2-*` in `/home/user/work-build/gate/` (never edit a file that is already there, including the
  `p1-` files: copy to a `p2-` name and change the copy).

## 3. The work

### 3.1 The crossroads' cards keep the preview's size

Part 1 found (`BUILD.md`, check 2) that the crossroads' scale, `ck=clamp(Math.min(fw/1500,fh/900),.45,.8)` in
`winds.js`, grows with the taller frame, so at 1440x900 and 1280x720 a side road shows one card fewer than 18d. The
answer to part 1's first question is yes: change it.

- At the crossroads, a card is drawn at the size 18d drew it in the same window. Work the scale out from the frame
  height the preview had in that window: 54 px less where the preview had its strip (a window 720 px wide or more and
  more than 420 px tall), unchanged where it had none. The extra room then adds cards.
- Change nothing else: the cards' size on the roads, the choice between upright and low, the phones' and the low
  layout's sizes, and every placement rule stay as part 1 has them.
- Required: at each of the eleven sizes of `BRIEF.md` section 14, wherever 18d and your build lay the window out the
  same way, every crossroads card's object box has 18d's width and height within 0.5 px, and every road shows at least
  as many cards as 18d's. Report the counts as part 1's table does, plus 1366x657 and 1280x650 (part 1 shows 1/7/0/5
  and 1/6/0/4 there; 18d shows the same at 1366x711 and 1280x704, the same frame height, so a Motion road with no card
  there is the reviewed result, not a fault).

### 3.2 Part 1's two questions

- **Count floors:** answered in 3.1.
- **The browser's Back after a direct load of a road or a piece:** keep the browser's own behaviour. Back leaves the
  page, to wherever the visitor was before it. Do not seed parent entries (Chrome would skip entries pushed without a
  user's gesture anyway). The page's own controls on a directly loaded piece still go to its road, replacing the
  entry, as now. Change the address check so that this case expects the browser's behaviour (copy
  `tools/p1-history.mjs` to `tools/p2-history.mjs` and change the copy; keep the old one), and say so in the report.

### 3.3 The opened piece: the four items left from the review

1. **A phone on its side** (a landscape window 420 px tall or less): the opened piece is one scrolling page, as on an
   upright phone (`BRIEF.md` lesson 14). Keep the stage and the words side by side as now. Make the opened piece's layer
   the only thing that scrolls, with the stage staying in view while the words scroll past it. No box inside the layer
   scrolls (the long web page's own screen excepted, as on an upright phone).
2. **Tab at a phone on its side** reaches every control of the opened piece in order, the stepper's two included, and
   Shift+Tab the same in reverse (round 3, the integrity reviewer's finding 2; round 4, finding 2).
3. **Focus when the opened piece's own pill closes it.** When the opened piece's pill ("Back to the crossroads", at the
   end of its list) starts the close, focus moves to the chart's pill in that same frame (the chart stops being inert
   for it), so focus never sits on the fading pill and an Enter goes to the chart (round 3, F, as amended in
   `r3-integrity-signoff.md`). The other ways of closing keep the reviewed focus rules (`BRIEF.md` sections 7 and 10,
   and the gate's `f-check.mjs`).
4. **A fade over a fade.** A picture that lands while its card or its piece is itself fading in: the two fades together
   step 0.09 a frame or less (the kit steps 0.109; round 4, finding 1, described in `BRIEF-r4.md`). The same holds for
   the new fade of section 3.5.

### 3.4 A message for windows too low for the chart

`BRIEF.md` section 9: a window under about 258 px tall is too low for the chart; say so on the page rather than draw a
broken one.

- Decide by measured room, never by a window size (lesson 2): the message shows exactly where the chart cannot meet its
  own rules (the low layout's: the compass whole, the 8 px rule, each road's first card wherever one can stand, the
  stepper's pill whole), for the crossroads and the roads together, and the chart shows wherever it can.
- The message: the header and the chart's frame (its lines and knots) stay. Inside the frame, centred, two lines from
  `data.json`'s words, both drafts with draft flags: "The chart needs a taller window." and "Make this window taller,
  or turn your phone upright." The first in the title's style at the largest size from 18 px down to 15 px that fits,
  the second at 13 px in Dim; the 8 px rule holds. No stepper, key, compass, road, ring or card shows, and nothing in
  the frame takes focus. The page keeps its one `h1`.
- The view, its address and the stop in focus are kept. History moves while the message shows change the view with no
  motion. When the window grows enough, the chart comes in seated in the current view under the first-seating rules of
  section 10 (nothing drawn before it is seated; that view's pictures come in together, capped at 800 ms); when the
  window shrinks again, the message replaces the chart at once. An opened piece stays open and works; closed in this
  state, it goes without a flight.
- `WK.ready` resolves, and `WK.idle()` settles, while the message shows.

### 3.5 Pictures made for the cards, and the full-size file only when a piece opens

`BRIEF.md` section 10, "A card's picture is made for the card": new work that the preview never did and the reviewers
have not seen. Read the whole of section 10 again first; every rule in it holds for both files below.

**The rule about labelled files comes first.** Every picture and clip in `/home/user/work-build/ref18d/media/` carries
a Content Credential (a C2PA manifest; the bytes contain `c2pa`). Dan's rule (`BRIEF.md` section 12): a labelled file is
never stripped or re-encoded to drop its label, and so nothing may be made from one, not even for a private preview.
Card files will be made from Dan's originals later. So the build must work with card files when it is given them, and
exactly as part 1 does when it has none: then a card's file is the full file, one file asked for once.

**The files.**
- A card file is the picture with its long side 292 px (twice the largest long side a card is ever drawn at, 146 px),
  at the same proportions, as WebP at quality 82. A picture whose long side is 292 px or less is its own card file.
  In the packed output: `media/card/<name>.webp`.
- `pack.mjs` gets `--cards <folder>`: take card files from a folder, same names as the pictures; check each one's
  proportions against the full file's (within 1 px on the short side) and stop with the names of any missing or wrong.
- `pack.mjs` gets `--make-cards`: make the card files from `--media` with what is installed (ImageMagick `convert`,
  `ffmpeg` or Python PIL; no installs). It reads every source file first and, if any carries a Content Credential (the
  bytes contain `c2pa`), stops and names them, writing nothing.
- With neither option there are no card files: the private preview mode.
- The pack writes which pictures have card files into the packed page. `data.json` stays the same whichever media the
  pack is given.

**Which file where.**
- On the chart (the crossroads and the roads, upright and low) and in the opened piece's gallery thumbnails: the card
  file.
- In the opened piece's stage (a single picture, the reading sheets of the flyers and the booklet, a device's screen, a
  long web page), in Look closer and in a page turn: the full file. Until it has decoded, the card file stands in,
  drawn at the full file's place and size; then the full file fades in over it: opacity only, linear, 250 ms, at once
  with reduced motion, and with any fade it combines with, no step over 0.09 a frame. The stage is never empty and
  never shows a sheet, screen or paper without its picture, in any frame of opening, stepping, a thumbnail press, Look
  closer or a page turn.
- The flight from a card to the stage, and back, flies what the card shows.
- Everything that draws a picture uses the best file already decoded for it, never an undecoded file. Once the full
  file has decoded, the card file is not shown scaled up in its place.

**When each file is asked for.**
- Card files: as section 10 says for pictures now: the first view's at once with `fetchpriority="high"`, every other
  one low, and only after the first view has its pictures, the 800 ms cap, or a press.
- A piece's full files: when it opens (high), or when it is about to (low): its card under the pointer, its card with
  keyboard focus, the road's stop in focus once a move has come to rest there, and the piece after the open one in
  the opened piece's list (asked once the open piece's own full file has arrived). In the opened piece, the full files
  of the view shown (high) and of the next view (low), as the preview preloads the next view now. Nothing else asks
  for a full file: not a load, a turn, a walk through stops, the 800 ms cap or `WK.idle()`.
- A direct load of a piece asks for its card files and its full files at once, high; the stage's object fades in with
  the first file to decode, and the full file fades over the card file if the card file came first.
- Section 10's other rules hold for both kinds: a failed file counts as arrived and holds nothing back (a failed full
  file leaves the card file standing); a file neither loaded nor failed 4 s after it was asked for is stalled; `WK.idle()`
  waits for every file asked for that has not stalled; `WK.pending` lists both kinds, each by its path under `media/`.

**Test media.** To check this without labelled files, make a test set in `/home/user/work-build/runs/p2/testmedia/`,
drawn from scratch, never from the preview's files: for every picture the data names, a full file at the data's width
and height, flat, marked with its name and the word FULL on a colour of its own; and a card file at 292 px on the long
side, marked CARD on another colour, so that a film shows which file is on screen at any size. Copy the four clips
unchanged from the preview's media (never re-encode them). Pack the set with `--cards` into
`/home/user/work-build/runs/p2/dist-test/` and serve it on port 8793. Separately, show that `--make-cards` makes card
files of the right sizes from the test set's full files (into a scratch folder), and that it refuses the preview's
media.

**The preview Dan sees** keeps the preview's media and no card files (`--media /home/user/work-build/ref18d/media`, no
card option): it looks and behaves as part 1 does, apart from 3.1, 3.3 and 3.4.

## 4. Not in this part

Part 3 will do the notes (a), (e), (f), (g) of `BRIEF.md` section 7, quick steps along a road on a phone, the speed
carried over, the resize's long task (d), part 1's transient first remount failure and its 103 ms load sample. Later:
real stills, real links, the real site header, site media made from Dan's originals.

## 5. Checks

The rules of `PART1.md` section 5 hold: real input (clicks, taps, keys, the wheel, drags), the page's state only read,
timing runs with nothing else running, outputs under `/home/user/work-build/runs/p2/out/`, and in the report each
check's command, its result and its comparison, with every failure tag a run printed and whether part 1 has it too. A
new check for something part 1 gets wrong runs on part 1 (8794) first and must catch it there: say so.

1. **Basics**, as part 1's check 1, on 8791 and on 8793.
2. **The gate** on 8791, as part 1's check 2 with `p2` paths, all four stages (layout, input, turn, open): no failure
   that part 1's outputs lack. Then `sweep-cross.sh` and `sweep-phones.sh` on 8791 and on part 1 (8794): no failing
   size that part 1 lacks. The count table and the box comparison of 3.1 (run the box comparison on part 1 too: it
   must fail at 1440x900).
3. **The turn and input during a turn:** `gate-turn.mjs --clock` as part 1 ran it; `gate/r4/e-check.mjs` at 1440x900 and
   412x730 on Print and Screen; `gate/director/road-chains.sh` at 1440x900 and 412x730. No failure that part 1 lacks.
4. **Focus:** `gate/r4/f-check.mjs` at 1440x900, 412x730 and 844x390 (Video at 844x390 was skipped in the review because
   of the Tab trap; it should run now). And a new check for 3.3 item 3, read frame by frame from the press of the
   opened piece's own pill to rest: focus is on the chart's pill from the frame after the press, never on the fading
   pill and never on a card, at 1440x900, 412x730 and 844x390. On part 1 it shows about 19 frames on the fading pill.
5. **The opened piece on a phone on its side:** all 61 parts opened and stepped at 844x390 and 740x304 (a `p2-` copy of
   `gate-open.mjs` if it needs one): one scroller, the stage in view while the words scroll, Tab and Shift+Tab reach
   every control in order, the stepper's included. On part 1 the Tab case fails.
6. **A fade over a fade:** a `p2-` probe that holds a picture back so that it lands while its card or its piece is
   fading in, on the chart and in the opened piece, and on 8793 with both files: the combined opacity steps 0.09 a frame
   or less in every frame. On part 1 it shows 0.109.
7. **Pictures (3.5)**, on 8793, at 1440x900 and 412x730 touch, from the browser's network log and readings per frame:
   (a) a load asks only for card files, the first view's first and high; no full file during a load, at rest for 10 s,
   in a turn, in a walk through stops or in `WK.idle()`; (b) a hover, a keyboard focus and a move coming to rest on a
   stop each ask for that piece's full file, low, within a frame; (c) opening a piece: from the first frame the stage
   shows, it shows a picture (CARD or FULL), and FULL fades in over CARD within the step limit, with the full file held
   0, 1200 and 5000 ms, failing with a 404 and aborted; (d) with the full files held 1200 ms: stepping in the opened
   piece, a gallery thumbnail, Look closer, and a page turn of a flyer and of the booklet: never a frame without a
   picture on the stage, and a page turn's strips never blank; (e) the next piece's full file is asked for once the open
   one's has arrived; (f) `WK.idle()` and `WK.pending` as 3.5 says; (g) reduced motion: the change from CARD to FULL is
   at once; (h) a direct load of a piece, as 3.5 says. Films of (c) and (d) at both sizes in `runs/p2/films/`.
8. **The first second**, on 8791 and on 8793: `w15-check.sh` stages `arrive`, `requests` and `waiting` (in `p2-`
   copies where a probe must name card files), and `p1-probe-remount.mjs`. No failure that part 1 lacks.
9. **Too low (3.4):** a sweep of window heights from 200 to 340 px every 4 px, at widths 320, 375, 412, 568, 667, 740,
   844, 932, 1280 and 1920, each a fresh load at the crossroads and on the Print road (`gate.mjs --only cross,roads
   --stops 1`, in a `p2-` wrapper that first reads whether the message shows): each case is either the message or a
   chart that passes the gate's rules, never both and never a broken chart. Then a resize in both directions across the
   switch at 844 and 1280 wide, on a road with a stop in focus, and with a piece open: the view and stop are kept and the
   chart's first drawn frame is seated. Say where the switch falls at each width.
10. **Addresses:** `tools/p2-history.mjs` on 8791 at 1440x900 and 412x730: FAILS 0.
11. **The longest task of a load:** `gate/probe-longtask.mjs`, 5 loads at 1440x900 and 5 at 412x730, on 8791 and on part 1
    (8794), one browser at a time with nothing else running: medians no worse than part 1's by more than 10 ms.
12. **Pictures for the director**, at device scale 1, in `runs/p2/shots/`: the crossroads at 1280x720, 1440x900 and
    1366x657 on 8791 and on part 1; an opened flyer at 844x390, at the top and scrolled half way; the message at 844x240
    and 1280x250; on 8793, the stage halfway through the fade from CARD to FULL at 1440x900.

## 6. Report

Rename part 1's `BUILD.md` to `BUILD-p1.md`, unchanged, and write a new `BUILD.md` for part 2: the files changed and
why; how to pack (with and without card files), serve and run the checks; every item of section 3 and what you chose
where this file left a choice; every check's command and result with its comparison; failures; questions. Plain ASCII
punctuation. Then end with a short final message: what was done, what failed, what was left out.

## 7. Rules for this run

- No git commands. No installs. No network access but the local servers on 127.0.0.1. Playwright and Chromium are
  installed (`require('playwright')` works from any folder; never run `playwright install`).
- Start a server apart from the commands you wait on (a server piped into `tail` never returns).
- Check free disk with `df -h /` before a long job; under 2 GB free, stop and report.
- If a rule stops you, leave that piece out and say so. Do not get round it.
- Time: aim to be done in 150 minutes, and stop at 180 whatever is left. Do the work in the order 3.1, 3.2, 3.3, 3.4,
  3.5, then the checks in the order of section 5; say which did not run.
- Write a short progress note to `/home/user/work-build/runs/p2/progress.md` when you start and after each item of
  section 3 and each check of section 5 (time, what is done, what is next).
