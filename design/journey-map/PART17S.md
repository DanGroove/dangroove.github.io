# Lag, part 17s: the page-load drops on the phone, in the hero and in the map (PART17S)

On commit 6be92c8 (part 17r). Keep everything parts 15 to 17r did: read PART17-LAG.md (17q and 17r at least, with
Claude's reviews), JOIN.md and hero-copy/CHANGES.md before you change anything.

You write the code, run the tests and run the measuring on this machine (Linux, Chromium through Playwright, no GPU:
WebGL runs in SwiftShader in the GPU process). Claude reviews your build by hand afterwards and measures it on Dan's
phone, so report what you measured; do not sign anything off as "looks right".

S below is /tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad.

## Why

Dan, 2026-11-30: "you gotta check how the page loading animation frame drops as well on phone". Measured on his phone
(Galaxy S24 Ultra, Chrome, 411 x 750 at 2.625, 60 Hz), loading dist/journey-joined.html (the hero with the map under
it) three times each on 17h's and 17q's builds, then reading Chrome's trace for every frame over 50 ms:

| When, after navigation | Frame | What fills it |
| --- | --- | --- |
| +55 to +160 ms | 100 to 211 ms | main thread: the map module's top-level evaluation (35 to 157 ms) plus parse/compile 10 to 53 and style/layout up to 72 |
| +194 to +393 ms | 117 to 203 ms | main thread: the hero module's evaluation (47 to 162 ms) plus style/layout 18 to 48 |
| +3.67 to +3.96 s | 100 to 270 ms | GPU process: CommandBufferService:PutChanged on CrGpuMain for 100 to 250 ms, the main thread nearly idle, as the hero enters; in all 6 joined loads |
| once, +2.73 s | 102 ms | main thread: a timer callback (TimerFire, no script URL) 88 ms |

The hero's loader is a classic script that starts drawing before either module runs, so all of these stop the loading
animation Dan sees. Dan chose (2026-11-30, 17:15Z, on a decision card): fix the hero's two drops as well as the map's,
"The hero looks the same, and its own page gets the same fix."

A first look in the cloud (Claude, S/load17/loadtrace.cjs and loadprof.cjs, 411 x 750 at 2.625, CPU throttled 4x; the
phone's frames are several times shorter):
- The map module's evaluation is one 600 to 740 ms task: bigMap (grove, near, insidePoly/onLand, shore), depthBuild
  (depthSkyObject), cardsBuild, footerBuild (footnameBuild), stepsBuild (its scrollTo forces a full layout: 139 ms on
  the map page), findsBuild, tlBuild; then at fonts ready resize() (cardsResize, tripMeasureLabels, footerPhoneMeasure).
- The hero module's evaluation is one ~560 ms task: stage.mjs's handTime/page/actionPoint, createRenderer (program,
  make), the entrance's build/frameAt/exitBursts/separateFaces, fontsReady.
- After the atlas pages are drawn (atlasSteps), sq.mjs setAtlas uploads each 2048 px page with texImage2D from a 2D
  canvas plus generateMipmap, one page a frame, and play.mjs then calls renderer.warm, which draws every atlas page and
  both star paths once under the opaque loader. One of these is the likely source of the GPU burst at +3.7 s; find
  which (and building textures, uploadBuilding, if they are in it) before you change anything.

## What to do, in this order

1. **The hero's GPU burst as it enters** (the worst drop). Find which GL work fills it: trace the GPU process too
   (categories gpu, gpu.service, disabled-by-default-gpu.service, gpu.decoder or what this Chromium offers) and name the
   commands in the long CrGpuMain tasks. Then spread that work so no frame carries a large share of it: for example
   upload a page in strips with texSubImage2D over several frames, or as each atlas page is finished during the loader,
   warm one page or one star path a frame, and let programs link without a blocking status read
   (KHR_parallel_shader_compile where offered). Everything must still be done before the hero's canvas can be seen, as
   now.
2. **The map's start-up on the joined page.** Split it so the hero's loader keeps drawing: slices that yield to the
   browser between them, with no task of the map's longer than 50 ms in the cloud at 4x CPU, from navigation until the
   map is complete. Top-level work in the map's modules counts (move it into the sliced start-up or make it lazy).
   Precomputing at pack time is allowed if the bytes fit the budgets. Rules:
   - join.mjs's placing of the hero in the stage (and anything else the hero's module needs from the page) happens
     before the first yield: the hero's module must find the page as it does now.
   - Nothing of the map may show half-built (on the joined page the hero covers the stage until the leave; check it).
   - The map must be complete before anything can show it or act on it: the hero holds input at the top until its
     loader ends (stepsHoldTop), but `?t` (skip-loader), reduced motion, a resize, a key, a scroll, a press on Start and
     the 15 s fallback must all find a complete map: if one comes earlier, finish the remaining slices at once first.
   - The standalone map page (dist/journey-map.html) may stay as it is; say what you did there.
3. **The hero module's evaluation.** The same for the hero's top-level work up to its first await: slices, no task over
   50 ms at 4x where the work can be split, in the same order and with the same results.
4. If time remains: the 88 ms timer callback at +2.73 s (find whose it is), and the map page's first frame (57 to 93 ms
   on the phone, its frame function plus style/layout).

## The hero's code

The hero is the copy in hero-copy/ (its source is branch claude/project-thread-avrkbm at fca16c6, which is still its
latest commit; an unchanged copy of the source tree is in S/hero-src/, with its own checks in
S/hero-src/design/journey-hero/take-2/tools/). JOIN.md's "only five edits" rule is lifted for this work by Dan's
decision, with these limits: the hero must look exactly as it does and keep its timing (the loader's length, when the
entrance starts, every frame of the entrance); change only what the load drops need. Mark every hero change
`// LOAD:` (not `// JOIN:`), keep the JOIN changes as they are, and append a "Load drops (part 17s)" table to
hero-copy/CHANGES.md in its style. Claude will carry the same changes to the hero's own source afterwards, so make each
one in a file that exists at the same path in the source, never in the JOIN lines, and write
S/codex/r17s/hero-load.patch: your hero changes as a unified diff against S/hero-src/ (paths relative to the
repository root), which must apply to S/hero-src/ with `patch -p1`.

## Bars (all must hold; if an approach cannot meet them, leave it out and say so)

- **The hero looks and moves the same:** on the joined page and on the hero's own page (a one-file page from the
  copy's tools/preview.mjs, as pack-joined uses it), under a virtual clock (lr6's rAF and performance.now clock),
  pictures every 100 ms from navigation to 8 s, at 411 x 750 on a 2.625 screen and at 1920 x 950 at 2: 0 pixels over 3
  against 17r's build in every picture, in one session. The times the hero's state changes (window.__hero loading, the
  entrance's start and end, bootDone steps) are the same frames as 17r's.
- **The hero's own checks pass:** in a copy of S/hero-src/ with your patch applied (in S/codex/r17s/), run the checks
  that cover the loader, the atlas and the entrance (tools/loader-checks.mjs, entrance-checks.mjs, l16-checks.mjs,
  browser-check.mjs at least, and any other that reads what you changed), on the unchanged copy and on yours: the same
  results. Do not change a check; if one cannot run here, say so.
- **The map is the same:** once complete, the map's DOM (the stage's subtree serialized, the canvases' sizes, the root's
  classes and custom properties) is identical to 17r's at 411 x 750 at 2.625, 412 x 915 at 2.625, and 1920 x 950 at 1
  and 2; and pictures at the beats map, hmc1, end and explore at rest are identical (0 pixels over 3) at those sizes.
- **Fewer and shorter long tasks:** in the cloud at 4x CPU and the phone's size, three loads of each build, interleaved
  (17r, yours, 17r, yours): list every main-thread and GPU-process task over 50 ms from navigation to 8 s with whose code
  it is ([map], [hero], [loader]). The longest GPU-process task in the entrance window is at most half of 17r's; no map
  task over 50 ms; the hero's longest main-thread task during the loader is lower than 17r's; nothing new over 50 ms
  anywhere; the map is complete before the hero's loader ends, and the loader ends in the same frame.
- **The edges:** `?t`, reduced motion (emulated), a resize at +150 ms, a key at +150 ms, and Start pressed the moment it
  is allowed: no error, the map complete and the same as above.
- **Tests:** `bash S/p56/tests26.sh` (S/p56/t26/summary.txt, all 12 exit 0). If finds-test fails only on a source pin
  because that file changed, re-record that pin with a dated comment. tools/check.mjs budgets: raise by at most 2.5 KB in
  all, with a dated note like 17r's. `node tools/check.mjs` passes.

## How to build and probe

- From design/journey-map: `node tools/pack.mjs && node tools/pack-joined.mjs` (pack-joined also rewrites joined.html with
  the same bytes; that is expected). 17r's own pages: S/p56/n17rg-g.html (map) and S/load17/j17r.html (joined, a byte
  copy of dist/journey-joined.html at 17r). Put your builds' copies in S/codex/r17s/ (j17sa.html and so on).
- S/load17/loadtrace.cjs `<page> <out.json> W H DPR CPU SECONDS` prints rAF gaps and main-thread tasks over 50 ms with
  their children; S/load17/loadprof.cjs `<page> W H DPR CPU SECONDS` prints the top functions per 250 ms. Copy them into
  S/codex/r17s/ to add the GPU process and the [map]/[hero]/[loader] attribution (the joined page's script blocks, in
  order: the map module, the loader's classic script, the hero module).
- Every probe needs the whole machine: run them one at a time, each with a timeout.

## Report

Append `## Part 17s` to PART17-LAG.md in the style of 17r, in plain ASCII punctuation: what fills each drop and why,
what changed (files and functions), what was tried and left out, the before and after tables, and each bar's result.
Leave tables, pictures and probe outputs in S/codex/r17s/. Your final message: what you changed, the before and after
tables, each bar's result, and anything you could not do.
