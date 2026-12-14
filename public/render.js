// Draws the results column. Text comes from metrics.js, values from lookup() in status.js.

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
  node.append(...children.filter((c) => c != null && c !== false));
  return node;
}

function svgEl(tag, attrs = {}, ...children) {
  const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
  node.append(...children);
  return node;
}

// Rating levels, cut at the score's own lines: 65 is Favorable and under 30 is a red flag.
const LEVELS = {
  good: { word: 'Good', shape: '●' },
  fair: { word: 'Fair', shape: '■' },
  poor: { word: 'Poor', shape: '▼' },
};

function levelFor(stars) {
  if (stars == null) return null;
  return stars >= 4 ? 'good' : stars === 3 ? 'fair' : 'poor';
}

// Stars for a 0 to 100 score where higher is better. 65 and up is Good, under 30 is Poor.
function starsFromScore(score) {
  if (score == null || score < 0 || score > 100) return null;
  return score >= 85 ? 5 : score >= 65 ? 4 : score >= 30 ? 3 : score >= 15 ? 2 : 1;
}

// Stars comparing a value with other ZIPs, using the cutoffs stored in core.json.
function starsFromCutoffs(rule, value) {
  if (!rule) return null;
  if (rule.fixed) return rule.fixed[value] ?? null;
  if (!rule.cutoffs) return null;
  return 5 - rule.cutoffs.filter((cut) => (rule.better === 'higher' ? value < cut : value > cut)).length;
}

// Returns 1 to 5 (more is better), or null when the metric cannot be rated.
function rateMetric(data, key) {
  const { value } = data.details[key];
  if (value == null) return null;
  const range = VALID_RANGES[key];
  if (range && (value < range[0] || value > range[1])) return null;
  const input = SCORE_INPUTS[key];
  if (input) return starsFromScore(data.wfs?.sub_scores[input]);
  // Projected water stress uses the same 0 to 5 scale as the current value in the score.
  if (key === 'waterStress2030Score') return starsFromScore(100 * (1 - value / 5));
  return starsFromCutoffs(data.stars?.[key], value);
}

function levelTag(level) {
  const { word, shape } = LEVELS[level];
  return el('span', { class: `level ${level}` }, `${shape} ${word}`);
}

function starRow(count) {
  if (count == null) return el('span', { class: 'no-rating' }, 'No rating');
  const level = levelFor(count);
  const label = `${count} of 5 stars, ${LEVELS[level].word}`;
  return el('span', { class: 'rating' },
    el('span', { class: `stars ${level}`, role: 'img', 'aria-label': label, title: label },
      el('span', { class: 'on' }, '★'.repeat(count)),
      el('span', { class: 'off' }, '★'.repeat(5 - count))),
    levelTag(level));
}

function radarMarker(level, x, y) {
  const attrs = { class: `dot ${level}` };
  if (level === 'good') return svgEl('circle', { ...attrs, cx: x, cy: y, r: 6 });
  if (level === 'fair') return svgEl('rect', { ...attrs, x: x - 5.5, y: y - 5.5, width: 11, height: 11 });
  return svgEl('polygon', { ...attrs, points: `${x},${y + 7} ${x + 7},${y - 5} ${x - 7},${y - 5}` });
}

function radarChart(data) {
  const cx = 170, cy = 135, radius = 80;
  const directions = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  const point = (i, share) => [cx + directions[i][0] * radius * share, cy + directions[i][1] * radius * share];
  const ring = (share) => directions.map((_, i) => point(i, share).join(',')).join(' ');

  const axes = RADAR_AXES.map(({ key, metric, lines }, i) => {
    const stars = rateMetric(data, metric);
    const missing = data.wfs.sub_scores[key] == null ? 'no data' : 'no rating';
    return { key, lines, i, stars, level: levelFor(stars), missing, score: data.wfs.sub_scores[key] };
  });
  const summary = axes.map((a) => `${INPUT_NAMES[a.key]} ${a.level ? LEVELS[a.level].word : a.missing}`).join(', ');
  const svg = svgEl('svg', {
    viewBox: '0 12 340 266', class: 'radar', role: 'img',
    'aria-label': `The inputs behind the score: ${summary}`,
  });

  for (const share of [0.25, 0.5, 0.75, 1]) svg.append(svgEl('polygon', { points: ring(share), class: 'grid' }));
  directions.forEach((_, i) => {
    const [x, y] = point(i, 1);
    svg.append(svgEl('line', { x1: cx, y1: cy, x2: x, y2: y, class: 'grid' }));
  });

  const known = axes.filter((a) => a.level);
  // A shape is drawn only when every axis has data, so a gap never looks like a zero.
  if (known.length === axes.length) {
    svg.append(svgEl('polygon', {
      points: known.map((a) => point(a.i, a.score / 100).join(',')).join(' '),
      class: 'area',
    }));
  }
  for (const a of known) {
    const [x, y] = point(a.i, a.score / 100);
    svg.append(radarMarker(a.level, x, y));
    svg.append(svgEl('circle', { cx: x, cy: y, r: 14, class: 'hit' },
      svgEl('title', {}, `${INPUT_NAMES[a.key]}: ${LEVELS[a.level].word}, ${a.stars} of 5 stars`)));
  }

  // Label anchor and first baseline for the top, right, bottom, and left axes.
  const places = [
    [cx, cy - radius - 26, 'middle'],
    [cx + radius + 10, cy - 3, 'start'],
    [cx, cy + radius + 20, 'middle'],
    [cx - radius - 10, cy - 10, 'end'],
  ];
  for (const a of axes) {
    const [x, y, anchor] = places[a.i];
    const text = svgEl('text', { x, y, 'text-anchor': anchor });
    a.lines.forEach((line, j) => text.append(svgEl('tspan', { x, dy: j ? 14 : 0 }, line)));
    const word = a.level ? `${LEVELS[a.level].shape} ${LEVELS[a.level].word}` : a.missing;
    text.append(svgEl('tspan', { x, dy: 15, class: a.level ? `word ${a.level}` : '' }, word));
    svg.append(text);
  }

  return el('figure', {},
    svg,
    el('figcaption', {}, 'The four inputs behind the score. Farther from the center is better.'));
}

// The weakest category, with the inputs that make it up so it matches the chart.
function limitingText(wfs) {
  const category = SCORE_CATEGORIES[wfs.limiting];
  const inputs = category.inputs.filter((k) => wfs.sub_scores[k] != null).map((k) => INPUT_NAMES[k]);
  return inputs.length ? `${category.name} (${inputs.join(', ')})` : category.name;
}

// One line of context under the score: how many data centers are close by and how much floor space they have.
function nearbyLine(zip) {
  const near = typeof nearbySummary === 'function' ? nearbySummary(zip) : null;
  if (!near) return null;
  const sentence = [];
  if (near.count === 0) {
    sentence.push(`No data centers within 10 miles. The nearest is about ${Math.round(near.nearest)} miles away.`);
  } else {
    const noun = near.count === 1 ? 'data center' : 'data centers';
    let size = '';
    if (near.sqft > 0) {
      size = combinedFloorSpace(near.sqft);
      if (near.unknown) size += ` (not counting ${near.unknown} of unknown size)`;
    }
    sentence.push(`${near.count} ${noun} within 10 miles${size}.`);
  }
  return el('p', { class: 'nearby' }, el('strong', {}, 'Nearby: '), sentence.join(' '),
    el('span', { class: 'meta' }, ' This is context and is not part of the score.'));
}

function scorePanel(data) {
  const { wfs } = data;
  const entries = Object.entries(SCORE_CATEGORIES);
  const empty = entries.filter(([key]) => wfs.categories[key] == null).map(([, c]) => c.name);
  const hasScore = wfs.wfs != null && empty.length === 0;

  const level = hasScore ? BAND_LEVELS[wfs.band] : null;
  const headline = el('div', { class: `headline ${level ?? ''}` },
    el('p', { class: 'label' }, 'Watt Fit Score (WFS)'),
    hasScore
      ? el('p', { class: 'score' }, String(wfs.display), el('span', {}, ' / 100'))
      : el('p', { class: 'no-score' }, 'No overall score'),
    hasScore
      ? el('p', { class: 'band' }, level ? `${LEVELS[level].shape} ${BAND_NAMES[wfs.band] ?? wfs.band}` : wfs.band)
      : el('p', {}, `Missing data: ${empty.join(', ') || 'one or more categories'}.`));

  const facts = el('div', { class: 'facts' });
  if (hasScore) {
    facts.append(el('p', {}, el('strong', {}, 'Weakest category: '), limitingText(wfs)));
    const held = wfs.reasons.map((k) => {
      const stars = starsFromScore(wfs.sub_scores[k]);
      return stars ? `${INPUT_NAMES[k]} (${LEVELS[levelFor(stars)].word})` : INPUT_NAMES[k];
    });
    if (held.length) facts.append(el('p', {}, el('strong', {}, 'Why: '), `The weakest inputs are ${held.join(' and ')}.`));
  }
  for (const key of wfs.red_flags) {
    facts.append(el('p', { class: 'red-flag' }, `⚠ Red flag: the ${SCORE_CATEGORIES[key].name.toLowerCase()} score is below 30 out of 100.`));
  }
  const nearby = nearbyLine(data.zip);
  if (nearby) facts.append(nearby);

  return el('div', { class: 'card score-card', id: 'score' },
    headline,
    radarChart(data),
    facts,
    el('div', { class: 'score-notes' }, partialNote(wfs), verifyNote()));
}

// What the score leaves out. The score uses four measures. Spare grid capacity is not included in this version,
// and a ZIP code can also lack data for one of the four measures.
function partialNote(wfs) {
  const lines = [];
  const used = ['B', 'f', 'c', 'b'];
  const absent = used.filter((k) => wfs.sub_scores[k] == null).map((k) => INPUT_NAMES[k]);
  if (absent.length) {
    lines.push(el('p', {}, `No data for this area: ${absent.join(', ')}. The score is based on the measures that are available.`));
  }
  lines.push(el('p', {}, `Not part of this score: ${INPUT_NAMES.h}. That data is not included in this version, so the energy score rests on electricity emissions alone.`));
  lines.push(el('p', {}, 'Other measures shown below, such as electricity price, natural hazard risk and air standards, give context and are not part of the score.'));
  return el('details', {},
    el('summary', {}, 'What the score leaves out'),
    ...lines);
}

function verifyNote() {
  return el('details', { class: 'verify' },
    el('summary', {}, `Questions to ask about a specific proposal (${VERIFY_ITEMS.length})`),
    el('p', {}, 'The score describes the area. It cannot say anything about how a particular data center would be built or run. These are questions worth asking about any specific proposal.'),
    el('ul', {}, ...VERIFY_ITEMS.map((item) => el('li', {},
      el('strong', {}, item.ask),
      el('span', {}, ` ${item.why}`)))));
}

function metricTile(data, metric) {
  const { detail, key, stars } = metric;
  const about = ABOUT[key];
  const hasValue = detail.value != null;
  // Percentile suffixes and percent signs attach to the number.
  const attached = key === 'nriScore' || detail.unit === '%';
  const scored = key in SCORE_INPUTS;
  return el('li', { class: 'tile' },
    el('h4', {}, SHORT_NAMES[key]),
    hasValue
      ? el('p', { class: `value ${levelFor(stars) ?? ''}` }, String(detail.display ?? detail.value),
          el('span', { class: attached ? 'unit attached' : 'unit' }, detail.unit))
      : el('p', { class: 'no-score' }, 'No data'),
    hasValue ? starRow(stars) : null,
    el('span', { class: scored ? 'tag in' : 'tag' }, scored ? 'In the score' : 'Not in the score'),
    el('details', {},
      el('summary', {}, 'Details'),
      el('p', {}, el('strong', {}, detail.title)),
      el('p', {}, about.what),
      el('p', {}, el('strong', {}, 'Why it matters: '), about.why),
      el('p', {}, el('strong', {}, 'How it differs: '), about.differs),
      detail.utility
        ? el('p', {}, el('strong', {}, 'Utility: '), `${detail.utility.replace(/ - \([A-Z]{2}\)$/, '')}. This is the utility recorded for the county, which may not serve every address in it.`)
        : null,
      el('p', {}, el('strong', {}, 'Rating: '), RATING_GUIDE[key](data)),
      el('p', { class: 'meta' }, `Measured for: ${detail.scale}. Source: `,
        el('a', { href: detail.href, target: '_blank', rel: 'noopener' }, detail.source))));
}

// Categories are ordered by their worst metric, and metrics within one from fewest to most stars.
// Unrated metrics sort last.
function metricGroups(data) {
  const rank = (stars) => stars ?? 6;
  const groups = GROUPS.map((group) => {
    const metrics = group.metrics
      .map((key) => ({ key, detail: data.details[key] }))
      .filter((m) => m.detail.value != null || !OPTIONAL_METRICS.has(m.key))
      .map((m) => ({ ...m, stars: rateMetric(data, m.key) }))
      .sort((a, b) => rank(a.stars) - rank(b.stars));
    return { title: group.title, metrics, worst: Math.min(...metrics.map((m) => rank(m.stars))) };
  }).sort((a, b) => a.worst - b.worst);

  return groups.map((group) => el('section', { class: 'group' },
    el('h3', {}, group.title),
    el('ul', { class: 'tiles' }, ...group.metrics.map((metric) => metricTile(data, metric)))));
}

// Opens or closes every collapsible section on the page, including the data center list.
function toggleAllButton(label, open) {
  const button = el('button', { type: 'button', class: 'secondary' }, label);
  button.addEventListener('click', () => {
    document.querySelectorAll('details').forEach((section) => { section.open = open; });
  });
  return button;
}

function createStatus(data) {
  const out = document.getElementById('status_out');
  out.textContent = '';
  if (data == null) {
    out.append(el('p', { class: 'error' }, 'No local conditions data. Enter a 5-digit U.S. ZIP code.'));
    return;
  }
  if (data.wfs) out.append(scorePanel(data));
  out.append(
    el('div', { class: 'toolbar', id: 'metrics' },
      el('p', { class: 'meta' }, `Local conditions for ${data.zip}. More stars is better.`),
      el('div', {}, toggleAllButton('Expand all', true), toggleAllButton('Collapse all', false))),
    ...metricGroups(data),
    el('p', { class: 'meta' }, data.note),
    sourcesNote());
}

// A visible list of where the data comes from. The tiles carry the same names and links in their details.
function sourcesNote() {
  const list = [
    ['Water stress', SOURCES.aqueduct],
    ['Drought', SOURCES.usdm],
    ['Electricity emissions', SOURCES.egrid],
    ['Energy bills vs. income', SOURCES.lead],
    ['Electricity price', SOURCES.eia861],
    ['Natural hazard risk', SOURCES.nri],
    ['Air standards', SOURCES.greenbook],
    ['Data centers', { source: 'IM3 Open Source Data Center Atlas, Pacific Northwest National Laboratory', href: 'https://doi.org/10.57931/17054299' }],
  ];
  const parts = [];
  list.forEach(([what, src], i) => {
    if (i) parts.push(' ');
    parts.push(`${what}: `, el('a', { href: src.href }, src.source), '.');
  });
  return el('p', { class: 'meta', id: 'sources' }, el('strong', {}, 'Where the data comes from. '), ...parts);
}

// The heading that says which ZIP code the results below are for.
let shownZip = null;
let shownIsExample = false;

function setResultsLabel(data, isExample) {
  shownZip = data ? data.zip : null;
  shownIsExample = Boolean(data) && isExample;
  const head = document.getElementById('results_head');
  head.hidden = !data;
  if (data) {
    const state = STATE_NAMES[String(data.county).slice(0, 2)];
    const title = document.getElementById('results_title');
    title.textContent = `${isExample ? 'Example results for' : 'Results for'} ZIP code ${data.zip}`;
    if (state) title.append(el('span', { class: 'where' }, ` in ${state}`));
  }
  updateZipHint();
}

// Warns when the box holds a different ZIP code than the one being shown, for example after a refresh.
function updateZipHint() {
  const hint = document.getElementById('results_hint');
  const typed = document.getElementById('zip').value.trim();
  hint.className = '';
  if (shownZip && typed && typed !== shownZip) {
    hint.className = 'mismatch';
    hint.textContent = `You typed ${typed}, but these results are for ${shownZip}. Press "Look Up Your Zip Code" to see ${typed}.`;
  } else if (shownIsExample) {
    hint.textContent = 'This is an example. Enter your own ZIP code above to see your area.';
  } else {
    hint.textContent = '';
  }
}
