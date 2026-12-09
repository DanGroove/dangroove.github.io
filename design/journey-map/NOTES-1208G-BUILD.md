# NOTES-1208 build report (seventh part): back on the map, the words at once

Date: 2026-12-08 (finished 12-09 UTC). Base: 7cfaf31 (the sixth part, the jury's first screen). Coded by hand, no Codex run.

## Dan's ask

- The build 50 jury's second fix for the home (`/mnt/project-files/jury/scorecard-build50.md`, "What would move the score", item 2): coming back to the journey from another page showed only the header on an empty dark stage until the hero was ready (2.6 to 3.3 s in the jury's runs).
- Dan, 22:47Z: "ok lets fix" (the jury's still-worth-fixing list). Staging agreed the split at 22:54Z: the map paints the hero's words in place from the first frame of a return; staging narrows its return wait (`stg-back-wait`) to the picture alone, `.hero > :is(.hero-art, .hero-box)`, in the same build, and adds its own check.

## What changed

1. **tools/pack-joined.mjs.** Two small inline scripts in the joined page (both plain scripts, no module):
   - `BACK_HEAD`, in the head after the loader's own switch. When the root already has `skip-loader` (the staging kit adds it before the first paint on a return) and the return opens at the map's top (no `?t`, no `?beat`, no kept stop in `jm-progress`), it adds `jm-joined` and `jm-back-top` to the root and starts Outfit decoding (the font is one inline file).
   - `BACK_WORDS`, right after the hero's markup. Under motion with `jm-back-top`, once Outfit is ready (at once if it already is), it measures the words' place exactly as the hero's own layout does (page-layout.mjs: each name line's ink edge on the intro's, the crafts' numbers, the say block's rise) and adds `name-first`.
   - Both are in the build's check that no script holds a closing script tag.
2. **join.css.**
   - `.jm-joined body > .hero`: the hero has its joined box (absolute, the screen's height) before join.mjs moves it into the stage, so the words are painted where they stay.
   - On such a return the name, the intro, the pill, the crafts and Pause show from the first frame with no loader, entrance or mask. The say block stays unseen only until its place is measured.
   - The trail and the picture's callouts fade in with the picture (0.28 s) when the hero is ready. The callouts (labels.mjs) sit in the corner until the hero's first draw places them, so they wait with the picture.
   - Under motion, while the hero is entering, the pill and the trail wait as the other words do (a first visit, `?t`, a return to a kept stop).
3. **hero-copy (marked `// JURY`, listed in hero-copy/CHANGES.md).**
   - page-layout.mjs reuses the name's `.name-line` spans when the early script has made them, so the painted name is never replaced.
   - play.mjs, on `jm-back-top`: the boot does not measure the entrance (that would wrap the crafts in masks for the boot's last frames), and when the hero is ready it takes `name-first` (if the early script could not) and ends its hidden loader itself (`endEntrance`), just before `window.__ready`. So the kit's own `__hero.entrance(null)` at `__ready` finds the loading already over.
4. **tools/launch-test.mjs.** A new part, L8 (see Checks).
5. **tools/check.mjs.** The joined page's budget with one dated note: +1.90 KB (641.18 of 641.30 KB). The map page and the runtime are unchanged (the map page is byte for byte the sixth part's).

## Checks

- **tools/launch-test.mjs, L8**, with the staging kit's return switch emulated as joins.js has it (`skip-loader stg-back stg-back-wait` before the first paint, its `__ready` setter, staging's narrowed wait) and a recorder of every frame:
  - Under motion at 1440x900, 390x844 and 844x390 the name shows in the very first frame that has the hero (ready comes at frames 49 to 57) and never hides again. The name's lines, the intro, the pill, the crafts and Pause move 0 px through the hero's move into the stage, ready and the picture's fade. No entrance piece is ever made. The picture and the trail are unseen until ready and whole after. The kit's setter finds the loading already ended (`__hero.loading` false, `name-first` on).
  - Under reduced motion (1440x900) the words show from the fourth frame, long before ready (frame 115), and never move.
  - A return to a kept stop (Laurier) opens there with no word of the hero shown, and `?t=3` keeps its own path (no `jm-back-top`, no `name-first`).
- **Stray paint before ready**: every frame up to ready scanned for pixels outside the words, the header and the foot. None at 1440x900, 390x844 and 844x390. Before the callouts rule, the picture's red marks and label words showed in the top left corner for a few frames (fixed above). Under reduced motion the map shows behind the hero before ready, the same as on the sixth part with the old wait, so it is not from this part.
- On the final build (joined md5 4fe97554..., the map page byte for byte the sixth part's): tools/launch-test.mjs, all parts (L1 to L8): pass. keep-test, handoff-test and check.mjs: pass. comb-joined-reduced: pass. comb-g-hero (its first-load boxes: the hero's links, name, crafts, pill and Pause on screen and apart, at six sizes; run with the cloud's longer wait, see NOTES-1208F-BUILD.md): pass.
- A return filmed at 1440x900 with the kit's old wait and with the narrowed one (scratch film, 200 ms apart): before, only the header until ready (2.7 s); now, the words in place from the first picture and the picture fading in at ready.

## For staging

- Narrow `stg-back-wait` to `.hero > :is(.hero-art, .hero-box)` in the same build as this commit, as agreed. The map hides the picture's callouts (`[data-callouts]`, also a child of the hero) itself on a return until the hero is ready, so the narrowed list needs nothing more.
- The return still starts from the kit's `skip-loader`, which must be on the root before the page's head scripts run (joins.js right after `<meta charset>`, as now).
- New root class on a return at the top: `jm-back-top` (with `jm-joined`). A return to a kept stop, `?t` and `?beat` are unchanged.
- On a return at the top the hero ends its own loading before `window.__ready`, so `__hero.loading` is already false when the kit's setter runs and its `entrance(null)` call is skipped. Nothing to change in the kit; the 4 s safety timer stays.
- Hooks unchanged: `skip-loader`, `.hero-loader`, `.hero.is-entering`, `.hero-nav`, `.hero-say`, `name-first`, `window.__ready`, `window.__hero.loading/entering/entrance`.
