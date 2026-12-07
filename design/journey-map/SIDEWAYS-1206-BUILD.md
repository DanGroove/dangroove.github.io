SIDEWAYS-1206 build report

Date: 2026-12-07. Completed design calls 1 and 2 within the short-landscape layout. Nothing from the brief was left out.

cards.mjs measures both natural layouts for each card and keeps the take-column button only when the resulting card is strictly shorter. The button remains inside its original c-foot and c-card DOM. map.css places it with the existing grid; its colors, type, and 44 px layout hit area remain intact. At 844-wide windows, Laurier falls from 219 to 197 px, Mohawk and Interkom from 228 to 220 px, and Lennard from 278 to 253 px. HMC (212 to 220 px) and HMC, again (232 to 255 px) reject the move. HMC also benefits at 740x360 (228 to 220 px).

Cards that still exceed the measured space get a capped reading panel. The name row and headline remain outside that scroll box. New box reads are confined to cardsResizeSteps, including the actual go control, its CSS fallback while hidden at the hero, and the visible review-switch floor. The end layout reserves the normal step row for a later Back press. Integer rounding is corrected only when necessary; at least 2 px of overflow remains for the existing scroll handler's 1 px slop. The capped c.H drives the card, shadow, depth, and tail. A panel mask fades its bottom until a scroll event reports the end. The existing opaque ink token supplies the mask alpha. The cap and classes are released on resize and on switching to reduced motion. The frame callback is unchanged.

steps.mjs is unchanged. Its existing wheel and touch handling worked for the new panel.

Gaps below are pixels from the card bottom to the top of go, written v37w1/build. L = launch look with the switch hidden; P = Preview only switch shown. The six digits in M (button moved) and S (panel scrolls) follow the column order, with 1 meaning yes. On v37w1, every M and S digit was 0. Normal windows are included for completeness.

| Window/look | Laurier | HMC | Mohawk | HMC, again | Interkom | Lennard | M | S |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 915x412 L | 38/38 | 38/38 | 38/38 | 38/38 | 38/38 | 34/38 | 101011 | 000000 |
| 844x390 L | 38/38 | 38/38 | 38/38 | 38/38 | 38/38 | 12/37 | 101011 | 000000 |
| 915x356 L | 37/38 | 38/38 | 28/36 | 24/24 | 28/36 | -22/12 | 101011 | 000001 |
| 844x331 L | 12/34 | 19/19 | 3/13 | -1/12 | 3/13 | -47/12 | 101011 | 001111 |
| 740x360 L | 38/38 | 32/38 | 32/38 | 11/12 | 32/38 | -34/12 | 111011 | 000101 |
| 667x340 L | 5/38 | 12/12 | -4/20 | -9/12 | -4/12 | -110/12 | 101011 | 000111 |
| 844x390 P | 38/38 | 38/38 | 34/38 | 30/30 | 34/38 | -16/12 | 101011 | 000001 |
| 844x331 P | -16/12 | -9/12 | -25/12 | -29/12 | -25/12 | -75/12 | 101011 | 111111 |
| 1440x900 P | 185/185 | 149/149 | 159/159 | 149/149 | 159/159 | 103.5/103.5 | 000000 | 000000 |
| 390x844 P | 44/44 | 44/44 | 44/44 | 44/44 | 44/44 | 44/44 | 000000 | 000000 |

All 48 short-window card cases now have a gap of at least 12 px. Their go rectangles equal v37w1 exactly. The timeline and step-control CSS rules were not changed. Each reported card height and shadow height agreed with c.H.

Every case began at Map, then opened all six cards with real Next presses, waiting for each move to finish. All 17 scrollable card/window cases reached the end with one real upward touch swipe without changing journey position. Their name rows and titles stayed fixed, and their fades disappeared at the end. The one scrollable 844x390 case, Preview Lennard, also reached the end with one real wheel input without stepping. Launch 844x390 needs no panel scrolling. Real Next presses from panel ends continued to the next card, and the last press continued from Lennard to the X.

At both 1440x900 and 390x844, with the switch shown, all six card boxes equal v37w1 exactly and all six card PNGs are byte-for-byte equal. The initial desktop Lennard capture differed at three pixels by one color level. Rechecking that failed comparison at a longer fixed content-frame rest on both pages produced an exact match. No pixel tolerance was introduced.

The new test uses a seeded content clock to select animation frames and makes no timing measurements. Every browser probe and test ran sequentially with a timeout of at least 900 seconds. The full viewport matrix ran once per version. Only failed cases were repeated: baseline native-image decoding and the desktop projected hit-area reader; build rounding and tiny-overflow cases; and the desktop Lennard picture. The hit-area reader now measures the real layout box, which remains 44 px even when desktop perspective projects it to slightly fewer screen pixels. Original outputs are retained; build-final.json consolidates the successful rows and failed-case rechecks.

The supplied tests26.sh has 12 runner entries: 11 test files and check.mjs. It ran once on the baseline and once on the build. Results:

| Entry | v37w1 | Build |
| --- | --- | --- |
| finds | pass | pass |
| explore | pass | pass |
| steps | pass | pass |
| check | pass | pass on recheck |
| comb-r-compass | pass | pass |
| comb-s-raster | pass | pass |
| comb-s-idle | pass | pass |
| comb-t-words | pass | pass |
| comb-t-legend | pass | pass |
| comb-t-ash | pass | pass |
| comb-t-beacon | pass | pass |
| comb-t-spatial | pass | pass |

The first build check.mjs run rejected the new black mask color literal. It already passed all three budgets. Replacing that literal with the existing opaque ink token preserved the alpha fade. After repacking, only the failed check.mjs was rerun and passed. The standing test files were not re-pinned, weakened, or skipped. Re-pinned clauses: none.

Gzip budgets (KB), from check.mjs:

| Delivery | v37w1 | Build | Old limit | New limit |
| --- | --- | --- | --- | --- |
| Modules and CSS | 255.64 | 256.58 | 255.72 | 256.72 |
| journey-map.html | 368.09 | 369.02 | 368.33 | 369.33 |
| journey-joined.html | 615.80 | 616.72 | 616.17 | 617.17 |

Each limit rose by exactly 1 KB. Only those three budget values and one dated explanatory note changed in check.mjs. Both dist pages were produced only by node tools/pack.mjs && node tools/pack-joined.mjs, with the pack tools unchanged.

Original files were copied to S/codex/sideways1206/start/ before editing. The test and this report were new; new-files.txt records that they had no original to copy. All original explanatory comments in the changed source files were retained. Authored punctuation is ASCII. Hash checks confirm 61 protected files unchanged, covering data.mjs, steps.mjs, index.html, joined.html, both pack tools, media/, dist/media/, and hero-copy/. Dan's final words are unchanged. S/crit37/ was read only. Disk checks stayed above 3 GB, with about 11 GB available. No git, network access, installs, agents, or manual cleanup were used.

Evidence:

- [Consolidated baseline](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/sideways1206/before.json) and [consolidated build](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/sideways1206/build-final.json).
- [Baseline standing results](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/sideways1206/baseline-standing/summary.txt), [initial build standing results](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/sideways1206/build-standing/summary.txt), and [passing check.mjs recheck](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/sideways1206/check-final.out).
- [Protected-file and comment audit](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/sideways1206/audit-final.json).

Review pictures at 844x331, launch look:

- [Laurier](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/sideways1206/pics/build-844x331-laurier.png).
- [HMC](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/sideways1206/pics/build-844x331-hmc1.png).
- [Mohawk](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/sideways1206/pics/build-844x331-mohawk.png).
- [HMC, again](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/sideways1206/pics/build-844x331-hmc2.png).
- [Interkom](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/sideways1206/pics/build-844x331-interkom.png).
- [Lennard](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/sideways1206/pics/build-844x331-lennard.png).
- [Lennard at the panel end](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/sideways1206/pics/build-844x331-lennard-end.png).


## Round 2

Date: 2026-12-07T04:56:27Z. Implemented NOTES-1207 S2 and the Round 2 design calls. The complete round 1 text above is unchanged.

Small overflows up to 8px keep their full height. Larger cards release c-up, cap c-body and keep c-foot full-width under it. Only the words, take and picture scroll. The body gets 12px edge fades; the panel colour and the complete button/craft row stay solid. Scroll events and resize measurement select the classes and cap, with no new camera-frame work. Reduced motion releases the body cap.

Cells are gap px / button U (under take) or D (bottom row) / scroll range px. Launch hides the Preview only switch; shown keeps it visible. Every positive range passed both bottom-row endpoint checks (inside, unfaded, centre press reaches button), and one real touch swipe reached its end without stepping.

| Window/look | Laurier | HMC | Mohawk | HMC, again | Interkom | Lennard |
| --- | --- | --- | --- | --- | --- | --- |
| 915x412-launch | 38/U/0 | 38/D/0 | 38/U/0 | 38/D/0 | 38/U/0 | 38/U/0 |
| 844x390-launch | 38/U/0 | 38/D/0 | 38/U/0 | 38/D/0 | 38/U/0 | 37/U/0 |
| 915x356-launch | 38/U/0 | 38/D/0 | 36/U/0 | 24/D/0 | 36/U/0 | 12/D/42 |
| 844x331-launch | 34/U/0 | 19/D/0 | 11/U/0 | 12/D/45 | 11/U/0 | 12/D/67 |
| 740x360-launch | 38/U/0 | 38/U/0 | 38/U/0 | 11/D/0 | 38/U/0 | 12/D/55 |
| 667x340-launch | 38/U/0 | 12/D/0 | 20/U/0 | 12/D/36 | 12/D/36 | 12/D/130 |
| 844x390-shown | 38/U/0 | 38/D/0 | 38/U/0 | 30/D/0 | 38/U/0 | 9/U/0 |
| 844x331-shown | 6/U/0 | 12/D/73 | 12/D/59 | 12/D/73 | 12/D/73 | 12/D/95 |

All 48 gaps pass: at least 12px when scrolling, at least 4px otherwise. There are 12 scrolling cases. The small-overflow examples now remain unscrolled: launch Mohawk and Interkom at 844x331 (11px gaps), HMC, again at 740x360 (11px), and shown Lennard at 844x390 (9px). Shown Laurier at 844x331 keeps 6px. The footer passes all 24 endpoint press/visibility checks, and real Next at each panel end continues normally. Step controls and 44px button hit heights are preserved.

The frozen 844x390 Preview Lennard wheel case passes. No build card scrolls at 844x390 in either look, so that viewport has no build scrolling-wheel case. Existing wheel/touch handling is unchanged.

At 1440x900 and 390x844, every box and PNG matches v37w1 exactly. Only three failed desktop pictures were rechecked on both pages at a matching fixed pointer and longer fixed content rest; all paired receipts are exact, with no pixel tolerance. The complete short-window matrix ran once per version. All baseline standing entries pass; the build has 11 of 12 entries passing, including check.mjs. finds stops at the trip source pin that its file-specific edit rule does not permit re-pinning.

Build gzip KB / limit: runtime 257.45 / 257.72; map 369.90 / 370.33; joined 617.58 / 618.17. Each limit rose by exactly 1 KB, with one dated explanation. The only re-pinned test clause is the permitted data.mjs digest in finds-test.mjs (106247647 -> 1282759498) for N1 entrance numbers.

Full report: [NOTES-1207-BUILD.md](/home/user/dangroove.github.io/design/journey-map/NOTES-1207-BUILD.md). Evidence: [frozen matrix](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/notes1207/before-final.json), [build matrix](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/notes1207/build-final.json), [normal rechecks](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/notes1207/normal-recompare.json). Pictures at 844x331 in both looks, every scrolling card at both ends plus Mohawk/Interkom: [picture folder](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/notes1207/pics).
