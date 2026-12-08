/**
 * THE SCENE KIND `sci` — PURE (no React, no DOM): the board of a school's science lab where a very large or a very
 * small measure is written a × 10ⁿ, and under it a RULER OF POWERS OF TEN where the number he writes lands. It shares
 * the director of the kind `rate` (`../rate/director.js`, these rules passed as `R`).
 *
 * A question is an object (the lesson's data). He chooses the number in front (`a`: one of three, the same digits
 * with the comma at three places), the sign of the exponent (`sign`: 0 positive, 1 negative) and writes it (`k`).
 * What he writes is PLAYED: his writing is unfolded on the board and a pin lands on the ruler where HIS number is.
 *   `write`  { a, e, unit?, name? }         the measure a × 10ᵉ, shown in decimal writing: he writes it in
 *                                            scientific notation.
 *   `calc`   { a, m, b, n, op }              (a × 10ᵐ) × (b × 10ⁿ) with `op: 'prod'`, their quotient with 'quot':
 *                                            the numbers together, the powers of ten together, ONE digit in front.
 *   `times`  { a, m, b, n, big, small }      « how many times? » between two measures: he first chooses the
 *                                            operation (`op`: 0 a quotient, 1 a difference, 2 a product).
 * `checkSci(spec)` THROWS on data the scene cannot play.
 */
import { addRow, nextIndex, stepChoice } from '../rate/rate';

export { addRow, nextIndex, stepChoice };

const NB = ' ';
const NN = ' ';
const KINDS = ['write', 'calc', 'times'];
const M = (s) => `$${s}$`;
const isInt = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
const round = (v) => Math.round(v * 1e6) / 1e6;
/** A number in front, in THOUSANDTHS: a whole number (3,84 → 3 840), so that a tenth of it is still whole. */
const cents = (c) => Math.round(c * 1000);

// ───────────────────────── numbers as the screen writes them ─────────────────────────
/** The digits of `mils × 10^(e − 3)`, exactly: [whole part, decimal part] as strings (no float). */
export function digitsOf(mils, e) {
  const d = String(mils);
  const p = e - 3;
  if (p >= 0) return [d + '0'.repeat(p), ''];
  const k = -p;
  const int = d.length > k ? d.slice(0, -k) : '0';
  const frac = (d.length > k ? d.slice(-k) : '0'.repeat(k - d.length) + d).replace(/0+$/, '');
  return [int, frac];
}
const grouped = ([int, frac], sep, comma) =>
  `${int.replace(/\B(?=(\d{3})+(?!\d))/g, sep)}${frac ? `${comma}${frac.replace(/(\d{3})(?=\d)/g, `$1${sep}`)}` : ''}`;
/** The decimal writing of c × 10^e (c in thousandths), as TeX and as plain text. */
export const decTex = (mils, e) => grouped(digitsOf(mils, e), '\\,', '{,}');
export const decText = (mils, e) => grouped(digitsOf(mils, e), NN, ',');
/** A number in front: « 3,84 ». */
export const frontTex = (mils) => decTex(mils, 0);
export const frontText = (mils) => decText(mils, 0);
const sciTex = (mils, e) => `${frontTex(mils)} \\times 10^{${e}}`;

// ───────────────────────── the mathematics ─────────────────────────
/** The result of a question, in scientific notation: `c` (in thousandths) and `e`; for a calculation, its raw form. */
export function targetOf(G, n) {
  if (G.kind === 'write') return { c: cents(n.a), e: n.e };
  const prod = G.kind === 'calc' && n.op === 'prod';
  const rawC = round(prod ? n.a * n.b : n.a / n.b);
  const rawE = prod ? n.m + n.n : n.m - n.n;
  const shift = rawC >= 10 ? 1 : rawC < 1 ? -1 : 0;
  return { c: cents(rawC / 10 ** shift), e: rawE + shift, rawC: cents(rawC), rawE };
}
/** The three numbers in front he chooses from, in thousandths: the right one, ten times more, ten times less. */
export function frontsOf(G, n) {
  const { c } = targetOf(G, n);
  return [c, c * 10, c / 10];
}
/** What HIS writing is: its number in front (thousandths) and its exponent. */
export function hisOf(G, n, his) {
  return { c: frontsOf(G, n)[his.a], e: his.sign === 1 ? -his.k : his.k };
}
/** By how many powers of ten HIS number is above the result (0: the same number). */
export function gapOf(G, n, his) {
  const { e } = targetOf(G, n);
  return [0, 1, -1][his.a] + (his.sign === 1 ? -his.k : his.k) - e;
}
/** Where a number stands on the ruler of powers of ten. */
export const placeOf = (mils, e) => e + Math.log10(mils / 1000);

// ───────────────────────── his handles ─────────────────────────
export const handlesOf = (G) => (G.kind === 'times' ? ['op', 'a', 'sign', 'k'] : ['a', 'sign', 'k']);
export const isChoice = (name) => name !== 'k';
export const LEVER = { write: 'Afficher', calc: 'Calculer', times: 'Comparer' };
export const ordersOf = (G, n, dealt) => ({ op: dealt([0, 1, 2]), a: dealt([0, 1, 2]), sign: dealt([0, 1]) });
export function rangeOf(G, name) {
  if (name === 'sign') return [0, 1];
  if (name === 'a' || name === 'op') return [0, 1, 2];
  return [0, 20];
}
export const startHis = (G) => Object.fromEntries(handlesOf(G).map((k) => [k, isChoice(k) ? -1 : 0]));
export function setHandle(G, his, name, v) {
  if (!(name in his)) return his;
  let next;
  if (isChoice(name)) {
    if (!rangeOf(G, name).includes(v)) return his;
    next = v;
  } else {
    const [lo, hi] = rangeOf(G, name);
    next = Math.max(lo, Math.min(hi, Math.round(v)));
  }
  return next === his[name] ? his : { ...his, [name]: next };
}
export function mustChoose(G, his) {
  if (G.kind === 'times' && his.op < 0) return 'Choisis d’abord ton opération.';
  if (his.a < 0) return 'Choisis d’abord le nombre devant la puissance de dix.';
  return his.sign < 0 ? 'Choisis d’abord le signe de l’exposant.' : null;
}
export const OPS = ['un quotient', 'une différence', 'un produit'];
export const SIGNS = ['exposant +', 'exposant −'];

/** The numbers the right answer carries (what a claim compares): the front in hundredths (3,84 → 384), the sign, the exponent. */
export function answerOf(G, n) {
  const { c, e } = targetOf(G, n);
  return [c / 10, e < 0 ? 1 : 0, Math.abs(e)];
}
export function winOf(G, n) {
  const { e } = targetOf(G, n);
  const said = { a: 0, sign: e < 0 ? 1 : 0, k: Math.abs(e) };
  return G.kind === 'times' ? { op: 0, ...said } : said;
}
/**
 * What a launch gives: `ok`, `why` (HIS first step that does not hold: 'op' the operation, 'value' another number,
 * 'form' the same number but not ONE digit in front), `values` (as `answerOf` orders them), `gap` (`gapOf`).
 */
export function outcomeOf(G, n, his) {
  const mine = hisOf(G, n, his);
  const values = [Math.round(mine.c / 10), his.sign, his.k];
  if (G.kind === 'times' && his.op !== 0) return { ok: false, why: 'op', values, gap: 0 };
  const gap = gapOf(G, n, his);
  const why = gap !== 0 ? 'value' : his.a !== 0 ? 'form' : null;
  return { ok: !why, why, values, gap };
}
/** The FILM of a launch: `line` (how many lines of the board are written), `run` (the pins land on the ruler). */
export function playOf(G, n, his, o) {
  if (o.why === 'op') return [{ line: 1 }];
  const all = G.kind === 'write' ? 2 : 3;
  return [...Array.from({ length: all }, (_, i) => ({ line: i + 1 })), { line: all, run: true }];
}

// ───────────────────────── the board ─────────────────────────
const one = (a, m) => `${frontTex(cents(a))} \\times 10^{${m}}`;
/** The calculation a question writes. */
export function calcTex(G, n, op = G.kind === 'times' ? 0 : n.op === 'prod' ? 2 : 0) {
  if (op === 0) return `\\dfrac{${one(n.a, n.m)}}{${one(n.b, n.n)}}`;
  return `(${one(n.a, n.m)}) ${op === 1 ? '-' : '\\times'} (${one(n.b, n.n)})`;
}
/** What the board says before anything is chosen. */
export function startTex(G, n) {
  if (G.kind === 'write') return `${decTex(cents(n.a), n.e)}${n.unit ? `\\,\\text{${n.unit}}` : ''}`;
  if (G.kind === 'calc') return calcTex(G, n);
  return `${one(n.a, n.m)} \\quad \\text{et} \\quad ${one(n.b, n.n)}`;
}
const hisTex = (G, n, his) => {
  const front = his.a < 0 ? '\\ldots' : frontTex(Math.round(frontsOf(G, n)[his.a]));
  return `${front} \\times 10^{${his.sign === 1 ? '-' : ''}${his.sign < 0 ? '\\ldots' : his.k}}`;
};
/** The lines of the board, written with HIS answer: a miss never writes the number he missed. */
export function linesOf(G, n, his, o) {
  const T = targetOf(G, n);
  const mine = hisOf(G, n, his);
  const same = o.gap === 0;
  if (G.kind === 'write')
    return [
      `${hisTex(G, n, his)} = ${frontTex(Math.round(mine.c))} \\times ${decTex(1000, mine.e)}`,
      `${hisTex(G, n, his)} = ${decTex(Math.round(mine.c), mine.e)} ${same ? '=' : '\\neq'} ${decTex(T.c, T.e)}`,
    ];
  if (o.why === 'op') return [`${calcTex(G, n, his.op)} \\;:\\; \\text{${OPS[his.op]}}`];
  const div = G.kind === 'times' || n.op === 'quot';
  const fronts = `${frontTex(cents(n.a))} ${div ? '\\div' : '\\times'} ${frontTex(cents(n.b))}`;
  const tens = div ? `\\dfrac{10^{${n.m}}}{10^{${n.n}}}` : `10^{${n.m}} \\times 10^{${n.n}}`;
  return [
    `${fronts} = ${frontTex(T.rawC)}`,
    `${tens} = 10^{${T.rawE}}`,
    `${frontTex(T.rawC)} \\times 10^{${T.rawE}} ${same ? '=' : '\\neq'} ${hisTex(G, n, his)}`,
  ];
}

// ───────────────────────── the words ─────────────────────────
/** The formula line while he sets his handles. */
export function askTex(G, n, his) {
  if (G.kind === 'times' && his.op < 0) return `${startTex(G, n)} \\;:\\; \\ldots`;
  const left = G.kind === 'write' ? decTex(cents(n.a), n.e) : calcTex(G, n, G.kind === 'times' ? his.op : undefined);
  return `${left} = ${hisTex(G, n, his)}`;
}
/** The formula line once a launch is played. */
export function holdTex(G, n, o, his) {
  // a miss never leaves a false equality on top: HIS operation alone, or HIS number « ≠ » the board's
  if (o.why === 'op') return `${calcTex(G, n, his.op)} \\;:\\; \\text{${OPS[his.op]}}`;
  if (o.why === 'value') return askTex(G, n, his).replace(' = ', ' \\neq ');
  if (!o.ok) return askTex(G, n, his);
  const T = targetOf(G, n);
  const left = G.kind === 'write' ? decTex(T.c, T.e) : calcTex(G, n);
  const raw = G.kind !== 'write' && T.rawC !== T.c ? ` = ${frontTex(T.rawC)} \\times 10^{${T.rawE}}` : '';
  return `${left}${raw} = ${sciTex(T.c, T.e)}`;
}
/** The row a launch leaves in his table. */
export function rowTex(G, n, o, his) {
  if (o.why === 'op') return `\\text{${OPS[his.op]}}`;
  return `${G.kind === 'write' ? decTex(cents(n.a), n.e) : calcTex(G, n)} \\to ${hisTex(G, n, his)}`;
}
/** What the host says after a launch: HIS writing and what it is worth, never « faux ». */
export function runWords(S, G, n, o, his) {
  const T = targetOf(G, n);
  const mine = hisOf(G, n, his);
  if (o.ok) {
    if (G.kind === 'write') {
      const ranks = `${Math.abs(T.e)} rang${Math.abs(T.e) > 1 ? 's' : ''}`;
      return `Un seul chiffre non nul avant la virgule, et la virgule a bougé de ${ranks}${NB}: ${M(`${decTex(T.c, T.e)} = ${sciTex(T.c, T.e)}`)}. ${T.e < 0 ? `Un nombre plus petit que ${M('1')}${NB}: l’exposant est négatif.` : `Un grand nombre${NB}: l’exposant est positif.`}`;
    }
    const back =
      T.rawC !== T.c
        ? ` Puis un seul chiffre devant${NB}: ${M(`${frontTex(T.rawC)} \\times 10^{${T.rawE}} = ${sciTex(T.c, T.e)}`)}.`
        : '';
    if (G.kind === 'calc') return `Les nombres ensemble, les puissances de dix ensemble.${back}`;
    return `« Combien de fois »${NB}: un quotient.${back} L’exposant donne l’ordre de grandeur${NB}: ${M(sciTex(T.c, T.e))}.`;
  }
  if (o.why === 'op')
    return his.op === 1
      ? `Une différence dit combien il y a EN PLUS, pas combien de fois. Cherche l’opération qui compte combien de fois l’un tient dans l’autre.`
      : `Un produit ne compare pas deux mesures${NB}: il les multiplie. Cherche l’opération qui compte combien de fois l’un tient dans l’autre.`;
  if (o.why === 'form')
    return `C’est bien le même nombre, mais ${M(frontTex(Math.round(mine.c)))} n’a pas UN seul chiffre non nul avant la virgule${NB}: ce n’est pas encore une écriture scientifique.`;
  const side = o.gap > 0 ? 'plus grand' : 'plus petit';
  if (G.kind === 'write')
    return `Ton écriture vaut ${M(decTex(Math.round(mine.c), mine.e))}${NB}: c’est ${side} que le nombre du tableau. Regarde la règle${NB}: ton repère n’est pas au même endroit. Compte les rangs entre les deux places de la virgule.`;
  return `Ton résultat est ${side} que le calcul du tableau${NB}: regarde la règle. Refais chaque ligne${NB}: les nombres ensemble, les puissances de dix ensemble, puis un seul chiffre devant.`;
}

// ───────────────────────── the check of a place ─────────────────────────
const fail = (why) => {
  throw new Error(`sci: ${why}`);
};
const front = (a) => a >= 1 && a < 10 && Number.isInteger(round(a * 100));
export function checkSci(spec) {
  if (!spec?.goals?.length) fail('a place has goals');
  const S = { host: 'Le club sciences', ...spec };
  const places = [];
  S.goals.forEach((G, g) => {
    if (!KINDS.includes(G.kind)) fail(`goal ${g}: kind « ${G.kind} »`);
    if (G.battery !== undefined && !isInt(G.battery, 1, 8)) fail(`goal ${g}: a battery has 1 to 8 cells`);
    if (!G.pool?.length) fail(`goal ${g}: a pool`);
    if (G.once && G.pool.length < 2) fail(`goal ${g}: a one-launch goal deals another question after a miss`);
    if (new Set(G.pool.map((n) => JSON.stringify(n))).size !== G.pool.length)
      fail(`goal ${g}: a question is dealt once`);
    G.pool.forEach((n, i) => {
      const where = `goal ${g}, question ${i}`;
      if (!front(n.a)) fail(`${where}: a number in front from 1 to 10, two decimals at most`);
      if (G.kind === 'write') {
        if (!isInt(n.e, -12, 12) || n.e === 0) fail(`${where}: an exponent from −12 to 12, not 0`);
      } else {
        if (!front(n.b) || !isInt(n.m, -15, 15) || !isInt(n.n, -15, 15)) fail(`${where}: two scientific writings`);
        if (G.kind === 'calc' && !['prod', 'quot'].includes(n.op)) fail(`${where}: prod or quot`);
      }
      const T = targetOf(G, n);
      if (!isInt(T.c / 10, 100, 999)) fail(`${where}: a result with two decimals at most in front (${T.c / 1000})`);
      if (T.e === 0 || Math.abs(T.e) > 18) fail(`${where}: a result with an exponent, not 0`);
      if (G.kind === 'times' && T.e < 0) fail(`${where}: the big measure first`);
      places.push(T.e);
    });
  });
  // the ruler of powers of ten: wide enough for every result of the place and for a number a few ranks away
  S.rail = [Math.min(...places, 0) - 3, Math.max(...places, 0) + 4];
  return S;
}
