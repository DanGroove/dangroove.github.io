# Work page, "Four winds": build brief

**Status: written after the critique loop on the preview, 2026-12-03.** The loop ran its five rounds (2026-12-01
to 12-03). On the last build, part 18d, both reviewers scored every category 95 or more and found no blocker. One
confirmed minor fault is left (section 7, "Left for the build", item (c)); Dan accepted it for the build on
2026-12-03 (5:42 PM ET), and the loop closed there. Sections 5 to 10 state the rules both reviewers signed.
Written by the "Design the Work page concepts" thread.

- **Ready to build:** the page frame, the crossroads, the turn (with input during a turn), the roads (upright and
  low), the opened piece, driven by data, with the preview's content.
- **Not ready:** real stills for the five listing videos, the two animation files, Dan's own words, his answers
  in section 15.

Read with it, in `/mnt/project-files/work-page/`:
- `concepts/source/CONCEPTS-2.md` (sections 1 to 3 and 6 to 8);
- `critique/AGREEMENT-r1.md` (every rule the reviewers signed in round 1, with its check) and `critique/decided-r2.md`
  (what they decided between the rounds and what the director decided alone, each with what the last check found);
- `critique/AGREEMENT-r2.md` (the turn's time, focus after a turn back, the compass on a phone on its side),
  `critique/AGREEMENT-r3.md` (planning a turn without delaying its first frame, input during a turn, focus after the
  opened piece) and `critique/AGREEMENT-r4.md` (the board during a road change, the from-rest envelope, the turn's
  time on the paths as drawn), each with its check;
- `critique/BRIEF-r5.md`, `critique/r5-visual-verdict.md` and `critique/r5-integrity-verdict.md` (the last round,
  and the notes for the build in section 7);
- `critique/record.md` (the whole loop in order);
- `concepts/source/build-2/` (the preview's source as reviewed last: `kit/`, `concepts/winds/`, `tools/`);
- `critique/gate/` and `critique/gate/r4/` (the check scripts; they name this container's paths and local ports).

The preview itself: the private concept preview Dan was shown, or `concepts/open-me-2.html`
with `concepts/media/` beside it.

## 1. What is being built

The Work page of Dan's portfolio: "Everything else". The case studies page holds seven projects followed from
first sketch to final cut. This page holds the rest, so that everything he says he can do is shown: 41 jobs with
61 parts (flyers, LinkedIn posts, listing videos, booklets, a poster, logo animations, web pages, older pieces),
and the seven case studies again as finds that lead to their dig.

It is a second chart, on one fixed screen that never scrolls. The map's compass sits in the middle and four
roads lead out, one for each craft, always in the order Print (north), Video (east), Motion (south), Screen
(west). A signpost by each road says how many pieces it holds and of what kinds. Picking a road turns the whole
chart to face that way; then the visitor travels it stop by stop, one part per stop, newest first. Pressing a
piece opens it.

The first build is a prototype for Dan to review, as the map's and the case studies' first builds were: a
static page with no dependencies, in its own folder (`design/work/` is my suggestion, beside
`design/journey-map/` and `design/case-studies/`), packed into one offline file for a preview. Joining it to the
site's real header, to the map's and the trench's "Work" links and to the case studies' addresses comes later
and is not part of this brief.

The preview's source is the reference for every size, timing, drawing and behaviour named here. It is plain
HTML, CSS and scripts with no libraries. Port it; do not redesign it. Where this brief and the source disagree,
ask.

## 2. What Dan decided, in his words

- 2026-11-19 (his decision, not a quote): a case study follows one project from start to finish across
  platforms; every other proven piece goes on a separate Work tab, so that everything he claims he can do is
  shown.
- 2026-12-01, 4:12 PM ET: "can we start on the work page? lets have a fable agent come up with 3 concepts".
- 6:06 PM ET: he was shown three concepts (A Sift, B Layers, C Four winds) as one working preview and three
  boards of desktop and phone pictures, with a card to pick one. He chose **C Four winds**. He typed no notes.
- 6:09 PM ET: "please run the critique loop on this". 6:18 PM ET: "please double check everything visually as
  well."
- "disinclude AI please" (2026-11-30, about the portfolio's write-ups): no copy on the page mentions AI or any AI
  tool.

Standing rules of his that bear on this page:
- Never invent a fact, a quote or a story about him. Words he has not written stay marked as drafts.
- "showing the asset and what its displayed on": every piece shows as the thing it is, at its own proportions.
  Real artwork is never cropped, stretched, redrawn or replaced by a stand-in.
- Things in one scene are at true scale to each other.
- Motion moves the object that is already there. Nothing fades out to be replaced by a copy. No flashing; a
  change that cannot be a move is a fade.
- He checks layouts to the pixel: one outer margin, even gaps and strokes, aligned edges, nothing cut, no word
  alone on a line.
- On the map he asked for moving in steps instead of free scrolling. This page has no scrolling at all.
- Nothing goes to the live site without his go-ahead.

## 3. Keep, drop, replace

| From the preview | In the build |
| --- | --- |
| Four winds: the chart frame, the compass, the roads, the signposts, the cards, the turn, the key, the stepper | Keep |
| The opened piece (the kit's `WK.open`) | Keep |
| Sift and Layers | Drop, with what only they use in the kit. If either is ever picked instead: its first view does not yet arrive together as Four winds' does (section 10). Its objects fade in one by one, `WK.ready` does not wait for them, and all 37 of its pictures are requested at low priority (the round 2 review, integrity N5) |
| The "Preview only" strip (A, B, C, About) and the About panel | Drop. The frame gains the strip's height, 54 px (50 under 720 px wide): section 9 |
| The dotted underline on draft words | Keep the draft flags in the data. Show the underline only in a review mode (a query flag), never on the live page |
| The stand-in site header (mark, Journey, Case studies, Work) | Keep as a stand-in with inert links until the real header exists |
| The address `#winds` | One address per view: the crossroads, each road, each opened piece. The browser's Back goes back one view (the reviewers' agreement, section E) |
| Title cards for the five listing videos | Real stills (section 15). Until then the title cards stay, by the rules in section 8 |
| "On the live page this plays from YouTube." and "Watch it on YouTube" | Open (section 15): how a YouTube video plays on the live page |
| "Still to come" on the Galaxy Bites and Magdalena animations | The animations, when the files are in |
| "On the live site this opens the case study." and "On the live site this goes to that page." | Real links, inert until the case studies page is joined |
| The first eight or nine pages of long flyers and of the booklet | Open (section 15) |
| Stand-in words | Dan's words, as they arrive |

## 4. Look

Everything comes from the case studies build (`design/case-studies/`: `data.js` `tokens`, `css/base.css`).

Tokens: Ink `#151314` (page), Paper `#F7F6F3`, Red `#F0484F`, Line `#2E2B29`, Mid `#4A4541`, Dim `#9A948D`, Note
`#C9C4BD`, Land `#1F1C1D`, Deep `#0F0E0E`. One dark look; there is no light theme.

Type: Outfit, the variable file already in the repository at `public/holding/fonts/outfit-latin-wght-normal.woff2`.
Titles are weight 800 with -0.02em tracking. Small labels are spaced capitals in Dim. No visible text is under
10 px on screen at any size.

Red is only for the star, the current place, and the current link in the header. Client colour appears only on
the client's chip.

Drawings are thin Paper lines, as on the map, 1.5 px, with dotted trails. The compass is the map's own wayfinder
drawing (`design/journey-map/data.mjs`, `FIND_PLAY.drawings.wayfinder`): outer ring, inner ring, 22 rune marks,
four arms with four different ends, four short diagonals, the needle, the hub; strokes 1.1 px for rings, arms,
diagonals and needle, 0.9 px at 0.85 opacity for the rune marks, 0.7 px at 0.5 opacity for the inner ring, all
non-scaling. Its four words are 10 px on screen at every size, bold, 2.7 px tracking, 16 px on screen from the
outer ring to the word's ink.

Every piece shows as its object (the kit's `WK.thing`): a flyer is paper with a second sheet's edge, a post is a
card, a video sits on a TV or in a bare frame of its own proportions, a web page sits on a monitor, a mark on a
white card. One light from the top left, one soft contact shadow, straight on. A screen takes the proportions of
the picture it shows; only a long web page or an email, shown from its top, is cut.

Page margins (`--gl`, `--gr`): 48 px from 1200 px wide, 32 px from 720, 20 px below, never less than the device's
safe area. One focus ring on every control: 2 px Paper, 2 px off.

## 5. The page frame

**One fixed screen.** The page fills the window and never scrolls. One state drives the chart (its turn, its
scale and its place: `{th, s, ox, oy}` in `winds.js`). Only the roads, the rings, the rhumb lines and the sea
marks are in the group that turns. Every card, word and signpost stands upright and is placed one by one in
screen space. Nothing is laid out by the browser's flow, so nothing reflows while the chart moves.

**The header.** A stand-in: the mark on the left, Journey, Case studies and Work on the right, Work current.
The frame starts 104 px under the top of the page from 720 px wide, 88 px below that.

**The chart frame** lies inside the page margins on all four sides: a 1 px line, a dotted line 6 px inside it,
and a small knot at each corner, as on the map. Everything of the chart stays inside the inner dotted line (the
frame's box inset by 7 px), and whatever cannot stand wholly inside it is not shown at all.

**Fixed in the frame:**
- Top left, 28 px in: the title block. There is one `h1`, outside every button. At the crossroads it reads
  "Everything else" over "A CHART OF THE REST OF THE WORK"; on a road it reads the road's name over its count
  ("7 PIECES").
- Bottom left: the key (a ring "a piece", the chest "has a case study", the star "you"). Where the key and the
  stepper cannot share a row with 16 px between them, the key takes its own row above the stepper.
- Bottom centre: the stepper, as on the map and the trench. The pill has one fixed box per window size (328 px
  wide from 720 px, the window less 144 px on phones), centred on the frame's centre line in every state; its
  label wraps to two lines and is never cut. The round Back button stands left of it and is not shown at the
  crossroads. Two lines hold from 320 px wide: in the preview they hold from 360 px, and under it a long name
  takes three (at 320 px wide 13 of 65 labels on the roads and 11 of 61 in the opened piece, the longest
  "Next: 177-187 Cross Avenue and 580 Argus Road"). Check it at 320 and 340 px wide at every stop and in every
  opened piece, not only at a road's start.
- On a road: a thin progress line above the pill, centred on the same line (it shows how far along the road
  the visitor is; it is not dragged), and "Back to the crossroads" at the top right.

**The 8 px rule.** Any two things in the frame are 8 px apart or more: objects, signposts (their drawn content),
the compass's ring and words, the title block, the key, the stepper, the "+N more" marks, the progress line.

## 6. The crossroads

The first screen. The compass stands at the centre (144 px across from 720 px wide, 96 to 111 px on a phone by
the room) with the red star on its hub. Four dotted roads run from it to the frame. Rhumb lines and a few sea
marks keep the corners calm.

- **The compass** is one button, and each of its four words is a button of 44 by 44 px or more that overlaps no
  card, no signpost and no other word. The needle swings (never jumps) to the road nearest the pointer, and the
  pill names that road: "Head north for Print", its arrow pointing the way.
- **Signposts** stand as a pinwheel, each beside its own road, 12 to 24 px from the road's line and all at one
  distance from the compass. Each is one button: the craft's name, the count ("31 pieces"), and the kinds line
  in small capitals, built from the data. All four show the same number of kinds: the largest, three at most,
  for which every line stands on two rows as drawn; "and more" follows where a road has more kinds, and stays
  on the row of the last kind; a two-row line breaks after a comma. A phone on its side and the low layout have
  no signposts: there the compass's words are the buttons.
- **Cards.** Each road shows its stops 0 to k-1 in order with no gap, on alternating sides, the first on the
  side its signpost is not. Stop k is the first whose object cannot stand inside the inner dotted line 8 px
  clear of everything else. Signposts are placed before cards. One placement procedure serves all four roads.
  A card here is the object only; its accessible name is the piece's title and part label.
- **"+N more"** closes every road that has hidden stops, N counted. On a desktop it stands on the line beyond
  the last shown ring (stacked as arrow, count, "more" where one row does not fit); on a phone 8 px beyond the
  road's last shown object.
- **Picking a road:** a signpost, a compass word, a card on a road (it goes to that stop), the pill, or an arrow
  key (up Print, right Video, down Motion, left Screen).
- **An upright frame shows a card on both side roads**; a frame that cannot is laid out low (section 9).

Counts north / east / south / west on the corrected preview, for comparison (the real page's frame is 54 px
taller, so these are lower bounds): 1920x950 2/7/1/8; 1440x900 2/6/1/5; 1280x720 1/6/1/4; 1024x768 1/3/1/2;
768x1024 5/2/3/2; 412x730 1/1/1/1; 390x844 1/1/1/1; 360x640 1/1/1/1.

## 7. The turn

Picking a road turns the whole chart about the compass until that road points right (down on a phone) and
slides it so the compass rests at the left of the frame (the top on a phone). One move, 0.9 s on the kit's
easing (longer on wide windows, below). The compass is the same object throughout and changes size
continuously. Going back runs in reverse.

- **Only what is there moves.** The cards shown at the crossroads and at the road's start are both worked out
  before the move. A card in both travels. A card only at the crossroads fades out in the first 40 percent; a
  card only on the road fades in during the last 40 percent. No other card is ever visible.
- **The road's name travels.** At the first frame the heading's road name lies exactly over the picked
  signpost's name, the signpost's own name is hidden in that same frame, and the name travels to the title's
  place and grows to its size, by `transform` only, as the top layer of the chart. Its path is one curve per
  road with a travel window and a growth window, worked out so that it crosses nothing it need not
  (`concepts/source/briefs/` the part 8 brief, item 6, and `critique/gate/sim*.py`). "Everything else" slides
  up 24 px and is gone by 30 percent. The other three signposts and the picked one's count and kinds fade in
  the first 40 percent; the road's count fades in during the last 40.
- **Whatever cannot move fades**, never in one frame: the top right Back button and the key (0.25 s), and a
  title card whose form differs between the two views (section 8).
- **The turn's time grows with its distance** (round 2, A; in the preview since part 16). Each turn's time T is
  the smallest multiple of 16 ms, at least 900 ms, for which no drawn thing on the turn's paths as drawn moves more
  than 114 px between frames two apart (32 ms). It is worked out for each turn from its own start and end, never
  from a table of sizes or a comparison of the window with a value. Every part of the turn that is a fraction of
  it keeps its fraction (the 40 percent fades, "Everything else" gone by 30 percent, the name's windows); the round
  Back button and the key keep their 0.25 s fades. In the preview T is 900 ms out and back on every road at every
  size up to 1440x900, on every phone and on every phone on its side. Screen takes 1168 ms at 1680x1050, 1392 at
  1920x950 (Video 912) and 1408 at 2048x1100 (Video 976); at 2560x1300 Print 1136, Video 1216, Motion 1136 and
  Screen 1904; at 3440x1300 Print 1424, Video 1616, Motion 1536 and Screen 2016. The cost both reviewers accepted:
  the middle of a long half turn is bare for a moment (N4).
- **No press waits for planning** (round 3, D). The frame after a press is never delayed by working out a turn.
  From rest, the turn a press starts is already planned: at the crossroads the turn to each road's start and to
  each shown card's stop, on a road the turn back. Plans are made in idle time after `WK.ready`, one turn at a
  time, each piece of work under 50 ms, the four roads' turns before the cards', and made again whenever what they
  rest on changes (a resize, a remount, a layout change, the pose, a signpost's hover lift, the end of a turn).
  When a press comes before its plan is ready, and for every turn started during a turn, T is worked out after
  that turn's first frame is shown, and that frame holds the current pose: no move, no change of opacity, never a
  frame of the old turn's end. In the preview the press to the next paint is at or under round 2's build in all 18
  cells measured, and the longest idle plan piece is 28 ms.
- **Reduced motion:** the turn is an instant change and everything still works.
- **Focus after a turn back** (round 2, B). When a turn back to the crossroads ends after Escape or the top-right
  "Back to the crossroads", focus goes to the control that started the outward turn (a card, a signpost, a compass
  word or the compass) if it shows at the crossroads, and to the pill otherwise, also after a walk along the road.
  After the pill (at a road's last stop) or the round Back button, focus goes to the pill. Focus moves on the
  turn's last frame, never during the turn, and never to a control under 0.5 opacity. When an opened piece closes
  through its own "Back to the crossroads" (round 3, F), focus goes to the chart's pill, never to the card (in the
  preview on the frame the kit removes the piece; in the build as the piece starts closing, section 15), and the
  pill keeps it through the turn back; `data-moving` is "true" from that press until the turn back ends, and
  `WK.idle()` resolves only after that.
- **What leaves with the compass fades on the clock of the move** (round 2, C; round 4, finding 8). Where the
  compass cannot show whole (at a road's start on a phone on its side; further along a road on an upright phone),
  the compass, its four words and its rays leave, and the other three roads and their rings leave and return with
  them. In a turn they fade out over the first 40 percent, turning with the chart, and back in over the last 40
  percent of the turn back, reaching 1 on its last frame. Every one of these fades runs on the clock of the turn or
  the move along the road that causes it, never as a CSS transition, so that a turn started during a move along the
  road picks each one up at its present value. While under 0.5 they are inert: no tap, click or Tab reaches them.
  The preview does this everywhere but one case, (c) below.
- **The checks** are the reviewers' B1 (a) to (g), and (h) and `c2` from the decided list, recorded with a
  stepped clock (section 13, lessons 8 and 9), and for input during a turn the checks of section 14.

**Input during a turn** (round 3, E; round 4, findings 5 and 7 and the envelope; in the preview since part 18d).
Visitors change their mind in the middle of a turn. While a turn runs, any input that changes where the chart is
going starts a new turn from the current frame: Escape, the top-right Back, the round Back, a signpost, a card, a
compass word, the compass, the pill, the arrow keys and the wheel. An input whose target is the running turn's own
target is ignored and the turn goes on unchanged, and so is a press on a control that is already inert (under 0.5,
no pointer events). A drag does not start while a turn runs. "From the current frame" means:
- **Positions:** every drawn thing's path starts at its box in the current frame, the needle and the star at their
  current angle. T is worked out by the rule above on the paths as drawn, the corrections from the current boxes
  included (finding 7: on the model's paths alone a chain at 2560x1300 moved a card 182 px in two frames).
- **Opacities:** each starts at its present value. A thing hidden at the new end fades out over at most the first
  40 percent of the new turn. A thing shown at the new end and not now starts to fade in on the first frame on
  which nothing leaving is above 0.05 (at once, if nothing is), and is fully in by the new turn's end. A thing
  shown at both ends stays. A label whose text changes counts as leaving with its old text and arriving with its
  new one, and its text changes only while it is at 0.05 or less. This covers the cards, their words and year
  labels, "16 pieces", "Everything else" and its subtitle, the pill's label, the Back buttons, the key and the
  compass. Every fade is 0.09 a frame or less.
- **The from-rest envelope.** An arriving card, its words, its year label or its picture that overlaps heading text
  above 0.1 (the road's name, seated or travelling, "Everything else", its subtitle, "N pieces"), overlaps a
  compass word above 0.1, or is not wholly inside the inner dotted line, is at 0.1 or less until 60 percent of the
  new turn and after that at most (p - 0.6) / 0.4 + 0.02: never brighter there than a turn from rest lets it be at
  the same point. Nothing arriving fades back (more than 0.01 below its own peak once past 0.05). p is counted from
  the last input that starts a new turn (an ignored input starts none); a move along the road counts 29 frames.
- **The road's name:** on a turn back to the crossroads it travels from its current box to its signpost and is
  handed back there; on a turn to another road started during a turn out from the crossroads (another signpost
  pressed), the first name fades out over the first 40 percent and the new road's name is handed over at its
  signpost on the new turn's first frame. In a turn to another road started during a turn that itself started on
  a road (a compass word, an arrow key, the wheel or the pill), the name is a label whose text changes, as above.
  In a turn from one road to another at most one road's name shows; in every turn from or to the crossroads
  exactly one name of the picked road shows.
- **Focus:** after Escape or a Back during a turn out, on the last frame, the control that started the outward
  turn; after a press on another road, as for a fresh turn out from that control; never a control under 0.5.
- **State:** `data-moving` stays "true" with no "false" frame between the two turns, `data-turn-ms` is the new
  turn's, and reduced motion stays an instant change.
- **Bounds.** After an input during a turn, no run of frames with no card and no card word above 0.05 is longer
  than a single road change from rest leaves at that size (B; in the preview 15 frames at 1440x900 after a compass
  word and 13 after ArrowDown, 31 and 18 at 2560x1300), and the road's name and the pill's label are each under 0.1
  for no longer than B. After a single input at which nothing leaving is above 0.05, and after Escape at 10 and 50
  percent of a turn out, the pill's label is under 0.1 for 8 frames at most. The compass holds still for one frame
  at most after the input. c and c2 stay at 120 px or less for everything above 0.1 on both frames. The end equals
  the same target reached from rest, within 0.5 px and 0.01.
- **The first move.** A turn started during a turn first moves no later than round 2's build plus 34 ms after the
  press, and the longest gap between frames in the 100 ms after the press has a median of 50 ms or less. The
  preview sits at that limit in one cell: a press on another road at 10 percent of the Screen turn at 2560x1300
  (first move 92.5 ms against round 2's 60.5; on a second reading 76.0 against 44.0; longest gap 50.0). The real
  page should do better than that.

**Left for the build** (round 5: both reviewers' notes on part 18d; by their classing none blocks the preview):
- **(c) The compass's and road lines' fade during a move along the road: a confirmed fault, minor.** On an upright
  phone (412x730), Back pressed during a move along the road cuts the 0.3 s CSS fade of the compass and the road
  lines short: the road lines step 0.224 in one 16.7 ms frame in real time (3 of 3 runs) against 0.09, and once the
  compass stepped from 1.00 to 0.34. It is in every build since round 2 and is faint. It is the mechanism the rays
  had until part 18d moved their fade to the turn's clock: do the same for the compass, its words and the road
  lines (the rule above). Dan accepted it into this brief on 2026-12-03 rather than a sixth round on the
  preview: the real page must not have it.
- **(a) The pill's label across quick choices.** Quick choices 10 frames apart (Screen's signpost, then Video's
  compass word, Escape and Print's signpost) leave the pill's label blank for 21 frames (0.35 s): its text changes
  after Escape, so it fades out, and after Print's press it waits for Video's leaving cards, as the rule says.
  Keep the label readable across quick chains.
- **(e) Faint cards waiting by the compass.** Under the envelope, arriving cards in a road change made during a
  road change wait at 0.1 or less for 25 to 35 frames, and at 2560 and 3440 px wide they gather in a faint
  overlapping cluster by the compass and the title for about half a second. Route arrivals clear of the heading,
  the compass words and the frame's edge, or let their fade follow the distance left to travel.
- **(f) Staying cards past the frame's edge.** A card shown at both ends of a turn may cross the inner dotted line
  at full opacity while it travels (7 to 10 px on a phone's Escape at half the Screen turn; on a desktop's turn
  back from rest, cards run far outside, cut by the frame). Keep a staying card's path inside the inner line, or
  dim it where it is not.
- **(g) Cards under the controls.** At 1024x768 cards pass under "Back to the crossroads" at up to 0.6 to 0.8
  during a turn (a turn from rest to Print, Video's chain; the control stays drawn above them, its words whole),
  and at 2560x1300 a card passes under the pill at full opacity near the end of one chain. Route or dim them there.
- **Quick steps along the road on a phone.** At 412x730, ArrowDown along Screen's road, Next 12 frames into that
  move and ArrowDown 12 frames after it: no card above 0.05 for 19 frames, and 7 frames with no move after the
  last ArrowDown, on 18d as on 17g. E's checks do not judge moves along the road, which ease in from their start.
  Hold chained steps along a road to the same bounds as a turn: no long empty run, at most one held frame.
- **Speed carried over** (round 4, finding 6): a new turn whose path goes on in the same sense (the compass's old
  and new velocities within 90 degrees of each other) starts at the old speed; a reversal starts from rest.
- **(d) A resize's long task:** section 10.

## 8. On a road

**The upright layout** (a desktop or an upright phone). The road runs through the middle of the frame, to the
right from the compass on a desktop, down from it on a phone. Each stop is a small ring on the road, a short
dotted spur, and a card: the object, centred on its ring's axis, and its words starting at the object's left
edge: the title (all the lines it needs), the part's label where a job has two parts on the road, then the
client's chip, the year and the chest. Cards alternate sides. The stop spacing is set from the road's widest
card so that every card clears its neighbours by 8 px.

- **Sizes, by family, at scale 1:** sheets and wide screens have a 146 px long side, phones 124 px; smaller
  frames keep those proportions. On a phone the cards come in two sets, 96 px with 12 px type or 68 px with
  10 px type, chosen by the room, not by the window's width.
- **Year marks** sit on the road's own line before their ring, the first stop always carrying its year, then
  wherever the year changes.
- **The star** rides the road and rests on the ring of the piece in focus. At a road's start it rests on the
  compass's hub.
- **A road's start shows its first card whole** at every size, and the compass lands in the same place on all
  four roads at one window size.
- **A road that fits whole never slides:** the star walks the rings. Any other road slides forward only, and
  stops where its last card stands 16 to 40 px inside its limit; the road's line ends at its last ring.
- **When the compass cannot show whole** it leaves, and the other three roads, their rings and the rays leave
  and return with it.
- **At the last stop** the pill reads "Back to the crossroads" and its arrow points back at the compass.
- **Moving:** the pill and the round Back button, the arrow keys along the road, a drag, a swipe, the wheel
  (down or right is forward; deltas add up, one stop per 100 px, one stop per 300 ms at most). The arrow keys
  across the road turn onto the road that points that way on screen, without going back to the crossroads, and
  the compass's other words stay pressable.
- **Video title cards** exist only until the real stills are in (section 15). Where they exist: a title card
  never breaks a word; its words show only if every line is inside the card and 2 px clear of the play mark;
  on an upright road, where the title is printed beside the card, it shows its play mark and its length only;
  in one view (the title cards shown at the crossroads; all the title cards of a low road) all have the same
  form; a change of form in a turn is a fade, out by 40 percent and in from 60, no step over 0.09 a frame.

## 9. Low windows, a phone on its side, and the limits

These are real windows (section 13, lesson 3), and the first build must treat them as first-class.

- **The real page has no preview strip**, so its frame is 54 px taller than the preview's at the same window
  (50 px under 720 px wide). Use that room: more windows get the upright layout.
- **Upright or low, by measured room.** A frame 720 px wide or more is upright only where a road's largest
  picture reaches 62 px on its long side and both side roads show a card at the crossroads; otherwise it is laid
  out low. The choice is made afresh from the room at every resize, for the crossroads and the roads together.
  In the preview the switch falls between 1280x704 (upright, 62 px) and 1280x703 (low); on the real page it
  will fall about 54 px lower. Both reviewers signed 62 px after walking it.
- **The low layout.** No signposts and no key. At the crossroads the cards hang as objects along the four roads
  (72 px on the long side). On a road the cards stand above the line as objects only, their words gone, and
  each card's accessible name stays its title and part label. The pictures grow with the room, from 72 to
  146 px on the long side.
- **The road's line has one height per window size**, for all four roads and every stop, set for a picture of
  the full long side: the gap from the title block's bottom to that picture's top equals the gap from the line
  to the progress line's top within 8 px. A road is a shelf; a shorter picture leaves its extra air above it.
- **One first stop for the four roads** in the low layout, set by the road that needs the most, so that no card
  lies over a compass word's button; never less than 160 px.
- **A phone on its side** (a landscape window 420 px tall or less). In a window 349 px tall or less the header
  band is 48 px (the mark 32 px with a 44 px target), the frame starts 8 px under it, and the gutter under the
  frame is 12 px. The compass is not shown on a road where it has no place; the star rests where its hub would
  be.
- **A low phone window** (an iPhone SE in Safari shows about 375 by 553) drops the key first, then takes the
  low layout; from 360 by 640 up every upright phone window is upright with four signposts. The real page's
  frame is 50 px taller there, so check anew which layout 375x553 and 360x560 get, and that a road's start at
  375x553 does not look sparse (in the preview it shows few cards and a row of rings).

**Limits both reviewers know.** A window under about 258 px tall is too low for the chart (say so on the page
rather than draw a broken one). Under 360 px wide the title stands above the north road's end and the side
roads may show no card. On a phone the travelling Screen name passes its own compass word for one to three
frames, and under 390 px wide the Motion name crosses the word "SCREEN" for one frame: its lane there is
narrower than the name. The travelling name, the top layer, may lie over a card's picture for a few frames (item
24). On very wide windows the middle of a long half turn (Screen, about 1.9 to 2 s from 2560 px wide) is bare for
a moment, the cost of letting the turn take the time its distance needs (N4).

## 10. The first second of a visit

Found by looking at a load frame by frame, after every other check had passed: each script waited for the
page's ready hook, and a local server delivers every picture at once. Both reviewers signed the rules for the
pictures (`critique/consult3/AGREED.md`).

- **Nothing in the frame is drawn before the chart is seated.** Until the first seating is done the frame is
  empty: no title, compass, road, ring, card, spur, signpost, mark, key or stepper. The frame's border and the
  header may stand. The first frame that shows any of it shows all of it in place. The same holds every time
  the page is mounted. A resize never empties the frame and never shows a pile. (A build of the preview showed
  the compass and all 61 cards piled in the frame's top left corner for 0.3 s, and for 1.5 s with the processor
  slowed four times.)
- **A budget for the first seating.** That time is an empty frame for the visitor, and it is paid again at
  every resize. The preview's seating grew to one task of 204 ms at 1440x900 and 169 ms at 412x730 (58 and
  56 ms before the layout rules of sections 6 to 9 were built), most of it text measured one piece at a time
  with a layout forced at every call. Budget: no task over 100 ms at either size on a desktop processor.
  Measure a text once per width and style and reuse the answer; read first, write after; do not search what
  was searched. With those cuts the preview's longest task of a load, over seven loads on a quiet machine, is
  91 ms at the median at 1440x900 (73 to 119) and 74 ms at 412x730 (58 to 108): the budget holds at the median
  and is missed in one load of seven at each size. Its chart is first shown 158 to 267 ms after the page
  starts. The real page should do better than that, not match it.
- **A resize pays it again** (round 5, (d)). In the preview a resize's own layout is one task of up to 109 ms at
  2560x1300 (74 ms on a second pass; round 2's build 54 to 84 ms), in the same functions as round 2's (the
  crossroads' plan, sizes, layout and words); profiled, 163 ms of work at 2560x1300 and 204 at 3440x1300 (round 2:
  133 and 186). No turn is planned inside it. Give the real page the same budget for a resize, no task over
  100 ms, by splitting the crossroads' layout across frames, while the frame is never emptied and never shows a
  pile (above).
- **No object is drawn before its picture.** Until its picture has loaded and decoded, the whole object (paper
  or device, edge, second sheet, shadow, play mark) is not drawn, and neither is its spur. The ring stays. The
  card keeps its box, words, button, focus ring and accessible name; nothing moves when the object appears and
  nothing changes for a screen reader. The wait sits on the object and the spur, never on the card.
- **It fades in:** object and spur together, opacity only, linear, 250 ms; at once with reduced motion. An
  object whose picture is already there is drawn at once. Where a picture lands while its card or piece is itself
  fading in, the two fades together still step 0.09 a frame or less (the preview's kit steps 0.109 there; round
  4, finding 1).
- **A picture that arrives during a turn** while its card is fading out or under 0.5 stays undrawn until that
  card shows again (round 3, S1). The preview's local server never showed it; a real network may.
- **The first view comes in together**, capped at 800 ms after the chart is first shown: its objects start
  their fade in one frame when all their pictures are decoded, or at the cap, whichever comes first. A later
  picture fades in alone when it arrives. The chart is usable from its first frame.
- **Never an endless wait.** A picture that fails (error, abort, 404) counts as arrived at that moment and holds
  nothing back. A picture that has neither loaded nor failed 4 s after it was asked for is stalled: it holds no
  hook, its object stays undrawn, and it fades in alone if it ever arrives.
- **A title card never waits;** it has no picture.
- **In the opened piece** a gallery thumbnail's button is there from the first frame and its picture fades in
  the same way. Pressing a card whose object still waits opens the piece as usual: no flight starts from an
  object that is not drawn, the piece's object fades in on the stage when its picture is there, and focus
  returns to that card on close.
- **Pictures are asked for in the order they are needed.** The preview asked for 55 pictures (8.05 MB) within
  3 ms at one priority; its first view needs 4 of them on a phone (0.59 MB), 10 at 1440x900 (1.53 MB) and 13 at
  1920x950 (2.45 MB). The first view's pictures are asked for at once with `fetchpriority="high"`; every other
  picture has `fetchpriority="low"` and is not asked for until the first view has its pictures, the 800 ms
  have passed, or the visitor presses anything on the chart (then within one frame).
- **A card's picture is made for the card.** The preview shows every card with its piece's full-size file (the
  first view at 1440x900 is ten files of 1080 to 1920 px, 1.53 MB, drawn 86 to 112 px on the long side), so a
  first view takes 66 to 346 ms to decode after its last file has arrived, more with more cards, and with no
  input the page ends up asking for all 55 files (8.05 MB). On the real page a card gets a picture made for its
  size (twice its drawn long side is enough for a sharp screen), and a piece's full-size file is asked for when
  the piece is opened or about to be (its card in focus or under the pointer, or the neighbour of the piece that
  is open). In the opened piece the card's own picture stands in, scaled, until the full-size one has decoded,
  and that one fades in over it: the stage is never empty and never shows a sheet without its picture. This is
  new work; the preview does not do it and the reviewers have not seen it.
- **Hooks a check can wait on.** `ready` resolves when the first view's fade has ended (at most 800 + 250 ms
  and a frame after the chart is shown) and never rejects. `idle()` waits for everything that moves, waits or
  fades, and for every picture that has been asked for, on screen or not (as the preview does; the signed text
  says "on screen"), so that a check after it reads a page whose pictures are all in; a stalled picture and a
  picture not yet asked for do not hold it. `pending` lists the pictures asked for that have neither arrived
  nor failed.
- **Nothing runs every frame once the page is still.**
- **A link straight to a piece** (the real page has them; the preview did not, so this was not reviewed): the
  chart behind the piece is seated before it is shown, and the piece's object waits for its picture and fades
  in like any other.

## 11. Data

One data file holds every fact, date, colour, label and line of copy; no copy or colour literals anywhere else.
The preview's `data/work.json` is the shape: `crafts` (the fixed order), `clients` (name, chip colours), `apps`,
and `jobs` (id, title, client, date, year, words, crafts, rank, and `parts`). A part has its craft, its kind
(`pages`, `picture`, `set`, `long`, `video`), its object (flyer, post, board, screen, phone, poster, mark, tv,
video, booklet, email, report), its label, its pictures, its apps, and for a paged piece `book` (booklet or
sheets, the page's proportion, and the views as spreads).

- 41 jobs, 61 parts: Print 31, Screen 16, Video 7, Motion 7. 29 of the 41 jobs are Lennard's.
- A road's stops are the parts of that craft, newest first. A job with a flyer and a carousel stands on two
  roads; the opened piece lists the others under "Same job, other roads".
- A signpost's count and its kinds line are counted from the data (parts of that craft by object, largest
  first), never typed. A count of 1 is singular.
- Year marks come from `job.year`: the latest year it names; a job whose year names none ("Before 2023") gets no
  mark.
- The seven case studies are jobs whose id starts `cs-`; their cards carry the chest and their opened piece the
  "See the case study" button.
- Every sentence is a draft. Titles are the pieces' own names.
- Nothing in the layout may assume a count: the number of stops on a road, of kinds on a signpost and of parts
  in a job are data.

## 12. Pictures, and what may go in the repository

- The site's repository is public, so any picture committed is published. Dan's rule: client files stay out of
  the repository unless he clears them, piece by piece.
- Every picture and clip saved into `/mnt/project-files/` carries a hidden Content Credential that names Claude.
  Dan chose "No label, build from originals" (2026-11-30): no picture or clip from `/mnt/project-files/` goes
  into the repository or onto the live site, and a labelled file is never stripped or re-encoded to drop its
  label. Site media is made from his originals, staged from his PC straight into the building container.
  Private previews may use the labelled copies.
- So the prototype reads its pictures from a folder outside the repository and packs or serves them for the
  preview; the packed preview is not committed either.
- Originals on Dan's PC: `E:\Portfolio\High-End Flyers`, `E:\WORK\Nelson & Murdock\output`, `F:\Interkom`, and the
  2023 site's `src/assets/portfolio`. The preview's `media/index.json` has each picture's width and height.
- Flyer pages show agents' names and contact details as printed. Whether they stay is Dan's (section 15).
- Left out on purpose, and to stay out: the two Nelson & Murdock statue display ads (made with an image
  generator), the lennard.com website videos (authorship not confirmed), and the DG logo animation, the self
  portrait and the YouTube channel from the 2023 site.
- Three corrections to the data made during the review, to keep: `cs-spadina-2` and `cs-move-1` are bare video
  frames (a clip on a TV it was never made for was a stand-in), and OneBurlington's still is a frame of its own
  clip.

## 13. Lessons from testing the preview

Each of these broke once, most of them after the builder's own checks had passed.

1. **Say what a view must show, not only what must not collide.** A layout that hides whatever does not fit can
   end empty and still pass (a phone on its side showed 0 / 0 / 0 / 0). Every road shows its first card wherever
   one can stand, and the counts come out of the placement rule.
2. **Rules, not sizes.** The chart passed at the sizes the brief named and broke between them (1180x820,
   1366x657, 375x667, 393x852, 430x932, 667x375). No rule compares the window to one exact value, and no table
   of counts per size exists. Sweep sizes in between; grep the source for width conditions.
3. **Real windows are lower than their screens.** A 1366x768 laptop gives 1366x657 or 1366x625; a 1080p laptop
   at 150 percent about 1280x585 (552 with a bookmarks bar); at 125 percent 1536x730. A phone on its side gives
   844x340, 915x316 to 356, 932x380, 896x364, 667x325, 800x304, 740x280 to 304. Dan's own: 1920x950 at twice
   the pixels, three 2560x1440 monitors at 125 percent, a phone at 411x750.
4. **A cut label is not "overflow".** No ellipsis and no line clamp anywhere; check `scrollWidth` against
   `clientWidth` and `scrollHeight` against `clientHeight` on every title, chip and label at every stop.
5. **Clear by the target, not only by the ink.** A picture stood 10 px from the compass's word and still lay
   over the word's 44 px button by 16 by 7.5 px.
6. **A line that is chosen from what is in view jumps.** Centring a road's row on the tallest picture in view
   moved the compass's landing place between roads by 11 px and the whole line by 13 px on a walk. A road is a
   shelf: one height per window size.
7. **A change of form in one frame is a flash.** Whatever cannot move fades: out by 40 percent of the turn, in
   from 60 percent, no opacity step over 0.09 a frame.
8. **Measure motion with a stepped clock.** A reader in real time drops frames under load and reports jumps
   that are not there. Step 16 ms a frame (Playwright's clock gives animation frames on a 16 ms grid), and on a
   desktop move the pointer over the control and let the page settle before the press.
9. **Work out a hard motion by simulation first** and brief it as a table with a check per frame (the road
   name's path in the turn: one curve per road, a travel window, a growth window).
10. **A drag works every time** only with `user-select: none` on the frame, `draggable="false"` on its pictures,
    and `preventDefault()` on the mouse press that starts a drag and on `dragstart`.
11. **A trackpad's glide is forty small wheel events.** Add the deltas up: one stop per 100 px, at most one per
    300 ms, cleared after 200 ms of quiet.
12. **A tap flashes blue** without `-webkit-tap-highlight-color: transparent`.
13. **The layer under an opened piece is opaque**, and the paper or screen arrives with its picture as one
    object, never as an empty sheet first.
14. **On a phone the opened piece is one scrolling page** with no scrolling box inside it; its stage is as tall
    as its piece, and a piece with several views takes its tallest view's height so nothing moves under a
    finger.
15. **What is at opacity 0 is still read and still takes focus** unless it is hidden from both.
16. **Fonts change every measurement.** Measure again when the fonts are ready, and after every resize: view,
    road and focus are kept, and each state equals a fresh load at that size.
17. **Balance every short text** (`text-wrap: balance`) so that no word stands alone on a line; a signpost's
    kinds line breaks after a comma.
18. **A check that waits for the ready hook never sees the frames before it,** and a local server hides every
    loading state. Read the first second of a load frame by frame (the browser's screencast), at full speed and
    with the processor slowed four times, and again with every picture held back one or two seconds.
19. **A layout that measures as it goes gets slow without anyone seeing it.** The first seating went from 58 to
    204 ms over thirteen rounds of layout rules, each of them correct. Keep the longest task of a load in the
    checks.
20. **Planning in the press handler delays the first frame.** Working the turn's time out inside the handler
    painted about one frame later than before from 1920 px wide. Plan at idle in pieces under 50 ms, and measure
    press to paint against the last good build.
21. **Visitors press during a turn.** Escape at half a turn, a second road, Next, an arrow key, the wheel. Each
    must start from what is on screen, not from the old turn's end, or the road's name jumps up to 558 px in one
    frame and words pop in over pictures still moving. Test chains of inputs at set frame offsets at every size,
    not only single presses from rest: a road change made during a road change emptied the board for 0.6 to 1.1 s
    in a build that passed every single-input check.
22. **A CSS transition still running when a turn writes the opacity jumps.** The phone's rays stepped 0.22 a frame
    in real time until their fade moved to the turn's clock; the road lines still do (section 7, (c)). Drive every
    fade a turn can interrupt from the clock of the move.
23. **Counts can pass while the screen looks wrong.** One build passed every count while its arriving cards crossed
    the road's name and the compass words at full opacity; the from-rest envelope came from looking at its films.
    Look at films of the chains at every size, not only at the numbers.
24. **Time on a quiet machine.** Readings taken while another browser ran counted for neither side. Measure one
    browser at a time, the two builds in turn, ten presses a cell, and compare medians.
25. **Read what is painted.** A reader that runs after the clock's step can see work the page does after a frame
    and replaces before the paint. Wrap `requestAnimationFrame` and read after its last callback
    (`critique/gate/r4/director-chain-step.mjs`), give inputs in frames, and wait for `WK.idle()` (every picture
    asked for is in) before reading a start state.

## 14. Checks before calling a build done

The scripts in `critique/gate/` run all of this against the preview and print one line per failure; point them
at the new build (`gate-all.sh`, `w12-check.sh`, `sweep-cross.sh`, `sweep-phones.sh`, `gate-turn.mjs`,
`gate-open.mjs`). Every check uses real input (click, tap, keys, wheel, drag); state is only read.

- **Layout, every stop of every road** at 360x640, 390x844, 412x730, 768x1024, 1024x768, 1280x720, 1440x900,
  1920x950, 2560x1300, 730x412 and 844x390, and at the low and sideways windows of section 9: the reviewers'
  agreement, sections A and C, as written there.
- **Between the sizes:** the crossroads at every window from 320 to 2560 wide in the sweep's steps, and the
  phones' sweep.
- **The turn**, all four roads, there and back, with the stepped clock: the agreement's B1 (a) to (g), and the
  decided list's (h) and `c2`.
- **The turn's time** at the sixteen sizes of round 2's A (360x640 to 3440x1300, and 730x412, 844x390, 844x340,
  915x316): no drawn thing over 120 px between neighbouring frames or frames two apart, every `data-turn-ms`
  reported.
- **Input during a turn** (section 7), with the stepped clock and painted reads (`critique/gate/r4/`): E's check at
  1440x900, 412x730, 844x390, 1920x950 and 2560x1300 on Print and Screen (`e-check.mjs`: Escape at 10 to 90
  percent, the top-right Back, a second press on the same and on another signpost, a compass word, Next, the wheel,
  ArrowDown, a press where a signpost was); the road-change chains at nine sizes (`director-road-chains.sh`,
  `director-chain-battery.sh`, `director-chain-step.mjs`); the from-rest envelope over their box dumps
  (`overlap.py`: ENVELOPE 0 and FADES BACK 0); and films of the chains at the nine sizes, looked at.
- **Timing, on a quiet machine:** press to next paint and the handler's time against the last good build at
  1440x900, 412x730, 1920x950, 2560x1300 and 3440x1300 (`press-d.mjs`, `back-d.mjs`); the first move and the
  longest gap after a press during a turn (`mid-gap.mjs`); no idle plan piece over 50 ms (`idle-lt.mjs`,
  `loaf-rs.mjs`); the fades of what leaves with the compass, in real time on a phone, no step over 0.09 per
  16.7 ms (`director-rays-rt.mjs`); a hover, then a press (`director-t-hover.mjs`).
- **Focus** after every kind of turn back (section 7) and after the opened piece's own "Back to the crossroads"
  (`f-check.mjs`).
- **A resize** at the crossroads and on a road returns the same state as a fresh load at that size
  (`cross-return.mjs`, 50 sizes).
- **The opened piece:** all 61 parts opened and stepped at a desktop, a phone and a phone on its side; the
  agreement's section D.
- **Input:** the pill and the round Back button, the compass's points, the signposts, the cards, the arrow
  keys (along the road and across it), Tab through a road, the wheel, drags, swipes, Escape, the browser's Back
  and Forward, a resize on a road with a piece open and without, reduced motion.
- **The first second** (section 10), with the scripts `probe-arrive.mjs` (every animation frame of a load:
  seated, blank, spur, fade, together, hooks), `probe-requests.mjs` (priority and order from the browser's
  network log), `probe-cast.mjs` (the frames the browser presents), `probe-waiting.mjs` (a waiting card used by
  key and by tap, the opened piece, the thumbnails) and `probe-remount.mjs` (mounting again, a resize, a
  rotation): with nothing held and with every picture held 300, 1200 and 5000 ms; one picture slow, one never
  answered, one aborted, one 404; reduced motion; a road pressed 300 ms after the load. The longest task of a
  load at 1440x900 and 412x730.
- No page error and no console error anywhere. The packed file makes no network request.
- Search the packed file: no mention of AI or an AI tool in copy, no web address.
- **A person looks** at every stop at 1920x950 and at 412x730 at least, and at the crossroads and one road at a
  low laptop window and on a phone on its side, asking Dan's six questions (belonging, colour, dead time, cut or
  hidden, direction, first look) and whether any word stands alone on a line. The agent that writes the code
  does not sign off its own work.

## 15. Open, and whose it is

| What | Whose |
| --- | --- |
| Every sentence on the page | Dan rewrites the drafts |
| How a video that lives on YouTube plays on the live page, and the label "Watch it on YouTube" (new in the review; he has not seen it) | Dan |
| Stills for the five listing videos. YouTube cannot be reached from the cloud; five screenshots from his PC, or that host allowed | Dan, or the build thread through his PC |
| The Galaxy Bites and Magdalena animation files | Dan |
| Agents' names and contact details on flyer pages: leave or hide | Dan |
| Years and clients of the four oldest pieces (from his 2023 site) | Dan |
| Whether every LinkedIn post in the listing folders is his | Dan |
| Whether the Nelson & Murdock practice brief belongs | Dan |
| Long flyers and the booklet: all pages, or the first eight or nine as in the preview | Dan |
| Which pictures may go into the public repository | Dan, piece by piece |
| Where the header's links lead, and how the map's and the trench's "Work" links arrive here | A later brief |

Limits both reviewers know, to keep or to solve in the build (section 9): windows under about 258 px tall; under
360 px wide; the bare middle of a long half turn on very wide windows.

Also for the build, in the kit's opened piece. Found in the review and left out of the preview's rounds, which kept
the kit unchanged:
- On a phone on its side (844x390), Tab in a scrolling opened piece misses the stepper (round 3, integrity 2;
  round 4, finding 2).
- While the opened piece closes, focus stays on its fading pill for about 19 frames, and an Enter there does
  nothing (round 3, F). Move focus to the chart's pill as the piece starts closing.
- On a phone on its side the opened piece scrolls inside itself. Make it one scrolling page there too (lesson 14).
- The waiting picture's fade over a fade (section 10; round 4, finding 1).

## 16. What Dan has seen, and what he has not

- **Seen and chosen (2026-12-01, 6:00 PM ET):** the first working preview of the three concepts and the three
  boards. He chose C Four winds by a tap on a card and typed no notes. His choice covers the idea and its look as
  they stood then: a second chart on one fixed screen, the map's compass in the middle, four roads by craft, the
  chart turning to face a road, travelling it stop by stop, a piece opening over the chart.
- **Changed since by the review he asked for, and not yet confirmed by him:**
  - the crossroads is laid out by plan at every size (each road's first cards, a "+N more" mark, a signpost
    with the road's count and kinds), the compass is the map's own drawing, and phones get a two-line title;
  - in the turn nothing is swapped for a copy, and the road's name travels from its signpost to the title's
    seat;
  - on a road: cards as one aligned object, no title cut by an ellipsis, the year marks, one stepper that does
    not move, the road's line at one height, a road that ends at its last piece;
  - the low layout for low laptop windows and for a phone on its side;
  - the listing videos' title cards with a play mark and a length, and the draft label "Watch it on YouTube";
  - the opened piece: opening and closing as moves, one page on phones, a screen that takes its picture's
    shape, the last piece, "Same job, other roads";
  - the first second of a visit: the chart appears seated and the first view's pictures fade in together;
  - three changes to the data: `cs-spadina-2` and `cs-move-1` are bare videos, and OneBurlington's still is a
    frame of its own clip;
  - on wide windows the turn takes the time its distance needs (up to about 2 s on the widest), so nothing
    jumps;
  - after a turn back, focus returns to what was pressed;
  - on a phone on its side the compass fades out and back in instead of vanishing;
  - a press during a turn starts from what is on screen: Escape at half a turn goes back smoothly, another road
    takes over without a jump, and changing road in the middle of a road change no longer empties the board for
    0.6 to 1.1 s; the new road's cards come in as faint ghosts first.
- **Shown to him on 2026-12-03:** the loop's result, the preview at the same link updated to the last build
  (part 18d), and one before-and-after picture of a road change made during a road change
  (`critique/r5/four-winds-change-road-before-after.jpg`). Asked whether the one fault left, (c), should be fixed
  in the preview first or left to the build, he chose the build (5:42 PM ET).
- **Never put to him one by one:** the questions in section 15.
- **Not seen by anyone yet:** the real page.

So sections 5 to 10 are the reviewers' rules and the director's decisions, not Dan's words. Where a note of his
differs from one of them, his note wins. He reads pictures and a working preview, not rule numbers: show him
every change that the eye can see, at desktop and phone size, before it is called done.
