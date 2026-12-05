# Part 4b

Five small fixes after part 4 (commit 91b791b). Everything in PART4.md section 6 still holds (no git, no installs, no outside network except 127.0.0.1, no reviewer agents, scratch under the run folder). Aim for 60 minutes; stop at 100 and report what is left.

Run folder: `/home/user/work-build/runs/p4b` (progress notes in `progress.md`, each time from `date -u`; scratch, profiles and TMPDIR there). You may write `design/work/` (not BRIEF.md, PART*.md, picks.json or sources.json), `/home/user/work-build/media-real/` and the run folder. The part 4 build is served read only on port 8799 (`/home/user/work-build/p4dist`), part 3e on 8798. Serve the new build on 8791. Reference files are in `runs/p4b/ref/`.

## 1. Two shorter titles

picks.json now gives `magdalena` and `imaginable` shorter titles. I measured both in the Next pill at 360x640 on the part 4 build: two lines each (the part 4 titles took three lines, 152x42 in a 152x41 clip). Re-run `python3 tools/apply-picks.py --input /home/user/work-build/runs/p4/data-before.json --books`.

Check: the data differs from 91b791b only in those two titles; the C2 pill check passes in every cell at 360x640 (data-aware open run at 360x640 and the phone sweep); no other check result changes.

## 2. Sharp cards for pictures a card crops

Three card files are shown with `object-fit: cover` and carry fewer pixels than their faces need (my measurement, `ref/cardsizes.cjs`, file pixels per CSS pixel along the limiting side):

| Card | File | Face at 1920x950 | Ratio |
| --- | --- | --- | ---: |
| cs-hmc-home | 81x292 | 107x65 | 0.76 |
| nm-email | 96x292 | 84x102 | 1.14 |
| nm-web-desktop | 178x292 | 107x65 | 1.66 |

Every contain-fit card gives at least 2.48 at every size I measured (360x640 to 3440x1300). The HMC website card is visibly blurry at the crossroads next to part 3e, which used full files.

Goal: every card gives at least 2.4 file pixels per CSS pixel of its face at every tested size, and no face shows anything different (same crop at every size, in flights, and in the opened piece before its full file arrives). Suggested: size a card that is shown cropped by the side its face fills (for a tall page, 292 px wide, the whole picture kept) instead of by its long side, and leave every other card byte-identical. Apply the same rule in the `--cards` validation in pack.mjs.

Check: the ratio table for every visible card at 360x640, 412x730, 844x390, 1440x900, 1920x950 and 2560x1300 (lowest five per size); screenshots of the three cards at 1440x900 at device scale 1 and 2, beside p8798 (same crop, comparably sharp); each changed card's size and bytes; first-view picture weight at 1440x900, 412x730 and 1920x950 against part 4.

## 3. An error every frame after a resize and Back (inherited from part 3e)

Repro (`ref/nullms-repro.cjs`, `ref/nullms-stack.cjs`; fails on 8798 and 8799): 1440x900, load `open-me.html#video/poyntz-1`, wait for `WK.ready` and `WK.idle()`, set CPU throttling to 4 (CDP `Emulation.setCPUThrottlingRate`), click `.wk-video-button`, set the viewport to 1477x919, wait 250 ms, click `.wk-open .wk-back`, wait. In 4 of 6 runs, `TypeError: Cannot read properties of null (reading 'ms')` fires on every frame from then on (stack: setVisible, layout, resizePiece; 57 errors 3 s after the click, 352 at 8 s, after throttling was turned off). My reading, to confirm or correct: setVisible's roadFade branch reads `motion.ms` while `motion` is null (the resize start sets `motion=null`, and a road fade is running or starts during the resize work), and the `finally` in resizePiece queues resizePiece again because `resizeWork` is still set when `layout()` throws, so the loop never ends.

Fix the cause so the frames after such a resize end in the same state as the same Back without a resize (piece, address, opacities, focus), and make resizePiece unable to re-run itself forever after an exception. A turn or fade without this overlap must paint exactly the frames it paints now.

Check: the repro 10 times each at throttling 1, 2, 4 and 6 on the new build: zero page errors, and the end state equals a control run without the resize. Then on the final source: the part 3 resize-in-pieces checks; the stepped turn gate and E at 1440x900 and 412x730 (same reports as part 4, no new tag); the quiet input gate (same result as part 4); and paired painted frames for three plain turns and three road fades against 8799 (identical, or differing no more than a second run of 8799 differs from itself in the same call).

## 4. The under construction links on a phone

The copy has three links; the original has four, two by two. At 30rem and below, the rule between the rows shows only under Email (left column); LinkedIn (right column) has none. Make the first row's rule show under both columns as in the original (same y, thickness, colour and column gap), with YouTube alone on the second row. Change only the copy's `holding.css` (and its comment about four links).

Check: re-make both stills with `tools/shots.mjs` and the cards from them. The desktop still must stay byte-identical. Compare the phone still's link area with `ref/original-holding-390x844.png` (the original page with four links): the rules match in y, thickness and colour, and only the fourth link is missing. Live cells for the phone view (check 8) pass again.

## 5. Pinch zoom on the stage

`touch-action: pan-y` on the flyer reader (part 3) and on the stage (part 4) blocks pinch zoom, so on a phone a visitor cannot zoom into a flyer page to read it. Use `pan-y pinch-zoom` on both.

Check at 412x730 and 844x390 with touch: a one-finger horizontal swipe still turns a page and steps a picture; a two-finger pinch with some sideways travel (CDP `Input.dispatchTouchEvent` with two points) turns and steps nothing and raises no error; a vertical pan behaves as in part 4.

## 6. Pack, checks, report

Re-pack with `--make-cards`. Re-run on the final pack: labels and containers (check 2, including the new stills and cards), data (check 3), first view weights and priorities (check 5), the live cells for both holding views (check 8), and page and console errors over every browser run (check 12).

Put "Part 4b" at the top of BUILD.md and keep everything below byte-exact: what changed, each check with its command and result, and anything left. Same public-repo rule as part 4: no PC paths, no people's names, nothing from picks.json beyond the data it makes. Plain ASCII punctuation.
