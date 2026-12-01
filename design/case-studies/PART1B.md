# Case studies page, part 1b: seven chests, and a chest that does not open yet

While part 1 ran, Dan changed the list of chests: "A case study has to be one project, not a bunch of projects for one company. so name according to the project." So the row is now seven chests, HMC is split in two, and one chest is in the row before its case study exists. This part changes the stand-in data, adds that one state of a chest, folds in the fixes listed at the end, and extends the tests. Everything in `PART1.md` still holds unless this file changes it. Same run folder, same rules (`PART1.md` section 2): write only inside `design/case-studies/` and `RUN/out/`; no git, installs, network, deletes or other agents.

## 1. The row

`ROW`, in this order: `39-spadina`, `notable-buildings`, `make-the-move`, `lennietv`, `hmc-website`, `hmc-annual-report`, `oneburlington`. The case `hmc` goes; its two halves replace it. `1-king-street-west` stays a sample that is not in `ROW`.

| id | title | short | client | years | crafts (Print, Video, Motion, Screen) | cover | opens |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `make-the-move` | Make the Move animations | Make the Move | lennard | 2026 | 0 0 1 1 | `mtm-cover` | yes |
| `lennietv` | LennieTV and the Deal Board (draft) | LennieTV | lennard | 2026 | 0 1 1 0 | none | no |
| `hmc-website` | HMC website redesign (draft) | HMC website | hmc | 2021 to 2022 | 0 0 0 1 | `hmcweb-cover` | yes |
| `hmc-annual-report` | HMC 2020/21 Annual Report (draft) | HMC Annual Report | hmc | 2021 | 1 0 0 0 | `hmc-cover` | yes |
| `oneburlington` | OneBurlington logo redesign (draft) | OneBurlington | oneburlington | 2020 | 0 0 1 0 | `obu-cover` | yes |

`39-spadina` and `notable-buildings` do not change. `oneburlington` changes only its title.

The one line under each new chest (all drafts):
- `make-the-move`: "Five animated cards for a careers page, from a static infographic to Lottie files."
- `lennietv`: "Videos for the office screens and a monthly deal board, rebuilt in After Effects."
- `hmc-website`: "A website redesign, from the site map and style guide to full page designs."
- `hmc-annual-report`: "A 26-page annual report, its layout and its infographics."

The opened stand-ins work as part 1's did (no layers yet; the final cut is the cover alone; the brief's placeholder line; no "What I took with me"). Their facts:

| id | role (draft) | tools | formats (draft) |
| --- | --- | --- | --- |
| `make-the-move` | Designer and animator | Illustrator, After Effects, Lottie | Five animated cards for a careers page |
| `hmc-website` | Designer | Adobe XD | Site map, style guide, page designs |
| `hmc-annual-report` | Designer | InDesign, Illustrator | 26-page annual report |

Two new pictures are in `RUN/pictures/`: `mtm-cover` (the finished cards, 1200 x 1076) and `hmcweb-cover` (the top of the home page design, 1200 x 750).

## 2. A chest that does not open yet

A case with `opens: false` (LennieTV today, until its pieces are made) is a chest in the row like the others, with these differences:
- When the row is dug in, its lid stays closed (no burst) and its pit keeps the dashed outline with no dark fill, showing the "Piece to come" placeholder at the pit's ratio. Nothing grows out of the chest.
- Its button reads "Still buried" (a label in data, marked draft), always in the outlined style, also when it is the current chest. It has `aria-disabled="true"`, stays the chest's one Tab stop, and its spoken name is "<title>, still buried" (wording in data). Pressing it, or its pit, does nothing.
- The star treats it like any chest: pointing, the arrow keys, focus and track stops all reach it, and the 48 px rule holds.
- It has no case study and no address: opening the page at `#lennietv` shows the row. "Next chest" skips it (from Make the Move it goes to HMC website), and so does any other route that would open it.

## 3. Fixes from part 1

None from my side yet: I review by hand once both parts are done. Keep the fixes you made during part 1 (the maps widget's fit in its pit, the booklet's stop at 1024x768, focus bringing the bedrock links clear of the fade, the tap after a vertical swipe, and anything else) and list each one in `BUILD.md` with what it fixed.

## 4. Tests

Chest counts are now 3, 4, 5, 6, 7 and 8. Seven is the default row. The others: 3 `?row=39-spadina,notable-buildings,hmc-annual-report`; 4 `?row=39-spadina,notable-buildings,hmc-annual-report,oneburlington`; 5 `?row=1-king-street-west,39-spadina,notable-buildings,hmc-annual-report,oneburlington` (the preview's row with the HMC chest renamed); 6 those five plus `39-spadina`; 8 the seven plus `39-spadina`. With seven chests the row should be one screen from about 1740 px wide (seven columns of 230 px plus the margins) and a track below that.

Run again, with the same bars as part 1:
1. `node --check`, `node tools/check.mjs` (add: a case that does not open has no layers and no address; `ROW` may hold one).
2. The row audit at every size for every count (3 to 8). Give the tables for 4 and 7, and list any stop that fails for any count.
3. The star and dug-line rule after every move, pointing and resize, including on the still buried chest.
4. Real input on the default row: pointing at each column (on one screen), the arrow keys, Tab and Shift+Tab through the row (the still buried chest is one stop, on screen, above the fade), the wheel over the Next bar, touch on the track at 412x730 and 768x1024 (swipe past the still buried chest; a tap on its button or pit does nothing), resizes while underground, reduced motion.
5. Addresses and history on the default row: open each of the six chests that open, from the button and from the picture; Back, "All case studies", Escape; walk "Next chest" from the first to the last (it skips LennieTV) and on to the row; Forward; open `#hmc-website` cold and `#lennietv` cold.
6. The opened case study checks of part 1, for `1-king-street-west` and `make-the-move`.
7. The comparison against the preview: only if anything in the row or the case study changed beyond the data and the still buried state; otherwise say it was not re-run and why.
8. The packed file: no network request during a full walk; its size.
9. Pictures for the review in `RUN/out/shots-1b/`: the default row at every size (landing, dug in, each further stop); at 1920x950 and 412x730 the still buried chest as the current one; each case study that opens at its top at 1920x950 and 412x730.

Update `BUILD.md` (files, the new tables, departures, gaps) and end with the same kind of final message as part 1.
