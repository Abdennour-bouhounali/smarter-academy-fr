/**
 * THE SCENE KIND `lens` — PURE (no React, no DOM): the optics bench of a school's science lab. A slide of 1 cm is lit
 * through lenses: a lens « × a » makes the image a times bigger, a lens « ÷ a » a times smaller. A lens of each sort
 * is a PAIR that changes nothing; the lenses that remain are a power of a — below 1 when they reduce. It shares the
 * director of the kind `rate` (`../rate/director.js`, these rules passed as `R`).
 *
 * A question is an object (the lesson's data). What he announces is PLAYED: the pairs leave the bench one after the
 * other, the lamp is lit, the image takes its size.
 *   `pairs`   { a, m, n }              m lenses × a and n lenses ÷ a on the bench. He says which sort REMAINS (`side`:
 *                                      0 they enlarge, 1 they reduce) and how many (`k`).
 *   `under`   { a, m, n }  (n > m)     only reducing lenses remain. He writes the exponent after the minus (`k`) and
 *                                      the denominator of the image's size (`d`): a⁻ᵏ = 1/d.
 *   `unfold`  { a, m, n, quot? }       the order is WRITTEN with powers — aᵐ × a⁻ⁿ, or aᵐ / aⁿ with `quot`. He lays
 *                                      the lenses himself (`up`, `down`), then says what remains (`side`, `k`).
 *   `count`   { a, m, n, op }          too many lenses to lay: boxes. `op`: 'prod' aᵐ × aⁿ, 'quot' aᵐ / aⁿ, 'pow'
 *                                      (aᵐ)ⁿ; m and n are whole numbers, negative when the lenses reduce. He says
 *                                      what the whole bench is worth (`side`, `k`).
 * `checkLens(spec)` THROWS on data the scene cannot play.
 */
import { addRow, nextIndex, stepChoice } from '../rate/rate';

export { addRow, nextIndex, stepChoice };

const NB = ' ';
const NN = ' ';
const KINDS = ['pairs', 'under', 'unfold', 'count'];
const OPS = ['prod', 'quot', 'pow'];
const M = (s) => `$${s}$`;
const isInt = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;

// ───────────────────────── the mathematics ─────────────────────────
/** The exponent of the whole bench: the image measures a^e cm. */
export function expOf(G, n) {
  if (G.kind !== 'count') return n.m - n.n;
  if (n.op === 'prod') return n.m + n.n;
  if (n.op === 'quot') return n.m - n.n;
  return n.m * n.n;
}
/** How many pairs « × a, ÷ a » the bench holds. */
export const pairsOf = (n) => Math.min(n.m, n.n);
/** The boxes of a `count` question: `{ count, div, times }` — `count` lenses of one sort, in `times` boxes. */
export function lotsOf(n) {
  const lot = (e, flip = false, times = 1) => ({ count: Math.abs(e), div: e < 0 !== flip, times });
  if (n.op === 'pow') return [lot(n.m, false, n.n)];
  return [lot(n.m), lot(n.n, n.op === 'quot')];
}
/** How many lenses enlarge and how many reduce, all boxes opened. */
export function tallyOf(n) {
  return lotsOf(n).reduce(
    (t, l) => (l.div ? { ...t, down: t.down + l.count * l.times } : { ...t, up: t.up + l.count * l.times }),
    { up: 0, down: 0 },
  );
}

// ───────────────────────── TeX ─────────────────────────
const times = (a, k) => Array(k).fill(a).join(' \\times ');
const pow = (a, e) => `${a}^{${e}}`;
const group = (v) => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');
/** A quotient of equal factors, as the bench shows it. */
export const quotTex = (a, m, n) => (n ? `\\dfrac{${m ? times(a, m) : 1}}{${times(a, n)}}` : times(a, m));
/** What the question writes. */
export function orderTex(G, n) {
  if (G.kind === 'pairs' || G.kind === 'under') return quotTex(n.a, n.m, n.n);
  if (G.kind === 'unfold')
    return n.quot ? `\\dfrac{${pow(n.a, n.m)}}{${pow(n.a, n.n)}}` : `${pow(n.a, n.m)} \\times ${pow(n.a, -n.n)}`;
  if (n.op === 'prod') return `${pow(n.a, n.m)} \\times ${pow(n.a, n.n)}`;
  if (n.op === 'quot') return `\\dfrac{${pow(n.a, n.m)}}{${pow(n.a, n.n)}}`;
  return `(${pow(n.a, n.m)})^{${n.n}}`;
}
/** The size of the image for an exponent: a whole number, or a fraction of numerator 1. */
export const sizeTex = (a, e) => (e >= 0 ? group(a ** e) : `\\dfrac{1}{${group(a ** -e)}}`);
/** The same, as plain words on a label: « 8 cm », « 1/8 cm ». */
export const sizeText = (a, e) =>
  `${(e >= 0 ? String(a ** e) : `1/${a ** -e}`).replace(/\B(?=(\d{3})+(?!\d))/g, NN)}${NB}cm`;
/** His announcement « side, k » as a power: a^k, a^{-k}. */
const hisPow = (a, his) =>
  his.side < 0 ? `${a}^{\\ldots}` : pow(a, `${his.side === 1 ? '-' : ''}${his.k || '\\ldots'}`);
/** His announcement as the factors that remain. */
const hisLeft = (a, his) => {
  if (his.side < 0 || !his.k) return '\\ldots';
  return his.side === 1 ? `\\dfrac{1}{${times(a, his.k)}}` : times(a, his.k);
};

// ───────────────────────── his handles ─────────────────────────
export function handlesOf(G) {
  if (G.kind === 'under') return ['k', 'd'];
  if (G.kind === 'unfold') return ['up', 'down', 'k', 'side'];
  return ['k', 'side'];
}
/** The order in which a launch judges his handles: the bench, the sort that remains, how many. */
const JUDGE = ['up', 'down', 'side', 'k', 'd'];
export const isChoice = (name) => name === 'side';
export const LEVER = { pairs: 'Allumer', under: 'Allumer', unfold: 'Allumer', count: 'Allumer' };
export const ordersOf = (G, n, dealt) => ({ side: dealt([0, 1]) });
export function rangeOf(G, name) {
  if (name === 'side') return [0, 1];
  if (name === 'up' || name === 'down') return [0, 9];
  if (name === 'd') return [0, 9999];
  return [0, 99];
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
  if (G.kind === 'under') {
    if (!his.k) return 'Écris d’abord l’exposant.';
    return his.d ? null : 'Écris d’abord le dénominateur.';
  }
  if (G.kind === 'unfold' && his.up + his.down === 0) return 'Pose d’abord les lentilles sur le banc.';
  if (his.side < 0) return 'Choisis d’abord quelles lentilles restent.';
  return his.k ? null : 'Écris d’abord combien il en reste.';
}
/** « × 2 agrandissent » / « ÷ 2 réduisent »: the words of the choice `side`. */
export const sideLabel = (a, c) => (c === 1 ? `÷${NB}${a} réduisent` : `×${NB}${a} agrandissent`);

/** The numbers the right answer carries (what a claim compares). */
export function answerOf(G, n) {
  const e = expOf(G, n);
  if (G.kind === 'under') return [-e, n.a ** -e];
  return [e < 0 ? 1 : 0, Math.abs(e)];
}
export function winOf(G, n) {
  const e = expOf(G, n);
  if (G.kind === 'under') return { k: -e, d: n.a ** -e };
  const said = { side: e < 0 ? 1 : 0, k: Math.abs(e) };
  return G.kind === 'unfold' ? { up: n.m, down: n.n, ...said } : said;
}
/**
 * What a launch gives: `ok`, `why` (HIS first step that does not hold: 'bench', 'side', 'k', 'd'), `values` (his
 * numbers, as `answerOf` orders them), `e` (the exponent the bench reaches).
 */
export function outcomeOf(G, n, his) {
  const e = expOf(G, n);
  const win = winOf(G, n);
  const values = G.kind === 'under' ? [his.k, his.d] : [his.side, his.k];
  const off = JUDGE.find((h) => h in win && his[h] !== win[h]) ?? null;
  const why = off === 'up' || off === 'down' ? 'bench' : off;
  return { ok: !off, why, values, e };
}
/**
 * The FILM of a launch: `pairs` (how many pairs have left the bench), `tally` (the boxes are counted), `run` (the
 * lamp is lit: the image takes its size), `bench` (HIS bench is not the written order: nothing is lit).
 */
export function playOf(G, n, his, o) {
  if (o.why === 'bench') return [{ bench: true }];
  if (G.kind === 'count') return [{ tally: true }, { tally: true, run: true }];
  const p = pairsOf(n);
  return [...Array.from({ length: p }, (_, i) => ({ pairs: i + 1 })), { pairs: p, run: true }];
}

// ───────────────────────── the words ─────────────────────────
/** The formula line while he sets his handles. */
export function askTex(G, n, his) {
  const a = n.a;
  if (G.kind === 'pairs') return `${orderTex(G, n)} = ${hisLeft(a, his)}`;
  if (G.kind === 'under')
    return `${orderTex(G, n)} = ${pow(a, `-${his.k || '\\ldots'}`)} = \\dfrac{1}{${his.d ? group(his.d) : '\\ldots'}}`;
  if (G.kind === 'unfold') {
    const bench = his.up + his.down ? quotTex(a, his.up, his.down) : '\\ldots';
    return `${orderTex(G, n)} = ${bench} = ${hisPow(a, his)}`;
  }
  return `${orderTex(G, n)} = ${hisPow(a, his)}`;
}
/** The formula line once a launch is played. */
export function holdTex(G, n, o, his) {
  if (!o.ok) return askTex(G, n, his);
  const a = n.a;
  const e = o.e;
  // no negative exponent is written on the first bench: it is the NEXT place that names it
  if (G.kind === 'pairs') return `${orderTex(G, n)} = ${e < 0 ? quotTex(a, 0, -e) : `${times(a, e)} = ${pow(a, e)}`}`;
  if (G.kind === 'under') return `${orderTex(G, n)} = ${pow(a, e)} = ${sizeTex(a, e)}`;
  if (G.kind === 'unfold') return `${orderTex(G, n)} = ${quotTex(a, n.m, n.n)} = ${pow(a, e)}`;
  return `${orderTex(G, n)} = ${pow(a, e)}`;
}
/** The row a launch leaves in his table. */
export function rowTex(G, n, o, his) {
  const a = n.a;
  if (G.kind === 'under') return `${pow(a, -his.k)} \\to \\dfrac{1}{${group(his.d)}}`;
  if (G.kind === 'pairs') return `${orderTex(G, n)} \\to ${hisLeft(a, his)}`;
  return `${orderTex(G, n)} \\to ${hisPow(a, his)}`;
}
const lenses = (k) => `${k} lentille${k > 1 ? 's' : ''}`;
const verb = (e) => (Math.abs(e) > 1 ? (e < 0 ? 'réduisent' : 'agrandissent') : e < 0 ? 'réduit' : 'agrandit');
const remain = (e) => `${lenses(Math.abs(e))} qui ${verb(e)}`;
/** What the host says after a launch: HIS announcement and what the bench showed, never « faux ». */
export function runWords(S, G, n, o, his) {
  const a = n.a;
  const e = o.e;
  const p = G.kind === 'count' ? 0 : pairsOf(n);
  const gone =
    p > 1 ? `${p} paires ont quitté le banc sans rien changer` : `Une paire a quitté le banc sans rien changer`;
  if (o.ok) {
    if (G.kind === 'pairs')
      return `${p ? `${gone}${NB}: chacune vaut ${M('1')}. ` : ''}Il reste ${remain(e)}${NB}: ${M(e < 0 ? quotTex(a, 0, -e) : `${times(a, e)} = ${pow(a, e)}`)}.`;
    if (G.kind === 'under')
      return `Il ne reste que ${remain(e)}${NB}: l’image mesure ${M(`${pow(a, e)} = ${sizeTex(a, e)}`)}${NB}cm. Elle est plus petite que ${M('1')}${NB}cm, jamais négative.`;
    if (G.kind === 'unfold')
      return `${M(pow(a, n.m))}${NB}: ${lenses(n.m)} ${M(`\\times ${a}`)}. ${n.quot ? `Diviser par ${M(pow(a, n.n))}` : M(pow(a, -n.n))}${NB}: ${lenses(n.n)} ${M(`\\div ${a}`)}. Il reste ${remain(e)}${NB}: ${M(pow(a, e))}.`;
    const how = {
      prod: `Un produit${NB}: les lentilles des deux boîtes vont toutes sur le banc, on ajoute les exposants`,
      quot: `Un quotient${NB}: les lentilles du dénominateur changent de sorte, on soustrait les exposants`,
      pow: `${n.n} boîtes de ${Math.abs(n.m)} lentilles${NB}: on multiplie les exposants`,
    }[n.op];
    return `${how}. ${M(`${orderTex(G, n)} = ${pow(a, e)}`)}.`;
  }
  if (o.why === 'bench')
    return `Ton banc porte ${lenses(his.up)} ${M(`\\times ${a}`)} et ${lenses(his.down)} ${M(`\\div ${a}`)}${NB}: ce n’est pas ce qui est écrit. Un exposant compte des lentilles${NN}; en bas d’un quotient ou avec un signe moins, ce sont des lentilles qui réduisent.`;
  if (G.kind === 'count') {
    const hint = {
      prod: `Dans un produit, toutes les lentilles des deux boîtes vont sur le banc`,
      quot: `Diviser par une puissance, c’est poser ses lentilles de l’autre sorte`,
      pow: `Ce sont ${n.n} boîtes pareilles${NB}: compte les lentilles de toutes les boîtes`,
    }[n.op];
    return o.why === 'side'
      ? `Tu annonces des lentilles qui ${his.side === 1 ? 'réduisent' : 'agrandissent'}. Regarde le compteur${NB}: de quelle sorte y en a-t-il le plus${NN}?`
      : `${M(hisPow(a, his))}${NB}: le compteur ne trouve pas ${lenses(his.k)}. ${hint}.`;
  }
  if (o.why === 'side')
    return `Tu annonces des lentilles qui ${his.side === 1 ? 'réduisent' : 'agrandissent'}. Regarde ce que le banc a gardé${NB}: de quelle sorte y en avait-il le plus${NN}?`;
  if (o.why === 'k')
    return G.kind === 'under'
      ? `${M(pow(a, -his.k))}${NB}: l’exposant compte les lentilles qui restent, et le banc n’en garde pas ${his.k}. Une paire, c’est une lentille de chaque sorte.`
      : `Tu annonces ${lenses(his.k)}${NB}: le banc n’en garde pas autant. Une paire, c’est une lentille de chaque sorte.`;
  // the denominator
  if (his.d === a * -e)
    return `${M(group(his.d))}, c’est ${M(`${a} \\times ${-e}`)}${NB}: chaque lentille divise ENCORE par ${M(a)}, l’une après l’autre.`;
  return `L’image ne mesure pas ${M(`\\dfrac{1}{${group(his.d)}}`)}${NB}cm. Chaque lentille qui reste divise par ${M(a)}${NB}: multiplie les ${M(a)} du dénominateur.`;
}

// ───────────────────────── the check of a place ─────────────────────────
const fail = (why) => {
  throw new Error(`lens: ${why}`);
};
export function checkLens(spec) {
  if (!spec?.goals?.length) fail('a place has goals');
  const S = { host: 'La professeure de physique', ...spec };
  S.goals.forEach((G, g) => {
    if (!KINDS.includes(G.kind)) fail(`goal ${g}: kind « ${G.kind} »`);
    if (G.battery !== undefined && !isInt(G.battery, 1, 8)) fail(`goal ${g}: a battery has 1 to 8 cells`);
    if (!G.pool?.length) fail(`goal ${g}: a pool`);
    if (G.once && G.pool.length < 2) fail(`goal ${g}: a one-launch goal deals another question after a miss`);
    if (new Set(G.pool.map((n) => JSON.stringify(n))).size !== G.pool.length)
      fail(`goal ${g}: a question is dealt once`);
    G.pool.forEach((n, i) => {
      const where = `goal ${g}, question ${i}`;
      if (!isInt(n.a, 2, 10)) fail(`${where}: a base from 2 to 10`);
      if (G.kind === 'count') {
        if (!OPS.includes(n.op)) fail(`${where}: prod, quot or pow`);
        if (!Number.isInteger(n.m) || !Number.isInteger(n.n) || !n.m || !n.n) fail(`${where}: two whole exponents`);
        if (n.op === 'pow' && !isInt(n.n, 2, 9)) fail(`${where}: 2 to 9 boxes`);
      } else if (!isInt(n.m, 0, 9) || !isInt(n.n, 0, 9) || n.m + n.n > 9) {
        fail(`${where}: nine lenses at most on the bench`);
      }
      const e = expOf(G, n);
      if (e === 0 || Math.abs(e) > 99) fail(`${where}: lenses remain, fewer than a hundred`);
      if (G.kind === 'unfold' && (!n.m || !n.n)) fail(`${where}: two powers to unfold`);
      if (G.kind === 'under') {
        if (e > 0) fail(`${where}: only reducing lenses remain`);
        if (n.a ** -e > 9999) fail(`${where}: a denominator under 10 000`);
        // a one-launch answer is sent as a claim: naturals under 1 000 (`vault/rules.js › numbersOf`)
        if (G.evidence && n.a ** -e > 999) fail(`${where}: a denominator under 1 000 for an answer that counts`);
      }
    });
  });
  return S;
}
