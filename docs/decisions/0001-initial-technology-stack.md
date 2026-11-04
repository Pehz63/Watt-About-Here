# 0001. Initial technology stack

- Status: Proposed (taken from the project proposal, not yet confirmed by both team members)
- Date: 2026-11-03
- Deciders: Zeph, Jackson

## Context

Semester deadlines are Nov 11 (Phase I) and Nov 30 (Phase II), 2026. The project joins many government datasets with geographic boundaries and serves per-location results to a web interface.

## Proposed choices

| Layer | Choice | Reason from the proposal |
|---|---|---|
| Data processing | Python or Rust (undecided) | Python: data science and geographic information system library support. Rust: parsing invariants through enums and pattern matching, efficient GIS support if live translation of API data is needed. |
| Database | PostgreSQL with PostGIS | Industry-standard relational database with spatial queries |
| Backend | Go | Balance of simplicity and efficiency |
| Cache | Redis | In-memory cache of region-specific risk data |
| Frontend | Not chosen | Jackson decides |

## Consequences

- Docker Compose provides PostGIS and Redis locally (`docker-compose.yml`).
- The pipeline language needs its own ADR before pipeline code is written.
- The frontend choice needs an ADR or a section in `frontend/README.md`.

## To confirm

- [ ] Both team members accept the table above
- [ ] Pipeline language chosen
- [ ] Frontend framework chosen
