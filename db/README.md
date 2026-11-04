# Database

Owner: unassigned. Engine: PostgreSQL with PostGIS. Status: extension setup only.

## Layout

| Path | Purpose |
|---|---|
| `init/` | SQL run once when the Docker volume is first created. Currently enables PostGIS. |
| `migrations/` | Versioned schema changes, applied in order. Empty until the migration tool is chosen. |

## Rules

- Never edit a migration after it has been merged. Add a new one.
- Schema changes update [../docs/data-dictionary.md](../docs/data-dictionary.md) in the same pull request.
- Store geometries in a single spatial reference system. Pick one (EPSG:4326 for storage is a common default) and record it here.

## To fill in

- Migration tool (golang-migrate, goose, or plain SQL):
- Spatial reference system:
- How to apply migrations:
