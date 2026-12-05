# LinkedIn Featured cards

Two pictures for the Featured section of Danial's LinkedIn profile, picked 12-05:

| Card | File | Where it goes |
| --- | --- | --- |
| Résumé: the credits roll | `cards/credits-resume.png` (1200 × 627), `@2x` (2400 × 1254) | uploaded as the Featured thumbnail of the one-page résumé PDF |
| Portfolio: "X marks the work." | `cards/map-portfolio.png` (1200 × 627), `@2x` (2400 × 1254) | uploaded as the Featured thumbnail of the Portfolio link; at launch also the share picture (`og:image`) of danialendrawes.com |

Both are drawn from the site itself (the journey map at `1d9f038`, the hype video's credits), rendered in a container. No picture here came from the shared project folder, so none carries a content label.

## LinkedIn's crop (measured on the profile, 12-05)

- Computer: the picture box is 1.92 : 1, `object-fit: cover`, centred, so 1200 × 627 shows whole.
- Phone: the box is 240 × 160 (3 : 2), cover, centred, so a 1200 × 627 card shows x 130–1070. A white icon tile, 37.6 px square on the phone, covers x 923–1070, y 480–627 of the card.
- Both cards keep every word, the red marks and the whole island inside the phone crop and clear of that tile; only the faded credit rows run under it.

## Putting them on LinkedIn

Every Featured item takes an uploaded thumbnail. In the item's Edit form, the Thumbnail has a pencil ("Edit media") that opens a file picker for JPG, PNG or GIF (checked on the profile 12-05, on both the résumé PDF and the Portfolio link; nothing was uploaded or saved, so whether a crop box follows is unseen). Upload the `@2x` card.

- Résumé: add the one-page public résumé PDF as media and save, then Edit, pencil on Thumbnail, the credits card, Save. Delete the 2023 item. Use the public résumé only (references on request), never the version with referees' details.
- Portfolio: Edit on the Portfolio link, pencil on Thumbnail, the island card, Save. Works before launch.

Without an upload, LinkedIn shows page 1 of a PDF. `tools/linkedin_pdf.py` is kept for that case: it puts a picture-only cover page (864 × 451.44 pt, the card's shape) in front of the résumé and keeps the résumé's own title, with no text layer on the cover.

```
python3 tools/linkedin_pdf.py Danial-Endrawes-Resume.pdf cards/credits-resume@2x.png Danial-Endrawes-Resume-LinkedIn.pdf
```

## Portfolio: the site's share picture

The Featured link carries the uploaded card; the site's `og:image` covers every other place the link is shared (posts, messages, other sites). At launch, serve `cards/map-portfolio.png` as `/og-image.png` on danialendrawes.com and use:

```html
<meta property="og:image" content="https://danialendrawes.com/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="627">
<meta property="og:image:alt" content="X marks the work. An island from my journey map, a dotted trail crossing it to a red X.">
<meta name="twitter:card" content="summary_large_image">
```

If the Featured link is later pointed at https://danialendrawes.com/, LinkedIn may take the page's picture again; with this `og:image` it is the same card (LinkedIn's Post Inspector refreshes a cached picture). Until launch the domain serves the under-construction page, which keeps its own share picture.

## Rebuilding

The tools expect the working folder `/home/user/li-thumbs` (copy `tools/` there, `inputs/*.json` into `build/`, and the Outfit variable font as `build/outfit.woff2`).

1. Map renders: `shoot_map_variants.cjs` (the map page from `design/journey-map/dist` at `1d9f038`, UI hidden, words off) and `shoot_map_clips.cjs` (each card's region at device scale 10). Crops live in `tools/map_params.json`.
2. `make_spot.py` cuts the island-shaped hole in the ink overlay for the portfolio card.
3. `make_cards.cjs` writes `build/cards.html`; `render_cards.cjs <outDir> [ids]` shoots 1x and 2x.
4. `check_crops.py <outDir> <sheet.png>` draws the computer and phone crops with the icon tile.
5. `gen_final.cjs` and `shot_final.cjs` build and test the review page.

`lifted.json` holds SVGs lifted from the site's own pages (mark, chest, X, star, compass rose) with their computed styles.
