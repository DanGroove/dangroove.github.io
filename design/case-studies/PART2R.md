# Part 2r: the HubSpot and Drupal badges in their brand colours

One small change on top of 427a1a1. Everything else must behave exactly as 427a1a1 builds it.

Dan's comment on the staging preview (12-07), on 39 Spadina Road's Under the surface list: "can you use HubSpot's
brand color(s)? same for drupal". The HubSpot badge (`.app-hs`, the HubSpot email layer) and the Drupal badge
(`.app-dr`, the web listing layer) share the grey look of `.app-all` today. Give each its brand colour as the tile, with
white letters, the way the staging preview already shows it:

- `data.js`, with the page's other colour tokens: `"app-hubspot": "#FF7A59"` (HubSpot's sprocket orange) and
  `"app-drupal": "#009CDE"` (Drupal Blue).
- `css/base.css`: `.app-all` keeps its look (Land tile, Note letters, the inset ring). Add
  `.app-hs { background: var(--app-hubspot); color: var(--tone-1); }` and
  `.app-dr { background: var(--app-drupal); color: var(--tone-1); }`. These two have no ring, like the Adobe badges.

**Proof**, by a fresh load of `#spadina` at 1440x900 with a mouse and at 390x844 with touch (load
`dist/case-studies.html` for the phone size: `preview-body.html` has no viewport tag):
- In the Under the surface list and in the round marks of the web listing and HubSpot email layers, each `.app-hs` has
  computed background `rgb(255, 122, 89)`, each `.app-dr` `rgb(0, 156, 222)`, both with white letters and no
  box-shadow.
- On all seven case studies, every other badge (the Adobe ones and `.app-all`) keeps its computed background, colour
  and box-shadow from before.
- The packed page differs from the before only in these rules and tokens.
- One screenshot of 39 Spadina Road's Under the surface list per size, after the change only.

## Checks and limits

- Before you change anything, pack the current source to `$RUN/2r/before/` with `--out`: that is the before for every
  comparison. When done, pack into `dist/`.
- `node --check` on every script; `node tools/check.mjs`; `node tools/check.mjs --packed dist/case-studies.html`:
  0 errors each.
- Real input only. Name new tools `tools/part2r-*.mjs`; write their output to `$RUN/2r/`.
- Keep it light: about 10 minutes, no films or timing runs, no sizes beyond the two above.
- Add a short "Part 2r" section to `BUILD.md`. No git commands that write; no client media in the repository.
