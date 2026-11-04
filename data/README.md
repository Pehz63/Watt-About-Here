# Data

Contents of `raw/` and `interim/` are gitignored. Only this README, `MANIFEST.md`, and small files in `processed/` are tracked.

| Folder | Contents | Tracked? |
|---|---|---|
| `raw/` | Files exactly as downloaded from the publisher | No |
| `interim/` | Cleaned or joined intermediate files | No |
| `processed/` | Small final outputs (for example lookup tables). Keep each under 5 MB. | Yes |

## Rules

1. Never edit files in `raw/`. Re-download instead.
2. Record every download in [MANIFEST.md](MANIFEST.md): source ID, URL, date, who, checksum.
3. Anyone should be able to rebuild `interim/` and `processed/` from `raw/` using `data-pipeline/`.
4. Check each dataset's license in [../docs/data-sources.md](../docs/data-sources.md) before redistributing it.

Compute a checksum:

```bash
sha256sum data/raw/<file>
```

For large source files, keep copies in a shared drive outside the repository and note the location in the manifest.
