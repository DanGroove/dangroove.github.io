# The diploma climb, idea B: "the learning curve" (DIPLOMA-B)

On the commit after part 17s. Dan, 2026-11-30: "the diploma climb looks weird with the placement and the text, can we
fix? use fable for the creative and then opus can take it over once we choose an idea (codex still codes tho)". The
creative stage ran in another thread; Dan picked idea B on its decision card (2026-11-30, 1:17 PM ET).

Read the hand-off first, in full: /mnt/project-files/journey-page/diploma-climb/mock/README.md (what B is, the three
source spots as of 0efaaef, the exact line, the type, the halo, how it should behave at five sizes), the mock
mock/ideasB.js and mock/ideas.js, and the target pictures in ../pictures/ (idea-b-desktop.png, idea-b-phone.png,
idea-b-desktop-card-open-v2.png, idea-b-phone-card-open-v2.png). Line numbers there are as of 0efaaef; part 17s may
have moved them, so find each spot by its content.

You write the code, run the tests and run the checks on this machine. Claude reviews your build by hand afterwards, so
report what you checked; do not sign anything off as "looks right".

## What to do

1. Take out the cliff, the three bars and the pool arc (art.mjs bigMap(), one statement with three paths) and the old
   note `the diploma climb` (data.mjs) with its special case in trip.mjs (the -75 degree turn).
2. Add `the learning curve` as the README says: a plain string in data.mjs that Dan can rewrite; its line worked out from
   TRAIL (TRAIL[112] to TRAIL[97], moved 4.2 units to the left of the reading direction), not pasted as numbers; Outfit
   italic 500, 6.5, C.note, letter spacing .1, on a textPath with startOffset 2.5 and text-anchor start; the halo as its
   own stroke-only pass underneath (class h does not work on a textPath); a regular `.t2b` note with a data-b box, so
   tripLabels fades it like every other note.
3. Keep the words on the trail at every zoom. If the note rule scales or moves notes in a way that would take text on a
   path off its line, make this note follow the trail instead, and say what you did.

## Checks (all must hold; if something cannot meet them, leave it out and say so)

- **Pictures:** at 1920 x 950, 1440 x 900 and 1280 x 720 at 1, at 1920 x 950 at 2, and at 412 x 806 and 360 x 740 on a
  2.625 screen: Mohawk with its card closed and open, the glide in from HMC (three mid-move pictures and the end),
  explore at rest, an explore pinch in and out around the words, and the whole-map view. Put them in your folder beside
  the README's targets and say how each compares. The words' box is within 1 map unit of the README's (x 191.1 to
  233.5, y 301.6 to 343) and sits on the line in every picture.
- **The note rule:** on desktop with the Mohawk card open the words are at opacity 0 (never cut by the card); on phones
  with the card open they dim with the other notes (12 %); they show and hide with the other notes elsewhere.
- **The phone edge:** the words end at least 20 px from the right edge at 412 and 360 wide.
- **Nothing else moves:** the map's base art at rest (map, hmc1, mohawk, end and explore, at 1920 x 950 at 1 and 412 x 915
  on 2.625) is identical to part 17s's build outside a box of 12 map units around the old drawing, the old note and the
  new words (0 pixels over 3), so no grove was reseeded; inside that box only the removed and added parts differ.
- **No new lag:** lr6 (S/p56/lr6.cjs) on the glide from HMC to Mohawk (`next:hmc1`, WIN=8000) at 1920 x 950 at 2 with
  HZ=240, and the pinches on the phone (412 x 915 at 2.625, HZ=60), your build against 17s's in one session: total tiles
  and the largest 17 ms window not more than 3 % higher.
- **Tests:** `bash S/p56/tests26.sh` (all 12 exit 0). If finds-test fails only on a source pin because that file changed,
  re-record that pin with a dated comment. tools/check.mjs budgets: raise by at most 0.5 KB, with a dated note.
  `node tools/check.mjs` passes.

## How to build

From design/journey-map: `node tools/pack.mjs && node tools/pack-joined.mjs`, then
`node S/p48/inject.cjs dist/journey-map.html S/p56/ndca-g.html` (ndcb and so on for later builds). 17s's page for the
comparisons is S/p56/n17s-g.html. Run probes one at a time, each with a timeout.

## Report

Append `## Build (Codex)` to this file, in plain ASCII punctuation: what changed (files and functions), how the words
follow the trail, each check's result with numbers, and anything you could not do. Leave pictures and probe outputs in
S/codex/dca/.
