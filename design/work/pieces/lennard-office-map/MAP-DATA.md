# Map data, sources and licence

Updated 20 September 2026. The national overview, regional cartography, international border and OSM geometry have separate sources and licences. Retain this notice and the visible Map data link in production.

## Sources and required attribution

- **Natural Earth** supplies the simplified national provinces and lakes, in the [public domain](https://www.naturalearthdata.com/about/terms-of-use/).
- **Statistics Canada** supplies the regional Ontario, Québec and British Columbia land outlines from the [2021 Cartographic Boundary Files](https://geo.statcan.gc.ca/geo_wa/rest/services/2021/Cartographic_boundary_files/MapServer/0), under the [Statistics Canada Open Licence](https://www.statcan.gc.ca/en/terms-conditions/open-licence). **Adapted from Statistics Canada, 2021 Cartographic Boundary Files, 2021. This does not constitute an endorsement by Statistics Canada of this product.** The download uses PRUID 35, 24 and 59, WGS84 output, 0.0001-degree maximum offset and six decimal places. These outlines supersede the earlier local BC NTS coastline patch.
- **International Boundary Commission** supplies the [digital boundary v1.3](https://www.internationalboundarycommission.org/en/maps-coordinates/coordinates.php). Contains information licensed under the [Open Government Licence – Canada](https://open.canada.ca/en/open-government-licence-canada), as specified in the Canadian metadata within the source ZIP. The NAD83 monument/turning-point data is for mapping use only, not for defining the legal boundary.
- **© OpenStreetMap contributors** supplies major roads, selected forest/park access routes, lakes and riverbanks under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Retain visible [OSM attribution](https://www.openstreetmap.org/copyright). This applies to cached and derived OSM data; it does not relicense the application code or separate source datasets.

## Coverage

| Extract | South, west, north, east | Road detail |
| --- | --- | --- |
| Greater Toronto–Waterloo | 43.22, -80.65, 44.15, -79.0 | motorway, trunk, primary |
| Ottawa–Gatineau | 45.1, -76.1, 45.65, -75.3 | motorway, trunk, primary |
| Vancouver / Fraser Valley / Sea-to-Sky / eastern Vancouver Island | 49.0, -124.5, 50.15, -121.3 | motorway, trunk, primary |
| Southern Ontario corridors | 43, -81, 45.8, -75 | motorway, trunk |

Major-road geometry is deduplicated by OSM way ID: 35,637 unique source ways. Vancouver contains 8,685 retained major-road ways, snapshot 2026-09-20T04:59:37Z. Its raw cache also contains secondary/tertiary roads from an earlier trial; the compiler excludes them. GTA and corridor source snapshots are from 19 September. Ottawa's major-road snapshot remains 2026-07-15T15:22:01Z from the fallback endpoint, not the newer local-water snapshot.

Local water and access-road caches were prepared on 20 September. GTA–Waterloo context snapshot: 05:12:05Z; Ottawa context: 05:19:10Z; northeast Vancouver context: 05:05:05Z. Ontario named water bodies smaller than 0.03 km² are omitted. Vancouver's context query covers 49.28, -123.22, 49.85, -121.9 and includes Pitt, Coquitlam, Alouette, Stave, Seymour and Buntzen lakes. Access routes must match forest-road/mainline names and total at least 3 km; Ottawa additionally includes three Gatineau Park parkways. No matching long forest routes were retained in the urban GTA–Waterloo extract; none are invented there.

River-bank extracts explicitly include unnamed water polygons, using water=river and legacy waterway=riverbank tags. They cover the three office-region boxes above, including the Ottawa and Fraser rivers. Their snapshots are 05:38:43Z (Ontario regions) and 05:40:49Z (Vancouver), 20 September. Water polygon members are joined only at identical endpoints; incomplete rings fail the build. Source holes/islands and exact road junctions are preserved. **No forest shading or geographic labels are added.** Office names and region controls remain.

Lake Ontario additionally uses OSM relation 1206310, obtained on 19 September through [Nominatim polygon output](https://nominatim.openstreetmap.org/search?format=jsonv2&q=Lake%20Ontario&polygon_geojson=1&limit=1), cached as research/shoreline-ontario.json.

## Projection, boundaries and rendering

Every layer and office coordinate uses the same Albers equal-area projection: standard parallels 50°/70°, central meridian −96°. Regional cameras rotate toward local north-up; the country overview retains its original orientation. This is local orientation correction, not a switch to Google's Web Mercator projection. Rotation follows its own smooth camera animation rather than the zoom threshold. Pins, inverse pointer coordinates, drag, fit bounds and tile culling use that same rotation.

The straight stretch southeast of Ottawa is the international border near 45°N, not a shoreline. A dashed line and faint uncharted-area texture distinguish the excluded side from actual water. No American roads or American land geometry are displayed. Roads are clipped against the connected IBC mainland boundary, including the maritime approach around Vancouver Island; the old blanket latitude-49 clip is retired. Guard checks cover all offices plus Victoria, Cornwall and Montreal in Canada, and Seattle, Bellingham, Massena and Burlington outside Canada.

Statistics Canada outlines retain 0.003-unit simplification within 20 projected units of offices and 0.06 elsewhere. OSM water uses 0.003; roads 0.008; the IBC line 0.001. Coordinates are rounded to two projected decimal places. Cartographic data is generalized and can age; this branded locator is not a navigation or surveying product.

Regional land/water geometry uses 16-unit cells; deferred fine geometry uses 8-unit cells. Both have 0.2-unit overlap to prevent antialias seams. Only visible cells are rendered. Artificial clipping edges are never stroked. Roads use separate spatial tiles. Major roads fade between scales 2.8–7.8; access routes between 14–22. Data is fetched once per region and reused. No runtime map API is called.

| Asset | Raw bytes | gzip bytes |
| --- | ---: | ---: |
| map-data.js | 257,465 | 102,618 |
| map-region-ontario-0040d985b0.json | 1,053,785 | 228,444 |
| map-region-ontario-fine-c323568c81.json | 2,023,630 | 351,325 |
| map-region-west-e890e42161.json | 991,477 | 221,171 |
| map-region-west-fine-b0a8d1ccec.json | 1,816,040 | 364,854 |

gzip values are build estimates at level 9; the local preview serves uncompressed files. Enable HTTP compression and fingerprinted caching in production. The national overview remains 257,465 raw bytes; the more accurate regional files load only when approached.

## Rebuild

The geography in this package is prebuilt: assets/map-data.js and the four assets/map-region-*.json files listed in its manifest. Nothing needs to be rebuilt to preview or integrate the map. To add or update an office, edit assets/offices.json and run node scripts/build-offices.cjs (see ADD AN OFFICE.txt); the geography stays unchanged.

The preparation scripts and raw source caches that produced the geography stay with the Lennard design team. Contact them if the map ever needs new regional coverage.

Public services are used only during preparation. No API key, paid map service, copied Google imagery or Google tiles are used. Google Maps was viewed only as a visual orientation reference.

## Final detail-loading optimization

The current regional assets use an additional 0.012-unit display simplification and 16-unit cells. Fine geometry keeps the source tolerances above in separate 8-unit-cell assets, fetched only when the requested camera scale reaches 80. This keeps ordinary office views on smaller files; it preserves precise outlines for deep zoom. At scale 80 the extra simplification tolerance is under one screen pixel. The overview manifest carries both url and fineUrl for each region; both must be shipped.

Direct overview approaches wait for full regional coverage of the visible map, then crossfade over 720 ms. Other region/fine changes use 480 ms; regional detail fades out in 140 ms at flyover departure. The lower-detail layer stays underneath until the incoming layer is opaque. Interrupted fades continue from the current opacity, and a reveal retains its duration after camera arrival; reduced motion switches immediately. Each geometry/road tile creates SVG nodes only when first visible, then reuses them. Offscreen cached tiles are hidden. No per-frame network calls or animation library are added. Fine-load failure keeps the regional layer and exposes Retry.
