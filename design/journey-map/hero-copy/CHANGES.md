# Changes to the copy

Every change is marked `// JOIN:` in the code. Everything else is the source byte for byte. Nothing in `sq.mjs`, `stage.mjs`, `art.mjs`, the entrance, the labels, the CSS files or any timing changed.

| File | What | Why |
| --- | --- | --- |
| `design/journey-hero/take-2/play.mjs` | `lift` and `away` (a new `let` beside `intro`). | JOIN.md 5.1 and 5.2. |
| `play.mjs` | `draw()` returns at once while away. It hands `renderer.draw` and `callouts.draw` a copy of the view with `cy` less the lift (`shown`). The cached view, `layout.cover` and `__need` keep the unlifted view. | 5.1 and 5.2: the scene and its labels rise; nothing draws while away. |
| `play.mjs` | `running()` is false while away. The stars' `available()` is false while away. The stars get `lift: () => lift`. | 5.2 and 5.3. |
| `play.mjs` | `measure()` sets `--leave` to 0px on the hero while the layout reads geometry, then sets it back to the lift before the stars, the name's reaction and the craft roll take their own measures. | 5.1: the layout is read unlifted. The name's reaction places its red circle in viewport px, so it has to be measured where the name really is. |
| `play.mjs` | `setLeave(px)`: a lift above 0 first ends the entrance (`endEntrance()`, as Pause does) and releases any hold (`stars.letGo()`). Then it sets `--leave` and redraws at once when the loop is not running (paused or reduced motion). `setAway(on)`: sets the flag and calls `schedule()`. Coming back also draws once when the loop is not running, so a paused hero shows the current lift. | 5.1, 5.2. The draw on return is an addition, needed for a paused hero. |
| `play.mjs` | `window.__heroJoin = { setLeave, setAway, stars: { count (getter), drawn, look } }`, set right after `window.__ready`. | 5.5. |
| `design/journey-hero/take-2/stars.mjs` | `createStars` takes `lift` (default `() => 0`). The pointer's place is `clientY - box.top`. The scroll term handed to the renderer is `lift()`, still 0 under reduced motion as before. | 5.3: pinned. The hero no longer scrolls with the window. |
| `stars.mjs` | `frame()` keeps the parallax and scroll term it hands the renderer (`shownPar`, `shownScroll`). | They are needed by `drawn()`, so it returns what is on screen. |
| `stars.mjs` | `drawn(i, out)`: home plus the star's offset, less the parallax by `depthWeight(d)`, less `scroll * 0.12 * d`. This is `VERT_STARS`'s `p`. | 5.4. |
| `stars.mjs` | `look(i)`: `{ size, colour, alpha }`. The size is the star's own (0.6 to 2.2 px by depth). The colour is paper or red ink. The alpha is the depth mix (0.12 to 0.55), which on the ink ground is the colour the shader draws. A star still out after a hold also has its front copy. The two are folded into one look: the size goes toward the mark's 2.6 px by the mark weight, the colour becomes the mark's past half, and the opacity is the copy's laid over at its weight. | 5.4. The fold is an approximation of two passes as one disc. |
| `stars.mjs` | `letGo()` on the controller: runs its own `release(null)`. | 5.1 needs a way to release a hold. This small addition is outside 5.3 and 5.4. |

## Refresh to `3232c60` (2026-11-24)

The copy was refreshed from `0f38758` to `3232c60` (round 19: the loader, the entrance's letters and camera settle, streaks only in explosions, the exports' ball and burst, nothing highlighting, the held mark never streaking, no star crossing the mark even on a fast drag, the work popping out of its red and back with sparks, the name keeping its weight, and resting stars staying off the nav and footer labels). Every file is `3232c60`'s byte for byte, except `play.mjs` and `stars.mjs`, where a three-way merge kept each `// JOIN:` change above beside the hero's new code:

| File | What | Why |
| --- | --- | --- |
| `play.mjs` | The stars' `available()` keeps the hero's new `!loading` and adds JOIN's `!away`; `lift` is handed over as before. `running()` is false while away, and otherwise the hero's own (which now also runs while loading). The lifted copy of the view (`shown`) goes to `renderer.draw` and `callouts.draw` beside the hero's `stars: loading ? null : field`. `measure()` sets `--leave` to 0px around the hero's new `entrance.clear()`/`measure()` for `intro || loading`, and for the stars' and the loader's measure (their homes now keep off the labels, L15, so the labels are read at their resting places), and back to the lift before the name's reaction and the craft roll measure. | 5.1 to 5.3, unchanged in meaning. |
| `stars.mjs` | The frame's scroll term is the lift (0 under reduced motion), now also handed to the hero's new `field.setScroll()` and kept for `drawn()`; the trails and CPU positions are the hero's. The window's scroll listener keeps the pinned pointer (`clientY - box.top`) and hands the field the lift, not the window's scroll. `drawn`, `look` and `letGo()` sit beside the hero's new `prepare()` and `sample`. | 5.3 and 5.4: the hero is pinned in the map's stage; `drawn()` still matches `VERT_STARS` (home, own offset, less parallax by depth weight, less the scroll term times 0.12 times depth). |

Outside this folder, `design/journey-map/tools/pack-joined.mjs` now puts the loader where the copy's own page puts it: `LOADER_CSS` and `LOADER_SKIP` in the head, `LOADER_SCRIPT` right before the hero's script (the loader's markup comes inside the hero section from `pageMarkup('play')`).

## Refresh to `fca16c6` (2026-11-25)

The copy was refreshed from `3232c60` to `fca16c6` (round 19, L16: the loader's stars pour in as one stream instead of two batches). Among the copied files only `design/journey-hero/take-2/loader-stars.mjs` changed in the source, and it is now `fca16c6`'s byte for byte (`loaderAt` launches the stars on the loader's own clock; progress keeps its real shares and only the formed mark waits for readiness). `play.mjs` and `stars.mjs` keep their `// JOIN:` changes above unchanged.

## Load drops (part 17s-b)

2026-11-30. These additions are marked `// LOAD:`. The JOIN changes above remain. The patch against the hero's own source is in `S/codex/r17sb/hero-load.patch` and applies to a copied tree with `patch -p1`.

| File | Kept change | Purpose |
| --- | --- | --- |
| `design/journey-hero/take-2/stage.mjs` | `handTime` returns the existing exact result before sampling a straight route. `exitBursts` and `popBursts` share ordered generators and optionally yield after each sampled pose. Their default API stays synchronous. | Remove discarded straight-route samples and spread boot metadata work between tasks. |
| `design/journey-hero/take-2/sq.mjs` | `program` can defer link-status and uniform reads. `createRenderer` optionally exposes `prepare`, which consumes renderer construction steps and polls parallel shader completion between tasks. | Spread renderer setup and avoid waiting for linking in the module's initial task. |
| `design/journey-hero/take-2/play.mjs` | Prepare the renderer and install building state before collecting burst metadata with boot yields. Keep the existing fonts, atlas, first-frame, loader and entrance gates. | Use the deferred setup while publishing readiness at the existing gates. |

## Jury fixes (2026-12-08)

Staging's launch spec D, from the Awwwards jury run on staging build 42: fix 6 (under reduced motion, no moving loader and no hidden texts). These changes are marked `// JURY:`. The JOIN and LOAD changes above remain. The rules that paint and mask the words before any script runs are outside this folder, in `design/journey-map/join.css`.

Fix 3 (the name at once on a slow phone, whose home LCP was 5.7 s with 4x CPU and slow 4G) came in the same day and went out again at 22:39Z: Dan compared three versions on a preview (as it was, the name after the loader, the name first with the loader around it) and chose the name after the loader ("im def going with 2"). Its parts are gone: `name-first` under motion, the wiping mask in join.css, `readMarkAvoid` and the mark placed beside the words (`markCentre`). `star-labels.mjs` and `tools/page.mjs` are as they were before the jury fixes, and `loader-stars.mjs` too apart from the bite below. Under motion the name and the intro wait behind the loader and type in after its burst, as before; the jury's speed score for the home page drops with it.

| File | Kept change | Purpose |
| --- | --- | --- |
| `design/journey-hero/take-2/play.mjs` | `createEntranceView(hero, { shown })`, where `shown()` is true once the hero has `name-first`. Under reduced motion, once Outfit's 800 and 400 faces are loaded, the layout is measured (if the hero is not ready yet) and the hero takes `name-first`, which lifts the mask over the say block. Under reduced motion the spark bursts are gathered after `window.__ready` (`gatherBursts`, `burstsLater`) instead of before the first draw. | Fix 6: the words wait only for their font and their measured place, never for a loader; reduced motion never draws sparks, so its boot is shorter, and a later switch to motion still finds them. |
| `design/journey-hero/take-2/entrance.mjs` | `createEntranceView` takes `shown` (default `() => false`, the old behaviour). When it is true at `measure()`, the entrance makes no letter pieces for the name, no lines for the intro, no `has-entrance` on the intro, and counts the intro as landed. | Fix 6: the words are already shown. |

## Burst sooner on a slow phone (2026-12-08)

Dan asked why the loader takes so long to burst on a phone. On the slow phone test (390 x 844, 4x CPU, slow 4G) the burst waits for the hero's boot gates; the longest wait was the atlas (about 5.8 s), most of it spent between 3 ms bites, each followed by a whole frame. These changes are marked `// LOAD (2026-12-08)`. The burst came about 1.7 s sooner (medians of 9 and 4 runs: 10.2 s and 11.9 s), with no rise in blocking time. The loader's choreography and gates are unchanged.

| File | Kept change | Purpose |
| --- | --- | --- |
| `design/journey-hero/take-2/play.mjs` | The boot's `yieldFrame` carries a `bite`: 16 ms while the loader's stars paint in their worker (`window.__loaderStars.mode === 'worker'`), else 3 ms (a loader painted on the main thread, a review time with `?t`). A return from another page boots with the loader's worker too (hidden), so it takes 16 ms bites as well. | The main thread has nothing of its own to animate under the loader, so the boot can take bigger bites; each stays far below the 50 ms long-task line. |
| `design/journey-hero/take-2/art.mjs` | `makeAtlas` slices by `options.yieldFrame.bite ?? 3`. | The atlas, the longest gate. |
| `design/journey-hero/take-2/labels.mjs` | `measure` slices by `yieldFrame.bite ?? 3`. | The callouts' words before the first frame. |
| `design/journey-hero/take-2/loader-stars.mjs` | `sampleMark` slices by `yieldFrame.bite ?? 3` (the inline loader calls it without a yield, as before). | The mark's samples before the atlas. |

## The jury's first screen (2026-12-08)

The build 50 jury's first fix for the home: the start button as the site's own pill under the intro, with the trail and red X along the hero's lower edge, instead of small grey caps in a corner. Dan approved it ("ok approved", 23:41Z). Under motion the pill enters with the intro after the loader, since Dan chose the name after the loader. Outside this folder, `design/journey-map/tools/pack-joined.mjs` adds a row holding the map's cream pill after the intro (`[data-start]`) and the map's dotted trail with its red X along the hero's lower edge (`[data-trail]`, drawn by `join.mjs`); `join.css` styles both and hides the corner's words under motion. The hero's own page has neither. These changes are marked `// JURY` as well.

| File | Change | Purpose |
| --- | --- | --- |
| `design/journey-hero/take-2/entrance.mjs` | `ENTRANCE.start` (2.75 to 3.35 s) and `ENTRANCE.trail` (3.95 to 4.55 s); `entranceAt` returns `start` (a rise, like the foot's) and `trail` (a wipe); `createEntranceView` finds the optional `[data-start]` and `[data-trail]`; `apply` raises the pill inside its row, which clips it until it lands, and uncovers the trail from the left; `clear` resets both. | The pill arrives once the intro's words have landed and before the crafts; the trail with the foot. A page without them enters exactly as before. |

## Back on the map: the words at once (2026-12-08)

The build 50 jury's second fix for the home: coming back to the journey from another page showed only the header on an empty dark stage for 2.6 to 3.3 s, until the hero was ready. Dan said to fix it ("ok lets fix"); staging agreed the split (22:54Z). The staging kit marks a return with `skip-loader` before the first paint, as before. Outside this folder, `design/journey-map/tools/pack-joined.mjs` adds two inline scripts to the joined page: one in the head marks a return that opens at the map's top `jm-back-top`, and one right after the hero measures the words' place exactly as `page-layout.mjs` does and adds `name-first`; `join.css` then shows the name, the intro, the pill, the crafts and Pause from the first frame, and only the picture waits (the kit fades it in). The loader and its entrance stay for first visits, as Dan chose. These changes are marked `// JURY` as well; the hero's own page never has `jm-back-top`, so it is unchanged.

| File | Change | Purpose |
| --- | --- | --- |
| `design/journey-hero/take-2/page-layout.mjs` | `createPageLayout` reuses the name's `.name-line` spans when they are already there, and only splits the name at its `<br>` when they are not. | The early script has split the painted name already; splitting it again would put its markup into the name as text. |
| `design/journey-hero/take-2/play.mjs` | `backTop` (the root has `jm-back-top`): the boot does not measure the entrance (it would wrap the crafts in masks for the boot's last frames), and when the hero is ready it takes `name-first` (if the early script could not) and ends its hidden loader itself (`endEntrance`), just before `window.__ready`. | No entrance is ever shown on such a return; the kit's own call at `__ready` finds the loading already over. |

## Pause and Play answer a real click (2026-12-09)

On the live site Dan found that Pause and Play did nothing ("pause and play on the home page dont work"). `draw()` wrote Pause's word on every frame (`pause.textContent = ...`), which replaced the button's text node 60 to 240 times a second. With the button's press area (its `::after`, absolutely placed over the word) under the pointer, Chrome then never sent the click of a mouse press that lasted longer than one frame, and a real click always does. A tap on a phone, and the tests' instant clicks (press and release in the same frame), still got through, which is why no test caught it. The change is marked `// LIVE (2026-12-09)`.

| File | Change | Purpose |
| --- | --- | --- |
| `design/journey-hero/take-2/play.mjs` | `draw()` writes Pause's word only when it differs from the word shown. | The button's text stays the same node between frames, so a held mouse press clicks. Nothing else in the hero rewrites a control's contents per frame (checked on the first screen, at the first stop and while moving). |
