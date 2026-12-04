# Journey map: the reel's camera on small phones, and four stale test clauses (CRIT37-D8)

On this brief's commit, after the round 4 build (62fb502, CRIT37-R4-BUILD.md) and the media commit (7a178fb: media/ and dist/media/ are now tracked; nothing in them changes). The critique loop on Preview 37 closed after five rounds. Dan answered its open calls on 2026-12-04; this brief builds the one that needs code, plus the test-only item the loop left open. Build exactly these two items.

You write the code, write and run the checks, and report what you measured. Claude reviews your build by hand afterwards, so report numbers and pictures; do not sign anything off as "looks right".

S below is /tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad. The frozen reference build is S/crit37/v37y/ (journey-joined.html, journey-map.html, media/), the same bytes as dist/ at this brief's commit. "v37y" below means that build.

## What to do

### G1. Raise the ravens' camera when the reel opens on a small phone (D8, Dan's answer 1b)
- Today, on a portrait phone, `o.sheetResize` (findcreatures.mjs, the `VIEW.phone` branch) moves the reel below the tree, the birds, "final.pdf" (`.jf-name`) and the serpent's head (`.jg-head`), at `next`, when it fits above `floor` (the timeline's or the go bar's top, minus 8). At 390x844 it does not fit (`next + ph/2 > floor`), so `o.reelBlocked` keeps the old placement, and the open reel covers "final.pdf" and the serpent's head. At 412x915 it fits.
- Dan chose the visual critic's fix: at open, only when that band is too short, raise the ravens' focus camera by the shortfall (`next + ph/2 - floor`, about 16 px at 390x844, zero at 412x915), so D8's own placement holds at 390 as it does at 412.
  - Raise only when the band is free (not `occupied` by a visible thought, which keeps the old placement as today), the shortfall is 24 px or less, and the ravens' group (the tree, both birds, the tally) stays 8 px or more below the reel's `ceiling` after the raise. Otherwise keep today's placement.
  - Do it with the existing focus re-aim that findhoards.mjs (line 122) and findhorn.mjs (line 62) use: `TRIP_EL.focusAim = {id, view, serial + 1}` then `stepsFocus(o.id, view)`, with the ravens' view (`findView`) moved so the camera's `ty` drops by the shortfall. The camera then eases with the focus swap while the iris grows. Place the reel at `next` against the camera before the raise, so its map anchor rises with the map.
  - When the reel closes (its Close, Escape, or the clip's end), re-aim back to the ravens' own view the same way, while the ravens still hold the camera. A reopen gets the same raise. A resize while the reel is open recomputes both. Leaving the find while the reel is open leaves no offset behind.
  - Reduced motion has no camera: nothing changes there. Desktop and sideways never take this branch: nothing changes there. The reel's scale (A7's floor), its words and its focus on Close stay as they are.
- Check, real input (taps on touch sizes, clicks and keys at 1440):
  - 390x844, both pages, motion: open the reel by tapping the ravens until Muninn brings it; at rest (iris done, then 400 ms or more), the reel's frame 8 px or more from "final.pdf", the serpent's head, the tree and both birds, and 8 px or more above the timeline's top and the go bar; inside the screen; the camera raised by the computed shortfall within 1 px; `o.reelFit` and the reel's type size equal to v37y; focus on the reel's Close. DAN's D8 cases at 390x844 now pass.
  - Then close it by a tap on its Close, and in a second run let the clip end, and in a third press Escape: at rest after the return, the camera within 1 px of the ravens' camera before the open, and focus where v37y puts it. Open it again: the same placement and raise.
  - With Huginn's thought showing in that band: today's placement and no raise.
  - Leave the find (Back) with the reel open: the next view's camera within 1 px of v37y's.
  - 412x915, both pages: the open reel's box and the camera within 0.5 px of v37y (no raise).
  - 360x740 and 375x667, map page (information): the shortfall, whether the raise applied, and the reel's gaps to the five things above.
  - Unchanged within 0.5 px of v37y with the reel open: 1440x900 (mouse), 844x390 and 915x412 (touch), and reduced motion at 390x844 and 412x915.
  - No console warning or error in any run.

### G2. Re-pin four stale builder-group clauses (I12, test only)
- Round 5's integrity critic confirmed these clauses still pin the design that F1, F3, F4 and content E2/E3 replaced, so they fail on a correct build (CRIT37-R4-BUILD.md, "All failures..."):
  - CONTENT E3 measures the rotated stamp's rectangle against full-width flex item boxes. Re-pin it to F3's signed measure: the stamp's circle (its box centre plus or minus 23 px times the paper's scale) 8 px or more from the text Range boxes of WANTED, the name, the lines and REWARD, and from the photo's box; inside the paper and clear of `.pz-fold`.
  - CONTENT E9 pins phone pieces to 16:7. Re-pin: 3:2 outside the reduced-motion document (F1), 16:7 inside it.
  - DAN D5 pins two gradient stops (`paint.length===3`). Re-pin to F4's three stops: paper at 0, paper at 0.35, paper with opacity 0 at 1.
  - ROUND3 C7 still expects a popup owner for the beacon and the rune. The beacon now shows notes (content E2) and the rune opens a sheet (content E3). Re-pin its four cases to what each find shows now, keeping the clause's intent (find out what it asserted for the popup, and assert the same of the current overlay). If a case has no current equivalent, report it for Claude's decision instead of removing it.
- Keep every other condition of each clause, loosen no tolerance, delete no case. Each re-pinned clause must pass on your build and still fail where the design it guards is missing: run E3, E9 and D5 on v37x as well (S/crit37/v37x/, which lacks F1, F3 and F4), and report both results with each clause's old and new wording.

## Checks, tests and budget
1. Before any change, copy dist/journey-joined.html and dist/journey-map.html to S/codex/crit37z/ref/, and every file you will change to S/codex/crit37z/start/.
2. Write G1's check as a new group in `tools/crit37-test.mjs` (D8CAM=1 runs it, like R4=1). Run it once on v37y, where the 390x844 cases should fail and the unchanged cases pass, and once on your build. Real input; no timing measurements; give any frame judged after a class change at least 400 ms of real time.
3. Rest pictures (the overview, each stop, the X, explore's entry) at 1440x900, 412x915, 390x844 and 844x390, v37y against your build: all pixel-equal, since the raise exists only while the reel is open.
4. The builder groups ROUND3, DAN, CONTENT, SIDEWAYS and R4: run once on your build and report every change from the round 4 results and why (expected: D8 4/4, D5 12/12, E3 14/14, E9 14/14, C7 4/4; D6 and D15 stay as accepted).
5. `bash S/p56/tests26.sh`, all 12 exit 0, and `node tools/check.mjs` exit 0.
6. Budget: the runtime, standalone and joined limits may each rise by at most 0.08 KB, with one dated note (2026-12-04, CRIT37-D8, Dan's answer 1b). If G1 measures more, stop and report its size before going on.
7. Report in CRIT37-D8-BUILD.md (new), with a picture gallery at S/codex/crit37z/pics/index.html: the open reel before and after at 390x844 (both pages), and at 412x915 and 360x740.

Limits: no new work per frame while the camera moves (the raise uses the existing focus swap); the lag parts' paths (17k to 17t-b) and the six L-guard sections (glidePrep, glideEval, pathWalk, tripRasters, tripLiveFrame, tripApply) byte-identical, and if G1 can only be done through them, stop and report; explanatory comments kept, and a new one for each new piece; the "Preview only | Depth" switch keeps its function; Diploma B untouched; Dan's content (copy, pictures, media) byte for byte.
