# CRIT37-DAN build

2026-12-03. Frozen reference: S/crit37/v37r3/. Runtime edits and packed pages are in the working tree. No git, network, installs, agents or deletions were used.

## Delivered and partial items

- D3: 13 px phone years, brighter unvisited ink, static Paper-mixed visited fills, and 0.10 shrink selected at resize. The full row footprint and the drawn-height means are both reported in D3-brightness.json.
- D5: 4 px non-scaling comet and a paper radial head following the same delayed linear native pass. No new per-frame head writer. The added check reads actual native motion geometry; the pixel stroke threshold was not separately isolated.
- D6: use the final fitted scale and the prescribed local-height floor, without the phone band cap. The frame floor, full X group and timeline gap are measured separately; a failed gap is a partial result, not an acceptance.
- D7: shared card circle and crossed strokes, own-button touch pseudo, first sheet Close, generic Close inside its frame and first in trap order. The hammer header and end heading reserve its corner. Existing initial focus and C7 close path retained.
- D8: 412 px reel moved below the tree, final.pdf and serpent. If a still-visible thought occupies that lower band, the reel retains its old fit under the exception. At 390 px the 205.875 px player needs about 14.21 px more below the tree than the free band allows, so that size remains as before under the explicit exception.
- D9(b): reel text compensated to render at least 9 px at the existing fit; the player and artwork scale floor remain unchanged.
- D10: overview-only coordinates align each name to its column left edge, with middle anchors retained. Stop and Explore coordinates are unchanged.
- D12: one native eastward 104-map-unit sweep of mask and bank, with opacity to zero over the existing 1.2 s lift clock. Lifted drift no longer receives hear/tick transform or lift-opacity writes. Stage and glint timing retained. FINDS.md has a dated note.
- D13: no runtime override. The same-camera before/after values match v37r2. The general `.jm-focus` rule sets `--jm-word: .3`; there is no lift-specific label dimming writer. The focus baseline follows the initial activating press: the real-input path provides no focus camera without that press, so the strictly pre-press focus clause is unverified.

## Left out under the rules

- D4: Whole-envelope cloud prototype cost 0.93 KB; the combined prototype was 249.09 KB against the maximum 247.81 KB. R3 whole-cloud hiding retained.
- D9a: Measured X-line prototype omitted with D4 to respect the shared cap; original two rows retained.
- D15: The sun is gated off in Explore. Its placement/readiness and cssPlace calls live in the protected lag paths; no workaround or runtime change.

The D4 and D9(a) prototypes remain in S/codex/crit37dan/prototype/ for review. They are not delivered or counted as passing.

## Checks

Final independent assertions (blocked items separate):

| Item | Reference pass/fail/blocked | Build pass/fail/blocked |
| --- | --- | --- |
| C5 | 12/0/0 | 12/0/0 |
| D10 | 0/6/0 | 6/0/0 |
| D12 | 0/4/0 | 4/0/0 |
| D13 | 4/0/0 | 4/0/0 |
| D15 | 0/0/1 | 0/0/1 |
| D3 | 0/24/0 | 24/0/0 |
| D5 | 0/12/0 | 12/0/0 |
| D5-fade | 0/12/0 | 12/0/0 |
| D6 | 0/4/0 | 0/4/0 |
| D7 | 0/16/0 | 16/0/0 |
| D8 | 0/4/0 | 2/2/0 |
| D9a | 0/0/1 | 0/0/1 |
| D9b | 0/10/0 | 10/0/0 |

Raw records retain every condition and exception. The final D7 reader uses visible focusables; its earlier query incorrectly counted the hidden generic Close before the real button. Final D7 evidence is in reel-art-before/build.json. D13 is an unchanged clause and passes on the reference by design. A completed run is not a claim that an item passed. D12 ink isolation supplements the initial style reader.

Rerun counts:

```json
{
  "build-C1_2_3_4_6_7-DAN.json": {
    "counts": {
      "C1": {
        "passed": 4,
        "failed": 0,
        "blocked": 0,
        "total": 4
      },
      "C1-control": {
        "passed": 124,
        "failed": 0,
        "blocked": 0,
        "total": 124
      },
      "C1-controls": {
        "passed": 4,
        "failed": 0,
        "blocked": 0,
        "total": 4
      },
      "C2": {
        "passed": 6,
        "failed": 0,
        "blocked": 0,
        "total": 6
      },
      "C3": {
        "passed": 6,
        "failed": 0,
        "blocked": 0,
        "total": 6
      },
      "C4": {
        "passed": 6,
        "failed": 0,
        "blocked": 0,
        "total": 6
      },
      "C6": {
        "passed": 5,
        "failed": 0,
        "blocked": 0,
        "total": 5
      },
      "C7": {
        "passed": 0,
        "failed": 4,
        "blocked": 0,
        "total": 4
      },
      "C7-body": {
        "passed": 4,
        "failed": 0,
        "blocked": 0,
        "total": 4
      }
    },
    "errors": [],
    "present": true,
    "supersededC3PositionPins": {
      "passed": 2,
      "failed": 4,
      "blocked": 0,
      "total": 6
    }
  },
  "build-B1_2_3_4_5_6_7.json": {
    "counts": {
      "B1": {
        "passed": 32,
        "failed": 0,
        "blocked": 0,
        "total": 32
      },
      "B2": {
        "passed": 6,
        "failed": 0,
        "blocked": 0,
        "total": 6
      },
      "B3": {
        "passed": 6,
        "failed": 0,
        "blocked": 0,
        "total": 6
      },
      "B5": {
        "passed": 6,
        "failed": 0,
        "blocked": 0,
        "total": 6
      },
      "B7": {
        "passed": 4,
        "failed": 0,
        "blocked": 0,
        "total": 4
      },
      "B4": {
        "passed": 6,
        "failed": 0,
        "blocked": 0,
        "total": 6
      },
      "B6": {
        "passed": 4,
        "failed": 0,
        "blocked": 0,
        "total": 4
      }
    },
    "errors": [],
    "present": true
  },
  "build-results-5_7_10.json": {
    "counts": {
      "5": {
        "passed": 18,
        "failed": 0,
        "blocked": 0,
        "total": 18
      },
      "7": {
        "passed": 32,
        "failed": 0,
        "blocked": 0,
        "total": 32
      },
      "10": {
        "passed": 8,
        "failed": 0,
        "blocked": 0,
        "total": 8
      }
    },
    "errors": [],
    "present": true,
    "targetedAfterFix": "build-results-7-occupied-band.json"
  }
}
```

B4 oneLine remains false as agreed; D10 replaces its overview-position clause. C3 horizontal-position changes are approved by D10; other C3 clearances remain binding. D7 replaces A7's old outside-own-player Close clause with clearance from every other popup.

## Cross-checks and tests

Rest pixel comparisons, popup comparisons, raw source audit, standing-test summary and budgets are linked below. Unattributed pixel differences and assertion failures remain explicit in the raw files.

```
finds 0
explore 0
steps 1
check 0
comb-r-compass 0
comb-s-raster 0
comb-s-idle 0
comb-t-words 0
comb-t-legend 0
comb-t-ash 0
comb-t-beacon 0
comb-t-spatial 0
done

```

## Budgets and source writes

```json
{
  "runtime": {
    "before": 245.3046875,
    "build": 247.5419921875,
    "limit": 247.55
  },
  "map": {
    "before": 357.9951171875,
    "build": 360.1650390625,
    "limit": 360.17
  },
  "joined": {
    "before": 605.662109375,
    "build": 607.9619140625,
    "limit": 607.97
  }
}
```

The exact protected-function hashes, unchanged-file inventory, preserved comments, and each new write with its triggering event are in [source-audit.json](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37dan/source-audit.json).

## Evidence

[Picture gallery](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37dan/pics/index.html) | [Summary](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37dan/summary.json) | [Rest pixel cross-check](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37dan/picture-cross.json) | [Popup cross-check](/tmp/claude-0/-home-user/86207fb3-ffda-5f53-a729-f4cab4e14e6f/scratchpad/codex/crit37dan/popup-cross.json)

## Detailed results and remaining limits

- Saved native clause comparisons: 8/8; first ink decrease, stage/glint equality to round 3, and round 2 same-camera geometry are in clauses.json. Failed clauses remain in that file.
- D6 412x915x1 journey-map.html: X centre y 657.596, frame/floor error -0.023 px, full group/timeline gap 143.036 px. Side and caption gaps remain valid. The specified floor is delivered; the 120 px condition fails.
- D6 412x915x1 journey-joined.html: X centre y 657.596, frame/floor error -0.023 px, full group/timeline gap 143.036 px. Side and caption gaps remain valid. The specified floor is delivered; the 120 px condition fails.
- D6 390x844x1 journey-map.html: X centre y 594.542, frame/floor error -0.032 px, full group/timeline gap 136.037 px. Side and caption gaps remain valid. The specified floor is delivered; the 120 px condition fails.
- D6 390x844x1 journey-joined.html: X centre y 594.542, frame/floor error -0.032 px, full group/timeline gap 136.037 px. Side and caption gaps remain valid. The specified floor is delivered; the 120 px condition fails.
- D6 footer [412, 915]: peak projected frame-to-frame displacement 31.943 px, round 2 27.830 px. This condition fails. A phone-only pacing change belongs to unwritable steps.mjs/pace.mjs; no global timing change or protected-path workaround was made.
- D6 footer [390, 844]: peak projected frame-to-frame displacement 30.008 px, round 2 26.197 px. This condition fails. A phone-only pacing change belongs to unwritable steps.mjs/pace.mjs; no global timing change or protected-path workaround was made.
- D3 final picture reader: 24/24 full-row-slot luminance/contrast cases. Minimum nominal six-pixel-slot luminance ratio 2.900; minimum actual drawn-height-box mean ratio 1.718. Strict normalized drawn-box pass count 24/24. The strict drawn-box clause passes. The slots measure the intended area increase from less shrink; the drawn-height normalized means are also preserved, rather than presented as the same quantity. Minimum sampled unvisited contrast 3.172:1. End-mask fades are excluded from centre-ink sampling.
- D3 visited fills: the initial strict drawn-box comparison passed 4/24 despite 24/24 fixed-slot passes. The final phone-only gradient mixes its visited brand fills with 65 percent Paper to meet the normalized mean as well, through the existing fill and opacity path; no filter layer or frame writer was added. D3-brightness-pre-fill.json preserves the failed measurement.
- Standing tests: 11/12 exit zero. steps-test.mjs stops at line 190 because its original phone X assertion still requires y <= 0.62 * (height - bar). D6 explicitly removes that band cap. The assertion is preserved under the prohibition on weakening standing checks; no test fixture or runtime constant was changed to evade it. Its remaining assertions therefore did not run in this standing pass.
- D8 retained-thought state at 412 px: every horizontal placement of the 317.45 x 218.25 px player intersects the head, gift/tree and 240 px thought column. Its largest clear vertical interval is about 130.19 px, so that state keeps the old placement. The ordinary thought fade completes before the real flight lands, allowing the lower fit. The test waits the native fade before advancing the ordinary fixed-clock flight; the occupied-thought A7 film deliberately retains it.
- D4: zero retained and zero moved at 915x412, 844x390 and 730x412. The whole-cloud reference policy remains in place. No 90-second D4 acceptance is claimed for an omitted implementation. Extended A5 still runs on the delivered policy.
- D9(a): no new line is delivered; no placement choice is claimed. The original two rows remain. D9(b) is separate and measured.
- D15: the glow/air diagnostic and requested luma/edge films were not performed. The max-zoom Explore state suppresses the sun inside protected depthSky, and its placement/readiness/cssPlace path is protected. Its cause is therefore undetermined; depth.mjs is byte-identical.
- D13: overview and focus values match round 2 after activation. The strict focus-before-any-press clause is unverified: real input enters that camera through an activating press. No test-only camera mutation was used to manufacture that state.
- B4: the first adapted reader accidentally read the title after travelling to the X. The corrected reader saves the title in the overview sample and compares that sample. The original six raw flags are retained in B4-7-resume.log; final verification is build-B4.json. The two-line caption remains explicitly accepted, not rewritten as one line.
- D7 end supplement: the first idle-run fixture did not reach an end card while sheltered by the shields. The corrected game-end-before/build.json readers use real movement into a shield gap, rune keys and Resume when needed to reach the actual end card. Early non-end pictures are excluded from the gallery; the game itself was not modified.
- B6: the initial rerun lacked its copied reference-film inputs and stopped that item with ENOENT. The eight existing reference films were copied without modification; their provenance is B6-reference-provenance.json, and the final rerun is build-B6.json. No runtime change was made for this setup failure.
- C3: the original rerun retains four horizontal-position pin failures caused by D10. The final DAN reader requires the new title-left alignment and preserves the old vertical pin and all four clearance checks. The raw earlier flags remain available.
- C7 named fixtures: 8/24 close cases exercise actual horn popups; the other 16 requested beacon/runestone popup states are absent, as documented in CRIT37-R3-BUILD.md. The beacon plays notes and runestone opens a sheet. Actual-popup BODY-focus return passes 4/4. No new C7 behavior or fixture was created.
- D12 reference failure is lack of eastward motion, not loss of cleared state. Its old bank fades a child while the new bank animates the drift owner; the reference drift-opacity flags alone are not evidence of a painted persistence fault. Painted-ink samples and centroids are retained separately.

- D12 1440x900x1 journey-map.html: bank ink over its original box at 0.3/0.6/1.0 s [121406, 59558, 0]; whole-bank east centroids [776.45, 897.54, 1069.5]; whole-bank ink at 1.3 s 0. Traveller-only flags [False, False, False, False, False, False]; persistence True.
- D12 1440x900x1 journey-joined.html: bank ink over its original box at 0.3/0.6/1.0 s [121119, 67575, 0]; whole-bank east centroids [781.07, 894.51, 1070.02]; whole-bank ink at 1.3 s 0. Traveller-only flags [False, False, False, False, False, False]; persistence True.
- D12 412x915x1 journey-map.html: bank ink over its original box at 0.3/0.6/1.0 s [18341, 9948, 0]; whole-bank east centroids [229.63, 288.28, 370.82]; whole-bank ink at 1.3 s 0. Traveller-only flags [False, False, False, False, False, False]; persistence True.
- D12 412x915x1 journey-joined.html: bank ink over its original box at 0.3/0.6/1.0 s [18341, 9948, 0]; whole-bank east centroids [229.63, 288.28, 370.82]; whole-bank ink at 1.3 s 0. Traveller-only flags [False, False, False, False, False, False]; persistence True.
- D8 occupied thought 412x915x1 journey-map.html press2: retained placement; head gap 0.000 px, file gap 0.000 px. These D8 gaps are exceptions, not passes. A7 popup and drawing clearances remain binding.
- D8 occupied thought 412x915x1 journey-joined.html press2: retained placement; head gap 0.000 px, file gap 0.000 px. These D8 gaps are exceptions, not passes. A7 popup and drawing clearances remain binding.
- Rest capture correction: the initial default-entry matrix flagged 25 pairs. Four flags were the moved D6 world behind the fixed review switch, and four phone overviews include supplemental sky dots whose existing starsSupplySky plan uses the future X camera. Their independently read added-star boxes are now attributed to D6. Nineteen joined pairs were recaptured through the existing ?t=0 static-review entry to remove asynchronous entrance-state differences; the two map-only overview pairs were recaptured for the same sky metadata. No hero source or runtime star path changed. The initial full screenshots and comparison are retained in rest-original/index.html and picture-cross-initial.json; the intermediate comparison is in rest-before-normalization/. Every native actor/input check used the default entry.
- D3 initial 4/24 drawn-box result and its original phone pictures are preserved in D3-pre-fill/index.html. The final before/build D3 check also reads that normalized mean directly from pixels.

- D5 fade reader: the initial test asked for native dash phase > 1.2, but a finished dash animation caps at phase 1. That empty selection was removed. The dedicated fade/before-C5-fade-tail.json and fade/build-C5-fade-tail.json checks use the established eleven-find real-input collector, then set all three native animation timelines to the same position 100 ms beyond the latest end. They require exactly one head, zero head and dash opacity, one iteration and forwards fill. The reference has no head and fails that added check; the final build counts are in the table. The normal native phase/frame matrix remains separate.


## Every rest-picture difference

All coordinates below are device pixels for the difference boxes; attribution regions in picture-cross.json are CSS pixels. Full screenshots remain unmasked in the gallery.

| Size | Page/state | Changed pixels | Difference box | Outside approved regions | Attribution |
| --- | --- | ---: | --- | ---: | --- |
| 412x915x1 | journey-map.html/laurier | 3568 | [16, 825, 300, 857] | 0 | D3 |
| 412x915x1 | journey-map.html/hmc1 | 3568 | [16, 825, 300, 857] | 0 | D3 |
| 412x915x1 | journey-map.html/mohawk | 3568 | [16, 825, 300, 857] | 0 | D3 |
| 412x915x1 | journey-map.html/hmc2 | 3558 | [16, 825, 300, 857] | 0 | D3 |
| 412x915x1 | journey-map.html/interkom | 3558 | [16, 825, 300, 857] | 0 | D3 |
| 412x915x1 | journey-map.html/lennard | 3571 | [16, 822, 300, 862] | 0 | D3 |
| 412x915x1 | journey-map.html/x | 273241 | [0, 0, 412, 857] | 0 | D3, D6 |
| 412x915x1 | journey-map.html/end | 380 | [16, 790, 396, 791] | 0 | D3 |
| 412x915x1 | journey-joined.html/interkom | 3558 | [16, 825, 300, 857] | 0 | D3 |
| 412x915x1 | journey-joined.html/lennard | 3570 | [16, 822, 300, 862] | 0 | D3 |
| 412x915x1 | journey-joined.html/x | 276011 | [0, 0, 412, 857] | 0 | D3, D6 |
| 412x915x1 | journey-joined.html/end | 380 | [16, 790, 396, 791] | 0 | D3 |
| 412x915x1 | journey-map.html/map | 2297 | [16, 105, 365, 857] | 0 | D3, D6 supplied sky |
| 412x915x1 | journey-joined.html/map | 2299 | [16, 105, 378, 857] | 0 | D3, D6 supplied sky |
| 412x915x1 | journey-joined.html/laurier | 3568 | [16, 825, 300, 857] | 0 | D3 |
| 412x915x1 | journey-joined.html/hmc1 | 3568 | [16, 825, 300, 857] | 0 | D3 |
| 412x915x1 | journey-joined.html/mohawk | 3568 | [16, 825, 300, 857] | 0 | D3 |
| 412x915x1 | journey-joined.html/hmc2 | 3558 | [16, 825, 300, 857] | 0 | D3 |
| 390x844x1 | journey-map.html/laurier | 3394 | [16, 754, 278, 786] | 0 | D3 |
| 390x844x1 | journey-map.html/hmc1 | 3395 | [16, 754, 278, 786] | 0 | D3 |
| 390x844x1 | journey-map.html/mohawk | 3395 | [16, 754, 278, 786] | 0 | D3 |
| 390x844x1 | journey-map.html/hmc2 | 3385 | [16, 754, 278, 786] | 0 | D3 |
| 390x844x1 | journey-map.html/interkom | 3383 | [16, 754, 278, 786] | 0 | D3 |
| 390x844x1 | journey-map.html/lennard | 3402 | [16, 754, 278, 792] | 0 | D3 |
| 390x844x1 | journey-map.html/x | 235168 | [0, 0, 390, 786] | 0 | D3, D6 |
| 390x844x1 | journey-map.html/end | 358 | [16, 719, 374, 720] | 0 | D3 |
| 390x844x1 | journey-joined.html/laurier | 3394 | [16, 754, 278, 786] | 0 | D3 |
| 390x844x1 | journey-joined.html/interkom | 3383 | [16, 754, 278, 786] | 0 | D3 |
| 390x844x1 | journey-joined.html/x | 234904 | [0, 0, 390, 786] | 0 | D3, D6 |
| 390x844x1 | journey-joined.html/end | 358 | [16, 719, 374, 720] | 0 | D3 |
| 390x844x1 | journey-map.html/map | 2164 | [16, 52, 345, 786] | 0 | D3, D6 supplied sky |
| 390x844x1 | journey-joined.html/map | 2173 | [16, 54, 345, 786] | 0 | D3, D6 supplied sky |
| 390x844x1 | journey-joined.html/hmc1 | 3395 | [16, 754, 278, 786] | 0 | D3 |
| 390x844x1 | journey-joined.html/mohawk | 3395 | [16, 754, 278, 786] | 0 | D3 |
| 390x844x1 | journey-joined.html/hmc2 | 3385 | [16, 754, 278, 786] | 0 | D3 |
| 390x844x1 | journey-joined.html/lennard | 3404 | [16, 754, 278, 792] | 0 | D3 |
| 915x412x1 | journey-map.html/map | 5392 | [18, 111, 718, 288] | 0 | D10 |
| 915x412x1 | journey-joined.html/map | 5388 | [18, 111, 718, 288] | 0 | D10 |
| 844x390x1 | journey-map.html/map | 5395 | [18, 111, 664, 263] | 0 | D10 |
| 844x390x1 | journey-joined.html/map | 5390 | [18, 111, 664, 263] | 0 | D10 |
| 730x412x1 | journey-map.html/map | 5361 | [18, 111, 577, 288] | 0 | D10 |
| 730x412x1 | journey-joined.html/map | 5357 | [18, 111, 577, 288] | 0 | D10 |

Rest summary: 120 pairs; 78 identical; 42 differing only in approved regions; 0 unresolved. Unresolved pixels remain failures and are not silently masked.

Popup/sheet comparison: {"states": 96, "popupSheetStates": 78, "failures": 0, "errors": []}.

Reel comparison: {"passed": 16, "total": 16, "errors": []}.

D7 final real-input Close reader: 16/16 across the eight fits and both pages; style, own-button hit, first visible focusable, Tab cycle, trusted click, close and focus return are recorded. Its hit pseudo is 46 px before sheet compensation, keeping at least 44 px after fractional layout rounding and the final visible growth phase. Visible circles retain the card size.

The native C1 supplement records 124/124 passing control activations. The three standing source-pin preflights and their failures remain in pin-first/, pin-second/ and pin-check-0.log; no behavior assertion was weakened. The final standing summary is authoritative.

D7 end-card Close supplement: reference 0/16; build 16/16. Card/reel style comparison 88/88. Every actual primary sheet also retains its initial focus and shared circle/glyph palette in popup-cross.json. Source audit: 480/480. Both prescribed pack commands completed; final tools/check.mjs and test-script syntax check exit 0.
