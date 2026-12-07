# SIDEWAYS-1206: cards clear the step control on short sideways windows

Date: 2026-12-06. Dan's go: 2026-12-07 01:05Z ("Fix it now": every card clears the step buttons on phones held sideways). Starting point: 1c50e5a (his final card words). Frozen copy of its dist: S/crit37/v37w1/.

## The fault

On short sideways windows (the short-landscape layout, `@media (min-width:641px) and (max-height:440px)`; cards carry `c-compact`), a tall card runs under the step control `.go`, whose top is VIEW.h - 88 there (`.go { bottom: 44px }` sits on the 44 px timeline). cardsResizeSteps (cards.mjs) measures `c.H = c.inn.scrollHeight` and tripCardPlace (trip.mjs) puts a card that is too tall at the top floor (12 px, or 40 with the Preview only switch shown), so its bottom crosses `.go`.

Measured on 1c50e5a with real presses, Preview only switch hidden (`.jm-review { display: none !important; }`, as staging and launch): gap from each card's bottom to the top of `.go` (negative = crosses).

| Window | Laurier | HMC | Mohawk | HMC, again | Interkom | Lennard |
|---|---|---|---|---|---|---|
| 844x390 | 38 | 38 | 38 | 38 | 38 | 12 |
| 844x340 | 21 | 28 | 12 | 8 | 12 | -38 |
| 667x340 | 5 | 12 | -4 | -9 | -4 | -110 |

Also 844x360 Lennard -18, 915x356 Lennard -22, 740x360 Lennard -34, 667x375 Lennard -75. With the switch shown, 844x390 Lennard -16. Phones held sideways with the browser bar showing are about 320 to 360 px tall; Dan's Galaxy S24 Ultra (411x750 upright in Chrome) is about 844x331 sideways (an estimate). There every card is tight and Lennard crosses by about 50.

## The aim

In steps (not reduced motion), on short sideways windows, every open card ends at least 12 px above the top of `.go`, in both looks (switch shown and hidden), with all of its content still reachable, every control keeping its hit area, and text at today's sizes. Nothing changes outside the short-landscape layout: at 1440x900 and 390x844 every card's box and picture match v37w1.

## Design calls, in this order

1. **The case-study button moves up where that saves height.** On short sideways windows, "See the case study" (`.c-btn`) sits in the take column under the take line, left-aligned with it, so the bottom row keeps only the four craft bars (about 14 px shorter). Choose it per card at measure time: keep it only where the card comes out shorter (a card whose take column is its tallest keeps today's layout). Keep the DOM (the button stays inside `.c-card`, where staging finds it) and its look; place it with the existing grid.
2. **A card that still does not fit scrolls inside.** Cap that card's height at the space above `.go` less 12 px (read `.go` and the floor at measure time, in cardsResizeSteps, never in a frame callback) and let its white panel scroll; the name row and the title band stay put. A soft fade at the panel's bottom edge shows there is more and goes once the end is reached. Wheel and touch already scroll a scrollable box inside `.c-card` instead of stepping (stepsCardScroll in steps.mjs): check that they do here, and that a press at the panel's end still steps as before. The tail, shadow and depth boxes use the capped height.
3. Nothing else: no scaling, no smaller type, no hidden content, the timeline and the step control stay where they are.

## Checks (one page: dist/journey-joined.html; once on v37w1 and once on the build)

- New tools/sideways-test.mjs, launch look at 915x412, 844x390, 915x356, 844x331, 740x360 and 667x340, plus the switch shown at 844x390 and 844x331: open each card with real Next presses (wait for each move to end: presses during a move are ignored); record the gap from the card's bottom to `.go`, whether the button moved, whether the panel scrolls, and assert the aim. For each card that scrolls, one real touch swipe up on its panel scrolls it to the end without stepping, and one wheel at 844x390 does the same.
- At 1440x900 and 390x844: every card's box and a picture of each card match v37w1.
- Then `bash S/p56/tests26.sh` once (12 standing tests, about 5 minutes) and `node tools/check.mjs`.
- Pictures for review: each card at 844x331 (launch look), plus Lennard scrolled to its end, in S/codex/sideways1206/pics/.

## Round 2 (hand review of round 1, 2026-12-07)

Round 1 meets the gap everywhere, and the button moving up reads well (Laurier, Mohawk, Interkom, Lennard). Three things look broken in the pictures at 844x331:

- A card only 1 to 3 px over its cap scrolls by 2 or 3 px, and the 14 px fade then hides its craft labels (Mohawk and Interkom at 844x331, HMC, again at 740x360, Lennard at 844x390 with the switch shown).
- A card that scrolls with its button still in the bottom row shows the button half under the fade (HMC, again at 844x331: "See the case study" cut off).
- The mask fades the whole panel, so its colour dissolves into the card's at the bottom, and scrolled words cut hard under the title band.

Design calls:

1. **No scroll for a small overflow.** A card at most 8 px taller than its cap keeps its full height (it may end 4 to 11 px above `.go`); only a card more than 8 px over scrolls.
2. **In a card that scrolls, only its words and picture scroll.** Its button stays in the bottom row (no `c-up` for a scrolling card). The scroll box is `.c-body` (words, take and picture in today's short-sideways columns), and `.c-foot` (craft bars left, "See the case study" right) sits under it at the panel's full width, never scrolled or faded. The name row and title band stay put. The choice and the cap stay in cardsResizeSteps; `c.H` stays the capped height.
3. **Fades on the scroll box only**, so the panel's own colour stays solid to its corners: 12 px at the bottom until the end, and 12 px at the top once it has scrolled.
4. Everything else from round 1 stays (the button up for cards that fit, wheel and touch through stepsCardScroll, the reduced-motion release).

Checks: tools/sideways-test.mjs asserts a gap of at least 12 for a card that scrolls and at least 4 for one that does not; for every card that scrolls, at the start and at the end of its scroll, the bottom row is wholly inside the panel's visible box and unfaded, and a press at the button's centre lands on the button; the swipe and wheel checks as before. Same windows and looks; 1440x900 and 390x844 still match v37w1; the standing tests once; check.mjs. Pictures at 844x331 in both looks: each card that scrolls at its start and its end, plus Mohawk and Interkom.
