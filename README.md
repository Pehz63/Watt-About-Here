# Watt About Here

A free web tool that shows residents the local conditions behind a proposed data center. Enter a U.S. ZIP code and see water, electricity and household energy cost conditions summarized as a Watt Fit Score from 0 to 100, plus the data centers within 10 miles and how big they are. The goal is a shared set of facts for anyone attending a city hall meeting about a proposed data center.

Live site: [pehz63.github.io/Watt-About-Here](https://pehz63.github.io/Watt-About-Here/)

Course project for CSCI 8980 (Sustainable Computing), University of Minnesota, Fall 2026.

## What the score means

The Watt Fit Score describes how much spare capacity an area has to handle a large new data center without strain. It does not predict the effect of any specific data center, and it does not recommend for or against one.

| Category | Weight | Measure |
|---|---|---|
| Water | 35% | Baseline water stress and drought |
| Energy | 40% | Emissions from electricity in the region |
| Community | 25% | Energy bills as a share of income for low-income households |

The categories are combined so that one very weak category pulls the whole score down. Scores of 65 or more mean Plenty of room, 45 to 64 Some room, 25 to 44 Little room, and below 25 Very little room. A red flag appears when any one category is below 30. Other measures on the page, such as 2030 water stress, electricity price, air standards and natural hazard risk, give context and are not part of the score. The page also lists questions to ask about a specific proposal, since the score cannot cover how a data center would be built or run.

## Design principles

1. **Existing statistics, not projections.** Values come from measured data. The site does not forecast the effect of a specific data center.
2. **"No data" is never "low risk."** A measure with no value is shown as missing, and the score uses the measures that are available. No overall score appears when a whole category is missing.
3. **Neutral framing.** The site states conditions and sources. It does not tell users whether to oppose or support a data center.
4. **Every number has a source.** Each metric links to its dataset, and the page lists all sources.

## Repository layout

```
.
├── index.html       The page
├── public/          Site code, styles, logo, and data
│   ├── status.js    ZIP lookup and source links
│   ├── metrics.js   Labels, descriptions, score categories, questions to ask
│   ├── render.js    Score card, radar chart, metric tiles
│   ├── dc.js        Nearby data centers and size groups
│   ├── theme.js     Style and light or dark mode
│   ├── floating.js  Page shortcut buttons
│   ├── style.css    Styles
│   └── data/        core.json (county and region values) and one file per ZIP prefix in zips/
├── scripts/         Python scripts that fix or rebuild parts of the data
├── docs/            Data sources and data fixes
├── content/         Plain-language text drafts
└── evaluation/      Feedback form, quiz, and study notes
```

## Run locally

The site has no build step, but the browser must load its data files over HTTP, so opening `index.html` directly will not work. From the repository root:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Data scripts

Run from the repository root.

| Script | Purpose |
|---|---|
| `scripts/score_rules.py` | The score rules, reconstructed from the stored data. Used by the other scripts. |
| `scripts/rebuild_drought.py` | Rebuild county drought values from the U.S. Drought Monitor |
| `scripts/fix_missing_codes.py` | Treat missing-data codes and impossible values as missing |
| `scripts/build_star_cutoffs.py` | Compute star cutoffs for metrics outside the score |

The scripts that first built the ZIP data are not in this repository yet. See [docs/data-sources.md](docs/data-sources.md).

## Documentation

| Document | Purpose |
|---|---|
| [docs/data-sources.md](docs/data-sources.md) | Every dataset: publisher, coverage, license, status |
| [docs/data-fixes.md](docs/data-fixes.md) | Data problems found and how each was fixed, with before and after results |
| [evaluation/README.md](evaluation/README.md) | Feedback form, quiz, and how they are used |

## License

Code and documentation: [MIT](LICENSE). Datasets keep their publishers' terms. The logo was designed by Ricardo Grijalva.
