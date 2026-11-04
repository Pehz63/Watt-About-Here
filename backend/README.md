# Backend

Owner: Jackson. Language: Go. Status: not started.

## Purpose

HTTP JSON API that resolves a user's search to a geography, assembles a risk profile from PostGIS, caches it in Redis, and serves map layers and data center locations.

## Planned endpoints (proposed, change freely)

| Method and path | Purpose |
|---|---|
| `GET /api/v1/lookup?q=<zip, city, or county>` | Resolve a query to one or more geographies |
| `GET /api/v1/geographies/{id}/profile` | Risk profile: list of metric records, each with `status` |
| `GET /api/v1/geographies/{id}/data-centers` | Data centers in or near the geography |
| `GET /api/v1/layers/{metric_id}` | Map layer for a metric (Phase II) |
| `GET /api/v1/sources` | Datasets used, with retrieval dates |
| `GET /healthz` | Liveness check |

Response shape for metrics: see [../docs/architecture.md](../docs/architecture.md#metric-record-shape-planned).

## Environment

`API_PORT`, `DATABASE_URL`, `REDIS_URL`. See [../docs/development.md](../docs/development.md).

## To fill in

- Go version:
- Module path:
- How to run and test:
- Cache key format and invalidation rule (include a data version in the key):
