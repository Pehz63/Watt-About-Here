# Data sources

One row per dataset. Update this file in the same pull request that adds or changes ingestion. Datasets themselves are not committed. Record retrieved files in [../data/MANIFEST.md](../data/MANIFEST.md).

Status values: `not started`, `evaluating`, `downloaded`, `ingested`, `rejected` (say why in Notes).

Phase: the first phase that needs the source. The proposal's minimum viable product uses energy sources only.

| ID | Dataset | Publisher | Provides | Category | Phase | URL | License and terms | Status | Owner | Notes |
|---|---|---|---|---|---|---|---|---|---|---|
| `im3-atlas` | IM3 Open Source Data Center Atlas | Integrated Multisector Multiscale Modeling (IM3) initiative, Pacific Northwest National Laboratory | Existing U.S. data centers (point, building, campus layers; CSV and GeoPackage) | Data centers | I | https://data.msdlive.org/records/qxpk8-yae09 (DOI 10.57931/17054299); viewer https://im3.pnnl.gov/datacenter-atlas | ODbL 1.0, attribute OpenStreetMap | downloaded | Zeph | Used by the zip lookup prototype (v2026.11.02). OSM-derived, so incomplete; existing sites only, no status field (planned and under-construction sites are NOT in this dataset). Facilities repeat per county and across layers; dedupe by `id`. The MSD-LIVE API lists only a `dummy.txt`, so download the CSV by hand from the Files section of the record page. Steps: [../frontend/zip-lookup/README.md](../frontend/zip-lookup/README.md). |
| `im3-projected` | IM3 Projected US Data Center Locations | IM3 initiative | Projected locations, electricity demand growth scenarios, siting conditions | Data centers | II | TBD | TBD | not started | | |
| `compute-atlas` | Data Center Census (Compute Atlas) | Compute Atlas | Proposed, approved, under construction, and operating data centers; water and power information; tax deals and local votes | Data centers | I | https://www.compute-atlas.com/ | TBD | rejected | | No public bulk download (`/api/facilities` is admin-only), so unusable. Using IM3 instead. |
| `census-pop` | Population and socioeconomic data | U.S. Census Bureau | Population, income, and other community statistics | Community | I | TBD | Public domain (confirm) | not started | | Also source of geography boundaries |
| `eia-sales` | Electricity sales, prices, revenues, customer counts (monthly and annual) | U.S. Energy Information Administration (EIA) | Electricity sales and prices by state and utility | Energy | I | TBD | TBD | not started | | |
| `eia-411` | Form EIA-411 | EIA | Future demand growth, plans for new generation and transmission | Energy | I | TBD | TBD | not started | | Grid strain signal |
| `eia-rates` | Average electricity rates | EIA | Average utility rates by county, state, and other units | Energy | I | TBD | TBD | not started | | |
| `lbnl-dc-energy` | United States Data Center Energy Usage Report: 2025 Update | See report | National data center energy use and projections | Energy | I | TBD | TBD | not started | | Context for assumptions, not a county-level source |
| `doe-lead` | Low-income Energy Affordability Data (LEAD) Tool | U.S. Department of Energy | Household energy expenditure, income, energy burden, fuel types | Energy | I | TBD | TBD | not started | | |
| `census-zcta-gaz` | Gazetteer Files: ZIP Code Tabulation Areas | U.S. Census Bureau | Internal point (lat/lon) per ZCTA, 33,791 rows (2026) | Geography | I | https://www.census.gov/geographies/reference-files/time-series/geo/gazetteer-files.2026.html | Public domain (confirm) | downloaded | Zeph | Pipe-delimited. ZCTAs are not zip codes; some zips (e.g. PO boxes) have none. Fetched by `data-pipeline/fetch_census_zcta.py`. Used by the zip lookup prototype. |
| `wri-aqueduct-4` | Aqueduct 4.0 | World Resources Institute (WRI) | Water stress, depletion, drought, variability, groundwater | Water | II | TBD | TBD | not started | | Global data, clip to U.S. |
| `usgs-nwaa` | National Water Availability Assessment | U.S. Geological Survey (USGS) | Water availability | Water | II | TBD | Public domain (confirm) | not started | | |
| `usdm` | U.S. Drought Monitor | National Integrated Drought Information System (NIDIS) and partners | Historical drought frequency | Water | II | TBD | TBD | not started | | |
| `fema-nri` | National Risk Index for Natural Hazards | Federal Emergency Management Agency (FEMA) | Natural hazard risk by county and Census tract | Hazards | II | TBD | Public domain (confirm) | not started | | |

## Per-source notes

Copy this block for each source once you start evaluating it.

```
### <id>

- Geographic unit: (county, tract, point, polygon, ...)
- Time coverage and update frequency:
- Format and size:
- Known gaps (areas with no records, how missing values are encoded):
- How "no data" is distinguished from "zero" or "not stressed":
- Transformations we apply:
- Citation text:
```

## Related tools we compared against

These inform the interface and gaps we aim to fill. They are not data sources unless listed above.

| Tool | What it does | Gap we address |
|---|---|---|
| IM3 Open Source Data Center Atlas | Map of U.S. data centers by status | No risk analysis around the data centers |
| U.S. Department of Energy LEAD Tool | Energy affordability map | No data center or water context |
| WRI Water Risk Atlas | Global water risk map | No U.S. data center placement or energy burden |
| AI Data Center Map | Data centers over water stress, drought, power lines, aquifers | No economic or energy resource layers |
| Data Center Tracker Map | Project footprints, grid infrastructure, local news | Narrower risk coverage |
| Data Center List | Nearby data center lookup with a water stress metric | No accessible risk analysis |
