# Work page, part 3

Status: Part 3d partial; C2 motion retained and stall fix unfixed. Final checks and omissions are listed below.
This is a static prototype.
Part 2's report is preserved unchanged as BUILD-p2.md. No git, install, deploy or
publish commands were run. Only local HTTP servers were used. All helper sources,
logs and artifacts explicitly created for this run are under
/home/user/work-build/runs/p3/ (P below). Early browser baselines ran before
TMPDIR was set; Playwright may have used its default /tmp for browser profiles.
All later runs set TMPDIR to P/tmp. This is a run-rule deviation, not a check pass.

## Changes

- src/core.js: shared stepper font measurement and a cached per-width answer.
  Enumerates the data's actual Head, Next, final-stop and opened-piece labels.
  Tests 14, 13, then 12 px with a batched layout read per font. A ResizeObserver
  reuses the cache; resize planning synchronizes the font before copying the chart.
  One boolean, sharedStepperLabel, disables the font-size change.
- css/base.css: three isolated blocks set the round Back's size, arrow hover
  translate and pressed scale. Each block can be removed independently. The
  reduced-motion and hover media queries disable the corresponding movement.
- src/winds.js: planned label timing, interrupted road steps, velocity carry,
  per-card ghost and safety schedules, and cooperative resize layout. Resting
  layouts and content data are unchanged. Pill geometry measurements undo its
  independent pressed scale, keeping the star and road endpoint stable on press.
- dist/: repacked with tools/pack.mjs and the existing reviewed preview media.
  No media was re-encoded or replaced.
- BUILD.md and BUILD-p2.md: this report and the unchanged prior report.

## Items, in the required work order

3.7, shared step control. P/p3-stepper.mjs first caught part 2's 12 px type,
44 px round Back, and absent hover/press movement. All 130 reachable label states
per size are exercised with real inputs, including 61 opened pieces. The
implementation picks one size per viewport and preserves the recorded pill
width, gap, bottom offset and keyboard focus ring. Four independent switches
are the font boolean and the three final CSS blocks.

3.6, resize. Baseline loaf-rs found a 101 ms task in the 3440x1300 again window.
The 1440x900 hold-0 remount probe reproduced the transient cross-back failure:
2 frames, worst 218.9 px. The viewport's CSS changed chart offsets before the
ResizeObserver's queued frame recomputed the chart; old chart coordinates were
painted at the new offset. Subsequent resizes now retain the prior seated chart,
plan in an isolated copy in 6 ms pieces, and commit geometry to the original
nodes together. Pure placement search yields every 64 candidates. The original
media nodes survive. Initial seating stays synchronous. Size deduplication
prevents ResizeObserver from canceling a continuation it then refuses to replace.
The targeted corrected remount probe has FAILS 0; targeted 3440 resize/again
windows have no task above 50 ms. Full repetitions are reported below.

3.1, pill label. The required three baseline chains each had 21 frames under .1.
The label now fades on its own 192 ms clock, switches at .04 after a <=.05
frame, and fades in immediately. A target that brings back the current text
reverses the fade from the current value. Corrected targeted chains have a
longest run of 3 frames below .1 at all three sizes. Existing crossroads/return/native-step handoffs
still change text at opacity 1: the existing chain verdict reports
that inherited tag. PART3 also requires a from-rest turn to keep its frames
and permits only 3.2/3.3 opacity changes there. I preserved that constraint, including the original .4/.6 label schedule
on a road-to-road turn from rest (which can leave the label below .1 for
16 frames), and have not claimed the from-rest text handoff satisfies 3.1; this remains a
question for review. Native steps from rest also retain the existing immediate
label update in words(); the old turn-only text-change verdict does not judge
that update. I have not claimed those updates obey the <=.05 text rule.

3.4, interrupted steps. Part 2's named phone chain had 7 empty frames against
single-step 0 (its held count was already 0, unlike the older preview's 7).
A new step during a step captures the current pose and composed alphas, then
uses the retarget planner, a 450 ms minimum and immediate crossfade. Native
steps from rest retain their original motion. Pill, round Back, Enter, keys,
wheel and a swipe during motion use the shared route. A swipe during an active
step keeps that step running until release, then retargets from the current
screen. Targeted corrected phone chains have 0 empty frames, at most 1 held,
fades <=.089, and the star on the same ring as a fresh target.

3.5, carried speed. The baseline reader caught zero first-frame displacement
against 2.7-23.6 px before forward inputs at all three targeted sizes.
Retargeting records the painted compass velocity. If its dot product with the
new path's tangent is non-negative, the first frame extrapolates that velocity
before planning. A monotone curve starts with that derivative. Rotation carries
only when translation carries and its angular sense continues. Reversals hold
the allowed first frame and restart from rest. Duration measures the actual
carried and corrected paths. A detached start pose prevents live interpolation
from changing its own start. Targeted final speed and own chain verdicts pass;
carried held counts are 0, reversal held counts 1.

3.2, arriving ghosts. Baseline readers caught 160 violating chains in the
full matrix, including 41-45 frames in the named wide example. A cached numeric
path sample finds an arrival's last obstruction to the inner line, heading,
compass words and earlier arrivals. Safe schedules wait at <=.05 and fade
monotonically. When a measured B and clearance conflict, one or more faint hints are
allowed earlier; final frame intervals are indexed below. The earlier 13/1
frame counts in the named wide development check are superseded by the final
schedule, which starts B-priority hints earlier to survive a later interruption.

This item is incomplete. Some from-rest paths leave too little fade time in
the current planner while T must remain unchanged; they retain the prior
envelope and are recorded as conflicts. Interrupted crossroads moves without
a measured single-road reference also retain the prior envelope when a strict
wait risks the minimum empty-run budget. That fallback is explicitly marked
in data-motion-notes and is an unresolved ghost-rule failure, not a pass or an
accepted B-priority exception. A final safeguard also retains the prior envelope on an interrupted turn
when the scheduled waits would exceed its measured empty-run bound, including
a later input that inherits a partly empty board. This general fallback is
an unresolved 3.2 failure, not a B-priority exception. The exact previously
failing 768x1024 chain now has 5 empty frames against B 13. Interrupted turns
with a measured reference may lengthen to leave the full fade after the last obstruction. The model and
corrected paths are checked again at that T. A learned B is carried into a
return instead of being discarded.

3.3, inside line and controls. Corrected fresh-target references first found
4 staying-card cases and 5 control cases in part 2. The planner caps a staying
card at .095 along unsafe path intervals, with 192 ms distance ramps. Text
uses composed opacity, so a parent fade cannot cause an excessive text fade.
Early/late crossings or short blinks use box-derived path corrections. The
route stays on a fixed side of the occupied control strip while bright;
interpolating two opposite safe boxes was not sufficient between samples.
Middle sections dim and release the correction while faint, avoiding the
bright clumps seen in an initial film. The travelling name is untouched.
Ring/star seats stay fixed; the spur endpoint follows its corrected card.
Ring and spur opacity keep their original schedules; only the named card
object, words and year receive the new caps. The corrected spur retains the
original minimum .25 px stub so it never acquires a zero box.
Targeted development stay/under readers were zero, with c/c2, fades and end passing.
An additional matrix fault came from a card already outside when a new
input made it a staying card. A cheap correction from its current box now
seats that first frame when the move fits a 56 px margin for the c/c2 budget;
the following plan starts from the corrected box. Compass velocity and the
travelling name are untouched. Larger initial corrections are not forced.
The exact failing chain now has stay/under 0 and its own verdict passes.
Every observed corrected path and its frame range is indexed below when
that artifact was generated; this includes cases where 3.3's path fallback changes a from-rest path.
That fallback conflicts with the blanket from-rest path-preservation sentence;
I used the specific 3.3 fallback and report the changed cells plainly.

## Verification

P/out/commands.txt contains the exact commands, printed with actual date -u
at invocation. P/out/exits.tsv contains every command's exit status. Exit 0
alone is not a gate pass; printed FAIL tags are included in the results below.
P/progress.md contains dated implementation and check milestones.

The expanded commands and exit statuses are in [commands.txt](/home/user/work-build/runs/p3/out/commands.txt)
and [exits.tsv](/home/user/work-build/runs/p3/out/exits.tsv). All commands use the
existing local servers. The stage scripts below contain the complete argument
lists and size matrices; no gate source was edited.

| Check | Command entry point | Result and part 2 comparison |
| --- | --- | --- |
| 1 | `bash P/run-check1-2.sh`, first four commands | Basics FAILS 0; 1,246 strings, 41 jobs, 61 parts and 202 dimensions unchanged; JS syntax passes; all 206 media SHA256 hashes equal the reviewed preview. |
| 2 | `bash P/run-check1-2.sh`, gate and sweep commands; corrected turn commands at the start of `P/run-check3.sh` | All layout sizes, input and 61 opened pieces at each of four sizes pass. The crossroads sweep retains part 2's 1260x1000 A1 form failure (side marks stacked although a row fits). The phone sweep retains the two part-2 320x568 C2 pill tags. Turn results and every changed cell are detailed below. |
| 3 | `bash P/run-check3.sh`, then `bash P/run-final-check3.sh` after fixes | Incomplete; unique own-verdict chains (count, failures): {'8795': (209, 14), '8791': (20, 0)}. E: 7 logs, 5 finished commands. Reader totals are below. |
| 4 | `bash P/run-check4.sh` | Finished; unique own-verdict chains (count, failures): {'8795': (52, 6), '8791': (52, 0)}. 2 logs, 2 finished commands. |
| 5 | `bash P/final-quiet-subset.sh`, press/back loops (full plan: P/run-check5-6-quiet.sh) | Partial; 2 logs, 2 finished commands press, 2 logs, 2 finished commands back, 0 logs, 0 finished commands mid. Median comparisons below. |
| 6 | `bash P/final-quiet-subset.sh`, final LoAF loop (unrun full plans: P/run-check5-6-quiet.sh and P/run-check6-rest.sh) | Partial; 2 logs, 2 finished commands LoAF (10 required), 0 logs, 0 finished commands idle (10 required), 0 logs, 0 finished commands profiler (2 required), 0 logs, 0 finished commands cross-return groups, 0 logs, 0 finished commands remount (40 required). |
| 7 | `bash P/run-check7-9.sh`, first-second stages and loads | Not run; 0 logs, 0 finished commands first-second stages, 0 logs, 0 finished commands five-load cells. |
| 8 | `bash P/run-check7-9.sh`, focus/history | Not run; 0 logs, 0 finished commands focus cells; history not run. |
| 9 | `bash P/run-check7-9.sh`, stepper/low-height sweep | Not run on the final build; stepper not run; low sweep: cross not run, Print not run. |
| 10 | `bash P/run-check10.sh` | Required film matrix not run; 0 paired sheets (10 required). The two earlier targeted hybrid sheets were inspected. |
| 11 | `bash P/run-check11.sh` | Not run; 0 crops (6 required). |

Check 2's initial runs found new B1 b failures: zero-box spurs, fixed before
the corrected pack. These gate runs preceded the final chained-motion fixes and were not
rerun on the last pack. The corrected stepped run prints FAILS 9, consisting of
5 `name over` and 4 `name over fading` cell tags, against a fresh part-2
FAILS 10 (4 and 6 respectively). It has no B1 b tag. The corrected real-time
run prints FAILS 14, including 6 `B1 c over two frames` cells and travelling-name
overlap tags. These are failures, not a clean gate. The comparison uses both
the saved part-2 results and a fresh part-2 stepped run because overlap tags
move between `shown` and `fading` with a frame's phase.

Every changed summary cell and every raw changed class/road/part is in
[turn-changed-cells-corrected.txt](/home/user/work-build/runs/p3/out/turn-changed-cells-corrected.txt).
All 16 raw cells include the expected stepper geometry/type differences.
The raw comparison also exposes the specific 3.3 path corrections and one-frame
sampling differences; it does not claim that only opacity changed. The
summary differences are reproduced in the appendix below. The maximum
corrected stepped c/c2 remains within 120 px.

[gate-failure-audit.txt](/home/user/work-build/runs/p3/out/gate-failure-audit.txt)
contains every initial and corrected gate failure with its matching part-2
cell/tag and message, including any new cell/tag. It compares the full
crossroads sweep rather than assuming matching group partitions.

The phone sweep's inherited C2 pill cases are Video -1 and Motion -1 at
320x568: "Next: Toronto's Notable Building Series", 112x42 in a 112x41 text
box. The reviewed phone pill width and minimum 12 px size leave that case
unresolved. The requested new stepper matrix starts at 360 px; no words were
shortened to hide the 320 px tags.

## Development checks and corrections

The baseline commands are the same helper invocations with port 8795 and the
baseline output paths listed here. Each new check caught its intended fault
before the corresponding implementation changed. Targeted corrected values
are development checkpoints, not substitutes for the final matrix. The final
pack additionally preserves the original non-chained label schedule; final
check 3/4 data takes precedence over earlier development measurements. Earlier unsuccessful probes
are retained as logs; [development-audit.txt](/home/user/work-build/runs/p3/development-audit.txt)
records the probe faults, failed implementations and fixes. Initial failed
outputs have not been described as passes.

| Item | Baseline evidence | Targeted corrected evidence |
| --- | --- | --- |
| 3.7 | `node P/p3-stepper.mjs http://127.0.0.1:8795/open-me.html P/out/stepper-p2-fixed.json`; all seven sizes fail shared-control checks, FAILS 892 | P/out/stepper-p3-initial.json has every label fit and round size correct. Its first pointer assertions wrongly expected horizontal phone arrows. Offline correction of that expectation gives FAILS 0 from the recorded real-pointer reads (P/out/stepper-initial-corrected-reading.txt); this is not a new final-build browser run. Check 9 states whether that ran. |
| 3.6 | `node G/r4/loaf-rs.mjs http://127.0.0.1:8795/open-me.html p2 --sizes 1440x900,1920x950,2560x1300,3440x1300`; maxima 52/80/79/101 ms, last exceeds 100 | P/out/resize-p3-fixed-loaf.txt: at 3440, no resize/again task above 50; idle pieces <=24. Full repetitions are check 6. |
| 3.6 transient | `node G/p1-probe-remount.mjs http://127.0.0.1:8795/open-me.html P/out/remount-baseline-5 1440x900 0 --frames`; cross-back fails 2 frames, 218.9 px | P/out/remount-p3-fixed.txt FAILS 0, no empty/pile; full 40 are check 6. |
| 3.1 | `bash P/run-chain.sh 8795 SIZE Screen label-baseline 'sign:Screen,word:Video@f10,esc@f10,sign:Print@f10'`, at 1440x900, 412x730, 2560x1300; `python3 P/p3-label.py ...`; all 21 under-.1 frames | P/out/label-fixed-reader.txt: 3 at all three sizes, FAILS 0. |
| 3.4 | P/out/steps-baseline-reader.txt: named phone chain 7 empty frames versus single-step 0 | P/out/steps-fixed-reader.txt: four targeted chains 0 empty, held <=1; own verdict and end pass. |
| 3.5 | P/out/speed-baseline-reader.txt: all three forward chains fail, old displacement 2.7-23.6 px then first 0 | P/out/speed-fixed-reader.txt: six chains pass, carried held 0, reversal held 1. Final matrix reader also checks angular carry and uses the stronger zero-first-displacement test on reversal. |
| 3.2 | P/out/ghost-baseline-reader-with-subtitle.txt catches named road/return faults | Earlier development reader P/out/ghost-final-reader-with-subtitle.txt reported 13/1 B-priority frames; superseded by the indexed partial-matrix intervals below. Not a final pass. |
| 3.3 | P/out/safety-confirm-stay-8795.txt FAILS 4 and safety-confirm-under-8795.txt FAILS 5, using fresh target references | Targeted development staying/control readers are 0; final matrix, path intervals and films are reported with checks 3/4/10. |

## Questions and limits

- From-rest label handoffs: 3.1 says text changes only at <=.05, while the
  blanket rule preserves from-rest frames and allows only 3.2/3.3 opacity
  changes. Existing from-rest handoffs remain immediate and print their
  inherited text-change tag. Road-to-road turns from rest retain the original .4/.6 label schedule
  (including inherited 16-frame waits). Native steps from rest also retain
  their immediate label update; the old
  turn-only text-change verdict does not judge it. This piece is left
  unresolved for review.
- 3.3 explicitly allows a box-derived path correction for early/late/blink
  cases; the blanket rule and stepped-turn check permit only opacity changes
  from rest. The specific fallback was applied, and all visible path cases
  and changed cells are disclosed rather than called identical.
- The stepper changes necessarily alter label and round-Back boxes, while
  the stepped-turn and cross-return wording allows only opacity differences.
  Those literal equality requirements conflict with 3.7; changed boxes are
  disclosed, not filtered out of the raw comparison.
- B wins over ghost clearance in the named wide cases. Ghost-only failures
  for those precise frames are exceptions under 3.2, not zero results.
- No real-original media replacement, header/case-study linking, YouTube
  playback change, word change, publishing or deployment was attempted.

Development baseline command details (P and G as defined above):

```
bash P/run-chain.sh 8795 412x730 Screen steps-baseline 'go,down;go,down,pill@f12,down@f12'
python3 P/p3-steps.py P/out/steps-baseline-8795/*.json
# Speed: each SIZE in 1440x900,412x730,2560x1300
bash P/run-chain.sh 8795 SIZE Screen speed-baseline 'sign:Screen,word:Video@f10,word:Motion@f20;sign:Screen,esc@50'
python3 P/p3-speed.py P/out/speed-baseline-8795/*.json
# Ghost: each SIZE in 2560x1300,3440x1300
bash P/run-chain.sh 8795 SIZE Screen ghost-baseline 'go,down,down@f28,down@f28;go,esc'
python3 P/p3-ghost.py P/out/ghost-baseline-8795/*.json
# Staying/control: fresh target references, before the 3.3 edit
bash P/run-chain.sh 8795 1024x768 Screen safety-confirm 'go,word:Video,word:Motion@f34;sign:Print'
bash P/run-chain.sh 8795 1440x900 Screen safety-confirm 'go,esc'
bash P/run-chain.sh 8795 2560x1300 Screen safety-confirm 'go,esc;go,word:Video,word:Motion@f34'
bash P/run-chain.sh 8795 412x730 Screen safety-confirm 'sign:Screen,esc@50'
python3 P/p3-stay.py P/out/safety-confirm-8795/*.json
python3 P/p3-under.py P/out/safety-confirm-8795/*.json
```

Final-pack angular boundary check: `bash P/angular-boundary.sh`, with
`sign:Screen,word:Print@75` at 1440x900, part 2 first. Part 2's centre moved
0 after 11.239 px and angle 0 after -3.8794 degrees, with held 1. The final
pack moved 11.231 px and -3.8793 degrees on the first frame, held 0; own
verdict/end pass. [Current reader](/home/user/work-build/runs/p3/out/angular-boundary-reader-8791.txt),
[part 2 reader](/home/user/work-build/runs/p3/out/angular-boundary-reader-8795.txt).

The steps reader was later strengthened to compare each size/road with a
measured single step, rather than assuming a phone bound of zero. The speed
reader was later strengthened to check carried held count and angular speed.
These changes and the heading-subtitle addition run on part 2 first in the
full matrix. All checks use real inputs; page evaluations only read state.
The endpoint-reference cache is keyed by the packed source hash and viewport;
its states are first reached through the original real-input route. This
reuses reference values, not the chain's observed frames or verdict.


Final matrix corrections and remaining gaps:

`bash P/matrix-fix-targets.sh` first showed that the initial return-B fix was
insufficient. `bash P/matrix-fix2-targets.sh` then reran five exact chains on
the last pack. All five own verdicts pass; label, speed, stay and under readers
print FAILS 0, and overlap prints ENVELOPE 0 and FADES BACK 0. Ghost prints
FAILS 2 and is not claimed as solved. Logs are P/out/matrix-fixed2-8791/ and
P/out/matrix-fix2-*-reader.txt. The prior broad final-build run is preserved in
[P/out/matrix-v1/](/home/user/work-build/runs/p3/out/matrix-v1), with its
[failure comparison](/home/user/work-build/runs/p3/out/matrix-v1-failure-comparison.txt).
Its results are not substituted for final-build repetitions.

The staying failure was `sign:R,esc@30,sign:R@30` on Print at 1440x900:
Screen#3 was already outside at the first held frame. The current-box correction
removes that frame; the subsequent plan begins at its corrected box. The B
failure was `go,down,down@15,esc@30` at 1920x950: 23 empty frames against 13.
After carrying the reference into returns and starting the one-card hint
earlier, its exact rerun passes. The phone label chain also regressed to 24
empty frames under strict waits; preserving the prior envelope when no
reference has been measured removes that B regression, while leaving 3.2
explicitly incomplete in that case.

Final hand-back correction:

The final partial E matrix found a new 3 px B1(e) hand-back jump on Print,
including esc10/25/50/75/90 at 1920x950 and 2560x1300. Part 2 has no E
failure. A read-only trace showed the saved sign had an explicit inline
translate:none, while the retarget endpoint applied a -3 px hover lift.
The endpoint now respects that saved inline value; a genuinely CSS-controlled
sign still uses its hover lift. Failed logs are P/out/handoff-corrected-*.txt
and the partial P/out/chains/e-8791-*.txt. A prior attempted measurement fix
also introduced ReferenceError: signBase is not defined in idle prepareTurn;
that was removed before the endpoint fix. P/out/handoff-*.txt preserves it.
The final focused rerun uses the unchanged gate/r4/e-check.mjs, at 1440x900,
1920x950 and 2560x1300, Print plain/esc10/esc25/esc50. Each prints FAILS 0;
logs are P/out/handoff-final-*.txt. This is 12 focused cases, not a completed
five-size E matrix. The broad partial dumps and gate turn comparisons were
captured before this final hand-back change and are not final-build reruns.

The exact final hand-back commands, earlier failed variants, and all other
commands are in P/out/commands.txt. These final focused passes do not replace
the failed partial E matrix in the failure comparison.

Final static rerun after the last pack: P/out/final-basics.txt FAILS 0;
P/out/final-data.txt FAILS 0 (1246 strings, 41 jobs, 61 parts, 202 dimensions);
P/out/final-syntax.txt exit 0; P/out/final-assets.txt 206 files, FAILS 0.
BUILD-p2.md SHA-256 remains
7c89d2e5c3170f38fba16f6eb1bc8bfdbbabb408b719ab7f9c6a95811d2e6d23.

Partial-dump reader failures on the latest broad subset (before the final
hand-back fix): ENVELOPE 0, FADES BACK 1. The fade-back is on
`sign:R,esc@30,sign:R@30`, Screen at 2560x1300: Screen#3 card text .99 to .96
at f+83. Label FAILS 1: `go,word:Video,word:Motion@60`, Screen at 3440x1300,
27 frames below .1. Ghost FAILS 6 on this subset; its per-input ranges are
indexed below. Stay/under FAILS 0 on this subset. Steps FAILS 2 because this
partial subset lacks measured single-step references at 2560x1300; those
lines are missing evidence, not measured motion failures or passes. The
quick-step check separately collects one-step references at its required sizes.
These results leave the envelope/fade-back and universal label requirements
unsatisfied. The exact failed lines and current subset results are in
P/out/chains/{overlap,label,ghost,stay,under,steps,speed}-8791.txt.

[All printed failure lines](/home/user/work-build/runs/p3/out/all-check-failures.txt)
indexes the retained development and check logs, including initial attempts,
helper runtime/shell errors and interrupted runs. Unpaired development errors
have no established part-2 match; they are not called inherited. Earlier
speed-carry attempts had excessive moves caused by a live/from-pose alias;
the detached snapshot fixed the targeted reruns. Initial safety attempts
changed ring/spur opacity and introduced zero spur boxes; independent original
schedules and a minimum stub corrected that regression. Earlier ghost attempts
broke B and prompted the reported fallback. These failure logs remain evidence.

Development shared-stepper choices (recorded before later motion fixes; not a final check-9 rerun):

- 360x640: 12 px, 130 label states, minimum arrow gap 8.34 px; clipped labels 0.
- 390x844: 14 px, 130 label states, minimum arrow gap 8.17 px; clipped labels 0.
- 412x730: 14 px, 130 label states, minimum arrow gap 9.09 px; clipped labels 0.
- 844x390: 14 px, 130 label states, minimum arrow gap 8.14 px; clipped labels 0.
- 1024x768: 14 px, 130 label states, minimum arrow gap 8.14 px; clipped labels 0.
- 1440x900: 14 px, 130 label states, minimum arrow gap 8.14 px; clipped labels 0.
- 1920x950: 14 px, 130 label states, minimum arrow gap 8.14 px; clipped labels 0.

The [artifact guide](/home/user/work-build/runs/p3/out/artifact-guide.txt)
distinguishes the frozen baseline, current focused checks, incomplete broad
subset and earlier development versions. [Final fingerprints](/home/user/work-build/runs/p3/out/final-build-sha256.txt)
identify the final source and packed page. [Scratch cleanup](/home/user/work-build/runs/p3/out/scratch-cleanup.txt)
lists deleted intermediate dump/images; failure text logs remain.

The final quiet attempt is deliberately a subset: press/back at 1440x900,
five presses per cell, Screen and Print (both Back and Escape where the
unchanged back-d.mjs defaults require them), part 2 then part 3 per tool.
One browser runs at a time after all quick-step browsers and readers finish.
The full other-size timing matrix, mid-gap and idle are not claimed run.
If the resize loop is reached, it is one LoAF sample at 3440x1300 per build,
part 2 first. It cannot replace the five-repeat/four-size check. Counts,
errors, medians and deltas are in the timing appendix; censored event values
are not passes. The hard cutoff may interrupt even this subset.

Check 4's final quick-step readers: both builds have ENVELOPE 0 and FADES
BACK 0. The new build has no empty run longer than its measured single step,
and its own verdicts pass. Its label/ghost/stay/under/speed readers are zero.
The steps reader still prints FAILS 4, all two-held-frame readings on the
first from-rest input: 1440x900 Screen next and wheel, 1440x900 Print next,
and 1920x950 Screen next. Only the first case has the same two-held-frame
failure in this part-2 run; the other three are new failure cells in this
comparison. They are not called inherited or clean passes. The native from-rest implementation retains the original ease and duration;
exact frame equality has not been established, and the universal held bound
is not met.
Part 2's steps reader prints FAILS 16, under prints FAILS 6, and its own
verdicts fail the six added swipe cases on excessive fades. Detailed current
and matching part-2 lines are in the quick-step comparison appendix.

Quiet timing result: check 5 FAILS the +8 ms bound in one measured cell.
At 1440x900, Screen sign press g12 median is 16.7 ms on part 2 and 33.4 ms
on part 3 (+16.7 ms), five samples each. Other compared numerical press/back
median deltas are <=8 ms, including some exactly +8; that does not remove
the failing cell or establish the omitted sizes. No timing source fix was
attempted after these final measurements.

Check 6's single 3440x1300 comparison records part-2 resize/again tasks of
98/123 ms. Part 3 has no task above the observer's 50 ms threshold in either
window. Its 771 plan pieces have maximum 22 ms across all windows; resize
and again each max 16 ms, zero pieces over 50. This is one sample, not the
required repetitions/state/remount matrix. See the complete sample counts
and medians below and [timing verdict](/home/user/work-build/runs/p3/out/timing-verdict.txt).

[Quick-step comparison](/home/user/work-build/runs/p3/out/quick-failure-comparison.txt)
contains all four remaining held failures and each exact part-2 result.
The required final film/picture matrices and checks 7-9 were not started.
The internal verification cutoff was 07:01 UTC, leaving report time before
the 220-minute hard stop at 07:03:07 UTC. Final source was frozen before
check 4 and the quiet subset; no unfinished check is counted as a pass.


## Check details and failure comparison
Check status is based on completed commands, not merely existing log files.
Unfinished and not-run cells have no pass claim. Required repetitions beyond
the observed counts were left out at the run limit.

Part 2 dump-reader results:
- out/chains/overlap-8795.txt: STRICT 1795; ENVELOPE 0; FADES BACK 0.
- out/chains/label-8795.txt: FAILS 51.
- out/chains/ghost-8795.txt: FAILS 160.
- out/chains/stay-8795.txt: FAILS 71.
- out/chains/under-8795.txt: FAILS 111.
- out/chains/steps-8795.txt: FAILS 14.
- out/chains/speed-8795.txt: FAILS 36.
- out/quick-8795/overlap.txt: STRICT 0; ENVELOPE 0; FADES BACK 0.
- out/quick-8795/label.txt: FAILS 0.
- out/quick-8795/ghost.txt: FAILS 0.
- out/quick-8795/stay.txt: FAILS 0.
- out/quick-8795/under.txt: FAILS 6.
- out/quick-8795/steps.txt: FAILS 16.
- out/quick-8795/speed.txt: FAILS 0.

Part 3 dump-reader results:
- out/chains/overlap-8791.txt: STRICT 35; ENVELOPE 0; FADES BACK 1.
- out/chains/label-8791.txt: FAILS 1.
- out/chains/ghost-8791.txt: FAILS 6.
- out/chains/stay-8791.txt: FAILS 0.
- out/chains/under-8791.txt: FAILS 0.
- out/chains/steps-8791.txt: FAILS 2.
- out/chains/speed-8791.txt: FAILS 0.
- out/quick-8791/overlap.txt: STRICT 0; ENVELOPE 0; FADES BACK 0.
- out/quick-8791/label.txt: FAILS 0.
- out/quick-8791/ghost.txt: FAILS 0.
- out/quick-8791/stay.txt: FAILS 0.
- out/quick-8791/under.txt: FAILS 0.
- out/quick-8791/steps.txt: FAILS 4.
- out/quick-8791/speed.txt: FAILS 0.

Every gate failure and its part-2 comparison: [gate-failure-audit.txt](/home/user/work-build/runs/p3/out/gate-failure-audit.txt).

```text
gate/layout-768x1024/gate.json FAILS 0 part2 0 reference /home/user/work-build/runs/p2/out/gate-final/layout-768x1024/gate.json
gate/layout-360x640/gate.json FAILS 0 part2 0 reference /home/user/work-build/runs/p2/out/gate-final/layout-360x640/gate.json
gate/layout-1920x950/gate.json FAILS 0 part2 0 reference /home/user/work-build/runs/p2/out/gate-final/layout-1920x950/gate.json
gate/layout-1440x900/gate.json FAILS 0 part2 0 reference /home/user/work-build/runs/p2/out/gate-final/layout-1440x900/gate.json
sweep-cross/sweep.json FAILS 1 part2 1 reference /home/user/work-build/runs/p2/out/sweep-cross-8791/sweep.json
  INHERITED CELL/TAG {"size": "1260x1000", "where": "cross", "id": "A1 form", "msg": "the side marks are stacked though a one-row mark (65.7 px) fits on both sides (Video 81.3 px, Screen 67.9 px beyond the last ring)"} | part2 ["the side marks are stacked though a one-row mark (65.7 px) fits on both sides (Video 81.3 px, Screen 67.9 px beyond the last ring)"]
sweep-phones/lowA/gate.json FAILS 0 part2 0 reference /home/user/work-build/runs/p2/out/sweep-phones-final/lowA/gate.json
sweep-phones/w640/gate.json FAILS 0 part2 0 reference /home/user/work-build/runs/p2/out/sweep-phones-final/w640/gate.json
sweep-phones/up2/gate.json FAILS 0 part2 0 reference /home/user/work-build/runs/p2/out/sweep-phones-final/up2/gate.json
sweep-phones/lowB/gate.json FAILS 0 part2 0 reference /home/user/work-build/runs/p2/out/sweep-phones-final/lowB/gate.json
sweep-phones/shorts/gate.json FAILS 0 part2 0 reference /home/user/work-build/runs/p2/out/sweep-phones-final/shorts/gate.json
sweep-phones/low/gate.json FAILS 2 part2 2 reference /home/user/work-build/runs/p2/out/sweep-phones-final/low/gate.json
  INHERITED CELL/TAG {"size": "320x568", "where": "Video -1", "id": "C2 pill", "msg": "\"Next: Toronto's Notable Building Series\" 112x42 in 112x41 clip"} | part2 ["\"Next: Toronto's Notable Building Series\" 112x42 in 112x41 clip"]
  INHERITED CELL/TAG {"size": "320x568", "where": "Motion -1", "id": "C2 pill", "msg": "\"Next: Toronto's Notable Building Series\" 112x42 in 112x41 clip"} | part2 ["\"Next: Toronto's Notable Building Series\" 112x42 in 112x41 clip"]
sweep-phones/side/gate.json FAILS 0 part2 0 reference /home/user/work-build/runs/p2/out/sweep-phones-final/side/gate.json
sweep-phones/up1/gate.json FAILS 0 part2 0 reference /home/user/work-build/runs/p2/out/sweep-phones-final/up1/gate.json
gate/turn/turn.json FAILS 18 part2 30 reference /home/user/work-build/runs/p2/out/gate-final/turn/turn.json
  NEW CELL/TAG {"size": "1440x900", "where": "Video back", "id": "B1 c over two frames", "msg": "1 moves above 120 px between frames two apart: strong.wk-title Video \"Video\" 131 px in 33 ms at frame 24"} | part2 []
  NEW CELL/TAG {"size": "1440x900", "where": "Screen out", "id": "B1 c over two frames", "msg": "18 moves above 120 px between frames two apart: div.w-more 154 px in 33 ms at frame 15; button.w-card Video4 123 px in 33 ms at frame 15; div.w-object Video4 126 px in 33 ms at frame 15; div.wk-object Video4 126 px in 33 ms at frame 15; div.w-more 124 px in 33 ms at frame 15"} | part2 []
  INHERITED CELL/TAG {"size": "1440x900", "where": "Screen out", "id": "B1 b", "msg": "2 opacity steps above 0.35: path.w-spur 0.562 to 0 at frame 11; path.w-spur 0 to 0.38 at frame 40"} | part2 ["2 opacity steps above 0.35: span.wk-title \"Everything else\" 0.717 to 0.366 at frame 7; p.wk-eyebrow \"A chart of the rest of the wor\" 0.717 to 0.366 at frame 7"]
  INHERITED CELL/TAG {"size": "1440x900", "where": "Screen out", "id": "name over", "msg": "1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1"} | part2 ["1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1"]
  NEW CELL/TAG {"size": "1440x900", "where": "Screen back", "id": "B1 c over two frames", "msg": "9 moves above 120 px between frames two apart: button.w-card Screen5 135 px in 33 ms at frame 11; div.w-object Screen5 132 px in 33 ms at frame 11; div.wk-object Screen5 132 px in 33 ms at frame 11; div.w-card-text Screen5 133 px in 33 ms at frame 11; button.w-card Screen6 151 px in 33 ms at frame 11"} | part2 []
  NEW CELL/TAG {"size": "1440x900", "where": "Screen back", "id": "B1 b", "msg": "2 opacity steps above 0.35: path.w-spur Screen 0.431 to 0 at frame 10; path.w-spur Screen 0 to 0.598 at frame 46"} | part2 []
  INHERITED CELL/TAG {"size": "1440x900", "where": "Screen back", "id": "name over", "msg": "1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1"} | part2 ["1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1"]
  NEW CELL/TAG {"size": "412x730", "where": "Print out", "id": "name over", "msg": "1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1 | and over fading things in 7 frames: w-object Screen0 x7; wk-object Screen0 x7"} | part2 []
  INHERITED CELL/TAG {"size": "412x730", "where": "Print back", "id": "name over fading", "msg": "9 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Screen0 x9; wk-object Screen0 x9"} | part2 ["6 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Screen0 x6; wk-object Screen0 x6"]
  NEW CELL/TAG {"size": "412x730", "where": "Video out", "id": "name over fading", "msg": "2 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Print0 x2; wk-object Print0 x2"} | part2 []
  INHERITED CELL/TAG {"size": "412x730", "where": "Motion out", "id": "B1 c over two frames", "msg": "1 moves above 120 px between frames two apart: strong.d Motion \"Motion\" 131 px in 33 ms at frame 40"} | part2 ["1 moves above 120 px between frames two apart: strong.d Motion \"Motion\" 189 px in 33 ms at frame 30"]
  INHERITED CELL/TAG {"size": "412x730", "where": "Motion out", "id": "name over fading", "msg": "1 frames with the travelling name's box over a fading thing (0.1 to 0.5): \"7 pieces\" x1"} | part2 ["1 frames with the travelling name's box over a fading thing (0.1 to 0.5): \"7 pieces\" x1"]
  NEW CELL/TAG {"size": "412x730", "where": "Motion back", "id": "B1 c over two frames", "msg": "1 moves above 120 px between frames two apart: strong.wk-title Motion \"Motion\" 147 px in 33 ms at frame 20"} | part2 []
  NEW CELL/TAG {"size": "412x730", "where": "Motion back", "id": "name over fading", "msg": "1 frames with the travelling name's box over a fading thing (0.1 to 0.5): \"7 pieces\" x1"} | part2 []
  NEW CELL/TAG {"size": "412x730", "where": "Screen out", "id": "B1 b", "msg": "1 opacity steps above 0.35: path.w-spur 0 to 1 at frame 41"} | part2 []
  INHERITED CELL/TAG {"size": "412x730", "where": "Screen out", "id": "name over", "msg": "1 frames with the travelling name's box over a shown thing: w-point-word Screen x1 | and over fading things in 3 frames: w-object Screen0 x2; wk-object Screen0 x2; w-more x1"} | part2 ["3 frames with the travelling name's box over a shown thing: w-point-word Screen x1; w-object Screen0 x2; wk-object Screen0 x2"]
  INHERITED CELL/TAG {"size": "412x730", "where": "Screen back", "id": "B1 b", "msg": "1 opacity steps above 0.35: path.w-spur Screen 1 to 0 at frame 15"} | part2 ["48 opacity steps above 0.35: circle.w-ring Print0 0.644 to 1 at frame 27; circle.w-ring Video0 0.644 to 1 at frame 27; circle.w-ring Motion0 0.644 to 1 at frame 27; path.w-spur Screen 0.644 to 1 at frame 27; path.w-spur Screen 0.644 to 1 at frame 27; path.w-spur Screen 0.644 to 1 at frame 27"]
  INHERITED CELL/TAG {"size": "412x730", "where": "Screen back", "id": "name over", "msg": "2 frames with the travelling name's box over a shown thing: w-point-word Screen x2 | and over fading things in 4 frames: w-more Screen x1; w-object Screen0 x3; wk-object Screen0 x3"} | part2 ["2 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1; w-point-word Screen x1"]
gate/turn-film/turn.json FAILS 6 part2 13 reference /home/user/work-build/runs/p2/out/gate-final/turn-film/turn.json
  NEW CELL/TAG {"size": "1440x900", "where": "Video out", "id": "B1 c over two frames", "msg": "1 moves above 120 px between frames two apart: strong.d Video \"Video\" 122 px in 33 ms at frame 32"} | part2 []
  NEW CELL/TAG {"size": "1440x900", "where": "Video back", "id": "B1 c over two frames", "msg": "1 moves above 120 px between frames two apart: strong.wk-title Video \"Video\" 129 px in 33 ms at frame 24"} | part2 []
  NEW CELL/TAG {"size": "1440x900", "where": "Video back", "id": "B1 c", "msg": "1 jumps above 120 px: strong.wk-title Video \"Video\" 135 px in 33 ms at frame 22"} | part2 []
  NEW CELL/TAG {"size": "412x730", "where": "Print out", "id": "name over", "msg": "1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1 | and over fading things in 8 frames: w-object Screen0 x8; wk-object Screen0 x8"} | part2 []
  INHERITED CELL/TAG {"size": "412x730", "where": "Print back", "id": "name over fading", "msg": "8 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Screen0 x8; wk-object Screen0 x8"} | part2 ["3 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Screen0 x3; wk-object Screen0 x3"]
  INHERITED CELL/TAG {"size": "412x730", "where": "Video out", "id": "name over fading", "msg": "1 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Print0 x1; wk-object Print0 x1"} | part2 ["1 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Print0 x1; wk-object Print0 x1"]
gate/turn-corrected/turn.json FAILS 14 part2 30 reference /home/user/work-build/runs/p2/out/gate-final/turn/turn.json
  NEW CELL/TAG {"size": "1440x900", "where": "Video out", "id": "B1 c over two frames", "msg": "1 moves above 120 px between frames two apart: strong.d Video \"Video\" 134 px in 33 ms at frame 27"} | part2 []
  NEW CELL/TAG {"size": "1440x900", "where": "Video back", "id": "B1 c over two frames", "msg": "1 moves above 120 px between frames two apart: strong.wk-title Video \"Video\" 135 px in 33 ms at frame 28"} | part2 []
  NEW CELL/TAG {"size": "1440x900", "where": "Screen out", "id": "B1 c over two frames", "msg": "15 moves above 120 px between frames two apart: div.w-more 151 px in 33 ms at frame 15; div.w-object Video4 122 px in 33 ms at frame 15; div.wk-object Video4 122 px in 33 ms at frame 15; div.w-more 126 px in 33 ms at frame 15; button.w-card Screen3 128 px in 33 ms at frame 44"} | part2 []
  NEW CELL/TAG {"size": "1440x900", "where": "Screen back", "id": "B1 c over two frames", "msg": "13 moves above 120 px between frames two apart: button.w-card Screen5 135 px in 33 ms at frame 11; div.w-object Screen5 132 px in 33 ms at frame 11; div.wk-object Screen5 132 px in 33 ms at frame 11; div.w-card-text Screen5 133 px in 33 ms at frame 11; button.w-card Screen6 151 px in 33 ms at frame 11"} | part2 []
  INHERITED CELL/TAG {"size": "1440x900", "where": "Screen back", "id": "name over", "msg": "1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1"} | part2 ["1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1"]
  NEW CELL/TAG {"size": "412x730", "where": "Print out", "id": "name over", "msg": "1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1 | and over fading things in 6 frames: w-object Screen0 x6; wk-object Screen0 x6"} | part2 []
  INHERITED CELL/TAG {"size": "412x730", "where": "Print back", "id": "name over fading", "msg": "8 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Screen0 x8; wk-object Screen0 x8"} | part2 ["6 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Screen0 x6; wk-object Screen0 x6"]
  NEW CELL/TAG {"size": "412x730", "where": "Video out", "id": "name over fading", "msg": "2 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Print0 x2; wk-object Print0 x2"} | part2 []
  INHERITED CELL/TAG {"size": "412x730", "where": "Motion out", "id": "B1 c over two frames", "msg": "1 moves above 120 px between frames two apart: strong.d Motion \"Motion\" 145 px in 33 ms at frame 38"} | part2 ["1 moves above 120 px between frames two apart: strong.d Motion \"Motion\" 189 px in 33 ms at frame 30"]
  INHERITED CELL/TAG {"size": "412x730", "where": "Motion out", "id": "name over fading", "msg": "1 frames with the travelling name's box over a fading thing (0.1 to 0.5): \"7 pieces\" x1"} | part2 ["1 frames with the travelling name's box over a fading thing (0.1 to 0.5): \"7 pieces\" x1"]
  NEW CELL/TAG {"size": "412x730", "where": "Motion back", "id": "B1 c over two frames", "msg": "1 moves above 120 px between frames two apart: strong.wk-title Motion \"Motion\" 147 px in 33 ms at frame 19"} | part2 []
  NEW CELL/TAG {"size": "412x730", "where": "Motion back", "id": "name over fading", "msg": "1 frames with the travelling name's box over a fading thing (0.1 to 0.5): \"7 pieces\" x1"} | part2 []
  INHERITED CELL/TAG {"size": "412x730", "where": "Screen out", "id": "name over", "msg": "1 frames with the travelling name's box over a shown thing: w-point-word Screen x1 | and over fading things in 3 frames: w-object Screen0 x2; wk-object Screen0 x2; w-more x1"} | part2 ["3 frames with the travelling name's box over a shown thing: w-point-word Screen x1; w-object Screen0 x2; wk-object Screen0 x2"]
  INHERITED CELL/TAG {"size": "412x730", "where": "Screen back", "id": "name over", "msg": "1 frames with the travelling name's box over a shown thing: w-point-word Screen x1 | and over fading things in 3 frames: w-more Screen x1; w-object Screen0 x2; wk-object Screen0 x2"} | part2 ["2 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1; w-point-word Screen x1"]
turn-clock-p3/turn.json FAILS 13 part2 10 reference /home/user/work-build/runs/p3/out/turn-clock-p2/turn.json
  NEW CELL/TAG {"size": "1440x900", "where": "Screen out", "id": "B1 b", "msg": "1 opacity steps above 0.35: path.w-spur 0.621 to 0 at frame 12"} | part2 []
  INHERITED CELL/TAG {"size": "1440x900", "where": "Screen out", "id": "name over", "msg": "1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1"} | part2 ["1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1"]
  NEW CELL/TAG {"size": "1440x900", "where": "Screen back", "id": "B1 b", "msg": "2 opacity steps above 0.35: path.w-spur Screen 0.396 to 0 at frame 11; path.w-spur Screen 0 to 0.574 at frame 52"} | part2 []
  INHERITED CELL/TAG {"size": "1440x900", "where": "Screen back", "id": "name over", "msg": "1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1"} | part2 ["1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1"]
  INHERITED CELL/TAG {"size": "412x730", "where": "Print out", "id": "name over fading", "msg": "9 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Screen0 x9; wk-object Screen0 x9"} | part2 ["9 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Screen0 x9; wk-object Screen0 x9"]
  INHERITED CELL/TAG {"size": "412x730", "where": "Print back", "id": "name over fading", "msg": "9 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Screen0 x9; wk-object Screen0 x9"} | part2 ["9 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Screen0 x9; wk-object Screen0 x9"]
  INHERITED CELL/TAG {"size": "412x730", "where": "Video out", "id": "name over fading", "msg": "2 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Print0 x2; wk-object Print0 x2"} | part2 ["2 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Print0 x2; wk-object Print0 x2"]
  INHERITED CELL/TAG {"size": "412x730", "where": "Motion out", "id": "name over fading", "msg": "1 frames with the travelling name's box over a fading thing (0.1 to 0.5): \"7 pieces\" x1"} | part2 ["1 frames with the travelling name's box over a fading thing (0.1 to 0.5): \"7 pieces\" x1"]
  INHERITED CELL/TAG {"size": "412x730", "where": "Motion back", "id": "name over fading", "msg": "1 frames with the travelling name's box over a fading thing (0.1 to 0.5): \"7 pieces\" x1"} | part2 ["1 frames with the travelling name's box over a fading thing (0.1 to 0.5): \"7 pieces\" x1"]
  NEW CELL/TAG {"size": "412x730", "where": "Screen out", "id": "B1 b", "msg": "1 opacity steps above 0.35: path.w-spur 0 to 1 at frame 48"} | part2 []
  INHERITED CELL/TAG {"size": "412x730", "where": "Screen out", "id": "name over", "msg": "2 frames with the travelling name's box over a shown thing: w-point-word Screen x2 | and over fading things in 2 frames: w-object Screen0 x2; wk-object Screen0 x2"} | part2 ["5 frames with the travelling name's box over a shown thing: w-point-word Screen x2; w-object Screen0 x3; wk-object Screen0 x3 | and over fading things in 1 frames: w-more x1"]
  NEW CELL/TAG {"size": "412x730", "where": "Screen back", "id": "B1 b", "msg": "1 opacity steps above 0.35: path.w-spur Screen 1 to 0 at frame 15"} | part2 []
  INHERITED CELL/TAG {"size": "412x730", "where": "Screen back", "id": "name over", "msg": "2 frames with the travelling name's box over a shown thing: w-point-word Screen x2 | and over fading things in 3 frames: w-more Screen x1; w-object Screen0 x2; wk-object Screen0 x2"} | part2 ["5 frames with the travelling name's box over a shown thing: w-object Screen0 x3; wk-object Screen0 x3; w-point-word Screen x2"]
turn-clock-p3/turn.json FAILS 13 part2 10 reference /home/user/work-build/runs/p2/out/turn-clock/turn.json
  NEW CELL/TAG {"size": "1440x900", "where": "Screen out", "id": "B1 b", "msg": "1 opacity steps above 0.35: path.w-spur 0.621 to 0 at frame 12"} | part2 []
  INHERITED CELL/TAG {"size": "1440x900", "where": "Screen out", "id": "name over", "msg": "1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1"} | part2 ["1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1"]
  NEW CELL/TAG {"size": "1440x900", "where": "Screen back", "id": "B1 b", "msg": "2 opacity steps above 0.35: path.w-spur Screen 0.396 to 0 at frame 11; path.w-spur Screen 0 to 0.574 at frame 52"} | part2 []
  INHERITED CELL/TAG {"size": "1440x900", "where": "Screen back", "id": "name over", "msg": "1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1"} | part2 ["1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1"]
  NEW CELL/TAG {"size": "412x730", "where": "Print out", "id": "name over fading", "msg": "9 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Screen0 x9; wk-object Screen0 x9"} | part2 []
  NEW CELL/TAG {"size": "412x730", "where": "Print back", "id": "name over fading", "msg": "9 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Screen0 x9; wk-object Screen0 x9"} | part2 []
  INHERITED CELL/TAG {"size": "412x730", "where": "Video out", "id": "name over fading", "msg": "2 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Print0 x2; wk-object Print0 x2"} | part2 ["2 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Print0 x2; wk-object Print0 x2"]
  INHERITED CELL/TAG {"size": "412x730", "where": "Motion out", "id": "name over fading", "msg": "1 frames with the travelling name's box over a fading thing (0.1 to 0.5): \"7 pieces\" x1"} | part2 ["2 frames with the travelling name's box over a fading thing (0.1 to 0.5): \"7 pieces\" x2"]
  INHERITED CELL/TAG {"size": "412x730", "where": "Motion back", "id": "name over fading", "msg": "1 frames with the travelling name's box over a fading thing (0.1 to 0.5): \"7 pieces\" x1"} | part2 ["1 frames with the travelling name's box over a fading thing (0.1 to 0.5): \"7 pieces\" x1"]
  NEW CELL/TAG {"size": "412x730", "where": "Screen out", "id": "B1 b", "msg": "1 opacity steps above 0.35: path.w-spur 0 to 1 at frame 48"} | part2 []
  INHERITED CELL/TAG {"size": "412x730", "where": "Screen out", "id": "name over", "msg": "2 frames with the travelling name's box over a shown thing: w-point-word Screen x2 | and over fading things in 2 frames: w-object Screen0 x2; wk-object Screen0 x2"} | part2 ["5 frames with the travelling name's box over a shown thing: w-point-word Screen x2; w-object Screen0 x3; wk-object Screen0 x3 | and over fading things in 1 frames: w-more x1"]
  NEW CELL/TAG {"size": "412x730", "where": "Screen back", "id": "B1 b", "msg": "1 opacity steps above 0.35: path.w-spur Screen 1 to 0 at frame 15"} | part2 []
  INHERITED CELL/TAG {"size": "412x730", "where": "Screen back", "id": "name over", "msg": "2 frames with the travelling name's box over a shown thing: w-point-word Screen x2 | and over fading things in 3 frames: w-more Screen x1; w-object Screen0 x2; wk-object Screen0 x2"} | part2 ["4 frames with the travelling name's box over a shown thing: w-object Screen0 x2; wk-object Screen0 x2; w-point-word Screen x2 | and over fading things in 1 frames: w-more Screen x1"]
turn-clock-p3-corrected/turn.json FAILS 9 part2 10 reference /home/user/work-build/runs/p3/out/turn-clock-p2/turn.json
  INHERITED CELL/TAG {"size": "1440x900", "where": "Screen out", "id": "name over", "msg": "1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1"} | part2 ["1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1"]
  INHERITED CELL/TAG {"size": "1440x900", "where": "Screen back", "id": "name over", "msg": "1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1"} | part2 ["1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1"]
  NEW CELL/TAG {"size": "412x730", "where": "Print out", "id": "name over", "msg": "1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1 | and over fading things in 8 frames: w-object Screen0 x8; wk-object Screen0 x8"} | part2 []
  INHERITED CELL/TAG {"size": "412x730", "where": "Print back", "id": "name over fading", "msg": "9 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Screen0 x9; wk-object Screen0 x9"} | part2 ["9 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Screen0 x9; wk-object Screen0 x9"]
  INHERITED CELL/TAG {"size": "412x730", "where": "Video out", "id": "name over fading", "msg": "2 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Print0 x2; wk-object Print0 x2"} | part2 ["2 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Print0 x2; wk-object Print0 x2"]
  INHERITED CELL/TAG {"size": "412x730", "where": "Motion out", "id": "name over fading", "msg": "1 frames with the travelling name's box over a fading thing (0.1 to 0.5): \"7 pieces\" x1"} | part2 ["1 frames with the travelling name's box over a fading thing (0.1 to 0.5): \"7 pieces\" x1"]
  INHERITED CELL/TAG {"size": "412x730", "where": "Motion back", "id": "name over fading", "msg": "1 frames with the travelling name's box over a fading thing (0.1 to 0.5): \"7 pieces\" x1"} | part2 ["1 frames with the travelling name's box over a fading thing (0.1 to 0.5): \"7 pieces\" x1"]
  INHERITED CELL/TAG {"size": "412x730", "where": "Screen out", "id": "name over", "msg": "2 frames with the travelling name's box over a shown thing: w-point-word Screen x2 | and over fading things in 4 frames: w-object Screen0 x3; wk-object Screen0 x3; w-more x1"} | part2 ["5 frames with the travelling name's box over a shown thing: w-point-word Screen x2; w-object Screen0 x3; wk-object Screen0 x3 | and over fading things in 1 frames: w-more x1"]
  INHERITED CELL/TAG {"size": "412x730", "where": "Screen back", "id": "name over", "msg": "2 frames with the travelling name's box over a shown thing: w-point-word Screen x2 | and over fading things in 4 frames: w-more Screen x1; w-object Screen0 x3; wk-object Screen0 x3"} | part2 ["5 frames with the travelling name's box over a shown thing: w-object Screen0 x3; wk-object Screen0 x3; w-point-word Screen x2"]
turn-clock-p3-corrected/turn.json FAILS 9 part2 10 reference /home/user/work-build/runs/p2/out/turn-clock/turn.json
  INHERITED CELL/TAG {"size": "1440x900", "where": "Screen out", "id": "name over", "msg": "1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1"} | part2 ["1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1"]
  INHERITED CELL/TAG {"size": "1440x900", "where": "Screen back", "id": "name over", "msg": "1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1"} | part2 ["1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1"]
  INHERITED CELL/TAG {"size": "412x730", "where": "Print out", "id": "name over", "msg": "1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1 | and over fading things in 8 frames: w-object Screen0 x8; wk-object Screen0 x8"} | part2 ["1 frames with the travelling name's box over a shown thing: w-object Screen0 x1; wk-object Screen0 x1 | and over fading things in 9 frames: w-object Screen0 x9; wk-object Screen0 x9"]
  NEW CELL/TAG {"size": "412x730", "where": "Print back", "id": "name over fading", "msg": "9 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Screen0 x9; wk-object Screen0 x9"} | part2 []
  INHERITED CELL/TAG {"size": "412x730", "where": "Video out", "id": "name over fading", "msg": "2 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Print0 x2; wk-object Print0 x2"} | part2 ["2 frames with the travelling name's box over a fading thing (0.1 to 0.5): w-object Print0 x2; wk-object Print0 x2"]
  INHERITED CELL/TAG {"size": "412x730", "where": "Motion out", "id": "name over fading", "msg": "1 frames with the travelling name's box over a fading thing (0.1 to 0.5): \"7 pieces\" x1"} | part2 ["2 frames with the travelling name's box over a fading thing (0.1 to 0.5): \"7 pieces\" x2"]
  INHERITED CELL/TAG {"size": "412x730", "where": "Motion back", "id": "name over fading", "msg": "1 frames with the travelling name's box over a fading thing (0.1 to 0.5): \"7 pieces\" x1"} | part2 ["1 frames with the travelling name's box over a fading thing (0.1 to 0.5): \"7 pieces\" x1"]
  INHERITED CELL/TAG {"size": "412x730", "where": "Screen out", "id": "name over", "msg": "2 frames with the travelling name's box over a shown thing: w-point-word Screen x2 | and over fading things in 4 frames: w-object Screen0 x3; wk-object Screen0 x3; w-more x1"} | part2 ["5 frames with the travelling name's box over a shown thing: w-point-word Screen x2; w-object Screen0 x3; wk-object Screen0 x3 | and over fading things in 1 frames: w-more x1"]
  INHERITED CELL/TAG {"size": "412x730", "where": "Screen back", "id": "name over", "msg": "2 frames with the travelling name's box over a shown thing: w-point-word Screen x2 | and over fading things in 4 frames: w-more Screen x1; w-object Screen0 x3; wk-object Screen0 x3"} | part2 ["4 frames with the travelling name's box over a shown thing: w-object Screen0 x2; wk-object Screen0 x2; w-point-word Screen x2 | and over fading things in 1 frames: w-more Screen x1"]
```

Every chain failure and its part-2 comparison: [chain-failure-comparison.txt](/home/user/work-build/runs/p3/out/chain-failure-comparison.txt).

```text
TOTAL 8795 261 own failures 20 tags {'name wait': 4, 'label wait': 5, 'text change': 6, 'fade': 6}
TOTAL 8791 72 own failures 0 tags {}
CELL ('1024x768', 'Screen', 'sign:Print') part2 ['text change'] part3 missing
CELL ('1440x900', 'Print', 'go down') part2 ['label wait', 'name wait'] part3 missing
CELL ('1440x900', 'Print', 'go sign:O') part2 ['label wait'] part3 missing
CELL ('1440x900', 'Screen', 'go down') part2 ['name wait'] part3 missing
CELL ('1440x900', 'Screen', 'go esc') part2 ['text change'] part3 missing
CELL ('1440x900', 'Screen', 'sign:Screen word:Video@f10 esc@f10 sign:Print@f10') part2 ['label wait'] part3 missing
CELL ('2560x1300', 'Screen', 'go down') part2 ['name wait'] part3 missing
CELL ('2560x1300', 'Screen', 'go esc') part2 ['text change'] part3 missing
CELL ('2560x1300', 'Screen', 'sign:Print') part2 ['text change'] part3 missing
CELL ('2560x1300', 'Screen', 'sign:R esc@50 sign:O@50') part2 ['text change'] part3 missing
CELL ('2560x1300', 'Screen', 'sign:Screen word:Video@f10 esc@f10 sign:Print@f10') part2 ['label wait'] part3 missing
CELL ('360x640', 'Print', 'go pill swipe@f12 swipe@f12') part2 ['fade'] part3 pass
CELL ('360x640', 'Screen', 'go pill swipe@f12 swipe@f12') part2 ['fade'] part3 pass
CELL ('390x844', 'Print', 'go pill swipe@f12 swipe@f12') part2 ['fade'] part3 pass
CELL ('390x844', 'Screen', 'go pill swipe@f12 swipe@f12') part2 ['fade'] part3 pass
CELL ('412x730', 'Print', 'go pill swipe@f12 swipe@f12') part2 ['fade'] part3 pass
CELL ('412x730', 'Screen', 'go esc') part2 ['text change'] part3 missing
CELL ('412x730', 'Screen', 'go pill swipe@f12 swipe@f12') part2 ['fade'] part3 pass
CELL ('412x730', 'Screen', 'go word:O') part2 ['name wait'] part3 missing
CELL ('412x730', 'Screen', 'sign:Screen word:Video@f10 esc@f10 sign:Print@f10') part2 ['label wait'] part3 missing
```

Every E failure and its part-2 comparison: [e-failure-comparison.txt](/home/user/work-build/runs/p3/out/e-failure-comparison.txt).

```text
E TOTAL 8795 214 case verdicts 0 failures
E TOTAL 8791 31 case verdicts 11 failures
E CELL ('1920x950', 'Print', 'esc10') part2 ok part3 FAIL
P3 e-8791-1920x950.txt FAIL 1920x950 p8791 Print esc10 (input at frame 6 of 57): 58 frames to rest, turn 900 ms | held 1 | c 5 c2 5 (button.w-card Video6 f27) | largest step 0.084 (span.wk-next-label "Head north for Print" 0.339>0.255 f10) | d 0/0 e f58 0,3,0,0 / f58 0,3,0,-0.3 | moving false mid-way 0 | end crossroads: boxes within 0.00 px (-), opacity within 0.000 (-) | focus w-sign Print o 1 ring (want the start control), lowest on the way 1 () | first frames after the input (largest move and opacity change against the frame before): +1 0.0 px, o 0.000; +2 0.0 px, o 0.078 w-back; +3 0.1 px, o 0.083 wk-next-label; +4 0.1 px, o 0.084 w-back; +5 0.2 px, o 0.083 wk-next-label; +6 0.3 px, o 0.083 wk-next-label; +7 0.3 px, o 0.084 wk-next-label; +8 0.4 px, o 0.083 wk-next-label | B1 e: at f58 the name moves x 0 y 3 w 0 h 0 px | B1 e letters: at f58 the name moves x 0 y 3 w 0 h -0.3 px
E CELL ('1920x950', 'Print', 'esc25') part2 ok part3 FAIL
P3 e-8791-1920x950.txt FAIL 1920x950 p8791 Print esc25 (input at frame 14 of 57): 58 frames to rest, turn 900 ms | held 1 | c 75 c2 75 (button.w-card Screen7 f3) | largest step 0.084 (button.w-back "Back to the crossroads" 0.659>0.575 f4) | d 0/0 e f58 0,3,0,0 / f58 0,3,0,-0.3 | moving false mid-way 0 | end crossroads: boxes within 0.00 px (-), opacity within 0.000 (-) | focus w-sign Print o 1 ring (want the start control), lowest on the way 1 () | first frames after the input (largest move and opacity change against the frame before): +1 0.0 px, o 0.000; +2 74.8 px w-card Screen#7, o 0.079 w-card Screen#7; +3 0.7 px w-card Screen#7, o 0.083 wk-next-label; +4 1.1 px w-card Screen#7, o 0.084 w-back; +5 1.6 px w-card Screen#7, o 0.084 w-card Screen#7; +6 6.7 px w-card Screen#7, o 0.083 wk-next-label; +7 14.5 px w-card Screen#7, o 0.084 w-back; +8 14.1 px w-card Screen#7, o 0.083 w-back | B1 e: at f58 the name moves x 0 y 3 w 0 h 0 px | B1 e letters: at f58 the name moves x 0 y 3 w 0 h -0.3 px
E CELL ('1920x950', 'Print', 'esc50') part2 ok part3 FAIL
P3 e-8791-1920x950.txt FAIL 1920x950 p8791 Print esc50 (input at frame 29 of 57): 75 frames to rest, turn 1168 ms | held 1 | c 13 c2 25 (div.w-more f59) | largest step 0.086 (button.w-card Video3 0.257>0.343 f36) | d 0/0 e f75 0,3,0,0 / f75 0,3,0,-0.3 | moving false mid-way 0 | end crossroads: boxes within 0.00 px (-), opacity within 0.000 (-) | focus w-sign Print o 1 ring (want the start control), lowest on the way 1 () | first frames after the input (largest move and opacity change against the frame before): +1 0.0 px, o 0.000; +2 0.2 px, o 0.078 w-back; +3 0.7 px w-point-word Video, o 0.083 w-back; +4 1.2 px w-point-word Video, o 0.084 w-back; +5 1.8 px w-point-word Video, o 0.083 w-back; +6 2.3 px w-point-word Video, o 0.083 w-back; +7 2.8 px w-point-word Video, o 0.084 w-back; +8 3.3 px w-point-word Video, o 0.083 w-back | B1 e: at f75 the name moves x 0 y 3 w 0 h 0 px | B1 e letters: at f75 the name moves x 0 y 3 w 0 h -0.3 px
E CELL ('1920x950', 'Print', 'esc75') part2 ok part3 FAIL
P3 e-8791-1920x950.txt FAIL 1920x950 p8791 Print esc75 (input at frame 43 of 57): 96 frames to rest, turn 1504 ms | held 1 | c 16 c2 32 (div.w-more f77) | largest step 0.086 (button.w-card Video1 0.257>0.343 f37) | d 0/0 e f96 0,3,0,0 / f96 0,3,0,-0.3 | moving false mid-way 0 | end crossroads: boxes within 0.00 px (-), opacity within 0.000 (-) | focus w-sign Print o 1 ring (want the start control), lowest on the way 1 () | first frames after the input (largest move and opacity change against the frame before): +1 0.0 px, o 0.000; +2 0.5 px, o 0.078 w-card Print#8; +3 1.3 px w-object Print#9, o 0.083 w-back; +4 2.2 px w-object Print#9, o 0.084 w-back; +5 3.1 px w-object Print#9, o 0.084 w-card-text Print#0; +6 4.0 px w-object Print#9, o 0.083 w-back; +7 2.8 px w-point Video, o 0.084 w-back; +8 3.3 px w-point Video, o 0.083 w-back | B1 e: at f96 the name moves x 0 y 3 w 0 h 0 px | B1 e letters: at f96 the name moves x 0 y 3 w 0 h -0.3 px
E CELL ('1920x950', 'Print', 'esc90') part2 ok part3 FAIL
P3 e-8791-1920x950.txt FAIL 1920x950 p8791 Print esc90 (input at frame 51 of 57): 102 frames to rest, turn 1600 ms | held 1 | c 18 c2 35 (button.w-card Video6 f70) | largest step 0.086 (button.w-card Video1 0.257>0.343 f48) | d 0/0 e f102 0,3,0,0 / f102 0,3,0,-0.3 | moving false mid-way 0 | end crossroads: boxes within 0.00 px (-), opacity within 0.000 (-) | focus w-sign Print o 1 ring (want the start control), lowest on the way 1 () | first frames after the input (largest move and opacity change against the frame before): +1 0.0 px, o 0.000; +2 0.6 px w-card-text Print#10, o 0.078 w-card Print#7; +3 2.0 px w-card-text Print#10, o 0.084 w-card-text Print#0; +4 3.4 px w-card-text Print#10, o 0.084 w-card Print#7; +5 4.8 px w-card-text Print#10, o 0.083 w-card Print#7; +6 6.2 px w-card-text Print#10, o 0.084 w-card-text Print#0; +7 7.5 px w-card-text Print#10, o 0.084 w-card Print#7; +8 8.8 px w-card-text Print#10, o 0.083 w-back | B1 e: at f102 the name moves x 0 y 3 w 0 h 0 px | B1 e letters: at f102 the name moves x 0 y 3 w 0 h -0.3 px
E CELL ('2560x1300', 'Print', 'esc10') part2 ok part3 FAIL
P3 e-8791-2560x1300.txt FAIL 2560x1300 p8791 Print esc10 (input at frame 7 of 72): 58 frames to rest, turn 900 ms | held 1 | c 5 c2 5 (button.w-card Video6 f31) | largest step 0.084 (span.wk-next-label "Head north for Print" 0.339>0.255 f10) | d 0/0 e f58 0,3,0,0 / f58 0,3,0,-0.3 | moving false mid-way 0 | end crossroads: boxes within 0.00 px (-), opacity within 0.000 (-) | focus w-sign Print o 1 ring (want the start control), lowest on the way 1 () | first frames after the input (largest move and opacity change against the frame before): +1 0.0 px, o 0.000; +2 0.0 px, o 0.078 w-back; +3 0.1 px, o 0.083 wk-next-label; +4 0.2 px, o 0.084 w-back; +5 0.3 px, o 0.083 w-back; +6 0.4 px, o 0.083 wk-next-label; +7 0.5 px, o 0.084 wk-next-label; +8 0.6 px w-more, o 0.083 wk-next-label | B1 e: at f58 the name moves x 0 y 3 w 0 h 0 px | B1 e letters: at f58 the name moves x 0 y 3 w 0 h -0.3 px
E CELL ('2560x1300', 'Print', 'esc25') part2 ok part3 FAIL
P3 e-8791-2560x1300.txt FAIL 2560x1300 p8791 Print esc25 (input at frame 18 of 72): 58 frames to rest, turn 900 ms | held 1 | c 80 c2 80 (div.w-object Screen12 f3) | largest step 0.084 (button.w-card Screen11 0.271>0.187 f4) | d 0/0 e f58 0,3,0,0 / f58 0,3,0,-0.3 | moving false mid-way 0 | end crossroads: boxes within 0.00 px (-), opacity within 0.000 (-) | focus w-sign Print o 1 ring (want the start control), lowest on the way 1 () | first frames after the input (largest move and opacity change against the frame before): +1 0.0 px, o 0.000; +2 79.9 px w-object Screen#12, o 0.078 w-card Screen#11; +3 0.9 px w-more, o 0.083 w-back; +4 1.5 px w-more, o 0.084 w-card Screen#11; +5 2.1 px w-more, o 0.083 w-card Screen#11; +6 7.1 px w-card Screen#12, o 0.083 w-back; +7 15.4 px w-card Screen#12, o 0.084 w-back; +8 14.9 px w-card Screen#12, o 0.083 w-back | B1 e: at f58 the name moves x 0 y 3 w 0 h 0 px | B1 e letters: at f58 the name moves x 0 y 3 w 0 h -0.3 px
E CELL ('2560x1300', 'Print', 'esc50') part2 ok part3 FAIL
P3 e-8791-2560x1300.txt FAIL 2560x1300 p8791 Print esc50 (input at frame 36 of 72): 65 frames to rest, turn 1008 ms | held 1 | c 20 c2 40 (button.w-card Screen11 f51) | largest step 0.086 (button.w-card Motion2 0.257>0.343 f22) | d 0/0 e f65 0,3,0,0 / f65 0,3,0,-0.3 | moving false mid-way 0 | end crossroads: boxes within 0.00 px (-), opacity within 0.000 (-) | focus w-sign Print o 1 ring (want the start control), lowest on the way 1 () | first frames after the input (largest move and opacity change against the frame before): +1 0.0 px, o 0.000; +2 0.4 px, o 0.078 w-back; +3 1.3 px wk-title, o 0.083 w-back; +4 2.2 px w-point-word Video, o 0.084 w-back; +5 3.1 px w-point-word Video, o 0.083 w-back; +6 4.0 px w-point-word Video, o 0.083 w-back; +7 4.9 px w-point-word Video, o 0.084 w-back; +8 5.8 px w-point-word Motion, o 0.083 w-back | B1 e: at f65 the name moves x 0 y 3 w 0 h 0 px | B1 e letters: at f65 the name moves x 0 y 3 w 0 h -0.3 px
E CELL ('2560x1300', 'Print', 'esc75') part2 ok part3 FAIL
P3 e-8791-2560x1300.txt FAIL 2560x1300 p8791 Print esc75 (input at frame 54 of 72): 84 frames to rest, turn 1312 ms | held 1 | c 23 c2 45 (div.w-more f66) | largest step 0.086 (button.w-card Video1 0.257>0.343 f33) | d 0/0 e f84 0,3,0,0 / f84 0,3,0,-0.3 | moving false mid-way 0 | end crossroads: boxes within 0.00 px (-), opacity within 0.000 (-) | focus w-sign Print o 1 ring (want the start control), lowest on the way 1 () | first frames after the input (largest move and opacity change against the frame before): +1 0.0 px, o 0.000; +2 1.0 px w-year Print#14, o 0.078 w-card-text Print#0; +3 3.4 px w-year Print#14, o 0.084 w-card-text Print#0; +4 3.7 px w-card-text Print#12, o 0.084 w-card Print#9; +5 5.2 px w-card-text Print#12, o 0.083 w-card-text Print#0; +6 6.7 px w-card-text Print#12, o 0.083 w-back; +7 5.0 px w-point Video, o 0.084 w-back; +8 5.9 px w-point Video, o 0.083 w-back | B1 e: at f84 the name moves x 0 y 3 w 0 h 0 px | B1 e letters: at f84 the name moves x 0 y 3 w 0 h -0.3 px
E CELL ('2560x1300', 'Print', 'esc90') part2 ok part3 FAIL
P3 e-8791-2560x1300.txt FAIL 2560x1300 p8791 Print esc90 (input at frame 65 of 72): 96 frames to rest, turn 1504 ms | held 1 | c 24 c2 47 (div.w-more f76) | largest step 0.086 (button.w-card Video3 0.257>0.343 f67) | d 0/0 e f96 0,3,0,0 / f96 0,3,0,-0.3 | moving false mid-way 0 | end crossroads: boxes within 0.00 px (-), opacity within 0.000 (-) | focus w-sign Print o 1 ring (want the start control), lowest on the way 1 () | first frames after the input (largest move and opacity change against the frame before): +1 0.0 px, o 0.000; +2 1.0 px w-year Print#14, o 0.078 w-card-text Print#0; +3 3.3 px w-year Print#14, o 0.084 w-card Print#15; +4 5.6 px w-year Print#14, o 0.084 w-back; +5 7.9 px w-year Print#14, o 0.084 w-card-text Print#0; +6 10.2 px w-year Print#14, o 0.084 w-card Print#15; +7 12.5 px w-year Print#14, o 0.084 w-back; +8 14.8 px w-year Print#14, o 0.084 w-card-text Print#0 | B1 e: at f96 the name moves x 0 y 3 w 0 h 0 px | B1 e letters: at f96 the name moves x 0 y 3 w 0 h -0.3 px
E CELL ('2560x1300', 'Print', 'same10') part2 ok part3 FAIL
P3 e-8791-2560x1300.txt FAIL 2560x1300 p8791 Print same10 (input at frame 7 of 72; own control o 0.8 pe auto): 66 frames to rest, turn 1136 ms | c 111 c2 111 (div.w-heading f66) | largest step 0.086 (button.w-card Print9 0.14>0.226 f47) | d 0/0 e - / - | moving false mid-way 0 | end on Print stop -1, star null px off its ring | focus wk-next o 1 (want the pill), lowest on the way 1 () | against its pointer-only twin (msame10): boxes within 2 px (w-card Screen#2 f6; opacity w-card Print#5 f41), opacity within 0.036, frames 83/84 (against the plain turn: 5.4 px, 0.02)
```

Every changed stepped-turn summary cell: [turn-changed-cells-corrected.txt](/home/user/work-build/runs/p3/out/turn-changed-cells-corrected.txt).

```text
1440x900 Print out: {}
1440x900 Print back: {}
1440x900 Video out: {}
1440x900 Video back: {"ms": [912, 896], "frames": [90, 89]}
1440x900 Motion out: {}
1440x900 Motion back: {}
1440x900 Screen out: {"c2": [110, 114], "c2Who": ["button.w-card Screen5", "div.w-object Screen6"]}
1440x900 Screen back: {"c2": [111, 112], "ms": [928, 912], "frames": [91, 90]}
412x730 Print out: {"ms": [896, 912], "overGhost": [9, 8], "ghostList": ["w-object Screen0 x9; wk-object Screen0 x9", "w-object Screen0 x8; wk-object Screen0 x8"], "frames": [89, 90], "over": [0, 1]}
412x730 Print back: {}
412x730 Video out: {"ms": [912, 896], "frames": [90, 89]}
412x730 Video back: {"ms": [912, 896], "overGhost": [2, 0], "ghostList": ["w-object Print0 x2; wk-object Print0 x2", ""], "frames": [90, 89]}
412x730 Motion out: {}
412x730 Motion back: {"c": [49, 48]}
412x730 Screen out: {"overGhost": [1, 4], "ghostList": ["w-more x1", "w-object Screen0 x3; wk-object Screen0 x3; w-more x1"], "over": [5, 2]}
412x730 Screen back: {"c2": [84, 83], "ms": [912, 896], "overGhost": [0, 4], "ghostList": ["", "w-more Screen x1; w-object Screen0 x3; wk-object Screen0 x3"], "frames": [90, 89], "over": [5, 2]}
```

Every ghost-rule interval and planned B exception: [ghost-frame-index-8791.txt](/home/user/work-build/runs/p3/out/ghost-frame-index-8791.txt).

```text
9 violating input intervals; explicit plans 2 unplanned 7
3440x1300 Screen go,word:Print,word:Video@20,word:Motion@20 word:Video@20 [[14, 21]] planned NONE fallback True lateConflicts NONE out/chains/dumps-8791/ch-p8791-3440x1300-Screen-go_wordPrint_wordVideo@20_wordMotion@20.json
3440x1300 Screen go,word:Print,word:Video@20,word:Motion@20 word:Motion@20 [[10, 45]] planned NONE fallback True lateConflicts NONE out/chains/dumps-8791/ch-p8791-3440x1300-Screen-go_wordPrint_wordVideo@20_wordMotion@20.json
3440x1300 Screen go,down,down@50,down@50 down@50 [[14, 49]] planned cs-buildings-1,cs-lennietv-1,poyntz-1,stanfield-1,1352tonolli-2,lawrence-1,addison-1 fallback False lateConflicts NONE out/chains/dumps-8791/ch-p8791-3440x1300-Screen-go_down_down@50_down@50.json
3440x1300 Screen go,down,down@15,esc@30 down@15 [[14, 32]] planned NONE fallback True lateConflicts NONE out/chains/dumps-8791/ch-p8791-3440x1300-Screen-go_down_down@15_esc@30.json
3440x1300 Screen go,down,down@15,down@15 down@15 [[14, 16]] planned NONE fallback True lateConflicts NONE out/chains/dumps-8791/ch-p8791-3440x1300-Screen-go_down_down@15_down@15.json
3440x1300 Screen go,down,down@15,down@15 down@15 [[5, 42]] planned NONE fallback True lateConflicts NONE out/chains/dumps-8791/ch-p8791-3440x1300-Screen-go_down_down@15_down@15.json
3440x1300 Screen go,down,down@15,down@15,down@15 down@15 [[14, 16]] planned NONE fallback True lateConflicts NONE out/chains/dumps-8791/ch-p8791-3440x1300-Screen-go_down_down@15_down@15_down@15.json
3440x1300 Screen go,down,down@15,down@15,down@15 down@15 [[5, 13]] planned NONE fallback True lateConflicts NONE out/chains/dumps-8791/ch-p8791-3440x1300-Screen-go_down_down@15_down@15_down@15.json
2560x1300 Screen go,down,down@15,down@15 down@15 [[3, 11]] planned cs-lennietv-2 fallback False lateConflicts NONE out/chains/dumps-8791/ch-p8791-2560x1300-Screen-go_down_down@15_down@15.json
```

Quiet timing and resize values: [timing-summary.txt](/home/user/work-build/runs/p3/out/timing-summary.txt).

```text
QUIET RESIZE SUMMARY (maximum observed task; tasks <=50 are unreported)
8795 3440x1300 again maxTask 123 maxPiece 20 piecesOver50 0 nWindows 1
8795 3440x1300 hover maxTask 0 maxPiece 17 piecesOver50 0 nWindows 1
8795 3440x1300 resize maxTask 98 maxPiece 19 piecesOver50 0 nWindows 1
8795 3440x1300 rest maxTask 0 maxPiece 23 piecesOver50 0 nWindows 1
8795 3440x1300 turn maxTask 0 maxPiece 27 piecesOver50 0 nWindows 1
8791 3440x1300 again maxTask 0 maxPiece 16 piecesOver50 0 nWindows 1
8791 3440x1300 hover maxTask 0 maxPiece 15 piecesOver50 0 nWindows 1
8791 3440x1300 resize maxTask 0 maxPiece 16 piecesOver50 0 nWindows 1
8791 3440x1300 rest maxTask 0 maxPiece 22 piecesOver50 0 nWindows 1
8791 3440x1300 turn maxTask 0 maxPiece 19 piecesOver50 0 nWindows 1
PRESS/BACK/MID MEDIANS
SAMPLES press ('1440x900', 'sign', 'Print') 8795 5 expected5
SAMPLES press ('1440x900', 'sign', 'Print') 8791 5 expected5
press ('1440x900', 'sign', 'Print') P2 {'gap': 16.7, 'g12': 16.7, 'g200': 33.3, 'clickDur': 56, 'clickProc': 26.1} P3 {'gap': 16.7, 'g12': 16.7, 'g200': 33.3, 'clickDur': 56, 'clickProc': 29.2} delta {'gap': 0.0, 'g12': 0.0, 'g200': 0.0, 'clickDur': 0, 'clickProc': 3.1}
SAMPLES press ('1440x900', 'sign', 'Screen') 8795 5 expected5
SAMPLES press ('1440x900', 'sign', 'Screen') 8791 5 expected5
press ('1440x900', 'sign', 'Screen') P2 {'gap': 16.7, 'g12': 16.7, 'g200': 33.2, 'clickDur': 48, 'clickProc': 25.3} P3 {'gap': 16.7, 'g12': 33.4, 'g200': 33.4, 'clickDur': 56, 'clickProc': 30} delta {'gap': 0.0, 'g12': 16.7, 'g200': 0.2, 'clickDur': 8, 'clickProc': 4.7}
SAMPLES back ('1440x900', 'back', 'Print') 8795 5 expected5
SAMPLES back ('1440x900', 'back', 'Print') 8791 5 expected5
back ('1440x900', 'back', 'Print') P2 {'gap': 16.7, 'g12': 16.7, 'dur': 48, 'proc': 20} P3 {'gap': 16.7, 'g12': 16.6, 'dur': 56, 'proc': 27.4} delta {'gap': 0.0, 'g12': -0.1, 'dur': 8, 'proc': 7.4}
SAMPLES back ('1440x900', 'back', 'Screen') 8795 5 expected5
SAMPLES back ('1440x900', 'back', 'Screen') 8791 5 expected5
back ('1440x900', 'back', 'Screen') P2 {'gap': 16.7, 'g12': 16.6, 'dur': 56, 'proc': 21.6} P3 {'gap': 16.7, 'g12': 16.8, 'dur': 56, 'proc': 24.9} delta {'gap': 0.0, 'g12': 0.2, 'dur': 0, 'proc': 3.3}
SAMPLES back ('1440x900', 'esc', 'Print') 8795 5 expected5
SAMPLES back ('1440x900', 'esc', 'Print') 8791 5 expected5
back ('1440x900', 'esc', 'Print') P2 {'gap': 16.7, 'g12': 16.6, 'dur': 48, 'proc': 19.6} P3 {'gap': 16.7, 'g12': 16.7, 'dur': 48, 'proc': 20.9} delta {'gap': 0.0, 'g12': 0.1, 'dur': 0, 'proc': 1.3}
SAMPLES back ('1440x900', 'esc', 'Screen') 8795 5 expected5
SAMPLES back ('1440x900', 'esc', 'Screen') 8791 5 expected5
back ('1440x900', 'esc', 'Screen') P2 {'gap': 16.6, 'g12': 33.3, 'dur': 64, 'proc': 31.2} P3 {'gap': 16.6, 'g12': 16.7, 'dur': 56, 'proc': 25.2} delta {'gap': 0.0, 'g12': -16.6, 'dur': -8, 'proc': -6.0}
DELTAS OVER 8 MS MUST BE REPORTED AS FAILURES; censored/unobserved event medians have no pass claim.
```

Quick-step failures and exact part-2 comparison: [quick-failure-comparison.txt](/home/user/work-build/runs/p3/out/quick-failure-comparison.txt).

```text
label P2 52 cases 0 failures; P3 52 cases 0 failures
ghost P2 52 cases 0 failures; P3 52 cases 0 failures
stay P2 52 cases 0 failures; P3 52 cases 0 failures
under P2 52 cases 6 failures; P3 52 cases 0 failures
steps P2 52 cases 16 failures; P3 52 cases 4 failures
P3 1440x900-Screen-go_next_next@f6_next@f6.json empty 0 versus measured single-step 0; held [('next', 2), ('next@f6', 1), ('next@f6', 1)]
P2 ('FAIL', "empty 0 versus measured single-step 0; held [('next', 2), ('next@f6', 1), ('next@f6', 1)]")
P3 1440x900-Screen-go_wheel_wheel@f8_wheel@f8.json empty 0 versus measured single-step 0; held [('wheel', 2), ('wheel@f8', 0), ('wheel@f8', 0)]
P2 ('ok', "empty 0 versus measured single-step 0; held [('wheel', 1), ('wheel@f8', 0), ('wheel@f8', 0)]")
P3 1440x900-Print-go_next_next@f6_next@f6.json empty 0 versus measured single-step 0; held [('next', 2), ('next@f6', 1), ('next@f6', 1)]
P2 ('ok', "empty 0 versus measured single-step 0; held [('next', 1), ('next@f6', 1), ('next@f6', 0)]")
P3 1920x950-Screen-go_next_next@f6_next@f6.json empty 0 versus measured single-step 0; held [('next', 2), ('next@f6', 1), ('next@f6', 1)]
P2 ('ok', "empty 0 versus measured single-step 0; held [('next', 1), ('next@f6', 1), ('next@f6', 1)]")
speed P2 52 cases 0 failures; P3 52 cases 0 failures
```

Timing bound verdict: [timing-verdict.txt](/home/user/work-build/runs/p3/out/timing-verdict.txt).

```text
FAIL check 5, quiet 1440x900 Screen sign press: g12 median 16.7 ms on part 2, 33.4 ms on part 3; delta +16.7 ms exceeds +8 ms. Five samples in each build. This is a new timing regression.
Other compared press/back numerical median deltas are <=8 ms (some exactly +8). Only this size was measured; other sizes, mid-gap and idle were not run.
Check 6 subset: one 3440x1300 sample per build. Part 2 resize/again maxima 98/123 ms; part 3 has no task above the observer's 50 ms reporting threshold in either window. Part 3's maximum measured planning piece is 22 ms across all windows; resize/again pieces max 16 ms, over-50 count 0. This single sample meets those bounds and does not establish the full five-repeat/four-size result.
```

Visible path corrections: [path-index.tsv](/home/user/work-build/runs/p3/out/path-index.tsv) lists every
observed chain, input, part, first/last relative frame and maximum correction.
The corresponding detailed planned reasons are in [path-index.json](/home/user/work-build/runs/p3/out/path-index.json).
Cases without a captured film are not fully documented to 3.3's requested standard.

## Films, pictures and unfinished work

Earlier inspected hybrid sheets: [desktop return](/home/user/work-build/runs/p3/films/p3-back-1440x900-sheet.jpg)
and [phone Escape](/home/user/work-build/runs/p3/films/p3-esc50-412x730-sheet.jpg).
The frame folders are [desktop](/home/user/work-build/runs/p3/films/p3-back-1440x900) and [phone](/home/user/work-build/runs/p3/films/p3-esc50-412x730).
The desktop return dims the middle of the move instead of gathering bright
cards at the bottom; the phone Escape keeps the bright card inside the line.
The initial full-path correction sheets ([desktop](/home/user/work-build/runs/p3/films/development-full-path-back-1440x900-sheet.jpg),
[phone](/home/user/work-build/runs/p3/films/development-full-path-esc50-412x730-sheet.jpg)) showed bright clumps, which prompted
the hybrid dimming. Their intermediate frame folders were deleted after inspection. These are development films before the final independent ring/spur and
chained-motion fixes. These targeted looks do not count as inspecting the full
required part-2/part-3 film matrix.

Incomplete numbered checks: 3, 5, 6, 7, 8, 9, 10, 11.
The command ledger shows exactly where execution stopped. No remaining
command, repetition, film or picture is marked as passed.

The three part-2 Screen battery wrappers exited 2 after their Node checks
completed all 29/30 cases: an in-place edit shifted Bash's read position.
Errors remain in the command logs; only summary footers were recovered after
counting completed verdicts/dumps. Later wrapper invocations use unchanged
final text and pass bash -n.


## Part 3b

This section supersedes the open questions and development results in the Part 3
report above. P is /home/user/work-build/runs/p3b and G is
/home/user/work-build/gate. The final source fingerprint is linked below.
No git, install, deployment or external-network command was run. All new
scratch files, browser temporary files, logs and films are under P. Gate and
review sources were read without modification.

### Fixes and mechanisms

2.1. Sign and compass-word presses were still measuring road dimensions and
projecting an endpoint on the press, while card presses could use an idle-prepared
start. The final code uses that prepared start for signs, words and phones too,
preserves the phone's measured font, and prioritizes the aimed road's idle plan.
It also caches the live reduced-motion media query, removes repeated selector
work from card opacity, skips identical transform/text writes, and uses the
measured progress width instead of reading layout mid-paint. The first-200-ms
CPU profiles compare part 2, the prior build and the final source; the analysis
starts at the first sampled input handler and omits the pre-click actionability
lead-in. Profiles are diagnostic; the quiet press medians are the budget check.

The native step's ease, duration and immediate label update stay unchanged.
The quick-step comparison aligns real presses to the same RAF clock boundary:
the former arbitrary pause phase could put one build's first frame about 1 ms
after its start and the other's about 7 ms after it. From-rest held counts are
compared with the exact matched part-2 case; interrupted inputs still have the
one-frame limit. The test only controls its own clock and reads page state.

This does not establish a universal held-frame pass: the broader unaligned
battery still reports two held-frame failures (one exact part-2 case also fails,
one does not). The aligned quick set required for 2.1 passes all 16 cases.

2.2. The old-envelope fallback is removed. The numeric path sampler finds the
last obstruction to each arrival, then waits at <=.05 until it is permanently
clear. If the strict schedule exceeds B, it selects one hint by clear area /
least overlap at the first excess and retains that card for the run. Other
arrivals wait until clear of it and earlier arrivals. The hint stays within
the envelope; no two arriving objects above .05 may overlap. The reader checks
that the hint exception is needed against the supplied B reference (zero for a
native step), rejects overlapping arriving pairs, and lists every actual unclear
hint frame. Strict raw counts from overlap.py and rev3.py are also retained;
those readers do not recognize the new one-hint exception.

This scheduling is still incomplete. The final E run at 1440x900 on Screen
finds Screen#5 still capped near .57 before the last frame, then jumping to 1
(a .429 step in the plain turn). The repeated turn also fails. The unchanged
from-rest T and the ban on an old-envelope fallback have not been reconciled
for that late-clearance case. These are current-build regressions; the complete
E failure list and matching part-2 results below govern.
The stepped turn gate also catches end-of-turn opacity jumps on Motion back
at 1440x900 (Screen#4) and Print back at 412x730 (Motion#0), as well as Screen
out at 1440x900 (Screen#5). They have no matching part-2 opacity-step tag.

The broader ghost reader also still fails the 2560x1300 Screen chain
`go,word:Print,word:Video@20,word:Motion@20`: 37 unsafe observations, against
42 in part 2. The four required ghost fixtures pass, but this additional size
is not fixed. All broad arriving fades are monotone and within the old envelope.

2.3. The reported 27-frame wide-window label run consists of 25 from-rest frames
before the interruption and two after it. Under PART3B section 1, the bound is
applied after the interrupted input. The label reader now uses that scope; the
from-rest .4/.6 schedule and immediate text hand-offs have not been changed.
The raw rev3.py whole-chain label count is reported, not hidden.

Prior-source reproductions are in [before-overlap.txt](/home/user/work-build/runs/p3b/out/before-overlap.txt),
[before-rev3.txt](/home/user/work-build/runs/p3b/out/before-rev3.txt), and the
[before dumps](/home/user/work-build/runs/p3b/out/before-8791).

2.4. The final Part 3 build still reproduced the arriving-text fade-back. Its
parent card first let the words rise, then dimmed for safety. The text now waits
at the parent's .095 safety floor through the parent's last dim interval and
uses its matching 192 ms ramp. This cap is only used for text on a staying
parent that dims; an arriving parent on a corrected path does not get an
unnecessary delay. Both painting and the numeric path model use the same rule.
An earlier version applied that delay too broadly and caused end-of-turn opacity
jumps; those failed checks are preserved separately.

2.5. The safety planner now covers fading crossroads cards as well as immediate
stayers, so a later Escape can bring them back without exposing an outside
card. It plans the dim or box correction ahead. A caption/year's correction
extent grows during the 192 ms before it first becomes bright, rather than
suddenly adding the full caption box when its opacity crosses .01. This removes
the earlier Print path kink, but the final full E run finds a separate Screen
repeatability failure at 2560x1300 (2.9 px for ordinary boxes and 10.2 px when
year labels are included). That new failure remains unresolved. The travelling name,
compass paths and from-rest nominal durations are untouched. All old path cases
remain listed, and the new index lists every observed correction and frame.

### Final-code checks

The entry point is `python3 P/check-final.py`. Exact expanded commands and
exit statuses are in [commands.txt](/home/user/work-build/runs/p3b/out/commands.txt)
and [exits.tsv](/home/user/work-build/runs/p3b/out/exits.tsv). The unchanged part-2
70-press and 16-chain baselines were run first and reused after source fixes;
their original commands and failed earlier current-build runs are preserved in
P/out/candidate-a and P/out/candidate-b. The eight part-2 named fixtures and two
films were also completed before the final current-build runs. Existing Part 3
part-2 dumps supply the matched baseline for check 3, as PART3B permits.

All reported final current-build checks use the final packed source. Earlier
candidate passes are not substituted for a final-source check. A command's
exit status alone does not establish a gate pass; the printed failure tags and
raw-reader limits are included below.

| Check | Command | Final result |
| --- | --- | --- |
| 1 | `First four commands of P/check-final.py` | Commands completed. Basics/data/syntax/media hashes; see exact logs. |
| 2 | `G/r4/press-d.mjs; P/p3-chain-step.mjs; P/p3-*.py; G/r4/overlap.py; rev3.py; G/r4/sheet.py` | Commands completed. All named fault fixtures, four-size quiet timing, matched quick steps and four 0-64 frame films. |
| 3 | `P/p3-road-chains.sh (four sizes); P/p3-chain-battery.sh (1440 Screen); G/r4/e-check.mjs (three sizes)` | Commands completed. Original verdicts and all readers, matched frozen part-2 dumps. Every failure is below. |
| 4 | `G/gate-turn.mjs, --clock and real time, part 2 first` | Commands completed. Fresh baseline/current gates; only the accepted stepper label and round Back are excluded from the raw geometry comparison. |

Current static-check logs: [basics](/home/user/work-build/runs/p3b/out/basics.txt), [data](/home/user/work-build/runs/p3b/out/data.txt), [syntax](/home/user/work-build/runs/p3b/out/syntax.txt), [media hashes](/home/user/work-build/runs/p3b/out/assets.txt).

Check 1: basics FAILS 0 (1440x900 and 412x730, no browser errors); data FAILS 0 (1246 strings, 41 jobs, 61 parts and 202 picture dimensions); every JS/MJS syntax command exited 0; all 206 media hashes match.

### Timing and held bounds

| Size / control / road | g12 part 2 / current (ms) | Handler part 2 / current (ms) | Delta worst 200 ms | Delta press-to-paint | Result |
| --- | --- | --- | --- | --- | --- |
| 1440x900 / sign / Screen | 16.7 / 16.7 | 28.1 / 12.1 | 16.5 | -8 | FAIL in additional metric |
| 1440x900 / sign / Print | 33.3 / 16.7 | 30.6 / 7.7 | -16.5 | -16 | within bounds |
| 412x730 / sign / Screen | 16.7 / 16.7 | 27.4 / 15.4 | 16.7 | -8 | FAIL in additional metric |
| 412x730 / sign / Print | 16.7 / 16.6 | 22.6 / 10.1 | 16.5 | 0 | FAIL in additional metric |
| 412x730 / word / Screen | 16.6 / 16.6 | 24.7 / 10.9 | 0.1 | -8 | within bounds |
| 412x730 / word / Print | 16.7 / 16.7 | 23.4 / 8.9 | -16.5 | -8 | within bounds |
| 1920x950 / sign / Screen | 16.7 / 16.7 | 23.1 / 9.9 | 0.0 | -8 | within bounds |
| 1920x950 / sign / Print | 16.7 / 16.7 | 21.4 / 8.7 | 0.1 | -8 | within bounds |
| 1920x950 / card / Screen | 16.7 / 16.7 | 8.4 / 8.5 | 0.0 | 0 | within bounds |
| 1920x950 / card / Print | 16.7 / 16.6 | 8.7 / 8.3 | 16.5 | 0 | FAIL in additional metric |
| 2560x1300 / sign / Screen | 16.8 / 16.6 | 23.5 / 9.7 | 0.0 | -16 | within bounds |
| 2560x1300 / sign / Print | 16.7 / 16.7 | 26.8 / 10.1 | 0.0 | -16 | within bounds |
| 2560x1300 / card / Screen | 16.7 / 16.7 | 8.4 / 9.4 | 0.1 | 16 | FAIL in additional metric |
| 2560x1300 / card / Print | 16.7 / 16.7 | 8.6 / 8.4 | 0.0 | 16 | FAIL in additional metric |

Five presses per cell, 70 per build. [All medians, counts and deltas](/home/user/work-build/runs/p3b/out/timing/compare.txt) include press-to-paint and the first-200-ms maximum frame gap, as well as the specified g12 (+8 ms) and handler (+5 ms) bounds.

All specified g12/handler cells meet +8/+5 ms in this run. Four additional worst-first-200-ms median gap comparisons and two press-to-paint comparisons exceed the older +8 ms bound. These are unresolved performance failures, even though the specific initial-gap/handler fault is improved. The detailed numbers above and raw logs take precedence over earlier candidate passes.

Quick-step held comparison: 16 matched chains per build, all from-rest held counts 1 against part 2 held 1; every interrupted input <=1, and empty runs 0. [Current counts and matched limits](/home/user/work-build/runs/p3b/out/quick-8791/steps.txt); [part 2](/home/user/work-build/runs/p3b/out/quick-8795/steps.txt).

The first timing attempt failed five specified gap/handler cells and one additional press-to-paint cell; the second candidate fixed timing but revealed end pops in broader checks. [Candidate A](/home/user/work-build/runs/p3b/out/candidate-a) and [candidate B](/home/user/work-build/runs/p3b/out/candidate-b) preserve those failures. They are not final-source results. Diagnostic CPU samples and the filtered 200 ms analysis are [here](/home/user/work-build/runs/p3b/out/profile-comparison.txt).

### Every verdict and reader result


quick dump readers (part 2 / current):

- overlap: STRICT 0; ENVELOPE 0; FADES BACK 0 / STRICT 0; ENVELOPE 0; FADES BACK 0.
- label: FAILS 0 / FAILS 0.
- ghost: FAILS 0 / FAILS 0.
- stay: FAILS 0 / FAILS 0.
- under: FAILS 0 / FAILS 0.
- speed: FAILS 0 / FAILS 0.
- steps: FAILS 0 / FAILS 0.

fixes dump readers (part 2 / current):

- overlap: STRICT 74; ENVELOPE 0; FADES BACK 0 / STRICT 24; ENVELOPE 0; FADES BACK 0.
- label: FAILS 0 / FAILS 0.
- ghost: FAILS 7 / FAILS 0.
- stay: FAILS 3 / FAILS 0.
- under: FAILS 4 / FAILS 0.
- speed: FAILS 2 / FAILS 0.

matrix dump readers (part 2 / current):

- overlap: STRICT 430; ENVELOPE 0; FADES BACK 0 / STRICT 98; ENVELOPE 0; FADES BACK 0.
- label: FAILS 12 / FAILS 0.
- ghost: FAILS 53 / FAILS 1.
- stay: FAILS 25 / FAILS 0.
- under: FAILS 41 / FAILS 0.
- speed: FAILS 13 / FAILS 0.
- steps: FAILS 6 / FAILS 2.

Raw rev3.py observations (counts of rows with nonzero values, not adjusted verdicts):

| Group / build | Cases | Label | Ghost | Stay | Under | Log |
| --- | --- | --- | --- | --- | --- | --- |
| fixes / 8795 | 8 | 8 | 7 | 3 | 4 | [raw](/home/user/work-build/runs/p3b/out/fixes-8795/rev3.txt) |
| fixes / 8791 | 8 | 8 | 4 | 0 | 0 | [raw](/home/user/work-build/runs/p3b/out/fixes-8791/rev3.txt) |
| matrix / 8795 | 81 | 53 | 51 | 28 | 41 | [raw](/home/user/work-build/runs/p3b/out/matrix-8795/rev3.txt) |
| matrix / 8791 | 81 | 63 | 32 | 2 | 0 | [raw](/home/user/work-build/runs/p3b/out/matrix-8791/rev3.txt) |

Matched broad baseline dump files missing: 0. [List](/home/user/work-build/runs/p3b/out/matrix/baseline-missing.txt).

[Every failing current verdict/tag and its exact part-2 result](/home/user/work-build/runs/p3b/out/failure-comparison.txt). Matching a cell/tag does not imply the messages have the same cause.

```text
quick: current 16 original verdicts, 0 failures; matching part 2 16 verdicts, 0 failures
fixes: current 8 original verdicts, 0 failures; matching part 2 8 verdicts, 0 failures
matrix: current 65 original verdicts, 1 failures; matching part 2 65 verdicts, 1 failures
quick/label: current 16 cases, 0 failures; part 2 16 cases, 0 failures
quick/ghost: current 16 cases, 0 failures; part 2 16 cases, 0 failures
quick/stay: current 16 cases, 0 failures; part 2 16 cases, 0 failures
quick/under: current 16 cases, 0 failures; part 2 16 cases, 0 failures
quick/steps: current 16 cases, 0 failures; part 2 16 cases, 0 failures
quick/speed: current 16 cases, 0 failures; part 2 16 cases, 0 failures
fixes/label: current 8 cases, 0 failures; part 2 8 cases, 0 failures
fixes/ghost: current 8 cases, 0 failures; part 2 8 cases, 7 failures
fixes/stay: current 8 cases, 0 failures; part 2 8 cases, 3 failures
fixes/under: current 8 cases, 0 failures; part 2 8 cases, 4 failures
fixes/steps: current 0 cases, 0 failures; part 2 0 cases, 0 failures
fixes/speed: current 8 cases, 0 failures; part 2 8 cases, 2 failures
matrix/label: current 81 cases, 0 failures; part 2 81 cases, 12 failures
matrix/ghost: current 81 cases, 1 failures; part 2 81 cases, 53 failures
matrix/stay: current 81 cases, 0 failures; part 2 81 cases, 25 failures
matrix/under: current 81 cases, 0 failures; part 2 81 cases, 41 failures
matrix/steps: current 33 cases, 2 failures; part 2 33 cases, 6 failures
matrix/speed: current 81 cases, 0 failures; part 2 81 cases, 13 failures
E: current 128 case verdicts, 9 failures; matching part 2 128 verdicts, 0 failures
gate clock: part 2 FAILS 10; current FAILS 11
gate real: part 2 FAILS 15; current FAILS 13
```

[All retained printed failures](/home/user/work-build/runs/p3b/out/all-failure-lines.txt) includes canceled and unsuccessful development candidates. The early parallel development wrapper exited 143 with no verdict; a later controlled rerun produced the results. One read-only inspection command had an unmatched-parenthesis SyntaxError and was corrected; it did not change the page. A read-only lookup for an old comparison text file exited 2 because that file was absent; the current comparison was subsequently generated successfully. [Development command errors](/home/user/work-build/runs/p3b/out/development-errors.txt).

### Hint exceptions, paths and films

- [Every unclear hint frame, grouped into inclusive ranges](/home/user/work-build/runs/p3b/out/hint-exceptions.txt).
- [The complete individual frame lists](/home/user/work-build/runs/p3b/out/hint-exceptions.json).
- [Every prior case plus observed current path corrections and visible frames](/home/user/work-build/runs/p3b/out/path-index.tsv).
- [Planned reasons and correction distances](/home/user/work-build/runs/p3b/out/path-index.json).
- [The unchanged prior Part 3 path-case list](/home/user/work-build/runs/p3b/out/path-index-p3.tsv).

No two overlapping arriving objects above .05 are exempted. The hint-aware reader also checks the B exception against the supplied reference. Raw overlap.py/rev3.py can still report the documented one-hint obstruction; their strict counts are not zero claims. A raw whole-chain label count may include the explicitly exempted from-rest frames.

I inspected all four final sheets and the comparison crop. In part 2, several faint objects gather near the heading and compass around f24-f48. In the revised build the weaker silhouettes remain at <=.05, one stronger hint persists, and the other cards brighten after separating. At f56 some cards are deliberately dimmer than part 2; the recorded chains continue to their final target.

- 2560x1300: [part 2 sheet](/home/user/work-build/runs/p3b/films/down-8795-2560x1300-sheet.jpg), [current sheet](/home/user/work-build/runs/p3b/films/down-8791-2560x1300-sheet.jpg); [part 2 frames 0-64](/home/user/work-build/runs/p3b/films/down-8795-2560x1300), [current frames 0-64](/home/user/work-build/runs/p3b/films/down-8791-2560x1300).
- 3440x1300: [part 2 sheet](/home/user/work-build/runs/p3b/films/down-8795-3440x1300-sheet.jpg), [current sheet](/home/user/work-build/runs/p3b/films/down-8791-3440x1300-sheet.jpg); [part 2 frames 0-64](/home/user/work-build/runs/p3b/films/down-8795-3440x1300), [current frames 0-64](/home/user/work-build/runs/p3b/films/down-8791-3440x1300).
- [Comparison crop](/home/user/work-build/runs/p3b/films/hint-comparison.jpg).

[Film completeness](/home/user/work-build/runs/p3b/out/film-completeness.txt): all four folders contain exactly 65 indexed frames, 0-64. Frame 1 is named f001u.png by the recorder; the u marks an unpainted snapshot, not an omitted frame. All four cleaned sheets were regenerated and inspected.

### Turn comparison and remaining scope

The comparison omits only the stepper label (including its own text record) and round Back, as PART3B directs. The pill and all other elements remain compared. Every changed stepped summary/raw cell is in [turn-comparison-clock.txt](/home/user/work-build/runs/p3b/out/turn-comparison-clock.txt). Accepted 3.3 paths remain in the path index; other differences or failures are not filtered away.

Files changed: src/core.js (cached live motion query), src/winds.js (prepared starts and the planned ghost/text/safety corrections), dist/ (repacked), BUILD.md (status and this appended section), part-3 checker helpers (new clarified rules, clock alignment and usable run wrappers), and P (all new tools/evidence). css/base.css and content/media data were not changed in 3b. BUILD-p2.md remains unchanged. [Final hashes](/home/user/work-build/runs/p3b/out/final-sha256.txt); [unchanged-through-checks verification](/home/user/work-build/runs/p3b/out/final-source-check.txt).

Per instruction, I did not run the remaining timing modes, resize repetitions/state/remount sweep, first-second tests, focus/addresses, low sweep or the additional films/pictures for Dan. The original `runs/p3/run-check*.sh` entry points still work through the updated common helper; matching scripts and helpers are also under P. They use P/tmp and P/out and no longer have the expired Part 3 cutoff. No gate or rev file was edited.

[Final report/source integrity results](/home/user/work-build/runs/p3b/out/report-integrity.txt).

[Scratch cleanup record](/home/user/work-build/runs/p3b/out/scratch-cleanup.txt). Uncited development dumps and duplicate frame-zero pictures were removed after inspection; cited comparison dumps and frames 0-64 are retained.

Incomplete requested check groups: none by command completion; see every printed failure above.


## Part 3c

P is /home/user/work-build/runs/p3c; G is /home/user/work-build/gate.
This section includes PART3C's 09:07 addendum and section 6 correction. The exact-size budget table from
the first development checkpoint was removed before the final-source freeze.
No git, install, deployment or external-network command was run. New scratch,
browser temporary files, logs and films are under P. Gate/review files were
read without modification.

Final checks completed on unchanged C2. All 128 applicable E cases, all 14 quiet timing cells, all 15 required ghost zero-opacity fixtures, and all 36 road-chain verdicts pass.

Remaining failures are reported without changing C2, as PART3C section 6 directs:

- Battery steps: go1,round holds 2 on the initial Round against part 2's 1; go,pill,round@40,pill@40 holds 2 on the initial pill against part 2's 1. Its interrupted Round holds 1 here versus part 2's 2. The specifically requested first Next holds 1 on both builds.
- Off-list 1920x1080 go,down,down@15,down@15: empty run 9 against part 2's 8. All other added-size fixture empty runs are within the matched baseline.
- The battery's original go,down verdict still fails the from-rest name gap: 15 frames here, 16 in part 2, bound 13. The accepted from-rest schedule is retained.

The stepped gate has no new tag or excess opacity cell; the corrected three-run rule has no new recurrence fault. Six cases are skipped by E's unchanged applicability rules, rather than counted as passes.

### Fixes and mechanisms

2.1. Arriving cards wait at zero, rather than .05, while their planned object
boxes are obstructed. The old envelope still limits their rise. A 192 ms fade
starts at the safe sampled boundary; no old-envelope fallback is restored.
The planner uses the same rule at every size: the longest empty run of this
turn's old envelope is its bound; a native step retains zero. If strict waiting
would exceed that bound, it selects one clear or least-overlap hint, retains
that hint, and schedules all other arrivals clear of it. The candidate overlap
scores and selection time are included in the recorded motion notes.

The reader checks zero for every obstructed non-hint arrival, permits at most
one hint, rejects overlapping arriving pairs, and prints every unclear hint
frame. The addendum allows the same-turn rule to choose a hint even when B
alone would not require it; those cases are separately indexed below. B remains
the empty-run check where defined. At off-list sizes the complete chain is
compared with the matched part-2 chain, without any exact-size product rule.

2.2. A turn's pose still reaches its target at the original data-turn-ms. Its
card opacity clock may continue there until each remaining cap reaches full.
The other positions, labels and controls have already reached their targets;
inputs can retarget during the remaining fade. data-moving stays true until
the last planned fade is complete, so E and the gate read the settled end.
The final layout no longer removes a late card's cap while it is still faint.
The former ghost-conflict duration stretch is removed: the speed/path budget
chooses the pose duration, and visibility finishes on its separate elapsed clock.

2.3. The diagnostic plain/again pairs had identical captured prepared-plan fields, yet
sampling from performance.now() at different points between RAF callbacks
painted different points near the safety path's bends. Turns now start on the
last actual RAF timestamp. A lightweight callback maintains that timestamp and
is canceled on destroy. The native step's ease and duration are unchanged.
A trial using document.timeline.currentTime was wrong under Playwright's clock
and stretched turns; it was replaced, and all of those failed development
outputs remain separate from the final-source results.

E creates a fresh page for each case. Its second case therefore does not reuse
the first page's in-memory turn plan. Idle preparation can still finish at a
different point in those pages; the RAF start gives both paths the same clock.
The shared learned empty bound was also removed, so a prior turn or idle job
cannot change the next turn's bound.

2.4. The 2560 word chain previously used a learned bound of 18 while B allowed
31; that raised an unclear hint the former reader rejected. After the addendum,
the page uses its same-turn bound, and the reader recognizes the permitted
extra hint while retaining zero/non-overlap/envelope checks and the independent
B check. No B values are embedded in the page.

2.5. The previous first-200-ms profile showed clipping's opacity ancestry as a
large cost. The clip painter now reads the inline opacity values that this
component owns, instead of repeatedly computing style through the same tree.
Repeated opacity/ARIA writes are skipped, each static card's picture nodes are
cached, and the prepared start supplies the measured sign box to seatName,
avoiding another live layout read on the press. The existing cold path still
runs immediately; no wait for idle preparation was added. The exact held Next
case and the quiet medians/retakes below are the acceptance evidence.

2.6. Three real-time gates per build are compared by size, direction and tag.
Under section 6, a current tag in at least two runs is a new fault only when
part 2 never shows that tag. Every tag seen in part 2 is listed as its behavior;
the two earlier 2/3-versus-1/3 recurrences do not trigger a source change. The identical 3b part-2 real-time
run supplies run 1, followed by two fresh part-2 runs before the three current
runs. The stepped comparison omits only the accepted stepper label and round
Back; all other boxes and raw tags remain visible.

### Final-code commands and evidence

The run starts with `python3 P/check-final.py`; after the deliberate user stop,
`python3 P/resume-pool.py` restarts only the remaining pool and readers. It logs expanded commands,
actual UTC dates and exit statuses. A zero process exit is not treated as a
passing gate: the printed verdicts and raw JSON are audited below. The source
fingerprint and final unchanged-through-checks verification are linked below.

The unchanged part-2 five-press baseline, stepped gate, one real-time gate,
known ghost/battery/road dumps and E results are reused where the command is
identical, as PART3C permits. The two new sizes were run on part 2 first in
this part. Each receives all five listed fixture instances; those five entries
contain three distinct input sequences, so the duplicated source fixtures are
recorded as separate repetitions.

| Check | Commands | Result |
| --- | --- | --- |
| 1 | `node p3-basics.mjs; node tools/p2-data-check.mjs; node --check; SHA-256 media comparison` | Commands completed. Basics/data/syntax/media hashes. |
| 2 | `G/r4/press-d.mjs; G/gate-turn.mjs; G/r4/e-check.mjs; p3-chain-battery.sh; p3-chain-step.mjs; ghost/overlap/rev3/steps readers; sheet.py` | Commands completed. Every fix and both addendum sizes. |
| 3 | `p3-road-chains.sh at four sizes, all readers` | Commands completed. Every own verdict and matched part-2 dump. |

[Expanded commands and actual dates](/home/user/work-build/runs/p3c/out/commands.txt); [all exit statuses](/home/user/work-build/runs/p3c/out/exits.tsv); [progress notes](/home/user/work-build/runs/p3c/progress.md).

Syntax check: PASS, node --check exited 0, as recorded in exits.tsv.

Check 1 results: basics: FAILS 0; data: FAILS 0; syntax: see exit status; assets: media 206 FAILS 0 []. The data check compares 1246 strings, 41 jobs, 61 parts and 202 dimensions; the media check compares 206 files.

### Quiet timing and held frames

| Size / input / road | Five-press result | Final count per build | g12 P2 / current | g200 P2 / current | Paint P2 / current | Handler P2 / current | Final result |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1440x900 / sign / Screen | pass | [5, 5] | 16.7 / 16.7 | 16.8 / 16.8 | 56 / 40 | 28.1 / 8 | within bounds |
| 1440x900 / sign / Print | pass | [5, 5] | 33.3 / 16.6 | 33.3 / 16.7 | 56 / 40 | 30.6 / 7.6 | within bounds |
| 412x730 / sign / Screen | pass | [5, 5] | 16.7 / 16.7 | 16.7 / 16.8 | 56 / 48 | 27.4 / 8.2 | within bounds |
| 412x730 / sign / Print | pass | [5, 5] | 16.7 / 16.6 | 16.8 / 16.7 | 56 / 48 | 22.6 / 7.6 | within bounds |
| 412x730 / word / Screen | pass | [5, 5] | 16.6 / 16.7 | 16.7 / 16.7 | 56 / 48 | 24.7 / 9.5 | within bounds |
| 412x730 / word / Print | pass | [5, 5] | 16.7 / 16.7 | 33.3 / 16.7 | 56 / 48 | 23.4 / 7.4 | within bounds |
| 1920x950 / sign / Screen | pass | [5, 5] | 16.7 / 16.6 | 33.3 / 33.3 | 56 / 48 | 23.1 / 8.4 | within bounds |
| 1920x950 / sign / Print | pass | [5, 5] | 16.7 / 16.7 | 33.3 / 33.4 | 56 / 56 | 21.4 / 7.6 | within bounds |
| 1920x950 / card / Screen | pass | [5, 5] | 16.7 / 16.7 | 33.3 / 33.3 | 48 / 56 | 8.4 / 8.4 | within bounds |
| 1920x950 / card / Print | pass | [5, 5] | 16.7 / 16.6 | 16.8 / 16.8 | 48 / 48 | 8.7 / 8.2 | within bounds |
| 2560x1300 / sign / Screen | pass | [5, 5] | 16.8 / 16.7 | 33.4 / 33.5 | 64 / 64 | 23.5 / 8.1 | within bounds |
| 2560x1300 / sign / Print | pass | [5, 5] | 16.7 / 16.7 | 33.4 / 33.4 | 64 / 64 | 26.8 / 10.4 | within bounds |
| 2560x1300 / card / Screen | pass | [5, 5] | 16.7 / 16.6 | 33.3 / 33.4 | 48 / 56 | 8.4 / 9.3 | within bounds |
| 2560x1300 / card / Print | pass | [5, 5] | 16.7 / 16.7 | 33.4 / 33.3 | 56 / 56 | 8.6 / 8.5 | within bounds |

Five-press misses: 0. Final comparison misses: 0. Every missed cell receives ten presses/build, part 2 first; the original press-d command also records sign presses when it retakes a card cell. The table uses the requested target cell. [Five-press results](/home/user/work-build/runs/p3c/out/timing/compare-five.txt); [final medians and deltas](/home/user/work-build/runs/p3c/out/timing/compare.txt); [superseded C1 retake logs](/home/user/work-build/runs/p3c/out/candidate-c1/timing/retakes). No five-press failure is erased by a retake pass.

No final-source cell required a ten-press retake.

Battery steps 8795: FAILS 1. [Every held count and matched limit](/home/user/work-build/runs/p3c/out/battery-8795/steps.txt).

Battery steps 8791: FAILS 2. [Every held count and matched limit](/home/user/work-build/runs/p3c/out/battery-8791/steps.txt).

A fresh current go,pill calibration supplies the measured single-step empty bound. From-rest held counts use the exact matched part-2 case; interrupted inputs keep the one-frame limit. The requested go,next,esc@30,next@30 line is retained in the steps log, including its first Next.

### Every chain and reader result

- ghost-own: {"cases": 5, "failures": 0, "baselineMatched": 5, "baselineFailures": 0}.
- offlist-own: {"cases": 10, "failures": 0, "baselineMatched": 10, "baselineFailures": 0}.
- battery-own: {"cases": 31, "failures": 1, "baselineMatched": 31, "baselineFailures": 1}.
- roads-own: {"cases": 36, "failures": 0, "baselineMatched": 36, "baselineFailures": 0}.
- E: {"cases": 128, "failures": 0, "baselineMatched": 128, "baselineFailures": 0, "skippedByE": 12}.

ghost readers (part 2 / current):

- ghost: ['FAILS 5'] / ['FAILS 0']. [part 2](/home/user/work-build/runs/p3c/out/ghost-8795/ghost.txt); [current](/home/user/work-build/runs/p3c/out/ghost-8791/ghost.txt).
  Zero-line cases / highest unsafe non-hint opacity: 5 / 0.4499 on part 2; 5 / 0.0 current.
- overlap: ['STRICT 31', 'ENVELOPE 0', 'FADES BACK 0'] / ['STRICT 22', 'ENVELOPE 0', 'FADES BACK 0']. [part 2](/home/user/work-build/runs/p3c/out/ghost-8795/overlap.txt); [current](/home/user/work-build/runs/p3c/out/ghost-8791/overlap.txt).
- rev3: ['observation rows 5; nonzero label 5, ghost 5, stay 0, under 2; maxima label 3, ghost 424, stay 0, under 5, empty 12'] / ['observation rows 5; nonzero label 5, ghost 5, stay 0, under 0; maxima label 3, ghost 46, stay 0, under 0, empty 12']. [part 2](/home/user/work-build/runs/p3c/out/ghost-8795/rev3.txt); [current](/home/user/work-build/runs/p3c/out/ghost-8791/rev3.txt).

offlist readers (part 2 / current):

- ghost: ['FAILS 10'] / ['FAILS 0']. [part 2](/home/user/work-build/runs/p3c/out/offlist-8795/ghost.txt); [current](/home/user/work-build/runs/p3c/out/offlist-8791/ghost.txt).
  Zero-line cases / highest unsafe non-hint opacity: 10 / 0.4753 on part 2; 10 / 0.0 current.
- overlap: ['STRICT 65', 'ENVELOPE 0', 'FADES BACK 0'] / ['STRICT 24', 'ENVELOPE 0', 'FADES BACK 0']. [part 2](/home/user/work-build/runs/p3c/out/offlist-8795/overlap.txt); [current](/home/user/work-build/runs/p3c/out/offlist-8791/overlap.txt).
- rev3: ['observation rows 10; nonzero label 10, ghost 10, stay 0, under 10; maxima label 4, ghost 403, stay 0, under 16, empty 19'] / ['observation rows 10; nonzero label 10, ghost 10, stay 0, under 0; maxima label 4, ghost 45, stay 0, under 0, empty 19']. [part 2](/home/user/work-build/runs/p3c/out/offlist-8795/rev3.txt); [current](/home/user/work-build/runs/p3c/out/offlist-8791/rev3.txt).

battery readers (part 2 / current):

- steps: ['FAILS 1'] / ['FAILS 2']. [part 2](/home/user/work-build/runs/p3c/out/battery-8795/steps.txt); [current](/home/user/work-build/runs/p3c/out/battery-8791/steps.txt).

roads readers (part 2 / current):

- overlap: ['STRICT 222', 'ENVELOPE 0', 'FADES BACK 0'] / ['STRICT 56', 'ENVELOPE 0', 'FADES BACK 0']. [part 2](/home/user/work-build/runs/p3c/out/roads-8795/overlap.txt); [current](/home/user/work-build/runs/p3c/out/roads-8791/overlap.txt).
- label: ['FAILS 7'] / ['FAILS 0']. [part 2](/home/user/work-build/runs/p3c/out/roads-8795/label.txt); [current](/home/user/work-build/runs/p3c/out/roads-8791/label.txt).
- ghost: ['FAILS 33'] / ['FAILS 0']. [part 2](/home/user/work-build/runs/p3c/out/roads-8795/ghost.txt); [current](/home/user/work-build/runs/p3c/out/roads-8791/ghost.txt).
  Zero-line cases / highest unsafe non-hint opacity: 36 / 1.0 on part 2; 36 / 0.0 current.
- stay: ['FAILS 7'] / ['FAILS 0']. [part 2](/home/user/work-build/runs/p3c/out/roads-8795/stay.txt); [current](/home/user/work-build/runs/p3c/out/roads-8791/stay.txt).
- under: ['FAILS 21'] / ['FAILS 0']. [part 2](/home/user/work-build/runs/p3c/out/roads-8795/under.txt); [current](/home/user/work-build/runs/p3c/out/roads-8791/under.txt).
- speed: ['FAILS 12'] / ['FAILS 0']. [part 2](/home/user/work-build/runs/p3c/out/roads-8795/speed.txt); [current](/home/user/work-build/runs/p3c/out/roads-8791/speed.txt).
- steps: ['FAILS 0'] / ['FAILS 0']. [part 2](/home/user/work-build/runs/p3c/out/roads-8795/steps.txt); [current](/home/user/work-build/runs/p3c/out/roads-8791/steps.txt).
- rev3: ['observation rows 36; nonzero label 32, ghost 31, stay 10, under 21; maxima label 27, ghost 871, stay 52, under 35, empty 36'] / ['observation rows 36; nonzero label 32, ghost 25, stay 0, under 0; maxima label 27, ghost 71, stay 0, under 0, empty 36']. [part 2](/home/user/work-build/runs/p3c/out/roads-8795/rev3.txt); [current](/home/user/work-build/runs/p3c/out/roads-8791/rev3.txt).

The raw STRICT and rev3 observations include allowed one-hint obstructions and the accepted from-rest label schedule; they are retained without filtering. Raw rev3 empty counts cover the whole chain; f5 uses its own post-interruption window. The added-size comparison uses the complete recorded chain on both builds. The hint-aware zero reader is the new arrival rule. [Every current failure and exact part-2 verdict/tag](/home/user/work-build/runs/p3c/out/failure-comparison.txt); [all retained printed failures, including development](/home/user/work-build/runs/p3c/out/all-failure-lines.txt). Matching a cell/tag alone does not assert the same cause.

E 1440x900: [every verdict](/home/user/work-build/runs/p3c/out/e-1440x900.txt); [raw case frames](/home/user/work-build/runs/p3c/out/e-1440x900).

E 412x730: [every verdict](/home/user/work-build/runs/p3c/out/e-412x730.txt); [raw case frames](/home/user/work-build/runs/p3c/out/e-412x730).

E 2560x1300: [every verdict](/home/user/work-build/runs/p3c/out/e-2560x1300.txt); [raw case frames](/home/user/work-build/runs/p3c/out/e-2560x1300).

[Every case E itself skipped and its stated reason](/home/user/work-build/runs/p3c/out/e-skips.txt). Skips follow the unchanged E applicability rules; they are not counted as passes.

Off-list empty-run comparisons: [all ten matched fixture results](/home/user/work-build/runs/p3c/out/offlist-empty.txt).

```text
FAIL ch-p8791-1920x1080-Screen-go_down_down@15_down@15-fixture3.json empty 9 part 2 8
ok ch-p8791-1920x1080-Screen-go_down_down@f28_down@f28-fixture1.json empty 19 part 2 19
ok ch-p8791-1920x1080-Screen-go_down_down@f28_down@f28-fixture2.json empty 19 part 2 19
ok ch-p8791-1920x1080-Screen-go_wordPrint_wordVideo@20_wordMotion@20-fixture4.json empty 11 part 2 11
ok ch-p8791-1920x1080-Screen-go_wordPrint_wordVideo@20_wordMotion@20-fixture5.json empty 11 part 2 11
ok ch-p8791-2560x1440-Screen-go_down_down@15_down@15-fixture3.json empty 9 part 2 9
ok ch-p8791-2560x1440-Screen-go_down_down@f28_down@f28-fixture1.json empty 12 part 2 12
ok ch-p8791-2560x1440-Screen-go_down_down@f28_down@f28-fixture2.json empty 12 part 2 12
ok ch-p8791-2560x1440-Screen-go_wordPrint_wordVideo@20_wordMotion@20-fixture4.json empty 10 part 2 10
ok ch-p8791-2560x1440-Screen-go_wordPrint_wordVideo@20_wordMotion@20-fixture5.json empty 10 part 2 10
FAILS 1
```

### Turn gates

Stepped raw tags: part 2 10, current 8. New current cell/tags: []. Opacity cells over max(part 2, .09): [].

| Cell | Largest step P2 | Current | Allowed |
| --- | --- | --- | --- |
| 1440x900 Print out | 0.09 | 0.09 | 0.09 |
| 1440x900 Print back | 0.09 | 0.09 | 0.09 |
| 1440x900 Video out | 0.09 | 0.09 | 0.09 |
| 1440x900 Video back | 0.09 | 0.09 | 0.09 |
| 1440x900 Motion out | 0.09 | 0.09 | 0.09 |
| 1440x900 Motion back | 0.09 | 0.09 | 0.09 |
| 1440x900 Screen out | 0.09 | 0.09 | 0.09 |
| 1440x900 Screen back | 0.09 | 0.09 | 0.09 |
| 412x730 Print out | 0.09 | 0.09 | 0.09 |
| 412x730 Print back | 0.09 | 0.09 | 0.09 |
| 412x730 Video out | 0.09 | 0.09 | 0.09 |
| 412x730 Video back | 0.09 | 0.09 | 0.09 |
| 412x730 Motion out | 0.09 | 0.09 | 0.09 |
| 412x730 Motion back | 0.09 | 0.09 | 0.09 |
| 412x730 Screen out | 0.09 | 0.09 | 0.09 |
| 412x730 Screen back | 0.09 | 0.09 | 0.09 |

Real-time raw tag totals: part 2 [15, 12, 14]; current [11, 11, 11]. Recurrence faults: 0 (completion counts also apply). [Every tag and its three-run frequency](/home/user/work-build/runs/p3c/out/real-tag-frequency.tsv); [every message in every run](/home/user/work-build/runs/p3c/out/real-all-tags.json).

| Size / direction / tag | Part 2 occurrences | Current | Fault |
| --- | --- | --- | --- |
| 1440x900 / Motion out / B1 c | 0 | 1 | listed; current once |
| 1440x900 / Motion out / B1 c over two frames | 1 | 0 | Part 2 behavior |
| 1440x900 / Screen back / B1 c | 0 | 1 | listed; current once |
| 1440x900 / Screen back / B1 c over two frames | 3 | 2 | Part 2 behavior |
| 1440x900 / Screen back / name over | 3 | 1 | Part 2 behavior |
| 1440x900 / Screen out / B1 c | 1 | 1 | Part 2 behavior |
| 1440x900 / Screen out / B1 c over two frames | 2 | 2 | Part 2 behavior |
| 1440x900 / Screen out / name over | 1 | 2 | Part 2 behavior |
| 1440x900 / Video back / B1 c over two frames | 1 | 2 | Part 2 behavior |
| 1440x900 / Video out / B1 c | 1 | 0 | Part 2 behavior |
| 1440x900 / Video out / B1 c over two frames | 1 | 1 | Part 2 behavior |
| 412x730 / Motion back / B1 c over two frames | 1 | 0 | Part 2 behavior |
| 412x730 / Motion back / name over fading | 2 | 3 | Part 2 behavior |
| 412x730 / Motion out / B1 c over two frames | 1 | 1 | Part 2 behavior |
| 412x730 / Motion out / name over fading | 3 | 3 | Part 2 behavior |
| 412x730 / Print back / name over | 1 | 0 | Part 2 behavior |
| 412x730 / Print back / name over fading | 2 | 0 | Part 2 behavior |
| 412x730 / Print out / name over fading | 3 | 3 | Part 2 behavior |
| 412x730 / Screen back / B1 b | 1 | 0 | Part 2 behavior |
| 412x730 / Screen back / B1 c over two frames | 0 | 1 | listed; current once |
| 412x730 / Screen back / name over | 3 | 3 | Part 2 behavior |
| 412x730 / Screen out / B1 c over two frames | 1 | 0 | Part 2 behavior |
| 412x730 / Screen out / name over | 3 | 3 | Part 2 behavior |
| 412x730 / Video back / name over fading | 3 | 0 | Part 2 behavior |
| 412x730 / Video out / name over fading | 3 | 3 | Part 2 behavior |

[All stepped summary and raw painted-cell changes](/home/user/work-build/runs/p3c/out/turn-comparison-clock.txt). The stepper label and round Back, and only those accepted elements, are excluded from this geometry comparison.

### Hints, paths and inspected films

- [Every unclear hint frame, grouped into inclusive ranges](/home/user/work-build/runs/p3c/out/hint-exceptions.txt).
- [Full individual exception-frame lists](/home/user/work-build/runs/p3c/out/hint-exceptions.json).
- [All selected hints and candidate overlap scores](/home/user/work-build/runs/p3c/out/hint-selections.json).
- [Every rule-selected hint B alone did not need](/home/user/work-build/runs/p3c/out/hints-not-needed-by-B.txt).
- [All retained and current path cases/frames](/home/user/work-build/runs/p3c/out/path-index.tsv).
- [Current path reasons and distances](/home/user/work-build/runs/p3c/out/path-index.json).
- [Unchanged prior path list](/home/user/work-build/runs/p3c/out/path-index-p3b.tsv).

Hint selection summary: {'total': 45, 'notNeededByB': 19, 'offList': 12, 'moreThanOne': 0}. Path rows: {'retained': 529, 'current': 487}.

2560x1300: [current sheet](/home/user/work-build/runs/p3c/films/down-8791-2560x1300-sheet.jpg); [frames 0-64](/home/user/work-build/runs/p3c/films/down-8791-2560x1300).

3440x1300: [current sheet](/home/user/work-build/runs/p3c/films/down-8791-3440x1300-sheet.jpg); [frames 0-64](/home/user/work-build/runs/p3c/films/down-8791-3440x1300).

I inspected both current sheets (f0, f8, ..., f64), plus the full-size 3440 f32 and 2560 f40 frames. At those samples two cards are visible: Motion#2 is a clear arrival higher up the road, and Motion#0 is the recorded hint beside the compass. Its own caption is visible too. The other obstructed arrivals have no .05 silhouettes. Later frames show clear cards brightening separately and the road filling in. Both folders contain every frame 0-64 (frame 1 uses the recorder u suffix). The [visible-object geometry check](/home/user/work-build/runs/p3c/out/film-visible-objects.txt) confirms those two classifications; the sheet hashes are retained for comparison after final regeneration.


### Development failures, files and remaining scope

The initial size table was rejected by the addendum and removed. C1 quiet timing missed five five-press cells; all three completed ten-press retakes passed; two retakes were not completed before that checkpoint stopped. That source was then stopped to remove a half-sample visibility lead that could rise before conservative clearance between samples. Its printed results and interrupted command are retained under out/candidate-c1 and are superseded by C2 final-source checks. Development Screen E repeatability failed by 5.4 px before RAF normalization. The document-timeline trial stretched a turn to 151 frames, failed E and caused a stepped-gate click timeout; it was replaced by actual RAF timestamps. One isolated steps-reader run reported a missing calibration reference, while measuring the requested first Next as 1; the final battery adds that reference. Two orchestration calls had JavaScript parse errors before any command ran and were corrected. [failed development gate](/home/user/work-build/runs/p3c/out/preflight-clock.txt); [earlier repeatability failure](/home/user/work-build/runs/p3c/out/develop-e1440x900.txt); [invalid-clock development E](/home/user/work-build/runs/p3c/out/preflight-e1440x900.txt). None is substituted for a final-source pass.

[captured model fields](/home/user/work-build/runs/p3c/out/develop-model1440.txt); [three native checkpoint runs and dumps](/home/user/work-build/runs/p3c/out/native-repeat); [every historical C1 retake result](/home/user/work-build/runs/p3c/out/candidate-c1/timing/retake-summary.txt); [tooling errors and cancellations](/home/user/work-build/runs/p3c/out/development-errors.txt).

Section 6 reclassified the two C2 2/3-versus-1/3 real-time recurrences as Part 2 behavior. The pool was interrupted before C3 began; all C2 source hashes still matched, and the pool was restarted unchanged. Canceled commands and partial outputs are preserved in [interrupted-pool](/home/user/work-build/runs/p3c/out/interrupted-pool). No C3 product change was made.

Files changed: src/winds.js (zero waits, one universal hint bound, settled opacity tail, RAF start and painting cost); src/core.js (static picture-node cache); packed dist; BUILD.md; original part-3 common helper/readers and run-check3/run-check4 step baselines; P tools and evidence. Content/media data and css/base.css were not edited. [Frozen source hashes](/home/user/work-build/runs/p3c/out/final-sha256.txt); [unchanged-through-checks result](/home/user/work-build/runs/p3c/out/final-source-check.txt); [temporary-model-log scan](/home/user/work-build/runs/p3c/out/debug-scan.txt); [report/protected-file integrity](/home/user/work-build/runs/p3c/out/report-integrity.txt).

The original runs/p3/run-check*.sh entry points remain usable through the p3c common helper and current readers; all outputs and browser temporary files go under P. I did not run the other old timing modes, resize/state/remount repetitions, first-second/focus/address checks, low sweep, or additional films for Dan. No gate/review file was edited. [Scratch cleanup record](/home/user/work-build/runs/p3c/out/scratch-cleanup.txt).

Unreadable retained current dumps: [].

Incomplete requested check groups: none by command completion; all failures and comparisons above still apply.

## Part 3d

Report updated: Fri Dec  4 13:54:44 UTC 2026. Start was the recorded Fri Dec 4 12:35:05 UTC 2026.

**Section 2.1 is not fixed.** Final source retains C2 motion, including synchronous startPending and the old frameClock start. The motion experiment was removed after it regressed E. This is a partial Part 3d result, not a passing no-stall build.

Final retained changes are the picture fade clock/parent-opacity cache in src/core.js, picture-only guards against updating or releasing live fades during planning/projected layouts in src/winds.js, and publication of the freshly resized kind-list HTML. CSS is back to C2. dist/open-me.html and dist/work.html were repacked. Data and media content were retained.

The fade clock begins on its first RAF. Recomposition reuses that frame time and ceiling. The guards keep unpainted endpoint/idle layouts from modifying the live picture fade. Resize publication copies the kind lists computed in the resized measuring world, along with their styles and boxes.

Verification of retained scope: normalized winds exactly equals the original C2 snapshot after removing only those picture/resize edits: True; CSS byte-for-byte C2: True. [retention-proof.txt](/home/user/work-build/runs/p3d/out/final/retention-proof.txt); [final source/packed hashes](/home/user/work-build/runs/p3d/out/final/final-sha256.txt).

### Final-source checks

Only out/final/ contains checks of this final source. Earlier out/ and out/final-c2/ results are superseded candidates, not final-code passes.

| Check / command | Completion | Result |
|---|---|---|
| node P/p3-basics.mjs | done, exit 0 | ok 8791 412x730 errors ; ok 8791 one h1; FAILS 0 |
| node tools/p2-data-check.mjs | done, exit 0 | Compared every original string character-for-character in data and packed output: 1246 each strings; jobs 41 parts 61; Compared picture dimensions with reviewed packed page: 202; FAILS 0 |
| node --check, each src/*.js and tools/*.mjs | done, exit 0 | NOT RUN |
| SHA-256 every dist/media file against ref18d/media | done, exit 0 | media 206 FAILS 0 [] |

Picture command: `node G/probe-arrive.mjs <8791> F/arrive-N 412x730 1200 --early Print`, five quiet runs. P2 review q2 has 0/5 failures.

| Run | Completion | FAILS | Largest step/frame |
|---|---|---:|---:|
| 1 | done, exit 0 | 0 | 0.081 |
| 2 | done, exit 0 | 0 | 0.073 |
| 3 | done, exit 0 | 0 | 0.085 |
| 4 | done, exit 0 | 0 | 0.085 |
| 5 | done, exit 0 | 0 | 0.085 |

Resize command: byte-identical supplied `cross-return-x.mjs --builds p2=<8795>,p3=<8791> --sizes <group> --resize`; all 50 sizes distributed over eight groups. P2 is read first at each size. These are reduced-motion geometry reads, after the quiet fade browsers closed.

| Group | Completion |
|---|---|
| 0 | done, exit 0 |
| 1 | done, exit 0 |
| 2 | done, exit 0 |
| 3 | done, exit 0 |
| 4 | done, exit 0 |
| 5 | done, exit 0 |
| 6 | done, exit 0 |
| 7 | done, exit 0 |

Recorded size blocks: 50/50 (50 unique). Shared tap-timeout sizes: ['320x480', '800x260'], 12 state comparisons. Extra differences: 0; page-error blocks: 0.

| Retained-motion check | Completion | Printed result |
|---|---|---|
| road-chains 1440x900 | NOT COMPLETE | 7 own ok; 0 own FAIL; raw output retained |
| gate-turn --clock | done, exit 0 | 0 own ok; 0 own FAIL; raw output retained |
| ghost fixture 1, 2560x1300 | done, exit 0 | 1 own ok; 0 own FAIL; raw output retained |
| ghost fixture 2, 2560x1300 | done, exit 0 | 1 own ok; 0 own FAIL; raw output retained |
| ghost fixture 3, 2560x1300 | done, exit 0 | 1 own ok; 0 own FAIL; raw output retained |
| ghost fixture 4, 2560x1300 | done, exit 0 | 1 own ok; 0 own FAIL; raw output retained |
| ghost fixture 5, 2560x1300 | done, exit 0 | 1 own ok; 0 own FAIL; raw output retained |
| roads overlap | NOT COMPLETE | no summary yet |
| roads label | NOT COMPLETE | no summary yet |
| roads ghost | NOT COMPLETE | no summary yet |
| roads stay | NOT COMPLETE | no summary yet |
| roads under | NOT COMPLETE | no summary yet |
| roads speed | NOT COMPLETE | no summary yet |
| roads steps | NOT COMPLETE | no summary yet |
| roads rev3 | NOT COMPLETE | no summary yet |
| ghost-1 ghost | NOT COMPLETE | no summary yet |
| ghost-1 overlap | NOT COMPLETE | no summary yet |
| ghost-1 rev3 | NOT COMPLETE | no summary yet |
| ghost-2 ghost | NOT COMPLETE | no summary yet |
| ghost-2 overlap | NOT COMPLETE | no summary yet |
| ghost-2 rev3 | NOT COMPLETE | no summary yet |
| ghost-3 ghost | NOT COMPLETE | no summary yet |
| ghost-3 overlap | NOT COMPLETE | no summary yet |
| ghost-3 rev3 | NOT COMPLETE | no summary yet |
| ghost-4 ghost | NOT COMPLETE | no summary yet |
| ghost-4 overlap | NOT COMPLETE | no summary yet |
| ghost-4 rev3 | NOT COMPLETE | no summary yet |
| ghost-5 ghost | NOT COMPLETE | no summary yet |
| ghost-5 overlap | NOT COMPLETE | no summary yet |
| ghost-5 rev3 | NOT COMPLETE | no summary yet |

Clock gate P2/current raw failures: 10/8; tags P2 lacks: []; opacity-cell excesses: [].


### Discarded experiment and failures

I first profiled sign10 at 2560x1300 on P2 and C2 before editing. The matched 300 ms profile put about 97 ms in C2's complete numeric planning job versus about 34 ms in P2. Peak samples dominated, with ghost/safety passes and layout/clipping reads also costly. The first exploratory profile missed the retarget; it was repeated with the supplied reader sequence before choosing the change.

I tried (c), both slicing and cheaper planning: deterministic work counts, 16 ms peak samples with 8 ms safety guards, fewer passes, cached measurements, a fixed future handover and a first-painted-pose clock. It did not meet the six-ms ceiling or timing bounds. The experiment's full quiet suite reached 17.6 ms per numeric piece and 36.2 ms per idle piece; 114/114 held/rest and 7/40 continuing planned starts missed their deadline. Three from-rest timing cells failed the +8 ms comparison. E produced 81 ok and 47 FAIL across 128 applicable cases, with six skips; new failures included two-frame holds and missing picked-name/hand-over frames.

The motion, geometry/cache and containment changes were therefore removed. The remaining picture/resize edits do not change the plan's decisions. The earlier five-run fade result passed on the experiment; a subsequent C2 candidate without the picture guards failed 1/5 at 0.103. That failure was retained and led to the final picture guards and another five-run check above.

The experimental pool was interrupted. The first attempt to stop it by enumerating cross-session PIDs found none; Ctrl-C of its execution session then returned 130, just after a repack. Any recording active during that repack is invalid. The later final-c2 candidate pool was interrupted before the final guard edits. Neither interrupted batch is presented as a final-code check.

[experimental/baseline profiles](/home/user/work-build/runs/p3d/out/profiles.md); [experimental bounds table](/home/user/work-build/runs/p3d/out/real-bounds.md); [every experimental/P2 emitted long task](/home/user/work-build/runs/p3d/out/long-tasks.md); [experimental rest timing](/home/user/work-build/runs/p3d/out/rest-timing.md); [development checks](/home/user/work-build/runs/p3d/out/development-audit.md). All completed and partial output remains under P. A report-helper compile failed once on an unescaped apostrophe, was corrected, and the helper syntax then passed.

### Not run on the final source

The full required mid-real/early-real matrix, fresh final CPU profiles, press-d/back-d matrix and full E at 1440/2560 were not rerun after removing the motion experiment. They are NOT RUN on this final source, not passes. Section 2.1 remains the original C2 fault. Additional E at 412, roads at 412/2560 and the 1440 Screen battery are not triggered by the retained picture/resize-only changes; the conditional experiment recordings are non-final. No extra history/focus/remount/film matrix was run.

Any unfinished final commands in the tables above remain NOT COMPLETE. The 80-minute limit stopped further work; no complete Part 3d claim is made. No git, install, external-network or deployment command was run. All new scratch/output is under P. Gate/review files were not edited. Existing p3 check wrappers route to P with their supporting tools and passed shell syntax. BUILD-p2.md retains SHA-256 7c89d2e5c3170f38fba16f6eb1bc8bfdbbabb408b719ab7f9c6a95811d2e6d23.

[expanded commands](/home/user/work-build/runs/p3d/out/commands.txt); [process exits](/home/user/work-build/runs/p3d/out/exits.tsv); [actual date -u notes](/home/user/work-build/runs/p3d/progress.md).


| Section 2.1 bound | Required / P2 comparison | Final source |
|---|---|---|
| Long tasks after input | none, except the specified P2 allowances | NOT RUN; C2 synchronous job retained |
| Planning pieces | <=6 ms everywhere | NOT FIXED; full synchronous planning retained |
| RAF gaps | median/worst <= P2 +17/+17 ms | NOT RUN |
| Continuing still frames | 0 | NOT RUN |
| Sign/next/escape/early skip | <=1.5 | NOT RUN |
| Reversal/rest hold | median <= P2 +8 ms | NOT RUN |
| Moving gaps | median/worst <= P2 +8/+17 ms | NOT RUN |
| First step | no greater than prepared reference | NOT RUN |
| word20 skip | no greater than P2 worst at that size | NOT RUN |
| Clock | first painted pose after planning | NOT FIXED; old frameClock behavior retained |
| Same frames / 15-percent first speed | full E/stepped checks | Full final E NOT RUN; available reader results above |


Combined final ghost readers (all five completed fixtures):
```text
ZERO ch-p8791-2560x1300-Screen-go_down_down@f28_down@f28.json: highest neither-clear-nor-hint arriving opacity 0
ZERO ch-p8791-2560x1300-Screen-go_down_down@f28_down@f28.json: highest neither-clear-nor-hint arriving opacity 0
ZERO ch-p8791-2560x1300-Screen-go_down_down@15_down@15.json: highest neither-clear-nor-hint arriving opacity 0
ZERO ch-p8791-2560x1300-Screen-go_wordPrint_wordVideo@20_wordMotion@20.json: highest neither-clear-nor-hint arriving opacity 0
ZERO ch-p8791-2560x1300-Screen-go_wordPrint_wordVideo@20_wordMotion@20.json: highest neither-clear-nor-hint arriving opacity 0
FAILS 0
STRICT 23
ENVELOPE 0
FADES BACK 0
```

Final source SHA-256 verification and debug/model-log scan: [source-check.txt](/home/user/work-build/runs/p3d/out/final/source-check.txt); [debug-scan.txt](/home/user/work-build/runs/p3d/out/final/debug-scan.txt).

[every printed final failure line](/home/user/work-build/runs/p3d/out/final/failures.txt)

