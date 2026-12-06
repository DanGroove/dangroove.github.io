# Part 2p: Spadina's four signed-off lines are final, and no case study has the replay button

Two small changes on top of 5983242. Everything else must behave exactly as 5983242 builds it.

## 1. 39 Spadina Road: four lines are final

Dan signed off these four lines as they stand in 5983242 (12-06, on the staging preview): the flyer layer's My part,
the animation layer's My part, the case study's brief and its took line. Their words do not change. They stop being
drafts:

- `data.js`, case `spadina`: drop `"draft": true` from `brief`, `took`, the `flyer` layer's `part` and the `anim`
  layer's `part`. Keep each as `{"text": ...}` with its words exactly as they are.
- `src/30-dig.js` renders these fields with `d()`, which marks text as a draft whatever its flag says. Render them with
  `copy()`, which follows the flag: `${c.brief ? copy(c.brief) : d(UI.briefBlank)}`,
  `${c.took ? copy(c.took) : d(UI.tookBlank)}` and `${copy(s.part)}`. The fill-in brief and took lines stay marked as
  drafts. Every other My part line is still flagged, so it still shows as a draft. The LinkedIn post's words and every
  other line of 39 Spadina Road stay drafts.

**Proof**, in review mode (`?review`) at 1440x900, by a fresh load of each case study's address: on `#spadina` the page
has exactly four fewer `.d` spans than before, and those four are the lines above, with unchanged words. On each of the
other six case studies, the `.d` spans and their text are unchanged, including the fill-in brief and took lines.
Without `?review`, the text of every case study is unchanged apart from the button in section 2.

## 2. No case study has the replay button

Dan's note on the staging preview (12-06): take "Watch it come together, from the bottom up" off the other six case
studies too, so no case study has it. 39 Spadina Road lost its button in part 2o. Remove the button and the replay it
starts:

- `src/30-dig.js`: Bedrock's actions hold only the Next chest pill (`.a-nextc`) on every case study. Remove
  `startTour`, `stopTour`, the `tour` state, the `touring` class and the `.a-tour` bindings, including the listener
  that stopped the replay on wheel, touch, pointer and key input. Drop every call to `stopTour()` and the `tour`
  branches in `cUpdate` and in the step control's press, which now always steps. `v.process` and Spadina's
  `"order": "process"` were only for the replay; they go too.
- `data.js` UI words: `watch`, `watchSteps` and `stop` ("Stop the replay") go if nothing else uses them.
- Leave the widgets' hooks (`play`, `rest`, `hold`, `hit`, `load`, `pause`) and the `hooks` map in place, even where
  the replay was their only caller; list any that nothing calls now. Update comments that describe the replay.
- Older part tools that press `.a-tour` record earlier parts. Leave them as they are and do not run them.

**Proof**, at 1440x900 with a mouse and at 390x844 with touch, on all seven case studies, each loaded fresh at its
address: step down with the step control from the top to Bedrock, then press it once more to go back to the surface.
Record the control's label at every stop: the sequence equals the before's. At Bedrock: no `.a-tour`; `.a-acts` holds
one button, `.a-nextc`, with the before's label; pressing it opens the next case study as before. Report each case
study's Bedrock block height (`.a-bed`) before and after at both sizes; 39 Spadina Road's must be unchanged (0.5 px).
Take one screenshot of Bedrock per case study and size, after the change only.

## Checks and limits

- Before you change anything, pack the current source to `$RUN/2p/before/` with `--out`: that is the before for every
  comparison. When done, pack into `dist/`.
- `node --check` on every script; `node tools/check.mjs`; `node tools/check.mjs --packed dist/case-studies.html`:
  0 errors each.
- Real input only (mouse, keyboard, touch on phones). Name new tools `tools/part2p-*.mjs`; write their output to
  `$RUN/2p/`.
- Keep it light: about 20 minutes, no films or timing runs, no sizes beyond the two above.
- Add a short "Part 2p" section to `BUILD.md`: Dan signed off the four lines on 12-06, so the earlier notes that call
  them proposed drafts are history. No git commands that write; no client media in the repository.
