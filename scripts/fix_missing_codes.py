"""Clean the ZIP shards in public/data/zips.

1. Replace NaN with null (60 shards contain NaN, which is not valid JSON).
2. Treat the Aqueduct code -9999 as missing data, in baseline and projected water stress.
3. Treat energy burden above 100% of income as missing data (4 ZIPs hold values near 1e12).
4. Rebuild the score summary (the `wfs` object) for rows whose inputs changed, using score_rules.py.

Rows that were already clean are written back unchanged.

Run from the watt-about-here folder: python scripts/fix_missing_codes.py
"""
import glob
import json

from score_rules import rebuild

MISSING_BELOW = -100       # Aqueduct writes -9999 for "no data"
MAX_BURDEN_PCT = 100       # more than all of a household's income is not a real value


def main():
    changed = {'bws': 0, 'bws_cat': 0, 'bws_future': 0, 'burden': 0}
    rebuilt = 0
    for path in sorted(glob.glob('public/data/zips/*.json')):
        with open(path, encoding='utf-8') as f:
            shard = json.loads(f.read().replace('NaN', 'null'))
        for row in shard.values():
            touched = False
            if row[4] is not None and row[4] < MISSING_BELOW:
                row[4] = None; changed['bws'] += 1; touched = True
            if row[5] is not None and row[5] < MISSING_BELOW:
                row[5] = None; changed['bws_cat'] += 1
            if row[6] is not None and row[6] < MISSING_BELOW:
                row[6] = None; changed['bws_future'] += 1
            if row[3] is not None and row[3] > MAX_BURDEN_PCT:
                row[3] = None; changed['burden'] += 1; touched = True
            w = row[12]
            if w and touched:
                if w['inputs']['B'] is not None and w['inputs']['B'] < MISSING_BELOW:
                    w['inputs']['B'] = None
                    w['sub_scores']['B'] = None
                if w['inputs']['b'] is not None and w['inputs']['b'] > MAX_BURDEN_PCT:
                    w['inputs']['b'] = None
                    w['sub_scores']['b'] = None
                rebuild(w)
                rebuilt += 1
        with open(path, 'w', encoding='utf-8', newline='') as f:
            f.write(json.dumps(shard, separators=(',', ':'), ensure_ascii=False))
    print('changed fields:', changed)
    print('score summaries rebuilt:', rebuilt)


if __name__ == '__main__':
    main()
