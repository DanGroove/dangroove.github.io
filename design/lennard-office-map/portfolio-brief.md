# Portfolio brief: Lennard Office Map

Facts for the work piece. They come from the project's own spec, brand check, performance notes and test records (September to November 2026). Screenshots are in `screenshots/` beside this file; `README.md` explains how to put the working demo on the site.

## In one line

An interactive office map for the homepage of Lennard Commercial Realty's 2026 website redesign: seven offices from Vancouver to Ottawa on a custom-drawn, on-brand map of Canada, with no Google Maps or paid map service.

## At a glance

- **Client / employer:** Lennard Commercial Realty, a Toronto-based commercial real estate brokerage with seven offices.
- **Project:** the "Our offices" map section of the redesigned lennard.com homepage (a Drupal 11 site).
- **When:** concepts and build 19–24 September 2026; QA, fixes and final developer handoff 2 November 2026.
- **Dan's role (Graphic Designer):** design direction and every design decision, brand calls, the pin artwork and icons, review and approval of each iteration, coworker testing, and the developer handoff. The code was built with AI coding agents under his direction (Codex for the original build; Claude Code for the November fixes and clean-up). _Dan's decision (6 December 2026): on the site, MY PART says he designed the map, its functionality and its behaviour, and built it with the help of Codex and Claude Code._
- **Status:** design approved and handed to the website's developer for Drupal integration. A working demo exists; the map is not yet live on lennard.com, so don't describe it as launched.
- **Permission:** Lennard has approved showing this work publicly (confirmed by Dan, 5 December 2026).

## The brief

- Show all seven offices: Downtown Toronto, North York, Markham, Mississauga, Waterloo Region, Ottawa and Vancouver.
- No paid map service, no Google Maps tiles.
- Follow the Lennard Brand Guide (v24.11): orange #FF4C00, warm greys, Pragmatica on the web.
- Smooth zoom, hover, touch and keyboard access, and a clear way to each office's page.
- Fit the existing homepage section and the site's responsive breakpoints.
- Hand off something an outside developer can build into the Drupal site.

The hard part: four offices sit within a few kilometres of each other in the Greater Toronto Area, while Vancouver is about 3,300 km away. The map has to work at both scales.

## Process

1. **Research.** Studied the existing homepage, contact page and the brand guide; turned the guide into a fixed review checklist with page references.
2. **Three concepts.** A: "Canada canvas" (copy beside an open national map). B: "Office finder" (directory-led, regional map). C: "Regional focus" (a wide, dark regional map). Direction A was approved and later simplified to the map itself.
3. **Brand calls.** Dan overrode two brand-guide rules for this surface: orange teardrop pins instead of the guide's blue circle markers ("I don't agree with the blue circles"), and no map border. He chose Pragmatica throughout, and white text on the orange buttons (an approved contrast trade-off of about 3.3:1).
4. **Iterate and review.** Seven rounds of independent design reviews (craft, integrity, system), checked at 12 screen widths from 320 to 1920 px, plus performance passes.
5. **Coworker testing.** One-click preview launchers for Windows and Mac, which fetch a checksum-verified portable Node.js, so non-technical coworkers could test the real thing without installing anything.
6. **Handoff and follow-up.** Developer package with spec, office data and launchers. In November a QA pass found cards "snapping" when opened from certain positions; it was measured frame by frame and fixed (card jumps of up to 259 px down to none). The handoff was then rebuilt as one clean package containing only the approved version, and the code was cleaned up (stylesheet 43.9 KB → 23.6 KB, 300 unused rules from earlier concepts removed), checked pixel-identical to the approved design in 21 screenshot comparisons.

## Design details

- **Colour:** map base #F1EFEE, land #D8D1CA, selected province #9C928B, Lennard orange #FF4C00 for pins and icons, blue #1C9AD6 on button hover.
- **Type:** Pragmatica. Office title 24 px, address and phone 16 px, city badges 12 px, button 14 px.
- **Pins:** a custom 21 × 28 teardrop. They grow to 130% as you zoom in and 125% on hover. Nearby offices group into a circle with a count, which morphs into individual pins as you zoom (520 ms).
- **City badges:** each picks a clear side of its pin, avoiding other pins, the zoom controls and the open card.
- **Office card:** grows out of the city badge into a white card joined to its pin by a thin orange line (600 ms), and folds back into the badge on close. Address and phone with orange icons; a "View Office" pill button, orange turning blue on hover (250 ms). No auto-close timer.
- **Camera:** long trips fly across the country (about 3 s, with a pull-back); hops to a nearby office move directly (180 ms). The map turns to local north-up as you zoom in. The selected province darkens (450 ms).
- **Access:** Tab to preview an office, Enter to open, Escape to close; arrow keys, + / − and Home move the map; screen-reader announcements; reduced-motion settings honoured.

## Under the hood

- **No map service.** The geography is built from open data (Natural Earth, Statistics Canada boundaries, the International Boundary Commission border, OpenStreetMap roads, lakes and rivers) in one equal-area projection. Canadian roads only; the US side is shown as hatched, uncharted ground.
- **Light to load.** The national map is 257 KB (103 KB compressed), 90.7% smaller than the first version's 2.78 MB. Detailed roads, shorelines and rivers load only when you zoom into Ontario or Vancouver, and the finest detail only at deep zoom.
- **Smooth.** In one local test, frame times while moving around Toronto went from 36.4 ms to 6.1 ms (median) after optimisation. Single-machine numbers, not a guarantee.
- **Simple to maintain.** Plain HTML, CSS and JavaScript, with no framework or animation library. Offices live in one data file; adding an office needs no code changes.

## Screenshots

1. `01-overview-canada.png`: the opening view: Vancouver and a cluster of six Ontario offices.
2. `02-ontario-offices.png`: Ontario after opening the cluster: Ottawa, Waterloo Region and the GTA group.
3. `03-gta-offices.png`: the four GTA offices with their city badges.
4. `04-toronto-card.png`: Downtown Toronto's card, connected to its pin. The strongest hero image.
5. `05-vancouver-card.png`: Vancouver's card over the detailed coastline.
6. `06-phone-vancouver-card.png`: the same card on a phone (390 px wide).

The embedded demo shows the motion, which is the heart of this piece.

## Keep out of the site and this repository

- The Lennard staging site address and any internal or client email addresses.
- Names of colleagues, the outside developer and anything about internal discussions.
- Internal QA logs and review files.
