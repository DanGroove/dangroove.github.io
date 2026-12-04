# CRIT37-D8 build

2026-12-04. G1 is confined to findcreatures.mjs and the dated budget lines. G2 changes only the four authorized builder clauses and the runner output/group wiring. No git, installs, network, agents or deletes. All copied references remain unchanged.

## G1 implementation and measurements

The saved candidate was trimmed without changing its behavior. The shortfall is converted to a view-centre offset, sent through the existing focus re-aim, and normalized before a second layout or resize so it is not counted twice. The existing onSheetClose callback handles Close, Escape and the clip ending. No findkit.mjs hook was needed. Per-frame functions are unchanged; layout/open/close are the only new writers. The 0.01 px reserve keeps the timeline clearance above 8 px despite rounding.

The initial 0.08 KB stop is superseded by the authorized 0.40 KB allowance. The current limits use only the required rounded increases: +0.32/+0.29/+0.29 KB.

G1 strict and functional counts (the latter excludes the separately retained console-driver condition):

```json
{
  "reference": {
    "strict": [
      16,
      28
    ],
    "functional": [
      18,
      28
    ],
    "errors": [],
    "warnings": [
      {
        "key": "390x844x1 journey-joined.html rm unchanged",
        "warnings": [
          "[.WebGL-0xedc001be000]GL Driver Message (OpenGL, Performance, GL_CLOSE_PATH_NV, High): GPU stall due to ReadPixels",
          "[.WebGL-0xedc001be000]GL Driver Message (OpenGL, Performance, GL_CLOSE_PATH_NV, High): GPU stall due to ReadPixels (this message will no longer repeat)"
        ]
      },
      {
        "key": "412x915x1 journey-joined.html rm unchanged",
        "warnings": [
          "[.WebGL-0x184404529800]GL Driver Message (OpenGL, Performance, GL_CLOSE_PATH_NV, High): GPU stall due to ReadPixels",
          "[.WebGL-0x184404529800]GL Driver Message (OpenGL, Performance, GL_CLOSE_PATH_NV, High): GPU stall due to ReadPixels (this message will no longer repeat)"
        ]
      }
    ]
  },
  "build": {
    "strict": [
      26,
      28
    ],
    "functional": [
      28,
      28
    ],
    "errors": [],
    "warnings": [
      {
        "key": "390x844x1 journey-joined.html rm unchanged",
        "warnings": [
          "[.WebGL-0x39b4001be000]GL Driver Message (OpenGL, Performance, GL_CLOSE_PATH_NV, High): GPU stall due to ReadPixels",
          "[.WebGL-0x39b4001be000]GL Driver Message (OpenGL, Performance, GL_CLOSE_PATH_NV, High): GPU stall due to ReadPixels (this message will no longer repeat)"
        ]
      },
      {
        "key": "412x915x1 journey-joined.html rm unchanged",
        "warnings": [
          "[.WebGL-0x9040018a000]GL Driver Message (OpenGL, Performance, GL_CLOSE_PATH_NV, High): GPU stall due to ReadPixels",
          "[.WebGL-0x9040018a000]GL Driver Message (OpenGL, Performance, GL_CLOSE_PATH_NV, High): GPU stall due to ReadPixels (this message will no longer repeat)"
        ]
      }
    ]
  }
}
```

All five gap values below are screen px in this order: final.pdf, serpent head, tree, Huginn, Muninn.

| Page at 390x844 | Shortfall | Applied raise | Five gaps | Timeline / go bar | Camera after Close |
| --- | ---: | ---: | --- | --- | --- |
| journey-map.html | 14.211206 | 14.221206 | 385.148087, 262.646172, 8.098816, 60.063690, 88.256409 | 8.010010 / 52.010010 | {"s": 3.0521739130434784, "tx": -1155.5869565217392, "ty": -80.2686956521739, "ax": 195, "ay": 388.24} |
| journey-joined.html | 14.211206 | 14.221206 | 385.424927, 262.646172, 8.098816, 60.191681, 87.985107 | 8.010010 / 52.010010 | {"s": 3.0521739130434784, "tx": -1155.5869565217392, "ty": -80.2686956521739, "ax": 195, "ay": 388.24} |

| v37y at 390x844 | Five gaps | Timeline / go bar |
| --- | --- | --- |
| journey-map.html | 0.000000, 0.000000, 115.145355, 121.459564, 92.943237 | 414.062500 / 458.062500 |
| journey-joined.html | 0.000000, 0.000000, 115.145355, 120.615265, 93.237823 | 414.062500 / 458.062500 |

The same camera is reached after the clip ends and after Escape; Close then reopen gets the same raise. Full action-by-action values remain in build-D8CAM.json. The occupied-thought snapshots pause the existing outgoing native fade at its first visible frame, as the standing raven reader does; the thought remains visible, the old placement stays, and no raise is made. Back with the reel open is compared against v37y. Resize checks allow the native resize event to arrive before advancing the focus swap; only the two initially mis-settled resize cases were repeated. Their first readings remain in build-D8CAM-first.json.

The initial reference trial let the outgoing thought survive while advancing the flight; it was stopped and retained as initial-G1-reference.log. The corrected free-band setup gives the native fade 450 ms before advancing the flight. Clearance thresholds apply to the corrected 390 motion cases; other cases compare the accepted placement rather than requiring a new D8 placement in reduced motion. Original baseline classification is retained in reference-D8CAM-raw.json.

| Unchanged case | Max camera delta vs v37y | Max frame-box delta | Fit / shown type equal |
| --- | ---: | ---: | --- |
| 412x915x1 journey-map.html unchanged | 0.000000 | 0.000000 | True |
| 412x915x1 journey-joined.html unchanged | 0.000000 | 0.000000 | True |
| 1440x900x1 journey-map.html unchanged | 0.000000 | 0.000000 | True |
| 1440x900x1 journey-joined.html unchanged | 0.000000 | 0.000000 | True |
| 844x390x1 journey-map.html unchanged | 0.000000 | 0.000000 | True |
| 844x390x1 journey-joined.html unchanged | 0.000000 | 0.000000 | True |
| 915x412x1 journey-map.html unchanged | 0.000000 | 0.000000 | True |
| 915x412x1 journey-joined.html unchanged | 0.000000 | 0.000000 | True |
| 390x844x1 journey-map.html rm unchanged | 0.000000 | 0.000000 | True |
| 390x844x1 journey-joined.html rm unchanged | 0.000000 | 0.000000 | True |
| 412x915x1 journey-map.html rm unchanged | 0.000000 | 0.000000 | True |
| 412x915x1 journey-joined.html rm unchanged | 0.000000 | 0.000000 | True |
| 1440x900x1 journey-map.html keyboard | 0.000000 | 0.000000 | True |
| 1440x900x1 journey-joined.html keyboard | 0.000000 | 0.000000 | True |

| Information size | Shortfall | Raise | Five gaps |
| --- | ---: | ---: | --- |
| 360x740x1 | 41.801782 | 0.000000 | 0.000000, 0.000000, 86.060730, 91.889191, 65.566559 |
| 375x667x1 | 95.506525 | 0.000000 | 35.530594, 0.000000, 43.103058, 49.174408, 21.754913 |

At 360x740 and 375x667 the shortfall exceeds the 24 px guard, so the existing placement remains. Those informational overlaps are not counted as corrected 390 cases.

Console: there are no page errors. The joined reduced-motion runs retain the same SwiftShader/OpenGL GPU-stall ReadPixels warnings in v37y and the build. Those warning cases remain strict failures; they were not suppressed.

## G2 re-pins

| Clause | Old wording | New wording / decision | Build | v37x |
| --- | --- | --- | ---: | ---: |
| E3 | Rotated rectangle vs full-width flex boxes. | Circle vs text Ranges/photo, >=8 px, inside paper and clear of fold. | [14, 14] | [14, 14] |
| E9 | Phone pieces 16:7. | Motion 3:2; reduced-motion phone document 16:7, also measured by a live mode switch. | [14, 14] | [10, 14] |
| D5 | Stroke plus two stops. | Paper stroke and stops (0,1), (.35,1), (1,0); all path/stroke/fade conditions kept. | [12, 12] | [0, 12] |
| C7 | Popup owner, Escape close, focus return and <=1 px scroll. | Rune sheet and horn popup keep that contract; persistent beacon notes have no dismissal equivalent. | [0, 4] | [0, 4] |

C7 is partial and needs Claude's decision for the eight beacon subcases. No case was deleted. The rune and horn equivalents pass; subcase counts: {"build": [16, 24], "v37x": [16, 24]}. The notes remain visible after Escape. Treating persistent notes as a closed popup would weaken the original assertion, so those cases remain explicitly unresolved.

The full ROUND3, DAN and CONTENT build runs provide the G2 build results once; the same clauses were not executed again in a duplicate build-only run. v37x uses the scoped clauses. Every non-repinned predicate and tolerance remains.

## Rest pictures and builder groups

Rest pairs: 69/72 pixel-equal, with no masks. The gallery contains only the requested open reels and mandatory rest pictures.

```json
{
  "ROUND3": {
    "counts": {
      "C1": [
        4,
        4
      ],
      "C2": [
        6,
        6
      ],
      "C3": [
        6,
        6
      ],
      "C4": [
        6,
        6
      ],
      "C5": [
        12,
        12
      ],
      "C6": [
        5,
        5
      ],
      "C7": [
        0,
        4
      ],
      "C7-body": [
        4,
        4
      ]
    },
    "errors": []
  },
  "DAN": {
    "counts": {
      "D3": [
        24,
        24
      ],
      "D4": [
        6,
        6
      ],
      "D5": [
        12,
        12
      ],
      "C5": [
        12,
        12
      ],
      "D6": [
        0,
        4
      ],
      "D7": [
        16,
        16
      ],
      "D8": [
        4,
        4
      ],
      "D9b": [
        10,
        10
      ],
      "D9a": [
        6,
        6
      ],
      "D10": [
        6,
        6
      ],
      "D12": [
        4,
        4
      ],
      "D13": [
        4,
        4
      ],
      "D15": [
        0,
        1
      ]
    },
    "errors": []
  },
  "CONTENT": {
    "counts": {
      "E8": [
        14,
        14
      ],
      "E7": [
        14,
        14
      ],
      "E9": [
        14,
        14
      ],
      "E0": [
        14,
        14
      ],
      "E2": [
        14,
        14
      ],
      "E3": [
        14,
        14
      ],
      "E5": [
        14,
        14
      ],
      "E6": [
        14,
        14
      ],
      "E1": [
        18,
        18
      ],
      "E10": [
        28,
        28
      ],
      "E4": [
        4,
        4
      ]
    },
    "errors": []
  },
  "SIDEWAYS": {
    "counts": {
      "D4": [
        6,
        6
      ],
      "D9a": [
        6,
        6
      ],
      "2b": [
        4,
        4
      ],
      "2c": [
        14,
        14
      ]
    },
    "errors": []
  },
  "R4": {
    "counts": {
      "F1": [
        60,
        60
      ],
      "F2": [
        36,
        36
      ],
      "F3": [
        8,
        14
      ],
      "F4": [
        8,
        16
      ],
      "F5": [
        10,
        12
      ],
      "F6": [
        4,
        4
      ],
      "F7": [
        0,
        8
      ]
    },
    "errors": []
  }
}
```

Every failure is retained in builder-failures.json. D8 now exercises the camera raise. D5/E3/E9 reflect the authorized new pins. C7 keeps its no-equivalent beacon cases; C7-body remains independent. D6 and D15 retain their accepted limits. The R4 group is otherwise unmodified: any short poster-gap failures reflect the signed candidate-C restoration after my round-4 report, and inherited F4 brightness/F5 RM gesture/F7 scope clauses remain recorded rather than being silently re-pinned in this task.

## Standing tests, size and preservation

Standing test exits: {"finds": 0, "explore": 0, "steps": 0, "check": 0, "comb-r-compass": 0, "comb-s-raster": 0, "comb-s-idle": 0, "comb-t-words": 0, "comb-t-legend": 0, "comb-t-ash": 0, "comb-t-beacon": 0, "comb-t-spatial": 0}. Separate tools/check.mjs output is in check.log.

```json
{
  "measuredKB": [
    251.4892578125,
    364.099609375,
    611.9404296875
  ],
  "limitsKB": [
    251.49,
    364.1,
    611.95
  ],
  "maximumKB": [
    251.57,
    364.21,
    612.06
  ]
}
```

```json
{
  "trimOnly": true,
  "unauthorized": [],
  "missingComments": {},
  "changed": [
    "findcreatures.mjs",
    "dist/journey-map.html",
    "dist/journey-joined.html",
    "tools/crit37-test.mjs",
    "tools/check.mjs"
  ],
  "protected": {
    "findkit.mjs": true,
    "depth.mjs": true,
    "trip.mjs": true,
    "map.css": true,
    "join.css": true,
    "data.mjs": true,
    "cards.mjs": true,
    "findsheets.mjs": true,
    "findall.mjs": true,
    "findwater.mjs": true,
    "steps.mjs": true,
    "main.mjs": true,
    "art.mjs": true,
    "findhorn.mjs": true,
    "findhammer.mjs": true,
    "findhoards.mjs": true,
    "timeline.mjs": true,
    "explore.mjs": true,
    "footer.mjs": true,
    "join.mjs": true,
    "tools/pack.mjs": true,
    "tools/pack-joined.mjs": true
  },
  "mediaHeroUnchanged": true,
  "referenceEqualsV37y": true,
  "ravenTickAndRemainingFunctionsUnchanged": true
}
```

The whole protected trip/depth files, six L-guard sections, lag paths, media, hero copy, Diploma B and review-switch sources are unchanged. The packers alone generated the two dist pages.

[Picture gallery](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37z/pics/index.html).

## Comparison with the round-4 report

```json
[
  {
    "group": "DAN",
    "item": "D5",
    "round4": [
      0,
      12
    ],
    "now": [
      12,
      12
    ]
  },
  {
    "group": "DAN",
    "item": "D8",
    "round4": [
      2,
      4
    ],
    "now": [
      4,
      4
    ]
  },
  {
    "group": "CONTENT",
    "item": "E9",
    "round4": [
      10,
      14
    ],
    "now": [
      14,
      14
    ]
  },
  {
    "group": "CONTENT",
    "item": "E3",
    "round4": [
      0,
      14
    ],
    "now": [
      14,
      14
    ]
  },
  {
    "group": "R4",
    "item": "F3",
    "round4": [
      14,
      14
    ],
    "now": [
      8,
      14
    ]
  }
]
```

D5, E3 and E9 change because of the authorized G2 pins. D8 changes because of G1. F3 retains the checker that measures REWARD to the paper bottom, while Claude restored signed candidate C and its padding-edge measure after round 4; this task cannot re-pin F3. All other builder changes, if present, remain failures in builder-failures.json.

E3 does not reject v37x: the old stamp also clears the text, photo and fold under the specified circle measure. Thus the requested missing-F3 guard is not achieved by this re-pin. E3 does not assert the stack spacing or title-to-Close reserve that F3 changed. Adding those would go beyond the specified stamp-measure replacement; the passing reference result is retained rather than forcing a failure with an unrelated condition.

The first E9 document selector found four external media wrappers but missed the embedded HMC report image while requiring five pieces. It now measures each of the five figures through its frame or direct image. The ratio tolerance is unchanged; only the four failed phone cases were repeated. Their first results remain in build-CONTENT-first.json.

The first DAN run omitted four frozen D13 comparison files when copying the runner resources. The original native observations were saved, then compared against the actual read-only round-4 baseline files copied into this run folder. No page state or tolerance changed, and no browser case was repeated for that resource omission. The first result remains in build-Dall-before-baselines.json.

The complete requested serial suite exceeded the one-hour aim. No extra pictures or runtime fixes were added during verification.

The first SIDEWAYS run was 29/30. Its 390x844 map case passed coastline (4.630095 px, limit 4) and trail (4.150045 px, limit 4), but read the old-width beacon position after resize (561.792297 versus 561.605825; limit 0.05 px). The native resize event had arrived after the fixed-clock advance. Only that case was repeated after allowing the event to arrive before advancing; no condition or tolerance changed. build-SIDEWAYS-first.json retains the first observation. The beacon runtime sources remain unchanged.

Minimum E3 circle-to-text/photo gap in recorded cases: {"build": 8.533750000000001, "v37x": 26.73039417915447} px. Both exceed the unchanged 8 px requirement.

## Strict rest-picture differences

69/72 pairs are pixel-equal. The three failures below have zero camera delta. Their pixels lie in the overview ash drawing and the short-landscape go-button outline. The cause of the raster differences is not proved. No pixels were masked or rounded away, no runtime correction was made, and no extra pictures were taken.

| Size / page / state | Changed pixels | Difference box | Maximum channel delta | Pictures |
| --- | ---: | --- | ---: | --- |
| 1440x900x1 / journey-map.html / map | 26 | (713, 255, 720, 263) | 15 | [v37y](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37z/pics/A0-rest-map-map-1440x900x1-reference.png) / [build](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37z/pics/A0-rest-map-map-1440x900x1-build.png) |
| 844x390x1 / journey-joined.html / hmc2 | 2 | (331, 323, 334, 324) | 3 | [v37y](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37z/pics/A0-rest-hmc2-joined-844x390x1-reference.png) / [build](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37z/pics/A0-rest-hmc2-joined-844x390x1-build.png) |
| 844x390x1 / journey-joined.html / x | 2 | (331, 323, 334, 324) | 3 | [v37y](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37z/pics/A0-rest-x-joined-844x390x1-reference.png) / [build](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37z/pics/A0-rest-x-joined-844x390x1-build.png) |

## Claude's hand review (2026-12-04, 20:15-20:40Z)

Real taps in touch contexts (mouse clicks at 1440x900), the page's own clock, each case on this build and on v37y in the same session, one run at a time. The reel was opened by tapping the ravens' marker, then the ravens, until Muninn brought it (two taps each time; one in reduced motion), and read 800 ms after it opened. Probe: S/review37z/reel.cjs; results: S/review37z/log.txt; pictures: S/review37z/ev/.

| Case | v37y | This build |
| --- | --- | --- |
| 390x844 map, open | reel 45.3,128.1 to 344.7,333.9; over "final.pdf" by 36.6 px and the serpent's head by 141.3 px | camera raised 14.22 px (cam ty and the tree alike); reel 45.3,534.1 to 344.7,740.0; gaps: "final.pdf" 384.0, head 262.7, tree 8.1, Huginn 60.0, Muninn 88.0; timeline 8.01, go bar 52.0; inside the screen; focus on the reel's Close |
| 390x844 joined, open | as the map page | as the map page ("final.pdf" 385.1) |
| Close by tap, then reopen (both pages) | camera back, focus #f-ravens | camera back to 0.00 px (tx, ty, s), focus #f-ravens; the reopen gives the same placement and the same 14.22 px raise, and its close returns to 0.00 again |
| Escape (map) | camera back, focus #f-ravens | camera back to 0.00 px, focus #f-ravens |
| Clip's end (map) | camera back, focus #f-ravens | camera back to 0.00 px, focus #f-ravens |
| Back with the reel open (joined) | next view camera (16, 100.5, 0.6), focus on Back | identical |
| 412x915, both pages | reel 47.3,589.6 to 364.7,807.8, no raise | identical frame and camera |
| 360x740 map (information) | old placement, over "final.pdf" 12.9 px and the head 124.2 px | identical (shortfall above 24 px, no raise) |
| 375x667 map (information) | old placement, over the head 83.4 px | identical (no raise) |
| 1440x900 mouse, 844x390 touch, reduced motion 390x844 | | identical frame and camera |
| Console errors or warnings | none | none |

The occupied band cannot be reached with real taps at 390x844: Huginn's thought opens above the tree, outside the reel's band. The builder's held-fade case covers it (old placement, no raise).

Code review: the raise is written only when the reel opens, on a resize while it is open (findSheetBars runs on open, close and resize, never per frame), and when it closes (onSheetClose runs at the end of the close). None of it can run at rest, so the three rest-picture differences above are raster noise: 26 pixels of the ash's antialiasing in the 1440 overview (largest channel step 15) and two pixels of the go button's outline at 844x390 (steps of 3 and 1). One edge, noted and not changed: a brand-new open within the 0.6 s return swap after a close would measure the tree mid-swap; real input cannot reach it, because a new reel needs a raven's flight of several seconds. A reopen during the 0.2 s close is measured correctly (the lift is still set then).

The dist pages match a fresh pack of the source. The 12 standing tests and check.mjs passed at 20:08Z, after the last source change (18:09Z).

### C7: Claude's decision on the beacon's eight subcases

C7 guards round 3's I9: Escape must never leave focus on the body, and must not move the scroll. Since content E2 the beacon opens no popup; its notes stay on the map. So its subcases now assert the same intent of the current design: the notes are showing before and after Escape, no popup or sheet is open, the scroll moves 1 px or less, and focus stays on #f-beacon in reduced motion or moves to the trail's Back as the find is released in motion (stepsRelease's documented return). No case was removed and no tolerance changed; the rune (sheet) and horn (popup) cases are as Codex re-pinned them. Run on this build (ROUND3=1 CITEMS=7, output S/review37z/c7/): C7 4/4 (24/24 subcases), C7-body 4/4, no errors.

E3 passes on v37x too because v37x's stamp already clears everything under the circle measure: the rotated-rectangle measure was what failed on a correct build. The clause still guards the 8 px clearance.
