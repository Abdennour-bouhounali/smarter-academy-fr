/**
 * THE SCENE KIND `pairs` — PURE (no React, no DOM): a stand of the school fair where TWO things are drawn at random,
 * one after the other — two wheels spun, two dice thrown, one wheel spun twice. An experiment is DATA: its `faces`,
 * the list of its equal parts (indices of `NAMES` when `num` is false, numbers otherwise), drawn as a wheel or as a
 * die (`look`). The outcomes of the two together are the CELLS of a double-entry table: one row for every face of the
 * first, one column for every face of the second.
 *
 * Whatever he announces is played, and the right number is never said after a miss:
 *   `lines`  `[A, B]`: the rows and the columns of the table. His grid is drawn as he sets it; the launch puts the
 *            faces of A on its rows, those of B on its columns, then fills the cells.
 *   `cells`  `[A, B]`: the number of outcomes of the two experiments. The cells are numbered up to his number.
 *   `table`  `[A, B]`: rows, columns and number of outcomes, in one launch.
 *   `chance` `[A, B, EVENT]`: the probability of an event: his favourable cells are ticked, then his cells counted.
 *   `least`  `[A, B, { t: 'one', c }]`: the probability of meeting `c` AT LEAST ONCE, the probability of never
 *            meeting it being given: the cells without `c` are greyed, then HIS cells are ticked in what is left.
 * An EVENT: `{ t: 'sum' | 'min' | 'max', v }` (the sum is v, at least v, at most v), `{ t: 'same' }`,
 * `{ t: 'pair', a, b }` (a then b), `{ t: 'both' | 'none' | 'one', c }` (c twice, never, at least once).
 * `checkPairs(spec)` THROWS on data the scene cannot play.
 */
import { NAMES, STAR } from '../chance/chance';

const NB = ' ';
const KINDS = ['lines', 'cells', 'table', 'chance', 'least'];
const EVENTS = ['sum', 'min', 'max', 'same', 'pair', 'both', 'none', 'one'];
/** The greatest number of faces of an experiment, and the greatest number a counting handle takes. */
const SIDE = 6;
const TOP = 40;
const T = (s) => `\\text{${s}}`;
const whole = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
const gcd = (a, b) => (b ? gcd(b, a % b) : a);
const frac = (a, n) => `\\dfrac{${a}}{${n}}`;
const short = (a, n) => (gcd(a, n) > 1 ? frac(a / gcd(a, n), n / gcd(a, n)) : null);
const many = (n, one, more) => `$${n}$${NB}${n > 1 ? more : one}`;
const plural = (n, one, more) => `${n}${T(` ${n > 1 ? more : one}`)}`;
const half = (n) => Math.ceil(n / 2);

// ───────────────────────── the experiments ─────────────────────────
/** A wheel of coloured equal parts. */
export const wheel = (parts) => ({ look: 'wheel', num: false, faces: parts });
/** A wheel whose equal parts carry the numbers 1 to n. */
export const spinner = (n) => ({ look: 'wheel', num: true, faces: Array.from({ length: n }, (_, i) => i + 1) });
/** A die of six faces. */
export const die = () => ({ look: 'die', num: true, faces: [1, 2, 3, 4, 5, 6] });

/** Does the outcome (x of the first, y of the second) realise the event? */
export function holdsOf(ev, x, y) {
  if (ev.t === 'sum') return x + y === ev.v;
  if (ev.t === 'min') return x + y >= ev.v;
  if (ev.t === 'max') return x + y <= ev.v;
  if (ev.t === 'same') return x === y;
  if (ev.t === 'pair') return x === ev.a && y === ev.b;
  if (ev.t === 'both') return x === ev.c && y === ev.c;
  if (ev.t === 'none') return x !== ev.c && y !== ev.c;
  return x === ev.c || y === ev.c;
}
/** The cells of the table, row after row: [{ i, j, x, y }]. */
export const cellsOf = (A, B) => A.faces.flatMap((x, i) => B.faces.map((y, j) => ({ i, j, x, y })));
/** How many cells realise the event. */
export const favOf = (A, B, ev) => cellsOf(A, B).filter((q) => holdsOf(ev, q.x, q.y)).length;
/** « Never c »: the contrary of « c at least once ». */
export const neverOf = (ev) => ({ t: 'none', c: ev.c });

// ───────────────────────── his handles ─────────────────────────
export function handlesOf(G) {
  if (G.kind === 'lines') return ['r', 'c'];
  if (G.kind === 'cells') return ['n'];
  return G.kind === 'table' ? ['r', 'c', 'n'] : ['a', 'n'];
}
const isLine = (name) => name === 'r' || name === 'c';
export const rangeOf = (name) => (isLine(name) ? [1, SIDE] : [0, TOP]);
/** His grid starts with one row and one column; his counts at 0. */
export const startHis = (G) => Object.fromEntries(handlesOf(G).map((h) => [h, isLine(h) ? 1 : 0]));
export function setHandle(his, name, v) {
  const [lo, hi] = rangeOf(name);
  const next = Math.max(lo, Math.min(hi, Math.round(v)));
  return next === his[name] ? his : { ...his, [name]: next };
}

/** What a launch plays. `ok`; `why`: the part that does not hold; `side`: his number against it; `values`: a claim. */
export function outcomeOf(G, nums, his) {
  const [A, B, ev] = nums;
  const rows = A.faces.length;
  const cols = B.faces.length;
  const total = rows * cols;
  if (G.kind === 'cells')
    return { ok: his.n === total, why: null, side: Math.sign(his.n - total), total, values: [his.n] };
  if (G.kind === 'lines' || G.kind === 'table') {
    const cells = G.kind === 'table';
    const why = his.r !== rows ? 'rows' : his.c !== cols ? 'cols' : cells && his.n !== total ? 'cells' : null;
    const side = why === 'rows' ? his.r - rows : why === 'cols' ? his.c - cols : cells ? his.n - total : 0;
    return { ok: !why, why, side: Math.sign(side), total, values: cells ? [his.r, his.c, his.n] : [his.r, his.c] };
  }
  if (G.kind === 'chance') {
    const fav = favOf(A, B, ev);
    const why = his.a !== fav ? 'fav' : his.n !== total ? 'total' : null;
    return {
      ok: !why,
      why,
      side: why === 'fav' ? Math.sign(his.a - fav) : Math.sign(his.n - total),
      fav,
      total,
      values: [his.a, his.n],
    };
  }
  const never = favOf(A, B, neverOf(ev));
  const rest = total - never;
  const why = his.n !== total ? 'total' : his.a !== rest ? 'rest' : null;
  return {
    ok: !why,
    why,
    side: why === 'total' ? Math.sign(his.n - total) : Math.sign(his.a - rest),
    never,
    total,
    values: [his.a, his.n],
  };
}

/**
 * THE FILM of a launch: the frames the scene shows one after the other.
 *   { rows: n — the faces of the first put on his rows; cols: n — those of the second on his columns; filled: n — the
 *     rows whose cells are written; counted: n — the cells numbered; ticked: n — the favourable cells ticked, in
 *     order; shade — the cells that never meet `c` are greyed; his: n — his cells ticked in what is left }
 */
export function playOf(G, nums, his, o) {
  const [A, B] = nums;
  const blank = { rows: 0, cols: 0, filled: 0, counted: 0, ticked: 0, shade: false, his: 0 };
  const frames = [];
  const push = (f) => frames.push({ ...blank, ...f });
  const count = (base, upto) => {
    if (upto > 1) push({ ...base, counted: half(upto) });
    push({ ...base, counted: upto });
  };
  if (G.kind === 'lines' || G.kind === 'table') {
    const rows = Math.min(his.r, A.faces.length);
    const cols = Math.min(his.c, B.faces.length);
    push({ rows });
    if (o.why === 'rows') return frames;
    push({ rows, cols });
    if (o.why === 'cols') return frames;
    if (rows > 1) push({ rows, cols, filled: half(rows) });
    push({ rows, cols, filled: rows });
    if (G.kind === 'table') count({ rows, cols, filled: rows }, Math.min(his.n, o.total));
    return frames;
  }
  if (G.kind === 'cells') {
    count({}, Math.min(his.n, o.total));
    return frames;
  }
  if (G.kind === 'chance') {
    const ticked = Math.min(his.a, o.fav);
    if (ticked > 1) push({ ticked: half(ticked) });
    push({ ticked });
    if (o.why === 'fav') return frames;
    count({ ticked }, Math.min(his.n, o.total));
    return frames;
  }
  if (o.why === 'total') {
    count({}, Math.min(his.n, o.total));
    return frames;
  }
  push({ shade: true });
  push({ shade: true, his: Math.min(his.a, o.total - o.never) });
  return frames;
}

/** « Démo ▸ »: the handles that win the question. */
export function winOf(G, nums) {
  const [A, B, ev] = nums;
  const r = A.faces.length;
  const c = B.faces.length;
  if (G.kind === 'lines') return { r, c };
  if (G.kind === 'cells') return { n: r * c };
  if (G.kind === 'table') return { r, c, n: r * c };
  return G.kind === 'chance' ? { a: favOf(A, B, ev), n: r * c } : { a: r * c - favOf(A, B, neverOf(ev)), n: r * c };
}

// ───────────────────────── the words ─────────────────────────
const nameOf = (E, v) => (E.num ? String(v) : NAMES[v]);
/** An event inside a formula: « somme = 7 », « double », « rouge puis bleu », « au moins une étoile ». */
export function eventLabel(A, ev) {
  if (ev.t === 'sum') return `${T('somme')} = ${ev.v}`;
  if (ev.t === 'min') return `${T('somme')} \\geq ${ev.v}`;
  if (ev.t === 'max') return `${T('somme')} \\leq ${ev.v}`;
  if (ev.t === 'same') return T(A.num ? 'double' : 'même couleur');
  if (ev.t === 'pair') return T(`${nameOf(A, ev.a)} puis ${nameOf(A, ev.b)}`);
  const star = !A.num && ev.c === STAR;
  const c = nameOf(A, ev.c);
  if (ev.t === 'both') return T(star ? 'deux étoiles' : `deux fois ${c}`);
  if (ev.t === 'none') return T(star ? 'aucune étoile' : A.num ? `aucun ${c}` : `jamais ${c}`);
  return T(star ? 'au moins une étoile' : A.num ? `au moins un ${c}` : `au moins une fois ${c}`);
}
/** An event in a sentence, after « obtenir ». */
export function eventWords(A, ev) {
  if (ev.t === 'sum') return `une somme égale à $${ev.v}$`;
  if (ev.t === 'min') return `une somme supérieure ou égale à $${ev.v}$`;
  if (ev.t === 'max') return `une somme inférieure ou égale à $${ev.v}$`;
  if (ev.t === 'same') return A.num ? 'un double' : 'deux fois la même couleur';
  const the = (v) => (A.num ? `le $${v}$` : v === STAR ? 'une étoile' : `le ${NAMES[v]}`);
  if (ev.t === 'pair') return `${the(ev.a)} puis ${the(ev.b)}`;
  const star = !A.num && ev.c === STAR;
  if (ev.t === 'both') return star ? 'deux étoiles' : `deux fois ${the(ev.c)}`;
  if (ev.t === 'none') return star ? 'aucune étoile' : A.num ? `aucun $${ev.c}$` : `jamais ${the(ev.c)}`;
  return star ? 'au moins une étoile' : A.num ? `au moins un $${ev.c}$` : `au moins une fois ${the(ev.c)}`;
}
const P = (label) => `p(${label})`;

/** The formula line, on top, with HIS numbers. */
export function askTex(G, nums, his) {
  const [A, B, ev] = nums;
  const grid = `${plural(his.r, 'ligne', 'lignes')} \\quad ${plural(his.c, 'colonne', 'colonnes')}`;
  if (G.kind === 'lines') return grid;
  if (G.kind === 'cells') return `${T('nombre d’issues')} = ${his.n}\\;?`;
  if (G.kind === 'table') return `${grid} \\quad ${plural(his.n, 'issue', 'issues')}`;
  const mine = frac(his.a, his.n || '?');
  if (G.kind === 'chance') return `${P(eventLabel(A, ev))} = ${mine}`;
  const never = neverOf(ev);
  return `${P(eventLabel(A, never))} = ${frac(favOf(A, B, never), A.faces.length * B.faces.length)} \\qquad ${P(eventLabel(A, ev))} = ${mine}`;
}
/** The formula line once the launch is played. A miss writes HIS number against the table, never the answer. */
export function holdTex(G, nums, o, his) {
  const [A, B, ev] = nums;
  if (o.why === 'rows') return `${plural(his.r, 'ligne', 'lignes')} \\neq ${T('les issues de la première épreuve')}`;
  if (o.why === 'cols') return `${plural(his.c, 'colonne', 'colonnes')} \\neq ${T('les issues de la seconde épreuve')}`;
  if (G.kind === 'lines') return `${his.r} \\times ${his.c} = ${his.r * his.c}${T(' cases')}`;
  if (G.kind === 'cells' || G.kind === 'table')
    return o.ok
      ? `${A.faces.length} \\times ${B.faces.length} = ${his.n}${T(' issues')}`
      : `${his.n} \\neq ${T('le nombre de cases')}`;
  if (o.why === 'fav') return `${his.a} \\neq ${T('les cases favorables')}`;
  if (o.why === 'total') return `${his.n} \\neq ${T('les cases du tableau')}`;
  if (G.kind === 'chance') {
    const s = short(o.fav, o.total);
    return `${P(eventLabel(A, ev))} = ${frac(o.fav, o.total)}${s ? ` = ${s}` : ''}`;
  }
  if (o.why === 'rest') return `${frac(o.never, o.total)} + ${frac(his.a, o.total)} \\neq 1`;
  return `${P(eventLabel(A, ev))} = 1 - ${frac(o.never, o.total)} = ${frac(his.a, o.total)}`;
}
/** A row of his table: what he announced. */
export function rowTex(G, nums, o, his) {
  const [A, , ev] = nums;
  if (G.kind === 'lines') return `${his.r} \\times ${his.c}`;
  if (G.kind === 'cells') return plural(his.n, 'issue', 'issues');
  if (G.kind === 'table') return `${his.r} \\times ${his.c}${T(',')}\\ ${plural(his.n, 'issue', 'issues')}`;
  return `${P(eventLabel(A, ev))} = ${frac(his.a, his.n || '?')}`;
}

/** What Zéro says of a launch. A miss says what the table does with HIS numbers, never the answer. */
export function runWords(S, G, nums, o, his) {
  const [A, B, ev] = nums;
  const [first, second] = S.names;
  if (o.why === 'rows')
    return o.side < 0
      ? `Ton tableau a ${many(his.r, 'ligne', 'lignes')}, et une issue de ${first} reste sans ligne.`
      : `Ton tableau a ${many(his.r, 'ligne', 'lignes')}${NB}: une ligne reste sans issue de ${first}.`;
  if (o.why === 'cols')
    return o.side < 0
      ? `Tes lignes tiennent. Mais ton tableau a ${many(his.c, 'colonne', 'colonnes')}, et une issue de ${second} reste sans colonne.`
      : `Tes lignes tiennent. Mais ton tableau a ${many(his.c, 'colonne', 'colonnes')}${NB}: une colonne reste sans issue de ${second}.`;
  if (G.kind === 'lines')
    return `Une ligne pour chaque issue de ${first}, une colonne pour chaque issue de ${second}${NB}: chaque case du tableau est une issue des deux épreuves.`;
  if (G.kind === 'cells' || G.kind === 'table') {
    if (o.ok)
      return `$${A.faces.length}$ lignes de $${B.faces.length}$ cases${NB}: $${A.faces.length} \\times ${B.faces.length} = ${o.total}$ issues, qui ont toutes autant de chances.`;
    const kept = G.kind === 'table' ? 'Ton tableau tient. Mais tu ' : 'Tu ';
    return o.side < 0
      ? `${kept}annonces ${many(his.n, 'issue', 'issues')}, et il reste des cases à compter. Chaque case est une issue.`
      : `${kept}annonces ${many(his.n, 'issue', 'issues')}${NB}: toutes les cases sont comptées avant. Chaque case est une issue.`;
  }
  if (o.why === 'fav')
    return o.side < 0
      ? `Tu annonces ${many(his.a, 'case favorable', 'cases favorables')}, et il en reste à cocher.`
      : `Toutes les cases favorables sont cochées avant d’arriver à $${his.a}$.`;
  if (o.why === 'total') {
    if (G.kind === 'least')
      return `Tu annonces ${many(his.n, 'case', 'cases')} en tout${NB}: ce n’est pas le nombre de cases du tableau. Un événement et son contraire se partagent les mêmes issues.`;
    return o.side < 0
      ? `Tes cases favorables tiennent. Mais tu annonces ${many(his.n, 'case', 'cases')} en tout, et il en reste à compter.`
      : `Tes cases favorables tiennent. Mais toutes les cases sont comptées avant d’arriver à $${his.n}$.`;
  }
  if (G.kind === 'chance') {
    const s = short(o.fav, o.total);
    return `${many(o.fav, 'case favorable', 'cases favorables')} sur $${o.total}$ cases, qui ont toutes autant de chances${NB}: $${P(eventLabel(A, ev))} = ${frac(o.fav, o.total)}$${s ? `, soit $${s}$` : ''}.`;
  }
  const grey = `Les ${many(o.never, 'case grisée', 'cases grisées')} sont celles de l’événement contraire.`;
  if (o.why === 'rest')
    return o.side < 0
      ? `${grey} Tes ${many(his.a, 'case', 'cases')} ne couvrent pas tout le reste du tableau.`
      : `${grey} Tes ${many(his.a, 'case', 'cases')} dépassent ce qui reste du tableau.`;
  const s = short(his.a, o.total);
  return `${grey} Il reste $${o.total} - ${o.never} = ${his.a}$ cases${NB}: $${P(eventLabel(A, ev))} = 1 - ${frac(o.never, o.total)} = ${frac(his.a, o.total)}$${s ? `, soit $${s}$` : ''}.`;
}

export function addRow(rows, row) {
  const next = [...rows, row];
  return next.length > 6 ? next.slice(next.length - 6) : next;
}
export const nextIndex = (pool, i) => (i + 1) % pool.length;

const fail = (why) => {
  throw new Error(`pairs: ${why}`);
};
function checkExperiment(E, where) {
  if (!E || !['wheel', 'die'].includes(E.look)) fail(`${where}: an experiment is a wheel or a die`);
  if (!Array.isArray(E.faces) || !whole(E.faces.length, 2, SIDE)) fail(`${where}: 2 to ${SIDE} faces`);
  if (!E.faces.every((v) => (E.num ? whole(v, 1, 9) : whole(v, 0, NAMES.length - 1))))
    fail(`${where}: faces that exist (${E.faces})`);
}
function checkEvent(A, B, ev, where) {
  if (!ev || !EVENTS.includes(ev.t)) fail(`${where}: an event`);
  if (['sum', 'min', 'max'].includes(ev.t) && !(A.num && B.num && whole(ev.v, 2, 18)))
    fail(`${where}: a sum is asked of two numbered experiments`);
  if (A.num !== B.num) fail(`${where}: the two experiments are of the same sort`);
  const has = (v) => A.faces.includes(v) || B.faces.includes(v);
  if (ev.t === 'pair' && !(A.faces.includes(ev.a) && B.faces.includes(ev.b))) fail(`${where}: faces that exist`);
  if (['both', 'none', 'one'].includes(ev.t) && !has(ev.c)) fail(`${where}: a face that exists (${ev.c})`);
  const fav = favOf(A, B, ev);
  if (fav < 1 || fav >= A.faces.length * B.faces.length) fail(`${where}: an event neither impossible nor certain`);
}
export function checkPairs(spec) {
  if (!spec?.goals?.length) fail('a stand has goals');
  const S = {
    host: 'Inès, au stand des deux tirages',
    names: ['la première épreuve', 'la seconde épreuve'],
    skin: 'discs',
    ...spec,
  };
  if (!['discs', 'costume'].includes(S.skin)) fail(`skin « ${S.skin} »`);
  if (S.names.length !== 2 || !S.names.every((n) => typeof n === 'string' && n)) fail('two experiments are named');
  S.goals.forEach((G, g) => {
    if (!KINDS.includes(G.kind)) fail(`goal ${g}: kind « ${G.kind} »`);
    if (G.battery !== undefined && !whole(G.battery, 1, 8))
      fail(`goal ${g}: a battery has 1 to 8 cells (${G.battery})`);
    if (!G.pool?.length) fail(`goal ${g}: a pool`);
    if (G.once && G.pool.length < 2) fail(`goal ${g}: a one-launch goal deals other numbers after a miss`);
    if (new Set(G.pool.map((n) => JSON.stringify(n))).size !== G.pool.length)
      fail(`goal ${g}: a question is dealt once`);
    G.pool.forEach((n, i) => {
      const where = `goal ${g}, question ${i}`;
      const [A, B, ev] = n;
      checkExperiment(A, where);
      checkExperiment(B, where);
      if (G.kind === 'chance') checkEvent(A, B, ev, where);
      if (G.kind === 'least') {
        if (ev?.t !== 'one') fail(`${where}: « at least once » is asked`);
        checkEvent(A, B, ev, where);
      }
      if (G.show === 'sum' && !(A.num && B.num)) fail(`${where}: a sum is written for two numbered experiments`);
    });
  });
  return S;
}
