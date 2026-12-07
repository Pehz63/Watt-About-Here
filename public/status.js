function createStatus(data) {
  const section = document.getElementById("status");
  console.log(data);
  if(data == null) {
    // section.textContent = "Error"; // TODO
    return;
  }
  if(data.blurb) {
    section.textContent = data.blurb;
    return; 
  }
  const status_out = document.querySelector("#status ul");
  status_out.innerHTML = "";
  if(data.wfs) {
    const value = document.createElement("h2");
    value.textContent = data.wfs.wfs;
    const title = document.createElement("p");
    title.textContent = "Watt Fit Score (WFS)"
    const blurb = document.createElement("p");
    blurb.textContent = data.wfs.band;
    const elm = document.createElement("li");
    elm.appendChild(title);
    elm.appendChild(value);
    //elm.appendChild(blurb);
    status_out.appendChild(elm);
  }
  for(const lens of data.lenses) {
    console.log(lens.blurb);
    if(lens.available == false) continue;
    const value = document.createElement("h2");
    value.textContent = lens.bandLabel;
    const title = document.createElement("p");
    title.textContent = lens.title + " risk: " + lens.question;
    const blurb = document.createElement("p");
    blurb.textContent = lens.blurb;
    const elm = document.createElement("li");
    elm.appendChild(title);
    elm.appendChild(value);
    elm.appendChild(blurb);
    status_out.appendChild(elm);
  }
  for(const k in data.details) {
    const v = data.details[k];
    if(v.value == null) continue;
    // const scale = document.createElement("p");
    // scale.textContent = v.scale;
    const value = document.createElement("h2");
    value.textContent = v.value;
    const unit = document.createElement("h2");
    unit.setAttribute("id", "status_unit");
    unit.textContent = v.unit;
    const title = document.createElement("p");
    title.textContent = v.title;
    const source = document.createElement("a");
    source.setAttribute("target", "_blank");
    source.setAttribute("href", v.href);
    source.textContent = v.source;
    const elm = document.createElement("li");
    // elm.appendChild(scale);
    elm.appendChild(title);
    elm.appendChild(value);
    elm.appendChild(unit);
    elm.appendChild(source);
    status_out.appendChild(elm);
  }
  const note = document.createElement("p");
  note.textContent = data.note;
  section.appendChild(note);
}

let CORE = null;
const shardCache = new Map();

async function getJSON(url) {
  const res = await fetch(url);
  if (!res.ok) return null;
  return res.json();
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
  cambium: { source: 'NREL Cambium', href: 'https://www.nrel.gov/analysis/cambium.html' },
  greenbook: { source: 'EPA Green Book', href: 'https://www.epa.gov/green-book' },
  nri: { source: 'FEMA National Risk Index', href: 'https://hazards.fema.gov/nri/' },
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
        scale: `regional average (${CORE.egrid[egridIdx]?.[0] ?? 'n/a'})`,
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
        unit:
          nriZip != null ?
          (nriZip < 2 ?
            'st' :
            (nriZip < 3 ? 'nd' : 'th') + ' percentile') :
          null,
        ...SOURCES.nri,
        value: nriZip != null ? nriZip : nri,
        rating: nriRating,
        scale: nriZip != null ? 'ZIP (from census tracts); county rating shown' : 'county',
      },
    },
  };
}
