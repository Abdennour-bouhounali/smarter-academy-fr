/**
 * THE SCENE KIND `scores` — PURE (no React, no DOM): the basket stand of a school fair. Each player threw twelve balls;
 * the balls that went in stand in the player's COLUMN, and the score is written under it. A team is a series.
 *
 * Whatever he announces is played ON THE COLUMNS, and the right number is never said after a miss:
 *   `range`   `[VALUES]`: the range. A ribbon of HIS length rises from the top of the shortest column: it stops
 *             under the tallest, reaches it, or passes it. `plain: true`: the word « étendue » is not written before he
 *             has found one (the formula line and his table say « ruban »).
 *   `mean`    `[VALUES]`: the mean. Every column is levelled at HIS height: the balls above the line go to the
 *             columns under it — balls are left over, balls are missing, or the columns are level.
 *   `median`  `[VALUES]`: the median. The columns line up from the smallest to the tallest, HIS line is drawn: so
 *             many columns under it, so many above. When it is right the columns leave two by two from both ends
 *             and the middle stays.
 *   `both`    `[VALUES]`: the mean AND the median of one team (the one-launch goal of the key).
 *   `duel`    `[A, B]`: two teams with the same mean. The range of each, and his word: which team is the more
 *             regular. Both ribbons are played.
 * `checkScores(spec)` THROWS on data the scene cannot play.
 */
const NB = ' ';
const NN = ' ';

export const HANDLES = {
  range: ['e'],
  mean: ['m'],
  median: ['d'],
  both: ['m', 'd'],
  duel: ['ea', 'eb', 'v'],
};
/** What he can set. His word `v` (0 the first team, 1 the second) starts unchosen (−1). */
export const RANGE = { e: [0, 12], m: [0, 12], d: [0, 12], ea: [0, 12], eb: [0, 12], v: [0, 1] };
/** The balls a player throws: no score is higher. */
export const MOST = 12;
/** The two teams of a duel. */
export const TEAMS = [
  { id: 'A', name: 'les Rouges', short: 'Rouges' },
  { id: 'B', name: 'les Bleus', short: 'Bleus' },
];

const whole = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
export const sumOf = (values) => values.reduce((s, v) => s + v, 0);
export const spanOf = (values) => Math.max(...values) - Math.min(...values);
export const meanOf = (values) => sumOf(values) / values.length;
export const sortedOf = (values) => [...values].sort((a, b) => a - b);
/** The median: the middle value, or the half-sum of the two middle values. */
export function medianOf(values) {
  const s = sortedOf(values);
  const h = s.length / 2;
  return s.length % 2 ? s[(s.length - 1) / 2] : (s[h - 1] + s[h]) / 2;
}
/** The columns in the order of their heights (a stable sort: equal scores keep their order). */
export const orderOf = (values) =>
  values
    .map((v, i) => [v, i])
    .sort((a, b) => a[0] - b[0] || a[1] - b[1])
    .map((p) => p[1]);
/** The series of a question: one team, or the two teams of a duel. */
export const teamsOf = (G, nums) => (G.kind === 'duel' ? [nums[0], nums[1]] : [nums[0]]);

export function startHis(G) {
  if (G.kind === 'duel') return { ea: 0, eb: 0, v: -1 };
  return Object.fromEntries(HANDLES[G.kind].map((h) => [h, 0]));
}
export function setHandle(his, name, v) {
  const [lo, hi] = RANGE[name];
  const next = Math.max(lo, Math.min(hi, Math.round(v)));
  return next === his[name] ? his : { ...his, [name]: next };
}
/** A duel needs his word. */
export const mustChoose = (G, his) => G.kind === 'duel' && his.v < 0;

/** A ribbon of length `e` from the shortest column: where it stops, against the tallest (−1 under, 0 on, 1 over). */
function ribbon(values, e) {
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  return { lo, top: lo + e, side: Math.sign(lo + e - hi), ok: lo + e === hi };
}
/** Every column levelled at `m`: the balls left over (> 0) or missing (< 0). */
const levelled = (values, m) => ({ left: sumOf(values) - values.length * m, ok: sumOf(values) === values.length * m });
/** A line at `d`: the columns strictly under it, strictly above it. */
const split = (values, d) => ({
  below: values.filter((v) => v < d).length,
  above: values.filter((v) => v > d).length,
  ok: d === medianOf(values),
});

/** What a launch plays. `ok`; `why`: the part that does not hold; `values`: what a claim reads. */
export function outcomeOf(G, nums, his) {
  if (G.kind === 'range') return { ...ribbon(nums[0], his.e), values: [his.e] };
  if (G.kind === 'mean') return { ...levelled(nums[0], his.m), values: [his.m] };
  if (G.kind === 'median') return { ...split(nums[0], his.d), values: [his.d] };
  if (G.kind === 'both') {
    const mean = levelled(nums[0], his.m);
    const median = split(nums[0], his.d);
    return {
      ok: mean.ok && median.ok,
      why: mean.ok ? (median.ok ? null : 'median') : 'mean',
      mean,
      median,
      values: [his.m, his.d],
    };
  }
  const ribbons = [ribbon(nums[0], his.ea), ribbon(nums[1], his.eb)];
  const calm = spanOf(nums[0]) < spanOf(nums[1]) ? 0 : 1;
  const off = ribbons.findIndex((r) => !r.ok);
  return {
    ok: off < 0 && his.v === calm,
    why: off >= 0 ? 'range' : his.v === calm ? null : 'word',
    team: off >= 0 ? off : null,
    ribbons,
    calm,
    values: [his.ea, his.eb, his.v],
  };
}

/**
 * THE FILM of a launch: the frames the scene shows one after the other.
 *   { cols: [[heights of team 0], [heights of team 1]?], order: [indices] | null, line: { at, kind } | null,
 *     ribbons: [{ team, from, to } …], spare, holes, gone, counts: { below, above } | null, top: bool }
 * `spare`: balls left over beside the columns; `holes`: places still empty under the line; `gone`: the columns
 * that left from each end; `top`: the tallest column is marked (a ribbon that reaches it).
 */
export function playOf(G, nums, his, o) {
  const teams = teamsOf(G, nums);
  const blank = {
    cols: teams.map((t) => [...t]),
    order: null,
    line: null,
    ribbons: [],
    spare: 0,
    holes: 0,
    gone: 0,
    counts: null,
    top: false,
  };
  const frames = [];
  const push = (f) => frames.push({ ...blank, ...f });
  const meanFilm = (values, m) => {
    const line = { at: m, kind: 'mean' };
    push({ line });
    const cut = values.map((v) => Math.min(v, m));
    const extra = sumOf(values) - sumOf(cut);
    push({ line, cols: [cut], spare: extra });
    let pool = extra;
    const filled = cut.map((v) => {
      const give = Math.min(m - v, pool);
      pool -= give;
      return v + give;
    });
    push({ line, cols: [filled], spare: pool, holes: values.length * m - sumOf(filled) });
  };
  const medianFilm = (values, d, part) => {
    const order = orderOf(values);
    push({ order });
    const line = { at: d, kind: 'median' };
    push({ order, line, counts: { below: part.below, above: part.above } });
    if (!part.ok) return;
    for (let k = 1; k <= Math.floor((values.length - 1) / 2); k += 1) push({ order, line, gone: k });
  };
  if (G.kind === 'range') {
    push({ ribbons: [{ team: 0, from: o.lo, to: o.lo }] });
    push({ ribbons: [{ team: 0, from: o.lo, to: o.top }], top: o.ok });
  } else if (G.kind === 'mean') meanFilm(nums[0], his.m);
  else if (G.kind === 'median') medianFilm(nums[0], his.d, o);
  else if (G.kind === 'both') {
    meanFilm(nums[0], his.m);
    if (o.mean.ok) medianFilm(nums[0], his.d, o.median);
  } else {
    const r = o.ribbons.map((q, team) => ({ team, from: q.lo, to: q.top }));
    push({ ribbons: [r[0]] });
    push({ ribbons: r, top: o.why !== 'range' });
  }
  return frames;
}

/** « Démo ▸ »: the handles that win the question. */
export function winOf(G, nums) {
  if (G.kind === 'range') return { e: spanOf(nums[0]) };
  if (G.kind === 'mean') return { m: meanOf(nums[0]) };
  if (G.kind === 'median') return { d: medianOf(nums[0]) };
  if (G.kind === 'both') return { m: meanOf(nums[0]), d: medianOf(nums[0]) };
  return { ea: spanOf(nums[0]), eb: spanOf(nums[1]), v: spanOf(nums[0]) < spanOf(nums[1]) ? 0 : 1 };
}

const T = (s) => `\\text{${s}}`;
/** The formula line, on top, with HIS numbers. */
export function askTex(G, nums, his) {
  if (G.kind === 'range') return `${T(G.plain ? 'longueur du ruban' : 'étendue')} = ${his.e}\\;?`;
  if (G.kind === 'mean') return `${T('moyenne')} = ${his.m}\\;?`;
  if (G.kind === 'median') return `${T('médiane')} = ${his.d}\\;?`;
  if (G.kind === 'both') return `${T('moyenne')} = ${his.m} \\qquad ${T('médiane')} = ${his.d}`;
  return `${T(`étendue des ${TEAMS[0].short}`)} = ${his.ea} \\qquad ${T(`des ${TEAMS[1].short}`)} = ${his.eb}`;
}
const ribbonTex = (r, e) => `${r.lo} + ${e} ${r.side < 0 ? '<' : '>'} ${T('le plus grand score')}`;
const meanTex = (values, m) => {
  const top = values.length <= 7 ? values.join(' + ') : String(sumOf(values));
  return `\\dfrac{${top}}{${values.length}} = ${m}`;
};
const offMean = (values, m) => `${values.length} \\times ${m} = ${values.length * m} \\neq ${T('le total des balles')}`;
const offMedian = (p) => `${T(`${p.below} en dessous`)} \\qquad ${T(`${p.above} au-dessus`)}`;
/** The formula line once the launch is played. A miss writes HIS number against the columns, never the answer. */
export function holdTex(G, nums, o, his) {
  if (G.kind === 'range') return o.ok ? `${T('étendue')} = ${o.top} - ${o.lo} = ${his.e}` : ribbonTex(o, his.e);
  if (G.kind === 'mean') return o.ok ? meanTex(nums[0], his.m) : offMean(nums[0], his.m);
  if (G.kind === 'median') return o.ok ? `${T('médiane')} = ${his.d}` : offMedian(o);
  if (G.kind === 'both') {
    if (o.why === 'mean') return offMean(nums[0], his.m);
    if (o.why === 'median') return offMedian(o.median);
    return `${T('moyenne')} = ${his.m} \\qquad ${T('médiane')} = ${his.d}`;
  }
  if (o.why === 'range') return ribbonTex(o.ribbons[o.team], [his.ea, his.eb][o.team]);
  return `${T(TEAMS[0].short)}${NB}:\\; ${his.ea} \\qquad ${T(TEAMS[1].short)}${NB}:\\; ${his.eb}`;
}
/** A row of his table: what he announced. */
export function rowTex(G, nums, o, his) {
  if (G.kind === 'range') return `${T(G.plain ? 'ruban' : 'étendue')}\\; ${his.e}`;
  if (G.kind === 'mean') return `${T('moyenne')}\\; ${his.m}`;
  if (G.kind === 'median') return `${T('médiane')}\\; ${his.d}`;
  if (G.kind === 'both') return `${T('moyenne')}\\; ${his.m} \\quad ${T('médiane')}\\; ${his.d}`;
  return `${his.ea} \\mid ${his.eb} \\;\\rightarrow\\; ${T(his.v < 0 ? '' : TEAMS[his.v].short)}`;
}

const balls = (n) => `$${n}$ balle${n > 1 ? 's' : ''}`;
const cols = (n) => (n === 0 ? 'aucune colonne' : n === 1 ? 'une colonne' : `$${n}$ colonnes`);
const ribbonWords = (r, whose) =>
  `Ton ruban part du plus petit score${whose}, $${r.lo}$, et monte de sa longueur${NB}: ${r.side < 0 ? 'il s’arrête sous la plus haute colonne' : 'il dépasse la plus haute colonne'}.`;
function meanWords(values, m, p) {
  if (p.ok)
    return `Les $${sumOf(values)}$ balles, partagées en $${values.length}$ colonnes égales${NB}: $${sumOf(values)} \\div ${values.length} = ${m}$. La moyenne est de $${m}$ paniers par joueur.`;
  return p.left > 0
    ? `Toutes les colonnes sont à ta hauteur, et il reste ${balls(p.left)} sans place${NB}: le partage n’est pas égal.`
    : `Il manque ${balls(-p.left)} pour que toutes les colonnes arrivent à ta hauteur.`;
}
function medianWords(values, d, p) {
  if (p.ok) {
    const two = values.length % 2 === 0;
    return `Rangés du plus petit au plus grand, les scores partent deux par deux, un de chaque bout${NB}: il reste ${two ? 'les deux du milieu, et ta ligne est juste entre eux' : 'celui du milieu, et ta ligne est à sa hauteur'}. La médiane est $${d}$.`;
  }
  return `Les scores sont rangés du plus petit au plus grand${NB}: ${cols(p.below)} sous ta ligne, ${cols(p.above)} au-dessus. Elle ne partage pas l’équipe en deux moitiés.`;
}
/** What Zéro says of a launch. A miss says what the columns do with HIS number, never the answer. */
export function runWords(G, nums, o, his) {
  if (G.kind === 'range')
    return o.ok
      ? `Ton ruban va du plus petit score, $${o.lo}$, au plus grand, $${o.top}$${NB}: l’étendue est $${o.top} - ${o.lo} = ${his.e}$.`
      : ribbonWords(o, '');
  if (G.kind === 'mean') return meanWords(nums[0], his.m, o);
  if (G.kind === 'median') return medianWords(nums[0], his.d, o);
  if (G.kind === 'both') {
    if (o.why === 'mean') return meanWords(nums[0], his.m, o.mean);
    if (o.why === 'median') return `La moyenne tient. ${medianWords(nums[0], his.d, o.median)}`;
    return `La moyenne${NB}: $${his.m}$, les balles partagées également. La médiane${NB}: $${his.d}$, le score qui partage l’équipe en deux. Ce sont deux résumés différents de la même équipe.`;
  }
  if (o.why === 'range') return ribbonWords(o.ribbons[o.team], ` des ${TEAMS[o.team].short}`);
  const m = meanOf(nums[0]);
  const spans = `${TEAMS[0].name[0].toUpperCase()}${TEAMS[0].name.slice(1)}${NB}: étendue $${his.ea}$${NN}; ${TEAMS[1].name}${NB}: étendue $${his.eb}$.`;
  return o.ok
    ? `Les deux équipes ont la même moyenne, $${m}$ paniers. ${spans} Les scores des ${TEAMS[o.calm].short} sont les plus resserrés${NB}: c’est l’équipe la plus régulière.`
    : `Tes deux étendues tiennent. ${spans} L’équipe la plus régulière est celle dont les scores sont les plus resserrés.`;
}

export function addRow(rows, row) {
  const next = [...rows, row];
  return next.length > 7 ? next.slice(next.length - 7) : next;
}
export const nextIndex = (pool, i) => (i + 1) % pool.length;

const fail = (why) => {
  throw new Error(`scores: ${why}`);
};
function checkTeam(values, where, [lo, hi]) {
  if (!Array.isArray(values) || values.length < lo || values.length > hi)
    fail(`${where}: a team has ${lo} to ${hi} players`);
  if (!values.every((v) => whole(v, 0, MOST)))
    fail(`${where}: a score is a whole number from 0 to ${MOST} (${values})`);
  if (spanOf(values) < 2) fail(`${where}: scores that differ (${values})`);
}
export function checkScores(spec) {
  if (!spec?.goals?.length) fail('a stand has goals');
  const S = { host: 'Nour, au stand de tir', ...spec };
  S.goals.forEach((G, g) => {
    if (!HANDLES[G.kind]) fail(`goal ${g}: kind « ${G.kind} »`);
    if (G.battery !== undefined && !whole(G.battery, 1, 8))
      fail(`goal ${g}: a battery has 1 to 8 cells (${G.battery})`);
    if (!G.pool?.length) fail(`goal ${g}: a pool`);
    if (G.once && G.pool.length < 2) fail(`goal ${g}: a one-launch goal deals other numbers after a miss`);
    if (new Set(G.pool.map((n) => JSON.stringify(n))).size !== G.pool.length)
      fail(`goal ${g}: a question is dealt once`);
    G.pool.forEach((n, i) => {
      const where = `goal ${g}, question ${i}`;
      if (G.kind === 'duel') {
        if (n.length !== 2) fail(`${where}: two teams`);
        n.forEach((t) => checkTeam(t, where, [4, 5]));
        if (meanOf(n[0]) !== meanOf(n[1]) || !Number.isInteger(meanOf(n[0])))
          fail(`${where}: two teams with the same whole mean (${meanOf(n[0])}, ${meanOf(n[1])})`);
        if (Math.abs(spanOf(n[0]) - spanOf(n[1])) < 2) fail(`${where}: one team is clearly the more regular`);
        return;
      }
      if (n.length !== 1) fail(`${where}: [VALUES]`);
      const values = n[0];
      const needsMean = G.kind === 'mean' || G.kind === 'both';
      const needsMedian = G.kind === 'median' || G.kind === 'both';
      checkTeam(values, where, [4, needsMean ? 7 : 9]);
      if (needsMean && !Number.isInteger(meanOf(values))) fail(`${where}: a whole mean (${meanOf(values)})`);
      if (needsMedian) {
        const s = sortedOf(values);
        if (!Number.isInteger(medianOf(values))) fail(`${where}: a whole median (${medianOf(values)})`);
        if (s.length % 2 === 0 && s[s.length / 2] - s[s.length / 2 - 1] > 2)
          fail(`${where}: the two middle scores are 0 or 2 apart (${s})`);
        if (String(s) === String(values)) fail(`${where}: the scores are not given in order (${values})`);
      }
      if (G.kind === 'both' && meanOf(values) === medianOf(values))
        fail(`${where}: a mean and a median that differ (${values})`);
    });
  });
  return S;
}
