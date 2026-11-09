"""Download the newest Census Gazetteer ZIP Code Tabulation Area (ZCTA) file.

THROWAWAY / PROVISIONAL, like build_zip_lookup.py (pipeline language undecided).

Tries <year>_Gaz_zcta_national.zip on www2.census.gov for the current year and
a few years back, uses the first one that exists, and writes the single text
file inside it to data/raw/gaz_zcta/. Prints the URL and SHA-256 so you can
record the download in data/MANIFEST.md (see data/README.md, rule 2).

Usage:
  python data-pipeline/fetch_census_zcta.py            # newest available year
  python data-pipeline/fetch_census_zcta.py --year 2025
"""

import argparse
import datetime
import hashlib
import io
import sys
import urllib.error
import urllib.request
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DEST = ROOT / "data" / "raw" / "gaz_zcta"
URL = "https://www2.census.gov/geo/docs/maps-data/data/gazetteer/{y}_Gazetteer/{y}_Gaz_zcta_national.zip"
HEADER_NEEDS = ("GEOID", "INTPTLAT", "INTPTLONG")


def download(year):
    url = URL.format(y=year)
    try:
        with urllib.request.urlopen(url, timeout=60) as resp:
            return url, resp.read()
    except urllib.error.HTTPError as e:
        if e.code in (403, 404):
            return url, None
        raise


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--year", type=int, help="specific Gazetteer year (default: newest that exists)")
    args = ap.parse_args()

    this_year = datetime.date.today().year
    years = [args.year] if args.year else range(this_year, this_year - 4, -1)
    for year in years:
        url, blob = download(year)
        if blob is not None:
            break
        print(f"No file for {year} ({url})")
    else:
        sys.exit("Could not find a Gazetteer ZCTA file. Check https://www.census.gov/geographies/reference-files/time-series/geo/gazetteer-files.html")

    zf = zipfile.ZipFile(io.BytesIO(blob))
    names = [n for n in zf.namelist() if n.endswith("_Gaz_zcta_national.txt") and "/" not in n and "\\" not in n]
    if len(names) != 1:
        sys.exit(f"Unexpected zip contents: {zf.namelist()}")
    text = zf.read(names[0])
    header = text.split(b"\n", 1)[0].decode("utf-8-sig")
    missing = [c for c in HEADER_NEEDS if c not in header]
    if missing:
        sys.exit(f"Downloaded file is missing columns {missing}; header was: {header!r}")

    DEST.mkdir(parents=True, exist_ok=True)
    out = DEST / names[0]
    out.write_bytes(text)
    print(f"Wrote {out}")
    print(f"URL:    {url}")
    print(f"zip SHA-256: {hashlib.sha256(blob).hexdigest()}")
    print("Add a row to data/MANIFEST.md with the URL, today's date, and the SHA-256 above.")


if __name__ == "__main__":
    main()
