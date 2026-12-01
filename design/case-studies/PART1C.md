# Case studies page, part 1c: fixes from my review of part 1b

I reviewed part 1b with real input at every size (random walks of clicks, keys, wheel, touch, history and resizes, with the star rule, focus, fade and address rules checked after every step; a check of the still buried chest; screenshots). The still buried chest passed everything, the data matches the tables, and no walk broke a rule. Four things need fixing. Everything in `PART1.md` and `PART1B.md` still holds unless this file changes it. Same run folder, same rules (`PART1.md` section 2): write only inside `design/case-studies/` and `RUN/out/`; no git, installs, network, deletes or other agents.

## 1. The star on a track goes backwards (bug)

What I saw, at 1440x900 (a track, four up): dig in, open Make the Move from its picture, then "All case studies". The star is on Make the Move, which is right, but the bar reads "Next: Notable Building Series", and Next moves the star back to that chest. The same at 1024x768, and after a resize that turns one screen into a track while the star is on a later chest. Also, on a track the star can never reach the chests after the last stop's first chest by Next or the arrow keys (at 1440x900: HMC website, HMC Annual Report and OneBurlington), and pointing does nothing there. One more: a resize from one screen to a track at the surface can leave a later chest current (a pointer event lands while the row still counts as one screen), and the first arrow press then jumps back.

The rule from now on, on a track (one screen does not change):
- The current chest is the one the star is at. Next and the right arrow make the chest after it current; Back and the left arrow make the chest before it current. The camera moves to the nearest stop that shows the new current chest whole, and stays where it is when that chest already shows whole. A press never moves the star the other way.
- The bar names the chest after the current one ("Next: <short>"). After the last chest it reads as now: "Keep digging" first where the row needs it, then "Next: Bedrock". Back from the first chest goes up as now. The back arrow points left whenever the star can still move left.
- Pointing at a chest that shows whole makes it current, as on one screen (the 380 ms guard after coming back stays). A chest that only peeks in at the edge does not take the star.
- Keyboard focus on a chest's button makes that chest current, as on one screen, and the camera brings it whole on screen as now.
- A swipe still moves the camera one stop (the 10 px follow, the 44 px commit and the resistance at the ends stay). The star stays on the current chest if it still shows whole; otherwise the nearest chest that shows whole becomes current.
- Coming back from a case and resizing keep what 1b does (the opened or current chest stays current; the camera goes to the nearest stop that shows it whole). From there, Next follows the rule above.
- At the surface on a track the current chest is the first one, also after a resize at the surface.
- On a phone (one card per stop) nothing changes: every press moves the camera one card and the star with it.

## 2. A sliver of the earlier card at the left edge

At a later track stop the column before the first chest showing still shows in the left margin: a dark slice of its pit and, where the crafts show, a piece of its last craft bar at the very left edge (36 px at 1440x900 stop 3, 12 px at 768x1024 stop 3; on phones a 16 px slice of the pit). Columns that sit wholly to the left of the first chest showing fade out, all of the column (chest, chip, year, title, pit, line, crafts, button), and fade back in when the camera brings them back, over the camera's own move. The trail and the dug line still run to the edge. So the left margin at every stop looks as it does at the first stop. The columns to the right stay as they are (the peek of the next card stays).

## 3. The still buried chest, two details

- Before the row is dug in, its pit looks like the others: an empty dashed outline. Its "Piece to come" appears when the row is dug in (a fade, at that chest's turn in the dig across) and goes again when the row surfaces, as the others' pictures do. Today it shows at the landing on tall windows (2560x1300 shows the row's pits at the landing).
- Its button has no arrow, because it goes nowhere: the text "Still buried" alone, in the same outlined style.

## 4. The Illustrator tile lost its letters

The packed-word check took "Ai" for "AI", so the Illustrator tile is blank. Put the preview's letters back on that tile ("Ai", colours from the tokens as now): it is the app's mark, not a mention of AI. Change the check so that "AI" is banned as an uppercase word only (case-sensitive); the other names stay banned in any case. Keep counting hits as now.

## 5. Tests

Rerun what these changes touch, with the same bars as before:
1. `node --check` on every script, and `node tools/check.mjs` with the new rule (a fixture line with "AI" in it must still fail; "Ai" on the tile must pass).
2. The row audit for counts 3 to 8 at every size. On a track the stops are now one per chest. Give the tables for 4 and 7 again.
3. The star and dug-line rule after every move, pointing and resize, tracks included.
4. Real input on the default row at 1440x900, 1024x768, 768x1024 (touch) and 412x730 (touch):
   - from the first chest, Next to the last chest and on to Bedrock: the star moves one chest to the right on each press and never left; the label names the next chest each time;
   - open the third chest from its picture, come back, press Next: the star goes to the fourth chest; the same from its button and with browser Back;
   - point at each chest that shows whole on a track (desktop sizes); the arrow keys both ways; Tab and Shift+Tab through the row (each focused chest becomes current, on screen, above the fade);
   - swipes at 768x1024 and 412x730, both ways, including past the still buried chest;
   - a resize from 1920x950 to 1440x900 with the star on OneBurlington, and with the mouse resting over the row at the surface;
   - at each track stop, nothing of an earlier column shows in the left margin (a pixel check of the margin, from the chests down to the buttons).
5. Addresses and history on the default row: 1b's set, at 1440x900 as well as at 1920x950 and 412x730.
6. The still buried chest: the 1b checks again, plus its pit at the landing at 2560x1300 (no "Piece to come" until the row is dug in) and its button without an arrow.
7. Pictures for the review in `RUN/out/shots-1c/`: the default row at 1440x900, 1024x768, 768x1024 and 412x730 at each stop; the landing at 2560x1300 and 1920x950; the still buried chest current at 1440x900 and 412x730; the sample's maps layer (it shows the Illustrator tile) at 1920x950 and 412x730.

Update `BUILD.md`: the changed tables, and a part 1c section with each fix and what it fixed. End with the same kind of final message as before.
