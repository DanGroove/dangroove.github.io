# Work page, part 4: real pictures from Dan's originals, and Dan's answers

Read first, in this folder: `BRIEF.md` (the rules for the whole page; sections 10, 11, 12 and 14 matter most here),
`PART3E.md` and the top of `BUILD.md`. Where this file and those disagree, this file is right for part 4. Where any of
them disagrees with what you find in the files, stop and say so in your report instead of guessing.

## 1. What this part builds

The page so far shows private preview copies of Dan's pictures. Those copies carry a hidden label and may never go
onto the live site (`BRIEF.md` section 12). Dan has now ticked, piece by piece, what may go public, and answered the
open questions. This part makes the page's real pictures from his originals and puts his answers into the data.
Nothing about the page's layout, motion or loading rules changes, and every check part 3e passed must still pass.

- 4.1 Every picture and clip the page shows is made from Dan's originals, staged into this container, by one script
  that makes them all again in one command.
- 4.2 Only the pieces Dan ticked are on the page. Two more wait for part 5.
- 4.3 Flyers show every page. The Melanoma booklet shows its first 9 pages, as now.
- 4.4 The five listing videos play on the page, from YouTube, after a press.
- 4.5 The three school logo animations play (their files were found on Dan's PC).
- 4.6 A new piece: the under construction page that holds the site's address, live in the opened piece.
- 4.7 Dan's other answers go into the data (years, who a piece was for, his notes).

## 2. Where things are

Read only:
- The staged originals: `/mnt/user-data/uploads/` (copied from Dan's PC). No file there carries a Content
  Credential. Two hold a look-alike: the Melanoma PDF has the text `c2pa` in Adobe Stock's XMP, and
  `39-SpadinaRoad-map.png` has the bytes `jumd` by chance inside its compressed pixels.
- `design/work/sources.json`: for every picture, clip and still, its original and how to make it (3.1). Mine; never
  edit it.
- `design/work/picks.json`: Dan's answers, written as changes to `data.json` (3.2). Mine; never edit it.
- The 2023 site's pictures in the repository (`/home/user/dangroove.github.io/src/assets/...`, named in
  `sources.json` by absolute path).
- `/home/user/work-build/originals/holding-961bf32/public/`: the under construction page as it was on `main` at
  961bf32 (3.6).
- How the preview made its pictures: `/mnt/project-files/work-page/concepts/source/prep/media.py`, `book.py` and
  `data.py`. Read the code only. Never read a picture or clip from `/mnt/project-files/`: every one there carries the
  label.
- For comparison only: the preview's copies in `/home/user/work-build/ref18d/media/`, and part 3e's packed build,
  copied to `/home/user/work-build/p3edist/` and served on port 8798 (running; tag it p8798). Nothing from either may
  be copied, converted or packed into your output. Your comparison pictures are screenshots, made under `runs/p4/`.

You may write only:
- `/home/user/dangroove.github.io/design/work/` (except `BRIEF.md`, the `PART*.md` files, `picks.json` and
  `sources.json`);
- `/home/user/work-build/media-real/` (the real pictures and clips, with `index.json`);
- `/home/user/work-build/runs/p4/` (your tools, outputs, logs, pictures and scratch files; TMPDIR too).

## 3. The work

Do it in this order: 3.6's copy of the page first (the script needs it), then 3.1, 3.2, 3.3, 3.5, 3.4, the rest
of 3.6, then the checks.

### 3.1 One script makes every picture and clip

`design/work/tools/media.py` (Python 3; Pillow and pypdfium2 are installed, and so are `ffmpeg`, `pdftocairo` and
ImageMagick). One command, `python3 tools/media.py --out /home/user/work-build/media-real`, empties that folder
(and refuses any folder outside `/home/user/work-build/`), makes everything `sources.json` names, and writes
`index.json` with each picture's `w`, `h` and `kb`, as the preview's did. It makes nothing for `held`.

`sources.json`, read with its `_note`:
- `recipes`: named settings (`long` side, WebP `q` and `method`, `render` for PDFs, `matrix` for stills, the clip
  settings).
- `pdfs`: every page in `pages` (`"all"` or a list) of a PDF, named `<prefix>-p<N>` with N padded to `pad` digits
  (`f-300geary-p01`, `l-1270central-p1`, `bosch-calendar-p01`). Each page is rendered at the scale that gives the
  long side directly, as the preview's `pdf()` did; an entry's own `long` wins over its recipe's.
- `pictures`: one picture each. `from` and `recipe`, and where given: `page` with `render` (one PDF page, `pdfium`
  or `poppler`, that is `pdftocairo`), `time` (the frame shown at that second: `ffmpeg -ss T -i SRC -frames:v 1`),
  `long`, `wide` (a fixed width, the whole height kept), `size` (exact width and height) and `paint` (q-cover: the
  box is filled column by column with a straight blend between the pixels just above and just below it, in the
  original's coordinates, before scaling).
- `clips`: one clip each, from `start` for `length` seconds (`"all"` = to the end).
- `shots`: pictures of the page copy of 3.6 (below).
- `held`: nothing is made.

Rules, from the preview's recipe and the note: WebP; white behind transparency; Lanczos when scaling down; never
scaled up. A video still is converted with the BT.709 matrix and limited range (the sources carry no colour tags),
so the still and the playing clip match. A clip is libx264, preset slow, CRF 24, profile high, yuv420p, tagged BT.709
(primaries, transfer, matrix) and limited range, no audio, `+faststart`, the source's own size and frame rate, and no
metadata carried over from the source (`-map_metadata -1`).

Shots: a small Node script that `media.py` calls (Playwright for Node works from any folder; Python has no
Playwright). It serves `design/work/` on 127.0.0.1, opens the entry's `page` in Chromium at its `viewport` and
`scale` (device scale factor), with `prefers-reduced-motion: reduce` and `prefers-color-scheme: light` emulated, so
the chain is drawn at its rest pose with no entrance and every run gives the same picture. The mouse never moves onto
the page. It waits for `document.fonts.ready`, `window.__hpReady`, the chain's links drawn and two frames, then takes
the viewport, which the recipe makes into WebP at full size (desktop 1440x900, phone 780x1688).

Labels. Before writing anything, the script reads every input whole (PDFs, pictures, videos, the page copy's files)
and searches it for `com.anthropic.claude.provided` and `jumdc2pa` (the box that holds a Content Credential; all 210
preview copies have both). One found: stop, name the file, write nothing. A bare `c2pa` or `jumd` elsewhere is
printed as a note, not a stop (the two files above). After writing, every file it made is searched the same way and
stops on either. Each WebP must hold only `VP8`, `VP8L`, `VP8X`, `ALPH` and `ICCP` chunks, and each MP4 no `uuid`
box. `tools/pack.mjs --make-cards` keeps refusing labelled files; it may search for the same two markers instead of
the bare four bytes `c2pa` (which a compressed picture can hold by chance), never anything weaker.

Expected: 185 pictures (140 PDF pages: 124 flyer pages, the 39 Spadina cover, 5 LinkedIn pages, 9 booklet pages and
the calendar; 43 single pictures and video stills; 2 shots) and 6 clips; report any difference. The data's
`pictureSizes` come from the new `index.json`, and hold exactly the pictures the data uses.

### 3.2 Only Dan's pieces

Write `design/work/tools/apply-picks.py`, which applies `picks.json` to `data.json` and can be run again on the
data as it was (keep a copy of today's `data.json` under `runs/p4/` and apply to that). `data.json` is written by
the script, with its key order and formatting kept. `picks.json`:
- `drop`: parts that leave, with their pictures. `hold`: parts that leave until part 5. A job with no parts left
  leaves the page.
- `jobs`: fields to set on a job. `parts`: fields to set on a part; `null` removes the field.
- `add_parts`: parts added to the end of a job. `add_jobs`: new jobs, with their parts.
- `add`: clients, apps and words to add (add the new words to `drafts.words` too: every sentence is a draft).
- `remove_when_unused`: clients, eras and apps to remove when nothing uses them after the changes (`Xd` stays:
  `cs-hmc-website-1` uses it).
- `remove_words`: words to remove, from `words` and `drafts.words`.
- `decided`, `later` and `_note` are for reading; they change nothing.
- A job's `crafts` follow its parts (ImaginAble gains Motion; the new job is Screen).

Expected after: 31 jobs and 49 parts (Print 21, Screen 14, Video 7, Motion 7), from 41 and 61 (31, 16, 7, 7). The
jobs that leave: the nine unticked flyers' jobs, a flyer held for new details and Make the Move (held). Six case studies stay. Counts,
kinds lines, road stops and "Same job, other roads" all come from the data (`BRIEF.md` section 11), so nothing else
should need a change: check that it does not, and report the counts and kinds lines per road before and after.

### 3.3 Every flyer page

- Each kept flyer part lists every page of its PDF (`<prefix>-p01` to the last). Its `book` is rebuilt by the
  preview's rule in `book.py`, on the new pictures' sizes: a picture about twice as wide for its height as the first
  page is a whole spread and stays one view of span 2; otherwise single facing pages pair up after the cover; single
  sheets stand alone. `page` is the first picture's proportion, rounded to 4 places.
- `pages` becomes the number of printed pages the views hold, a spread counting 2 (the sum of the spans), not the
  PDF's page count: most of these PDFs hold spreads. Expected:

  | Flyer | PDF pages | Views | `pages` | Mode |
  |---|---|---|---|---|
  | 324 Dundas | 12 | 12 | 22 | booklet, spreads |
  | 1270 Central | 9 | 9 | 16 | booklet, spreads |
  | 401 Logan | 17 | 17 | 17 | sheets |
  | 2198 Third | 14 | 14 | 26 | booklet, spreads |
  | 1 York | 6 | 6 | 6 | sheets |
  | Cross and Argus | 11 | 11 | 11 | sheets |
  | 300 Geary | 19 | 19 | 19 | sheets |
  | 1 King | 11 | 11 | 20 | booklet, spreads |
  | 1352 Tonolli | 9 | 9 | 16 | booklet, spreads |
  | 530 Richmond | 16 | 9 | 16 | booklet, facing pages |

- The Melanoma booklet keeps its 9 pictures, its 5 views and `pages` 56.
- The page counter counts printed pages from the spans. "The first N of M pages" shows only where the views hold
  fewer printed pages than `pages` (today only the booklet: the first 9 of 56); it never counts pictures. Nothing in
  the code may assume 8 or 9 pages or views: search for it.

### 3.4 The listing videos play on the page

Dan's answer: the five YouTube videos play on the page, not through a link.
- Part 4 has no stills for them: Dan asked for designed thumbnails, which come in part 5. Their cards keep the title
  card with the play mark and length, and the opened piece keeps "STILL TO COME".
- In the opened piece, a press on the play button replaces the title card in the screen with YouTube's player: an
  `iframe` exactly in the face's box, `src` from the word `youtubeBase` with the part's id
  (`https://www.youtube-nocookie.com/embed/<id>?autoplay=1&rel=0&playsinline=1`), `title` the job's title,
  `allow="autoplay; encrypted-media; picture-in-picture; fullscreen"` and `allowfullscreen`, and the default
  referrer policy (YouTube's player refuses to start without a referrer). Nothing is asked of YouTube before that
  press. It appears at once, with or without reduced motion.
- Focus moves to the player as it appears (it replaces the button that had focus). A frame from another site keeps
  its own keys, so an Escape inside YouTube's player cannot reach the page; Tab and Shift+Tab leave it, and Escape
  anywhere else in the piece closes the piece, as now.
- The player is removed in the same task as the input that closes the piece or leaves it (the round close, Escape,
  the browser's Back, the stepper, the arrow keys, a swipe, a part button, "Same job, other roads", another piece),
  before any wait for the next pictures, so the sound stops at once. A flight copy of a piece never holds an
  `iframe`: the title card or still flies. A resize keeps the player, at the face's new box.
- The "Watch it on YouTube" line goes: `youtubeLine` and `youtubeWatch` leave `data.json` (picks.json does this).
  `youtubeBase` becomes `https://www.youtube-nocookie.com/embed/{id}?autoplay=1&rel=0&playsinline=1`. The address
  scan of the packed file now allows exactly that one address.
- YouTube cannot be reached from this container, and your checks must not try: route every request that is not to
  127.0.0.1 to an abort and log it. Check the frame's address, box, title, focus and removal, and that its request
  is logged only after the press; not that it plays.

### 3.5 The school animations play

`galaxy-bites-2` and `magdalena-2` become video parts with their clips, and `imaginable-2` is new (picks.json). They
play like the case studies' clips: muted, looped, on a press, from `media/<clip>`, with the still from
`sources.json` on the card and the stage.

### 3.6 The under construction page, live

Dan asked for it on 2026-12-05, credited to him as its designer, and interactive if it can be. So the piece is the
page itself, live, loaded only when a visitor asks. Its words credit the design and name no tools (`apps` is empty).

The copy. `design/work/pieces/holding/` holds `index.html`, `holding.css`, `holding.js`, `field.js`, `title.js`,
`chain.svg` and `fonts/` (`outfit-latin-wght-normal.woff2`, `OFL.txt`), copied from the staged page with only these
changes:
- `index.html`: every `%PUBLIC_URL%/holding/` path made relative to the copy; `<html lang="en" data-theme="light">`;
  the meta description, canonical, `og:` and `twitter:` lines, theme colour, favicons and the comment about the
  previous site taken out; in the head script, the `?classic` test and the `dg-theme` read taken out (the fallback
  that shows the still chain when the script never arrives stays); the "Previous site" row, the "Go on through"
  block (`data-open`), the "Back to the front page" link and `<div id="root">` taken out; LinkedIn's address
  `https://www.linkedin.com/in/danialend/`, shown as `in/danialend`. Everything else as it was.
- `holding.js`: the theme button no longer writes to `localStorage` (the choice lasts while the frame is open), and
  the sentence said when the chain comes off is "The chain is unhooked." (it named the link that the copy leaves out).
  Everything else as it was.
- The other files unchanged.

The data: the job `holding` and its part `holding-1` from `picks.json`. Its `objects` draws each picture on its own
object (the desktop view on a screen, the phone view on a phone): `W.thing` uses `part.objects[i]` where a part has
it, and `object` otherwise; counts and kinds lines keep using `object`.

The opened piece, like any piece with two pictures (thumbs, back, next), with "Try it" in the place of "Look closer":
a toggle button with the word `tryLive`, the accessible name `tryLiveName` and `aria-pressed`.
- A press makes an `iframe` of `live.src` at the view's own size in CSS pixels (`live.views[<picture>]`: 1440x900 or
  390x844), scaled with a transform to the face's box (scale = face width / view width; kept on a resize), titled
  with the word `liveFrame`, same origin, no sandbox. Inside it `innerWidth` and `innerHeight` are the view's.
- The still stays until the page in the frame has drawn (`window.__hpReady`, then two of the frame's own frames);
  then the frame shows at once, with no blank frame between and no fade, with or without reduced motion. If it has
  not drawn within 6 s or fails, it is removed, the still stays and the button is unpressed again. A second press
  removes the frame and shows the still.
- Focus moves into the frame when it shows (Tab then reaches the page's links and its "Unhook the chain" button). An
  Escape pressed inside the frame closes the piece (listen on the frame's window). Arrow keys inside the frame stay
  with the page.
- Removal as for the YouTube player (3.4), and choosing the other view removes it too (a new press makes the other
  view's). No flight copy holds it.
- Nothing of `pieces/` is fetched before the press: not prefetched and not among a load's requests.
- `tools/pack.mjs` empties `media/` and `pieces/` in its output folder before writing (the old `dist/media/` holds
  the labelled preview copies, which must go), copies `pieces/` beside `open-me.html`, and reads the page's own font
  from `pieces/holding/fonts/` (the site's `public/holding/` goes at launch). `tools/serve.mjs` serves `.css`, `.js`,
  `.svg`, `.woff2` and `.txt` with their types.
- Report the copy's weight: files, bytes and gzip bytes, and the requests a press makes.

### 3.7 Dan's other answers

All in `picks.json`: the four oldest pieces' years, dates, eras, client ("School project") and words; ImaginAble's
new animation part; 1 York's words; Nelson & Murdock's mark without the brainstorm page (`nm-drafts`); Spill the
Beans made in Figma. Words are drafts, as every sentence on the page.

## 4. Checks before calling it done

Pack with `node tools/pack.mjs --media /home/user/work-build/media-real --make-cards` and serve it on port 8791
(`node tools/serve.mjs --dist dist --port 8791`). Every browser check routes requests that are not to 127.0.0.1 to
an abort and logs them.

1. `media.py` twice in a row: the same names, sizes and bytes (SHA-256 lists of both runs).
2. Labels: every file in `media-real/` and in the packed `dist/` (all of it, `pieces/` included) searched for
   `com.anthropic.claude.provided` and `jumdc2pa`: none. `dist/media/` holds only files the data uses.
3. Data: the counts and kinds lines before and after (3.2); every picture the data names is in `index.json`, and
   every picture made is named by the data; the flyer table of 3.3 as built.
4. The gate, as part 2 ran it (`BUILD-p2.md` checks 2 and 3), from `/home/user/work-build/gate/`: `gate-all.sh`
   with layout, input and open (not its real-time turn group: the motion does not change and that group is noisy),
   the crossroads sweep and the phones' sweep, the stepped turn gate once (`gate-turn.mjs ... --clock`), and E
   (`r4/e-check.mjs`) at 1440x900 and 412x730 on Print and Screen. For every failure, run the same cell on part 3e's build (8798): say
   whether it is inherited or new, and if new, whether the data's change (fewer or new stops, page counts) explains
   it. The only differences allowed are the ones this part makes.
5. The first second (`BRIEF.md` section 10): `gate/probe-arrive.mjs` with nothing held and with every picture held
   1200 ms, `gate/probe-requests.mjs` and `gate/probe-waiting.mjs`, at 1440x900 and 412x730, and
   `probe-requests.mjs` at 1920x950 too. Report the first view's pictures (names, count, kilobytes) and priorities
   against part 3e's, the longest task of a load at both sizes, and that no load asks for `pieces/` or YouTube.
6. Flyers: 300 Geary (19 views) and 2198 Third (14 views, 26 pages) opened at the eleven sizes of `BRIEF.md`
   section 14: every view reached by the stepper, by the arrow keys and, at the phone sizes, by swipes, there and
   back; the last view shows the last page; the counter's text at every view (list it). The booklet's last view
   still reads the first 9 of 56.
7. The listing videos: all five at 1440x900, 412x730 and 844x390: no YouTube request before the press; after it,
   one `iframe` with the exact address and title, its box the face's box within 1 px, focus in it; then each way of
   leaving (3.4) removes it in the input's task (read the DOM in that task and on the next frame); no flight copy
   holds an `iframe` (watch the DOM through a close); Escape after Shift+Tab closes the piece.
8. The live page, both views, at 1440x900, 412x730 and 844x390: no request for `pieces/` before the press; after it,
   the frame's box is the face's box within 1 px and its inner `innerWidth` and `innerHeight` are the view's; the
   swap shows no blank frame (the browser's screencast frames around it); Tab reaches "Unhook the chain"; Escape
   inside the frame closes the piece; a real drag on a chain link through the scaled frame moves the chain; "Unhook
   the chain" works; the second press brings the still back; each way of leaving removes the frame; with reduced
   motion, the same; no `dg-theme` key in `localStorage` after the theme button is pressed inside.
9. The school clips: each plays on a press, muted and looped; its still against the clip's frame at that time
   (mean difference per channel, report it).
10. Pictures, side by side with part 3e's build (screenshots of both): every kept piece's card on its road at
    1440x900, and the opened piece for 300 Geary (first and last view), the booklet, one LinkedIn post, the Nelson &
    Murdock web page, one case study clip's still and the live page (still and live): same crop, same page, nothing
    missing. Name every difference.
11. Sizes: the count and megabytes of `media-real/` and of the packed `media/` (cards included); the first view's
    weight against part 3e's.
12. No page error and no console error, except the aborted outside requests (name each).
13. A person looks; not you. Say what you would want looked at first.

## 5. Report

Write a "Part 4" section at the top of `BUILD.md` (earlier parts kept below it) and update its status line: what
changed, every check's command, result and comparison, failures, the counts, anything you could not do and why, and
the pictures' paths. Plain ASCII punctuation.

`BUILD.md`, `data.json`, `pieces/` and `tools/` go into a public repository; `picks.json` and `sources.json` stay out
of it. So in those files name pictures and parts by their ids, and never write a path or file name of Dan's
originals, a person's name taken from his folders, or a note of Dan's that `picks.json` quotes; your scratch files
under `runs/p4/` may hold them.

## 6. Rules for this run

- No git commands. No installs. No network but 127.0.0.1. Playwright and Chromium are installed for Node
  (`require('playwright')` works from any folder; never run `playwright install`).
- Start a server apart from the commands you wait on. Check free disk with `df -h /` first; under 5 GB, stop.
- If a rule stops you, leave that piece out and say so. Do not get round it.
- Progress notes to `/home/user/work-build/runs/p4/progress.md` with the time printed by `date -u` at that moment:
  at the start, after each item of section 3 and after each check.
- Every scratch file under `/home/user/work-build/runs/p4/`, TMPDIR included.
- Time: aim to be done in 150 minutes; stop at 210 whatever is left, with the report written. If time runs short,
  checks 4 and 10 may be cut down; say how.
