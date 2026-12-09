"""Compute the star rating cutoffs and store them under "stars" in core.json.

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
# valid: values outside this range get no stars and are left out of the cutoffs.
METRICS = {
    "waterStressScore": ("lower", [0, 5], lambda r: r[4]),
    "waterStress2030Score": ("lower", [0, 5], lambda r: r[6]),
    "severeDroughtSharePct10y": ("lower", [0, 100], lambda r: county(r, 0)),
    "residentialRateCentsPerKwh": ("lower", None, lambda r: county(r, 4)),
    "gridAvgLbCo2PerMwh": ("lower", None, lambda r: table("egrid", r[1])),
    "gridMarginalLbCo2PerMwh": ("lower", None, lambda r: table("cambium", r[2])),
    "reserveHeadroom2030Pct": ("higher", None, lambda r: (
        core["nerc"][county(r, 3)][3] if county(r, 3) is not None and core["nerc"] else None)),
    "lowIncomeEnergyBurdenPct": ("lower", [0, 100], lambda r: r[3]),
    "nriScore": ("lower", [0, 100], lambda r: r[7] if r[7] is not None else county(r, 1)),
}

stars = {}
for key, (better, valid, get) in METRICS.items():
    values = sorted(
        v for v in map(get, rows)
        if v is not None and v == v and (valid is None or valid[0] <= v <= valid[1])
    )
    rule = {"better": better}
    if valid:
        rule["valid"] = valid
    if key == "severeDroughtSharePct10y":
        # Zero gets 5 stars. The other ZIPs form four groups for 4 to 1 stars.
        rule["zero_is_best"] = True
        values = [v for v in values if v > 0]
        shares = (0.25, 0.5, 0.75)
    else:
        shares = (0.2, 0.4, 0.6, 0.8)
    rule["cutoffs"] = [values[int(len(values) * s)] for s in shares] if values else None
    stars[key] = rule

# Air standards takes only 0, 1, or 2 failing pollutants.
stars["ozonePm25NonattainmentPollutants"] = {"fixed": {"0": 5, "1": 3, "2": 1}}

core["stars"] = stars
(DATA / "core.json").write_text(json.dumps(core, separators=(",", ":")), encoding="utf-8")
for key, rule in stars.items():
    print(key, rule.get("cutoffs", rule.get("fixed")))
