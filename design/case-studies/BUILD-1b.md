# Case studies prototype: part 1b build record (superseded in part by BUILD.md for part 1c)

Recorded on 2026-12-01 UTC. PART1B.md supersedes the four-chest data in PART1.md. The measurements below are for the seven-chest build. Use 1b-prefixed logs and shots-1b/ for this state; earlier output files were retained under the no-deletion rule. Human review has not been performed.

## Files

| File | Contents |
| --- | --- |
| data.js | All copy, draft flags, case records, row order, labels, client/app/soil colours and tokens. |
| shell.html | The inline page template. |
| .gitignore | Ignores dist/. |
| src/00-core.js | DOM helpers, clocks, easing, seeded drawings and shared marks. |
| src/10-content.js | Row overrides, repeated ids, safe text, draft wrappers, pictures and metadata helpers. |
| src/20-widgets.js | Evidence registry: sketch, wipe, maps, flip, phone, tablet and final cut. |
| src/30-dig.js | Trench, lazy case scrollers, measurements, stop navigation, fly and replay. |
| src/90-main.js | Hash routing, keyboard input, resize and review mode. |
| css/base.css | Type, header, controls, focus rings and review underlines. |
| css/a.css | Sky, case layers, bedrock, scrollers and Next bar. |
| css/h.css | Trench, track, responsive sizing and still buried state. |
| css/widgets.css | Evidence frames, devices and placeholders. |
| tools/pack.mjs | Offline packer and raster/SVG size reader. Reads the existing Outfit file. |
| tools/check.mjs | Data, colour, media and packed-content checks. |
| tools/drive.mjs | Playwright contexts, real-input helpers and state readers. |
| tools/matrix.mjs | All row stops at 11 sizes and 6 counts; saves partial results. |
| tools/cases.mjs | Case stop measurements and review screenshots. |
| tools/input.mjs | Pointing, keys, focus, wheel, touch, resize, reduced motion and replay. |
| tools/history.mjs | Opening, returning, Next chest, cold entry, history and fly rectangles. |
| tools/edge.mjs | Repeated/unknown ids, closed route, iframe, review, threshold and empty-case checks. |
| tools/missing.mjs | Missing-picture and empty-fact fixture, written only under OUT. |
| tools/compare.mjs | Paired reference/build screenshots and element rectangles. |
| tools/pixels.py | Exact pixel counts outside the preview toolbar box; uses installed Pillow. |
| BUILD.md | This build record. |

Generated, ignored outputs: dist/case-studies.html and dist/preview-body.html. All screenshots, fixtures, logs and measurement reports are under /tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out. Client pictures were read from the supplied folder and were not copied into source.

## Pack, open and test

From the repository root:

```sh
RUN=/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1
node design/case-studies/tools/pack.mjs --pictures "$RUN/pictures"
node design/case-studies/tools/check.mjs
node design/case-studies/tools/matrix.mjs
node design/case-studies/tools/cases.mjs
node design/case-studies/tools/input.mjs
node design/case-studies/tools/history.mjs
node design/case-studies/tools/edge.mjs
node design/case-studies/tools/missing.mjs
node design/case-studies/tools/compare.mjs
python design/case-studies/tools/pixels.py
```

Run `node --check` on data.js, every src/*.js and every tools/*.mjs. Playwright and Chromium are the supplied installations; the page itself has no library dependency. OUT can override the output directory in the browser tools. Create its shots-1b/ folder before using a different OUT.

Open dist/case-studies.html from disk. Append ?review to show draft underlines. A plain pack leaves them off by default; --review enables them in the full page too. preview-body.html is always in review mode and omits the outer document tags. A pack without --pictures embeds no pictures and uses placeholders. Every browser test here used a pack made with the supplied pictures folder.

## Check totals

| Check | Recorded count |
| --- | --- |
| Script syntax checks / errors | 16 / 0 |
| Case records / row entries / still buried | 8 / 7 / 1 |
| Static check errors | 0 |
| Colour literals outside data.js / source media files / forbidden packed strings | 0 / 0 / 0 |
| Row configurations / row stops | 66 / 393 |
| Row stops after any Keep digging step / fit flags | 236 / 0 |
| Case configurations / case stops | 20 / 85 |
| Sample layer stops / pictures whole and above fade | 30 / 30 |
| Input observations / focus stops / clipped focus / missing rings | 390 / 231 / 0 / 0 |
| History observations / open-and-return pairs | 196 / 72 |
| Edge observations / missing-picture fixture browser errors | 14 / 0 |
| Console/page errors in completed runs | 0 |
| Reference screenshot pairs | 14 |
| Review screenshots / reference and build comparison images | 132 / 28 |

The static check validates unique case ids, ROW membership, required fields, colours in CSS/JavaScript/SVG strings, source media exclusion and packed strings after data URIs are removed. The case with opens:false has 0 layers, no address field and no final-cut study. Cold entry at its id returns to an empty hash with 0 case scrollers.

## Row measurements

All 11 windows were tested with counts 3, 4, 5, 6, 7 and 8, using the overrides in PART1B.md. The following table gives the four-chest comparison and the default seven-chest row. Clearance is fade top minus lowest button bottom at the completed row stop, in px. A positive number is space above the fade. Crafts is whether stripes were displayed, including partly visible cards.

| Chests | Window | Layout | Stops incl. landing/bedrock | Keep digging | Dig scroll | Full row scroll | Button clearance | Crafts |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 4 | 1920x950 | one screen | 3 | no | 471 | 471 | 16.87 | yes |
| 4 | 1440x900 | one screen | 3 | no | 442 | 442 | 16.7 | yes |
| 4 | 1440x780 | one screen | 4 | yes | 372 | 512 | 16.31 | yes |
| 4 | 1366x650 | one screen | 4 | yes | 340 | 457 | 15.83 | no |
| 4 | 1280x720 | one screen | 4 | yes | 340 | 464 | 15.83 | no |
| 4 | 1024x768 | one screen | 4 | yes | 365 | 406 | 16.09 | no |
| 4 | 1000x850 | one screen | 3 | no | 413 | 413 | 61.28 | no |
| 4 | 768x1024 | track, 2 up | 5 | no | 514 | 514 | 151.58 | yes |
| 4 | 412x730 | track, 1 up | 6 | no | 351 | 351 | 53.91 | no |
| 4 | 390x844 | track, 1 up | 6 | no | 418 | 418 | 157.97 | no |
| 4 | 375x600 | track, 1 up | 7 | yes | 348 | 443 | 16.39 | no |
| 7 | 1920x950 | one screen | 3 | no | 471 | 471 | 45.58 | yes |
| 7 | 1440x900 | track, 4 up | 6 | no | 442 | 442 | 15.7 | yes |
| 7 | 1440x780 | track, 4 up | 7 | yes | 372 | 504 | 15.81 | yes |
| 7 | 1366x650 | track, 4 up | 7 | yes | 340 | 457 | 15.83 | no |
| 7 | 1280x720 | track, 4 up | 7 | yes | 340 | 457 | 16.33 | no |
| 7 | 1024x768 | track, 3 up | 7 | no | 365 | 365 | 15.39 | no |
| 7 | 1000x850 | track, 3 up | 7 | no | 413 | 413 | 47.17 | no |
| 7 | 768x1024 | track, 2 up | 8 | no | 514 | 514 | 151.58 | yes |
| 7 | 412x730 | track, 1 up | 9 | no | 351 | 351 | 53.91 | no |
| 7 | 390x844 | track, 1 up | 9 | no | 418 | 418 | 157.97 | no |
| 7 | 375x600 | track, 1 up | 10 | yes | 348 | 443 | 16.39 | no |

| Chests | Configurations | Stops | Fit flags after Keep digging |
| --- | --- | --- | --- |
| 3 | 11 | 44 | 0 |
| 4 | 11 | 49 | 0 |
| 5 | 11 | 56 | 0 |
| 6 | 11 | 70 | 0 |
| 7 | 11 | 80 | 0 |
| 8 | 11 | 94 | 0 |

There are 25 intermediate stops whose label is Keep digging. Their lower content is deliberately below the fade before that press; they are recorded with flags in the raw audit. Landing and bedrock are not row-fit stops. The completed row stops had 0 flags for every count; the 19 px exception at 1366x650 was not used.

Every stop has one line with label, scroll, fade top, button bottom, picture bottom, chest top, current chest, craft count and star errors in [1b-row-stops.txt](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/1b-row-stops.txt). Full rectangles and request lists are in [1b-row-matrix.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/1b-row-matrix.json).

Changes from the brief's section 6 table:

| Window / counts | Change or new number | Reason |
| --- | --- | --- |
| 1920x950, 4 | 16.87 px clear; brief rounded to 17 | Same row measurements, with the revised project copy. |
| 1440x900, 4 | 16.7 px clear; brief rounded to 17 | Same row measurements. |
| 1440x780, 4 and 5 | Keep digging remains; completed clearance is recorded in the audit | No preview toolbar is reserved above the row. |
| 1366x650, all counts | Completed buttons end about 16 px above the fade, rather than 19 px inside it | fitTrench and hMeasure now measure from the window top plus 8 px. |
| 1280x720, 4 and 5 | Keep digging remains; completed buttons clear the fade | The available top room replaces the preview toolbar measurement. |
| 1024x768, 4 and 5 | Keep digging remains; 4 is one screen and 5 is a three-up track | Removing the 34 px preview strip changes stop positions. |
| 1000x850, 768x1024, 412x730, 390x844, 4 and 5 | Layout and absence of Keep digging match the brief; new scroll positions are in the audit | Windows under 1200 px regain the preview's 34 px strip. |
| 375x600, 4 and 5 | Keep digging remains; completed buttons clear the fade | The scroller is 34 px taller without the preview strip. |
| 7 and 8 | New counts; 7 is one screen at 1738 px and a track at 1737 px | The existing 230 px minimum column rule is applied to the new data. |
| 1024x768, 7 | Three-up track without Keep digging; 15.39 px button clearance | Narrower track cards need less pit height than the four-chest columns. |

## Star, focus, gestures and resize

| Measurement | Count or range |
| --- | --- |
| Logged dug-state entries, including repeated before snapshots | 915 |
| Chest-to-star gap, min / max | 47.96 / 48.04 |
| Maximum dug-line end error | 0.04 |
| Maximum star-to-trail height error | 0 |
| Star-rule flags above 1 px | 0 |
| Pointed columns / left-and-right key moves | 7 / 12 |
| Keyboard focus observations / visible rings | 231 / 231 |
| Buried Enter/Space checks / changed hashes | 22 / 0 |
| Buried touch checks / opened case scrollers | 4 / 0 |

| Width | 8 px drag property | 20 px drag property | Stop after 43 px | Stop after 45 px | End resistance for -100 px | Start resistance for +100 px | Vertical scroll | Tap after vertical swipe |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 412 | 0 (unset) | -20.0px | 0 | 1 | -30.0px | 30.0px | 351 -> 622 | #39-spadina |
| 768 | 0 (unset) | -20.0px | 0 | 1 | -30.0px | 30.0px | 514 -> 821 | #39-spadina |

Next-bar focus is checked against the viewport and focus ring; content focus is also checked against the fade. The swipe traversed the still buried chest and continued to the following projects. At 1920x950 it stayed closed, had 0 burst elements and an outlined current button; the desktop and phone current-state screenshots are in shots-1b/. The track stop is the camera stop; currentIndex separately records the selected chest. The last visible card can be current without moving the camera.

| Resize observation | Scroll | Next label | Current chest / view | Track stop |
| --- | --- | --- | --- | --- |
| row resize 1000 | 413 | Next: Bedrock | oneburlington | 4 |
| row resize 412 | 351 | Next: Bedrock | oneburlington | 6 |
| row resize 1440 | 372 | Keep digging | oneburlington | 3 |
| row resize 768 | 514 | Next: Bedrock | oneburlington | 5 |
| row resize 1366 | 340 | Keep digging | oneburlington | 3 |
| row resize 1920 | 471 | Next: Bedrock | oneburlington | 0 |
| row bed resize | 982 | Back to the surface | oneburlington | 3 |
| case resize start | 1775 | Next: The flyer | case study | - |
| case resize 1000 | 1618 | Next: The flyer | case study | - |
| case resize 412 | 1687 | Next: The flyer | case study | - |
| case resize 1440 | 1800 | Next: The flyer | case study | - |
| case resize 768 | 1964 | Next: The flyer | case study | - |
| case resize 1366 | 1791 | Next: The flyer | case study | - |
| case resize 1920 | 1988 | Next: The flyer | case study | - |

| Wheel over Next bar | Before scroll | After scroll |
| --- | --- | --- |
| wheel over bar row | 471 | 651 |
| wheel over bar case | 1988 | 2168 |

Reduced motion: maximum computed transition duration 0 s, maximum animation duration 0 s; the row press landed at scroll 351, and replay returned to scroll 0 with label Dig down. Input records: [1b-input.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/1b-input.json).

## Addresses and history

Per-step companion: [1b-history-steps.md](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/1b-history-steps.md).

| Measurement | Number |
| --- | --- |
| Opening sources per chest / return methods / opening chests / widths | 2 / 3 / 6 / 2 |
| Open-and-return pairs | 72 |
| Maximum row scroll change on return | 0 |
| Maximum camera offset change on return | 0 |
| Returned current chest mismatches | 0 |

Each opening chest was tested from its button and picture, returning with browser Back, All case studies and Escape, at 1920x950 and 412x730. Next chest walked 39-spadina -> notable-buildings -> make-the-move -> hmc-website -> hmc-annual-report -> oneburlington -> row. It skipped lennietv. Back and Forward were then exercised. New case studies opened at scroll 0.

| Step | Hash | Row scroll | Track stop | Current chest |
| --- | --- | --- | --- | --- |
| 1920 chain next 0 | #notable-buildings | row saved | row saved | row saved |
| 1920 chain next 1 | #make-the-move | row saved | row saved | row saved |
| 1920 chain next 2 | #hmc-website | row saved | row saved | row saved |
| 412 chain next 0 | #notable-buildings | row saved | row saved | row saved |
| 1920 chain next 3 | #hmc-annual-report | row saved | row saved | row saved |
| 412 chain next 1 | #make-the-move | row saved | row saved | row saved |
| 1920 chain next 4 | #oneburlington | row saved | row saved | row saved |
| 412 chain next 2 | #hmc-website | row saved | row saved | row saved |
| 1920 chain next 5 | (empty) | 471 | 0 | oneburlington |
| 1920 chain Back | #oneburlington | row saved | row saved | row saved |
| 1920 chain Forward | (empty) | 471 | 0 | oneburlington |
| 412 chain next 3 | #hmc-annual-report | row saved | row saved | row saved |
| 412 chain next 4 | #oneburlington | row saved | row saved | row saved |
| 412 chain next 5 | (empty) | 351 | 6 | oneburlington |
| 412 chain Back | #oneburlington | row saved | row saved | row saved |
| 412 chain Forward | (empty) | 351 | 6 | oneburlington |
| 1920 non-row return | (empty) | 471 | 0 | notable-buildings |
| 1920 cold hmc-website | #hmc-website | row saved | row saved | row saved |
| 1920 cold return hmc-website | (empty) | 0 | 0 | 39-spadina |
| 1920 cold 1-king-street-west | #1-king-street-west | row saved | row saved | row saved |
| 1920 cold return 1-king-street-west | (empty) | 0 | 0 | 39-spadina |
| 1920 cold buried | (empty) | 0 | 0 | 39-spadina |
| 412 non-row return | (empty) | 351 | 1 | notable-buildings |
| 412 cold hmc-website | #hmc-website | row saved | row saved | row saved |
| 412 cold return hmc-website | (empty) | 0 | 0 | 39-spadina |
| 412 cold 1-king-street-west | #1-king-street-west | row saved | row saved | row saved |
| 412 cold return 1-king-street-west | (empty) | 0 | 0 | 39-spadina |
| 412 cold buried | (empty) | 0 | 0 | 39-spadina |

For case-visible steps, the saved row measurement is in the preceding before/saved record. Every opening and return, with its hash, saved scroll, camera offset, track stop and current chest, is in [1b-history.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/1b-history.json). The separate sample returned to the same saved row state. Cold sample and HMC website returns left a fresh row at scroll 0. The repeated case opened at #39-spadina-2.

The body-only viewer opened #39-spadina inside its frame and browser Back restored an empty frame hash. Playwright waits for a main-frame navigation on page.goBack; that wait is bounded at 1500 ms and times out for this iframe-only history change. The frame hash is read after the action and was empty. This is one handled navigation-wait timeout, separate from console/page errors.

## Opened case studies and replay

Both 1-king-street-west and make-the-move were walked at 1920x950, 1440x900, 1024x768, 412x730 and 390x844. The other opening projects were walked at desktop and phone sizes for the requested screenshots. The sample has 8 stops including top and bedrock; the empty stand-in has 3: Dig down, Next: Bedrock and Back to the surface.

| Case | Window | Stop | Label | Scroll | Layer | Picture top / bottom | Fade top | Whole and above fade |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1-king-street-west | 390x844 | 0 | Dig down | 0 | - | - / - | 740 | - |
| 1-king-street-west | 390x844 | 1 | Next: The post | 1211 | mail | 477 / 640 | 740 | 1 |
| 1-king-street-west | 390x844 | 2 | Next: The flyer | 1743 | post | 454 / 618 | 740 | 1 |
| 1-king-street-west | 390x844 | 3 | Next: The maps | 2252 | flyer | 475 / 626 | 740 | 1 |
| 1-king-street-west | 390x844 | 4 | Next: The photo | 2708 | maps | 477 / 640 | 740 | 1 |
| 1-king-street-west | 390x844 | 5 | Next: First sketch | 3240 | photo | 477 / 640 | 740 | 1 |
| 1-king-street-west | 390x844 | 6 | Next: Bedrock | 3771 | sketch | 477 / 641 | 740 | 1 |
| 1-king-street-west | 390x844 | 7 | Back to the surface | 4279 | - | - / - | 740 | - |
| 1-king-street-west | 412x730 | 0 | Dig down | 0 | - | - / - | 626 | - |
| 1-king-street-west | 412x730 | 1 | Next: The post | 1164 | mail | 408 / 583 | 626 | 1 |
| 1-king-street-west | 412x730 | 2 | Next: The flyer | 1687 | post | 408 / 583 | 626 | 1 |
| 1-king-street-west | 412x730 | 3 | Next: The maps | 2211 | flyer | 427 / 586 | 626 | 1 |
| 1-king-street-west | 412x730 | 4 | Next: The photo | 2676 | maps | 430 / 606 | 626 | 1 |
| 1-king-street-west | 412x730 | 5 | Next: First sketch | 3222 | photo | 430 / 605 | 626 | 1 |
| 1-king-street-west | 412x730 | 6 | Next: Bedrock | 3767 | sketch | 430 / 606 | 626 | 1 |
| 1-king-street-west | 412x730 | 7 | Back to the surface | 4355 | - | - / - | 626 | - |
| 1-king-street-west | 1024x768 | 0 | Dig down | 0 | - | - / - | 636 | - |
| 1-king-street-west | 1024x768 | 1 | Next: The post | 1080 | mail | 284 / 536 | 636 | 1 |
| 1-king-street-west | 1024x768 | 2 | Next: The flyer | 1615 | post | 284 / 537 | 636 | 1 |
| 1-king-street-west | 1024x768 | 3 | Next: The maps | 2356 | flyer | 309 / 627 | 636 | 1 |
| 1-king-street-west | 1024x768 | 4 | Next: The photo | 2984 | maps | 283 / 536 | 636 | 1 |
| 1-king-street-west | 1024x768 | 5 | Next: First sketch | 3519 | photo | 283 / 536 | 636 | 1 |
| 1-king-street-west | 1024x768 | 6 | Next: Bedrock | 4054 | sketch | 283 / 536 | 636 | 1 |
| 1-king-street-west | 1024x768 | 7 | Back to the surface | 4551 | - | - / - | 636 | - |
| 1-king-street-west | 1440x900 | 0 | Dig down | 0 | - | - / - | 768 | - |
| 1-king-street-west | 1440x900 | 1 | Next: The post | 1088 | mail | 350 / 732 | 768 | 1 |
| 1-king-street-west | 1440x900 | 2 | Next: The flyer | 1775 | post | 350 / 733 | 768 | 1 |
| 1-king-street-west | 1440x900 | 3 | Next: The maps | 2760 | flyer | 296 / 750 | 768 | 1 |
| 1-king-street-west | 1440x900 | 4 | Next: The photo | 3478 | maps | 349 / 727 | 768 | 1 |
| 1-king-street-west | 1440x900 | 5 | Next: First sketch | 4165 | photo | 350 / 733 | 768 | 1 |
| 1-king-street-west | 1440x900 | 6 | Next: Bedrock | 4853 | sketch | 348 / 713 | 768 | 1 |
| 1-king-street-west | 1440x900 | 7 | Back to the surface | 5485 | - | - / - | 768 | - |
| 1-king-street-west | 1920x950 | 0 | Dig down | 0 | - | - / - | 818 | - |
| 1-king-street-west | 1920x950 | 1 | Next: The post | 1159 | mail | 301 / 802 | 818 | 1 |
| 1-king-street-west | 1920x950 | 2 | Next: The flyer | 1988 | post | 301 / 802 | 818 | 1 |
| 1-king-street-west | 1920x950 | 3 | Next: The maps | 3048 | flyer | 305 / 798 | 818 | 1 |
| 1-king-street-west | 1920x950 | 4 | Next: The photo | 3877 | maps | 301 / 802 | 818 | 1 |
| 1-king-street-west | 1920x950 | 5 | Next: First sketch | 4706 | photo | 301 / 802 | 818 | 1 |
| 1-king-street-west | 1920x950 | 6 | Next: Bedrock | 5535 | sketch | 300 / 785 | 818 | 1 |
| 1-king-street-west | 1920x950 | 7 | Back to the surface | 6200 | - | - / - | 818 | - |
| make-the-move | 390x844 | 0 | Dig down | 0 | - | - / - | 740 | - |
| make-the-move | 390x844 | 1 | Next: Bedrock | 310 | - | - / - | 740 | - |
| make-the-move | 390x844 | 2 | Back to the surface | 710 | - | - / - | 740 | - |
| make-the-move | 412x730 | 0 | Dig down | 0 | - | - / - | 626 | - |
| make-the-move | 412x730 | 1 | Next: Bedrock | 292 | - | - / - | 626 | - |
| make-the-move | 412x730 | 2 | Back to the surface | 668 | - | - / - | 626 | - |
| make-the-move | 1024x768 | 0 | Dig down | 0 | - | - / - | 636 | - |
| make-the-move | 1024x768 | 1 | Next: Bedrock | 341 | - | - / - | 636 | - |
| make-the-move | 1024x768 | 2 | Back to the surface | 573 | - | - / - | 636 | - |
| make-the-move | 1440x900 | 0 | Dig down | 0 | - | - / - | 768 | - |
| make-the-move | 1440x900 | 1 | Next: Bedrock | 370 | - | - / - | 768 | - |
| make-the-move | 1440x900 | 2 | Back to the surface | 583 | - | - / - | 768 | - |
| make-the-move | 1920x950 | 0 | Dig down | 0 | - | - / - | 818 | - |
| make-the-move | 1920x950 | 1 | Next: Bedrock | 381 | - | - / - | 818 | - |
| make-the-move | 1920x950 | 2 | Back to the surface | 579 | - | - / - | 818 | - |

| Replay observation | Number or state |
| --- | --- |
| 250 ms samples | 62 |
| Slider value min / max | 5 / 95 |
| Map views observed | am, loc |
| Booklet captions observed | Amenities / 3 of 6, Cover / 1 of 6, The offering / 2 of 6 |
| Final scroll / label | 0 / Dig down |
| Wheel, touch, press and key cancellations | 4 |

The bar read Stop the replay while the tour ran. Sketch, post and e-blast use their arrival/scroll move; the photo sweeps, maps build the selected view and the booklet turns two pages. The zero-layer stand-in rendered 0 layer rows, 0 table-of-contents lists, 0 replay buttons, 0 took sections, 3 facts and 1 final-cut item. An unknown evidence kind rendered 1 placeholder without a page error. The missing-picture fixture rendered 2 facts after an empty role was omitted, and a placeholder of 725.69 x 453.55 px, ratio 1.60003.

Fly rectangles, x / y / width / height, in px:

| Window | Cover | Source at opening | Destination after fly |
| --- | --- | --- | --- |
| 1920 | 39-spadina | 141.44 / 430.12 / 101.11 / 113.92 | 772 / 154.45 / 402.53 / 453.55 |
| 412 | 39-spadina | 130.97 / 304.45 / 102.05 / 114.97 | 68 / 329.95 / 121.8 / 137.23 |

The fly used spa-cover for 39 Spadina, rather than the sample cover. It ran for 760 ms using the preview's quartic easing. The start sample taken 40 ms after input is retained in the history log; the source column above is the cover rectangle before opening. Case stop records: [1b-case-stops.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/1b-case-stops.json).

## Comparison with the preview

Re-run because fit, focus and resize fixes extend beyond the data and closed-chest state. These are matching five-chest review-mode states at 1920x950 and 1440x900. The preview toolbar's measured rectangle was excluded. Different counts any changed RGB channel; over 8 counts a largest channel change greater than 8.

| Window | State | Compared pixels | Different pixels | Over 8 | Different percent |
| --- | --- | --- | --- | --- | --- |
| 1920x950 | landing | 1808580 | 18732 | 10626 | 1.036 |
| 1920x950 | dug-in | 1808580 | 87547 | 52773 | 4.841 |
| 1920x950 | fourth-chest | 1808580 | 87545 | 52773 | 4.841 |
| 1920x950 | bedrock | 1808580 | 15195 | 4381 | 0.84 |
| 1920x950 | case-top | 1808580 | 107749 | 47679 | 5.958 |
| 1920x950 | layer-1 | 1808580 | 21067 | 4852 | 1.165 |
| 1920x950 | layer-2 | 1808580 | 22288 | 5869 | 1.232 |
| 1440x900 | landing | 1280580 | 14108 | 6730 | 1.102 |
| 1440x900 | dug-in | 1280580 | 57421 | 31354 | 4.484 |
| 1440x900 | fourth-chest | 1280580 | 57421 | 31354 | 4.484 |
| 1440x900 | bedrock | 1280580 | 5006 | 2992 | 0.391 |
| 1440x900 | case-top | 1280580 | 53235 | 22786 | 4.157 |
| 1440x900 | layer-1 | 1280580 | 16137 | 3080 | 1.26 |
| 1440x900 | layer-2 | 1280580 | 34905 | 5694 | 2.726 |

| Difference larger than a few pixels | Reason |
| --- | --- |
| HMC cover, title and line; OneBurlington title; related draft underlines in visible row content, including the upper part of bedrock views | The preview row is mapped to the HMC annual report project and the revised OneBurlington name from PART1B.md. The cover is the supplied report front page. |
| Hero device heights: tablet +9.03 px and phone +8.53 px at 1920; tablet +5.97 px and phone +5.64 px at 1440 | Ratios now use raster pixels: post 750x1625 and mail 984x1416, rather than the preview's typed device ratios. Bottom alignment and the requested widths/gaps remain. |
| Phone/tablet evidence frame widths at the first two layer stops | The same raster metadata supplies the evidence aspect ratios inside the unchanged pits. |
| Illustrator tile letters omitted wherever that tile is visible | Required by the packed-string rule; the full Illustrator tool name remains. |
| Sample year underline | 2023 to now carries the draft flag explicitly required by PART1.md. |

The captured geometry for sky, landing headline, ground, first column, pit, row button, layer mark, niche and fade had no displacement over 1 px in these desktop pairs. Only the hero device-size differences above exceeded 1 px in the recorded geometry. These counts are not a visual review verdict. Pixel and rectangle details: [1b-pixel-counts.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/1b-pixel-counts.json). Paired images are under compare-1b/.

## Offline output and review pictures

| Full-walk request log | Reported requests | Other than file/data |
| --- | --- | --- |
| network-input | 16 | 0 |
| network-history | 18 | 0 |
| network-edge | 11 | 0 |

The request lists retain every request event reported by Chromium during those walks. Data resources did not emit request events in these runs. Remote requests were also blocked by the browser context route; any resulting console error would have been recorded.

| Packed output | Bytes |
| --- | --- |
| case-studies.html | 2096092 |
| preview-body.html | 2095917 |

The pack contains 25 supplied pictures: 24 raster files and 1 inline SVG, plus the existing 32292-byte Outfit font. It reads that font in place.

| Review pictures in shots-1b/ | Count |
| --- | --- |
| Default row, every stop at all 11 sizes | 80 |
| Five-chest row, every stop at 1920x950 and 412x730 | 10 |
| Still buried current, desktop and phone | 2 |
| Seven opening case studies, top and bedrock, desktop and phone | 28 |
| Sample case, each of six layer stops, desktop and phone | 12 |
| Total | 132 |

Names are <count>-<width>x<height>-<state>.png. Case names are included in the state. Start the hand review with 7-1366x650-stop-2.png, 7-1920x950-still-buried-current.png and 7-412x730-still-buried-current.png.

## Port changes, fixes and remaining scope

| Change / fix | What it addresses |
| --- | --- |
| Illustrator tile letters omitted | The preview two-letter tile mark conflicts with the packed-string rule. The tile colour and the full tool name are retained. The mark is left out rather than encoded in pieces. |
| Only the trench is constructed | Shafts, tunnel, preview switch, About panel and toast were removed as instructed. |
| Header mark spoken name is Dan | Uses the allowed name in the page copy while retaining the preview mark drawing. |
| Content and colour tokens in data.js; root tokens are packed before paint | Removes literal copy and colours from the page implementation, including shadows, fade, app tiles and soil. |
| Seven-entry ROW, opens:false and skipped routes | Implements the project split, the closed chest and independent duplicate ids without a fixed chest count. |
| Lazy cases and registry-owned hooks | Every opening case can be built from its data. Unknown kinds use a placeholder; unknown fields are ignored. |
| Hash routing and invalid/closed hash normalization | Back/Forward and iframe history work without pushState. Closed entries never construct a case scroller. |
| Source cover chosen from the opened row id | Removes the fixed sample-cover fly. Fly only runs when both rectangles are on screen; between cases there is only the fade. |
| Row state retained and nearest visible track stop used on return/resize | Keeps scroll and camera offset when the opened card was already visible. A case reached through Next chest can select a later stop. A last visible card can be current without shifting the row. |
| Pointer movement is ignored for 380 ms on row return | Prevents a stationary mouse from changing the restored current chest as the case fades away. |
| Surface resets the track current chest to its first card | Fixes a tap after a vertical swipe and a trip through bedrock: the card and camera now agree when digging in again. |
| Maps widget is capped by its fit container | Removes the 1920x950 overflow caused by the widget's width specificity. |
| Case stop calculation also clears the actual evidence bottom | Moves the 1024x768 booklet stop enough to put the whole piece above the fade; observed layer stops are in the case table. |
| Focus keeps controls 8 px above the fade | Brings bedrock links clear on short screens, for both Tab and Shift+Tab. |
| Missing final pages keep their declared aspect ratio; placeholders retain widget classes and frames | Fixes the collapsed final-cut placeholder and contains missing pieces in comparison, maps and booklet widgets. |
| Preview top strip and toolbar measurements removed | Measures against the window top plus 8 px, restoring 34 px of height below 1200 px. |
| Review is a query or packed flag | Draft flags stay in data. The only mode style difference is the underline. |
| Evidence and device ratios use packed pixel sizes | Required departure from the preview's handwritten picture ratios; layout boxes still retain the preview's dimensions. |

Source writes were confined to design/case-studies/ and the run output folder. No git commands, package installation, network fetch, deletion or other agent was used. No site integration or publication was performed.

The initial longer matrix run was terminated after 63 of 66 configurations. The completed run uses eight independent browser contexts and records all 66. One fixed-delay capture at 5 chests, 390x844, stop 5 measured a 45.9 px star gap while the transition was still running. That capture is retained in 1b-row-matrix-before-settle.json and 1b-row-stops-before-settle.txt. The final audit waits for the geometric star/line alignment with a 4 s bound before recording each stop. The iframe Back driver bounds the main-frame wait as described above. A diagnostic field was corrected to separate the camera stop from the current chest index before the final input/history logs were produced.

Remaining scope: the six real opening projects have stand-in final cuts and 0 process layers; the supplied sample has 6. LennieTV has no case study yet. Clip, grouped pictures, a long browser page and held-back evidence widgets remain unbuilt, as requested. Work, Let's talk and the site-header links are inert. The no-pictures pack path is implemented; the browser matrix uses the supplied pictures throughout. A person still needs to review the pictures and draft copy.
