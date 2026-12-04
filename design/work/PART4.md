# Work page, part 4: real pictures from Dan's originals, and Dan's answers

Read first, in this folder: `BRIEF.md` (the rules for the whole page; sections 10, 11, 12 and 14 matter most here),
`PART3E.md` and `BUILD.md` (the latest report). Where this file and those disagree, this file is right for part 4.
Where any of them disagrees with what you find in the files, stop and say so in your report instead of guessing.

**DRAFT.** Sections marked (TO FILL) are written once Dan has finished ticking his check page. Do not run from a
draft.

## 1. What this part builds

The page so far shows private preview copies of Dan's pictures. Those copies carry a hidden label and may never go
onto the live site (`BRIEF.md` section 12). Dan has now ticked, piece by piece, what may go public. This part makes
the page's real pictures from his originals and puts his answers into the data. Nothing about the page's layout,
motion or loading rules changes, and every check part 3e passed must still pass.

- 4.1 Every picture the page shows is made from Dan's originals, staged into this container, by one script that can
  make them again in one command.
- 4.2 Only the pieces Dan ticked are on the page.
- 4.3 Flyers show every page. The Melanoma booklet shows its first 9 pages, as now.
- 4.4 The listing videos play on the page.
- 4.5 Dan's other answers go into the data (years, who a piece was for, his notes).

## 2. Where things are

Read only:
- The staged originals: `/mnt/user-data/uploads/` (copied from Dan's PC; no file there carries a label).
  `design/work/sources.json` (TO FILL) names, for every picture id, its original file, the page or frame to take
  and the long side to make.
- How the preview made its pictures (sizes, quality, white behind transparent PNGs, fixed width for long pages,
  how many pages, how spreads became views): `/mnt/project-files/work-page/concepts/source/prep/media.py`,
  `book.py` and `data.py`. Follow the same rules unless this file says otherwise. Never read pictures from
  `/mnt/project-files/`: every picture there carries the label.
- Dan's ticks and notes: `design/work/picks.json` (TO FILL), written from his check page. It lists every part with
  `keep` (true or false) and any change to the data.
- The preview copies, for comparison only: `/home/user/work-build/ref18d/media/` and `design/work/dist/media/`.
  Nothing from either folder may be copied, converted or packed into your output.

You may write only:
- `/home/user/dangroove.github.io/design/work/` (except `BRIEF.md`, the `PART*.md` files, `picks.json` and
  `sources.json`, which you must not edit);
- `/home/user/work-build/media-real/` (the real pictures, with `index.json`);
- `/home/user/work-build/runs/p4/` (your outputs, logs, pictures, scratch copies).

Never run git, install anything, use the network, or start reviewer agents. The review happens elsewhere.

## 3. The work

### 3.1 One script makes every picture

- Write `design/work/tools/media.py` (Python 3 with Pillow and pypdfium2, both installed). One command,
  `python3 tools/media.py --out /home/user/work-build/media-real`, empties the folder and makes every picture the
  kept parts need, from `sources.json`, with the same names the data uses (`f-<job>-pNN`, `l-<job>`, `nm-...`,
  `mel-pNN`, ...). It writes `index.json` with each picture's width, height and kilobytes, as the preview's did.
- Same sizes and quality as the preview's recipe for each kind of picture, so a page looks as it did, only sharper
  where the preview's copy was smaller than its original.
- Before writing anything the script checks every input it reads, and after writing every file it made, for a
  Content Credential (the bytes `c2pa` or `com.anthropic.claude.provided`), and stops with the file's name if one
  has it. `tools/pack.mjs --make-cards` already refuses labelled files; keep that.
- The data's `pictureSizes` come from the new `index.json`.

### 3.2 Only Dan's ticked pieces

- A part with `keep: false` in `picks.json` leaves the data, with its pictures. A job with no parts left leaves the
  page. Counts, kinds lines, road stops and "Same job, other roads" all come from the data (`BRIEF.md` section 11),
  so nothing else should need a change; check that it does not.
- Report which parts and jobs left, and the counts per road before and after.

### 3.3 Every flyer page

- Each flyer part lists every page of its PDF, not the first 8 or 9. Its `book` views are rebuilt by the preview's
  rule in `book.py` (whole spreads stay one view; single facing pages pair up after the cover; single sheets stand
  alone), and `pages` stays the PDF's page count.
- The Melanoma booklet keeps its first 9 pages.
- Check the longest kept flyer (300 Geary Avenue has 19) in the opened piece at the eleven sizes of `BRIEF.md`
  section 14: every view can be reached with the stepper, by keyboard and by swipe on a phone, the last view shows
  the last page, and the page counter reads right. Nothing may assume 8 or 9.

### 3.4 The listing videos play on the page

Dan's answer: the five YouTube videos play on the page, not through a link.
- The card shows the video's still (TO FILL: five stills, `yt-<id>`, made from pictures taken on Dan's PC).
- In the opened piece the stage shows the still with a play button (the page's own style, a 44 px target at
  least). Pressing it replaces the still with YouTube's player for that video
  (`https://www.youtube-nocookie.com/embed/<id>?autoplay=1&rel=0&playsinline=1`), at the still's size and place,
  titled with the piece's title. Nothing is asked of YouTube before that press.
- Closing the piece, moving to another piece, or opening another removes the player, so the sound stops.
- Focus goes to the player when it starts; Escape still closes the piece. With reduced motion the still is shown
  without any fade, as other pictures are.
- The "Watch it on YouTube" line goes (its words leave `data.json`).
- YouTube cannot be reached from this container. Check the player's address, size, place, title, removal and
  focus, not that it plays.

### 3.5 Dan's other answers (TO FILL)

- The four oldest pieces: their `year`, `date` and `era` from Dan's years; who each was for, as he wrote it, in the
  job's data (TO FILL: where, once his answers are in).
- His notes on single pieces, each as a change in `picks.json`.
- The Galaxy Bites and Magdalena animations, if they are found and staged (TO FILL).

## 4. Checks before calling it done

- The script runs twice in a row and makes the same files (same names, sizes and bytes).
- No file in `media-real/` or in the packed `dist/` carries a label (check every file).
- Pack with `node tools/pack.mjs --media /home/user/work-build/media-real --make-cards` and serve it on port 8791.
- Every check of `BRIEF.md` section 14 at the eleven sizes, as part 3e ran them, compared with part 3e's results.
  The only differences allowed are the ones this part makes: fewer or more pictures, real pictures, every flyer
  page, the video player.
- First load with the real pictures' sizes: the first view's pictures and their weight, against part 3e's
  (`BRIEF.md` section 10). Report the total count and megabytes of `media-real/` and of the packed `media/`
  (cards included).
- Pictures, side by side with the preview's copies, of every kept piece's card and of the opened piece for one
  flyer, the booklet, one LinkedIn post, one web page and one video: same crop, same page, nothing missing.

## 5. Report

Write `BUILD.md` (part 4 at the top, earlier parts kept below) with what changed, every check and its result, the
counts, anything you could not do and why, and the pictures' paths.
