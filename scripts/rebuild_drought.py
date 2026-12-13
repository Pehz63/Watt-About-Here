"""Rebuild the county drought values from the U.S. Drought Monitor data service.

The measure is the share of a county's area in severe drought (D2) or worse, averaged over the weekly maps
of 2016 to 2025. The service reports cumulative areas, so its "d2" field is already D2 or worse.

Writes the county value (percent, one decimal) into public/data/core.json, then updates the drought input
and sub-score of every ZIP in public/data/zips and rebuilds each score summary with score_rules.py.
Counties the service has no data for get null.

Run from the watt-about-here folder:
    python scripts/rebuild_drought.py [cache.json]
The optional cache file holds the downloaded county averages so a rerun does not call the service again.
"""
import glob
import json
import os
import sys
import time
import urllib.request

from score_rules import drought_sub_score, rebuild

START, END = '1/1/2016', '12/31/2025'
MIN_WEEKS = 400     # a county with fewer weekly maps than this is treated as missing
URL = ('https://usdmdataservices.unl.edu/api/CountyStatistics/GetDroughtSeverityStatisticsByAreaPercent'
       '?aoi={aoi}&startdate={start}&enddate={end}&statisticsType=1')
STATES = ('AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY '
          'NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY PR VI GU AS MP').split()


def fetch(aoi):
    request = urllib.request.Request(
        URL.format(aoi=aoi, start=START, end=END),
        headers={'Accept': 'application/json', 'User-Agent': 'watt-about-here data build'})
    for attempt in range(4):
        try:
            with urllib.request.urlopen(request, timeout=300) as response:
                return json.loads(response.read().decode('utf-8'))
        except Exception as error:  # the service sometimes times out on large states
            print(f'  {aoi}: attempt {attempt + 1} failed ({error})')
            time.sleep(5 * (attempt + 1))
    return None


def county_means():
    totals, weeks = {}, {}
    oddities = []
    for state in STATES:
        rows = fetch(state)
        if not rows:
            print(f'{state}: no data')
            continue
        for row in rows:
            d = [float(row[f'd{i}']) for i in range(5)]
            if not all(a >= b - 0.5 for a, b in zip(d, d[1:])):
                oddities.append((row['fips'], row['mapDate'][:10], d))
            totals[row['fips']] = totals.get(row['fips'], 0.0) + d[2]
            weeks[row['fips']] = weeks.get(row['fips'], 0) + 1
        print(f'{state}: {len(rows)} rows')
    print(f'{len(oddities)} weekly rows where a worse category covers more area than a milder one', oddities[:3])
    return {fips: totals[fips] / weeks[fips] for fips in totals if weeks[fips] >= MIN_WEEKS}


def main():
    cache = sys.argv[1] if len(sys.argv) > 1 else None
    if cache and os.path.exists(cache):
        with open(cache, encoding='utf-8') as f:
            means = json.load(f)
    else:
        means = county_means()
        if cache:
            with open(cache, 'w', encoding='utf-8') as f:
                json.dump(means, f)

    with open('public/data/core.json', encoding='utf-8') as f:
        core = json.load(f)
    missing = [fips for fips in core['counties'] if fips not in means]
    for fips, row in core['counties'].items():
        row[0] = round(means[fips], 1) if fips in means else None
    with open('public/data/core.json', 'w', encoding='utf-8', newline='') as f:
        f.write(json.dumps(core, separators=(',', ':'), ensure_ascii=False))
    print(f'{len(core["counties"]) - len(missing)} counties updated, {len(missing)} without data: {missing[:20]}')

    rebuilt = 0
    for path in sorted(glob.glob('public/data/zips/*.json')):
        with open(path, encoding='utf-8') as f:
            shard = json.load(f)
        for row in shard.values():
            w = row[12]
            if not w:
                continue
            mean = means.get(row[0])
            share = None if mean is None else mean / 100
            w['inputs']['f'] = None if share is None else round(share, 4)
            w['sub_scores']['f'] = drought_sub_score(share)
            rebuild(w)
            rebuilt += 1
        with open(path, 'w', encoding='utf-8', newline='') as f:
            f.write(json.dumps(shard, separators=(',', ':'), ensure_ascii=False))
    print(f'{rebuilt} score summaries rebuilt')


if __name__ == '__main__':
    main()
