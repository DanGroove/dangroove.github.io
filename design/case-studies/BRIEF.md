# Case studies page, "Dig here": build brief

**Status, 2026-11-30, 7:36 PM ET: the row is decided.** Dan picked the trench at 7:31 PM ET (section 2). Written by the "Design the case studies page" thread.

- **Ready to build:** the page frame, the trench, and the opened case study with the kinds of evidence the preview already has (sections 4 to 7), driven by data, with the preview's stand-in content.
- **Not ready, and coming from the design thread:** the four real case studies (their layers are being laid out from the pieces in `/mnt/project-files/case-studies/pieces/` and go to Dan as a preview first), and three new kinds of evidence they need (a clip, a set, a long web page). Build the opened case study so that a new kind of evidence is one more widget, not a rewrite.
- Sections 9 and 12 list what else is open.

Read with it: `README.md` in this folder (what the three layouts are and what was tested), `pieces-needed.md` (the slots each chest has), and the preview's source in `source/`. The preview itself: https://claude.ai/artifact/BhKLyWidN9e3tgT1yT7SkC (private to Dan) or `preview/open-me.html`.

## 1. What is being built

The case studies page of Dan's portfolio. It is what lies buried under the red X at the end of the journey map ("X marks the work"). The top of the page is night sky with the X on the horizon. Under the X the map's dotted trail drops into the ground, turns, and runs to the right. Each treasure chest on it is one case study. Opening a chest goes into that case study: the final cut is at the surface, and each layer below it is one stage of the work, down to the first sketch, with the client's brief at bedrock.

The first build is a prototype for Dan to review, as the map's first build was: a static page with no dependencies, in its own folder (`design/case-studies/` is my suggestion, beside `design/journey-map/`), packed into one offline file for a preview. Joining it to the map's X, to the footer's "Case studies" and "Work" links and to the site's real header comes later and is not part of this brief.

The preview's source is the reference for every size, timing, drawing and behaviour named here. It is plain HTML, CSS and scripts with no libraries. Port it; do not redesign it. Where this brief and the source disagree, ask.

## 2. What Dan decided, in his words

- 2026-11-30, 5:06 PM ET: "I like the "dig here" concept the most but on the top level, lets have the treasure chests/case studies next to each other instead of below each other."
- The layout of that row: **the trench.** He was shown three (the trench, the shafts, the tunnel) at 6:52 PM ET, as a working preview and as pictures on desktop and phone, with a card to pick one. At 7:31 PM ET he chose "The trench". He typed no notes with it.
- He has not commented on the inside of a case study. My reading is that it stays as he saw it in the first round until he says otherwise.
- "disinclude AI please" (6:09 PM ET, about the portfolio write-ups): no copy on the page mentions AI or any AI tool. Process text names his own tools (InDesign, Photoshop, Illustrator, Premiere Pro, After Effects).

Standing rules of his that bear on this page:
- Never invent a fact, a quote, a testimonial or a story about him. Missing words stay marked as drafts for him to write.
- Motion moves the object that is already there. Nothing fades out to be replaced by a copy.
- No flashing. Moves are slow and smooth.
- On the map he asked for moving in steps instead of free scrolling. This page offers both: it scrolls, and the Next bar steps.
- He checks layouts to the pixel: one outer margin, even gaps and strokes, aligned edges.
- Nothing goes to the live site without his go-ahead.

## 3. Keep, drop, replace

| From the preview | In the build |
| --- | --- |
| The landing (sky, headline, the X and its label, the horizon) | Keep |
| The trail, the dug line, the red star, the chests | Keep |
| The Next bar and the fade under it | Keep |
| The trench | Keep |
| The shafts and the tunnel | Drop (`kind` in `30-dig.js`, and the `s-` and `u-` rules in `h.css`) |
| The opened case study (layers, replay, bedrock) | Keep, driven by data |
| "Preview only" bar, the 1 2 3 switch, the About note | Drop |
| The toast "Only 1 King Street West opens" | Drop: every chest opens |
| The dotted underline on draft words | Keep the `draft` flags in data. Show the underline only in a review mode (a query flag), never on the live page |
| The stand-in site header (mark, Journey, Case studies, Work) | Keep as a stand-in with inert links until the real header exists |
| Addresses `#trench`, `#trench-ksw` | One address per case study, still a step in the browser's Back |
| Five chests, four of them closed | The chests come from data (section 8) |
| Stand-in pictures and words | Real ones, as they arrive (sections 8 and 9) |

## 4. Look

Tokens: Ink `#151314` (page), Paper `#F7F6F3`, Red `#F0484F`, Line `#2E2B29`, Mid `#4A4541`, Dim `#9A948D`, Note `#C9C4BD`, Land `#1F1C1D` (the ground), Deep `#0F0E0E` (pits, the dug line, bedrock). One dark look; there is no light theme.

Type: Outfit, the variable file already in the repository at `public/holding/fonts/outfit-latin-wght-normal.woff2`. Titles are weight 800 with -0.02em tracking and line height 0.98. Small labels are 12 px, weight 500, 0.18em tracking, capitals, in Dim. Body lines are 20 px in Note (16 on phones, 17 in the trench's columns).

Red is only for the X, its label, and the traveller's star. Client colour appears only on the small chip with the client's name (Lennard `#FF4C00`, HMC `#0D7247`, both as on the map; OneBurlington `#045484`, sampled from the mark and not yet checked).

Drawings are thin Paper lines, as on the map: the chest (60 by 56, lid swings back when it opens), the X (44 px, 7 px Red strokes), the four-point star, roots at the top of the ground, and a faint speckle in the soil (one seeded 420 px tile). All of them are in `30-dig.js` (`DIG`) and `00-core.js`.

Controls shared with the map: the Next bar (a 46 px round Back button and a Paper pill 328 px wide, 48 px tall on phones, with no ring at rest so that a ring means keyboard focus), the Paper "See the case study" pill (44 px tall), the four craft stripes (Print, Video, Motion, Screen; lit ones are Paper and underlined), the focus ring (2 px Paper, 2 px off).

Page margins: 64 px left and right from 1200 px wide, 40 px below that, 16 px on phones, never less than the device's safe area.

## 5. The page frame

**One screen, one scroller.** The page fills the window and does not scroll as a document. The row of chests and the opened case study are two scrollers that swap with a 0.35 s fade.

**The landing.** Sky is 58 percent of the window's height (never under 420 px). Bottom left of the sky: a small label "Case studies", the headline and one line (both drafts: "You found the X." and "Start digging. Every chest is one project, followed from first sketch to final cut."). The horizon is a 1 px Paper line. The X sits on it, 30 px in from the left margin (18 on phones), with "X marks the work / case studies and everything else" to its right, as on the map. The map's dotted trail runs in along the horizon from the left edge to the X.

**The trail and the star.** From the X the trail (Note dots, 2.2 px, 9 px apart) drops 112 px (76 on phones, 85 in short windows), turns, and runs right to a small ring where it ends. The star waits 36 px under the X. When the visitor digs in, it drops to the turn (0.3 s) and runs along to rest 48 px past the first chest (0.38 s), and a dug line follows it: a 9 px Deep band with a 1 px Paper core, vertical, then a corner piece, then horizontal. The star, the dug line and the row move by transforms only, with one easing (`cubic-bezier(.65, 0, .35, 1)`). The script sets custom properties on one element and nothing is laid out again while things move.

**Digging in.** The row's stop is where the horizon sits 80 px under the top of the window (72 on phones). Scrolling past half of that distance digs in; scrolling back above a fifth of it surfaces. Pressing "Dig here" scrolls there smoothly. A chest's lid opens, its pit darkens, and its picture grows out of the chest into the pit (0.75 s).

**The Next bar.** Bottom centre, 28 px up (16 on phones), over a fade 132 px tall (104 on phones) so that what scrolls under it never reads as a collision. Its labels, in order: "Dig here"; "Keep digging" (only when the row is taller than the window, see below); "Next: <chest>" for each further stop the layout has; "Next: Bedrock"; "Back to the surface". The round button goes back one step and is disabled at the top. The arrow on the pill points the way the page will move (down, right, up).

**Nothing a visitor must read or press ends inside the fade.** When the row is taller than the window, one extra stop ("Keep digging") scrolls just far enough to bring the buttons 16 px clear of the fade. If that would cut the chests off under whatever is pinned at the top, and holding back by up to 44 px keeps them whole, it holds back. `hMeasure` in `30-dig.js` has both rules.

**Bedrock.** Under the row: Deep ground with a hatched 26 px band along its top. A label "Bedrock", a headline and a line (drafts: "That is everything buried here, for now." and "The smaller jobs and the one-offs are on the Work page."), and two links, "Work" and "Let's talk". Both are inert in the prototype.

**Opening a chest.** The row fades out, the case study fades in, and the chest's cover flies from its pit to its place in the final cut (0.76 s) if both are on screen. The address changes, so the browser's Back returns to the row, which is where it was left. Escape and an "All case studies" button do the same.

**Resizing.** Every stop moves when the window changes, so the page goes back to the stop it was on. Use the stop noted at the last scroll: by the time the resize handler runs, the browser has already moved the page to fit the new height.

**Reduced motion.** Transitions and smooth scrolling are off outright (0 s, not 1 ms: a 1 ms transition still delays every change by a frame, and stops are measured in that frame). Scripted moves jump to their end. The replay inside a case study becomes a jump to the top.

**Keyboard.** One Tab stop per chest: its "See the case study" button, whose spoken name carries the chest's title. The picture takes a press too but is not a Tab stop. Left and right arrows walk the row once dug in. Focus that lands on something off the screen brings it on. The Next bar's buttons are ordinary buttons. When the scroller swaps, focus moves to the new one.

**The wheel over the Next bar.** The bar sits outside the scrollers, so a wheel turned while the mouse rests on it must be passed to the scroller underneath.

## 6. The row of chests: the trench (Dan's pick)

One long trench with every chest in it, in the order of the data.

**Each chest is a column**: the chest drawing sitting on the trail; under it the client chip with the years below; the title; the picture in its pit; one line; the four craft stripes; the button. The columns share six grid rows (subgrid), so every title, pit, line and button starts at the same height in every column, however the text wraps. Pits are divided by dashed Mid lines until they open. The pits' dark fill sweeps across the trench left to right when the visitor digs in (0.26 s per column), and the lids open in a wave behind it (0.32 s, then one every 0.26 s).

**One screen, or a track.** When every chest can have a column at least 230 px wide, they all show at once in equal columns across the full width between the margins. That is five chests from 1280 px wide, four from 1000 px, six from about 1510 px. Otherwise the trench runs off the right side as a track of cards, with part of the next card showing: three cards up (four from 1280 px wide), two under 960 px, one under 720 px. The script decides this from the number of chests (`fitTrench` sets the class `track`); it is not a fixed breakpoint.

**The star.** On one screen the star goes to the chest the visitor points at, 48 px past it (0.46 s), and that chest's button is the filled one; the others are outlined. Focus does the same, and the left and right arrows walk it along. On a track the star is at the first card showing.

**A track's stops.** One stop per card until the rest fits. "Next: <chest>" moves the whole row one card (0.95 s). A move of more than one card (back to the surface from far along, say) goes through a 0.19 s fade instead of flying past. A finger drags the row: it follows the finger after 10 px of sideways movement, 44 px commits to the next card, the ends resist, and a mostly vertical drag scrolls the page as usual. The Tab key landing on a card that is off the screen brings it on.

**Picture height.** A pit is as wide as its column and 1.6 times wider than tall (1.9 on phones). When that would push the buttons under the Next bar, the pictures give way first: the margin around a picture thins, down to 14 px, then the picture itself, down to 96 px tall. If one screen still cannot hold the row, the "Keep digging" stop appears and the pictures stay as tall as that stop can show whole. Under 760 px of height the craft stripes are left out of the row.

**Measured, with the chest counts that matter** (every stop walked; "fits" means buttons and pictures end above the fade):

| Window | Five chests (the preview) | Four chests (the shortlist) |
| --- | --- | --- |
| 1920 by 950 | One screen, fits, 37 px clear | One screen, fits, 17 px clear |
| 1440 by 900 | One screen, fits | One screen, fits, 17 px clear |
| 1440 by 780 | "Keep digging", then fits | "Keep digging", then fits |
| 1366 by 650 | "Keep digging", then buttons 19 px into the fade, chests whole | The same |
| 1280 by 720 | "Keep digging", then fits | "Keep digging", then fits |
| 1024 by 768 | Track, three up; "Keep digging", then fits | One screen; "Keep digging", then fits |
| 1000 by 850 | Track, three up, fits | One screen, fits |
| 768 by 1024 | Track, two up, fits | Track, two up, fits |
| 412 by 730, 390 by 844 | Track, one up, fits | The same |
| 375 by 600 | "Keep digging", then fits | The same |

Three and six chests were walked too and hold. The 19 px at 1366 by 650 is the one place where something sits in the fade. It is the top of the fade, where it is nearly clear, and the buttons stay readable. Dan has not seen that size.

The shafts and the tunnel are not built. Their rules stay in `README.md` and in `source/` for the record only.

## 7. The opened case study

As in the first round, unchanged. `buildCase`, `cMeasure`, `cUpdate`, `startTour` in `30-dig.js`; the lower half of `a.css`; the pieces in `20-widgets.js` and `widgets.css`.

- **At the surface**: back button, client chip and years, the title, one line, and the final cut: everything that went out, side by side at its real size against the others.
- **Under it, the ground.** A spine runs down the left with the red star on it. The star is sticky at 42 percent of the window's height, and the dug shaft is part of it, so both move with no script.
- **The first row** (the chest, opened): a label, "Final cut.", one line, the facts (Role, Tools, Formats), the craft stripes, and "Under the surface": a list of the layers that jumps to each.
- **One layer per stage**, newest first. Each is a band of slightly darker soil with a wavy top edge, a small label for the stratum ("The pixel layer"), the app's tile on the spine, the tool, a title, one or two sentences, and the piece of evidence in a pit. A layer comes alive when the star reaches it: the piece grows out of the app tile.
- **Bedrock**: "The brief." and what the client asked for; "What I took with me" and one line; two buttons, "Watch it build, sketch to final cut" and "Next chest: <title>".
- **The Next bar** steps layer by layer: "Dig down", "Next: <layer>", "Next: Bedrock", "Back to the surface". A stop puts the layer's mark where the star is, or lower if that would cut the layer's picture off.
- **The replay** ("Watch it build") glides from the first sketch back up to the surface, and each layer does its one move on the way (the before and after wipes across, the booklet turns two pages). Any wheel, touch, press or key stops it. The bar reads "Stop the replay" meanwhile.

Kinds of evidence built so far: a picture in a pit, a before and after pair with a bar to drag, a booklet to page through, a phone screen, a tablet screen, a pencil sketch (a generated stand-in in the preview), and two maps with a switch (specific to 1 King Street West).

Not designed yet, and needed by the shortlisted work: a clip, a set of pictures shown together, and a long web page that scrolls in a frame. These get a preview for Dan before anything is built. Do not improvise them.

## 8. Data

One data file holds every fact, date, colour, label and line of copy. No copy or colour literals anywhere else. The preview's `10-data.js` shows the shape: `CRAFTS`, `CLIENTS` (name, chip colour, chip text colour) and `CASES` (id, title, short name, client, years, role, the four crafts as on or off, one line, cover and its ratio, tools, formats, what he took with him, and the stages).

- Every string Dan has not written or approved carries `draft: true`. Today that is every sentence, and two titles ("Report, website and poster" for HMC, "Logo redesign" for OneBurlington).
- Names, years, tracks and covers come from `/mnt/project-files/case-studies/shortlist/covers/facts.json`, which the "Pick the case study pieces" thread keeps from Dan's files and answers. Read it again at build time; it is still changing.
- The pieces for each chest's layers arrived on 2026-11-30 at 7:31 PM ET in `/mnt/project-files/case-studies/pieces/<chest id>/`, each folder with a `pieces.json` (file, what it is, date, app, what Dan did, kind, and `"cleared": false` on everything). Role, tools and formats for each chest are in that file too. The design thread turns them into layers and shows Dan; do not lay them out from the file names.
- The chests on the shortlist today, in the preview's order: 39 Spadina Road; Toronto's Notable Building Series; HMC; OneBurlington. The preview shows 1 King Street West first because its dig is the only one built. On the shortlist it moves to the Work tab, so the real row is four unless Dan says otherwise. A LennieTV chest is **not cleared** (internal videos with staff faces). The row must work for three to six chests.
- The number of chests, their order and their names are data. Nothing in the layout may assume five.

## 9. Pictures, and what may go in the repository

- The site's repository is public, so any picture committed is published. Dan's rule: client files stay out of the repository unless he clears them, and the 1 King Street West flyer PDF never goes in.
- So the prototype reads its pictures from a folder outside the repository (the covers in `/mnt/project-files/case-studies/shortlist/covers/`, the pieces in `/mnt/project-files/case-studies/pieces/`) and packs them into the preview file. The packed file holds client pictures, so it is not committed either. The preview Artifact is private to Dan.
- **Do not carry over the preview's HMC cover** (`source/assets/hmc-mock.webp`). It is an annual report mock-up whose open page is the board of directors, with names and small portraits (found 2026-11-30, 7:45 PM ET, after the preview went out). HMC's cover is `pieces/hmc/01-report-cover.jpg`.
- Nothing with an agent's name, face, email or phone. The building series' end card shows contact details: leave it out. The covers on the shortlist are already cropped for this.
- The 1 King Street West pieces in the preview are the drawn versions made for the hero, not the real flyer pages, and its LinkedIn post and e-blast were made for the hero. They are a sample of the form, not his record.

## 10. Lessons from testing the preview

Each of these broke once.

1. A row taller than the window needs its own stop. Measure it; do not guess from breakpoints.
2. Reduced motion with 1 ms transitions on everything left layouts stale when they were measured right after a style change. Use 0 s.
3. The wheel did nothing while the mouse rested on the Next bar, because the bar is outside the scroller.
4. After a resize the page sat between stops: the browser clamps the scroll position before the resize handler runs. Remember the stop at each scroll.
5. A toast sat over the phone's buttons and swallowed taps. Anything that floats is `pointer-events: none` unless it is meant to be pressed.
6. Fonts change every measurement. Measure again when the fonts are ready.
7. A breakpoint that depends on the number of chests cannot be a media query. The script sets a class before it measures.
8. With fewer chests the columns are wider, so pits with a fixed shape grow taller and push the buttons under the Next bar. Cap the picture, not the text.
9. The Tab key reaches things that are off the screen. Bring them on, or make them inert until they are on (the tunnel's wall).
10. `cqw` units inside a custom property resolve where the property is used, not where it is set. The preview relies on that.

## 11. Checks before calling a build done

- Every stop of the row, at these windows, with the real number of chests: 1920 by 950, 1440 by 900, 1440 by 780, 1366 by 650, 1280 by 720, 1024 by 768, 1000 by 850, 768 by 1024, and phones 412 by 730, 390 by 844, 375 by 600. Buttons and pictures end above the fade, except as listed in section 6. `tools/steps/audit.js` does this for the preview and prints one line per stop.
- Real input in a browser: the Next bar, pointing, arrow keys, the Tab key through the whole row (`i-keys.js`), the wheel (also with the mouse on the Next bar), touch drags and taps, the browser's Back and Forward, resizes while underground (`i-resize.js`), reduced motion.
- The star rests 48 px past its chest and the dug line ends at the star, after every move and every resize.
- The packed file makes no network request.
- Search the packed file: no mention of AI or an AI tool in copy, no agent's name, email or phone number, no web address.
- A person looks at every stop at 1920 by 950 and at 412 by 730, at least. The agent that writes the code does not sign off its own work.

## 12. Open, and whose it is

| What | Whose |
| --- | --- |
| Whether the real row is the four shortlisted chests, with 1 King Street West on the Work tab | Dan, through the pieces thread |
| His own titles for the HMC and OneBurlington chests | Dan |
| Every sentence on the page | Dan rewrites the drafts |
| The layers of each real case study | The pieces are in (7:31 PM ET). The design thread lays them out and shows Dan; he confirms |
| A clip, a set, a long web page as kinds of evidence | Me: a preview for Dan first |
| Whether the building series' presenter may appear in clips | Dan (asked by the pieces thread). Until he answers, only the clips and frames without him are used |
| Which pictures may go into the public repository | Dan, piece by piece |
| OneBurlington's chip colour | Check against the logo file |
| The Lennard chip's text: white on `#FF4C00` at 12 px is 3.3 to 1, under the 4.5 to 1 a small label needs, and Lennard's own system keeps white on orange for 18 pt and up. Ink text would be 5.5 to 1 | Dan (he chose white type on the map's Lennard card, so I left it) |
| Where "Work" and "Let's talk" lead | Later, with the Work tab |
| How the map's X leads here, and the real site header | A later brief |
| The year of the 1 King Street West flyer (the preview borrows "2023 to now") | Dan, if that sample stays |

## 13. What Dan has seen, so nobody tells him it is new

He has seen: the first round's three concepts; the landing; the three layouts with five chests at 1920 by 950 and on a phone, as pictures and as the working preview; the opened 1 King Street West dig. He picked the trench from that.

He has not seen: the row with four chests; any window size other than the ones he opens himself; any real case study opened; this brief. Versions 2 and 3 of the preview (four-chest fitting, keyboard) changed nothing at the sizes in his pictures, and I did not message him about them.
