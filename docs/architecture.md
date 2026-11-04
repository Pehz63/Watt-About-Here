# Architecture

Status: proposed design from the project proposal. Update this file as decisions are made, and record trade-offs in [decisions/](decisions/README.md).

## Components

```
 Public datasets (EIA, Census, WRI, USGS, FEMA, IM3, ...)
            |
            |  download, clean, join to geography
            v
   data-pipeline/  (Python or Rust, undecided)
            |
            |  load
            v
   PostgreSQL + PostGIS  <------ cache ------>  Redis
            ^
            |  SQL
   backend/  (Go, JSON over HTTP)
            ^
            |  HTTP
   frontend/ (lookup form, risk profile page, map)
```

| Component | Folder | Responsibility | Owner |
|---|---|---|---|
| Data pipeline | `data-pipeline/` | Fetch each source, normalize units, join to geographies, record provenance | Zeph and Jackson |
| Database | `db/` | Store geographies, metrics, data center locations. PostGIS handles spatial joins and containment queries. | Unassigned |
| Cache | Redis | Hold computed risk profiles per geography so repeat lookups are fast | Jackson |
| Backend | `backend/` | Resolve a user's query to a geography, assemble the risk profile, serve map layers | Jackson |
| Frontend | `frontend/` | Search box, risk profile, choropleth map, "no data" and source display | Jackson |
| Content | `content/` | Plain-language explanations shown in the frontend | Zeph |

## Request flow (lookup)

1. User enters a zip code, town, city, or county.
2. Backend resolves the input to one or more geographies (see open question 1).
3. Backend checks Redis for a cached profile keyed by geography ID and data version.
4. On a miss, backend queries PostGIS for each metric, attaches coverage status and source, and writes the result to Redis.
5. Backend returns the profile plus nearby data centers (existing, planned, under construction).
6. Frontend renders each metric with its value, units, source, retrieval date, and a "no data" label where applicable.

## Metric record shape (planned)

Every metric in an API response uses the same shape so the frontend cannot silently drop missing data:

```json
{
  "metric_id": "water_stress_baseline",
  "status": "value",
  "value": 3.2,
  "unit": "score 0-5",
  "geography_id": "county:27123",
  "source_id": "wri-aqueduct-4",
  "as_of": "2023",
  "note": null
}
```

`status` is one of `value`, `no_data`, `not_applicable`. When `status` is not `value`, `value` is `null`. See [risk-methodology.md](risk-methodology.md).

## Phases and architecture

- **Phase I** needs: pipeline for energy sources, PostGIS tables, lookup endpoint, profile page.
- **Phase II** adds: map layer endpoints (vector tiles or simplified GeoJSON per metric), data center point layer, choropleth rendering. Decide the tile approach before Phase II starts.

## Open questions

1. **Zip codes are not a Census geography.** The U.S. Census Bureau publishes ZIP Code Tabulation Areas (ZCTAs), which approximate zip codes and do not cover every zip code. Decide how to handle zip codes without a ZCTA (for example, PO boxes) and how to join county-level data to a ZCTA that spans counties.
2. **Mixed geographic units.** Sources publish at county, utility service territory, watershed, Census tract, or point level. Decide a common unit for the profile (likely county, with finer detail where available) and document the aggregation per metric in [data-dictionary.md](data-dictionary.md).
3. **Pipeline language.** Python (data science and geographic information system library support) or Rust (parsing invariants, performance). Record the choice as an ADR.
4. **Frontend framework and map library.** Jackson decides. Record the choice in `frontend/README.md` and an ADR.
5. **Migration tool for the database.** Candidates: golang-migrate, goose, or plain SQL files applied by a script.
6. **Hosting.** Not decided. A static frontend plus one small server running Go, PostGIS, and Redis is the baseline.
