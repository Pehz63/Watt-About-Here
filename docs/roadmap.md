# Roadmap

Course deadlines come from the project proposal dated October 12, 2026. Dates are fixed. Scope inside each phase is flexible.

## Milestones

| Date | Milestone | Done when |
|---|---|---|
| Nov 11, 2026 | **Phase I complete** | A user can search a zip code, town, city, or county and see a profile with multiple risk sources, plus data centers in the area |
| Nov 30, 2026 | **Phase II complete** | A layered choropleth map of the continental United States shows each risk, with existing and planned data centers plotted on top |

## Scope strategy

The proposal's minimum viable product is the Phase I lookup tool using **energy-related sources only**. At the end of each segment, choose the next addition based on what is feasible:

```
Energy-only lookup (MVP)
        |
        +--> expand to energy-only map (Phase II early)
        |
        +--> stay on lookup, add water, drought, and hazards
```

Record the choice and the reason as an [architecture decision record](decisions/README.md).

## Checklist

Phase I
- [ ] Confirm technology stack with both team members ([ADR 0001](decisions/0001-initial-technology-stack.md))
- [ ] Choose the common geographic unit and zip code handling ([architecture.md](architecture.md) open questions 1 and 2)
- [ ] Fill in URLs, licenses, and formats in [data-sources.md](data-sources.md) for energy sources
- [ ] Ingest energy sources into PostGIS
- [ ] Define scoring and "high vs. low" thresholds ([risk-methodology.md](risk-methodology.md))
- [ ] Lookup endpoint returns metric records with `status`
- [ ] Profile page shows value, source, date, and "no data" label
- [ ] Data centers (existing, planned, under construction) shown for the searched area
- [ ] Plain-language content written for each metric ([content/](../content/README.md))
- [ ] Quiz and survey drafted ([evaluation/](../evaluation/README.md))

Phase II
- [ ] Choose map tile approach
- [ ] Choropleth layer per risk category
- [ ] Data center point layer
- [ ] Layer toggle and legend, including "no data" fill
- [ ] Positive-impact information considered, only after risks are covered

Evaluation
- [ ] Run pretest, tool use, and posttest sessions
- [ ] Report descriptive changes

## Risks to schedule

| Risk | Mitigation |
|---|---|
| Aggregating many agencies' data takes longer than expected | Energy-only MVP first |
| Data gaps look like safety | Three-state metric status, "no data" shown in UI |
| No industry baseline for "high" and "low" | Use percentile ranks across U.S. counties as a starting point and document it |
| Personal bias in framing | Neutral wording rule in [content/README.md](../content/README.md), cross-review of text |
