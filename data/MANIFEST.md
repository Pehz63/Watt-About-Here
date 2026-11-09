# Data manifest

One row per downloaded file. Newest at the bottom.

| File in `data/raw/` | Source ID | URL | Retrieved on | Retrieved by | SHA-256 | Notes |
|---|---|---|---|---|---|---|
| gaz_zcta.zip (extracted to gaz_zcta/2025_Gaz_zcta_national.txt) | census-zcta-gaz | https://www2.census.gov/geo/docs/maps-data/data/gazetteer/2025_Gazetteer/2025_Gaz_zcta_national.zip | 2026-11-08 | Zeph (via Claude Code) | 51516a4283bab5cd2376eec75609ddc4b363a18297e8adeeaac7b03cf7c84dbe | 33,791 ZCTAs, pipe-delimited |
| gaz_zcta_2026.zip (extracted to gaz_zcta/2026_Gaz_zcta_national.txt) | census-zcta-gaz | https://www2.census.gov/geo/docs/maps-data/data/gazetteer/2026_Gazetteer/2026_Gaz_zcta_national.zip | 2026-11-08 | Zeph (via Claude Code) | f1e9046b91f6e60686a99343cb2752834c02b0764939403b331c78c017e2c54c | 33,791 ZCTAs, pipe-delimited. Supersedes the 2025 file (sha256 51516a42...); same ZCTAs, 7,692 center points differ, mostly by under 1 mile, max ~38 miles. Build script uses newest year in gaz_zcta/ |
| im3/im3_open_source_data_center_atlas_v2026.11.02.csv | im3-atlas | https://data.msdlive.org/records/qxpk8-yae09 (v2026.11.02, DOI 10.57931/17054299) | 2026-11-08 | Zeph | 879232690702c2bf206d20592952fc4d089bd31327246eb457c414eada2e0ae8 | 2018 rows (point/building/campus layers in one CSV). Downloaded by hand from the Files section of the record page. Build script reads the newest version under data/raw/im3/. Supersedes v2026.02.09 (sha256 53d200d8...). |
