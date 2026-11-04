# Risk methodology

Status: draft structure. Fill in as the team evaluates sources. The proposal flags this as the hardest part: turning government data into numbers a resident can interpret, without industry knowledge of what counts as high or low.

## Principles

1. **Measured, not projected.** Risk values come from existing community statistics. We do not estimate what one specific data center would do.
2. **Missing data is its own state.** Every metric for every area has `status`:
   - `value`: we have a measurement.
   - `no_data`: the source has no measurement for this area. This does not mean low risk.
   - `not_applicable`: the metric does not apply here.
3. **Risk first, benefits second.** Phase I and II cover risks. Possible benefits (for example, a decommissioned power plant that could be restarted) are added only after risks are covered.
4. **Neutral wording.** The tool describes conditions. It does not recommend for or against a project.
5. **Reproducible.** Each score can be recomputed from the source files and the rules in this document.

## Categories

| Category | Example metrics | Candidate sources |
|---|---|---|
| Energy | Grid strain from planned demand growth, electricity prices, household energy burden | `eia-sales`, `eia-411`, `eia-rates`, `doe-lead` |
| Water | Baseline water stress, depletion, groundwater, drought frequency | `wri-aqueduct-4`, `usgs-nwaa`, `usdm` |
| Hazards | Natural hazard risk | `fema-nri` |
| Community | Population, income | `census-pop` |
| Data centers (context, not a risk) | Existing, planned, under construction nearby | `im3-atlas`, `compute-atlas` |

## Scoring (to decide)

Open choices. Record the decision as an ADR once made.

| Question | Options | Decision |
|---|---|---|
| How to express a metric | Raw value with unit; percentile rank among U.S. counties; category band (low, medium, high) | TBD |
| Where to put band cut points | Source-provided bands (WRI and FEMA publish them); quantiles; expert thresholds from literature | TBD |
| Whether to combine metrics into one score per category | No combined score (show each metric); simple average of percentile ranks; weighted | TBD |
| Whether to show an overall score | Probably not: it hides which factor drives it | TBD |

Starting suggestion: show raw value, unit, and percentile rank among U.S. counties for each metric. Use source-provided bands where a source publishes them.

## Showing "no data"

- API: `status: "no_data"`, `value: null`.
- Map: a distinct hatch or gray fill with a legend entry, never the lowest color in the scale.
- Profile page: the label "No data available" plus one sentence saying this does not mean the risk is absent.
- Knowledge quiz: includes a question on what this label means ([evaluation.md](evaluation.md)).

## Bias checklist

Before publishing wording or a threshold, check:

- Would the same wording be used for a metric that favors a data center?
- Is the threshold defended by a cited source rather than chosen to produce a particular map?
- Did the other team member review it?
