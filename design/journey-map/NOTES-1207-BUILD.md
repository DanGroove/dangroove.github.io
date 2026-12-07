# NOTES-1207 build report

Date: 2026-12-07T04:56:27Z. N1, N2 and S2 are implemented. The new N1/N2 checks pass at both sizes, and all 48 short-window S2 cases pass. All 12 normal-card boxes and PNGs match v37w1 after the three failed desktop picture comparisons were rechecked with matching fixed-pointer receipts. The standing suite has one rule-blocked failure, described below.

## N1: the step row entrance

Each button uses opacity 0 to 1 and translate 0 14px to 0 0, with cubic-bezier(.2,.7,.2,1). The row keeps its centring transform. Independent STEPS.entrance numbers provide 14px, 0.5s and 0.08s; STEPS.reveal remains 0.3s for the arrow nudge. The row's completion event includes the last button's delay, and is the only entrance event that starts the first shine. CSS owns the motion; no camera-frame work was added.

| Size | Row | Back start/end | Next start/end | Back lead | First shine |
| --- | --- | --- | --- | --- | --- |
| 1440x900 | Overview: Set out | 0/500ms | 80/580ms | 80ms | After Set out lands |
| 1440x900 | End: Explore the map | 0/500ms | 80/580ms | 80ms | No first-shine replay |
| 390x844 | Overview: Set out | 0/500ms | 80/580ms | 80ms | After Set out lands |
| 390x844 | End: Explore the map | 0/500ms | 80/580ms | 80ms | No first-shine replay |

The probe uses real hero presses and samples both buttons at each selected display frame through 600ms. Both start transparent 14px down, the arrow leads, both land opaque at rest, and the first shine stays off until Set out lands. The phone bar retains its 300ms fade. Reduced motion normally has no row; its CSS fallback uses a plain fade with no button rise.

At 200ms, a real press on Set out reaches Laurier (P=415) at both sizes. Both readings before that press are opacity 0.711719 and translate 0px 4.03593px. The existing pointer-event behaviour and moving press lock are unchanged.

## N2: the timeline star

STOP_DATES now merges touching or overlapping spans only until the first gap. HMC Connections uses April through August 2018, then advances to Mohawk in January 2019. Its separated summer 2020 bar still targets the same HMC stop. Lennard remains October 2023 through now.

Rest dates below are decimal years, identical across 1440x900 and 390x844.

| Stop | Before | Build |
| --- | --- | --- |
| Laurier | 2017.333333333 | 2017.333333333 |
| HMC Connections | 2019.458333333 | 2018.458333333 |
| Mohawk | 2020.166666667 | 2020.166666667 |
| HMC, again | 2021.833333333 | 2021.833333333 |
| Interkom | 2022.833333333 | 2022.833333333 |
| Lennard | 2025.342922374 | 2025.342922374 |

At both sizes, dateAt has zero decreasing intervals across 100,001 whole-trip samples, compared with 7,909 decreasing intervals before. All six rest dates sit in an authored span and the star's screen x sits in that stop's own bar. For all five other stops, STOP_DATES, the rest date and both date pieces are strictly unchanged. The 2,001 progressForDate/dateAt inverse samples have zero error.

At 1440x900, the native held drag requests 2019.629584304600 and lands at 2019.629584304600. A real press on the 2020 HMC bar lands at HMC Connections, P=684.446926525652.

At 390x844, the native held drag requests 2017.384241712988 and lands at 2017.384241712988. A real press on the 2020 HMC bar lands at HMC Connections, P=684.446926525652.

The frozen drag assertions initially exposed harness coordinate rounding and a phone gesture aimed before the available trip dates. The corrected reader uses delivered native pointer coordinates and a forward phone drag. Only those failed drag cases were rerun. The first isolated rerun needed an absent-entrance guard in the harness; its failed receipts are retained. No product timing was measured.

## S2: sideways cards, round 2

A best natural layout at most 8px above its cap keeps its full height and does not scroll. Larger cards release c-up, restore the button to the bottom row, and cap c-body. The body retains the short-window word/take/picture columns. The full-width c-foot remains outside the scroll box. The name, title, panel colour, tail, shadow and depth use the fixed capped card. Body scroll events select 12px bottom and top fades; the panel and footer have no mask. Resize and reduced-motion release the body cap and scroll classes.

Cells below are gap in px / button placement / scroll range in px. U means under the take line; D means the bottom row. Every positive range is a scrolling card whose bottom row was wholly visible, unfaded and received the native centre press at both ends. Every zero range is unscrolled. Launch hides the Preview only switch; shown keeps it visible.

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

All 48 gaps meet the requested minimum: 12px for scrolling cards, 4px for unscrolled cards. The smallest is Laurier's 6px with the switch shown at 844x331. Mohawk and Interkom at 844x331 launch keep 11px without a scroll box or fade; HMC, again at 740x360 keeps 11px; Preview Lennard at 844x390 keeps 9px.

All 12 scrolling cases reach the end with one real upward touch swipe without changing P. Their name and title stay fixed. At the start only the body's bottom fades; at the end only its top fades. All 24 bottom-row endpoint checks pass, including a real intercepted button-centre press. Real Next presses from the scroll ends continue through the cards and from Lennard to the X. The step-control rectangles match round 1 exactly, and every button retains its 44px layout hit height. The reduced-motion release remains in cardsReduced.

The 844x390 wheel check passes on frozen Preview Lennard. No build card scrolls at 844x390 in either look after the small-overflow rule, so there is no scrolling build case for that viewport's wheel check. stepsCardScroll and all wheel/touch handling in steps.mjs are unchanged.

The complete matrix ran once on v37s1 and once on the build. The normal-card part of the frozen run reads v37w1, as requested. Round 1 fails the new footer/body-fade assertions, with no unrelated baseline failures. Review pictures at 844x331 include every scrolling card at both ends in both looks, plus Mohawk and Interkom.

## Normal card comparisons

All six boxes and PNGs at 1440x900 and 390x844 match v37w1 exactly. Initial desktop picture differences affected Laurier (467 pixels) and Mohawk/Lennard (three pixels each), all by one colour level. Only those three failed comparisons were captured again on both pages with the same off-card pointer and a longer fixed content-frame rest. Their paired box receipts and PNGs are exact. The retry initially compared boxes with the older baseline receipts; the saved matching receipts resolve those three failed comparisons without another browser run. Original captures and outputs are retained under pics/initial and the initial JSON files. No pixel tolerance was added.

| Size | Cards | Box result | PNG result |
| --- | --- | --- | --- |
| 1440x900 | All six | Exact | Byte-identical |
| 390x844 | All six | Exact | Byte-identical |

## Standing checks and limits

The supplied tests26.sh contains 12 runner entries: 11 test files and check.mjs. It ran once before source edits (the clean source whose dist equals v37s1) and once on the build. check.mjs was run by that script, once per version, without an extra successful repetition.

| Entry | Before | Build |
| --- | --- | --- |
| finds | pass | blocked at preserved trip source pin |
| explore | pass | pass |
| steps | pass | pass |
| check | pass | pass |
| comb-r-compass | pass | pass |
| comb-s-raster | pass | pass |
| comb-s-idle | pass | pass |
| comb-t-words | pass | pass |
| comb-t-legend | pass | pass |
| comb-t-ash | pass | pass |
| comb-t-beacon | pass | pass |
| comb-t-spatial | pass | pass |

The finds test stops at its trip.mjs digest: expected 940167655, actual 2236910530. The file-specific rule permits only its data.mjs digest re-pin. I left the trip clause unchanged instead of using the general tools/*-test.mjs allowance to override that narrower restriction. This is the one unfinished verification item. The source audit independently checks the complete trip source outside STOP_DATES, including all six L guards. No assertion was weakened, skipped or disabled.

Re-pinned clause: tools/finds-test.mjs data.mjs source digest 106247647 -> 1282759498, with a 2026-12-07 comment, solely for the new STEPS entrance numbers.

| Delivery | Before gzip KB | Build gzip KB | Old limit | New limit |
| --- | --- | --- | --- | --- |
| Modules and CSS | 256.58 | 257.45 | 256.72 | 257.72 |
| journey-map.html | 369.02 | 369.90 | 369.33 | 370.33 |
| journey-joined.html | 616.72 | 617.58 | 617.17 | 618.17 |

Only the three permitted budget values and one dated explanation changed in check.mjs; each limit rose by exactly 1 KB. Both dist pages were produced only with node tools/pack.mjs && node tools/pack-joined.mjs. No pack tool was changed.

## Scope and evidence

Every existing changed file was copied to start/ before editing; the two new project files are recorded in new-files.txt. The round 1 report is retained byte for byte as the prefix of SIDEWAYS-1206-BUILD.md. All original explanatory full-line and block comments are retained, as are the inline guard/history comments. New source pieces have explanatory comments. Authored additions and reports use ASCII punctuation.

The protected-file audit covers 61 files, including both page templates, hero copy, both pack tools, both briefs, media and dist/media. data.mjs outside the entrance numbers/comment is exact, preserving all Dan's copy and Diploma B. The trip source outside STOP_DATES is exact, preserving glidePrep, glideEval, pathWalk, tripRasters, tripLiveFrame and tripApply. cardsFrame and stepsFrame are exact. The card markup and staging hooks are unchanged. The Preview only | Depth switch keeps its function. No new red colour was introduced.

All browser probes and test jobs ran sequentially with timeouts of at least 900 seconds per test-file job. Disk checks before long jobs stayed at about 11 GB free, above 3 GB. No git, network, install, agents, deletion, /mnt/project-files access or auth-file access was used. S/crit37 and S/codex/sideways1206 were read only. Work stayed within the authorized paths and the 60-minute cap.

Evidence: [N1/N2 frozen](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/notes1207/notes-before.json), [corrected frozen drags](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/notes1207/notes-before-drag.json), [N1/N2 build](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/notes1207/notes-build.json), [S2 frozen](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/notes1207/before-final.json), [S2 build](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/notes1207/build-final.json), [paired normal comparisons](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/notes1207/normal-recompare.json), [baseline standing results](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/notes1207/baseline-standing/summary.txt), [build standing results](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/notes1207/build-standing/summary.txt), [check.mjs output](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/notes1207/build-standing/check.out), [scope audit](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/notes1207/audit.json).

Pictures: [review picture folder](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/notes1207/pics).

## N3: Muninn's reel (follow-up by hand, 2026-12-07)

`o.sheetResize` (findcreatures.mjs) now opens the reel beside the birds on any window wider than a phone that has room for it there: 12 px right of the tree and both birds, its middle level with Muninn's, clamped inside the window and clear of the step buttons. A narrower window opens it above the birds when it clears them by 12 px (was 62 px), otherwise it keeps the old clamp. The phone branch is unchanged. Real presses from the overview (marker, then the ravens), the switch shown, measured on the reel's `.player`:

| Window | 33dd852 | Build |
| --- | --- | --- |
| 1024x768, 1280x720, 1366x768, 1440x900, 1536x864, 1920x950 | right of Muninn, middle 75 to 107 px below his | right of Muninn, middle level with his (within 1 px) |
| 1920x1080, 2560x1440 | above the tree, centred on the screen | right of Muninn, level with him |
| 844x390, 915x412, 740x360 | right of Muninn, middle 24 to 32 px below his | right of Muninn, level with him |
| 700x900, 800x1000 | over Muninn (old clamp) | above the birds |
| 768x1024, 820x1180 | not measured | above the birds |
| 900x700, 700x600 | not measured | over Muninn (old clamp; fits neither beside nor above) |
| 390x844, 412x915 | above the tree | unchanged |

The reel box does not move through four seconds of playing at any size. tools/notes1207-reel-test.mjs checks the same 19 sizes (the phones and the two in-between sizes against a frozen copy of 33dd852). The 12 standing tests pass; sizes 257.61/370.07/617.74 KB.
