# Data fixes, 2026-12-08

What changed in `public/data` and why, with the effect on the scores.

## What was wrong

- 60 ZIP files contained `NaN`, which is not valid JSON. `status.js` already converts it while loading, so the site was unaffected. The files now hold `null`.
- 128 ZIPs held -9999, the Aqueduct code for "no data", as their water stress. It was scored as real data, so 105 ZIPs had a Watt Fit Score above 100.
- 4 ZIPs held an energy burden of 1e12 or more (more than all of a household's income).
- The county drought values were wrong across the country (see `data-sources.md`).

## What was done

| Step | Script | Result |
|---|---|---|
| NaN to null, -9999 to missing, energy burden above 100% to missing | `scripts/fix_missing_codes.py` | 128 water stress values and 4 energy burden values set to missing. 130 score summaries rebuilt. |
| Drought rebuilt from the Drought Monitor county service | `scripts/rebuild_drought.py` | 3,195 county values replaced. All 33,791 score summaries rebuilt. |

`scripts/score_rules.py` holds the score rules both scripts use. The original scoring script is missing, so these rules were read back from the stored data. Before anything changed they reproduced every stored category, WFS, band, limiting category and red flag, apart from 0.01 rounding at band edges.

A missing input leaves its category to the other inputs. A ZIP with no energy burden has no community category, so it has no overall score.

## Effect on the scores

Share of the 33,791 ZIPs in each band:

| Band | Before | After |
|---|---|---|
| Favorable | 10.2% | 6.5% |
| Mixed | 29.8% | 30.8% |
| Unfavorable | 41.6% | 49.0% |
| Poor | 17.3% | 12.6% |
| No overall score | 1.1% | 1.1% |

The six example ZIPs:

| ZIP | Before | After |
|---|---|---|
| 98848 | 49.83 Mixed | 39.86 Unfavorable |
| 55024 | 65.77 Favorable | 65.47 Favorable |
| 20147 | 81.26 Favorable | 77.09 Favorable |
| 17057 | 55.15 Mixed | 54.96 Mixed |
| 79601 | 23.26 Poor | 32.40 Unfavorable |
| 85212 | 45.83 Mixed | 27.13 Unfavorable |

## Not fixed

- The lens scores stored in each ZIP row (`water`, `power`, `air`, `hazard`) were built from the old inputs. The page does not use them.
- Connecticut ZIPs and territory ZIPs have no drought value.
- The 10-year window of the old drought values is unknown, so the new values are not a like-for-like update.
