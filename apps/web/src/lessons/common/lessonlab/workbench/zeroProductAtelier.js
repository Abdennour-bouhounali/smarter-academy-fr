/**
 * « LE PRODUIT NUL » — THE MATHEMATICS OF THE ATELIER (`tools/ZeroProductAtelier.jsx`), PURE (tested by
 * `zeroProductAtelier.test.js`). A FACTOR is [a, b]: the expression ax + b (a never 0). The atelier multiplies two
 * of them: P(x) = (ax + b)(cx + d). Everything the screen reads is computed here — the values, the zeros, the sign
 * table, the substitution written out, the « = 6 » bench, the plans of factorising — and every sentence it says.
 * The sentences DESCRIBE what is on screen: nothing here asks, judges or keeps anything.
 */
import { frTex, frText } from '../../gameworld/numberGallery/rules';
import { nTex } from '../../gameworld/numberGallery/functions';

export const NB = ' '; // U+00A0, before « : » and around « … »
const EPS = 1e-9;
const r9 = (v) => Math.round(v * 1e9) / 1e9 + 0; // + 0: never a « −0 »
const same = (u, v) => Math.abs(u - v) < EPS;

// ───────────────────────── a factor, a product ─────────────────────────

/** The value of the factor [a, b] at x. */
export const val = ([a, b], x) => r9(a * x + b);
/** The x where the factor [a, b] is 0. */
export const rootOf = ([a, b]) => r9(-b / a);
/** The product of the two factors at x: [first, second, product]. */
export function productAt(A, B, x) {
  const u = val(A, x);
  const v = val(B, x);
  return [u, v, r9(u * v)];
}
/** The x that make the product 0, sorted, each once (one when both factors vanish together). */
export function zerosOf(A, B) {
  const z = [rootOf(A), rootOf(B)].sort((p, q) => p - q);
  return same(z[0], z[1]) ? [z[0]] : z;
}
/** Which factor is 0 at x: 'none' | 'first' | 'second' | 'both'. */
export function zeroAt(A, B, x) {
  const [u, v] = productAt(A, B, x);
  if (u === 0 && v === 0) return 'both';
  if (u === 0) return 'first';
  return v === 0 ? 'second' : 'none';
}
export const signOf = (v) => (v > EPS ? 1 : v < -EPS ? -1 : 0);

/** A coefficient in TeX before a letter: 1 → '', −1 → '-', 0,5 → '0{,}5'. */
const coefTex = (a) => (a === 1 ? '' : a === -1 ? '-' : frTex(a));
/**
 * The factor [a, b] in TeX, with the letter v: « x - 3 », « 5t », « 3 - t » (a negative a after a positive b is
 * written second: a height reads « 3 - t », not « -t + 3 »).
 */
export function facTex([a, b], v = 'x') {
  const ax = `${coefTex(a)}${v}`;
  if (b === 0) return ax;
  if (a < 0 && b > 0) return `${frTex(b)} - ${coefTex(-a)}${v}`;
  return `${ax} ${b < 0 ? '-' : '+'} ${frTex(Math.abs(b))}`;
}
const isMono = ([, b]) => b === 0;
/** The product in TeX: « (x - 3)(x + 2) », « 5t(3 - t) », « 2x \times 3x ». */
export function prodTex(A, B, v = 'x') {
  if (isMono(A) && isMono(B)) return `${facTex(A, v)} \\times ${facTex(B, v)}`;
  if (isMono(A)) return `${facTex(A, v)}(${facTex(B, v)})`;
  if (isMono(B)) return `${facTex(B, v)}(${facTex(A, v)})`;
  return `(${facTex(A, v)})(${facTex(B, v)})`;
}
/** A number where a letter stood: in parentheses when it is negative. */
export const pTex = (x) => (x < 0 ? `(${nTex(x)})` : nTex(x));
/** The factor [a, b] with x put in the place of its letter: « 2 \times 4 - 8 », « 3 - 1{,}5 », « (-2) + 3 ». */
export function subTex([a, b], x) {
  const ax = a === 1 ? pTex(x) : a === -1 ? `-${pTex(x)}` : `${frTex(a)} \\times ${pTex(x)}`;
  if (b === 0) return ax;
  if (a < 0 && b > 0) return `${frTex(b)} - ${a === -1 ? pTex(x) : `${frTex(-a)} \\times ${pTex(x)}`}`;
  return `${ax} ${b < 0 ? '-' : '+'} ${frTex(Math.abs(b))}`;
}
/** The computation at x, written out: « (2 \times 4 - 8)(4 + 3) = \boxed{0} \times 7 = 0 ». A zero factor is boxed. */
export function stepsTex(A, B, x) {
  const [u, v, p] = productAt(A, B, x);
  const box = (w) => (w === 0 ? '\\boxed{0}' : pTex(w));
  return `(${subTex(A, x)})(${subTex(B, x)}) = ${box(u)} \\times ${box(v)} = ${nTex(p)}`;
}

// ───────────────────────── money ─────────────────────────

/** Euros in TeX: cents kept (« 7{,}50 »), thousands grouped. */
export function eurTex(v) {
  const c = Math.round(Math.abs(v) * 100);
  const whole = frTex(Math.floor(c / 100));
  const cents = c % 100;
  return `${v < 0 ? '-' : ''}${whole}${cents ? `{,}${String(cents).padStart(2, '0')}` : ''}`;
}

// ───────────────────────── the situations ─────────────────────────

const m = (v) => `$${nTex(v)}$${NB}m`;
const s = (v) => `$${nTex(v)}$${NB}s`;
const e = (v) => `$${eurTex(v)}$${NB}€`;
/**
 * The wall. Each: { id, xName (what the slider moves), name, line, v (its letter), fn (the product's name), A, B, range [lo, hi, step], x0,
 * say(x, p, u, w) the sentence of real life (u, w: the two factors). All TRUE in France today, g ≈ 10 m/s²:
 *   kick      a ball kicked straight up at 15 m/s: h = 15t − 5t² = 5t(3 − t) m — back on the ground after 3 s
 *   diver     a dive from the 3 m board, springing up at 4 m/s: height ABOVE the board h = t(4 − 5t)
 *   fountain  the arc of a water jet of a play area, 4 m long, 2 m high: h = 0,5x(4 − x)
 *   juice     juice at the school fair, 1 € of fruit a glass, 80 − 20p glasses sold at p €: (p − 1)(80 − 20p) €
 *   rope      a 20 m rope laid as a rectangle on the playground: sides x and 10 − x, area x(10 − x) m²
 *   skate     the hollow of a half-pipe 6 m wide, 2,25 m deep: y = 0,25x(x − 6) m (below the deck: negative)
 *   bridge    a footbridge's arch, feet 30 m apart, 9 m high: h = 0,04x(30 − x)
 *   rocket    a water rocket launched at 30 m/s: h = 5t(6 − t), 45 m high at most
 *   trampoline  a bounce at 5 m/s: h = 5t(1 − t), 1,25 m at most
 *   game      a platform game's jump, 30 images (half a second at 60 images per second): h = n(30 − n) pixels
 *   sheet     a spreadsheet: A1 = x − 4, B1 = 2x + 1, C1 = A1 × B1
 */
export const SITUATIONS = [
  {
    id: 'free',
    xName: 'le nombre',
    name: 'À moi',
    line: 'Tes deux facteurs',
    v: 'x',
    fn: 'f',
    A: [1, -3],
    B: [1, 2],
    range: [-6, 6, 0.5],
    x0: 1,
    say: null,
  },
  {
    id: 'kick',
    xName: 'le temps, en secondes',
    name: 'La chandelle',
    line: 'Hugo tape le ballon vers le ciel',
    v: 't',
    fn: 'h',
    A: [5, 0],
    B: [-1, 3],
    range: [-0.5, 3.5, 0.1],
    x0: 1,
    say: (t, p) =>
      t < 0
        ? `Avant le coup de pied, le calcul ne raconte rien du ballon.`
        : t === 0
          ? `Hugo frappe${NB}: le ballon quitte le sol.`
          : t < 3
            ? `Au bout de ${s(t)}, le ballon est à ${m(p)} de haut.`
            : t === 3
              ? `Au bout de ${s(3)}, le ballon retombe au sol.`
              : `Après ${s(3)}, le calcul donne une hauteur négative${NB}: le ballon est déjà par terre.`,
  },
  {
    id: 'diver',
    xName: 'le temps, en secondes',
    name: 'Le plongeon',
    line: 'Inès saute du plongeoir de 3 m',
    v: 't',
    fn: 'h',
    A: [1, 0],
    B: [-5, 4],
    range: [0, 1.2, 0.1],
    x0: 0.4,
    say: (t, p) =>
      t === 0
        ? `Inès quitte le plongeoir.`
        : p > 0
          ? `Au bout de ${s(t)}, Inès est ${m(p)} au-dessus du plongeoir.`
          : p === 0
            ? `Au bout de ${s(t)}, Inès repasse au niveau du plongeoir.`
            : `Au bout de ${s(t)}, Inès est ${m(-p)} sous le plongeoir, et file vers l’eau.`,
  },
  {
    id: 'fountain',
    xName: 'la distance à la buse, en mètres',
    name: 'Le jet d’eau',
    line: 'Un jet de l’aire de jeux',
    v: 'x',
    fn: 'h',
    A: [0.5, 0],
    B: [-1, 4],
    range: [0, 4.5, 0.1],
    x0: 1,
    say: (x, p) =>
      x === 0
        ? `L’eau sort du sol, au pied du jet.`
        : p > 0
          ? `À ${m(x)} de la buse, l’eau passe à ${m(p)} de haut.`
          : p === 0
            ? `À ${m(4)} de la buse, l’eau retombe sur le sol.`
            : `Plus loin que ${m(4)}, l’eau est déjà retombée${NB}: le calcul n’a plus de sens.`,
  },
  {
    id: 'juice',
    xName: 'le prix du verre, en euros',
    name: 'Le stand de jus',
    line: 'Le bénéfice de Léa selon le prix',
    v: 'p',
    fn: 'B',
    A: [1, -1],
    B: [-20, 80],
    range: [0, 5, 0.1],
    x0: 2,
    say: (p, b, u, w) =>
      p < 1
        ? `À ${e(p)} le verre, chaque verre coûte plus qu’il ne rapporte${NB}: Léa perd ${e(-b)}.`
        : p === 1
          ? `À ${e(1)}, le prix couvre juste le coût des fruits${NB}: bénéfice nul.`
          : p < 4
            ? `À ${e(p)} le verre, Léa en vend $${nTex(w)}$ et gagne ${e(u)} sur chacun${NB}: ${e(b)} de bénéfice.`
            : p === 4
              ? `À ${e(4)}, plus personne n’achète${NB}: bénéfice nul.`
              : `Au-dessus de ${e(4)}, le calcul compte des verres négatifs${NB}: il n’a plus de sens.`,
  },
  {
    id: 'rope',
    xName: 'un côté, en mètres',
    name: 'La corde de 20 m',
    line: 'Jade et Lucas tracent un rectangle',
    v: 'x',
    fn: 'S',
    A: [1, 0],
    B: [-1, 10],
    range: [0, 10, 0.5],
    x0: 3,
    say: (x, p, u, w) =>
      p === 0
        ? `Le rectangle est aplati${NB}: un côté mesure $0$${NB}m, son aire vaut $0$${NB}m².`
        : `Un rectangle de ${m(u)} sur ${m(w)}${NB}: $${nTex(p)}$${NB}m² au sol.`,
  },
  {
    id: 'skate',
    xName: 'la distance au bord, en mètres',
    name: 'Le half-pipe',
    line: 'Le creux de la rampe de Yanis',
    v: 'x',
    fn: 'y',
    A: [0.25, 0],
    B: [1, -6],
    range: [0, 6, 0.1],
    x0: 1,
    say: (x, p) =>
      p === 0
        ? `Yanis est sur une plateforme, au niveau $0$.`
        : `À ${m(x)} du bord, la rampe est ${m(-p)} sous la plateforme.`,
  },
  {
    id: 'bridge',
    xName: 'la distance au pied, en mètres',
    name: 'L’arche du pont',
    line: 'Une passerelle sur la rivière',
    v: 'x',
    fn: 'h',
    A: [0.04, 0],
    B: [-1, 30],
    range: [0, 30, 1],
    x0: 10,
    say: (x, p) =>
      p === 0 ? `Ici, l’arche touche le sol${NB}: c’est un de ses pieds.` : `À ${m(x)} du pied, l’arche est à ${m(p)}.`,
  },
  {
    id: 'rocket',
    xName: 'le temps, en secondes',
    name: 'La fusée à eau',
    line: 'Nathan la lance au club de sciences',
    v: 't',
    fn: 'h',
    A: [5, 0],
    B: [-1, 6],
    range: [0, 6.5, 0.1],
    x0: 2,
    say: (t, p) =>
      t === 0
        ? `La fusée décolle.`
        : p > 0
          ? `Au bout de ${s(t)}, la fusée est à ${m(p)} de haut.`
          : p === 0
            ? `Au bout de ${s(t)}, la fusée retouche le sol.`
            : `Après ${s(6)}, la fusée est déjà posée${NB}: le calcul n’a plus de sens.`,
  },
  {
    id: 'trampoline',
    xName: 'le temps, en secondes',
    name: 'Le trampoline',
    line: 'Chloé rebondit',
    v: 't',
    fn: 'h',
    A: [5, 0],
    B: [-1, 1],
    range: [0, 1.2, 0.05],
    x0: 0.5,
    say: (t, p) =>
      t === 0
        ? `Chloé quitte la toile.`
        : p > 0
          ? `Au bout de ${s(t)}, Chloé est ${m(p)} au-dessus de la toile.`
          : p === 0
            ? `Au bout de ${s(t)}, Chloé retombe sur la toile.`
            : `Après ${s(1)}, la toile l’a déjà renvoyée${NB}: le calcul n’a plus de sens.`,
  },
  {
    id: 'game',
    xName: 'le numéro de l’image',
    name: 'Le saut du héros',
    line: 'Un jeu de plateformes, image par image',
    v: 'n',
    fn: 'h',
    A: [1, 0],
    B: [-1, 30],
    range: [0, 32, 1],
    x0: 10,
    say: (n, p) =>
      n === 0
        ? `Image $0$${NB}: le héros décolle.`
        : p > 0
          ? `Image $${nTex(n)}$${NB}: le héros est à $${nTex(p)}$ pixels du sol.`
          : p === 0
            ? `Image $30$${NB}: il retouche le sol, une demi-seconde après le saut.`
            : `Après l’image $30$, le héros est déjà posé${NB}: le calcul n’a plus de sens.`,
  },
  {
    id: 'sheet',
    xName: 'le nombre tapé',
    name: 'Le tableur',
    line: 'C1 multiplie A1 par B1',
    v: 'x',
    fn: 'f',
    A: [1, -4],
    B: [2, 1],
    range: [-3, 6, 0.5],
    x0: 1,
    say: (x, p, u, w) =>
      p === 0
        ? `Une cellule affiche $0$${NB}: C1 affiche $0$ aussi.`
        : `A1 affiche $${nTex(u)}$, B1 affiche $${nTex(w)}$${NB}: C1 affiche $${nTex(p)}$.`,
  },
];
export const situationOf = (id) => SITUATIONS.find((x) => x.id === id) ?? SITUATIONS[0];

// ───────────────────────── the line of x ─────────────────────────

/** The slider's range: the situation's, widened so that both zeros stand inside with a margin. */
export function rangeFor([lo, hi, step], zeros) {
  const pad = Math.max(step * 4, 1);
  const zl = Math.min(...zeros);
  const zh = Math.max(...zeros);
  return [
    zl < lo ? Math.floor((zl - pad) / step) * step : lo,
    zh > hi ? Math.ceil((zh + pad) / step) * step : hi,
    step,
  ].map(r9);
}
const clampTo = (x, [lo, hi]) => Math.min(hi, Math.max(lo, x));
/** Where a dragged value lands: on the grid of the step, or on a zero when one is within half a step. */
export function snapX(v, range, zeros) {
  const [lo, , step] = range;
  const z = zeros.find((q) => Math.abs(q - v) <= step / 2 + EPS);
  if (z != null) return clampTo(z, range);
  return clampTo(r9(lo + Math.round((v - lo) / step) * step), range);
}
/** One step of the stepper, never jumping over a zero: from 0 with a step of 0,5, (3x − 1) stops at 1/3 first. */
export function nudge(x, dir, range, zeros) {
  const [lo, , step] = range;
  const grid = r9(lo + (dir > 0 ? Math.floor((x - lo) / step + EPS) + 1 : Math.ceil((x - lo) / step - EPS) - 1) * step);
  const between = zeros.filter((z) => (dir > 0 ? z > x + EPS && z < grid - EPS : z < x - EPS && z > grid + EPS));
  const next = between.length ? (dir > 0 ? Math.min(...between) : Math.max(...between)) : grid;
  return clampTo(next, range);
}
/** A sweep from `from` to the end of the range: about `n` points of the grid, and every zero on the way. */
export function sweepPath(range, zeros, from = range[0], n = 48) {
  const [, hi, step] = range;
  const k = Math.max(1, Math.round((hi - from) / step / n));
  const pts = [];
  for (let x = from; x <= hi + EPS; x = r9(x + k * step)) pts.push(r9(x));
  if (!same(pts.at(-1), hi)) pts.push(hi);
  for (const z of zeros) if (z > from && z < hi && !pts.some((p) => same(p, z))) pts.push(z);
  return pts.sort((p, q) => p - q);
}
/** A value of x as the root's attribute reads it. */
export const xAttr = (x) => String(r9(Math.round(x * 1e6) / 1e6));

// ───────────────────────── the sign table ─────────────────────────

/**
 * The table of signs over the range: cols, alternately an interval and a zero, each with the sign of the first
 * factor, the second and the product ({ kind: 'gap', lo, hi, a, b, p } | { kind: 'zero', x, a, b, p }).
 */
export function signTable(A, B, range) {
  const [lo, hi] = range;
  const zeros = zerosOf(A, B).filter((z) => z >= lo - EPS && z <= hi + EPS);
  const pts = [lo, ...zeros, hi].filter((x, i, all) => i === 0 || !same(x, all[i - 1]));
  const cols = [];
  pts.forEach((x, i) => {
    if (zeros.some((z) => same(z, x))) {
      const [u, v] = productAt(A, B, x);
      cols.push({ kind: 'zero', x, a: signOf(u), b: signOf(v), p: 0 });
    }
    if (i === pts.length - 1) return;
    const [u, v, p] = productAt(A, B, (x + pts[i + 1]) / 2);
    cols.push({ kind: 'gap', lo: x, hi: pts[i + 1], a: signOf(u), b: signOf(v), p: signOf(p) });
  });
  return cols;
}
/** The column x stands in. */
export function colOf(cols, x) {
  const z = cols.findIndex((c) => c.kind === 'zero' && same(c.x, x));
  if (z >= 0) return z;
  const g = cols.findIndex((c) => c.kind === 'gap' && x >= c.lo - EPS && x <= c.hi + EPS);
  return g >= 0 ? g : x < cols[0].lo ? 0 : cols.length - 1;
}
/** The columns met by an x that went from the start of the range to `x`. */
export const colsUpTo = (cols, x) => Array.from({ length: colOf(cols, x) + 1 }, (_, i) => i);
export const SIGN = { 1: '+', '-1': '-', 0: '0' };

// ───────────────────────── the curve ─────────────────────────

/** Nice graduations from lo to hi: about `n` of them, on 1, 2 or 5 times a power of ten. */
export function ticksOf(lo, hi, n = 6) {
  const raw = (hi - lo) / n || 1;
  const p = 10 ** Math.floor(Math.log10(raw));
  const unit = [1, 2, 5, 10].map((k) => k * p).find((k) => k >= raw) ?? 10 * p;
  const out = [];
  for (let t = Math.ceil(lo / unit - EPS) * unit; t <= hi + EPS; t += unit) out.push(r9(t));
  return { unit, ticks: out };
}
/** The vertical window of the curve: the product over the range, with 0 always in view. */
export function yWindow(A, B, range) {
  const [lo, hi] = range;
  let ymin = 0;
  let ymax = 0;
  for (let i = 0; i <= 80; i += 1) {
    const p = productAt(A, B, lo + ((hi - lo) * i) / 80)[2];
    ymin = Math.min(ymin, p);
    ymax = Math.max(ymax, p);
  }
  const pad = (ymax - ymin) * 0.12 || 1;
  return [r9(ymin - (ymin < 0 ? pad : pad / 3)), r9(ymax + (ymax > 0 ? pad : pad / 3))];
}
/** The largest |value| of each factor over the range (the gauges' and the rectangle's scale). */
export function factorMax(A, B, range) {
  const ends = [range[0], range[1]];
  return [Math.max(1, ...ends.map((x) => Math.abs(val(A, x)))), Math.max(1, ...ends.map((x) => Math.abs(val(B, x))))];
}

/** A graduation in plain text (the axes only): a French comma, thousands grouped by a thin no-break space. */
export function tickText(t) {
  const [a, b] = frText(t).split(',');
  return `${a.replace(/\B(?=(\d{3})+$)/g, ' ')}${b ? `,${b}` : ''}`;
}

// ───────────────────────── the state of the atelier ─────────────────────────

/** What a state of the atelier works with: its situation, its two factors, their zeros, the range, the sign table. */
export function factorsOf(st) {
  const sit = situationOf(st.sit);
  const A = st.A ?? sit.A;
  const B = st.B ?? sit.B;
  const zeros = zerosOf(A, B);
  const range = rangeFor(sit.range, zeros);
  return { sit, A, B, zeros, range, table: signTable(A, B, range) };
}
/** x moves to v: the column it enters joins the table's seen columns, a zero it lands on joins the zeros met. */
export function moveTo(st, v) {
  const { table, zeros } = factorsOf(st);
  const seen = st.seen ?? colsUpTo(table, st.x);
  const col = colOf(table, v);
  return {
    ...st,
    x: v,
    seen: seen.includes(col) ? seen : [...seen, col].sort((p, q) => p - q),
    found: zeros.some((z) => same(z, v)) ? addFound(st.found, v) : st.found,
  };
}
/**
 * His change of a coefficient (`which` 'A' | 'B', `key` 'a' | 'b', `d` ±1): the atelier becomes « À moi » with these
 * two factors, x kept inside the new range, the table, the zeros met and the tries started again.
 */
export function editFactors(st, which, key, d) {
  const { A, B, sit } = factorsOf(st);
  const f = which === 'A' ? A : B;
  const b = r9(f[1] + d);
  const next =
    key === 'a' ? [ladderStep(f[0], d), f[1]] : [f[0], Math.abs(f[1]) <= 9 ? Math.min(9, Math.max(-9, b)) : b];
  const A2 = which === 'A' ? next : A;
  const B2 = which === 'B' ? next : B;
  const range = rangeFor(situationOf('free').range, zerosOf(A2, B2));
  const x = clampTo(sit.id === 'free' ? st.x : 1, range);
  return { sit: 'free', A: A2, B: B2, x, seen: null, found: [], tries: null };
}

// ───────────────────────── the factor editor (« À moi ») ─────────────────────────

export const A_LADDER = [-5, -4, -3, -2, -1, -0.5, 0.5, 1, 2, 3, 4, 5];
/** The next coefficient of the ladder (never 0), from any coefficient a situation had. */
export function ladderStep(a, d) {
  const i = A_LADDER.findIndex((q) => q >= a - EPS);
  const at = i < 0 ? A_LADDER.length - 1 : same(A_LADDER[i], a) ? i : d > 0 ? i - 1 : i;
  return A_LADDER[Math.min(A_LADDER.length - 1, Math.max(0, at + d))];
}

// ───────────────────────── the words of what is on screen ─────────────────────────

const ENDINGS = { first: 'Le premier facteur', second: 'Le second facteur' };
/** What the gauges show at x, in two or three sentences. */
export function factorWords(A, B, x, v = 'x') {
  const [u, w, p] = productAt(A, B, x);
  const at = `Pour $${v} = ${nTex(x)}$`;
  const z = zeroAt(A, B, x);
  if (z === 'both') return [`${at}, les deux facteurs valent $0$ en même temps${NB}: le produit vaut $0$.`];
  if (z !== 'none') {
    const other = z === 'first' ? w : u;
    return [
      `${at}, ${ENDINGS[z].toLowerCase()} vaut $0$.`,
      `Le produit vaut $0$, et l’autre facteur vaut pourtant $${nTex(other)}$${NB}: un seul $0$ suffit.`,
    ];
  }
  const sg =
    u > 0 && w > 0
      ? `Les deux facteurs sont positifs${NB}: le produit est positif.`
      : u < 0 && w < 0
        ? `Les deux facteurs sont négatifs${NB}: le produit est positif.`
        : `Les facteurs sont de signes contraires${NB}: le produit est négatif.`;
  return [`${at}, aucun facteur ne vaut $0$${NB}: le produit vaut $${nTex(p)}$, pas $0$.`, sg];
}
/** The sentence of the sign table at x. */
export function signWords(col) {
  if (col.kind === 'zero') return `En $${nTex(col.x)}$, un facteur vaut $0$${NB}: le produit aussi.`;
  const w = (n) => (n > 0 ? 'positif' : 'négatif');
  return `Entre $${nTex(col.lo)}$ et $${nTex(col.hi)}$, le premier facteur est ${w(col.a)}, le second ${w(col.b)}${NB}: le produit est ${w(col.p)}.`;
}

// ───────────────────────── « = 6 ? » ─────────────────────────

/** Six pairs of numbers whose product is k: for 0, each has a 0; for any other k, none needs one. */
export function pairsFor(k) {
  if (k === 0)
    return [
      [0, 7],
      [-3, 0],
      [0, 0],
      [2.5, 0],
      [0, -1],
      [12, 0],
    ];
  const out = [];
  for (const a of [1, 2, 3, 4, -1, -2, 0.5, 5, 8, 10, -4, -5]) {
    const b = r9(k / a);
    if (same(b * 100, Math.round(b * 100)) && !out.some(([p, q]) => same(p, a) && same(q, b))) out.push([a, b]);
    if (out.length === 6) break;
  }
  return out;
}
/** The solutions of (ax + b)(cx + d) = k, rounded to the hundredth, sorted (the curve meets the line y = k). */
export function solveFor(A, B, k) {
  const [a, b] = A;
  const [c, d] = B;
  const qa = a * c;
  const qb = a * d + b * c;
  const qc = b * d - k;
  const disc = r9(qb * qb - 4 * qa * qc);
  if (disc < 0) return [];
  const r = Math.sqrt(disc);
  const xs = [(-qb - r) / (2 * qa), (-qb + r) / (2 * qa)].map(r9).sort((p, q) => p - q);
  return same(xs[0], xs[1]) ? [xs[0]] : xs;
}
/**
 * The « trick » tried on (ax + b)(cx + d) = k: each factor set equal to k. Returns the two x it gives and, for each,
 * the product it really makes — k only when k is 0 (or by chance).
 */
export function trickOf(A, B, k) {
  const tries = [
    [A, r9((k - A[1]) / A[0])],
    [B, r9((k - B[1]) / B[0])],
  ].map(([, x]) => ({ x, p: productAt(A, B, x)[2] }));
  return { tries, works: tries.every((t) => same(t.p, k)) };
}
/** « x = 4 », or « x \approx 3{,}37 » when the value is not a hundredth. */
export function eqTex(v, x) {
  const h = Math.round(x * 100) / 100;
  return same(x, h) ? `${v} = ${nTex(x)}` : `${v} \\approx ${nTex(h)}`;
}
/** What the « = k » bench shows, in words. */
export function sixWords(A, B, k, v = 'x') {
  const t = trickOf(A, B, k);
  const real = solveFor(A, B, k);
  const out = [];
  if (k === 0) {
    out.push(`Pour faire $0$, chaque paire a un facteur égal à $0$.`);
    out.push(`Chaque facteur égal à $0$ donne une solution${NB}: le produit vaut bien $0$.`);
  } else {
    out.push(`Pour faire $${nTex(k)}$, aucun facteur n’est obligé de valoir $${nTex(k)}$, ni $0$.`);
    const miss = t.tries.filter((q) => !same(q.p, k));
    out.push(
      miss.length
        ? `Chaque facteur égal à $${nTex(k)}$${NB}: le produit vaut alors ${miss.map((q) => `$${nTex(q.p)}$`).join(' et ')}, pas $${nTex(k)}$.`
        : `Ici, par hasard, chaque facteur égal à $${nTex(k)}$ donne bien $${nTex(k)}$.`,
    );
  }
  out.push(
    real.length
      ? `Sur la courbe, le produit vaut $${nTex(k)}$ pour ${real.map((x) => `$${eqTex(v, x)}$`).join(' et ')}.`
      : `La courbe ne passe jamais par $${nTex(k)}$${NB}: aucun nombre ne donne ce produit.`,
  );
  return out;
}

// ───────────────────────── factorising first ─────────────────────────

/**
 * The equations to factorise. Each: { id, name, line, kind, ... }
 *   kind 'common'   x² + qx = 0, written `moved` as x² = −qx when the x-term stands on the other side
 *   kind 'squares'  (sx)² − r² = 0, written `moved` as s²x² = r²
 * « À moi » (`id: 'f-moi'`) is built from his kind and his k by `exprOf`.
 */
export const EXPRS = [
  { id: 'f-moi', name: 'À moi', line: 'Ton équation' },
  { id: 'f-5x', name: 'Un facteur commun', line: 'x² − 5x = 0', kind: 'common', q: -5 },
  { id: 'f-9', name: 'Deux carrés', line: 'x² − 9 = 0', kind: 'squares', s: 1, r: 3 },
  { id: 'f-7x', name: 'Le piège du x', line: 'x² = 7x', kind: 'common', q: -7, moved: true },
  { id: 'f-25', name: 'Deux carrés, encore', line: '4x² − 25 = 0', kind: 'squares', s: 2, r: 5 },
  { id: 'f-6x', name: 'Avec un plus', line: 'x² + 6x = 0', kind: 'common', q: 6 },
  { id: 'f-16', name: 'Le piège du carré', line: 'x² = 16', kind: 'squares', s: 1, r: 4, moved: true },
  { id: 'f-36', name: 'Un carré à trouver', line: '9x² − 36 = 0', kind: 'squares', s: 3, r: 6 },
];
export const FKINDS = [
  { id: 'common', label: 'x² − kx' },
  { id: 'squares', label: 'x² − k²' },
];
/** The equation of an id; « À moi »: x² − kx = 0 or x² − k² = 0 with his k. */
export function exprOf(id, fkind = 'common', fk = 4) {
  const e = EXPRS.find((x) => x.id === id) ?? EXPRS[1];
  if (e.id !== 'f-moi') return e;
  return fkind === 'squares' ? { ...e, kind: 'squares', s: 1, r: fk } : { ...e, kind: 'common', q: -fk };
}
const sq = (s) => (s === 1 ? 'x' : `${s}x`);
/**
 * The plan of an equation: `start` (as written), `steps` (the chain, one TeX line each), `zeros`, the two factors
 * [[a, b], [c, d]] and `trap`: the shortcut that loses a solution, when the equation is written in its trap form.
 */
export function planOf(e) {
  if (e.kind === 'common') {
    const k = -e.q; // x² − kx: k > 0 when the x-term is subtracted
    const xk = facTex([1, -k]);
    const sum = `x^2 ${k > 0 ? '-' : '+'} ${frTex(Math.abs(k))}x`;
    const start = e.moved ? `x^2 = ${frTex(k)}x` : `${sum} = 0`;
    const steps = [
      start,
      ...(e.moved ? [`${sum} = 0`] : []),
      `x \\times x ${k > 0 ? '-' : '+'} ${frTex(Math.abs(k))} \\times x = 0`,
      `x(${xk}) = 0`,
      `x = 0 \\text{ ou } ${xk} = 0`,
      `x = 0 \\text{ ou } x = ${frTex(k)}`,
    ];
    return {
      start,
      steps,
      notes: [
        'L’équation, telle qu’elle est écrite.',
        ...(e.moved ? [`Tout passe dans le membre de gauche${NB}: celui de droite vaut $0$.`] : []),
        'Chaque terme contient le facteur $x$.',
        `$x$ est mis en facteur${NB}: un produit égal à $0$.`,
        `Un produit nul${NB}: l’un de ses facteurs vaut $0$.`,
        'Les deux solutions.',
      ],
      zeros: [0, k].sort((p, q) => p - q),
      factors: [
        [1, 0],
        [1, -k],
      ],
      trap: e.moved
        ? {
            tex: `x^2 = ${frTex(k)}x \\;\\Rightarrow\\; x = ${frTex(k)}`,
            words: `Diviser par $x$ donne seulement $${frTex(k)}$. Mais pour $x = 0$${NB}: $0^2 = ${frTex(k)} \\times 0$, c’est vrai aussi. La division a fait perdre la solution $0$.`,
          }
        : null,
    };
  }
  const { s, r } = e;
  const big = s === 1 ? 'x^2' : `${s * s}x^2`;
  const start = e.moved ? `${big} = ${frTex(r * r)}` : `${big} - ${frTex(r * r)} = 0`;
  const plus = `${sq(s)} + ${frTex(r)}`;
  const minus = `${sq(s)} - ${frTex(r)}`;
  const root = r9(r / s);
  const solve =
    s === 1 ? `x = ${frTex(-r)} \\text{ ou } x = ${frTex(r)}` : `x = ${nTex(-root)} \\text{ ou } x = ${nTex(root)}`;
  return {
    start,
    steps: [
      start,
      ...(e.moved ? [`${big} - ${frTex(r * r)} = 0`] : []),
      `${s === 1 ? 'x' : `(${s}x)`}^2 - ${frTex(r)}^2 = 0`,
      `(${plus})(${minus}) = 0`,
      `${plus} = 0 \\text{ ou } ${minus} = 0`,
      solve,
    ],
    notes: [
      'L’équation, telle qu’elle est écrite.',
      ...(e.moved ? [`Tout passe dans le membre de gauche${NB}: celui de droite vaut $0$.`] : []),
      'Deux carrés, l’un moins l’autre.',
      `$a^2 - b^2 = (a + b)(a - b)$${NB}: un produit égal à $0$.`,
      `Un produit nul${NB}: l’un de ses facteurs vaut $0$.`,
      'Les deux solutions.',
    ],
    zeros: [-root, root],
    factors: [
      [s, r],
      [s, -r],
    ],
    trap: e.moved
      ? {
          tex: `x^2 = ${frTex(r * r)} \\;\\Rightarrow\\; x = ${frTex(r)}`,
          words: `Ne garder que $${frTex(r)}$ oublie l’autre nombre${NB}: $(${frTex(-r)})^2 = ${frTex(r * r)}$ aussi. L’équation a deux solutions.`,
        }
      : null,
  };
}
/**
 * What the tiles show for x (a length, x ≥ 0): `before` (the square and what is added or taken), `after` (the
 * rectangle of the factorised form, its two sides and its signed area), and the sentence.
 */
export function tilesAt(e, x) {
  const plan = planOf(e);
  const [F, G] = plan.factors;
  const u = val(F, x);
  const w = val(G, x);
  const area = r9(u * w);
  let words;
  if (e.kind === 'common') {
    const k = -e.q;
    words = `Pour $x = ${nTex(x)}$${NB}: le carré fait $${nTex(r9(x * x))}$, ${k > 0 ? 'on enlève' : 'on ajoute'} $${nTex(r9(Math.abs(k) * x))}$${NB}: il reste $${nTex(area)}$, l’aire du rectangle de côtés $${nTex(u)}$ et $${pTex(w)}$.`;
  } else {
    words = `Pour $x = ${nTex(x)}$${NB}: le grand carré fait $${nTex(r9(e.s * e.s * x * x))}$, on enlève le petit, $${nTex(e.r * e.r)}$${NB}: il reste $${nTex(area)}$, l’aire du rectangle de côtés $${nTex(u)}$ et $${pTex(w)}$.`;
  }
  const z = plan.zeros.find((q) => same(q, x));
  return {
    sides: [u, w],
    area,
    zero: z != null,
    words: z != null ? `${words} Un côté vaut $0$${NB}: le rectangle s’aplatit.` : words,
  };
}

// ───────────────────────── checking by substitution ─────────────────────────

/** One try: x put in the place of the letter, the computation written out, and whether it makes 0. */
export function tryOf(A, B, x) {
  const p = productAt(A, B, x)[2];
  return { x, tex: stepsTex(A, B, x), p, zero: p === 0 };
}
/** The numbers offered to try: the two zeros, their opposites (the sign copied), 0 and 1, sorted, each once. */
export function candidatesOf(A, B) {
  const z = zerosOf(A, B);
  const all = [...z, ...z.map((q) => r9(-q)), 0, 1];
  return [...new Set(all.map((q) => r9(q)))].sort((p, q) => p - q).slice(0, 7);
}
/** The history of tries: the newest first, each number once, five at most. */
export const addTry = (list, x) => [x, ...list.filter((q) => !same(q, x))].slice(0, 5);
/** The zeros met while moving x: each once, sorted. */
export const addFound = (list, x) => (list.some((q) => same(q, x)) ? list : [...list, x].sort((p, q) => p - q));
