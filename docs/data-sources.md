# Data sources

Every dataset the project uses, plans to use, or has discussed. Update this file in the same change that adds, removes, or rebuilds data.

Last checked: 2026-12-08. Data fixes made this day are in [data-fixes.md](data-fixes.md).

**The scripts that build `public/data/` are not in this repository.** The file versions, years, and processing steps behind the site data are therefore unrecorded unless stated below.

## Status at a glance

| Source | What it gives us | Status | On the page | In the Watt Fit Score |
|---|---|---|---|---|
| [WRI Aqueduct 4.0](#wri-aqueduct-40) | Water stress now and 2030 | In use | Yes | Current stress only |
| [U.S. Drought Monitor](#us-drought-monitor) | Time in severe drought | In use | Yes | Yes |
| [EPA eGRID2023](#epa-egrid2023) | Grid carbon intensity | In use | Yes | Yes |
| [DOE LEAD](#doe-lead) | Energy burden | In use, has known gaps | Yes | Yes |
| [EIA Form EIA-861](#eia-form-eia-861) | Electricity price | In use | Yes | No |
| [EPA Green Book](#epa-green-book) | Ozone and fine particle designations | In use | Yes | No |
| [FEMA National Risk Index](#fema-national-risk-index) | Natural hazard risk | In use | Yes | Planned, not included |
| [IM3 Data Center Atlas](#im3-open-source-data-center-atlas) | Existing data centers | In use | Yes | No |
| [Census ZCTA Gazetteer](#census-zcta-gazetteer) | ZIP code locations | In use | Used for distances | No |
| [IM3 Projected Locations](#im3-projected-us-data-center-locations) | Modeled future data centers | In data file, not shown | No | No |
| [NERC Long-Term Reliability Assessment](#nerc-long-term-reliability-assessment) | 2030 spare grid capacity | Planned, never loaded | Hidden while empty | Planned, not included |
| [Cambium](#cambium) | Marginal grid carbon intensity | Planned, never loaded | Hidden while empty | No |

## Sources in use

### WRI Aqueduct 4.0

- **Publisher:** World Resources Institute.
- **Meaning:** Baseline water stress compares water withdrawals with available renewable supply in a river basin. It is scored 0 to 5, and 5 is the most stressed. The 2030 value is a model projection on the same scale.
- **Geography:** River basin.
- **Access:** [Overview](https://www.wri.org/aqueduct), [data page](https://www.wri.org/data/aqueduct-global-maps-40-data), [direct download (ZIP)](https://files.wri.org/aqueduct/aqueduct-4-0-water-risk-data.zip).
- **License:** Creative Commons Attribution 4.0.
- **In our data:** `bws_score`, `bws_cat`, `bws_future_score`. 33,388 ZIPs have a baseline value.
- **Problems:** The 2030 scenario used is not recorded. Aqueduct writes -9999 for "no data". The 128 ZIPs that held it are now stored as missing, and their scores were rebuilt (`scripts/fix_missing_codes.py`).

### U.S. Drought Monitor

- **Publisher:** National Drought Mitigation Center, with USDA, NOAA, and NASA.
- **Meaning:** Weekly drought maps. We use the average share of a county in severe drought (level D2) or worse over 10 years.
- **Geography:** County.
- **Access:** [Home](https://droughtmonitor.unl.edu/), [data download](https://droughtmonitor.unl.edu/DmData/DataDownload.aspx).
- **License:** Not stated on the download page. See the site's permission page.
- **In our data:** `drought_d2_pct_10y`, 3,195 of 3,211 counties. The 16 without data are Connecticut's 8 old counties (the service now reports Connecticut by planning region) and 8 territory entries (American Samoa, Guam, Northern Mariana Islands, U.S. Virgin Islands).
- **How the values were rebuilt (2026-12-08):** The earlier values were wrong (2,187 counties at exactly 0% and 384 at exactly 100%, and spot checks against the service contradicted both). `scripts/rebuild_drought.py` now averages the weekly D2-or-worse share of each county over 2016 to 2025, from the county data service below. The original build scripts are missing, so the window the old values used is unknown. Since then 110 counties are at 0% and none at 100%.
- **Problems:** ZIPs in Connecticut and the territories have no drought value, so their water category uses water stress alone. The ZIP drought value is the value of the ZIP's county, with no weighting across counties.
- **County data service:** `https://usdmdataservices.unl.edu/api/CountyStatistics/GetDroughtSeverityStatisticsByAreaPercent?aoi=06019&startdate=8/1/2021&enddate=8/10/2021&statisticsType=1` returns weekly percent of area as CSV. `aoi` is the county FIPS code, and `statisticsType=1` makes each level include the worse ones.

### EPA eGRID2023

- **Publisher:** U.S. Environmental Protection Agency.
- **Meaning:** Average greenhouse gas emitted per megawatt-hour generated in a grid subregion, in pounds of CO2 equivalent.
- **Geography:** eGRID subregion.
- **Access:** [Detailed data](https://www.epa.gov/egrid/detailed-data), [data file (XLSX, revision 2)](https://www.epa.gov/system/files/documents/2025-06/egrid2023_data_rev2.xlsx).
- **License:** Not stated.
- **In our data:** `egrid` table (27 subregions) and `egrid_idx` per ZIP.
- **Open question:** How ZIPs were assigned to subregions. Some ZIPs fall in more than one.

### DOE LEAD

- **Publisher:** U.S. Department of Energy, Low-Income Energy Affordability Data tool.
- **Meaning:** Share of household income spent on home energy. We intend the figure for low-income households.
- **Geography:** Census tract, combined to ZIP.
- **Access:** [Tool](https://www.energy.gov/scep/low-income-energy-affordability-data-lead-tool), [raw data, 2022 update](https://data.openei.org/submissions/6219).
- **License:** Creative Commons Attribution 4.0.
- **Vintage:** The current release uses 2018 to 2022 American Community Survey data. The release behind our data is not recorded.
- **In our data:** `energy_burden_pct`, 33,418 ZIPs.
- **Problems:** 4 ZIPs held values above 100% (up to 2e15). They are now stored as missing, and their scores were rebuilt (`scripts/fix_missing_codes.py`). The income cutoff that defines "low-income" is not recorded. The page title for this metric does not say "low-income".

### EIA Form EIA-861

- **Publisher:** U.S. Energy Information Administration.
- **Meaning:** Annual utility sales and revenue, which give the average residential price per kilowatt-hour.
- **Geography:** Utility, assigned to county and weighted by customers. A state average is used where a county has no utility rate.
- **Access:** [Data page](https://www.eia.gov/electricity/data/eia861/), [2025 final (ZIP)](https://www.eia.gov/electricity/data/eia861/zip/f8612025.zip).
- **License:** Not stated on the data page.
- **Vintage:** The data year behind our values is not recorded.
- **In our data:** `rate_cents_kwh`, `utility_idx`, `rate_is_state_avg`. The utility name is shown in the electricity price card's details, for the 3,083 counties that have one.

### EPA Green Book

- **Publisher:** U.S. Environmental Protection Agency.
- **Meaning:** Areas that fail federal air quality standards ("nonattainment"). We count ozone and fine particles (PM2.5), so the value is 0, 1, or 2.
- **Geography:** County.
- **Access:** [Home](https://www.epa.gov/green-book), [downloads](https://www.epa.gov/green-book/green-book-data-download).
- **License:** Not stated.
- **In our data:** `nonattain_pollutants`.

### FEMA National Risk Index

- **Publisher:** Federal Emergency Management Agency.
- **Meaning:** Percentile ranking of risk from 18 natural hazards, combining expected annual loss, social vulnerability, and community resilience. Higher means more risk.
- **Geography:** Census tract combined to ZIP, with county as a fallback.
- **Access:** [Overview](https://www.fema.gov/flood-maps/products-tools/national-risk-index), [downloads](https://www.fema.gov/about/openfema/data-sets/national-risk-index-data).
- **License:** Not stated.
- **Vintage:** Version 1.20 (December 2025) is current. The version behind our data is not recorded.
- **In our data:** `nri_score_zip`, `nri_score`, `nri_rating`.

### IM3 Open Source Data Center Atlas

- **Publisher:** Pacific Northwest National Laboratory, IM3 project.
- **Meaning:** Locations and sizes of existing data centers, derived from OpenStreetMap, so it is incomplete. Planned sites are not included.
- **Geography:** Points, buildings, and campuses.
- **Access:** [Record for version 2026.11.02](https://data.msdlive.org/records/qxpk8-yae09), DOI 10.57931/17054299.
- **License:** Open Database License 1.0. Credit OpenStreetMap contributors.
- **In our data:** The facility list in `public/dc.js` (version 2026.11.02). County totals in `core.json` (`datacenter_sites`, `datacenter_buildings`, `datacenter_sqft`) are likely from this source and are not shown.
- **Note:** DOI 10.57931/2550666 points to version 1 (June 2025), not the version we use.

### Census ZCTA Gazetteer

- **Publisher:** U.S. Census Bureau.
- **Meaning:** A center point for each ZIP Code Tabulation Area. These areas approximate ZIP codes, and some ZIPs such as PO boxes have none.
- **Access:** [Gazetteer files](https://www.census.gov/geographies/reference-files/time-series/geo/gazetteer-files.html).
- **License:** Not stated.
- **In our data:** ZIP coordinates in `public/dc.js` (2026 file).

## In the data file but not shown

### IM3 Projected US Data Center Locations

- **Publisher:** Pacific Northwest National Laboratory, IM3 project.
- **Meaning:** Modeled locations of new data centers through 2035 under several growth scenarios, with power and water estimates. These are scenarios, not announced projects.
- **Access:** [Version 1](https://doi.org/10.57931/2571680), [version 1.1 (February 2026)](https://doi.org/10.57931/3020186).
- **License:** Creative Commons Attribution 4.0.
- **In our data:** `datacenter_proj_sites`, `datacenter_proj_mw`, `datacenter_proj_water_mgy` for 24 counties. This source is inferred from the field names. The version and scenario are not recorded.

## Planned, not loaded

### NERC Long-Term Reliability Assessment

- **Publisher:** North American Electric Reliability Corporation.
- **Meaning:** Projected spare generating capacity. The Anticipated Reserve Margin is capacity beyond expected peak demand. The Reference Margin Level is the target for reliability. A proposed definition of headroom is the first minus the second.
- **Geography:** 23 assessment areas, which do not follow county lines.
- **Access:** [2025 assessment (PDF, January 2026)](https://www.nerc.com/globalassets/our-work/assessments/nerc_ltra_2025.pdf). Each area's "Demand, Resources, and Reserve Margins" table gives both values for 2026 to 2035. No spreadsheet download was found.
- **License:** Not checked.
- **In our data:** None. The `nerc` table is empty and every county's `nerc_idx` is blank, in every committed version. The code and old topic scores expect the values.
- **Why it is missing:** No reason is recorded.
- **Still needed:**
  1. Assign each county to an assessment area. No ready-made table was found.
  2. Choose the column for 2030. Winter-peaking areas are listed by winter (2029-2030 or 2030-2031).
  3. Set the headroom values that score 0 and 100.

### Cambium

- **Publisher:** National Laboratory of the Rockies (formerly NREL).
- **Meaning:** Modeled future emissions from the power plants that would serve added demand.
- **Geography:** Cambium grid regions.
- **Access:** [Overview](https://www.nlr.gov/analysis/cambium), [Scenario Viewer](https://scenarioviewer.nlr.gov/).
- **License:** Not checked.
- **In our data:** None. The `cambium` table is empty.

## Needed for open work

| Need | For | State |
|---|---|---|
| ZIP to eGRID subregion table | Confirming grid assignments | EPA's [Power Profiler](https://www.epa.gov/egrid/power-profiler) does this lookup. A download link was not confirmed. |
| Population of each ZIP by county | Weighting ZIPs that span counties | Source not chosen |
| Homes near industrial-zoned land | Context flag on the page | Dataset not identified |
| County to NERC assessment area table | Reserve margin headroom | None found |

## Discussed, not used

| Source | Intended use | Outcome | Link |
|---|---|---|---|
| EIA electricity sales and price data | Prices and sales | EIA-861 is used instead | [EIA](https://www.eia.gov/electricity/data.php) |
| EIA Form EIA-923 | Generation and fuel use by plant | Not loaded | [EIA](https://www.eia.gov/electricity/data/eia923/) |
| EIA Form EIA-411 | Future demand and capacity plans | Not loaded. The downloads listed are from 2016. | [EIA](https://www.eia.gov/electricity/data/eia411/) |
| LBNL United States Data Center Energy Usage Report, 2025 update | National context | Not loaded | Not recorded |
| USGS National Water Availability Assessment | Water availability | Not loaded. The USGS page tried returned "not found". | Not recorded |
| Census population and socioeconomic data | Community statistics | Not loaded | Not recorded |
| Compute Atlas | Planned and operating data centers | Rejected for lack of a free bulk download. It now offers subscription files. | [Compute Atlas](https://www.compute-atlas.com/) |

## Comparable tools

Compared against our design. None supplies data to the site.

| Tool | Link |
|---|---|
| AI Data Center Map | [aidatacentermap.org](https://aidatacentermap.org/) |
| Data Center Tracker | [trackdatacenters.com](https://trackdatacenters.com/) |
| Data Center List | Not recorded |
| WRI Water Risk Atlas | [aqueduct.wri.org](https://aqueduct.wri.org/water-risk-atlas) |
