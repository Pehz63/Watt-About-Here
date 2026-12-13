let CORE = null;
const shardCache = new Map();

async function getJSON(url) {
  const res = await fetch(url);
  if (!res.ok) return null;
  // Some ZIP files contain NaN for missing values, which JSON does not allow.
  return JSON.parse((await res.text()).replace(/([:\[,]\s*)NaN\b/g, '$1null'));
}

// 1st, 2nd, 3rd, 4th, chosen from the last digit. Whole numbers ending 11 to 13 take "th".
function ordinalSuffix(value) {
  if (Number.isInteger(value) && value % 100 >= 11 && value % 100 <= 13) return 'th';
  return { 1: 'st', 2: 'nd', 3: 'rd' }[String(value).slice(-1)] ?? 'th';
}

function bandFor(score, cutoffs) {
  let band = cutoffs[0][1];
  for (const [min, name] of cutoffs) if (score >= min) band = name;
  return band;
}

// Where each number comes from. Edit names/links here; every entry in `details` points at one of these.
// NOTE: confirm each href still resolves before you ship - agency sites reorganize often.
const SOURCES = {
  aqueduct: { source: 'WRI Aqueduct 4.0', href: 'https://www.wri.org/aqueduct' },
  usdm: { source: 'U.S. Drought Monitor', href: 'https://droughtmonitor.unl.edu/' },
  eia861: { source: 'EIA Form EIA-861', href: 'https://www.eia.gov/electricity/data/eia861/' },
  lead: { source: 'DOE LEAD Tool', href: 'https://www.energy.gov/scep/low-income-energy-affordability-data-lead-tool' },
  nerc: { source: 'NERC Long-Term Reliability Assessment', href: 'https://www.nerc.com/pa/RAPA/ra/Pages/default.aspx' },
  egrid: { source: 'EPA eGRID2023', href: 'https://www.epa.gov/egrid' },
  cambium: { source: 'NLR Cambium', href: 'https://www.nlr.gov/analysis/cambium' },
  greenbook: { source: 'EPA Green Book', href: 'https://www.epa.gov/green-book' },
  nri: { source: 'FEMA National Risk Index', href: 'https://www.fema.gov/flood-maps/products-tools/national-risk-index' },
};

async function lookup(zip, base = '/data') {
  zip = String(zip).trim().slice(0, 5);
  if (!/^\d{5}$/.test(zip)) return null;

  CORE ??= await getJSON(`${base}/core.json`);
  if (!CORE) throw new Error('core.json failed to load');

  const prefix = zip.slice(0, 3);
  if (!shardCache.has(prefix)) shardCache.set(prefix, await getJSON(`${base}/zips/${prefix}.json`));
  const row = shardCache.get(prefix)?.[zip];
  if (!row) return null;

  const [
      county,
      egridIdx,
      cambiumIdx,
      energyBurden,
      bws,
      bwsCategory,
      bwsFuture,
      nriZip,
      waterCell,
      powerCell,
      airCell,
      hazardCell,
      wfs
  ] = row;

  const lensCells = [
      waterCell,
      powerCell,
      airCell,
      hazardCell
  ];

  const [drought, nri, nriRating, nercIdx, rate, utilIdx, nonattain, dcSites, dcBuildings, dcSqft,
    dcProjSites, dcProjMw, dcProjWaterMgy, rateIsState] =
    CORE.counties[county] ?? [];
  const { copy, meta } = CORE;

  const lenses = meta.lens_order.map((key, i) => {
    const text = copy.lenses[key];
    const cell = lensCells[i];
    if (!cell) {
      return { key, title: text.title, question: text.question, available: false,
               blurb: 'Not enough data for this area to score this topic.' };
    }
    const [score, driverIdx, coverage] = cell;
    const band = bandFor(score, copy.band_cutoffs);
    return {
      key,
      title: text.title,
      question: text.question,
      available: true,
      score,
      band,
      bandLabel: copy.band_labels[band],
      blurb: text.blurb[band],
      driver: band === 'low' ? null : text.drivers[driverIdx] ?? null,
      partial: coverage < 100,
    };
  });

  return {
    zip,
    county,
    utility: CORE.utilities[utilIdx] ?? null,
    note: copy.note,
    stars: CORE.stars,
    lenses,
    wfs,
    details: {
      waterStressScore: {
        title: 'Baseline water stress',
        unit: '/ 5',
        ...SOURCES.aqueduct,
        value: bws,
        category: bwsCategory,
        scale: 'river basin',
      },
      severeDroughtSharePct10y: {
        title: 'Share of county in severe drought or worse, 10-year average',
        unit: '%',
        ...SOURCES.usdm,
        value: drought,
        scale: 'county',
      },
      residentialRateCentsPerKwh: {
        title: 'Residential electricity price',
        unit: 'cents per kWh',
        ...SOURCES.eia861,
        value: rate,
        scale: rateIsState ? 'state average (no utility-level rate for this county)'
                           : 'county (customer-weighted)',
        utility: CORE.utilities[utilIdx] ?? null,
      },
      lowIncomeEnergyBurdenPct: {
        title: 'Income spent on energy',
        unit: '%',
        ...SOURCES.lead,
        value: energyBurden,
        scale: 'ZIP (from census tracts)',
      },
      waterStress2030Score: {
        title: 'Projected 2030 water stress',
        unit: '/ 5',
        ...SOURCES.aqueduct,
        value: bwsFuture,
        scale: 'river basin',
      },
      reserveHeadroom2030Pct: {
        title: 'Projected 2030 reserve margin headroom',
        unit: '%',
        ...SOURCES.nerc,
        value: CORE.nerc[nercIdx]?.[3] ?? null,
        scale: `regional grid (${CORE.nerc[nercIdx]?.[0] ?? 'n/a'})`,
      },
      gridMarginalLbCo2PerMwh: {
        title: 'Projected 2030 marginal grid carbon intensity',
        unit: 'lb CO\u2082e per MWh',
        ...SOURCES.cambium,
        value: CORE.cambium[cambiumIdx]?.[2] ?? null,
        scale: 'regional marginal',
      },
      gridAvgLbCo2PerMwh: {
        title: 'Grid carbon intensity, average',
        unit: 'lb CO\u2082e per MWh',
        ...SOURCES.egrid,
        value: CORE.egrid[egridIdx]?.[2] ?? null,
        scale: CORE.egrid[egridIdx]
          ? `grid subregion ${CORE.egrid[egridIdx][0]} (${CORE.egrid[egridIdx][1]})`
          : 'grid subregion',
      },
      ozonePm25NonattainmentPollutants: {
        title: 'Failing county ozone / fine-particle (PM2.5) standards',
        unit: '/ 2',
        ...SOURCES.greenbook,
        value: nonattain,
        scale: 'county',
      },
      nriScore: {
        title: 'National natural hazard risk',
        unit: `${ordinalSuffix(Math.round(nriZip ?? nri))} percentile`,
        ...SOURCES.nri,
        value: nriZip != null ? nriZip : nri,
        display: Math.round(nriZip ?? nri),
        rating: nriRating,
        scale: nriZip != null ? 'ZIP (from census tracts)' : 'county',
      },
    },
  };
}
