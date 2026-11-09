# Zip code lookup prototype

Owner: Zeph. Status: working prototype (nearest data centers only).

A single static page. Enter a U.S. zip code and it lists the 5 nearest existing data centers with name, operator, county, size, and straight-line distance. There is no server, database, or build step.

## Try it (no setup)

The data the page needs is committed in the repository, so a plain clone is enough.

```bash
git clone https://github.com/Pehz63/Watt-About-Here.git
cd Watt-About-Here
```

Then open `frontend/zip-lookup/index.html` in any browser (double-click it, or run `start frontend/zip-lookup/index.html` on Windows, `open ...` on macOS, `xdg-open ...` on Linux). Try 20147 (dense data center area) and 58272 (rural).

If you prefer a local web server: `python -m http.server 8000` from the repository root, then visit `http://localhost:8000/frontend/zip-lookup/`. Serve from the repository root, not from `frontend/zip-lookup/`, because the page loads `../../data/processed/zip_lookup_data.js`.

## Rebuild the data (only if you change the script or want newer datasets)

You need Python 3.9 or newer (3.12 tested) and nothing else. No packages to install. Run all commands from anywhere inside the repository; paths do not depend on your current directory.

1. **Census zip code locations** (scripted):

   ```bash
   python data-pipeline/fetch_census_zcta.py
   ```

   This downloads the newest Gazetteer ZIP Code Tabulation Area file into `data/raw/gaz_zcta/` and prints its URL and SHA-256. Add a row to [../../data/MANIFEST.md](../../data/MANIFEST.md).

2. **IM3 data center atlas** (manual; it cannot be downloaded by script):
   1. Open the latest version of the dataset: <https://data.msdlive.org/records/qxpk8-yae09> (DOI 10.57931/17054299, version v2026.11.02 when this was written). Check for a newer version at `/latest`.
   2. In the Files section, download the CSV (`im3_open_source_data_center_atlas_v<version>.csv`). The GeoPackage (`.gpkg`) is not used.
   3. Put the file anywhere under `data/raw/im3/` (create the folder). Keep its original name: the script looks for `im3_open_source_data_center_atlas_v*.csv` and uses the newest version by name.
   4. Add a row to [../../data/MANIFEST.md](../../data/MANIFEST.md) (run `sha256sum` on the file; on Windows use `Get-FileHash -Algorithm SHA256 <file>`).

3. **Build:**

   ```bash
   python data-pipeline/build_zip_lookup.py
   ```

   It prints how many rows it read, dropped, and hid, and writes `data/processed/zip_lookup_data.js`. Pass `--facilities PATH` or `--zcta PATH` to use files stored elsewhere.

4. Reload the page, spot-check a few zip codes, then commit `data/processed/zip_lookup_data.js` together with the MANIFEST rows.

## How results are chosen

- Distance is the straight-line (great-circle) distance in miles from the internal point of the zip code's ZCTA to each facility. It is not distance from your address.
- The IM3 atlas stores a site as up to three kinds of rows: a point, a building outline, and a campus outline. The build script removes repeated ids (facilities that cross a county line appear once per county).
- Rows with both name and operator unknown are hidden when a row with at least one of them known is at the same location. "Same location" is within 150 m, or within about half the diagonal of a named campus outline, whichever is larger. Rows with nothing known and no named neighbor are kept and shown as "unknown".
- Size is the mapped footprint area from the atlas, shown in American football fields (1 field = 57,600 sq ft, end zones included). Hover over a size to see square feet. It is land area of the outline, not floor area or power capacity. Sites mapped as a single point have no size.

## Known limitations

- The atlas is built from OpenStreetMap, which volunteers edit. It is incomplete, and many rows have no name or operator.
- It lists existing sites only. Planned and under-construction sites are not included.
- ZCTAs are not the same as zip codes. Some zip codes (for example PO boxes) have no ZCTA, and the page says so instead of guessing.
- "Nearest 5" is a simple stand-in. A site's relevance to a resident depends on shared watershed and electric grid, not only distance.

## Data licensing and attribution

`data/processed/zip_lookup_data.js` is derived from two sources and is redistributed under their terms:

- IM3 Open Source Data Center Atlas, Pacific Northwest National Laboratory, derived from OpenStreetMap contributors, Open Database License (ODbL) 1.0. If you reuse or redistribute this file or data derived from it, keep the attribution and offer it under ODbL as well. The page footer carries the attribution.
- U.S. Census Bureau Gazetteer Files (ZCTA internal points).

The rest of the repository is MIT-licensed, see [../../LICENSE](../../LICENSE). Source details: [../../docs/data-sources.md](../../docs/data-sources.md).

## Troubleshooting

| Symptom | Cause and fix |
|---|---|
| Page says "Data file not found" | `data/processed/zip_lookup_data.js` is missing. Open the page from a full clone, or rebuild (see above). |
| Build says "IM3 atlas CSV not found" | Step 2 above was skipped, or the file name was changed. |
| Build says "Census ZCTA Gazetteer file not found" | Run `python data-pipeline/fetch_census_zcta.py`. |
| "Zip ... has no location" | That zip has no ZCTA. Try a nearby zip. |
