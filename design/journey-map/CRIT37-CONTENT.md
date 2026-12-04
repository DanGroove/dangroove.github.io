# Journey map: Dan's content (CRIT37-CONTENT)

On this brief's commit, after Dan's approved items (CRIT37-DAN.md and CRIT37-DAN-BUILD.md). Dan filled the doc "Journey map placeholders to fill" on 2026-12-03 and asked Claude to write the lines he left to us. These are his calls, not critique items: build them as written. The critics judge the result in round 4, with the round 3 and D builds.

You write the code, write and run the checks, and report what you measured. Claude reviews your build by hand afterwards, so report numbers and pictures; do not sign anything off as "looks right".

S below is /tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad. The frozen reference build is S/crit37/v37dan/ (journey-joined.html, journey-map.html), the same bytes as dist/ at this brief's commit. "v37dan" below means that build.

## What to do
1. Make E0 to E10 where they say. If a cause lives in another file, change it there and say which and why.
2. Add to `tools/crit37-test.mjs` one check per item (a CONTENT group beside DAN), exactly the check below, on both pages (joined and map alone) at the sizes unless the item says otherwise. Real input (mouse, keyboard and wheel; touch taps, drags and pinches through CDP). No timing measurements. CSS transitions and Web Animations run on real time: give any frame judged after a class change at least 400 ms of real time. Run each check on v37dan first and show it fails there where it can (a "stays as before" clause cannot; say so), then on your build.
3. Cross-checks: rest pictures of the overview, each stop, the X and explore's entry at 1920x950 and 412x915, v37dan against your build: every region that differs belongs to an item below, any other difference is a regression to fix. Every popup and sheet still placed, focusable and closing as before.
4. Re-run the DAN checks (D3 to D15) and the round 3 checks (C1 to C7). Nothing else from earlier rounds: the standing tests cover it.
5. Tests: `bash S/p56/tests26.sh`, all 12 exit 0, and `node tools/check.mjs`. Budgets: the runtime, standalone and joined limits as CRIT37-DAN left them may each rise by at most 1.5 KB for the code and copy (media are not counted), each with a dated note (2026-12-04, CRIT37-CONTENT); Claude tells Dan the rise.
6. Report in CRIT37-CONTENT-BUILD.md (new), with a picture gallery at S/codex/crit37e/pics/index.html.

Sizes: 1920x950 (DSF 1), 1440x900, 412x915 and 390x844 with touch, and 915x412 with touch for short landscape.

Limits on every item: no new work per frame while the camera moves; the lag parts' paths (17k to 17t-b) and the six L-guard sections (glidePrep, glideEval, pathWalk, tripRasters, tripLiveFrame, tripApply) byte-identical, and if an item can only be done through them, stop that item and report; explanatory comments kept and a new one for each new piece; the "Preview only | Depth" switch keeps its function; Diploma B untouched; hero copy untouched; red (#F0484F) stays reserved for the traveller, the X, find markers and the playhead; reduced motion keeps its plain document. All copy is plain text with curly quotes and apostrophes where the copy below has them; no em dashes.

## E0. Media: separate files, label-free, loaded on open
- Every picture and the clip are separate files in `media/` (a new folder beside data.mjs), referenced as `media/<name>`. Nothing is inlined. Make the web files only from these sources:
  - `S/codex/crit37e/media-src/` (originals copied from Dan's PC, checked label-free by Claude): `dan-photo.jpg` (his LinkedIn photo, 1600x1600), `ob-logo-transition.mp4` (his logo animation render, 1920x1080, 60 fps, 10.88 s, with an audio track to drop), `nbs-01.png` to `nbs-06.png` (1080x1920 frames at 10, 25, 40, 55, 70 and 85 percent of his Notable Building Series video "W1 TD Centre"), `melanoma.pdf` (the Melanoma Canada booklet, 56 pages of 540x720 pt), `one-king.pdf` (the 1 King Street W flyer, 11 pages of 792x612 pt; page 1 is the cover). melanoma.pdf holds the bytes `c2pa` and `jumb` inside the Adobe Stock XMP of its stock photos: that is not our label, and the PDF itself never goes into media/; render its pages to pixels only. Render PDF pages with annotations hidden (`pdftoppm -hide-annotations`, or pypdfium2 with `may_draw_forms=False`).
  - The repo's `src/assets/portfolio/safety-drives-us.png` (2536x1323) and `src/assets/portfolio/spill-the-beans.png` (5000x3333, already 3:2) from his old portfolio.
  Never use, copy, convert or read pixels from anything under /mnt/project-files/: those copies carry a provenance label and Dan ruled they never reach the repo or the site.
- Files and sizes: 3:2 pictures at 960x640, JPEG quality 80 to 84, at most 150 KB each, each made exactly as written:
  - `media/sdu-site.jpg`: the whole screenshot scaled to 960 wide (960x501) at the top of the picture, the 139 px below filled with the page's own white (sampled from its bottom rows), so the logo, the nav bar, the "SAFETY DRIVES US" title and "About Us" all show. Never crop its sides: the logo sits at the left edge and "CONTACT US" at the right.
  - `media/spill-the-beans.jpg`: the whole picture scaled to 960x640.
  - `media/nbs.jpg`: frames `nbs-02.png`, `nbs-04.png` and `nbs-06.png` (the lower third, the "Tenant insight" tag and the vacancy card) side by side, each scaled whole to 300x533, 12 px apart, centred on a 960x640 canvas of the map's ink #151314 (the chest popup's own ground). Nothing cropped from any frame.
  - `media/melanoma-spread.jpg`: PDF pages 4 and 5 (printed pages 2 and 3: "About this booklet" under its patterned header, and "The Skin" with its diagram) side by side as one spread (each page 480x640), rendered at 2x then scaled.
  - `media/melanoma-cover.jpg`: PDF page 1, the whole cover scaled to 450x600, centred on a 960x640 canvas of ink #151314.
  - `media/one-king.jpg`: page 1 cropped to the box x 0 to 504 pt, y 276 to 612 pt from the page's top left (3:2), rendered at 2x then scaled: the "1 KING Street W" name, the building's arched ground floor and the street (Claude rendered this box and checked it). The box's top stays below the agents' block (its last line ends at y 268 pt): no agent's name, title, phone number or email may show, not even a sliver; check the picture's top rows by eye in the gallery.
  - `media/dan-wanted.jpg`: `dan-photo.jpg` scaled to 640x640, at most 120 KB.
  - `media/ob-logo.mp4`: H.264 in MP4, yuv420p, `+faststart`, no audio track, 960x540, its whole length, at most 900 KB; with `media/ob-logo-end.jpg` (its last frame, 960x540, at most 60 KB) for reduced motion.
  - All of media/ at most 2.5 MB. Report each file's size, dimensions and source, and put a contact sheet of every media file in the gallery. Use ffmpeg, pdftoppm or pypdfium2, and Python (PIL) as installed; install nothing.
- Loading: no request for any media file before the visitor opens the card, chest, poster or reel that shows it: set `src` at open (the video also `preload="none"` until then). Prove it with a network log through a full journey that opens nothing, then one that opens each. A failed load shows the old "Piece to come" box in that frame, never a broken image. In the reduced-motion plain document the cards are always open: there the card pictures use `loading="lazy"` instead, and the network log shows none requested before it scrolls near them.
- Pack: `tools/pack.mjs` and `tools/pack-joined.mjs` copy media/ to dist/media/ and let `media/` references (only that folder) past the unpacked-reference guard. The code budgets do not count media; add a media check to `tools/check.mjs`: the limits above, every referenced file exists in media/ and in dist/media/, and no file under media/ contains the bytes `c2pa`, `jumb` or `com.anthropic`.

## E1. The serpent: no card
After a ship, no popup at all: the swallow, the file name and the SHIPPED stamp on the file are the whole gag. Remove `FIND_COPY.serpentLines` and the popup call after a ship (`findcreatures.mjs`, the `showPop` with `serpentFed` and `findSlot(FIND_COPY.serpentLines[...])`). If that popup was the ship's only change a screen reader hears, announce the ship through the find's existing name or status line; report what you used. Check: five pokes at 1440x900 and 412x915, no popup opens, focus and Escape behave as in v37dan, and no "Yours to write" box exists anywhere on the page after E1 to E7 (search the DOM after opening every find).

## E2. The beacon's three notes
- English lines, in order: "Squint at it. What do you see first?", "Print it out before you trust it.", "Check it at full size before it ships." (`FIND_COPY.beaconNotes[i].t` becomes plain strings; the "Yours to write" label goes).
- Each note's rune word becomes a word from its own line: "squint", "print", "check", at the same rune size, inside the note's box (`noteWidths` in `FIND_PLAY.beacon` may change to fit).
- Check, the sizes: the beam reads each note; each line on one row where it fits, else two balanced rows, inside the screen; the runes unclipped and centred in their box.

## E3. The rune stone's poster: a plain WANTED poster with Dan's photo
Dan: "just have it be a normal wanted poster and put my photo there also remove the hover effect. make sure the photo is square so adjust the height of the paper and the spacing of the words accordingly".
- The poster face shows `media/dan-wanted.jpg` in place of the drawn silhouette (`.pz-pic`): square, the full inner width of the poster between its side margins, uncropped (object-fit is not needed: the file is square). Alt text: "Dan".
- Remove the stock and brief slot at the poster's foot (`.poster-slot`, `FIND_COPY.poster.back`, `poster.foot`).
- Remove the hover tilt: the `pointermove` and `pointerleave` handlers on `.pz` and the tilt transform written each frame (`FIND_PLAY.rune.tilt` goes). The flip, the rubbing and the stamp's shake stay.
- The paper grows taller to fit the square photo (both faces share the box): re-space WANTED, the photo, ONE DESIGNER, the two lines and REWARD evenly, with the side and top margins the poster has now. The rubbing face keeps its stone undistorted: keep the rubbing's own 300x400 drawing and its pointer mapping exactly, centred on the taller paper, so rubbing still lands under the finger.
- The controls move with the new height (`controlTop`), and the sheet fit (findsheets.mjs) uses the new height, so the whole poster and its controls fit at every size.
- The PRINT stamp stays, 8 px or more clear of the photo and the words.
- Check, the sizes and 915x412: poster and controls inside the screen; the photo square (width equals height within 1 px) and inside the paper's margins; rubbing by real pointer reveals the cells under the pointer (as the current rubbing check); no tilt on hover (the transform is unchanged while the mouse moves across it); Flip it over and Close work by mouse, keyboard and touch; the photo requested only after the sheet opens.

## E4. The hammer game's line
`FIND_COPY.hammerFact` becomes the plain line "I love video games. A year of making them taught me I'd rather play them." under Start a run, with no "Yours to write" label. Check: two lines or fewer at 412x915 and at 915x412, inside the sheet.

## E5. The mugs: four lines from people Dan worked with
`FIND_COPY.horn[1]` becomes these four quotes, shown as a plain line in curly double quotes under "Skál.", no names:
1. "You are a great graphic designer and have a real eye for it. All the best!"
2. "You were a great addition to the team and a pleasure to work with."
3. "You're a great guy with lots of skill and your kindness will go a long way. Wishing you all the best!"
4. "I really appreciated all your hard work and collaborating with you. You're very skilled at your craft!"
(write the apostrophes as curly ’). The popup opens on a raise: the first raise shows quote 1, the raise after the first clink quote 2, and so on, back to 1 after 4 (from the find's own clink count). Check, the sizes: raise and clink five times; the quotes come in order 1, 2, 3, 4, 1; each fits the popup (no clipping, four lines or fewer at 412x915).

## E6. The longship's 2023 line
`FIND_COPY.longship` becomes the plain line "2023: A long year of job hunting. Lots of rowing, not much wind." under "The crossing of uncertainty", no "Yours to write" label. Check: fits its popup at the sizes.

## E7. Laurier: no piece, a new took line, and another case study in its chest
- Card: no picture box at all (no "Piece to come"); the card closes the gap. (Dan: "nothing from laurier".) Took with me: "How to show people where to go without telling them."
- Chest: Dan, "replace it with a different case study". The Laurier chest (`hoard-laurier`) holds Toronto's Notable Building Series: picture `media/nbs.jpg`, title "Toronto's Notable Building Series", kind 'screen'. A chest's top line names where its piece comes from: give each hoard a `from` field and build that line from it ("Lennard, 2026" for this one: the video quotes Q3 2026 figures; the others their own stop's short name, as today).
- Check, the sizes: the Laurier card has no picture box and nothing clipped; the chest opens with the picture and the title; its top line reads from `from`; the other chests' top lines equal v37dan's.

## E8. Card words
Replace these cards' copy (data.mjs, `copy`), keeping the card's structure (headline, paragraph, "Took with me" line):
- Mohawk: headline "Where I learned design." Paragraph "Everything I know about design started here. Over two years in the Advanced Diploma I learned type, layout, colour and branding, for print and for screens, and every project went up for critique." Took: "How to explain every choice I make on a page."
- HMC, again: took "How to keep a 26-page report consistent from cover to cover." (headline and paragraph stay).
- Interkom: headline "Agency pace." Paragraph "Four months and several clients at once. I created social graphics for Flato Markham Theatre, Art Windsor-Essex and JNAAG, and redesigned Melanoma Canada’s sixth edition booklet." Took: "How to work with multiple projects in a short timeline."
- Lennard: headline "All four crafts, one job." Paragraph "I started as a freelancer, came on as a junior and became the graphic designer. I design the marketing for commercial listings, edit and animate LennieTV as well as multiple videos for listings, and lay out The Q Market Commentary." Took: "Carry the idea from first sketch to final cut and everything in between."
- Laurier: E7. HMC Connections: unchanged (Dan confirmed he designed both the logo and the website).
Every card loses `draft: true`; change tools/check.mjs's draft rule to match (it now requires the flag). Check, the sizes and 915x412: each card's text inside the card, no clipping or overflow (`scrollHeight <= clientHeight` on the scrolling part where there is one), the button still at the card's foot.

## E9. Pieces on cards and in chests
Dan, 2026-12-03: he designed the Safety Drives Us logo and website; Galaxy Bites, Spill The Beans, Imaginable and Magdalena were Mohawk projects; the Melanoma booklet can show a few pages; the 1 King Street W flyer is OK to show with the agents' names and numbers cropped off.
- HMC Connections: card and chest show `media/sdu-site.jpg`; caption "Safety Drives Us website, 2020"; the chest title and the card's words stay.
- Mohawk: card shows `media/spill-the-beans.jpg`; caption "Spill The Beans app" (Mohawk has no chest). Not Galaxy Bites: its logo fills 83 percent of the picture's height, so the phone card's 16:7 crop would cut it.
- HMC, again: unchanged (the report cover on the card and in the chest).
- Interkom: card shows `media/melanoma-spread.jpg`, chest shows `media/melanoma-cover.jpg`; caption "Melanoma Canada booklet, 2022"; the chest title stays "Melanoma Canada booklet".
- Lennard: card and chest show `media/one-king.jpg`; caption "1 King Street W flyer, 2025"; the chest title stays "1 King Street W flyer".
- Laurier: E7 (no card picture; the chest holds the Notable Building Series).
- No "Piece to come" box is left on any card or in any chest once its file loads.
- Phone crop: on phones the card picture is a 16:7 crop of the 3:2 file (`object-fit: cover`). Give a card piece an optional focal point in its copy (`focus`, written to the img as `object-position`) and set it where the centre crop would cut the subject: `sdu-site.jpg` and `melanoma-spread.jpg` '50% 0%' (keep the nav bar and logo, the patterned header and both headings), `one-king.jpg` '50% 70%' (keep "KING" and "Street W" whole); the others stay centred. At 3:2 the file fits its frame exactly, so `focus` changes nothing there.
- Check, the sizes: each picture shows in its frame, 3:2 on wide cards and in chests (the phone card's 16:7 crop keeps the subject: the Safety Drives Us logo and title, the app screens, the booklet's header and headings, "KING" and "Street W"); requested only at open (E0); alt text equals the caption.

## E10. The ravens' memory reel: the logo animation
- The reel plays `media/ob-logo.mp4`: Dan's old logo turning into his 1B mark. Muted, `playsinline`, once per open, for its whole length; the ring and the time read the clip's real length (from `duration` once its metadata loads; until then the ring waits at 0). Reduced motion: no autoplay; show `media/ob-logo-end.jpg` as a still, with a play control that plays it once.
- The player keeps D8's placement and D9's words; the 16:9 clip fits inside the player without cropping the logos (letterbox inside the player if its ratio stays 16:11).
- The label: "Memory reel: a logo redesign, 2020" (never call it OneBurlington's logo: the client chose another). The "Reel to come" box goes.
- Check, the sizes: the clip plays to its end once (`ended` fires once, `currentTime` at the end within 0.1 s of `duration`), the time reads its length, the reel closes as in v37dan; reduced motion shows the still and plays only on press; nothing requested before the reel opens.

## Sign-off
These are Dan's own calls (his doc, his answers in the thread on 2026-12-03). Claude reviews the build; the critics judge it in round 4.
