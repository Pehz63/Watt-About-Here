// Page text for each metric. Keys match the `details` keys in status.js.

const GROUPS = [
  {
    title: 'Water',
    metrics: ['waterStressScore', 'waterStress2030Score', 'severeDroughtSharePct10y'],
  },
  {
    title: 'Energy',
    metrics: ['residentialRateCentsPerKwh', 'gridAvgLbCo2PerMwh',
              'gridMarginalLbCo2PerMwh', 'reserveHeadroom2030Pct'],
  },
  { title: 'Social', metrics: ['lowIncomeEnergyBurdenPct'] },
  { title: 'Other', metrics: ['ozonePm25NonattainmentPollutants', 'nriScore'] },
];

// Metrics with no data anywhere yet. They appear only when a ZIP has a value.
const OPTIONAL_METRICS = new Set(['gridMarginalLbCo2PerMwh', 'reserveHeadroom2030Pct']);

// Tile headings. The full title is shown under "Details".
const SHORT_NAMES = {
  waterStressScore: 'Water stress now',
  waterStress2030Score: 'Water stress in 2030',
  severeDroughtSharePct10y: 'Severe drought',
  residentialRateCentsPerKwh: 'Electricity price',
  gridAvgLbCo2PerMwh: 'Electricity emissions',
  gridMarginalLbCo2PerMwh: 'Marginal electricity emissions',
  reserveHeadroom2030Pct: 'Spare grid capacity in 2030',
  lowIncomeEnergyBurdenPct: 'Energy bills vs. income',
  ozonePm25NonattainmentPollutants: 'Air standards failed',
  nriScore: 'Natural hazard risk',
};

// What counts as Good, Fair, and Poor for each metric.
// Fixed values are where the score's own scale crosses 65 and 30 out of 100.
const waterStressGuide = () => 'Good: 1.75 or lower. Fair: up to 3.5. Poor: above 3.5.';

// For metrics ranked against other ZIPs, the cutoffs come from core.json.
const comparedGuide = (key, unit) => (data) => {
  const cuts = data.stars?.[key]?.cutoffs;
  if (!cuts) return 'Ranked against other U.S. ZIP codes.';
  return `Good: ${cuts[1]} ${unit} or lower. Fair: up to ${cuts[2]}. Poor: above ${cuts[2]}. ` +
    'About 40% of U.S. ZIP codes are Good and 40% are Poor.';
};

const RATING_GUIDE = {
  waterStressScore: waterStressGuide,
  waterStress2030Score: waterStressGuide,
  severeDroughtSharePct10y: () => 'Good: 8.75% or less. Fair: up to 17.5%. Poor: above 17.5%.',
  gridAvgLbCo2PerMwh: () => 'Good: 655 lb or less. Fair: up to 1,110 lb. Poor: above 1,110 lb.',
  lowIncomeEnergyBurdenPct: () => 'Good: 5.1% or less. Fair: up to 7.6%. Poor: above 7.6%.',
  residentialRateCentsPerKwh: comparedGuide('residentialRateCentsPerKwh', 'cents'),
  nriScore: comparedGuide('nriScore', 'percentile'),
  gridMarginalLbCo2PerMwh: comparedGuide('gridMarginalLbCo2PerMwh', 'lb'),
  reserveHeadroom2030Pct: () => 'Ranked against other U.S. ZIP codes. More spare capacity is better.',
  ozonePm25NonattainmentPollutants: () => 'Good: no standards failed. Fair: one failed. Poor: both failed.',
};

const ABOUT = {
  waterStressScore: {
    what: 'How much of the renewable water in your river basin is already being withdrawn, on a 0 to 5 scale. 5 is the most stressed.',
    why: 'Many data centers use water for cooling. In a stressed basin, a large new user competes with homes, farms, and other businesses.',
    differs: 'This is long-term demand compared with supply. Drought measures unusually dry conditions, which can happen even where demand is low.',
  },
  waterStress2030Score: {
    what: 'A model estimate of water stress in your river basin around 2030, on the same 0 to 5 scale.',
    why: 'A data center can operate for decades, so future conditions matter as well as current ones.',
    differs: 'Baseline water stress describes past conditions. This value is a projection and is less certain.',
  },
  severeDroughtSharePct10y: {
    what: 'The average share of your county in severe drought or worse over the past 10 years.',
    why: 'During drought, water supplies shrink and cities may restrict use. Cooling demand is often highest in the same hot, dry periods.',
    differs: 'Drought is about weather. Water stress is about how much of the normal supply people already use.',
  },
  residentialRateCentsPerKwh: {
    what: 'The average price households pay for one kilowatt-hour (kWh) of electricity.',
    why: 'Large new power users can require new power plants and lines. Households with high rates have less room for added costs.',
    differs: 'This is the price of electricity. Energy bills vs. income is the share of income that energy bills take up.',
  },
  gridAvgLbCo2PerMwh: {
    what: 'The average greenhouse gas released for each megawatt-hour generated in your regional grid, in pounds of carbon dioxide equivalent.',
    why: 'A data center draws power around the clock. A dirtier grid means more emissions for the same computing.',
    differs: 'This describes the climate impact of the regional power mix. Air standards describe the air people breathe in your county.',
  },
  gridMarginalLbCo2PerMwh: {
    what: 'The projected 2030 emissions from the power plants that would supply added demand.',
    why: 'New demand may be met by different plants than the average mix.',
    differs: 'Average carbon intensity covers all generation. This covers only the added generation.',
  },
  reserveHeadroom2030Pct: {
    what: 'The projected 2030 spare generating capacity in your regional grid beyond its safety target.',
    why: 'With little spare capacity, a large new user raises the risk of shortages.',
    differs: 'Price and carbon describe the power used today. This describes whether there will be enough of it.',
  },
  lowIncomeEnergyBurdenPct: {
    what: 'The share of household income spent on home energy bills.',
    why: 'Where bills already take a large share of income, a rate increase hurts more.',
    differs: 'Electricity price is the cost per unit. Burden also reflects income, how much energy homes use, and other fuels such as gas.',
  },
  ozonePm25NonattainmentPollutants: {
    what: 'How many of two federal air standards your county fails: ozone (smog) and fine particles (PM2.5).',
    why: 'Data centers often have diesel or gas backup generators that add to local air pollution.',
    differs: 'This is about local air and health. Electricity emissions are about climate emissions across a whole region.',
  },
  nriScore: {
    what: 'How your area ranks for expected harm from natural hazards such as floods, storms, heat, and wildfire. A higher percentile means more risk.',
    why: 'Hazards can knock out power and water, and a large facility depends on both.',
    differs: 'This combines many hazards and how well communities can cope with them. The drought measure above covers dry conditions only.',
  },
};

// Metrics that feed the score, mapped to their key in `wfs.sub_scores`.
const SCORE_INPUTS = {
  waterStressScore: 'B',
  severeDroughtSharePct10y: 'f',
  gridAvgLbCo2PerMwh: 'c',
  lowIncomeEnergyBurdenPct: 'b',
};

// Values outside these ranges are data errors and get no rating.
const VALID_RANGES = {
  waterStressScore: [0, 5],
  waterStress2030Score: [0, 5],
  severeDroughtSharePct10y: [0, 100],
  lowIncomeEnergyBurdenPct: [0, 100],
};

// Rating level for each score band.
const BAND_LEVELS = { Favorable: 'good', Mixed: 'fair', Unfavorable: 'poor', Poor: 'poor' };

// How each score band is worded on the page. The band is a statement about spare capacity in the area,
// so the words describe room and do not say whether a data center is a good or bad idea.
const BAND_NAMES = { Favorable: 'Plenty of room', Mixed: 'Some room', Unfavorable: 'Little room', Poor: 'Very little room' };

// Radar chart axes and the names of the score inputs, keyed as in `wfs.sub_scores`.
const INPUT_NAMES = {
  B: 'baseline water stress',
  f: 'drought',
  c: 'electricity emissions',
  h: 'spare grid capacity in 2030',
  b: 'energy bills vs. income',
  n: 'natural hazard risk',
};
const RADAR_AXES = [
  { key: 'B', metric: 'waterStressScore', lines: ['Water stress'] },
  { key: 'f', metric: 'severeDroughtSharePct10y', lines: ['Drought'] },
  { key: 'c', metric: 'gridAvgLbCo2PerMwh', lines: ['Electricity', 'emissions'] },
  { key: 'b', metric: 'lowIncomeEnergyBurdenPct', lines: ['Energy bills', 'vs. income'] },
];
const SCORE_CATEGORIES = {
  water: { name: 'Water', inputs: ['B', 'f'] },
  energy: { name: 'Energy', inputs: ['c'] },
  community: { name: 'Community', inputs: ['b'] },
};

// Questions to ask about a specific proposal. The score covers local conditions only, not the project itself.
const VERIFY_ITEMS = [
  {
    topic: 'Backup generators',
    ask: 'Will it run backup generators, and how often will they be tested or used?',
    why: 'Diesel and gas generators add to local air pollution when they run, and test runs can be loud.',
  },
  {
    topic: 'Noise and distance to homes',
    ask: 'How close is it to homes, and how loud will the cooling equipment be?',
    why: 'Cooling fans and generators can be heard in nearby neighborhoods, and the site plan shows how far away homes are.',
  },
  {
    topic: 'Local utility capacity',
    ask: 'Has the local utility said it can supply the project, and by when?',
    why: 'This score uses regional grid data. It does not know what your utility\u2019s own lines and plants can handle.',
  },
  {
    topic: 'Cooling design',
    ask: 'How will it be cooled, and how much water will that use in a year?',
    why: 'Water cooling can use millions of gallons a year. Air cooling uses less water but more electricity.',
  },
  {
    topic: 'Grid upgrade costs',
    ask: 'Who pays for new power lines or plants, the company or all of the utility\u2019s customers?',
    why: 'Depending on the utility\u2019s rules, upgrade costs can end up in everyone\u2019s electricity rates.',
  },
  {
    topic: 'Permits and public hearings',
    ask: 'Which approvals does it need, and when can residents comment?',
    why: 'Zoning, air and water permits decide what is allowed, and hearings are where residents can be heard.',
  },
  {
    topic: 'Power contract',
    ask: 'Does the company have a special electricity contract, and is it public?',
    why: 'Contract terms affect how the cost of serving the project is shared with other customers.',
  },
  {
    topic: 'What the community is offered',
    ask: 'What is the community being offered, and is it written into an agreement?',
    why: 'Promises are easier to hold anyone to when they are written down.',
  },
];

// State names by the first two digits of a county code.
const STATE_NAMES = {
  '01': 'Alabama', '02': 'Alaska', '04': 'Arizona', '05': 'Arkansas', '06': 'California', '08': 'Colorado',
  '09': 'Connecticut', '10': 'Delaware', '11': 'District of Columbia', '12': 'Florida', '13': 'Georgia',
  '15': 'Hawaii', '16': 'Idaho', '17': 'Illinois', '18': 'Indiana', '19': 'Iowa', '20': 'Kansas',
  '21': 'Kentucky', '22': 'Louisiana', '23': 'Maine', '24': 'Maryland', '25': 'Massachusetts',
  '26': 'Michigan', '27': 'Minnesota', '28': 'Mississippi', '29': 'Missouri', '30': 'Montana',
  '31': 'Nebraska', '32': 'Nevada', '33': 'New Hampshire', '34': 'New Jersey', '35': 'New Mexico',
  '36': 'New York', '37': 'North Carolina', '38': 'North Dakota', '39': 'Ohio', '40': 'Oklahoma',
  '41': 'Oregon', '42': 'Pennsylvania', '44': 'Rhode Island', '45': 'South Carolina', '46': 'South Dakota',
  '47': 'Tennessee', '48': 'Texas', '49': 'Utah', '50': 'Vermont', '51': 'Virginia', '53': 'Washington',
  '54': 'West Virginia', '55': 'Wisconsin', '56': 'Wyoming', '60': 'American Samoa', '66': 'Guam',
  '69': 'Northern Mariana Islands', '72': 'Puerto Rico', '78': 'U.S. Virgin Islands',
};
