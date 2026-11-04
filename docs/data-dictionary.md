# Data dictionary

Defines every field in the database and API. Add an entry whenever a table or metric is added. Schema SQL lives in `db/migrations/`.

## Core tables (planned, not yet created)

| Table | Purpose |
|---|---|
| `geography` | One row per searchable area (state, county, place, ZCTA) with boundary polygon and Federal Information Processing Standards (FIPS) or ZCTA code |
| `source` | One row per dataset, mirroring [data-sources.md](data-sources.md) |
| `metric_definition` | One row per metric: name, unit, category, direction, source, aggregation rule |
| `metric_value` | One row per geography and metric: value, status, as-of date |
| `data_center` | One row per data center: name, point or footprint, status, operator, source, date |

## `metric_value` fields

| Field | Type | Description |
|---|---|---|
| `geography_id` | text | Foreign key to `geography`, for example `county:27123` |
| `metric_id` | text | Foreign key to `metric_definition` |
| `status` | enum | `value`, `no_data`, or `not_applicable` |
| `value` | numeric, nullable | Null unless `status = 'value'` |
| `as_of` | text | Year or date the source measured |
| `retrieved_on` | date | Date we downloaded the source |
| `source_id` | text | Foreign key to `source` |

## Metric definitions

One entry per metric. Template:

| Field | Value |
|---|---|
| `metric_id` | |
| Name shown to users | |
| Category | Energy, Water, Hazards, Community |
| Unit | |
| Source | |
| Native geographic unit | |
| Aggregation to common unit | (sum, population-weighted mean, area-weighted mean, ...) |
| Higher value means | (more risk, less risk, context only) |
| How missing values appear in the source | |
| How we set `no_data` | |
| Scoring rule | See [risk-methodology.md](risk-methodology.md) |
