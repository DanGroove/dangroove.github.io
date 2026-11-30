# Lag, part 17r: the map's words leave svg#map-live on 2x screens, so a camera move stops redrawing it every frame (PART17R)

On commit 79163fa (part 17q). Keep everything parts 15 to 17q did: read PART17-LAG.md (parts 17i to 17q at least, with
Claude's reviews) and COMB-S.md's raster rules before you change anything.

You write the code, run the tests and run the measuring on this machine (Linux, Chromium through Playwright, no GPU:
tile counts and raster milliseconds are the measure here, not fps). Claude reviews your build by hand afterwards, so
report what you measured; do not sign anything off as "looks right".

S below is /tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad. Earlier runs: S/codex/r17o/
(candidate L in candidate-l/, its probes words17o.cjs and stats.py), S/codex/r17q/ (your unexecuted adaptation of L:
prepare-live.py, trip-live.mjs, remaining-notes.md), and Claude's reviews in S/review17p/ and S/review17q/.

## Why

Dan's screen is 1920 x 950 at DPR 2 and 240 Hz: a frame lasts 4.2 ms, and whatever redraws every frame costs four
times what it does at 60 Hz. After 17q the largest redraw left in every camera move is svg#map-live: its stop names,
legend, title and markers change in almost every frame (17o counted the writes). Measured at 1920 x 950 at 2x with
HZ=240 (lr6, SPARSE=17; tiles / largest 17 ms window / windows over 80 / over 120):

| Move | All layers | svg#map-live |
| --- | --- | --- |
| Pinches (`pinch`) | 16,968 / 195 / 82 / 12, 4,909 raster ms | 11,497 tiles and 3,724 ms in 975 frames |
| Glide to Mohawk (`next:hmc1`) | 10,639 / 206 / 43 / 14 | 5,978 tiles in 597 frames |
| Opening (`next:end`) | 12,463 / 139 / 8 / 2, 2,760 raster ms | 2,980 tiles and 1,177 ms in 426 frames |
| Set out (`next:map`) | 11,829 / 290 / 15 / 5 | its windows hold three or four map layers drawn in neighbouring frames |
| Back from Laurier (`back:laurier`) | 13,100 / 132 / 12 / 3 | |

The pinches and the opening are 17q's build (S/review17q/lr-c-x2-240-pinch.txt, S/codex/r17q/a-short-240-opening-1.txt);
the other three rows are fe219cd's (S/review17p/x2-240-*.txt), which 17q did not change (its CSS acts only in explore).
After map-live come the four compass words in the pinches (563 tiles each, one a frame), div.ov in the glide (978, one
a frame) and live-piece-0 in the glide (1,341 tiles in 926 frames).

17o's L drew the seven stop names in svgs of their own and the title, legend and subline in one words svg, on the phone
only (VIEW.phone and DPR >= 2). Phone pinches: map-live 2,246 to 126 tiles; all the names' work 2,246 tiles / 1,175 ms
to 1,280 / 545; all layers 3,974 / 1,472 ms to 3,013 / 860. It was left out because the busiest window rose from 62 to
76 tiles: the name svgs redrew in the frame map-live did. At 1x its desktop glyph boxes moved up to 1.23 px (hinted
text), so L stays off below DPR 2. In 17q you adapted L for every screen at DPR >= 2 (native word cameras, drawings
committed in free frames, CSS matrices that keep the shown geometry) but did not pack or measure it; it added 1.81 KB
before trimming.

## What to do

1. Build L for every screen at DPR >= 2, phones and desktops, starting from your 17q adaptation. Below DPR 2 nothing
   changes. The rules for the new svgs:
   - A name or words svg is drawn again only in a frame where no map layer is drawn (tripRasters' bookings and the
     shared raster slot decide that), and at most one of them in a frame, so that no 17 ms window grows.
   - Between its drawings, a CSS matrix keeps each word's box exactly where and as big as the old writer put it.
   - A held drawing is shown at most 1.136 and at least 0.8 times the scale it was drawn at (the room 17n gave the
     base layer); past that it is drawn again in the next frame it may be, even if that frame draws a map layer.
   - At rest every name and words svg is drawn at its true scale (17k: a will-change layer keeps its last change's
     raster scale; give it 17k's 1 px change at rest if that is what it takes), so rest pictures stay identical.
   - Enter and leave restore the original nodes and styles (17o's lifecycle check: 4 cycles, no duplicate ids).
   Trim the code so the budgets hold (below). If L cannot meet the bars at desktop 2x, keep it on the phone only if it
   meets them there, and say which.
2. Measure your build and 17q's page (S/p56/n17qa-g.html) in the same session, interleaved (17q, yours, 17q, yours):
   largest windows move from session to session with the same tiles in every layer (1x pinches on fe219cd gave 296 and
   318 in one session and 335 and 330 in another). A 240 Hz run takes about two minutes.
   - First, at 1920 x 950 at 2, HZ=240: the pinches and the glide to Mohawk, twice each.
   - On the phone (412 x 915 at 2.625), HZ=60: the pinches twice and the opening once.
   - At 1920 x 950 at 1, HZ=60: the pinches once on yours, to show nothing changed (17q's: S/review17q/lr-c*-d1-60-pinch.txt).
   - After the bars, if time remains: at 2x and HZ=240 the opening, Set out and Back from Laurier; at 2x and HZ=60 the
     pinches and the glide; on the phone the glide. Earlier files to cross-check: S/review17p/x2-*.txt (fe219cd),
     S/review17q/lr-*.txt and S/codex/r17q/*-short-*.txt (17q).
   Count every new svg's tiles with the names' work, as 17o did, and give map-live's tiles and ms on their own.
   Order of work: build, the first three measurements, the bars, the rest of the measuring, then 3.
3. If time remains: (b) find why each compass word redraws one tile a frame in the pinches (your 17q note: their writer
   uses fractional CSS translation where the numbered markers snap to device pixels) and stop it if the words bar
   holds; (c) the same for div.ov in the glides (the minimap's strips and traveller move by CSS transforms without
   hints of their own). Chrome names a shared layer after one element in it (17q: div.tl-tip held the footer's fade), so
   isolate a layer's writes before you attribute its tiles.
4. Leave the 17m planner's booking of the map layers as it is (17p: booking them 16 ms apart moved word boxes up to
   17.9 px), and keep 17q's opacity hints.

## Bars (all must hold; if an approach cannot meet them, leave it out and say so)

- **At rest it looks exactly as now:** S/p55/interact2.cjs with 17q's page and yours in one session
  (`SCEN=opening,explore,back`, then `python3 S/p50/cmpdir.py <outdir>`), at 1920 x 950 at 1x, at 1920 x 950 at 2x and at
  412 x 915 on a 2.625 screen: 0 pixels over 3 in every rest picture (explore-rest, explore-*-after1500, back-*-1500 and
  later, opening-2100 and later, visit-2500 and later). At 2x one session takes about 24 minutes: run it alone with a
  45-minute timeout.
- **Mid-move it looks the same:** in the same runs, look at the five most different mid-move pictures of each size side
  by side with 17q's and put crops in your folder, and look at explore-in-6, 12 and 18 at 2x and on the phone whatever
  their rank. A difference may come from a word drawn at another frame or scale (anti-aliasing, a few percent softer),
  never from a word missing, moved, magnified, pixelated or blurred (17p's rest-detail promotion was rejected for line
  art pixelated in zoom-ins).
- **Words:** words17o.cjs (or your copy) against 17q's page in the opening, the eight pinches, Set out and the glide to
  Mohawk, at 1920 x 950 at 2x and on the phone, and in the pinches at 1x: every word's and symbol's screen box within
  0.5 px and size within 1 %, shown opacity within 0.02, in every frame.
- **At rest on a 60 Hz desktop nothing goes softer:** run `bash S/p56/st60all.sh <tag>` twice on your build. Cells take
  one of a few states per move on any build. A cell passes if your value is one that a run of fe219cd or 17q shows:
  S/codex/r17q/st60-n17qa.txt and st60-n17qa2.txt, S/review17p/st60-*.txt and *-controls.txt, S/p56/sta-n17f-* and
  sta-n17pref*-*. For a cell that does not, run that move four more times on each page (copy S/review17p/mohawk.sh)
  and say what you found.
- **Raster rules that stay:** COMB-S's (in explore a layer is never drawn ahead of the shown camera) and 17l's (in a
  zoom-out with no turn a layer is never landed below the shown camera).
- **Layers:** at most 8 composited layers added at any moment, at each size.
- **Tests:** `bash S/p56/tests26.sh` (S/p56/t26/summary.txt, all 12 exit 0). If finds-test fails only on a source pin
  because that file changed, re-record that pin with a dated comment. tools/check.mjs budgets: raise by at most 2.5 KB in
  all, with a dated note like 17q's.

## How to build and probe

- From design/journey-map: `node tools/pack.mjs && node tools/pack-joined.mjs` (pack-joined also rewrites joined.html with
  the same bytes; that is expected). Then `node S/p48/inject.cjs dist/journey-map.html S/p56/n17r<tag>-g.html`. Name
  builds n17ra, n17rb and so on. 17q's own page is S/p56/n17qa-g.html; byte copies of it for st60 controls are
  S/p56/n17rref1-g.html and n17rref2-g.html.
- lr6.cjs: `HZ=240 SPARSE=17 BUCKETS=700 node S/p56/lr6.cjs <page-g.html> pinch 1920 950 2 > out.txt`; journey moves take
  `next:<beat>` or `back:<beat>` and `WIN=8000`; PERFRAME=1 adds per-frame rows. S/codex/r17p/frames17n.py and
  S/codex/r17o/stats.py summarise.
- Every probe needs the whole machine: run them one at a time, each with a timeout.

## Report

Append `## Part 17r` to PART17-LAG.md in the style of 17q, in plain ASCII punctuation: what changed and why, what was
tried and left out, the numbers before and after (tiles, largest windows, windows over 80 and 120, raster ms, layers;
at 2x at 240 and 60 Hz, on the phone and at 1x), and each bar's result. Leave tables, crops and probe outputs in
S/codex/r17r/. Your final message: what you changed (files and functions), the before and after tables, each bar's
result, and anything you could not do.
