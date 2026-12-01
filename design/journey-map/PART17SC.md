# Part 17s-c: the Next words' one-frame blank on phones, and the preview switch over the hero (PART17SC)

On commit bbc7c58 (part 17s-b). Read PART17-LAG.md's part 17i (the go-fill layer) and part 17s-b, with Claude's reviews,
before you change anything. Keep everything parts 15 to 17s-b did.

You write the code, run the tests and run the measuring on this machine (Linux, Chromium through Playwright, no GPU).
Claude reviews your build by hand afterwards and checks it on Dan's phone, so report what you measured; do not sign
anything off as "looks right".

S below is /tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad. Write probes and outputs in
S/codex/r17sc/.

## 1. The Next words blank for one frame on phones

On Dan's phone (Galaxy S24 Ultra, Chrome), films of Next pressed at hmc1 showed the button's words and arrow vanish for
one frame and come back: on both presses with the current build (m17r), and on neither with a CSS-only probe page that
was m17r plus, in a style tag at the end of the head:

    html:not(.rm) .go-next .go-t, html:not(.rm) .go-next .arr { will-change: transform; }

The likely cause is 17i's `.go-fill { will-change: transform }` changing which layer the words are painted into while
the fill moves. Put that rule in map.css (the same selectors, so reduced motion is unchanged), not as a style tag.

Bars:
- At rest, the button at map, hmc1, end and explore, at 411 x 750 and 412 x 915 on 2.625, and 1920 x 950 at 1 and 2:
  0 pixels over 3 against the 17s-b build.
- Under the virtual clock, from a Next press at hmc1 and at map to the arrival (phone and desktop sizes above): the words
  and the arrow are in every frame, the same as at rest apart from the fill passing behind them.
- Layers: list the compositor layers before and after. At most the two new ones (words, arrow) while the button shows,
  and nothing that did not re-raster per frame during a glide before does so now: S/codex/r17r/lr-layers.cjs, next:hmc1
  and next:map at 1920 x 950 at 2 (HZ=240) and at 411 x 750 at 2.625 (HZ=60), tiles per 17 ms window, busiest window and
  windows over 80 and 120 no worse than 17s-b.

## 2. The preview switch hides the hero's art on phones

`.jm-review` has `background: var(--ink)`, the page's own colour, so the box itself is invisible. On phones while the
hero shows it moves to `left: 8px; top: 54px` (map.css, the `.jm-joined:has([data-hero]:not(.jm-away)) .jm-review`
rule in the max-width 640px query), and there its bottom and right edges cut the hero's app window's top-left corner
flat: about 7 px at 411 x 750, and more on Dan's phone inside the Claude app, whose viewer is shorter.

Fix: while the hero shows on phones, the switch draws no fill; its words, rule and position stay as they are, and on
the map nothing changes. If the words or the rule would then lie over hero art at any size below, move the switch on the
hero instead and say where; do not shrink or hide the words.

Bars:
- Joined page with the hero showing, at 360 x 780 on 3, 411 x 750 and 412 x 800 on 2.625, and 640 x 900 on 2, under the
  virtual clock: every 100 ms through the loader and the entrance, then every 250 ms over one full loop of the hero's
  apps (the loop's length comes from SHOW and PACE in stage.mjs). With the switch hidden (visibility: hidden), no hero
  art other than stars inside the boxes of the switch's words and rule, plus 1 px (say how you told art from stars).
- At 411 x 750 and 412 x 800, the same frames with the switch shown and hidden: 0 pixels over 3 outside those boxes.
- The map: the stage's DOM by values (as in 17s-b) and pictures at map, hmc1, end and explore at the four 17s-b sizes,
  0 pixels over 3 against the 17s-b build.
- The switch still works: Depth toggles depth from the hero and from the map; comb-b-layout-test's overlap check passes.

## 3. Put back the comments part 17s-b removed

17s-b removed 44 explanatory comment lines (31 in main.mjs, 13 in join.mjs) and wrote shorter ones, which kept the
budget raise at 2.5 KB. Claude listed them from git: S/codex/r17sc/removed-comments.txt has the removed lines (each
starting with "-"), and S/codex/r17sc/removed-comments-context.txt is the diff of those two files with the code each
comment sat above. Several record why odd-looking code must stay (the map cover rect, the raster pokes, the px-text dot,
the idle layers, the hero's input hold). Put each one back above the code it described, word for word, and keep 17s-b's
new comments only where they say something the old one did not. Raise the budgets by what this costs, measured, with a
dated note; no other change for this item.

## 4. Make the pack's data step safe for later edits

17s-b's pack writes data.mjs's exports as JSON and cuts the ash generator out of data.mjs's text between two markers.
JSON drops functions and undefined silently, and a renamed marker would cut the wrong text. Make tools/pack.mjs and
tools/pack-joined.mjs stop with a clear error when: any export value (at any depth) is a function, undefined, a symbol,
a non-finite number, negative zero, a non-plain object, or an object reached twice; the JSON round trip of the exports
does not deep-equal the live exports; either ash marker is missing or appears more than once. Show each guard firing
on a test-only copy (a function added to a data export, a marker renamed), and that both delivered pages are byte for
byte unchanged by the guards.

## Tests and report

- `bash S/p56/tests26.sh` (S/p56/t26/summary.txt, all 12 exit 0). `node tools/check.mjs` passes; raise budgets by at
  most 0.3 KB in all for items 1, 2 and 4, plus item 3's measured cost, with a dated note for each.
- Append `## Part 17s-c` to PART17-LAG.md in plain ASCII punctuation: what changed (files and rules), each bar's result,
  and where the pictures are.

## Addendum (Claude, 2026-12-01 02:15Z, after a container restart stopped the run)

Item 1, another way. The trial of the briefed rule (the words and arrow on layers of their own) showed its cost: at rest
their text is rastered apart from the button and differs from 17s-b (2,653 / 3,620 / 242 pixels over 3 at map, hmc1 and
end at 411 x 750), and the busiest 17 ms window at desktop map-start rose from 245 to 254 tiles. Leaving it out was right
under the rules. Do this instead: paint the fill over the words and arrow rather than under them, so nothing in the button
is painted after the fill's layer and the words are never moved to a new layer mid-move:

    html:not(.rm) .go-fill { z-index: 1; }

(in map.css by 17i's go-fill rule; the light stays above it at z-index 2). The fill is the words' own colour (var(--ink)
at .14 over the button's var(--paper); the arrow strokes currentColor), and ink over ink is ink, so every pixel stays the
same up to rounding. At rest the fill is scaleX(0) and draws nothing. These bars replace item 1's bars above:
- At rest: the button at map, hmc1, end and explore, at 411 x 750 and 412 x 915 on 2.625, and 1920 x 950 at 1 and 2:
  0 pixels over 3 against the 17s-b build.
- Under the virtual clock, from a Next press at hmc1 and at map to the arrival (the same sizes): in every frame the
  button is within 3 of the 17s-b build's frame at the same virtual time, and the words and arrow are there.
- Layers: per frame from the press to the arrival, every layer added or removed whose owner is the button or inside it,
  for 17s-b and for the fix (say in which frame 17s-b gives the words and arrow their layers, if it does here). The fix
  adds no layer at load and none mid-move. lr-layers next:hmc1 and next:map at 1920 x 950 at 2 (HZ=240) and 411 x 750 at
  2.625 (HZ=60): tiles, busiest window and windows over 80 and 120 no worse than 17s-b.
If any of these fails, leave item 1 out again and report what failed.

Item 1's comment. Over the go-fill rule, in place of the shortened line, use these words:
/* The timeline's track and head move on their own layers, moved without a raster. As a layer of its own the Next fill
   gave the words and arrow new layers the moment it grew under them mid-move, blank for a frame on the phone ("Next:
   Mohawk", pinch recheck 2026-11-27; again after 17i, m17r films 2026-11-30), so it paints over them (part 17s-c): it is
   their own colour, so the pixels are the same. */

Item 2, as written above. It does say what to do: while the hero shows on phones the switch draws no fill, and its words,
rule and position (left: 8px; top: 54px; transform: none) stay; do not hide or shrink the words. display: none hides the
words and stops Depth working from the hero on phones, which the bars require. Use the old rule plus background:
transparent, then run item 2's bars as written. If the words or the rule lie over hero art at any of the four sizes, move
the switch on the hero (say where and why) rather than hide it.

Then finish: repack; node tools/check.mjs with the dated budget notes saying what was kept; bash S/p56/tests26.sh (all 12
exit 0); the guards' byte-for-byte check on the final pages; the report in PART17-LAG.md covering all four items,
including the trial of the briefed item 1 rule and why it was replaced; final.md last.
