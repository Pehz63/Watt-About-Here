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
    viewBox: '0 0 340 270', class: 'radar', role: 'img',
    'aria-label': `How favorable local conditions are: ${summary}`,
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
    el('p', { class: 'chart-title' }, 'How favorable are local conditions?'),
    svg,
    el('figcaption', {}, 'Farther from the center is better.'));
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
      ? el('p', { class: 'band' }, level ? `${LEVELS[level].shape} ${wfs.band}` : wfs.band)
      : el('p', {}, `Missing data: ${empty.join(', ') || 'one or more categories'}.`));

  const facts = el('div', { class: 'facts' });
  if (hasScore) {
    facts.append(el('p', {}, el('strong', {}, 'Limiting category: '), SCORE_CATEGORIES[wfs.limiting].name));
    const held = wfs.reasons.map((k) => {
      const stars = starsFromScore(wfs.sub_scores[k]);
      return stars ? `${INPUT_NAMES[k]} (${LEVELS[levelFor(stars)].word})` : INPUT_NAMES[k];
    });
    if (held.length) facts.append(el('p', {}, el('strong', {}, 'Why: '), `The weakest inputs are ${held.join(' and ')}.`));
  }
  for (const key of wfs.red_flags) {
    facts.append(el('p', { class: 'red-flag' }, `⚠ Red flag: the ${SCORE_CATEGORIES[key].name.toLowerCase()} score is below 30 out of 100.`));
  }
  for (const [key, category] of entries) {
    if (wfs.categories[key] == null || !wfs.partial[key]) continue;
    const missing = category.inputs.filter((k) => wfs.sub_scores[k] == null).map((k) => INPUT_NAMES[k]);
    facts.append(el('p', { class: 'partial' }, `${category.name} score is partial. Not included: ${missing.join(', ')}.`));
  }

  return el('div', { class: 'card' },
    el('div', { class: 'score-row' }, headline, radarChart(data)),
    facts);
}

function contextPanel(data) {
  const items = [];
  const point = window.DATA.zips[data.zip];
  if (point) {
    const count = window.DATA.facilities
      .filter((f) => haversineMiles(point[0], point[1], f.lat, f.lon) <= 10).length;
    items.push(`${count} data center${count === 1 ? '' : 's'} within 10 miles`);
  } else {
    items.push('Data centers within 10 miles: no location for this ZIP');
  }
  const air = data.details.ozonePm25NonattainmentPollutants.value;
  if (air == null) items.push('Air quality designation: no data');
  else if (air === 0) items.push('Air quality: county meets federal ozone and fine-particle standards');
  else items.push(`Air quality: county fails ${air} of 2 federal standards (ozone, fine particles)`);

  return el('div', { class: 'card' },
    el('h3', {}, 'Local context (not part of the score)'),
    el('ul', {}, ...items.map((text) => el('li', {}, text))));
}

function verifyPanel() {
  return el('div', { class: 'card warning' },
    el('h3', {}, '⚠ Verify these yourself'),
    el('p', {}, 'The score does not cover these. Ask about them for any specific proposal.'),
    el('ul', { class: 'verify' }, ...VERIFY_ITEMS.map((text) => el('li', {}, text))));
}

function metricCard(metric) {
  const { detail, key, stars } = metric;
  const about = ABOUT[key];
  const hasValue = detail.value != null;
  // Percentile suffixes and percent signs attach to the number.
  const attached = key === 'nriScore' || detail.unit === '%';
  const scored = key in SCORE_INPUTS;
  return el('li', { class: 'card metric' },
    el('div', { class: 'card-head' },
      el('h4', {}, detail.title),
      el('span', { class: scored ? 'tag in' : 'tag' }, scored ? 'In the score' : 'Not in the score')),
    el('div', { class: 'reading' },
      hasValue
        ? el('p', { class: `value ${levelFor(stars) ?? ''}` }, String(detail.value),
            el('span', { class: attached ? 'unit attached' : 'unit' }, detail.unit))
        : el('p', { class: 'no-score' }, 'No data'),
      hasValue ? starRow(stars) : null),
    el('p', { class: 'meta' }, `Measured for: ${detail.scale}. Source: `,
      el('a', { href: detail.href, target: '_blank', rel: 'noopener' }, detail.source)),
    el('details', {},
      el('summary', {}, 'What is this?'),
      el('p', {}, about.what),
      el('p', {}, el('strong', {}, 'Why it matters: '), about.why),
      el('p', {}, el('strong', {}, 'How it differs: '), about.differs)));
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
    el('ul', {}, ...group.metrics.map(metricCard))));
}

function createStatus(data) {
  const out = document.getElementById('status_out');
  out.textContent = '';
  if (data == null) {
    out.append(el('p', { class: 'error' }, 'No local conditions data for this ZIP code.'));
    return;
  }
  if (data.wfs) out.append(scorePanel(data));
  out.append(
    contextPanel(data),
    verifyPanel(),
    el('p', { class: 'meta' },
      'More stars is better. Measures in the score are rated on the score\u2019s own scale. ' +
      'Projected water stress uses the same scale as current water stress. ' +
      'The others compare this ZIP with other U.S. ZIP codes.'),
    ...metricGroups(data),
    el('p', { class: 'meta' }, data.note));
}
