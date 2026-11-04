# Architecture decision records

An architecture decision record (ADR) is a short document capturing one decision, why it was made, and what was rejected. Write one when a choice has trade-offs that a future reader (or your teammate) would otherwise have to guess.

## How to add one

1. Copy [0000-template.md](0000-template.md) to `NNNN-short-title.md` using the next number.
2. Fill it in. Status starts as `Proposed`.
3. When both team members agree, set status to `Accepted` and add the date.
4. If a later decision replaces it, set the old one to `Superseded by NNNN`. Do not delete old records.

## Index

| Number | Title | Status |
|---|---|---|
| [0001](0001-initial-technology-stack.md) | Initial technology stack | Proposed |

## Decisions expected soon

- Data pipeline language (Python or Rust)
- Common geographic unit and zip code handling
- Frontend framework and map library
- Scoring approach for risk metrics
- Phase II scope after the energy-only MVP
