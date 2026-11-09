# Data pipeline

Owners: Zeph and Jackson. Language: Python or Rust, undecided (see [../docs/architecture.md](../docs/architecture.md)). Status: not started.

## Purpose

Scripts that download each dataset, clean it, join it to geographies, and load it into PostGIS. Same inputs must always produce the same database contents.

## Rules

- One module per source, named after its ID in [../docs/data-sources.md](../docs/data-sources.md), for example `eia_sales`.
- Each source has three steps: `fetch` (to `data/raw/`), `transform` (to `data/interim/`), `load` (to the database).
- Each fetch appends a line to [../data/MANIFEST.md](../data/MANIFEST.md) with URL, date, and checksum.
- Mark missing values as `no_data`. Do not fill with zero. Document how the source encodes gaps.
- No credentials in code. Read from environment variables.

## Suggested layout (adjust to the chosen language)

```
data-pipeline/
├── README.md
├── sources/        one module per source
├── geography/      boundary loading and crosswalks (county, ZCTA, place)
├── load/           database loading helpers
└── tests/
```

## Current scripts (provisional)

These support the [zip code lookup prototype](../frontend/zip-lookup/README.md). They are stdlib-only Python and do not follow the per-source layout above yet.

| Script | Purpose |
|---|---|
| `fetch_census_zcta.py` | Download the newest Census Gazetteer ZCTA file to `data/raw/gaz_zcta/` and print its checksum |
| `build_zip_lookup.py` | Join the IM3 atlas CSV (`data/raw/im3/`) to the ZCTA points and write `data/processed/zip_lookup_data.js` |

## To fill in

- Language decision (link ADR):
- Setup and run commands:
- Test command:
