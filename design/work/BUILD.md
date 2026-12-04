# Work page, part 3

Status: Part 3b incomplete: unresolved failures remain; requested check commands completed. See Part 3b below.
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
