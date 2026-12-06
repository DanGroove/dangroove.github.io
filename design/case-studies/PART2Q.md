# Part 2q: the Bedrock words of the other six case studies

Data only, on top of d2330f2. Everything else must behave exactly as d2330f2 builds it.

Dan signed off these lines on 12-06 for the Bedrock of the six case studies that still show the fill-in brief and took
lines. They are final: no draft flag. In `data.js`, give each case study a `brief` and a `took` written as plain
strings, exactly as below (the curly apostrophe as `\u2019`, as in the rest of data.js). Put them where 39 Spadina
Road has its own, right after `tools`. Make the Move's empty `"brief": ""` goes. The HMC 2020/21 Annual Report's brief
and Make the Move's took line are in Dan's own words: keep them exactly as they are.

- `buildings` (Toronto's Notable Building Series):
  - `"brief": "Turn the broker\u2019s weekly pick of a notable Toronto building into a LinkedIn series, with every episode cut, captioned and dressed so the whole run looks like one show.",`
  - `"took": "Build the templates first, and every week after gets easier.",`
- `move` (Make the Move):
  - `"brief": "Bring the reasons to work at Lennard to life on the careers page, starting from one still infographic, and make them play well on desktop and on phones.",`
  - `"took": "Give each reason its own moment.",`
- `lennietv` (LennieTV):
  - `"brief": "Rebuild the monthly Deal Board for the office screens so each month\u2019s deals go up in the same look, and give the show around it graphics to match.",`
  - `"took": "Design for the screen across the room, not the one on my desk.",`
- `hmc-website` (HMC website redesign):
  - `"brief": "Give hmcconnections.com a fresh look and a clearer structure, from the site map to every page design.",`
  - `"took": "Plan the structure before you design a single page.",`
- `hmc-report` (HMC 2020/21 Annual Report):
  - `"brief": "Tell the story of HMC\u2019s year in one report, with each program\u2019s results easy to take in at a glance. Work with multiple people to gather all the required information for the project.",`
  - `"took": "Pull out the big numbers and let them do the talking.",`
- `oneburlington` (OneBurlington logo redesign):
  - `"brief": "Redesign OneBurlington\u2019s logo with a new mark and wordmark to replace the one they had.",`
  - `"took": "Show the client options, but keep the one you believe in.",`

Since part 2p the page renders a brief or a took line with `copy()`, so a plain string shows without the draft mark.
No code changes, no media changes.

**Proof**, by a fresh load of each case study's address:
- In review mode (`?review`) at 1440x900: each of the six shows these words in its Bedrock, compared exactly as text
  after decoding, and neither line is a `.d` span. Each of the six has exactly two fewer `.d` spans than before (the two
  fill-in lines); 39 Spadina Road's are unchanged.
- Without `?review`: the text of each case study is unchanged apart from its two Bedrock lines.
- At 1440x900 with a mouse and at 390x844 with touch (load `dist/case-studies.html` for the phone size:
  `preview-body.html` has no viewport tag): step down to Bedrock with the step control. At the stop where Bedrock's
  Next chest pill is in view, the whole pill is on screen and nothing covers it, including the step control; press it
  and the next case study opens, as before. Report each Bedrock's inner height (`.a-bed-in`) before and after at both
  sizes, and take one screenshot of Bedrock per case study and size, after the change only.

## Checks and limits

- Before you change anything, pack the current source to `$RUN/2q/before/` with `--out`: that is the before for every
  comparison. When done, pack into `dist/`.
- `node --check` on every script; `node tools/check.mjs`; `node tools/check.mjs --packed dist/case-studies.html`:
  0 errors each.
- Real input only (mouse, keyboard, touch on phones). Name new tools `tools/part2q-*.mjs`; write their output to
  `$RUN/2q/`.
- Keep it light: about 15 minutes, no films or timing runs, no sizes beyond the two above.
- Add a short "Part 2q" section to `BUILD.md`. No git commands that write; no client media in the repository.
