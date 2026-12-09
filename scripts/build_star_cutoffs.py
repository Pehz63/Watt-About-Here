"""Compute star cutoffs for metrics outside the score and store them under "stars" in core.json.

Metrics in the score, and projected water stress, are rated by public/render.js on the score's scale.

Run from the repository root after the site data changes:
    python scripts/build_star_cutoffs.py
"""
import glob
import json
from pathlib import Path

DATA = Path(__file__).resolve().parent.parent / "public" / "data"
core = json.loads((DATA / "core.json").read_text(encoding="utf-8"))
rows = []
for path in glob.glob(str(DATA / "zips" / "*.json")):
    rows.extend(json.loads(Path(path).read_text(encoding="utf-8")).values())


def county(row, i):
    c = core["counties"].get(row[0])
    return c[i] if c else None


def table(name, idx):
    return core[name][idx][2] if idx is not None and core[name] else None


# Keys match the `details` keys in public/status.js.
METRICS = {
    "residentialRateCentsPerKwh": ("lower", lambda r: county(r, 4)),
    "gridMarginalLbCo2PerMwh": ("lower", lambda r: table("cambium", r[2])),
    "reserveHeadroom2030Pct": ("higher", lambda r: (
        core["nerc"][county(r, 3)][3] if county(r, 3) is not None and core["nerc"] else None)),
    "nriScore": ("lower", lambda r: r[7] if r[7] is not None else county(r, 1)),
}

stars = {}
for key, (better, get) in METRICS.items():
    values = sorted(v for v in map(get, rows) if v is not None and v == v)
    cutoffs = [values[int(len(values) * s)] for s in (0.2, 0.4, 0.6, 0.8)] if values else None
    stars[key] = {"better": better, "cutoffs": cutoffs}

# Air standards takes only 0, 1, or 2 failing pollutants.
stars["ozonePm25NonattainmentPollutants"] = {"fixed": {"0": 5, "1": 3, "2": 1}}

core["stars"] = stars
(DATA / "core.json").write_text(json.dumps(core, separators=(",", ":")), encoding="utf-8")
for key, rule in stars.items():
    print(key, rule.get("cutoffs", rule.get("fixed")))
