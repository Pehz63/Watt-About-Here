# Processed data

| File | Made by | Used by | Sources |
|---|---|---|---|
| `zip_lookup_data.js` | `data-pipeline/build_zip_lookup.py` | `frontend/zip-lookup/index.html` | IM3 Open Source Data Center Atlas (ODbL), Census Gazetteer ZCTA file |

`zip_lookup_data.js` is committed on purpose so the prototype works after a plain clone. It is a derived database of the IM3 atlas, so it stays under the Open Database License (ODbL) 1.0 with OpenStreetMap attribution. It is about 1.3 MB, under the 5 MB limit in [../README.md](../README.md). Do not edit it by hand: rebuild it, see [../../frontend/zip-lookup/README.md](../../frontend/zip-lookup/README.md).
