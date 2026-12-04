# Staging, step 1: the whole site behind one private link

You are building the first staging build of Dan's portfolio site. Three pages are built in other branches
(Journey, Case studies, Work). Staging joins them into one tree, laid out file for file the way the live site
will be, makes every link between them work, and puts a review-only cover page in front. It is published as a
private preview (a multi-file web page) that Dan clicks through like a visitor.

Staging joins the pages. It never edits them. Everything staging adds lives in `site/staging-kit/` and is
injected at assembly time with one script tag per page.

The plan this follows (for reference, written for Dan): https://claude.ai/artifact/9hXqHP1tnb2dtcKpBoSHHK
You cannot open that link; everything you need from it is in this brief.

## Rules

- Write only inside `/home/user/wt/staging/site/` and your run folder. Never write in
  `/home/user/dangroove.github.io`, `/home/user/wt/map`, `/home/user/wt/cases`, `/home/user/wt/work`,
  `/home/user/wt/hero`, `/home/user/stage/media-src` or `/mnt/project-files`.
- Never run `git commit`, `git push`, `git checkout`, `git switch`, `git worktree`, `git stash`, `git reset`
  or anything that changes a branch, the index or git config. Read other branches only with `git show` and
  `git archive`, at the pinned commits below.
- No file from `/mnt/project-files` or `/home/user/stage/media-src` may land in a git-tracked path. They go only
  into `site/dist/` (and temp folders under it), which `site/.gitignore` ignores. Write that `.gitignore` first:
  `dist/`.
- Never re-encode, resize, strip or edit a media file. Copy bytes as they are.
- Do not edit any page's code. If a page cannot be joined without changing it, leave that join out and say so.
- No `npm install`, no new dependencies. Node 22 built-ins only, plus Playwright, which is installed globally:
  load it with CommonJS `require('playwright')` (it fails as an ES module import), so scripts that use it are
  `.cjs`. `chromium.launch()` needs no options; for the hero's WebGL pass
  `args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']`.
- Every link, script and media path you write is relative (no leading `/`), because the same tree is served
  under `site/` in the preview and at the domain root after launch.
- If a rule stops you, leave that part out and say so in your report. Do not get round it.
- Plain ASCII punctuation in the `.md` files you write. In text a visitor reads, use the pages' typographic
  apostrophe (Let’s talk). After you finish, search your new text for a letter, `?`, letter pattern (a broken
  character) and fix it.
- Time: aim to finish in 60 minutes. At 90 minutes stop and report what is done and what is not.

## Inputs (all read-only)

Git repo with every branch fetched: `/home/user/dangroove.github.io` (use `git -C` on it).

| Page | Source | Pin |
|---|---|---|
| Journey (hero and map, one file) | `git show <pin>:design/journey-map/dist/journey-joined.html` | `c0e91d6c1bda68fc537215b882c2875a55e59ac4` (critique round 3 fixes) |
| Case studies | `git archive <pin> design/case-studies public/holding/fonts`, then run its pack tool (below) | `e22fe28d3c1d03c7d0e45f060cb91549762040d7` (preview 16) |
| Work (stand-in) | the reviewed Four winds preview 18d: `/mnt/project-files/work-page/concepts/open-me-2.html` and its `media/` (211 files). Identical copies: `/home/user/stage/build/work18d/index.html`, `/home/user/stage/media-src/work18d/` | file md5 `6ded3a8c269e45dac4d810474794df17` |

Case studies pack, run from the extracted copy:
`node design/case-studies/tools/pack.mjs --media /home/user/stage/media-src/cases --out <dir>` writes
`case-studies.html` (a full document) and copies the media it uses into `<dir>/media/`. It reads Outfit from
`public/holding/fonts/` relative to the repo root, which is why that folder is extracted too.

The Work page's real build (branch `claude/project-thread-g0xp0p`, folder `design/work/`) is not ready. It will
replace the 18d stand-in in a later staging build, so make each page's recipe a manifest entry, not code.

Useful reading in the extracted or checked-out copies (read only): `design/journey-map/BRIEF.md` sections 7 and
11, `design/journey-map/cards.mjs` line 48, `findhoards.mjs` line 207, `footer.mjs` lines 35 to 45,
`design/case-studies/src/10-content.js` line 15, `src/30-dig.js` line 45, `design/work/BRIEF.md`. The map's
`tools/` folder holds many Playwright tests that reach stops, cards and finds with real input; borrow their
approach (do not run them, several point at a Windows path).

## Output

`site/site.json`, the manifest: one entry per page with its recipe (`git-file`, `git-pack`, `local-file`), pin,
output path, media folder, and a short `label` the cover shows (for example "Journey: map branch c0e91d6,
critique round 3"). Also the build's `notes` (free text for the cover) and the launch checklist (below).

`site/tools/assemble.mjs`: `node site/tools/assemble.mjs` builds everything from the manifest into
`site/dist/`, from a clean `site/dist/` every time:

```
site/dist/
  publish/                      exactly the files to publish, nothing else, no symlinks, no dot-files
    index.html                  the cover page, as a fragment (see Cover)
    site/index.html             Journey, the home page
    site/case-studies/index.html
    site/case-studies/media/... only the files the page uses
    site/work/index.html
    site/work/media/...
    site/staging-kit/joins.js   the joins and the stand-in panel (one file, used by all three pages)
    site/staging-kit/fonts/outfit-latin-wght-normal.woff2   from public/holding/fonts on this branch
  orig/<page>.html              each page exactly as its recipe produced it, before injection
  build.json                    pins, sha256 and size of every published file, totals, publish batches, check results
  checks/                       check outputs and pictures
```

Injection: the only change to a page file is one line inserted right after its `<meta charset="utf-8">`:
`<script src="staging-kit/joins.js" data-page="journey"></script>` (from the case studies and Work pages
the path is `../staging-kit/joins.js`, `data-page` is `case-studies` or `work`). The page must still work if the
script fails to load.

(Changed while building, 12-03: the brief first said before the last `</body>` with `defer`. The kit has to run
first, so its window listeners register before the page's own and the panel can keep keys and presses from the
page; and it upgrades the hero's header while the page is parsed, before the hero's entrance takes its list of
links.)

`build.json` also holds publish batches for the preview tool: lists of published paths, each batch at most 240
files and 60 MB, the first batch holding `index.html`, the three page files and `staging-kit/`. Report totals
against the preview's limits: 511 files and 256 MB per version.

Keep a small build history in `site/builds.json` (tracked in git, no media): build number, date and time in
America/Toronto, the pins, the notes. The cover shows what changed since the previous build (pins that moved,
notes); for build 1 it says "First build."

## The joins

`joins.js` works by delegation on `document` and a `MutationObserver`, because all three pages build their DOM
after load and rebuild parts of it (the trench has two copies of its header; the map writes its cards and chest
cards when they open). It knows its page from its own `data-page` attribute and computes every target relative to
that page. Targets in the tree: Journey `site/index.html`, Case studies `site/case-studies/index.html`, Work
`site/work/index.html`. Use directory links (`case-studies/`, `../`, `../work/`); the preview resolves them to
`index.html`, and so does the launch host. Work is the 18d stand-in, so every Work target is `work/#winds`
(18d opens Four winds at that hash). Keep the deep targets in one table in `joins.js` so they can switch to
Work's real addresses (`#<road>/<part id>`) later.

If the page was opened with `review` in its query string (the cover's second door), every join carries `?review`
to its target, before the hash.

| Page | Control | Where it goes |
|---|---|---|
| Journey | Hero header: the DG mark (`a.hero-mark`) | the top of the journey page |
| Journey | Hero header: Journey | the top of the journey page |
| Journey | Hero header: Contact (a `mailto:` link) | opens the Let’s talk panel instead of mail |
| Journey | Hero header at 720 px wide and up: add Case studies and Work | the trench, Work. Order: Journey, Case studies, Work, Contact. Each added link is a clone of an existing link in that nav, so it renders identically. Under 720 px wide add nothing (no room). |
| Journey | Stop card button `button.c-btn` | by stop, below |
| Journey | Chest card button `button.pop-link` | by chest, below |
| Journey | The end: Let’s talk (`button.ft-talk`) | Let’s talk panel |
| Journey | The end: Case studies, Work (`.ft-big .ft-link`) | the trench, Work |
| Journey | The end: LINKEDIN | `https://www.linkedin.com/in/DanialEnd` in a new tab (`noopener`) |
| Journey | The end: EMAIL | Let’s talk panel |
| Journey | The end: RESUME | hide it and the `/` separator before it (the résumé is out of date) |
| Case studies | Header (both copies): the mark (`span.hdr-mark`), Journey | the journey page |
| Case studies | Header: Case studies (current page) | the trench landing, no hash |
| Case studies | Header: Work | Work |
| Case studies | Header: Contact | Let’s talk panel |
| Case studies | Header on phones: Menu (`span.m`) | the stand-in menu panel |
| Case studies | Bedrock: Work, Let’s talk (`button.a-stub`, in that order) | Work, Let’s talk panel |
| Work | Header: the mark (`button.wk-header-mark`), Journey (`a.d`) | the journey page |
| Work | Header: Case studies (`a.d`) | the trench |
| Work | Header: Work (`a.d`, current) | `#winds` on this page |
| Work | Header at 720 px wide and up: add Contact | Let’s talk panel. Under 720 px add nothing. |
| Work | In an opened piece, `button.wk-case-link` ("See the case study"; today it only shows a toast, "On the live site this opens the case study.") | that case study, without the toast. 18d builds it only for a job whose data has `caseStudy: "<case id>"`; find the job from the opened piece. |
| Work | The Preview only strip (A Sift, B Layers, C Four winds, About) | leave alone |

The trench's header items are `<span>`s and Work's links have `href="#"`. Make every header item a real link: give
Work's anchors their real `href`; replace each trench span with an `<a>` carrying the same classes, attributes and
text, so it renders exactly as the span did (measure: same box to 0.5 px and same computed colour, font, letter
spacing at 1440x900, 1280x720, 768x1024, 390x844). Buttons stay buttons and get click handlers. Links that
navigate use plain navigation, so middle-click and the browser's Back work.

The case id for a case study target is the hash the trench routes on: `spadina`, `buildings`, `move`, `lennietv`,
`hmc-website`, `hmc-report`, `oneburlington`.

The map's card and chest buttons, by stop (stop ids `laurier`, `hmc1`, `mohawk`, `hmc2`, `interkom`, `lennard`):

| Stop | Card button | Chest button |
|---|---|---|
| laurier | hide it (the card shows no piece) | "See the case study", the case study `buildings` |
| hmc1 | "See it in Work", Work | "See it in Work", Work |
| mohawk | "See it in Work", Work | (no chest) |
| hmc2 | "See the case study", the case study `hmc-report` | "See the case study", the case study `hmc-report` |
| interkom | "See it in Work", Work | "See it in Work", Work |
| lennard | "See it in Work", Work | "See it in Work", Work |

Relabelling keeps the button's arrow and markup; change the visible words and the `aria-label` (its pattern is
"See the case study: <stop name>"). Careful: stops `hmc1` and `hmc2` share the name "HMC Connections", so never
tell them apart by name. Each card holds its headline as `<h2 class="c-h" id="h-<stop id>">` (`cards.mjs`
line 44), which is unique: use that. Chest cards show the stop's
short name in `.pop-k` (Laurier, HMC Connections, Mohawk, HMC, again, Interkom, Lennard), which is unique.

## The stand-in panel (Let’s talk, and the phone menu)

One plain panel, deliberately simple: it stands in until Dan picks a design. Use a `<dialog>` opened with
`showModal()`, so it sits above everything on every page, including the map's fixed full-screen stage.

- Look: the site's own tokens. Panel Ink `#151314`, 1 px border Line `#2E2B29`, text Paper `#F7F6F3`, secondary
  text Dim `#9A948D`, backdrop Ink at 70% opacity, Outfit (each page already loads Outfit; add an `@font-face`
  for `staging-kit/fonts/outfit-latin-wght-normal.woff2` as a fallback), radius 16 px, padding 32 px
  (20 px under 720 px wide), width min(440 px, 100% minus 32 px). Close button: a 44 px round button with an X,
  top right. No animation, or a 150 ms fade that is off under `prefers-reduced-motion: reduce`.
- Let’s talk content: the title "Let’s talk" (Outfit 600, 28 px); a row "Email" with
  `danialendrawes@gmail.com` and a Copy button (Clipboard API; if that is refused, select the address so it can
  be copied by hand, and say "Copied" only when it really was); a row "LinkedIn" with "in/DanialEnd" linking to
  `https://www.linkedin.com/in/DanialEnd` in a new tab.
- Menu content (from the trench's Menu on phones): the links Journey, Case studies, Work, and Contact (which
  swaps the panel to Let’s talk). The current page is marked Red `#F0484F` with `aria-current="page"`.
- Behaviour: focus goes into the panel on open and back to the control that opened it on close; Tab stays
  inside; Escape, the close button and a press on the backdrop close it. While it is open, nothing underneath
  reacts: stop key, wheel, pointer and touch events from inside the dialog reaching the page (the map steps on
  ArrowRight, Space and the wheel, and drags its view). Check that with real input on the map stage.
- No text in the panel that mentions staging, review or stand-ins. The cover page lists the stand-ins.

## The cover page

`publish/index.html` is a fragment: no `<!doctype>`, `<html>`, `<head>` or `<body>`; the preview wraps it in a
document. It holds a `<title>Site Staging</title>`, one `<style>`, the content, and at most a small script.
It is for Dan and me only; no visitor ever sees it.

- Look: the site's own. Body background Ink `#151314`, text Paper, Outfit from `site/staging-kit/fonts/`.
  Define colours as custom properties on `:root`, and repeat the same values under
  `@media (prefers-color-scheme: dark)` (guarded by `:root:not([data-theme="light"])`) and under
  `:root[data-theme="dark"]`: the page is dark in both themes. Content column at most 880 px, side padding
  64 px, 40 px under 1200 px wide, 16 px under 720 px. No horizontal scroll at 320 px wide. Labels in the
  site's label style: Outfit 13 px, weight 300, letter spacing 0.12em, capitals, `#B9B4AE`.
- Top: the DG mark (copy the SVG from the hero's header in the journey page), and the label
  "STAGING · BUILD <n> · <date, time> ET".
- Two doors as the site's pills (Paper pill, Ink text, 46 px tall, fully rounded; the second door outlined):
  "Open the site" (to `site/`) and "Open with draft marks" (to `site/?review`).
- "Inside this build": one row per page with its name, its `label` from the manifest, and two small links,
  "Visitor view" and "With draft marks", straight to that page (Work goes to `#winds`). This is how a phone
  reviewer reaches each page, since the hero has no room for more links on a phone.
- "Changed since the last build": the notes and moved pins.
- "Stand-ins in this build", from the manifest: the Let’s talk panel and the phone Menu are plain stand-ins;
  staging adds Case studies and Work to the hero's header and Contact to Work's (720 px wide and up); staging
  relabels the map's card and chest buttons and hides RESUME; Work is the reviewed Four winds preview with its
  Preview only strip; the map still shows its Preview only switch.
- "Before launch": the launch checklist below, each item with its owner and state, read from the manifest.
- Every link relative. No external requests.

The launch checklist (owner, state), as the manifest's first version:

1. The map's Preview only switch is gone. (Map thread; still in, added for review only.)
2. The map has finished its critique loop, Dan has approved Preview 38, and the Diploma B question is answered.
   (Map thread, Dan; round 4 of 5 is next.)
3. The map remembers its place when a visitor comes back to it. (Map thread, briefed from staging; not started.)
4. Every draft line on the case studies page is approved, so no dotted underlines remain. (Dan, case studies
   thread; some drafts open.)
5. Work is finished: parts 2 and 3, and the call on playing YouTube clips. (Work thread, Dan; part 1 building.)
6. One header on all three pages, with a phone menu Dan has approved. (Staging, then each page thread; planned.)
7. Every join works, and is checked on every build. (Staging; first build.)
8. Let’s talk is built and holds the right details: email, LinkedIn, and a current résumé or no résumé link.
   (Staging, Dan; stand-in in this build.)
9. Every picture and clip is remade from Dan's originals; the launch build refuses any file that still carries
   the preview label. (Each page thread, on Dan's PC; see this build's count.)
10. Dan has said yes to web-size pictures in the repo, and every flyer shown has been checked for agents' names
    and numbers. (Dan; open since Dec 1.)
11. Titles, descriptions, the link preview picture, a page for wrong addresses and a sitemap are in place, and the
    hero is no longer hidden from search engines. (Staging; not started.)
12. The 2023 site and its build system are retired, and the live site is built by the staging assembler.
    (Staging, on Dan's call; planned.)
13. The whole site has been through Safari, an iPhone and Firefox. (Staging, on Dan's PC; not possible from the
    cloud.)
14. Each page loads quickly on a first visit from the live host. (Staging and the page threads; not measured.)
15. Keyboard and screen reader users can get through the header, the menu, Let’s talk and every join. (Staging;
    planned.)
16. The way back is ready: today's under construction build is tagged and one step restores it. (Staging; known,
    tagged at launch.)
17. The launch checks all pass, and Dan says go. (Dan.)

## Checks

`site/tools/check.cjs` runs them all against `site/dist/` and writes `site/dist/checks/summary.json` plus a short
`summary.md`. Serve `site/dist/publish/` with a small static server of your own (ranges for video, directory to
`index.html`), and serve `index.html` wrapped in a minimal document so the cover renders as the preview shows it.
Serve `site/dist/orig/` beside it for comparisons. Before any check counts, calibrate it on the originals
(original against original, two loads) and report the noise floor; set each bar from that.

1. Untouched pages: each published page file equals its `orig/` file plus exactly the one inserted line.
2. Joins: every row of the joins tables, pressed with real input (Playwright mouse clicks and key presses on the
   element, never `dispatchEvent` or calling page functions), at 1440x900 and at 390x844 wherever the control is
   on screen at that size. Each must land on the right page and view: the right case study open (its title on
   screen), the trench landing, the Work crossroads, the journey hero, the panel open with focus inside, LinkedIn
   asked to open in a new tab. Repeat a sample (three joins per page) from the review door and confirm `?review`
   arrived. Reach the map's stops, cards, chests and its end the way a visitor does: keys, presses, the dig.
   If one control cannot be reached with real input in reasonable time, report it as not checked; never fake it.
3. Rest pictures: each page's first view, original against staged, at 1440x900 and 390x844, with every header
   box masked (plus 8 px). The map's first view animates: freeze time with Playwright's clock, or compare with
   `prefers-reduced-motion: reduce`, whichever gives the lower noise floor on the originals. Pass when the
   difference is within the calibrated noise floor.
4. Header links: the trench's replaced links measure the same as the spans did (box, colour, font, letter
   spacing) at the four sizes; added links match their neighbours.
5. The panel: opened from each page (on the map's stage, in an opened case study, on a Work road), focus moves in,
   Tab stays inside, Escape and the backdrop close it, focus returns; with it open, ArrowRight, Space, the wheel and
   a drag do not move the map.
6. Console: no error on a staged page that its original does not also log.
7. Paths: no absolute path (`"/`) in `joins.js` or the cover; no request leaves the local server except the
   LinkedIn tab.
8. Sizes and labels: total files and bytes against 511 files and 256 MB, the publish batches, and how many
   published media files contain the bytes `com.anthropic.claude.provided` (count only; these are expected in
   staging and are launch item 9).

## Report

Write `/home/user/stage/runs/s1/REPORT.md` and end with the same text: what you built (file list), every check's
result with numbers, the noise floors, every join that is not checked and why, anything you left out because of a
rule, how long the assemble and the checks take, and the exact commands to rebuild and recheck. Put two
screenshots of the cover (1440x900 and 390x844) and one of the Let’s talk panel on the map stage in
`site/dist/checks/`.
