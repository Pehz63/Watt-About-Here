"""Build data/processed/zip_lookup_data.js for the zip -> nearest data centers mockup.

THROWAWAY / PROVISIONAL: stdlib-only Python so the mockup runs anywhere. The
pipeline-language decision (Python vs Rust) is still open, see
docs/architecture.md open question 3. Do not treat this as the real pipeline.

Inputs (in data/raw/, never committed, see data/MANIFEST.md):
  - Census Gazetteer ZCTA national file (pipe or tab delimited). Gives an
    internal point (lat/lon) per ZIP Code Tabulation Area.
    Default: newest data/raw/gaz_zcta/*_Gaz_zcta_national.txt
    Get it with: python data-pipeline/fetch_census_zcta.py
  - IM3 Open Source Data Center Atlas CSV (ODbL, derived from OpenStreetMap).
    Default: newest im3_open_source_data_center_atlas_v*.csv anywhere under
    data/raw/im3/ (it cannot be downloaded by script; see
    frontend/zip-lookup/README.md for the manual download steps).
    Columns: id,state,state_abb,state_id,county,county_id,ref,operator,name,
    sqft,lat,lon,type  (type = point | building | campus)

Output: data/processed/zip_lookup_data.js (window.DATA = {...}), committed to
git so the page works after a plain clone. index.html loads it with a script
tag, so it works when opened directly from disk, with no server and no fetch().

Usage (from anywhere; paths are relative to the repository, not the cwd):
  python data-pipeline/build_zip_lookup.py
  python data-pipeline/build_zip_lookup.py --facilities PATH.csv --zcta PATH.txt
"""

import argparse
import csv
import json
import math
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "data" / "raw"
OUT = ROOT / "data" / "processed" / "zip_lookup_data.js"

ATTRIBUTION = {
    "facilities": (
        "Data center locations: IM3 Open Source Data Center Atlas (Pacific "
        "Northwest National Laboratory), derived from OpenStreetMap contributors, "
        "licensed under the Open Database License (ODbL)."
    ),
    "zip": (
        "ZIP locations: U.S. Census Bureau Gazetteer, ZIP Code Tabulation Areas "
        "(internal point of each ZCTA)."
    ),
}


def load_zcta(path):
    """Return {zcta: [lat, lon]}. Keeps the ZCTA as a 5-char string."""
    zips = {}
    skipped = 0
    with open(path, newline="", encoding="utf-8-sig") as f:
        head = f.readline()
        delim = "|" if "|" in head else "\t"
        cols = [c.strip() for c in head.split(delim)]
        for need in ("GEOID", "INTPTLAT", "INTPTLONG"):
            if need not in cols:
                sys.exit(f"ZCTA file {path} is missing column {need}; found {cols}")
        i_id, i_lat, i_lon = cols.index("GEOID"), cols.index("INTPTLAT"), cols.index("INTPTLONG")
        for line in f:
            parts = [p.strip() for p in line.rstrip("\r\n").split(delim)]
            if len(parts) < len(cols):
                continue
            try:
                zips[parts[i_id]] = [round(float(parts[i_lat]), 5), round(float(parts[i_lon]), 5)]
            except ValueError:
                skipped += 1
    print(f"ZCTAs loaded: {len(zips)} (skipped unparseable: {skipped})")
    return zips


def clean(value):
    value = (value or "").strip()
    return value or None


def to_float(value):
    try:
        return float(value)
    except (TypeError, ValueError):
        return None


def round_or_none(value):
    return None if value is None else int(round(value))


def meters_between(a, b):
    """Approximate distance in meters (flat-earth is fine at sub-km scale)."""
    dlat = (b["lat"] - a["lat"]) * 111_320.0
    dlon = (b["lon"] - a["lon"]) * 111_320.0 * math.cos(math.radians((a["lat"] + b["lat"]) / 2))
    return math.hypot(dlat, dlon)


MIN_MATCH_M = 150.0  # base "same location" radius


def match_radius_m(named):
    """How close a nameless row must be to count as part of `named`.

    A named campus covers a large area, so use roughly its half-diagonal
    (sqrt(area / 2)) when that is bigger than the base radius.
    """
    sqft = named.get("sqft")
    if not sqft:
        return MIN_MATCH_M
    area_m2 = sqft * 0.092903
    return max(MIN_MATCH_M, math.sqrt(area_m2 / 2))


def drop_unknown_duplicates(facs):
    """Hide rows with BOTH name and operator unknown when a row with at least
    one of them known sits at the same location (see match_radius_m).

    Rows with nothing known and no known neighbor are kept: they may be the
    only record of a real site.
    """
    known = [f for f in facs if f["name"] or f["operator"]]
    kept, hidden = [], 0
    for f in facs:
        if f["name"] or f["operator"]:
            kept.append(f)
            continue
        if any(meters_between(f, k) <= match_radius_m(k) for k in known):
            hidden += 1
        else:
            kept.append(f)
    both_unknown_kept = sum(1 for f in kept if not f["name"] and not f["operator"])
    print(f"  hidden (name+operator unknown, same location as a named row): {hidden}")
    print(f"  still shown with name+operator unknown (no named row nearby): {both_unknown_kept}")
    return kept


def load_facilities(path):
    """Return a list of facility dicts, one per IM3 id."""
    seen = {}
    no_coords = 0
    total = 0
    types = Counter()
    with open(path, newline="", encoding="utf-8-sig") as f:
        reader = csv.DictReader(f)
        for need in ("id", "lat", "lon"):
            if need not in (reader.fieldnames or []):
                sys.exit(f"Facilities file {path} is missing column {need}; found {reader.fieldnames}")
        for row in reader:
            total += 1
            try:
                lat, lon = float(row["lat"]), float(row["lon"])
            except (TypeError, ValueError):
                no_coords += 1
                continue
            fid = row["id"].strip()
            # Facilities straddling a county line repeat the same id with a
            # different county; keep the first row (same lat/lon).
            if fid in seen:
                continue
            types[(row.get("type") or "").strip() or "unknown"] += 1
            seen[fid] = {
                "id": fid,
                "name": clean(row.get("name")),
                "operator": clean(row.get("operator")),
                "county": clean(row.get("county")),
                "state": clean(row.get("state_abb")) or clean(row.get("state")),
                "lat": round(lat, 5),
                "lon": round(lon, 5),
                "sqft": round_or_none(to_float(row.get("sqft"))),  # polygon footprint; absent for point layer
            }
    print(f"Facility rows read: {total}")
    print(f"  dropped (no usable lat/lon): {no_coords}")
    print(f"  dropped (duplicate id, e.g. multi-county): {total - no_coords - len(seen)}")
    print(f"  kept: {len(seen)}  by layer type: {dict(types)}")
    facs = drop_unknown_duplicates(list(seen.values()))
    print(f"  with footprint size (sqft): {sum(1 for f in facs if f['sqft'])} of {len(facs)}")
    print(f"  final facilities written: {len(facs)}")
    return facs


def newest(pattern_root, pattern):
    """Newest match by file name (names carry the version/year), or None."""
    found = sorted(pattern_root.glob(pattern), key=lambda p: p.name)
    return found[-1] if found else None


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--facilities", type=Path, default=None, help="IM3 atlas CSV (default: newest under data/raw/im3/)")
    ap.add_argument("--zcta", type=Path, default=None, help="Census ZCTA Gazetteer txt (default: newest under data/raw/gaz_zcta/)")
    ap.add_argument("--out", type=Path, default=OUT)
    args = ap.parse_args()

    if args.facilities is None:
        args.facilities = newest(RAW / "im3", "**/im3_open_source_data_center_atlas_v*.csv")
    if args.zcta is None:
        args.zcta = newest(RAW / "gaz_zcta", "*_Gaz_zcta_national.txt")

    if not args.facilities or not args.facilities.exists():
        sys.exit(
            "IM3 atlas CSV not found. Download it by hand and put it under data/raw/im3/ "
            "(or pass --facilities PATH). Steps: frontend/zip-lookup/README.md"
        )
    if not args.zcta or not args.zcta.exists():
        sys.exit(
            "Census ZCTA Gazetteer file not found. Run: python data-pipeline/fetch_census_zcta.py "
            "(or pass --zcta PATH). Steps: frontend/zip-lookup/README.md"
        )

    data = {
        "attribution": ATTRIBUTION,
        "sources": {"facilities_file": args.facilities.name, "zcta_file": args.zcta.name},
        "facilities": load_facilities(args.facilities),
        "zips": load_zcta(args.zcta),
    }
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text("window.DATA = " + json.dumps(data, separators=(",", ":")) + ";\n", encoding="utf-8")
    print(f"Wrote {args.out} ({args.out.stat().st_size / 1e6:.2f} MB)")


if __name__ == "__main__":
    main()
