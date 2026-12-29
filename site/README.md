# Site staging

The whole site behind one private preview link, for review before anything goes to danialendrawes.com. The preview
opens straight on the journey, as the domain will. The staging cover (each build's notes, the stand-ins, the sketches
and the launch checklist) is an artifact of its own beside it, and its links open the preview in a new tab at a plain
`#name` (the only part of a preview's address the viewer passes on), which the preview's front page turns into the
site address it stands for: `#case-studies`, `#review` (draft marks), `#talk-b`, `#pair-a-b` and so on.
Staging reads each page at a pinned commit (or a checked local file) and never writes to a page's branch.
Only this staging work publishes the preview. Since Dec 9, 2026 the same build is what danialendrawes.com serves:
see Launch and deploy.

## Build, check, publish

```sh
node site/tools/assemble.mjs           # builds site/dist/publish/ from site/site.json
node site/tools/check.cjs              # real clicks, keys and taps on every join; writes site/dist/check/
node site/tools/assemble.mjs --record  # the build you publish: adds it to site/builds.json
```

`site/dist/` is not committed. `dist/build.json` lists every file with its size and hash, the totals against the
preview's limits (511 files and 256 MB per version; 255 files and 64 MB per publish) and the publish batches:
publish `dist/publish/index.html` as the page, each batch's files with `root` set to `site/dist/publish`, in order,
to the same preview link. The cover goes to its own link: `dist/cover/index.html` as the page, with `root` set to
`site/dist/cover` and its pictures and font as files (`cover.update` lists the changed ones). Both links are kept
outside the repo, in the file `site.json` names under `cover.links` (`{"preview": "...", "cover": "..."}`).

Once a build is published, keep its `dist/build.json` (outside the repo, for example
`/home/user/stage/published/build-N.json`). `assemble.mjs --since=<that file>` then also lists only the files that
changed (`update` in `dist/build.json`), so the next publish sends those and the page, not every picture again.
Files the update drops (`update.removed`) go in the same publish as `null` (build 15 dropped the cover's pictures
from the site preview this way). The office map's `MAP-DATA.md` is sent
with its type named (`text/markdown`), so the preview serves it as text, as GitHub Pages does.

The cover's pictures of the sketches come from `node site/tools/shots.cjs` (real presses on the assembled build,
saved as WebP to the folder named in `site.json` under `cover.shots`, outside the repo). Assemble, take the
pictures, then assemble again so the cover carries them.

The cover's side by side review of the step control comes from `node site/tools/controls.cjs` (`--only=journey,
cases,work` to redo some): it measures each page's pill and round button at 1440x900 and 390x844, under the
pointer, held pressed, with keyboard focus (after a key press, as a keyboard user's would be) and with reduced
motion, and saves `controls.json` and the `ctl-*.webp` pictures to the same folder. Run it on an assembled build,
then assemble again.

`check.cjs` options: `--only=files,cover,hero,header,back,cases,work,review,takes,map,mini`, `--port=8802`, `--out=check`.
`cover` opens every `#name` on the front page (each must open its site address) and checks the cover itself.
`header` measures the single header on all three pages at 1440x900, 1024x768, 1366x650, 390x844 and 844x390 (and
that nothing of staging's hangs over them). `back` opens the preview (its front page must hand over to the journey,
which plays its loader, and leave no entry in the history), leaves the journey by real presses and comes back to it
(header, Menu, the mark, Back), writing down every frame from the first, and checks that a reload still plays the
loader.
`mini` steps through the journey at 1920x890 (2x) and 1440x900 and checks the minimap's view box on every frame: a
closed rectangle inside the minimap, on the part of the map the window shows.
`serve.cjs [port]` serves the build locally as the preview does (`<page dir>/__orig.html` serves a page as it
came in, for comparisons; `/__cover/` serves the cover).

## Launch and deploy

danialendrawes.com is the `gh-pages` branch (GitHub Pages with the custom domain). It went live on Dec 9, 2026 with
staging build 53. A deploy is a build Dan has seen in the preview, made for the domain:

```sh
node site/tools/assemble.mjs --record
python3 -I site/tools/domain.py --work-media <Work's media folder>   # writes site/dist/domain/
python3 -I site/tools/takedown.py --tree site/dist/domain            # while site/takedown.json is in use
python3 -I site/tools/seo.py --tree site/dist/domain --live <gh-pages checkout>
node site/tools/seo-check.cjs --tree=site/dist/domain                # nothing goes live with a problem listed
node site/tools/input-check.cjs --tree=site/dist/domain              # the same for this one
```

`seo-check.cjs` opens every page; `input-check.cjs` tries what the code review of Dec 22, 2026 found broken, by
fingers, keys, the wheel and the browser's Back: Look closer and Back, one picture per swipe, zoom, the browser's own
shortcuts, pictures that didn't arrive, and the hammer game's pack. It also presses the links off the site, and holds the
header to one place on every page with the scroll bars Windows draws, which Playwright hides unless told not to, and
watches the home page's first frames with motion reduced, where nothing of the picture may show before the picture
(`--only=back,swipe,zoom,keys,pictures,links,header,start,hammer`).

`domain.py` puts `site/` at the root, turns Work's card pictures back into files, puts the clips the preview had to
shrink back at full size, gives the 404 page root addresses, adds `CNAME` and an empty `.nojekyll`, and refuses any
file that carries the preview label. Work's pictures and clips are not in this repo; the live copies are on
`gh-pages` under `work/media/`. Serve the tree from its root to test it, then make it the whole content of a
`gh-pages` checkout (old files removed), commit and push; GitHub publishes it in about a minute. Every deploy needs
`CNAME`, or GitHub Pages drops the domain. The way back is the previous `gh-pages` commit (the under construction
page is 6014dce).

## Search

`seo.py` is the last step of a deploy, and only of a deploy: the preview keeps its `#` addresses. The site draws every
word by script and opened its case studies and pieces at a `#`, so search engines saw three nearly empty pages. The
step gives each case study, road and piece a page at an address of its own (`/case-studies/hmc-annual-report/`,
`/work/print/`, `/work/print/melanoma-canada-booklet/`), with its title, description, share picture, structured data
and its words and links in the file. Nothing a visitor sees or presses changes, About and its link aside: the text
version never shows where script runs, and the page takes it out once it has drawn its own.

- **A deploy that skips it takes those pages off the site**, and every link to them ends on the 404 page. An address
  that has been live never changes.
- `seo.json` holds what search engines read: titles, descriptions, addresses, Dan's details and the visitor counter
  (Cloudflare Web Analytics, on every page, 404 included). A new case study or piece without an entry stops the step.
- The words come from the pages' own data after the takedown, so a piece that is off the site is in none of this.
- `home.line` in `seo.json`, when it is there, is the greeting's second sentence on the home page: the one change here
  that a visitor sees.
- Its edits to the pages are exact swaps with a set count. If it stops, a page changed shape: read the new code, then
  change the swap.
- `share/`: a picture per case study and piece for when its link is shared, taken from the site by `share.cjs` (serve
  the tree, run it, run `seo.py` again on a fresh tree). A page without one keeps the site's share picture.
- `about/`: the About page (`/about/`), a page about Dan by name for searches of his name. It is a plain file with its
  words in it; `seo.py` fills in its head, puts its photos in `media/`, and adds its link to every header, the phone
  menu and the 404 page. The photos come straight from Dan's own files, never from a copy that carries the preview
  label.
- `projects/`: Current projects (`/projects/`), what Dan is making now: ChoreoDeck and Fizzlings. Built like `about/`: a
  plain file with its words in it, its media copied to `media/`, its link in every header, the phone menu and the 404
  page. From 720 to 899 px wide the header says Projects, because the whole name doesn't fit. ChoreoDeck's clip is the
  timeline on choreodeck.com, filmed one moment at a time, without the strip under it; the game's screens are from its App
  Store page. Its links off the site open in a new tab, and `input-check.cjs` presses each one. A word
  that waits for Dan carries `class="todo"`, and `seo.py` stops on it unless `SITE_MOCKUP=1` is set for a preview.
- Every link that leads off the site opens in a new tab (Dan, 12-28), with `rel="noopener"` and never `nofollow`, so it
  counts for the site it names; `seo-check.cjs` looks at every page for one that doesn't.
- Old `#` addresses still open and turn into the new ones.
- `--live` lets a page whose words did not change keep its date in the sitemap. Google reads the sitemap again by
  itself (submitted in Search Console on Dec 21, 2026).

## What is where

- `site.json`: each page's recipe and pin, the cover's notes, the stand-ins and the launch checklist.
- `staging-kit/joins.js`: the only code staging adds to a page, one `<script>` right after its
  `<meta charset>`. It turns the headers' words into links and gives the three headers one look and place (the
  single header), relabels the map's buttons by where they lead, follows every join, and holds the Let's talk
  panel and the phone menu. `?talk=a|b` and `?menu=a|b` swap in the other
  sketches, which the cover opens through the front page (they ride along every join, like `?review`). The live
  site carries it too, until each page wires its own joins and the shared header replaces the stand-ins.
  The header's right side, and each page's right side under it, count from the window's edge: on Windows a scroll bar takes
  room from a page that scrolls, which moved the menu 10 to 15 px between pages.
  It also holds what every page shares with the browser: Alt, Ctrl or Cmd with an arrow stays the browser's, a picture
  that didn't arrive is asked for again, and Back closes an open Look closer.
- `cover/front.mjs`: the site preview's front page. It opens the journey at once (leaving no entry in the history),
  or the site address of a `#name` the cover links to. The domain build leaves it out: there the journey is the root.
- `cover/cover.mjs`: the staging cover, an artifact of its own (review only, never part of the site).
- `tools/`: `assemble.mjs`, `check.cjs`, `controls.cjs`, `serve.cjs`, `shots.cjs`, and for the domain `domain.py`,
  `takedown.py`, `seo.py`, `seo-check.cjs`, `input-check.cjs` and `share.cjs`.
- `patches/`: staging's patches on a page's own code (page option `patches`), each a list of exact find and replace
  pairs with why it exists and until when. A fix Dan asks for on the preview that belongs to a page shows here at
  once, while the page's thread folds the same change into its source; then the pin moves and the file goes. Each
  find must be in the pinned page exactly once, and a pin that already holds a replace stops the build, so a patch
  never outlives its change. The byte check applies the files itself. Now, from the code review (Dan 12-22):
  `case-studies-review-fixes.json`, pictures that failed once, zoom in Look closer and its step for Back; and
  `journey-hammer-edge.json`, the hammer game's pack turning only at the edge ahead. From Dan's note of 12-28 on the
  menu that moved: `case-studies-steady-header.json`, the page's right side counted from the window's edge. From Dan's
  yes of 12-29: `journey-callouts-wait.json`, the picture's callouts waiting for the picture where motion is reduced.
  From Dan's ask of 12-29 for plainer sentences: `journey-plain-words.json`, `case-studies-plain-words.json` and
  `work-plain-words.json`, wording only. (`seo.py` marks a Work piece Dan only took part in by a role, or by the words
  "isn’t mine" or "worked on": keep one of them in such a piece.)

## Rules the kit keeps

- A page that opens a picture over itself calls `stgOver(close)` and gets back what to call when the picture closes
  some other way (`done()`, or `done(true)` when the page itself moves on). The picture then has a step of its own in
  the history at the same address, so Back closes it, no step is left behind, and the visitor counter isn't told.
- An `<img>` that fails is asked for again after 3, 9 and 27 seconds, and at once when the connection returns. A page
  that loads pictures its own way uses the same clock: `stgAgain(key, ask)` when one fails, `stgAgain(key)` once it is
  there or nobody wants it any more.
- A page file changes by that one line only, plus its font: every page packs the same Outfit file, so where a
  page's `@font-face` carries those very bytes the assembler points it at one shared copy
  (`staging-kit/fonts/`, preloaded on the kit's line) and the font is fetched once for the whole site. The check
  rebuilds each page from its source this way and compares every byte. Pictures and clips are copied unchanged.
- Moving between pages fades through Ink (a view transition between pages: Chrome, Edge, Safari 18.2+; other
  browsers and reduced motion simply load the page). The mark holds still where both pages show it: each page
  names its mark only when it is in view and on top (or under the panel's own drawing of it). A page coming in
  from another staging page waits to show until it is parsed (`<link rel=expect>`), and where its mark is drawn
  a frame later (the trench and Work start once the font is ready) the old mark stays solid until it is there.
- Back on the journey from another staging page (a header link, the menu, the mark, a hand-off or Back), the
  loader and the entrance are skipped: the hero's own `skip-loader` class hides the loader from the first paint,
  the header shows at once, and the rest of the hero waits unseen until the hero sets `window.__ready`, when the
  kit ends the loader through the hero's own handle (`__hero.entrance(null)`) and the rest fades in. A first
  visit, a reload or opening the preview still plays it. Where from comes from the Navigation API
  (`navigation.activation`), else the referrer. The journey's own code takes this over at launch.
- Joins are relative, so the same tree works inside the preview and on the domain.
- The map's chest buttons are matched by the map's own hook, `data-chest` (the hoard's id) on the open piece popup,
  and by the first line of `.pop-k` (where the piece is from) when it is missing. The journey's pieces load from
  `media/` beside it. From 7a178fb the map commits them (label-free originals, Dan's OK of 12-04), so the recipe's
  `mediaPath` reads them from the pinned commit and the files check compares every byte with it; a recipe's `media`
  (a folder staged in the container) is only for a commit that keeps its pieces out of git.
- Resume links (Let's talk, the phone menu, RESUME at the journey's end) open `Danial-Endrawes-Resume.pdf` at the
  site's root in a new tab: his public one-page PDF, copied from the project's `resume/final-figma/` into the container
  and pinned by md5 in `site.json` `files` (the version that names Figma, live since 12-22; the launch had the one
  before it). The copy with his referees' details never goes into the build or the repo (assemble refuses any file named
  for references).
- `?review` is carried through every join, so draft marks stay on from page to page.
- Work is the real Work page (from build 12), built the way its thread builds it: its pinned commit's
  `design/work` packed by its own `tools/pack.mjs` with the pictures and clips of its latest preview, staged in the
  container and pinned by a tree hash (`mediaSha256`, every file's sha256 hashed together). Part 4b rebuilt this
  way is byte for byte the page the Work preview published (less the viewer's own wrapper). Work's addresses: the
  crossroads has none, a road is `#print`, `#video`, `#motion` or `#screen`, a piece `#<road>/<part id>`; the
  map's hand-offs open their pieces (`#screen/sdu-1`, `#screen/spill-the-beans-1`, `#print/melanoma-1`,
  `#print/1king-1`).
- The preview holds at most 511 files and Work alone brings about 420, half of them the small copies its cards
  show first (`media/card/`). So in the preview only (page option `inlineCards`), those copies travel together in
  `work/stg-cards.js`, each the very bytes of its file as a `data:` address, loaded by one line before Work's data
  block, and Work's one function that names a card file (`cardPath` in core.js) asks that list first. The
  assembler stops if `cardPath` is not the exact line it knows. The check rebuilds the page with those two edits
  and compares every byte, and decodes every card in the file against its source. On the domain the cards are
  files again, as Work ships them.
- While the panel is open nothing underneath hears a key, a press or the wheel: the kit's window listeners run
  before the page's own and stop those events there.
- The hero's entrance has rise timings for two links. The kit adds Case studies, Work and Menu while the page is
  parsed; Journey keeps the first timing, Case studies takes the second, and Work, Contact and Menu ride with Case
  studies, each from its own distance (so on a phone Menu rises as Journey does, just after it).
- The single header leaves each page's header element where the page puts it (its entrance and stacking stay the
  page's) and marks it, its mark and its links (`data-stg-head`, `data-stg-mark`, `data-stg-links`) for one
  stylesheet in the kit: 64 px in and 32 down, 40 in under 1200 wide, 16 and 16 on a phone with the 32 px mark,
  and 16 down with the 32 px mark in windows under 680 px tall held sideways. On a phone it shows the page's
  name and Menu; Contact moves into the menu.
- Menu on a phone is a hamburger (named Menu for screen readers): three 1.5 px lines 6 px apart in a 20 x 14 box,
  in the words' grey, with a 44 px press area. The open menu draws it again over the page's own (which hides) and
  turns it into an X, named Close; closing turns it back while the menu's ink fades under a header row that never
  fades, and the page's own shows again in the same task as the menu goes. Reduced motion swaps them at once.
- The site uses the takes Dan picked (12-04): Let's talk is the card (A) and the phone menu the full-screen index
  (B); `site.json` `pick` sets them and the cover keeps the others to try.
