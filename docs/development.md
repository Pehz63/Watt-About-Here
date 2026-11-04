# Development guide

## Prerequisites

| Tool | Version | Needed for |
|---|---|---|
| Git | any recent | everything |
| Docker Desktop (or Docker Engine with Compose v2) | any recent | local PostGIS and Redis |
| Go | TBD, record here once chosen | `backend/` |
| Python 3.12+ or Rust stable | TBD, see [architecture.md](architecture.md) open question 3 | `data-pipeline/` |
| Node.js | TBD by frontend choice | `frontend/` |

## First-time setup

```bash
git clone <repository-url>
cd watt-about-here
cp .env.example .env        # then edit passwords if you like
docker compose up -d        # starts PostGIS and Redis
docker compose ps           # db should report "healthy"
```

Check that PostGIS works:

```bash
docker compose exec db psql -U wah -d wah -c "SELECT postgis_version();"
```

Stop services: `docker compose down`. Delete the database volume too: `docker compose down -v`.

## Ports

| Service | Default port | Variable |
|---|---|---|
| PostgreSQL | 5432 | `POSTGRES_PORT` |
| Redis | 6379 | `REDIS_PORT` |
| Backend API | 8080 | `API_PORT` |
| Frontend dev server | 3000 | `FRONTEND_PORT` |

## Environment variables

Defined in `.env.example`. Add every new variable there and in this table.

| Variable | Used by | Description |
|---|---|---|
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | docker-compose, backend, pipeline | Database credentials for local development |
| `POSTGRES_PORT` | docker-compose | Host port for PostgreSQL |
| `REDIS_PORT` | docker-compose | Host port for Redis |
| `DATABASE_URL` | backend, pipeline | Full connection string |
| `REDIS_URL` | backend | Redis connection string |
| `API_PORT` | backend | Port the Go server listens on |
| `FRONTEND_PORT` | frontend | Dev server port |

## Working with data

Datasets are not committed. Put downloads in `data/raw/`, intermediate files in `data/interim/`, and small final outputs in `data/processed/`. Record every file in [data/MANIFEST.md](../data/MANIFEST.md). Details: [data/README.md](../data/README.md).

## Windows notes

- Line endings: `.gitattributes` forces LF. If Git warns about CRLF, run `git config core.autocrlf false`.
- Run shell snippets in Git Bash or WSL (Windows Subsystem for Linux).

## Troubleshooting

Add problems and fixes here as you hit them.
