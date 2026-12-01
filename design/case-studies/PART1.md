# Case studies page, part 1: the first build

You are building the first prototype of the case studies page of Dan's portfolio site. The design is decided and already exists as a working preview. Your job is to port it into a clean, data-driven prototype in `design/case-studies/` of this repository, test it in a real browser, and report. Port it; do not redesign it. Someone else reviews your build by hand afterwards, so you do not sign off your own work: report numbers, not verdicts.

## 1. Where things are

- Repository (your working directory): `/home/user/dangroove.github.io`, branch `claude/project-thread-0s1ggn`. It is based on `main`. Your folder is `design/case-studies/` (it holds this file, `PART1.md`, and `BRIEF.md`).
- Run folder: `RUN=/tmp/claude-0/-home-user/70de7998-f368-53df-8c76-0f06aab4ad3e/scratchpad/codex/p1`
  - `RUN/ref/BRIEF.md`: the build brief (the same text as `design/case-studies/BRIEF.md`). Read all of it. Where this file and the brief differ, this file wins.
  - `RUN/ref/README.md`, `RUN/ref/pieces-needed.md`: what the preview's layouts are, what was tested, and the slots a chest has.
  - `RUN/ref/source/`: the preview's source. `src/` holds `00-core.js`, `10-data.js`, `20-widgets.js`, `30-dig.js`, `90-main.js`, `shell.html`, `base.css`, `widgets.css`, `a.css`, `h.css`; `build.cjs` packs it.
  - `RUN/ref/tools/`: the preview's browser tools (`drive.cjs`, `matrix-n.sh`, `variants.py`, `steps/*.js`). Port what is useful; their paths point at a folder that no longer exists.
  - `RUN/ref/preview/open-me.html`: the packed preview, a full document that opens from disk. `#trench` is the row, `#trench-ksw` the opened 1 King Street West. Use it as the visual reference (section 8, check 7).
  - `RUN/pictures/`: the stand-in pictures (22 `.webp` files and `ksw-sketch.svg`, the stand-in pencil sketch as raw SVG markup). These are client pictures: they must never be copied into the repository. The preview's HMC cover `hmc-mock` is not there on purpose (its open page shows people's names and faces); HMC's cover is now `hmc-cover`, the annual report's front page.
  - `RUN/out/`: write every screenshot, log and report of yours here.
- The site's font: `public/holding/fonts/outfit-latin-wght-normal.woff2` (Outfit, variable weight). Read it; do not move or copy it into your folder.
- Playwright and Chromium are installed: `require('playwright')` works from any directory and `chromium.launch()` needs no options. Do not install anything.

## 2. What you may write, and what you must never do

- Write only inside `design/case-studies/` and inside `RUN/out/`. Nothing else in the repository changes: not `public/`, `src/`, `package.json`, the lock file, or any other folder.
- Never: run git (I commit), install packages, fetch anything from the network, write to `/mnt`, delete files (you will not need to; if you think you do, say so in the report instead), or start a reviewer or any other agent.
- No picture, video or SVG file goes inside `design/case-studies/`. Pictures are read from a folder given to the packer (section 7). `design/case-studies/dist/` holds packed pages that contain client pictures, so add a `design/case-studies/.gitignore` with `dist/` in it.
- If a rule here stops you from doing something the plain way, leave that thing out and say so in the report. Do not get round a rule with aliases, wrappers or indirection.
- Write the `.md` files you produce in plain ASCII punctuation (straight quotes, no dashes other than `-`). In JavaScript strings, write every non-ASCII character as a `\u` escape (for example `Toronto\u2019s`).

## 3. What the page is

Read `RUN/ref/BRIEF.md` sections 1 to 7 and 10: they describe every part of the page, with every size and timing. In short: night sky with the red X on the horizon; under the X the map's dotted trail drops, turns and runs right; each treasure chest on it is one case study, laid out as "the trench" (equal columns on one screen when each gets 230 px, otherwise a track of cards). The Next bar at the bottom steps through the stops. Opening a chest swaps to that case study: the final cut at the surface, then one layer per stage of the work down to the first sketch, then bedrock with the brief.

The preview holds three layouts (`kind` in `makeDig`). Only the trench is built. The shafts and the tunnel, the preview's own top bar (`#pv`, "Preview only", the 1 2 3 switch), the About note and the toast are all dropped.

## 4. What changes from the preview

Everything not listed here stays as the preview has it: sizes, timings, easings, drawings, the order of things, the measurements in `fitTrench` and `hMeasure`, the stops, the replay. Port that code; tidy it, but keep its behaviour.

1. **Data drives everything.** One file, `design/case-studies/data.js`, holds every fact, date, colour, label and line of copy, including button labels, `aria-label`s, `alt` texts, picture captions and the page's `<title>`. No colour literal (hex, `rgb()`, `rgba()`, `hsl()`, named colours other than `transparent` and `currentColor`) and no visible or spoken text anywhere else. CSS uses `var(--token)`; the packer writes the `:root` block of tokens from `data.js` so the first paint already has them. Shadows and the Next bar's fade use tokens too (a token may hold an `rgba()` value). The DG mark's two colours and the app tiles' colours are data. The soil's seven band colours are data.
2. **The chests come from data.** `ROW` (an array of case ids, in order) sets the row. The real row is four chests; the preview showed five because it also had 1 King Street West, which is now only a sample dig (it moves to another page of the site) and is not in `ROW`. Nothing in the code may assume a number of chests or name a chest: no `ksw`, no `ORDER = [...]` in code. The row must work for 3 to 6 chests. For tests only, the query `?row=id,id,id` replaces `ROW`; an id may repeat, and a repeat gets its own id (`<id>-2`) and its own address, with the same content. Unknown ids are skipped; an empty result falls back to `ROW`.
2b. **A case that is not in the row** (1 King Street West today) still opens at its own address, `#1-king-street-west`, and works like any other. Its "Next chest" button reads "All case studies". Going from it to the row changes nothing in the row's state.
3. **Every chest opens.** Build a case study for any chest from its data, lazily on first open. A case may have zero layers: then the "Under the surface" list and the "Watch it build" button are left out, the Next bar goes "Dig down", "Next: Bedrock", "Back to the surface", and nothing is drawn for missing parts. "What I took with me" is left out when `took` is empty; the facts list leaves out a fact that is empty.
4. **Addresses.** The row's address has no hash. A case study's is `#<case id>`. Use the hash (not `pushState`), so it also works inside an iframe viewer. Each change between the row and a case study, or between two case studies, is one step in the browser's Back and Forward. Opening the page at `#<id>` opens that case study directly. "All case studies" and Escape go to the row's address.
5. **Opening and leaving.** From the row: the row fades out and the case fades in (0.35 s), and the opened chest's own cover flies from its pit to the final-cut item that shows the same picture (0.76 s, `QUART`), when both are on screen; otherwise there is no fly. The fly must take the cover of the chest that was opened, never a fixed one. Between two case studies ("Next chest"): the same fade, the new case at its top, no fly. Back to the row: the row is exactly where it was left (scroll position and track stop). If the row is underground (dug in), the chest whose case study was open last becomes the current one: the star goes to it (48 px past it) and, on a track, the stop that shows its card is taken. If the row is at the surface, it stays at the surface.
6. **"Next chest".** At bedrock of a case study the second button reads "Next chest: <short name of the next chest in the row>". On the last chest of the row it reads "All case studies" and goes to the row. Use the `short` name, falling back to the title, as the Next bar does.
7. **Review mode.** Draft strings keep their `draft` flag in data and are wrapped as in the preview, but the dotted underline shows only in review mode: the query `?review`, or a page packed with review mode on (section 7). Nothing else differs between the two modes.
8. **Pictures.** The data names pictures by key (a file's name without its extension). The packer inlines them; for a raster picture it also records its pixel size, and every aspect ratio the page needs comes from that size (no ratios typed into data). A `.svg` picture is inlined as markup (the sketch's strokes are styled by the `.sk` rules). A picture missing from the folder shows the preview's "Piece to come" placeholder at the slot's ratio, and the page still works.
9. **Evidence is a registry of widgets.** Each kind of evidence is one entry in a table, keyed by `kind`, that builds its element from the layer's data and may return the hooks the case study uses (`hint` when first seen, `play` during the replay, `rest` before it). The kinds built now are the preview's: `sketch`, `wipe` (before and after), `maps` (views with a switch; a view may build up from several pictures), `flip` (a booklet: pages, each one or two pictures, with a caption), `phone`, `tablet`, and the final cut. Nothing in a widget may name 1 King Street West or one of its pictures: the flyer's pages, the maps' pictures, their captions and alt texts all come from the layer's data. Adding a new kind later must mean adding one entry, not changing the case study. Kinds coming next, so leave room and do not build them: a clip, a set of pictures shown together, a long web page in a browser frame, and a "held back" pit for a piece that waits on Dan's go-ahead. Layers will also gain fields (a date, a "My part" line); a field the code does not know is ignored, and a layer with an unknown `kind` shows the "Piece to come" placeholder instead of breaking the page.
10. **The final cut** is a list of items, each `{ kind: 'page' | 'phone' | 'tablet', pic, w }`. With `w` (percent of the row's width), items sit side by side as in the preview (1 King Street West: page 47.05, phone 13.32, tablet 30.19, gap 4.72, row ratio 2.39, bottom aligned). An item without `w` takes the largest size that fits the same 2.39 box at its own ratio, bottom left.
11. **Nothing is pinned at the top any more.** The preview measured the room left under its own top bar (`#pv`); that bar is gone, so measure against the top of the window plus 8 px. Below 1200 px wide the preview lost a 34 px strip to that bar; the page now has that height, so some stops will shift a little from the brief's table. Report the new numbers.
12. **Stand-ins that stay.** The site header stays as the preview's stand-in, its links inert. The bedrock links "Work" and "Let's talk" are inert buttons (they do nothing, no toast). The case ids, the short names and the data shape below are fixed; everything else about the code's structure is yours.

## 5. The stand-in data

Write this into `data.js`. A string marked (draft) carries `draft: true`. Copy every sentence of the 1 King Street West dig, its captions and alt texts, and every label of the page from the preview's `10-data.js`, `20-widgets.js`, `30-dig.js` and `00-core.js`, exactly as they are, keeping the preview's draft marks (the preview marks a draft by wrapping it in `d(...)`).

`ROW`: `39-spadina`, `notable-buildings`, `hmc`, `oneburlington`. The case `1-king-street-west` is in the data but not in `ROW` (rule 2b).

Clients: `lennard` "Lennard", chip `#FF4C00`, chip text `#FFFFFF`; `hmc` "HMC Connections", `#0D7247`, `#FFFFFF`; `oneburlington` "OneBurlington", `#045484`, `#FFFFFF`.

| id | title | short | client | years | crafts (Print, Video, Motion, Screen) | cover |
| --- | --- | --- | --- | --- | --- | --- |
| `1-king-street-west` (sample, not in `ROW`) | 1 King Street West | | lennard | 2023 to now (draft) | 1 0 0 1 | `ksw-cover` |
| `39-spadina` | 39 Spadina Road | | lennard | 2025 to 2026 | 1 0 1 1 | `spa-cover` |
| `notable-buildings` | Toronto\u2019s Notable Building Series | Notable Building Series | lennard | 2026 | 0 1 1 1 | `nbs-cover` |
| `hmc` | Report, website and poster (draft) | HMC | hmc | 2021 to 2025 | 1 0 0 1 | `hmc-cover` |
| `oneburlington` | Logo redesign (draft) | OneBurlington | oneburlington | 2020 | 0 0 1 0 | `obu-cover` |

The one line under each chest (all drafts):
- `1-king-street-west`: as in the preview.
- `39-spadina`: "A 12-page flyer, a 28-second animation and the images that carried the listing online."
- `notable-buildings`: "Weekly vertical videos, with animated captions, title graphics and thumbnails."
- `hmc`: "An annual report, a website redesign and a safety poster." (The preview said "in ten languages". That was wrong: the poster is in English only. Do not carry it over.)
- `oneburlington`: "Rounds of a logo redesign, and an animation from the old mark to the new."

The opened case studies:
- `1-king-street-west`: everything as in the preview: role, tools, formats, "what I took with me" (draft), the brief's placeholder line (draft), the final cut (`ksw-cover` as a page, `ksw-post` in a phone, `ksw-mail` in a tablet, with the widths above), the final row's stratum, title and line, and the six layers in the order made (first sketch, the photo, the maps, the flyer, the post, the e-blast), each with its name, app, tool, stratum (draft), title, text (draft) and evidence. The sketch is the picture `ksw-sketch`; its tag line is copy.
- The other four have no layers yet. Their final cut is their cover alone, as one `page` item without `w`. The final row has its title ("Final cut.") and no line. "What I took with me" is empty. The brief's line is the same placeholder as 1 King Street West's (draft). Their facts:

| id | role (draft) | tools | formats (draft) |
| --- | --- | --- | --- |
| `39-spadina` | Flyer layout, animation and web images | InDesign, After Effects, Photoshop | 12-page flyer, square animation, web images |
| `notable-buildings` | Editor, motion designer and designer | Premiere Pro, After Effects, InDesign, Photoshop | Series intro, weekly vertical videos, motion templates, thumbnails |
| `hmc` | Designer | InDesign, Adobe XD, Illustrator | Annual report, website redesign, safety poster |
| `oneburlington` | Logo designer and animator | Illustrator, After Effects | Logo, old-to-new logo animation |

The landing's and bedrock's copy is the preview's, with its draft marks. No string anywhere names a person other than Dan, gives an email, a phone number or a web address, or mentions AI or any AI tool.

## 6. Files

Your choice of structure, as long as `data.js` is the one data file and the code is plain HTML, CSS and scripts with no libraries (classic scripts packed into one page are fine, as in the preview). Suggested: `shell.html`, `data.js`, `src/*.js`, `css/*.css`, `tools/pack.mjs`, `tools/check.mjs`, `tools/drive.mjs`, `tools/steps/*.js`, `tools/matrix.mjs`, `BUILD.md`, `.gitignore`.

## 7. The packer

`node design/case-studies/tools/pack.mjs --pictures <folder> [--review]`:
- inlines the font, the CSS, the scripts, the `:root` tokens from `data.js`, and every picture in the folder (rasters as data URIs with their pixel sizes, `.svg` as markup);
- writes `design/case-studies/dist/case-studies.html` (a full document that opens from disk; review mode only with `?review`) and `design/case-studies/dist/preview-body.html` (the same page without the doctype, `html`, `head` and `body` tags, for a viewer that wraps the page itself; review mode on);
- with no `--pictures`, packs no pictures (every slot shows "Piece to come");
- prints the sizes.

Use `--pictures $RUN/pictures` for every test.

## 8. Checks to run, and what to report

Drive the page with Playwright, with real input only: `page.mouse`, `page.keyboard`, `page.touchscreen` or CDP `Input.dispatchTouchEvent`, `page.goBack()`, `page.setViewportSize()`. Never `dispatchEvent`, never a call into the page's own functions to move it, never setting `scrollTop` from a test. Reading the page's state with `page.evaluate` is fine. Window sizes: 1920x950, 1440x900, 1440x780, 1366x650, 1280x720, 1024x768, 1000x850, 768x1024, and phones (touch, `isMobile`) 412x730, 390x844, 375x600. Chest counts: 4 (the default row), 3 (`?row=39-spadina,notable-buildings,hmc`), 5 (`?row=1-king-street-west,39-spadina,notable-buildings,hmc,oneburlington`, the preview's row) and 6 (those five plus `39-spadina` again). Fail on any console error or page error.

1. `node --check` on every script, and `node tools/check.mjs`. The check covers: case ids unique; every id in `ROW` exists; required fields present; no colour literal outside `data.js` (also inside JS strings and SVG markup in code); no picture, video or SVG file inside `design/case-studies/` outside `dist/`; and, on the packed file with its data URIs stripped: no "AI" as a word, no "Claude", "Codex", "OpenAI", "GPT", "ChatGPT", "Fable", "Opus", no email address, phone number or web address (the SVG namespace aside).
2. **Every stop of the row** (port `steps/audit.js`), at every size, with every chest count: one line per stop with the Next bar's label, scroll position, the fade's top, the lowest button bottom, the lowest picture bottom, the highest chest top, the current chest, whether the craft stripes show, and flags. Bar: buttons and pictures end above the fade (4 px slack) and no chest is cut at the top, except that at 1366x650 the "Keep digging" stop may put the buttons up to 19 px into the fade if the chests stay whole. Give a table like the brief's section 6 for 3, 4, 5 and 6 chests, and list every change from the brief's table with its reason.
3. **The star and the dug line**, after every move, every pointing and every resize: star centre = chest centre + 48 px (plus or minus 1), the dug line's end = the star's centre (plus or minus 1), the star on the trail's height (plus or minus 1).
4. **Real input on the row:** pointing at each column in turn (one screen) and the filled button following; left and right arrows; the Tab key through the whole row (port `i-keys.js`: every focus stop fully on screen, above the fade, ring showing) and Shift+Tab back; the wheel with the mouse resting on the Next bar (row and case study); touch on a track at 412x730 and 768x1024 (port `i-phone.js`: drag follows after 10 px, 44 px commits, the ends resist, a mostly vertical drag scrolls the page, a tap on a card's button opens its case study); resizes while underground (port `i-resize.js`, on the row and inside a case study: the page stays on its stop and the star rule holds); reduced motion (every transition 0 s; a Next press lands at once; the replay jumps to the top).
5. **Addresses and history:** open each of the four case studies from the row (button and picture), come back with the browser's Back, with "All case studies" and with Escape; walk "Next chest" from the first to the last and on to the row; Forward again; open `#hmc` cold; open `#1-king-street-west` cold and from there go to the row; with the five-chest row, open 1 King Street West from the row too. Report the hash, the row's scroll position and track stop, and the current chest after each step; the row must come back exactly where it was left, with rule 5 of section 4.
6. **The opened case study** at 1920x950, 1440x900, 1024x768, 412x730 and 390x844, for 1 King Street West and for one case with no layers: every stop of the Next bar, with the label, the scroll position, and whether the layer's picture is whole on screen and above the fade at that stop (when it can fit at all). The replay: it plays each layer's move, the bar reads "Stop the replay" meanwhile, and a wheel, a touch, a press or a key stops it. The cover's fly on opening: report the cover's rectangle at the start and the final-cut item's rectangle at the end of the fly, for one chest on one screen (1920x950) and one on a track (412x730).
7. **Against the preview:** screenshots of `RUN/ref/preview/open-me.html` and of your page (review mode on, the five-chest row) at 1920x950 and 1440x900 in the same states: the landing; dug in; pointing at the fourth chest; bedrock; the opened 1 King Street West at its top and at its first two layer stops. Count the pixels that differ, leaving out the preview's top bar's box. List every difference larger than a few pixels and its reason (the HMC line and the HMC cover are expected differences).
8. **The packed file** makes no network request during a full walk (record every request; only the file itself and `data:` URIs are allowed). Report its size.
9. **Pictures for the review**, in `RUN/out/shots/`: at every size with the default four chests, the landing, dug in, and each further stop; at 1920x950 and 412x730 with 5 chests, the same; each case study at its top and bedrock at 1920x950 and 412x730; 1 King Street West at each layer stop at 1920x950 and 412x730. Name them `<count>-<size>-<what>.png`.

## 9. BUILD.md and your final message

Write `design/case-studies/BUILD.md`: the files and what each holds; how to pack, open and test; every check above with its numbers (tables, not adjectives); the departures from the brief and from this file, each with a reason; the known gaps; what you could not do.

Your final message: a short summary, the list of files you wrote, the checks with their headline numbers, anything that failed or that you left out, and anything you want a person to look at first. Keep the browser processes closed when you finish.
