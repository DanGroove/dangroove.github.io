# Work page, part 5: the pieces Dan approved on his pick page

Read first, in this folder: `BRIEF.md` (sections 8, 10, 11, 12 and 14 matter most here), `PART4.md` (the media
pipeline, the data script and the checks, which this part reuses), `PART4B.md` and the top of `BUILD.md`. Where this
file and those disagree, this file is right for part 5. Where any of them disagrees with what you find in the files,
stop and say so in your report instead of guessing.

## 1. What this part builds

Dan reviewed new versions of six pieces on a private pick page and approved each one. This part puts them on the page.
Nothing about the page's layout, motion or loading rules changes beyond what is written here, and every check part 4b
passed must still pass.

- 5.1 The five listing videos show their designed thumbnails on their cards and in the opened piece, where part 4
  showed title cards and "STILL TO COME". The YouTube player on a press stays exactly as part 4 built it.
- 5.2 Make the Move comes back: its card is a new thumbnail of the five animated charts, and inside, after that
  thumbnail, each of the five animations is a view of its own that plays on a press.
- 5.3 A flyer comes back with its names, addresses and figures changed (job `2186bevan`), without its back cover,
  in the place of the job that part 4 held for it.
- 5.4 The Nelson & Murdock email, the Magdalena animation and the ImaginAble animation are replaced by their reworked
  versions (same picture and clip ids, new files), and their words say so.
- 5.5 The Next pill keeps every label to two lines at 320 and 340 px wide too.

## 2. Where things are

Read only:
- `design/work/picks.json` (Dan's answers as data changes) and `design/work/sources.json` (every picture and clip and
  how to make it). Mine; never edit them. What is new in each is listed in 3.1 and 3.2.
- `/home/user/work-build/runs/p5/src/`: the approved files this part adds, copied there for you (`thumbs/`, `flyer/`,
  `mtm/`, `email/`, `anim/`). `sources.json` names them by absolute path. Read nothing in any other run folder under
  `/home/user/work-build/runs/` except `p4/` and `p4b/` (their scripts and data). In particular never open the folders
  the approved files were made in: some hold the original flyer's details, which must never reach the page, the
  repository or your report.
- `/home/user/work-build/runs/p5/ref/thumb-elements.json`: each thumbnail's designed elements (boxes in its own
  pixels), Lawrence's property outline, Addison's site outline and each thumbnail's play mark position (3.3).
- The staged originals in `/mnt/user-data/uploads/` and the 2023 site's pictures, as in part 4.
- Part 4b's build, copied to `/home/user/work-build/p4bdist/` and served on port 8800 (running; tag it p8800). It is
  the comparison for every check. Part 4b's data-aware gate copies are in `/home/user/work-build/runs/p4b/data-gate/`.

You may write only:
- `/home/user/dangroove.github.io/design/work/` (except `BRIEF.md`, the `PART*.md` files, `picks.json` and
  `sources.json`);
- `/home/user/work-build/media-real/`;
- `/home/user/work-build/runs/p5/` (except `src/` and `ref/`): your tools, outputs, logs, pictures and scratch files,
  TMPDIR too.

## 3. The work

Do it in this order: 3.2 (the pictures, because the data script reads their sizes), 3.1, then 3.3 to 3.7, then the
checks.

### 3.1 The data

`picks.json` adds, beside what part 4 applied:
- `replace_jobs`: `{old job id: new job}`. Teach `tools/apply-picks.py` this key: the old job, with its parts and
  pictures, is replaced by the new job in the same place in `jobs` (so its position among jobs of the same date stays),
  and nothing of the old job is kept. Here it brings in `2186bevan` with its part `2186bevan-1`. `hold` is now empty.
- `parts`: the five listing videos get `pics` (their thumbnail) and three of them `play` (3.3); `cs-move-1` becomes a
  `set` with six pictures, `clips`, `picNames` and `play: false` (3.4); `magdalena-2` and `imaginable-2` (in
  `add_parts`) get empty `apps`; `401logan-3` gets a `short`.
- `jobs`: new `words` for `magdalena`, `imaginable` and `nelson-murdock` (each ends "... reworked in 2026."), and a
  `short` name on nine jobs (3.6).
- `add.words`: `videoLength` (3.3).

Run `python3 tools/apply-picks.py --input /home/user/work-build/runs/p4/data-before.json --books`. A new job's
`drafts.jobs` entry is made as before; treat `short` as a draft too (add it to that entry).

Expected after: 33 jobs and 51 parts (Print 22, Screen 14, Video 7, Motion 8), from 31 and 49; 200 pictures and 11
clips, from 185 and 6. `2186bevan-1` is a booklet of four views (the cover, then three spreads of span 2), `pages` 7.
Check that `data.json` differs from commit faf2c77's only where this section says, and list every difference by path.

### 3.2 The pictures and clips

`sources.json` adds a `thumb` recipe (WebP q 84, method 6, at the picture's own size: the thumbnails are 1920x1080
and the Make the Move thumbnail 1600x1000), the made-up flyer's PDF (`f-2186bevan`), the five thumbnails (`v-tonolli`,
`v-poyntz`, `v-stanfield`, `v-lawrence`, `v-addison`), Make the Move's thumbnail (`cs-mtm-thumb`), its five stills
(`cs-mtm-1` to `cs-mtm-5`, each its clip's last frame) and clips (`cs-mtm-1.mp4` to `cs-mtm-5.mp4`), and new sources
for `nm-email`, `magdalena-anim`, `imaginable-anim` and their two clips. `held` is empty.

One new field, `matrix`, on a still or a clip: the matrix its source was encoded with (`bt709` when absent, as part 4
assumed). The Make the Move and Magdalena sources are untagged and were encoded with BT.601 (their approved posters
match their last frames exactly when decoded with BT.601, and are 12 levels off in green on the orange when decoded
with BT.709). So in `tools/media.py`:
- a still is decoded with its entry's matrix (`scale=in_color_matrix=<matrix>:in_range=tv:out_range=pc`);
- a clip whose entry names `bt601` is converted to BT.709 while it is encoded
  (`scale=in_color_matrix=bt601:out_color_matrix=bt709:in_range=tv:out_range=tv`), then tagged BT.709 as every clip
  is. A clip without the field is encoded exactly as in part 4, so the four clips that did not change must come out
  byte-identical to part 4's (check it).
- `RUN` (scratch and TMPDIR) becomes this part's run folder.

The labels rule of part 4 (3.1) holds for every new input and output. Run `media.py` twice and compare (check 1).

### 3.3 The listing videos show their thumbnails

Each listing video part now has one picture, its thumbnail, so its card and its opened piece show the picture as any
video part with a picture does, with the play mark on it. No part uses a title card any more; keep the title-card code
as the fallback for a video part with no picture.

The play mark: the thumbnails are designed pictures, and the default corner (bottom right) covers type or the property
on three of them. So a part may carry `play`:
- absent: the mark is drawn exactly as now (bottom right, its size and insets from the face's width);
- `[x, y]`: the mark's centre at those fractions of the face's width and height, same size as now (0.12 x the face's
  width), on cards, in flights and in the opened piece alike, including the video button's mark;
- `false`: no mark is drawn on that part's faces (3.4).

Positions, already chosen (`thumb-elements.json`): `poyntz-1` top left under the SOLD bar `[0.13, 0.277]`,
`stanfield-1` top left `[0.13, 0.2311]`, `addison-1` bottom left `[0.13, 0.7689]`; `1352tonolli-2` and `lawrence-1`
keep the default. Check them (check 6): mapped into the thumbnail's own pixels at every size you test, each mark stays
24 px or more from every box in its `keep_clear` list, from Addison's outline stroke and Poyntz's orange line, and
outside Lawrence's property and pin outlines. If one fails, report it with a 2x crop; do not move a mark yourself.

In the opened piece, the "STILL TO COME" tag of a listing video becomes the video's length: the word `videoLength`
with the part's `length` ("1:34"), in the same place, style and phone placement the tag had in part 4 (so the
opened piece's layout does not change). A video part without `length` shows no tag. A part with `tocome` keeps its
tag as now.

A press on the play button still replaces the picture with YouTube's player exactly as part 4 built it (3.4 of
`PART4.md`): nothing is asked of YouTube before the press, the frame's address, box, title and focus, and its removal
in the task of any input that leaves. A flight copy carries the thumbnail, never the player.

### 3.4 Make the Move

`cs-move-1` is now a `set` of six pictures on the `video` object: `cs-mtm-thumb` (all five charts, 1600x1000), then
`cs-mtm-1` to `cs-mtm-5` (one animated card each, square stills of the finished cards), with `clips` naming each
picture's clip (`null` for the thumbnail) and `picNames` naming each view ("All five", "Commission splits",
"Culture", "Support team", "Agent growth", "Collaborate").

- Its card shows the thumbnail with no play mark (`play: false`): no corner of that picture is free of charts.
- The opened piece works as any set: the thumbnails strip, back and next, swipes and the arrow keys step the views,
  and each view keeps its own proportion. The first view is the thumbnail, so the flight from the card shows the same
  picture all the way.
- On the thumbnail view the middle control is "Look closer", as now. On an animation view it is a toggle with the
  words `play` and `pause` and `aria-pressed`, in the place of "Look closer" (as "Try it" replaces it on the live
  page). Pressing it, or pressing the face, plays that view's clip from its start in the face over the still, muted
  and looped (as the other clips play); a second press pauses it. No play mark is drawn over these pictures.
- The clip is removed and the still shown again in the task of any input that changes the view or leaves the piece
  (the same list as the YouTube player's in part 4). No clip is fetched before its press (`preload` none, never
  prefetched), and no flight copy holds a video. With reduced motion, the same: the visitor's press starts it.
- Accessible names: each thumbnail button and each view's picture is named from `picNames` (for example
  "Commission splits"), and the toggle's name is its visible word.
- The job's other fields are as part 3 had them (title, client, date, words, the case-study chest); its crafts follow
  its parts (Motion).

### 3.5 The flyer with changed details

`2186bevan` comes from the made-up PDF: four PDF pages (the cover and three spreads), no back cover. It stands on the
Print road where the held job stood, reads like any flyer (3.3 of `PART4.md`), and its words carry the sentence that
its names, addresses and figures were changed. In `BUILD.md`, the data, the tools and every file you make, name this
piece only as `2186bevan`; never name the job it replaced (its id is only in `picks.json`).

### 3.6 Two lines in the Next pill at 320 and 340 px wide

`BRIEF.md` section 5 asks for two lines from 320 px wide. At 320 px the pill's text room is 112 px, and at 340 px 132:
at 12 px bold about ten labels need three lines at 320 (the longest "Next: 177-187 Cross Avenue and 580 Argus Road")
and three at 340. The rule:
1. The label size is chosen exactly as now (the largest of 14, 13 and 12 px at which every label fits two lines,
   else 12), from the full labels.
2. At that size, a label whose full text needs more than two lines in the pill uses the short name instead: "Next: "
   and the job's `short` (or the part's `short` where the pill names a part of the same job).
3. A label that needs more than two lines and has no `short` is a failure to report: do not invent short names.

So at every width where every full label fits, nothing changes (check 10). Cards, titles and the opened piece always
use the full names.

### 3.7 Pack

`node tools/pack.mjs --media /home/user/work-build/media-real --make-cards`: cards for the new pictures by the
existing rules (a set's pictures and the stills get cards as any picture does), the new clips copied, `dist/media/`
holding exactly what the data uses. The address scan is unchanged. Report the files and megabytes of `dist/`
(the staging budget for Work is about 350 files and 150 MB).

## 4. Checks before calling it done

Serve the new pack on 8791. Every browser check routes requests that are not to 127.0.0.1 to an abort and logs them.
For every failure, run the same cell on p8800 and say whether it is inherited or new, and if new, whether this part's
data explains it.

1. `media.py` twice in a row: the same names, sizes and bytes. The unchanged pictures and the four unchanged clips
   byte-identical to part 4b's `media-real/` (keep a copy before your first run).
2. Labels and containers, as part 4 check 2, over `media-real/` and all of `dist/`.
3. Data: the counts and kinds lines per road before and after; the `data.json` diff against faf2c77, every path
   listed (3.1); `pictureSizes` equals the index; every picture made is used and every used picture is made.
4. The gate, as part 4 check 4 (gate-all with layout, input and open; the crossroads sweep; the phones' sweep; the
   stepped turn gate once; E at 1440x900 and 412x730 on Print and Screen), with your copies of the data-aware gate
   updated to the new counts (Print 22, Motion 8). Never edit the gate's own files.
5. The first second, as part 4 check 5, against p8800: the first view's pictures (names, count, kilobytes) and
   priorities, the longest task, and that no load asks for YouTube, `pieces/` or any clip.
6. The listing videos at 1440x900, 412x730, 844x390 and 320x568: each card and opened piece shows its thumbnail;
   the play mark measured against `thumb-elements.json` (3.3), as a table of the smallest clearance per thumbnail
   and size, with 2x crops of every card and opened face; the length tag's text and box against part 4b's
   "STILL TO COME" box (same place); then part 4 check 7 for the player, all five.
7. Make the Move at 1440x900, 412x730, 844x390 and 320x568, with and without reduced motion: the card has no play
   mark; the flight shows the thumbnail throughout (screencast frames); every view reached by the strip, back and
   next, the arrow keys and swipes, there and back; on each animation view the toggle plays and pauses it (the
   video's `currentTime` moves, `muted`, `loop`), the face press does the same, and no clip request comes before its
   press; each way of leaving removes the video in the input's task; the thumbnail view still offers "Look closer".
8. The flyer `2186bevan-1` at the eleven sizes of `BRIEF.md` section 14: every view by the stepper, the arrow keys and
   (phones) swipes, there and back; the counter's text at every view; the last view shows the last spread.
9. Stills against clips: for every clip, its still against the packed clip's frame at the still's time, decoded as
   the browser decodes it (BT.709, from the tags), as the mean difference per channel. For the six converted clips
   (`bt601`), also a patch of solid orange in a finished chart or logo: the packed clip's frame decoded from its tags
   against the source's same frame decoded with BT.601, within 3 levels per channel. Name the pixels you measured.
10. The Next pill (3.6): every label the pill can show (every stop of every road, the crossroads, every opened piece,
    including steps between parts of one job) at 320x568 and 340x640: two lines at most, nothing cut, letters 8 px or
    more from the arrow; list which labels show their short name at each width. At 360x640, 412x730, 1440x900 and
    1920x950: no short name anywhere, the same label size as p8800 at each width, and every pill that names the
    same piece reads exactly as p8800's.
11. Pictures, side by side with p8800 (screenshots of both): every changed card on its road at 1440x900 and 412x730,
    the opened listing videos, Make the Move (first and last view), the flyer (first and last view), the email and
    both animations' stills. Name every difference.
12. Sizes: the count and megabytes of `media-real/` and `dist/`, and the first view's weight against p8800.
13. No page error and no console error, except the aborted outside requests (name each).
14. A person looks; not you. Say what you would want looked at first.

## 5. Report

Write a "Part 5" section at the top of `BUILD.md` (everything below it kept byte-exact) and update its status line:
what changed, every check's command, result and comparison, failures, the counts, anything you could not do and why,
and the pictures' paths. Plain ASCII punctuation.

The public-repository rule of part 4 (section 5 of `PART4.md`) holds: in `BUILD.md`, `data.json`, `pieces/` and
`tools/` name pictures and parts by their ids; never write a path or file name of Dan's originals, a person's name
from his folders, a note of Dan's that `picks.json` quotes, or anything about the job that `2186bevan` replaced.

## 6. Rules for this run

- No git commands. No installs. No network but 127.0.0.1. Playwright and Chromium are installed for Node
  (`require('playwright')` works from any folder; never run `playwright install`). One Chromium at a time.
- Start a server apart from the commands you wait on. Check free disk with `df -h /` first; under 5 GB, stop.
- If a rule stops you, leave that piece out and say so. Do not get round it.
- Progress notes to `/home/user/work-build/runs/p5/progress.md` with the time printed by `date -u` at that moment:
  at the start, after each item of section 3 and after each check.
- Every scratch file under `/home/user/work-build/runs/p5/`, TMPDIR included.
- Time: aim to be done in 150 minutes; stop at 210 whatever is left, with the report written. If time runs short,
  checks 4 and 11 may be cut down; say how.
