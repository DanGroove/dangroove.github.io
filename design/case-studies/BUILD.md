# Case studies prototype: part 1c build record

Part 1c measurements replace the part 1b row tables. The part 1b record (the full file list, the case study, replay and fly tables, and the part 1 fixes) is kept in [BUILD-1b.md](BUILD-1b.md). The four fixes below were implemented in the existing prototype. These are measurements, not a hand-review verdict.

## Files

| Changed file | What it holds / change |
| --- | --- |
| data.js | Restores the Illustrator mark as the single string Ai. The seven-project data and draft flags are retained. |
| src/30-dig.js | Separates current chest from camera stop; Next/Back, arrows, pointing, focus and swipes; surface and resize state; delayed buried reveal; button without an arrow. |
| css/h.css | Fades whole earlier columns with camera motion and fades the buried placeholder only while dug in. |
| tools/check.mjs | Case-sensitive uppercase word rule, other names case-insensitive, optional --packed fixture input. |
| tools/drive.mjs | Current/camera/visibility readers, settled-frame wait, phase output folders. |
| tools/matrix.mjs | All 3-8 chest row stops at the 11 sizes; review screenshots for this part. |
| tools/history.mjs | Part 1b history set extended to 1440x900. |
| tools/checker-fixtures.mjs (new) | Checks the tile string, uppercase fixture and mixed-case forbidden-name fixtures. |
| tools/track-input.mjs (new) | Directed track input, focus, opening/return, swipes, resize, buried reveal, maps shots and reduced motion. |
| tools/margins.mjs (new) | Captures each chest stop and a control row with the same first visible card. |
| tools/margin-pixels.py (new) | Left-margin pixel comparison using installed Pillow. |
| BUILD.md | This report and the updated tables. |

Existing shell.html, .gitignore, src/00-core.js, src/10-content.js, src/20-widgets.js, src/90-main.js, css/base.css, css/a.css, css/widgets.css and the other part 1b tools remain in place. dist/ is ignored. Packed outputs and screenshots contain the supplied client pictures; no picture file was added to source.

## Pack, open and test

From the repository root:

```sh
RUN=/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1
mkdir -p "$RUN/out/shots-1c"
node design/case-studies/tools/pack.mjs --pictures "$RUN/pictures"
node design/case-studies/tools/check.mjs
node design/case-studies/tools/checker-fixtures.mjs
node design/case-studies/tools/matrix.mjs
node design/case-studies/tools/track-input.mjs
node design/case-studies/tools/history.mjs
node design/case-studies/tools/margins.mjs
python design/case-studies/tools/margin-pixels.py
```

Run `node --check` on data.js, src/*.js and tools/*.mjs. The two Python tools were parsed, and the margin tool was run. The page uses plain HTML, CSS and classic scripts; the browser tools use the installed Playwright and Chromium. OUT can override the output directory. PHASE defaults to 1c; logs use 1c- and review images use shots-1c/.

Open dist/case-studies.html from disk; ?review enables draft underlines. --review enables them in the full packed page too. preview-body.html has no outer document tags and always enables review. All browser runs used a pack with --pictures and the supplied folder. JOBS=4,5 REPORT=point-input.json can run selected track-input jobs; jobs 0-3 are the four next/return flows, 4-5 pointing/arrows, 6-7 touch, 8-11 focus, 12 resize, 13 buried, 14-15 maps and 16 reduced motion.

## Part 1c fixes

| Fix | Implementation and observed result |
| --- | --- |
| Current chest and camera are independent | Next and Right use current+1; Back and Left use current-1. The camera takes the nearest stop that shows that chest whole. The bar names the following chest, and its in-row Back arrow is left whenever current > 0. One-screen stepping is retained. |
| Track pointing and focus | Only a whole visible column takes a pointer selection. Actual pointer movement is used, so a stationary pointer does not undo a key press or resize. Focus selects the button's chest and reveals it. Track focus brings the row underground when necessary. The 380 ms return guard is retained. |
| Swipe selection | A swipe changes the camera by one stop. It keeps the current chest if that chest still shows whole; otherwise it selects the nearest whole chest. The 10 px follow, 44 px commit threshold and 30 percent end resistance remain. |
| Return and resize | The opened/current chest is retained underground and the nearest camera stop is used. At the surface a track is reset to chest 0, including the resize-before-pointer-measurement case. |
| Earlier-column slivers | Every column before the camera's first visible column gets opacity 0 and fades over the camera move. The class covers the whole column and leaves the trail and dug line outside it. Opacity does not remove keyboard stops. |
| Buried placeholder | The empty pit remains on landing. The placeholder fades at its turn in the dig wave, and hides on surfacing. A generation counter rejects reveal timers from a previous dig. The lid remains closed and no burst is built. |
| Buried button | It contains only the data-driven Still buried text, with 0 arrows, aria-disabled=true and its existing outlined style. |
| Illustrator mark and word rule | Ai is restored with the existing colour tokens. Only the uppercase word AI is banned case-sensitively; the other forbidden names retain case-insensitive word matching. Hit counts are retained. |

The part 1b maps-fit, booklet-stop, focus-clearance, lazy case, hash routing, missing-picture and row-state fixes were retained. No new evidence kind or project layer was built.

## Check totals

| Check | Recorded number |
| --- | --- |
| JavaScript syntax checks / errors | 19 / 0 |
| Python tools parsed / errors | 2 / 0 |
| Static errors / source media / colour literals / forbidden packed hits | 0 / 0 / 0 / 0 |
| Word fixtures / mismatches | 9 / 0 |
| Row configurations / stops | 66 / 454 |
| Completed row fit flags | 0 |
| Intermediate Keep digging captures with button-over-fade flags | 25 |
| Input observations / final assertion failures | 482 / 0 |
| Focus rectangles / clipped / missing rings | 84 / 0 / 0 |
| History observations / return pairs | 293 / 108 |
| Margin pairs / compared pixels / pixels over 2 | 28 / 605761 / 0 |
| Earlier columns with nonzero settled opacity | 0 |
| Console/page errors | 0 |
| Review screenshots | 42 |

| Word fixture | Expected hits | Observed hits | Process exit |
| --- | --- | --- | --- |
| Ai | 0 | 0 | 0 |
| AI | 1 | 1 | 1 |
| cLAUDE | 1 | 1 | 1 |
| cODEX | 1 | 1 | 1 |
| oPENAI | 1 | 1 | 1 |
| gPT | 1 | 1 | 1 |
| cHATGPT | 1 | 1 | 1 |
| fABLE | 1 | 1 | 1 |
| oPUS | 1 | 1 | 1 |

The uppercase and forbidden-name fixture exits are expected failures of the checker. The full packed page reports 0 hits. Details: [1c-checker-fixtures.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/1c-checker-fixtures.json), [1c-static.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/1c-static.json) and [1c-syntax.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/1c-syntax.json).

## Row tables

Total stops include landing and bedrock. On a track the chest-stop count is now the chest count; the camera can stay at the same stop for several chest selections. A Keep digging stop remains where needed. Clearance is fade top minus the lowest visible button bottom, after any Keep digging press.

### 4 chests

| Window | Layout | Total stops | Chest stops | Camera stops | Keep | Dig / full row scroll | Button clearance px | Crafts |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1920x950 | one screen | 3 | 1 | 1 | no | 471 / 471 | 16.87 | yes |
| 1440x900 | one screen | 3 | 1 | 1 | no | 442 / 442 | 16.7 | yes |
| 1440x780 | one screen | 4 | 1 | 1 | yes | 372 / 512 | 16.31 | yes |
| 1366x650 | one screen | 4 | 1 | 1 | yes | 340 / 457 | 15.83 | no |
| 1280x720 | one screen | 4 | 1 | 1 | yes | 340 / 464 | 15.83 | no |
| 1024x768 | one screen | 4 | 1 | 1 | yes | 365 / 406 | 16.09 | no |
| 1000x850 | one screen | 3 | 1 | 1 | no | 413 / 413 | 61.28 | no |
| 768x1024 | track, 2 up | 6 | 4 | 3 | no | 514 / 514 | 151.58 | yes |
| 412x730 | track, 1 up | 6 | 4 | 4 | no | 351 / 351 | 53.91 | no |
| 390x844 | track, 1 up | 6 | 4 | 4 | no | 418 / 418 | 157.97 | no |
| 375x600 | track, 1 up | 7 | 4 | 4 | yes | 348 / 443 | 16.39 | no |

### 7 chests

| Window | Layout | Total stops | Chest stops | Camera stops | Keep | Dig / full row scroll | Button clearance px | Crafts |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1920x950 | one screen | 3 | 1 | 1 | no | 471 / 471 | 45.58 | yes |
| 1440x900 | track, 4 up | 9 | 7 | 4 | no | 442 / 442 | 15.7 | yes |
| 1440x780 | track, 4 up | 10 | 7 | 4 | yes | 372 / 504 | 15.81 | yes |
| 1366x650 | track, 4 up | 10 | 7 | 4 | yes | 340 / 457 | 15.83 | no |
| 1280x720 | track, 4 up | 10 | 7 | 4 | yes | 340 / 457 | 16.33 | no |
| 1024x768 | track, 3 up | 9 | 7 | 5 | no | 365 / 365 | 15.39 | no |
| 1000x850 | track, 3 up | 9 | 7 | 5 | no | 413 / 413 | 47.17 | no |
| 768x1024 | track, 2 up | 9 | 7 | 6 | no | 514 / 514 | 151.58 | yes |
| 412x730 | track, 1 up | 9 | 7 | 7 | no | 351 / 351 | 53.91 | no |
| 390x844 | track, 1 up | 9 | 7 | 7 | no | 418 / 418 | 157.97 | no |
| 375x600 | track, 1 up | 10 | 7 | 7 | yes | 348 / 443 | 16.39 | no |

| Count | Configurations | Total stops | Final row flags |
| --- | --- | --- | --- |
| 3 | 11 | 45 | 0 |
| 4 | 11 | 50 | 0 |
| 5 | 11 | 61 | 0 |
| 6 | 11 | 87 | 0 |
| 7 | 11 | 97 | 0 |
| 8 | 11 | 114 | 0 |

There are 0 failed completed stops for every count. Intermediate Keep digging captures can show content below the fade before the next vertical press; those flags remain in the raw log and are not treated as completed-row measurements. Landing and bedrock are outside the row-fit condition. The 1366x650 19 px allowance was not needed. Every stop, including label, scroll, fade top, button bottom, picture bottom, chest top, current chest, crafts and star errors, is in [1c-row-stops.txt](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/1c-row-stops.txt) and [1c-row-matrix.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/1c-row-matrix.json).

| Count | Keep digging window | Button bottom minus fade top px |
| --- | --- | --- |
| 3 | 1440x780 | 128.7 |
| 3 | 1366x650 | 101.28 |
| 3 | 1280x720 | 121.28 |
| 3 | 375x600 | 78.61 |
| 4 | 1440x780 | 123.69 |
| 4 | 1366x650 | 101.17 |
| 4 | 1280x720 | 108.17 |
| 4 | 1024x768 | 24.91 |
| 4 | 375x600 | 78.61 |
| 5 | 1440x780 | 82.69 |
| 5 | 1366x650 | 102.17 |
| 5 | 1280x720 | 95.97 |
| 5 | 375x600 | 78.61 |
| 6 | 1440x780 | 116.19 |
| 6 | 1366x650 | 101.17 |
| 6 | 1280x720 | 100.67 |
| 6 | 375x600 | 78.61 |
| 7 | 1440x780 | 116.19 |
| 7 | 1366x650 | 101.17 |
| 7 | 1280x720 | 100.67 |
| 7 | 375x600 | 78.61 |
| 8 | 1440x780 | 116.19 |
| 8 | 1366x650 | 101.17 |
| 8 | 1280x720 | 100.67 |
| 8 | 375x600 | 78.61 |

The 25 intermediate button-over-fade captures are listed above so they are visible alongside the 0 flags after the Keep digging press. This follows the brief table wording, Keep digging, then fits.

## Star, navigation, focus and touch

| Star measurement | Number |
| --- | --- |
| Logged dug-state entries, including repeated before snapshots | 1142 |
| Chest-to-star gap min / max | 47.96 / 48.04 |
| Maximum dug-line end error px | 0.04 |
| Maximum trail-height error px | 0 |
| Flags over the 1 px rule | 0 |

Next walks at 1440x900, 1024x768, 768x1024 and 412x730 selected chest indices 0,1,2,3,4,5,6 and then bedrock. There were 0 reverse selections and 0 label mismatches. Short names came from data, including LennieTV as a row stop.

| Width | Current sequence | Camera sequence | Last chest label |
| --- | --- | --- | --- |
| 1440 | 0,1,2,3,4,5,6 | 0,0,0,0,1,2,3 | Next: Bedrock |
| 1024 | 0,1,2,3,4,5,6 | 0,0,0,1,2,3,4 | Next: Bedrock |
| 768 | 0,1,2,3,4,5,6 | 0,0,1,2,3,4,5 | Next: Bedrock |
| 412 | 0,1,2,3,4,5,6 | 0,1,2,3,4,5,6 | Next: Bedrock |

| Return-after-third measurement | Number |
| --- | --- |
| Picture/button x All/browser Back x 4 widths | 16 |
| Returned current index 2 | 16 |
| Next selected current index 3 | 16 |
| Changed row scroll on return | 0 |

Pointing was checked for all whole cards at each desktop camera position, and edge peeks were checked for 0 selection changes. Both arrow directions traversed the full row. Each of the 56 focused chest buttons became current; the other 28 focus rectangles cover bedrock and Next-bar buttons. Content controls were checked against the fade; Next-bar controls against the viewport. All 84 rings were present.

| Resize observation | Current | Camera stop | Scroll | Next label |
| --- | --- | --- | --- | --- |
| resize later before | oneburlington | 0 | 471 | Next: Bedrock |
| resize later after | oneburlington | 3 | 442 | Next: Bedrock |
| resize later left | hmc-annual-report | 3 | 442 | Next: OneBurlington |
| resize later right | oneburlington | 3 | 442 | Next: Bedrock |
| surface pointer before | hmc-website | 0 | 0 | Dig here |
| surface pointer after | 39-spadina | 0 | 0 | Dig here |
| surface resize dig | 39-spadina | 0 | 442 | Next: Notable Building Series |
| surface resize first arrow | notable-buildings | 0 | 442 | Next: Make the Move |

At 768x1800, where a track button can already be visible on landing, two Tab presses selected indices 0 and 1 underground at scroll 964. This keeps the surface-first rule while allowing keyboard focus to select a chest.

| Touch width | 8 px drag | 20 px drag | Camera after 43 px | Camera after 45 px | -100 px end drag | +100 px start drag |
| --- | --- | --- | --- | --- | --- | --- |
| 768 | 0 (unset) | -20.0px | 0 | 1 | -30.0px | 30.0px |
| 412 | 0 (unset) | -20.0px | 0 | 1 | -30.0px | 30.0px |

Swipes went both ways past the still buried chest. All swipe camera changes were at most one stop; the current chest was retained whenever still whole, otherwise the nearest whole chest was selected. Button and pit taps on the still buried chest created 0 case scrollers and changed 0 hashes. Vertical drags scrolled the page, and a subsequent tap opened #39-spadina. Reduced motion traversed all seven chests with computed transition duration 0 s and animation duration 0 s.

Input details and recheck provenance: [1c-track-input.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/1c-track-input.json). The initial two pointing assertions tried to point at unchanged coordinates after an arrow command. Corrected tests move out of the row and back. The initial record is retained in [1c-track-input-before-point-adjustment.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/1c-track-input-before-point-adjustment.json); the 111-observation pointing recheck has 0 errors and 0 failures. Focus, resize and reduced-motion refreshes are linked from the final input record.

## Left-margin pixel check

Each of the 28 chest stops is compared with a control row whose first card is the same first visible card. The control uses the supported row query and the same seven records, rotated. This preserves the current card's own image shadow and all shared grid heights. The comparison covers the fully-left margin from chest top to button bottom.

The moving soil texture is masked using the actual seeded SVG alpha mask, expanded by 2 px for raster sampling. Trail/dug-line and root decoration boxes are excluded because they continue through the margin. A pixel that overlaps a fractional first-column boundary is excluded, at most one pixel column. All remaining channels are compared with a tolerance of 2.

| Window | Pairs | Pixels compared | Exactly different | Pixels over 2 | Max channel delta | Mixed boundary columns excluded |
| --- | --- | --- | --- | --- | --- | --- |
| 1440x900 | 7 | 263148 | 3 | 0 | 1 | 0-0 |
| 1024x768 | 7 | 132995 | 4 | 0 | 2 | 0-1 |
| 768x1024 | 7 | 160654 | 5 | 0 | 1 | 0-0 |
| 412x730 | 7 | 48964 | 0 | 0 | 0 | 0-0 |

There were 0 earlier columns with nonzero settled opacity. The nominal-padding comparison initially counted 12 mixed-boundary pixels at 1024x768; they belonged to the first visible card after subpixel camera rounding. That record is retained in [1c-margin-pixels-before-boundary.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/1c-margin-pixels-before-boundary.json). Final counts are in [1c-margin-pixels.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/1c-margin-pixels.json), capture geometry in [1c-margins.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/1c-margins.json), and paired images in margins-1c/.

## Addresses and history

| Measurement | Number |
| --- | --- |
| Widths tested | 1920x950, 1440x900, 412x730 |
| History observations | 293 |
| Button/picture x Back/All/Escape return pairs | 108 |
| Maximum return scroll delta px | 0 |
| Maximum return camera-offset delta px | 0 |
| Returned current-id mismatches | 0 |
| Browser/runner errors | 0 |

The six opening projects were tested from button and picture with all three returns at all three widths. Next chest skipped LennieTV and returned from OneBurlington to the row; Back and Forward followed. Cold #hmc-website and #lennietv, the standalone sample, the sample in the five-chest row and keyboard opening were included. The row hash was empty on return. All hashes, saved row positions, camera stops and current ids are in [1c-history.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/1c-history.json).

## Still buried and Illustrator

| Buried check | Observed value |
| --- | --- |
| Landing at 2560x1300: placeholder opacity / found flag | 0 / false |
| Reveal class delay after dug state, ms | 1106 |
| Opacity samples strictly between 0 and 1 | 5 |
| After surfacing: placeholder opacity / found flag | 0 / false |
| Button text / arrows / aria-disabled | Still buried / 0 / true |
| Burst elements / lid transform | 0 / none |
| Enter/Space observation pairs / changed hashes | 8 / 0 |
| Touch button/pit observations / changed hashes | 8 / 0 |
| Maps marks, desktop and phone | Ai, Ai |

The reveal target is 320 + 3 x 260 = 1100 ms after digging begins, with a 0.35 s opacity transition. The sampled reveal started at 1106 ms. The Illustrator mark was Ai in both sample maps screenshots.

## Packed output, requests and review pictures

| Output | Bytes |
| --- | --- |
| case-studies.html | 2097707 |
| preview-body.html | 2097532 |

The supplied 25 pictures and the existing 32292-byte Outfit font were inlined. The history full-walk log reported 26 requests, all file/data, with 0 remote requests. Requests: [1c-network-history.json](/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1/out/1c-network-history.json).

| Review images in shots-1c/ | Count |
| --- | --- |
| Every default-row stop at 1440x900, 1024x768, 768x1024, 412x730 | 36 |
| Landing at 2560x1300 and 1920x950 | 2 |
| Still buried current at 1440x900 and 412x730 | 2 |
| Sample maps at 1920x950 and 412x730 | 2 |
| Total | 42 |

Names are 7-<width>x<height>-<state>.png. Start review with 7-1440x900-stop-5.png (camera has moved and the earlier column is gone), 7-412x730-still-buried-current.png and 7-1920x950-sample-maps.png.

## Departures and remaining scope

No requested fix was omitted. The former Illustrator-letter omission is superseded by part 1c's case-sensitive rule. The numerical driver adjustments above are retained in separate artifacts. The final input record combines the original unaffected jobs with the corrected pointing, focus, resize and reduced-motion jobs; their source records are listed in its rechecks field.

The six real opening projects still have stand-in final cuts and 0 process layers; the sample retains 6. LennieTV has no case study/address. Clip, grouped-picture, long-page and held-back widgets remain unbuilt as before. A person still needs to review this build. The supplied reference folders, site font and other repository folders were not edited. No git, installation, network fetch, deletion or other agent was used. Browser contexts and browser processes from the completed runners were closed.
