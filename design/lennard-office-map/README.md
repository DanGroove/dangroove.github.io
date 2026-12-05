# Lennard Office Map: material for a portfolio work piece

Material for a portfolio work piece about the office map Dan designed for Lennard Commercial Realty's 2026 website. Lennard has approved showing the work. Nothing in `design/` is published.

## What's here

- `portfolio-brief.md`: the facts, the credit line (confirm it with Dan before publishing) and what must stay out of the site.
- `screenshots/`: six images. Desktop shots are 2400 × 970 (2×), the phone shot is 3×. `04-toronto-card.png` makes the strongest hero.
- `demo/`: the working map as static files: one page, one stylesheet, one script and its geography data. No framework, no dependencies, no build step.
- `embed-snippet.html`: the iframe and the short script that fit the frame to the map.
- `check.mjs`: confirms a copy of the demo is intact.

## Putting the demo on the site

1. Move `demo/` whole into `public/`, wherever the work piece lives, for example `public/work/lennard-office-map/demo/`. Its files load each other by relative path, so keep the folder together.
2. On the work piece's page, paste the iframe and the script from `embed-snippet.html`, and point the iframe's `src` at the demo's new `index.html`.
3. Run `node design/lennard-office-map/check.mjs public/work/lennard-office-map/demo` with the real path. It must print `all clean`.

The frame fits itself to the map: 400 px tall on desktop, 396 px on a tablet and 356 px on a phone, zoom buttons included. The first view downloads 127 KB compressed. Zooming into Ontario or Vancouver adds about 220 KB each, and the finest coastline detail about 350 KB more.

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
