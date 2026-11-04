# Contributing

Two people work in this repository. These rules keep our work from colliding and keep the history readable.

## Setup

Follow [docs/development.md](docs/development.md).

## Branches and pull requests

- `main` always works. Do not commit to it directly after the first scaffold commit.
- Branch names: `type/short-description`, for example `feat/zip-lookup` or `docs/water-stress-sources`.
- Open a pull request for every change. The other person reviews. Squash merge.
- Keep pull requests small enough to review in 15 minutes.
- Pull from `main` before starting work: `git pull --rebase origin main`.

## Commit messages

Format: [Conventional Commits](https://www.conventionalcommits.org/).

```
type(scope): short imperative summary

Optional body: what changed and why, wrapped at 72 characters.
```

| Type | Use for |
|---|---|
| `feat` | New user-visible behavior |
| `fix` | Bug fix |
| `docs` | Documentation only |
| `data` | New or changed dataset ingestion, schema for data |
| `refactor` | Code change with no behavior change |
| `test` | Tests only |
| `build` | Docker, dependencies, tooling |
| `chore` | Everything else (config, scaffolding) |

Scopes: `frontend`, `backend`, `pipeline`, `db`, `content`, `evaluation`, `docs`.

Examples:

- `feat(backend): add zip code lookup endpoint`
- `data(pipeline): ingest EIA county electricity prices`
- `docs(docs): record water stress data gaps in data-sources`

Summary line: 72 characters or fewer, lowercase after the colon, no trailing period.

## Documentation rules

Documentation is a deliverable. A pull request is incomplete if it skips these:

- **New dataset:** add a row to [docs/data-sources.md](docs/data-sources.md), add fields to [docs/data-dictionary.md](docs/data-dictionary.md), and add a line to [data/MANIFEST.md](data/MANIFEST.md).
- **Design decision with trade-offs** (a language, library, scoring rule, or schema choice): add an [architecture decision record](docs/decisions/README.md).
- **New environment variable:** add it to `.env.example` and the table in [docs/development.md](docs/development.md).
- **New folder:** give it a README.
- Spell out acronyms on first use in each document, for example U.S. Energy Information Administration (EIA).

## Never commit

- `.env` or any credential
- Raw or licensed datasets (use `data/raw/`, which is gitignored, and record the source in `data/MANIFEST.md`)
- Files over 5 MB
- Survey or quiz responses (`evaluation/responses/` is gitignored)
- Research papers and PDFs (keep them outside the repository)

## Code style

| Area | Tooling |
|---|---|
| Go | `gofmt`, `go vet` |
| Python (if chosen) | `ruff` for lint and format |
| Rust (if chosen) | `cargo fmt`, `cargo clippy` |
| Frontend | Decided by Jackson. Record it in `frontend/README.md`. |

Editor settings live in `.editorconfig`. Line endings are normalized to LF by `.gitattributes`.

## Working agreement

Fill in together: how quickly to review pull requests, how to flag blockers, and when to meet.
