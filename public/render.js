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

// Returns 1 to 5 (more is better), or null when the value cannot be rated.
function starsFor(rule, value) {
  if (!rule || value == null) return null;
  if (rule.fixed) return rule.fixed[value] ?? null;
  if (rule.valid && (value < rule.valid[0] || value > rule.valid[1])) return null;
  if (rule.zero_is_best && value === 0) return 5;
  if (!rule.cutoffs) return null;
  const passed = rule.cutoffs.filter((cut) => {
    if (rule.better === 'higher') return value < cut;
    return rule.zero_is_best ? value >= cut : value > cut;
  }).length;
  return (rule.zero_is_best ? 4 : 5) - passed;
}

function starRow(count) {
  if (count == null) return el('span', { class: 'no-rating' }, 'No rating');
  return el('span', { class: 'stars', role: 'img', 'aria-label': `${count} of 5 stars`, title: `${count} of 5 stars` },
    el('span', { class: 'on' }, '★'.repeat(count)),
    el('span', { class: 'off' }, '★'.repeat(5 - count)));
}

function radarChart(subScores) {
  const cx = 170, cy = 135, radius = 80;
  const directions = [[0, -1], [1, 0], [0, 1], [-1, 0]];
  const point = (i, share) => [cx + directions[i][0] * radius * share, cy + directions[i][1] * radius * share];
  const ring = (share) => directions.map((_, i) => point(i, share).join(',')).join(' ');
  const summary = RADAR_AXES.map(({ key }) =>
    `${INPUT_NAMES[key]} ${subScores[key] == null ? 'no data' : Math.round(subScores[key])}`).join(', ');
  const svg = svgEl('svg', {
    viewBox: '0 0 340 270', class: 'radar', role: 'img',
    'aria-label': `Sub-scores out of 100: ${summary}`,
  });

  for (const share of [0.25, 0.5, 0.75, 1]) svg.append(svgEl('polygon', { points: ring(share), class: 'grid' }));
  directions.forEach((_, i) => {
    const [x, y] = point(i, 1);
    svg.append(svgEl('line', { x1: cx, y1: cy, x2: x, y2: y, class: 'grid' }));
  });

  const known = RADAR_AXES
    .map(({ key }, i) => (subScores[key] == null ? null : { i, key, score: subScores[key] }))
    .filter(Boolean);
  // A shape is drawn only when every axis has data, so a gap never looks like a zero.
  if (known.length === RADAR_AXES.length) {
    svg.append(svgEl('polygon', {
      points: known.map((k) => point(k.i, k.score / 100).join(',')).join(' '),
      class: 'area',
    }));
  }
  for (const { i, key, score } of known) {
    const [x, y] = point(i, score / 100);
    svg.append(svgEl('circle', { cx: x, cy: y, r: 4, class: 'dot' }));
    svg.append(svgEl('circle', { cx: x, cy: y, r: 14, class: 'hit' },
      svgEl('title', {}, `${INPUT_NAMES[key]}: ${Math.round(score)} of 100`)));
  }

  // Label anchor and first baseline for the top, right, bottom, and left axes.
  const places = [
    [cx, cy - radius - 26, 'middle'],
    [cx + radius + 8, cy - 3, 'start'],
    [cx, cy + radius + 20, 'middle'],
    [cx - radius - 8, cy - 10, 'end'],
  ];
  RADAR_AXES.forEach(({ key, lines }, i) => {
    const [x, y, anchor] = places[i];
    const text = svgEl('text', { x, y, 'text-anchor': anchor });
    lines.forEach((line, j) => text.append(svgEl('tspan', { x, dy: j ? 14 : 0 }, line)));
    const score = subScores[key];
    text.append(svgEl('tspan', { x, dy: 15, class: 'score' }, score == null ? 'no data' : String(Math.round(score))));
    svg.append(text);
  });

  return el('figure', {}, svg,
    el('figcaption', {}, 'Sub-scores from 0 to 100. Farther from the center is better.'));
}

function scorePanel(wfs) {
  const entries = Object.entries(SCORE_CATEGORIES);
  const empty = entries.filter(([key]) => wfs.categories[key] == null).map(([, c]) => c.name);
  const hasScore = wfs.wfs != null && empty.length === 0;

  const headline = el('div', { class: 'headline' },
    el('p', { class: 'label' }, 'Watt Fit Score (WFS)'),
    hasScore
      ? el('p', { class: 'score' }, String(wfs.display), el('span', {}, ' / 100'))
      : el('p', { class: 'no-score' }, 'No overall score'),
    hasScore
      ? el('p', { class: 'band' }, wfs.band)
      : el('p', {}, `Missing data: ${empty.join(', ') || 'one or more categories'}.`));

  const facts = el('div', { class: 'facts' });
  if (hasScore) {
    facts.append(el('p', {}, el('strong', {}, 'Limiting category: '), SCORE_CATEGORIES[wfs.limiting].name));
    const held = wfs.reasons.map((k) => `${INPUT_NAMES[k]} (${Math.round(wfs.sub_scores[k])} of 100)`);
    if (held.length) facts.append(el('p', {}, el('strong', {}, 'Why: '), `The lowest sub-scores are ${held.join(' and ')}.`));
  }
  for (const key of wfs.red_flags) {
    facts.append(el('p', { class: 'red-flag' }, `⚠ Red flag: ${SCORE_CATEGORIES[key].name} is below 30 out of 100.`));
  }
  for (const [key, category] of entries) {
    if (wfs.categories[key] == null || !wfs.partial[key]) continue;
    const missing = category.inputs.filter((k) => wfs.sub_scores[k] == null).map((k) => INPUT_NAMES[k]);
    facts.append(el('p', { class: 'partial' }, `${category.name} score is partial. Not included: ${missing.join(', ')}.`));
  }

  return el('div', { class: 'card' },
    el('div', { class: 'score-row' }, headline, radarChart(wfs.sub_scores)),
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
  return el('li', { class: 'card metric' },
    el('h4', {}, detail.title),
    el('div', { class: 'reading' },
      hasValue
        ? el('p', { class: 'value' }, String(detail.value),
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
      .map((m) => ({ ...m, stars: starsFor(data.stars?.[m.key], m.detail.value) }))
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
  if (data.wfs) out.append(scorePanel(data.wfs));
  out.append(
    contextPanel(data),
    verifyPanel(),
    el('p', { class: 'meta' }, 'Stars compare this ZIP with other U.S. ZIP codes. More stars is better.'),
    ...metricGroups(data),
    el('p', { class: 'meta' }, data.note));
}
