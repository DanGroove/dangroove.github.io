# Case studies page, part 2b: moving the row with the mouse and the trackpad

Dan opened the design page in his viewer, where the row is a track (about 1416 px wide: four whole chests and part of the fifth), and asked: "how do i scroll to the right to see the rest?" For a mouse user only the stepper and the arrow keys move a track today: a sideways wheel, Shift with the wheel and a mouse drag do nothing, and he did not find the stepper. This part adds the ways he expected. The design is the design thread's, in section 11 of the hand-off (`RUN/ref2/HANDOFF.md`, now updated with sections 10 and 11); the rules below follow it, with what the build adds for its own star rule. Everything in `PART1.md` to `PART2.md` still holds unless this file changes it. Same run folder and rules.

All of it applies only while the row is a track and has been dug (`v.n > 1 && v.dug`). When the row fits one screen there is nothing to move: no arrows, and a sideways wheel or a drag does nothing.

## 1. A drag with the mouse

As a finger already does (the `pointerdown` in `buildIndex` that returns early for a mouse today):
- Left button only. It starts after 10 px sideways, and only if sideways is more than 1.3 times the up-and-down. It may start anywhere on the row: a picture, a title, a button, a gap.
- The row follows the pointer 1:1, and at 0.3 past either end.
- On letting go it settles on the stop nearest to where it was pulled to (`stops[k] - dx`), not always one stop on. A pull of more than 44 px that would settle back on the same stop goes one stop on. The settle takes 420 to 950 ms by how far is left, with the stepper's easing, and has no fade however many stops it crossed (the row is already there: the veil that a jump of more than one stop uses today is not for this).
- A click that ends a drag opens nothing (the 350 ms guard that is there for a finger). A plain click still opens the case study. No text gets selected and no picture gets picked up while dragging.
- Cursor: `grab` over the trench, `grabbing` while pulling.
- A finger keeps its swipe exactly as it is (one stop per swipe).

## 2. A sideways wheel, a two-finger sideways swipe, and the wheel with Shift

- Sideways means `|deltaX| > |deltaY|`, or Shift held with `deltaY`. Ctrl with the wheel stays the browser's zoom. It counts over the track.
- One stop per push, with the stepper's own move. One swipe with its coasting tail is one stop: after a step, wait at least 420 ms, and for either a pause of 160 ms or a push that is not weaker than the last event, before the next step. A wheel turned steadily keeps stepping about every 420 ms.
- Always `preventDefault` a sideways wheel over the track, at the ends too, so a swipe never turns into the browser's Back or Forward.
- The plain wheel still scrolls the page up and down as before.

## 3. An arrow at each end where a chest is cut off

- A round button like the stepper's back button: 46 px, ink fill, 1 px border, the same arrow, pointing left or right.
- The right one centred in the strip where the next chest peeks (`right: max(8px, (gr + 48px) / 2 - 23px)`), the left one in the left gutter (`left: max(8px, gl / 2 - 23px)`), both at the middle of the pictures' band.
- The right one shows while there is a stop to the right, the left one while there is a stop to the left; only at the dig stop and below, never at the surface or on Bedrock, and not in a case study. They fade in and out in 0.3 s (no pop-in; none of the fade with reduced motion) and each press moves one stop, with the stepper's move; presses during a move add up, as Next presses do.
- Mouse and trackpad only (`(hover: hover) and (pointer: fine)`): a phone or a tablet swipes.
- Out of the Tab order and hidden from screen readers: Tab already brings each chest on, and the stepper and the arrow keys do the same as the arrows.

## 4. What the build adds: the star, the fading columns

- After a drag, a sideways wheel step or an arrow, the star follows the swipe rule of 1c: it stays on the current chest when that chest still shows whole, otherwise the nearest chest that shows whole becomes current, and the stepper names the chest after it.
- While a drag pulls the row, a column that comes in from the left shows as it comes in (the 1c fade of the columns wholly to the left would otherwise leave a hole there); once the row settles, the 1c fade rule applies again.
- Pointing does not change the current chest during a drag.
- Unchanged: the stepper, the arrow keys, Tab, a finger's swipe, the star going to a whole chest the mouse points at, the 380 ms guard after coming back from a case study, and the 1c left margin at every settled stop.

## 5. Tests

Real input, also with reduced motion:
1. `node --check` and `node tools/check.mjs` as in part 2.
2. At 1416x900 (and at 1416x900 at a device scale of 1.25, about Dan's viewer): a pull of 350 px lands one stop on and a pull of 800 px lands on the last stop; a pull to the right at the first stop springs back; a 30 px pull goes back and a 50 px pull goes one on; pulls that start on a picture, a title and a button; a click after a pull opens nothing and a plain click still opens the case study; no text selected after any pull.
3. One sideways wheel push is one stop; a coasting trackpad swipe (a burst of strong events that die away over a second) is one stop; a steady wheel steps about every 420 ms; Shift with the wheel; at both ends nothing happens and the address and history do not change; the plain wheel still digs down and comes back up.
4. The arrows show and hide as section 3 says at 1416x900, 1440x900, 1366x650, 1280x720 and 1024x768 at every stop (report their centres in pixels against the middle of the pictures' band and the margins); absent at 1748 px wide and wider (all seven fit), at 1920x950, on a phone (412x730, 390x844) and on a touch tablet (768x1024), at the surface, on Bedrock and in a case study. Each press moves one stop; two quick presses move two.
5. After every move: the camera on a stop, the 1c star rule, the stepper's label, the left margin as at the first stop.
6. No change elsewhere: the touch swipe at 768x1024 and 412x730; the 1c real-input set; the row audit for 4 and 7 chests; the nine regress runs give the same lines as before.
7. Pictures in `RUN/out/shots-2b/`: the row with its arrows at 1416x900 at stops 0, 1 and the last, and at 1024x768 at stop 1; a drag halfway at 1416x900.

Add a part 2b section to `BUILD.md` with each rule and its numbers, and end with the same kind of final message.
