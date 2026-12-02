# Critique loop on Preview 37, round 1 fixes (CRIT37-R1)

On this brief's commit, after e2326fc (Part 17t-b, Preview 37). Dan asked whether the map had been through a critique loop since 2026-11-23; it had not, so a strict two-critic loop now reviews Preview 37: a visual critic (10 categories) and an integrity critic (8), each scored 0 to 100 with 95 to pass, at most five rounds. Round 1 failed every category. Both critics debated each other's findings and signed the 15 corrections below (A1 to A15), each with the check that will prove it in round 2.

You write the code, write and run the checks, and report what you measured. Claude reviews your build by hand afterwards and the critics re-review it in round 2, so report numbers and pictures; do not sign anything off as "looks right".

S below is /tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad. The evidence is in S/crit37/r1/: each critic's `verdict.md`, `debate.md` and `evidence/`, the integrity critic's scripts in `integrity/s/` (ink.cjs for A4, rmres.cjs for A14, tld.cjs for A11, dbt1.cjs to dbt4.cjs for A1, A3, A7, A8, A12) and the visual critic's scripts in `visual/work/`. Those scripts define the measures: copy them into your run folder and change the copies, so you count the same way the critics will. The frozen reference build is S/crit37/v37/ (journey-joined.html, journey-map.html), the same bytes as dist/ at e2326fc.

## What to do

1. Make each fix A1 to A15 where the agreement says. If a cause lives in another file, fix it there and say which and why.
2. Write `tools/crit37-test.mjs`: one check per item, exactly the agreement's check (sizes, inputs, numbers), on both pages where the item says so. Real input where the item says real (mouse, wheel, keys; touch taps, swipes and pinches through CDP). Use the fixed clock from S/review17t/mut17t.cjs for the frame samples (A3, A8, A10). No timing measurements. Run it first on the reference pages (S/crit37/v37/) and show that each check fails there where the critics saw the defect (calibration), then on your build.
3. Cross-checks:
   - rest pictures at 1920 x 950 at DSF 2 of the overview, each stop, the X, the end and explore's entry, reference against your build: report every region that differs and tie it to a fix; any other difference is a regression to fix;
   - every popup and sheet still placed and closing as before, apart from A7, A9 and A10;
   - portrait phone layouts unchanged apart from the fixes;
   - a source list of each new write and when it runs (load, resize, beat change, press, drag end): nothing new may run per frame while the camera moves.
4. Tests: `bash S/p56/tests26.sh`, all 12 exit 0 (re-record finds-test's trip pin with a dated comment if only it fails), and `node tools/check.mjs`. Budgets: tools/check.mjs's runtime limit (240.13 KB) and the standalone and joined limits may each rise by at most 3 KB, each with a dated note.
5. Pictures for Claude's review: before and after for each item at the sizes it names, in S/codex/crit37r1/pics/, named by item (A1-..., A2-...).
6. Report: write `CRIT37-R1-BUILD.md` beside this brief: for each item, what changed (files and functions), the check's result on the reference and on your build, the picture names, and anything you left out and why. Then the cross-checks, the tests and the budgets.

Work quickly and stay inside the items: no measuring beyond the checks, no other improvements. Aim for an hour.

## The agreement (signed by both critics)

Limits on every fix: no new work per frame while the camera moves, no change to the lag parts' paths (17k to 17t-b, the L guard), explanatory comments kept and a new one for each new piece, the "Preview only | Depth" switch kept, Diploma B untouched, hero copy untouched.

Sizes named "the sizes" below: 1920x950 (DSF 1 and 2), 1440x900, 412x915 and 390x844 with touch. "Short landscape": 915x412, 844x390 and 730x412 with touch.

## A1. Reduced motion on desktop: the legend's words (V1)
- Fix at the cause: find which factor of the legend write (`trip.mjs` about 794 to 796: `back`, `tripCardCover`, `gone`, `group`) is 0 under reduced motion and correct it there (likely the stacked cards counted as covering the legend). Not a CSS `!important` override.
- Check: reduced motion at 1440x900, 1920x950 (DSF 1 and 2), 412x915 and 390x844: all four `g.lg` groups at opacity 1, symbols not dulled. Motion pages unchanged at the same beats.

## A2. The timeline at stops: legible and clickable (V2, I4)
- **Decided:** "legible but quiet", which both of you recommend. BRIEF.md section 10's hairline was the builder's choice; Dan's words are that the timeline "shows the progress along the journey" the whole time and "should be interactable", and that it should not be the focus. No dim at all is the alternative; Claude names the choice to Dan with the result.
- Fix: new constants in `timeline.mjs` (about lines 87 to 95): with a card open, the years and blocks dim far less, the rows keep at least half their height. Same writes as today.
- Fix (I4): with a card open, a click on the strip jumps exactly as it does at the overview: a click at another stop's block x goes there, even where no block is under the pointer.
- Check: at every stop with its card open, at the sizes: year ink at least 4.5:1 on its ground (pixels), the current stop's block visible, rows at least 0.5 of full height; a click at each other stop's block x moves there (P equals that beat). Overview unchanged.

## A3. The legend at the X (V3)
- **Decided:** fade it fully at the X (both recommend). `trip.mjs` `1-.85*xQuiet` becomes `1-xQuiet` for words and symbols, hidden at 0; explore brings it back through the existing `exploreK` term. Same write as today.
- Check: X beat at 1920x950 (DSF 2), 1440x900 and 412x915: legend groups and symbols at 0 or hidden. Lennard: as today. Explore: 1. A frame film of Lennard to the X shows a smooth fade, no step.

## A4. The footer name by its ink (V4)
- Fix in `footname.mjs` (the fit, about lines 24 to 33), at fit and resize only: measure the line's ink (canvas `measureText` `actualBoundingBoxLeft` and `Right` with the computed font), shift by the D's left bearing and fit the ink width to the rule. Keep 17s-b's batched read order; the red lens overlay and the explore layer's inverse use the same offset.
- Check: end beat at 1920x950 (DSF 1 and 2), 1440x900, 412x915, 390x844 and 915x412: ink left equals the column's left (the headline's ink left) within 1 CSS px; ink right equals the rule's end within 1 px. Pixel scan as in `r1/integrity/s/ink.cjs`.

## A5. Short landscape overview (V5)
- **Decided:** keep the side columns (COMB-A A2, COMB-R R7: an approved layout), fix the collisions inside it, no new layout and so no sketch. Marker size stays (touch targets at least 44 px, COMB-A).
- Fix: clouds kept out of the side-column labels' boxes; "X marks the work" and its sub-line clear of the X, the trail and the skyline; the markers never touch.
- Check: overview at the three short landscape sizes: no label box intersects a cloud, the trail, the X or the skyline; "HMC, again" at least 8 px from any cloud; marker boxes at least 2 px apart; the X's sub-line inside Lennard's coast; no text clipped by the screen. Portrait overview pins unchanged.

## A6. Explore on a phone on its side (V10)
- Fix in `explore.mjs`'s fit (and the label layout it uses), decided once per resize: the title block inside the fit with an 8 px margin; the hint clear of the map frame and above the bar; stop names never overlap at the entry scale. Builder's choice how (for example the side columns the short overview already uses), reported.
- Check: explore entry at the three short landscape sizes: the title's box inside the screen, the hint not crossing the frame, no two stop names' boxes intersecting, each name next to its stop or in its column. Portrait and desktop explore unchanged.

## A7. The ravens' popups (V6)
- Fix in the ravens' popup anchors (`findcreatures.mjs`, `findkit.mjs` `showPop` placement): Huginn's popup on the side away from Muninn; the Muninn reel above the tree; the reel's Close fully below its frame with at least 8 px gap, as on the rune stone.
- Check: real clicks and taps, both presses, at the sizes: each popup's box misses both ravens' boxes; the reel misses the trunk; the Close box lies wholly outside the popup's border box.

## A8. Compass words on a phone at the X (V7)
- Fix, decided per beat: at the X beat on phones (width up to `CAMERA.phoneMax`), hide the compass words, as the overview does. Set when the beat changes, not per frame.
- Check: 412x915, 390x844 and 412x730, from the move into the X through the supernova's build-up: no compass word visible while its ring is off screen. At 1920x950 the X shows the four words as now (COMB-T T1).

## A9. One Close per sheet (V8)
- **Decided:** one control per role (both recommend dropping the duplicate). While a sheet shows its own Close (every sheet that has one, the hammer's `.hm-close` included), the top-right `#sheet-dismiss` is hidden; it stays only for a sheet with no Close of its own, if there is one. "Back to the trail" stays in the bar. Where the bar is hidden (short landscape sheets, COMB-G3 H2), the sheet still has exactly one Close.
- Check: each sheet (Muninn's reel, rune stone, hammer, any other) at 1920x950, 412x915 and 844x390: exactly one visible control closes the sheet, the hammer on a phone included; Escape still closes it; COMB-G G4's focus targets hold.

## A10. The longship's popup (V9)
- Fix in the longship's pull handler and its pop: one popup element for all pulls, moved with the ship by its anchor at the hull's top (the hull's box, not the 619 px find box); never a fade out and a fresh copy (BRIEF.md section 4).
- Check: three pulls at 1920x950 and 412x915, sampled every 50 ms for 3 s after each pull: exactly one popup with opacity over 0.05 in every sample; its tail tip within 12 px of the hull's box.

## A11. The status line after a timeline drag (I2; V11 stays as built)
- **Decided:** a drag rests where it ends (STEPS.md line 103, both agree); no snapping. Claude names it to Dan only as a note.
- Fix: at the drag's end, write `SC.say`: the beat's own line when the drag ends on a beat (within 0.5 of it), else a new draft line in `data.mjs` `COPY.steps.say`, "Between {a} and {b}" (for example "Between Lennard and the X"). Silent while the drag moves. The next Next or Back restores the normal line.
- Check: drags ending in each segment by mouse at 1440x900 and by touch at 412x915, both pages: `#go-say` names the two neighbours; a drag ending on a beat gives that beat's line; the timeline's `aria-valuetext` unchanged.

## A12. A chest in focus framed low (V12)
- Fix in the chests' focus target (`data.mjs` `FIND_PLAY.focus.chest` or `findhoards.mjs`), set once per focus: the chest plus the room its card needs, centred in the free band between the top controls and the hint.
- Check: each of the five chests at the sizes: before opening, the group's vertical centre within 5 % of the band's centre; at least 24 px between the chest's base and the hint pill; after opening, chest and card both on screen and clear of the hint; the card stays anchored to the open lid (Dan, 11-24).

## A13. The review switch in reduced motion (V13, I3)
- Fix in `map.css` / `join.css`: under reduced motion the switch scrolls away with the page top (not fixed), and the first content block clears it. Its see-through rule over the phone hero (17s-c) stays.
- Check: reduced motion at 412x915, 390x844 and 915x412, sampling every 100 px of scroll: the switch's box intersects no card, logo, footer element, or hero text or control (it may sit over the phone hero's art by design, see-through since 17s-c).

## A14. Reduced motion keeps the reader's place on a resize or a turn (I1)
- Fix in the reduced-motion resize path (`main.mjs` / `steps.mjs`), on resize only: before the layout changes, record the card nearest the top and its top offset; restore once, after `join.mjs` has laid the page out, so that card's top has the same offset, clamped by the page's ends.
- Check: both pages, reduced motion, at each of the six stops: 1440x900 to 412x915 to 915x412 to 844x390 to 1440x900; after each step the same card is nearest the top and its top within 2 px of the recorded offset (unless clamped).

## A15. The test handle's ash point (integrity H3)
- Fix in `finds.mjs`: `place(id)` stays as it is (three tests anchor on it); a new handle method `finds.press(id)` returns a point that takes a press for every find (for the ash, the crown), so scripted checks reach each find.
- Check: a press at `__jm.finds.press(id)` plays each find, desktop and phone; `place(id)` returns what it did before.

## After the fixes (both of you, in round 2)
- Cross-checks: every popup's placement (A7, A10 share `findkit`), every label layout at all the sizes (A5, A6), portrait pins, rest pictures at 1920x950 DSF 2 outside the changed regions, the 12 standing tests, `tools/check.mjs` budgets.
- To settle with frame-exact films under the fixed clock (not fixed now): visual H6 (Set out appears about 1.5 s after the map forms) and H7 (the phone screen almost empty for 200 to 400 ms in the hand-off); the fog clearing; the eleven-finds comet; visual H1 (card padding per brand, a DOM check); `findsheets.mjs:31` (`getComputedStyle` in the pyre's finish path, once or per frame).
- For Dan, not fixes: integrity H1 (Start the journey below the screen during the hero's entrance, a check on his PC); integrity H4 (the hammer game's "Giants march on Bifrost" against the myth, where Thor meets Hrungnir at Grjotunagardr); visual H3 (the rune-stone rubbing's paper look, approved earlier).
- Dropped: integrity H2, H5; visual H2, H4, H5 (see the debates).

## Sign-off
Both critics signed 14 of 15 items (r1/visual/sign.md, r1/integrity/sign.md). Amended after signing, as their notes asked: A3's Lennard check (as today), A5's added sub-line check, A9 (the hammer has its own Close, so it loses the top-right one too), A13 (hero text or control, not hero art), A14 (restore once after join.mjs lays out), A15 (a new `finds.press(id)` instead of moving `place`).
