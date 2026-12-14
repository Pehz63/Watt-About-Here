# Watt About Here

A free web tool that shows residents what a hyperscale data center would mean for their area. Enter a zip code, town, city, or county and see local energy, water, and natural hazard conditions, plus existing, planned, and under-construction data centers nearby. The goal is a shared set of facts for anyone attending a city hall meeting about a proposed data center.

Course project for CSCI 8980 (Sustainable Computing), University of Minnesota, Fall 2026.

**Status:** early development. One working prototype exists, the [zip code lookup](frontend/zip-lookup/README.md) (nearest data centers to a zip code). Everything else is scaffold. See [docs/roadmap.md](docs/roadmap.md).

## Design principles

1. **Existing statistics, not projections.** Risks come from measured community data. We do not forecast the impact of a specific data center.
2. **"No data" is never "low risk."** Every metric reports whether it has a value, has no data, or does not apply. See [docs/risk-methodology.md](docs/risk-methodology.md).
3. **Neutral framing.** The tool states conditions and sources. It does not tell users whether to oppose or support a data center.
4. **Every number has a source.** Each displayed value links to its dataset and retrieval date.

## Team and ownership

| Area | Owner |
|---|---|
| Frontend (`frontend/`) | Jackson |
| Backend (`backend/`) | Jackson |
| Research and data analysis (`data-pipeline/`, `data/`, `docs/data-*.md`, `docs/risk-methodology.md`) | Zeph and Jackson, split 50/50 |
| Website writing (`content/`) | Zeph |
| Knowledge quiz and opinion survey (`evaluation/`, `docs/evaluation.md`) | Zeph |
| Database schema (`db/`) | Unassigned. Decide together. |

## Repository layout

```
.
├── backend/           Go HTTP API (zip/city/county lookup, risk profiles)
├── frontend/          Web interface (lookup form, map)
├── data-pipeline/     Scripts that download, clean, and load datasets
├── db/                PostGIS init SQL and schema migrations
├── data/              Local datasets (contents gitignored) and a manifest
├── content/           Plain-language website text
├── evaluation/        Knowledge quiz, opinion survey, study materials
├── docs/              Architecture, data sources, methodology, roadmap, decisions
├── docker-compose.yml PostGIS and Redis for local development
└── .env.example       Environment variable template
```

Each folder has its own README explaining its purpose, status, and conventions.

## Quick start

**Try the zip code lookup prototype** (no installs, no database): clone the repository and open `frontend/zip-lookup/index.html` in a browser. Details and how to rebuild its data: [frontend/zip-lookup/README.md](frontend/zip-lookup/README.md).

**Database and cache** (the only other parts that run today):

```bash
cp .env.example .env
docker compose up -d
docker compose exec db psql -U wah -d wah -c "SELECT postgis_version();"
```

Full setup instructions: [docs/development.md](docs/development.md).

## Documentation

| Document | Purpose |
|---|---|
| [docs/architecture.md](docs/architecture.md) | Components, data flow, open design questions |
| [docs/development.md](docs/development.md) | Prerequisites, setup, ports, environment variables |
| [docs/data-sources.md](docs/data-sources.md) | Every dataset: publisher, coverage, license, status, owner |
| [docs/data-dictionary.md](docs/data-dictionary.md) | Fields and units in our database and API |
| [docs/risk-methodology.md](docs/risk-methodology.md) | Risk categories and how values are scored and displayed |
| [docs/evaluation.md](docs/evaluation.md) | Pretest-posttest study design |
| [docs/roadmap.md](docs/roadmap.md) | Milestones, scope decisions, deadlines |
| [docs/glossary.md](docs/glossary.md) | Terms used in the project |
| [docs/decisions/](docs/decisions/) | Architecture decision records |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Branches, commit messages, review, what never to commit |

## License

Code and documentation: [MIT](LICENSE). Datasets keep their publishers' terms. The logo was designed by Ricardo Grijalva.
