"""Score rules for the ZIP shards, read back from the stored data.

They reproduce every stored category, WFS, band, limiting category and red flag, apart from 0.01 rounding at
band edges:
  water category     geometric mean of the water stress and drought sub-scores, each floored at 5
  energy category    grid carbon sub-score, floored at 5
  community category energy burden sub-score, floored at 5
  WFS                weighted geometric mean, 35% water, 40% energy, 25% community, only when all three exist
  band               65 Favorable, 45 Mixed, 25 Unfavorable, below that Poor
  limiting           lowest category. Red flag: any category below 30.
  reasons            the two lowest sub-scores, when there is a WFS
Sub-score for drought: 100 * (1 - share / 0.25), kept between 0 and 100, where share is the fraction of the
county in severe drought or worse.
"""
import math

FLOOR = 5.0
THEMES = {'Favorable': 'Full Power', 'Mixed': 'Flickering', 'Unfavorable': 'Brownout', 'Poor': 'Blackout'}


def rebuild(w):
    s = w['sub_scores']
    water_inputs = [v for v in (s['B'], s['f']) if v is not None]
    water = round(math.exp(sum(math.log(max(v, FLOOR)) for v in water_inputs) / len(water_inputs)), 2) if water_inputs else None
    energy = None if s['c'] is None else round(max(s['c'], FLOOR), 2)
    community = None if s['b'] is None else round(max(s['b'], FLOOR), 2)
    cats = {'water': water, 'energy': energy, 'community': community}
    w['categories'] = cats
    w['partial'] = {
        'water': water is not None and (s['B'] is None or s['f'] is None),
        'energy': energy is not None,
        'community': community is not None,
    }
    if all(v is not None for v in cats.values()):
        wfs = round(math.exp(.35 * math.log(water) + .4 * math.log(energy) + .25 * math.log(community)), 2)
        band = 'Favorable' if wfs >= 65 else 'Mixed' if wfs >= 45 else 'Unfavorable' if wfs >= 25 else 'Poor'
        w.update(wfs=wfs, display=float(math.floor(wfs)), band=band, theme=THEMES[band])
        present = {k: v for k, v in s.items() if v is not None}
        w['reasons'] = [k for k, _ in sorted(present.items(), key=lambda kv: (kv[1], kv[0]))][:2]
    else:
        w.update(wfs=None, display=None, band=None, theme=None, reasons=[])
    present_cats = {k: v for k, v in cats.items() if v is not None}
    w['limiting'] = min(present_cats, key=present_cats.get) if present_cats else None
    w['red_flags'] = [k for k in ('water', 'energy', 'community') if cats[k] is not None and cats[k] < 30]


def drought_sub_score(share):
    """share is a fraction between 0 and 1."""
    return None if share is None else round(min(100.0, max(0.0, 100 * (1 - share / 0.25))), 2)
