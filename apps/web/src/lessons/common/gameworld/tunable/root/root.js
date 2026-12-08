/**
 * THE SCENE KIND `root` — PURE (no React, no DOM): the workshop of a school's science club, where a length is known
 * by its SQUARE — the side of a square panel of known area, a guy-wire stretched from a mast. On the wall THE PLAN
 * (the square or the right triangle) and the lines of the calculation; on the table A RULER THAT ZOOMS where the
 * number he gives lands beside the root, and A CALCULATOR. It shares the director of the kind `rate`
 * (`../rate/director.js`, these rules passed as `R`).
 *
 * A question is an object (the lesson's data). What he gives is PLAYED, never just marked.
 *   `frame`  { area }                 the side of a square of that area, between two consecutive whole numbers: he
 *                                      gives the smaller one (`lo`).
 *   `side`   { area }                 the same side: its exact value is written, he gives it to the tenth (`u`, `d`).
 *   `hyp`    { dx, dy }               a right triangle: the square of the length (`q`), then the length to the tenth
 *                                      (`u`, `d`) — the calculator shows the root of HIS square.
 *   `order`  { area | dx, dy, ask }   an order: the form the question asks for (`mode`: 0 the exact value, 1 to the
 *                                      unit, 2 to the tenth, 3 to the hundredth), then the number (`u`, `d`).
 * Every root is computed with whole numbers (no float decides a rounding). `checkRoot(spec)` THROWS on data the
 * scene cannot play.
 */
import { addRow, nextIndex, stepChoice } from '../rate/rate';

export { addRow, nextIndex, stepChoice };

const NB = '\u00a0';
const NN = '\u202f';
const KINDS = ['frame', 'side', 'hyp', 'order'];
export const ASKS = ['exact', 'unit', 'tenth', 'hundredth'];
export const MODES = ['valeur exacte', 'à l’unité', 'au dixième', 'au centième'];
const FORMS = [
  'une valeur exacte',
  'une valeur à l’unité près',
  'une valeur au dixième près',
  'une valeur au centième près',
];
const AFTER = ['', 'des dixièmes', 'des centièmes', 'des millièmes'];
const M = (s) => `$${s}$`;
const isInt = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;

// ───────────────────────── the mathematics, in whole numbers ─────────────────────────
/** The whole part of √v. */
export function isqrt(v) {
  let r = Math.floor(Math.sqrt(v));
  while (r * r > v) r -= 1;
  while ((r + 1) * (r + 1) <= v) r += 1;
  return r;
}
export const isSquare = (r) => isqrt(r) ** 2 === r;
/** √r CUT after `p` decimals, as a whole number of 10⁻ᵖ (√30, 1 → 54). */
export const flooredOf = (r, p) => isqrt(r * 100 ** p);
/** √r ROUNDED to `p` decimals, as a whole number of 10⁻ᵖ (√30, 1 → 55). */
export function roundedOf(r, p) {
  const s = r * 100 ** p;
  const f = isqrt(s);
  return (2 * f + 1) ** 2 <= 4 * s ? f + 1 : f;
}
/** The number under the root: the area of the square, or the sum of the two squares. */
export const radOf = (n) => n.area ?? n.dx ** 2 + n.dy ** 2;

// ───────────────────────── numbers as the screen writes them ─────────────────────────
const split = (v, p, trim) => {
  const s = String(v).padStart(p + 1, '0');
  const frac = p ? s.slice(-p) : '';
  return [s.slice(0, s.length - p), trim ? frac.replace(/0+$/, '') : frac];
};
const join = ([int, frac], sep, comma) =>
  `${int.replace(/\B(?=(\d{3})+(?!\d))/g, sep)}${frac ? `${comma}${frac}` : ''}`;
/** The whole number `v` of 10⁻ᵖ, as TeX (« 5{,}5 ») and as plain text; `trim` drops the final zeros. */
export const decTex = (v, p, trim = false) => join(split(v, p, trim), '\\,', '{,}');
export const decText = (v, p, trim = false) => join(split(v, p, trim), NN, ',');
/** What the calculator shows for √r: four decimals, cut. */
export const calcTex = (r) => (isSquare(r) ? String(isqrt(r)) : `${decTex(flooredOf(r, 4), 4)}\\ldots`);
export const calcText = (r) => (isSquare(r) ? `√${r} = ${isqrt(r)}` : `√${r} ≈ ${decText(flooredOf(r, 4), 4)}…`);

// ───────────────────────── his handles ─────────────────────────
const HANDLES = { frame: ['lo'], side: ['u', 'd'], hyp: ['q', 'u', 'd'], order: ['mode', 'u', 'd'] };
export const handlesOf = (G) => HANDLES[G.kind];
export const isChoice = (name) => name === 'mode';
export const LEVER = { frame: 'Encadrer', side: 'Vérifier', hyp: 'Calculer', order: 'Répondre' };
export const ordersOf = (G, n, dealt) => ({ mode: dealt([0, 1, 2, 3]) });
export function rangeOf(G, name) {
  if (name === 'mode') return [0, 1, 2, 3];
  if (name === 'lo') return [0, 30];
  if (name === 'q') return [0, 999];
  if (name === 'u') return [0, G.kind === 'order' ? 999 : 99];
  return [0, G.kind === 'order' ? 99 : 9];
}
export const startHis = (G) => Object.fromEntries(handlesOf(G).map((k) => [k, isChoice(k) ? -1 : 0]));
/** How many decimals HIS answer has (−1: an exact value, or nothing chosen yet). */
export function placesOf(G, his) {
  if (G.kind === 'frame') return 0;
  if (G.kind !== 'order') return 1;
  return his.mode >= 1 ? his.mode - 1 : -1;
}
export function setHandle(G, his, name, v) {
  if (!(name in his)) return his;
  const next = { ...his };
  if (isChoice(name)) {
    if (!rangeOf(G, name).includes(v)) return his;
    next.mode = v;
    // the decimals follow the form he chooses: one digit to the tenth, none above
    if (v < 2 || (v === 2 && next.d > 9)) next.d = 0;
  } else {
    const [lo, hi] = rangeOf(G, name);
    let w = Math.max(lo, Math.min(hi, Math.round(v)));
    if (name === 'd' && G.kind === 'order') {
      if (his.mode < 2) return his;
      if (his.mode === 2 && w > 9) w %= 10;
    }
    next[name] = w;
  }
  return Object.keys(next).every((k) => next[k] === his[k]) ? his : next;
}
export function mustChoose(G, his) {
  return G.kind === 'order' && his.mode < 0 ? 'Choisis d’abord la forme de ta réponse.' : null;
}
/** HIS number, as a whole number of 10⁻ᵖ (null: an exact value). */
export function hisOf(G, his) {
  const p = placesOf(G, his);
  if (G.kind === 'frame') return { p, v: his.lo };
  if (p < 0) return null;
  return { p, v: his.u * 10 ** p + (p ? his.d : 0) };
}

// ───────────────────────── the answer, a launch ─────────────────────────
export function winOf(G, n) {
  const r = radOf(n);
  if (G.kind === 'frame') return { lo: isqrt(r) };
  const cut = (p) => {
    const v = roundedOf(r, p);
    return { u: Math.floor(v / 10 ** p), d: v % 10 ** p };
  };
  if (G.kind === 'side') return cut(1);
  if (G.kind === 'hyp') return { q: r, ...cut(1) };
  const mode = ASKS.indexOf(n.ask);
  return mode === 0 ? { mode, u: r, d: 0 } : { mode, ...cut(mode - 1) };
}
const valuesOf = (G, his) => handlesOf(G).map((k) => his[k]);
/** The numbers the right answer carries (what a claim compares), in the order of the handles. */
export const answerOf = (G, n) => valuesOf(G, winOf(G, n));
/**
 * What a launch gives: `ok`, `why` (HIS first step that does not hold: 'frame', 'square' the sum of the squares,
 * 'mode' the form asked, 'value' the number), `values` (as `answerOf` orders them), `cut` (he cut the display
 * instead of rounding it).
 */
export function outcomeOf(G, n, his) {
  const r = radOf(n);
  const win = winOf(G, n);
  const values = valuesOf(G, his);
  const same = (keys) => keys.every((k) => his[k] === win[k]);
  if (G.kind === 'frame') return { ok: same(['lo']), why: same(['lo']) ? null : 'frame', values };
  if (G.kind === 'hyp' && !same(['q'])) return { ok: false, why: 'square', values };
  if (G.kind === 'order' && !same(['mode'])) return { ok: false, why: 'mode', values };
  const ok = same(['u', 'd']);
  const mine = hisOf(G, his);
  const cut = !ok && mine !== null && mine.v === flooredOf(r, mine.p);
  return { ok, why: ok ? null : 'value', values, cut };
}
/** The FILM of a launch: `line` (how many lines of the plan are written), `run` (the pins land on the ruler). */
export function playOf(G, n, his, o) {
  if (o.why === 'square' || o.why === 'mode') return [{ line: 1 }];
  if (G.kind === 'frame' || G.kind === 'hyp') return [{ line: 1 }, { line: 2 }, { line: 3, run: true }];
  if (G.kind === 'order' && his.mode === 0) return [{ line: 1 }, { line: 2 }];
  return [{ line: 1 }, { line: 2, run: true }];
}
/** The ruler a launch zooms on: `from` (its first mark, a whole number of 10⁻ᵖ), `n` marks further, `p`. */
export function windowOf(r, p) {
  if (p <= 0) return { from: 0, n: 12, p: 0 };
  return { from: Math.floor(flooredOf(r, p) / 10) * 10, n: 10, p };
}
/** Where √r stands on that ruler, from 0 (its first mark) to 1 (its last). */
export const spotOf = (r, w) => (Math.sqrt(r) * 10 ** w.p - w.from) / w.n;
/** What the calculator on the table shows (null: no calculator in this question, or nothing to compute yet). */
export function calcOf(G, n, his) {
  if (G.kind === 'frame') return null;
  if (G.kind === 'hyp') return his.q > 0 ? calcText(his.q) : null;
  return calcText(radOf(n));
}

// ───────────────────────── the plan ─────────────────────────
const unitTex = (n) => (n.unit ? `\\,\\text{${n.unit}}` : '');
const hisVal = (G, his) => {
  const mine = hisOf(G, his);
  return mine ? decTex(mine.v, mine.p) : '';
};
const hisSquare = (G, his) => {
  const { v, p } = hisOf(G, his);
  return `${decTex(v, p)}^{2} = ${decTex(v * v, 2 * p, true)}`;
};
/** What the plan says before anything is given. */
export function startTex(G, n) {
  if (n.area !== undefined) return `\\text{aire} = ${n.area}${n.unit ? `\\,\\text{${n.unit}}^{2}` : ''}`;
  if (G.kind === 'order') return `x^{2} = ${radOf(n)}`;
  return `${n.dx}${unitTex(n)} \\text{ et } ${n.dy}${unitTex(n)}`;
}
/** HIS answer, as he writes it. */
export function hisTex(G, n, his) {
  if (G.kind === 'frame') return `${his.lo} < \\sqrt{${radOf(n)}} < ${his.lo + 1}`;
  if (G.kind === 'side') return `\\sqrt{${radOf(n)}} \\approx ${hisVal(G, his)}`;
  if (G.kind === 'hyp') return `x^{2} = ${his.q} \\qquad x \\approx ${hisVal(G, his)}`;
  if (his.mode < 0) return 'x = \\ldots';
  return his.mode === 0 ? `x = \\sqrt{${his.u}}` : `x \\approx ${hisVal(G, his)}`;
}
/** The lines of the plan, written with HIS answer: a miss never writes the number he missed. */
export function linesOf(G, n, his, o) {
  const r = radOf(n);
  if (G.kind === 'frame') {
    const [a, b] = [his.lo ** 2, (his.lo + 1) ** 2];
    return [
      `${his.lo}^{2} = ${a}`,
      `${his.lo + 1}^{2} = ${b}`,
      o.ok
        ? `${a} < ${r} < ${b} \\text{ donc } ${his.lo} < \\sqrt{${r}} < ${his.lo + 1}`
        : `${r} \\text{ n’est pas entre } ${a} \\text{ et } ${b}`,
    ];
  }
  const last = o.ok ? `${G.kind === 'side' ? `\\sqrt{${r}}` : 'x'} \\approx ${hisVal(G, his)}${unitTex(n)}` : null;
  if (G.kind === 'side') return [`\\text{côté} = \\sqrt{${r}}${unitTex(n)}`, last ?? hisSquare(G, his)];
  if (G.kind === 'hyp') {
    if (o.why === 'square') return [`${n.dx}^{2} + ${n.dy}^{2} \\neq ${his.q}`];
    return [
      `x^{2} = ${n.dx}^{2} + ${n.dy}^{2} = ${n.dx ** 2} + ${n.dy ** 2} = ${r}`,
      `x = \\sqrt{${r}}`,
      last ?? hisSquare(G, his),
    ];
  }
  if (o.why === 'mode') return [`\\text{ta forme\u00a0: ${MODES[his.mode]}}`];
  if (his.mode === 0) return [`x = \\sqrt{${his.u}}`, `(\\sqrt{${his.u}})^{2} = ${his.u}`];
  return [`\\sqrt{${r}} = ${calcTex(r)}`, last ?? hisSquare(G, his)];
}

// ───────────────────────── the words ─────────────────────────
/** The formula line while he sets his handles. */
export const askTex = (G, n, his) => hisTex(G, n, his);
/** The formula line once a launch is played: what holds, or a TRUE line about HIS number — never a false equality. */
export function holdTex(G, n, o, his) {
  const r = radOf(n);
  if (o.ok) {
    if (G.kind === 'frame' || G.kind === 'side') return hisTex(G, n, his);
    if (his.mode === 0) return `x = \\sqrt{${r}}`;
    return `x = \\sqrt{${r}} \\approx ${hisVal(G, his)}${unitTex(n)}`;
  }
  if (G.kind === 'frame') return `${his.lo}^{2} = ${his.lo ** 2} \\qquad ${his.lo + 1}^{2} = ${(his.lo + 1) ** 2}`;
  if (o.why === 'square') return `${n.dx}^{2} + ${n.dy}^{2} \\neq ${his.q}`;
  if (o.why === 'mode') return `\\text{${FORMS[his.mode]}}`;
  if (G.kind === 'order' && his.mode === 0) return `(\\sqrt{${his.u}})^{2} = ${his.u}`;
  return hisSquare(G, his);
}
/** The row a launch leaves in his table: HIS answer. */
export function rowTex(G, n, o, his) {
  if (o.why === 'mode') return `\\text{${FORMS[his.mode]}}`;
  // a square that does not hold: the length was not worked out
  if (o.why === 'square') return `x^{2} = ${his.q}`;
  return hisTex(G, n, his);
}
/** What Zéro says after a launch: what HIS number is worth, never « faux », never the number he missed. */
export function runWords(S, G, n, o, his) {
  const r = radOf(n);
  const root = M(`\\sqrt{${r}}`);
  if (G.kind === 'frame') {
    const [a, b] = [his.lo ** 2, (his.lo + 1) ** 2];
    if (o.ok)
      return `${M(`${his.lo}^{2} = ${a}`)} et ${M(`${his.lo + 1}^{2} = ${b}`)}${NB}: ${M(String(r))} est entre les deux. Le côté est entre ${M(String(his.lo))} et ${M(String(his.lo + 1))}, et aucun nombre entier n’a pour carré ${M(String(r))}.`;
    if (a > r)
      return `${M(`${his.lo}^{2} = ${a}`)}${NB}: c’est déjà plus que ${M(String(r))}. Le côté n’est pas une part de l’aire${NB}: c’est le nombre dont le CARRÉ est l’aire. Cherche un entier dont le carré reste dessous.`;
    return `${M(`${his.lo + 1}^{2} = ${b}`)}${NB}: c’est encore moins que ${M(String(r))}. Le côté est plus long que ${M(String(his.lo + 1))}${NB}: cherche plus loin sur la règle.`;
  }
  if (o.why === 'square') {
    if (his.q === n.dx + n.dy)
      return `Tu as ajouté les deux longueurs. Pythagore n’ajoute pas les longueurs${NB}: il ajoute leurs CARRÉS.`;
    if (his.q === (n.dx + n.dy) ** 2)
      return `Tu as ajouté les longueurs, puis pris le carré. Pythagore prend d’abord le carré de chaque côté, puis il les ajoute.`;
    return `Le carré de la longueur cherchée est la somme des carrés des deux côtés de l’angle droit${NB}: calcule chaque carré, puis ajoute-les.`;
  }
  if (o.why === 'mode')
    return `Relis la demande${NB}: «${NB}${n.want}${NB}». Tu as donné ${FORMS[his.mode]}. C’est la question qui choisit la forme de la réponse.`;
  if (G.kind === 'order' && his.mode === 0) {
    if (o.ok)
      return `La valeur exacte s’écrit avec le symbole${NB}: ${root}, le nombre dont le carré est ${M(String(r))}. Aucun arrondi.`;
    return `Sous le symbole, on écrit le carré de la longueur${NB}: ${M(`\\sqrt{${his.u}}`)} est le nombre dont le carré est ${M(String(his.u))}. Relis le plan.`;
  }
  const mine = hisOf(G, his);
  if (o.ok) {
    const next = String(flooredOf(r, mine.p + 1) % 10);
    const exact = G.kind === 'order' ? '' : `Valeur exacte${NB}: ${root}. `;
    return `${exact}Sur la calculatrice, le chiffre ${AFTER[mine.p + 1]} est ${M(next)}${NB}: le nombre le plus proche est ${M(decTex(mine.v, mine.p))}. ${M(`\\sqrt{${r}} \\approx ${decTex(mine.v, mine.p)}`)}${n.unit ? `${NB}${n.unit}` : ''}.`;
  }
  if (o.cut)
    return `Tu as coupé l’affichage de la calculatrice. Regarde le chiffre ${AFTER[mine.p + 1]}${NB}: c’est lui qui dit de quel côté est le nombre le plus proche.`;
  return `${M(hisSquare(G, his))}${NB}: regarde la règle, ton repère n’est pas le plus proche de ${root}. Lis l’affichage de la calculatrice, chiffre après chiffre.`;
}

// ───────────────────────── the check of a place ─────────────────────────
const fail = (why) => {
  throw new Error(`root: ${why}`);
};
export function checkRoot(spec) {
  if (!spec?.goals?.length) fail('a place has goals');
  const S = { host: 'Le club sciences', ...spec };
  S.goals.forEach((G, g) => {
    if (!KINDS.includes(G.kind)) fail(`goal ${g}: kind « ${G.kind} »`);
    if (G.battery !== undefined && !isInt(G.battery, 1, 8)) fail(`goal ${g}: a battery has 1 to 8 cells`);
    if (!G.pool?.length) fail(`goal ${g}: a pool`);
    if (G.once && G.pool.length < 2) fail(`goal ${g}: a one-launch goal deals another question after a miss`);
    if (new Set(G.pool.map((n) => JSON.stringify(n))).size !== G.pool.length)
      fail(`goal ${g}: a question is dealt once`);
    G.pool.forEach((n, i) => {
      const where = `goal ${g}, question ${i}`;
      const tri = n.area === undefined;
      if (tri ? !isInt(n.dx, 1, 11) || !isInt(n.dy, 1, 11) : !isInt(n.area, 2, 143)) fail(`${where}: its lengths`);
      if (G.kind === 'hyp' ? !tri : G.kind !== 'order' && tri)
        fail(`${where}: a square for a side, a triangle for a wire`);
      const r = radOf(n);
      // the ruler shows whole numbers up to 12
      if (r >= 144) fail(`${where}: a root under 12`);
      if (G.kind !== 'hyp' && isSquare(r)) fail(`${where}: a root that does not fall on a whole number`);
      if (G.kind === 'order' && (!ASKS.includes(n.ask) || !n.want))
        fail(`${where}: what the order asks, and its words`);
    });
  });
  return S;
}
