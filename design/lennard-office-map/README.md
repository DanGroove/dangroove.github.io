# Lennard Office Map: material for a portfolio work piece

Material for a portfolio work piece about the office map Dan designed for Lennard Commercial Realty's 2026 website. Lennard has approved showing the work. Nothing in `design/` is published.

## What's here

- `portfolio-brief.md`: the facts, the credit line (Dan's choice on 2026-12-06: he designed the map and built it with the help of Codex and Claude Code) and what must stay out of the site.
- `screenshots/`: six images. Desktop shots are 2400 × 970 (2×), the phone shot is 3×. `04-toronto-card.png` makes the strongest hero.
- The working map as static files (one page, one stylesheet, one script and its geography data; no framework, no dependencies, no build step). It was `demo/` here and now lives in the Work page's pieces folder, `design/work/pieces/lennard-office-map/` (moved 2026-12-05, unchanged).
- `embed-snippet.html`: the iframe and the short script that fit the frame to the map, for a page that embeds it on its own.
- `check.mjs`: confirms a copy of the demo is intact.
- `work-picture/lennard-office-map.png`: the Work page's picture of the map, see below.

## The demo on the Work page

The map is a piece on the Work page (`design/work/`), on the Screen road: job `lennard-office-map`, part `lennard-office-map-1`, opened at `#screen/lennard-office-map-1`. Like the under construction page, the opened piece shows a still of the map on a monitor and a "Try it" button that swaps it for the live map.

- The live map runs in an iframe at a fixed 800 x 485 CSS px (the map's own desktop layout at that width), scaled to the monitor's face. The still is that view's first frame, shot at 2x by `node design/work/tools/live-shot.mjs lennard-office-map-1 design/lennard-office-map/work-picture/lennard-office-map.png`, so the swap does not jump.
- The frame shows once the map's entrance has finished (the part's `live.ready` selector). Escape inside it closes an open office card first (`live.keepEscape`) and otherwise closes the piece.
- Where the monitor would draw the map at less than 60% of its size (`live.fullBelow`: phones, and tablets in portrait), "Try it" shows the map at its own size in the monitor's place instead: as wide as the monitor, as tall as the map's own layout at that width (356 px under 480 px wide). On a tablet nothing else moves; on a phone the words move down to make room and Back and Next stay at the bottom; on a phone held sideways the page scrolls and Back and Next follow the words. Pressing "Try it" again brings the monitor back exactly. A resize across that line ends the live map.
- On touch screens the map keeps its own design: taps and the zoom buttons, no one-finger panning, and a vertical drag scrolls the page.
- Check the demo where it lives now: `node design/lennard-office-map/check.mjs design/work/pieces/lennard-office-map` must print `all clean`.

Building the Work page from a clone, without its private pictures (for tests only; every other picture is a grey placeholder):

```
node design/work/tools/placeholder-media.mjs <media folder>
node design/work/tools/pack.mjs --media <media folder> --out <build folder>
node design/work/tools/serve.mjs --dist <build folder> --port 8791
```

Then open `http://127.0.0.1:8791/#screen/lennard-office-map-1` and press "Try it".

Embedded on its own page, the frame fits itself to the map: 485 px tall when the frame is 1280 px wide or more or 768 to 1023 px wide, 400 px from 1024 to 1279 px, 396 px under 768 px and 356 px under 480 px, zoom buttons included. The first view downloads 127 KB compressed. Zooming into Ontario or Vancouver adds about 220 KB each, and the finest coastline detail about 350 KB more.

## Rules for the demo

- Don't edit its code or data: `app.js`, `styles.css`, `MAP-DATA.md` and everything in `assets/`. `check.mjs` compares them byte for byte. If something seems to need a change, ask Dan.
- Leave `assets/` and `MAP-DATA.md` out of any Prettier run. The demo's other files already follow `.prettierrc`.
- In `index.html` the one intended change is the font: Dan can add his own Adobe Fonts kit for Pragmatica at the marked comment. Until then the map shows Arial. Never use Lennard's kit.
- The "View Office" buttons and phone numbers deliberately go nowhere: this is a demo.
- Keep the map credits (Natural Earth, OpenStreetMap, Map data). The data licences require them.
- The site has to serve it. Opened straight from disk it can't load its detail files.
- Keep out of the repository and the site: the Lennard staging address, internal email addresses, colleagues' and the developer's names, and internal discussions.

## Questions and testing

This folder came from a Claude session on Dan's PC that built and tested the map. Project threads can't message it, so send questions about the map to Dan. When the work piece's page is ready, tell Dan its branch: that session will run its browser tests on it (every office card, the embed at phone, tablet and desktop widths, and console errors).
