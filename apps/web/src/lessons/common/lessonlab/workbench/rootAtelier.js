/**
 * « LE CARRÉ ET SA RACINE » — the PURE part of the atelier `root-ruler` of « Mon labo » (`tools/RootAtelier.jsx`;
 * tested by `rootAtelier.test.js`). Its lesson (`tools.js`): the square root of a positive number is the SIDE
 * of a square of that area; perfect squares up to 144; framing a root between two integers, then closer; a root in a real
 * problem (often with Pythagoras); what a calculator shows is an approximation.
 * The number formats are the world's (`gameworld/grandZoom/rules.js` › `frTex`, `frText`): imported, never rewritten.
 * Every exact comparison is done on INTEGERS (an area is kept in hundredths, `areaH`), so that a frame never lies.
 */
import { frTex, frText } from '../../gameworld/grandZoom/rules';

export const SIDE_MAX = 12;
export const AREA_MAX = SIDE_MAX * SIDE_MAX;
export const ZOOM_MAX = 3;
export const SNAIL_MAX = 16;
export const VIEWS = ['square', 'ruler', 'tiles', 'life', 'snail', 'tests', 'calc'];
export const ZOOM_NAMES = ['à l’unité', 'au dixième', 'au centième', 'au millième'];

const round = (x, d = 0) => Math.round(x * 10 ** d) / 10 ** d;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const intIn = (v, lo, hi, first) => (Number.isFinite(v) ? clamp(Math.round(v), lo, hi) : first);
const range = (n) => Array.from({ length: n }, (_, i) => i);

/** A number in TeX rounded to `d` decimals (zeros at the end dropped), and the sign that goes before it. */
export const numTex = (x, d = 2) => frTex(round(x, d));
export const relTex = (x, d = 2) => (Math.abs(x - round(x, d)) < 1e-9 ? '=' : '\\approx');

/** The whole part of √N, N a whole number (exact, whatever the float says). */
export function isqrt(N) {
  let r = Math.floor(Math.sqrt(N));
  while (r * r > N) r -= 1;
  while ((r + 1) * (r + 1) <= N) r += 1;
  return r;
}
export const isPerfect = (n) => Number.isInteger(n) && n >= 0 && isqrt(n) ** 2 === n;

/** k ÷ 10^z written with exactly z decimals: (707, 2) → « 7{,}07 » in TeX, « 7,07 » as a graduation. */
export function fixedTex(k, z) {
  if (!z) return frTex(k);
  const s = String(k).padStart(z + 1, '0');
  return `${frTex(Number(s.slice(0, -z)))}{,}${s.slice(-z)}`;
}
export function fixedText(k, z) {
  if (!z) return String(k);
  const s = String(k).padStart(z + 1, '0');
  return `${s.slice(0, -z)},${s.slice(-z)}`;
}

// ───────────────────────── the square he pulls ─────────────────────────

/**
 * The square: a side chosen in tenths (`mode` side) or an AREA chosen among whole numbers (`mode` area).
 * Returns { side, area, areaH (the area in hundredths, an integer), n (the whole part of the side), whole (the side is a
 * whole number: a perfect square), strip (what is left once the n × n full cells are counted) }.
 */
export function squareOf(mode, tenths, area) {
  const areaH = mode === 'side' ? tenths * tenths : area * 100;
  const side = mode === 'side' ? tenths / 10 : Math.sqrt(area);
  const n = isqrt(Math.floor(areaH / 100));
  return { side, area: areaH / 100, areaH, n, whole: n * n * 100 === areaH, strip: round(areaH / 100 - n * n, 2) };
}
/** The area in TeX (« 50 », « 53{,}29 »). */
export const areaTex = (areaH) => frTex(areaH / 100);

// ───────────────────────── the double ruler that zooms ─────────────────────────

/** ⌊√A × 10^z⌋ for A = areaH ÷ 100, exact. */
const scaledFloor = (areaH, z) => (z === 0 ? isqrt(Math.floor(areaH / 100)) : isqrt(areaH * 10 ** (2 * z - 2)));
/** Is √A written with z decimals exactly (k² = A × 100^z)? */
const exactAt = (areaH, z) => {
  const k = scaledFloor(areaH, z);
  return k * k * 100 === areaH * 100 ** z;
};
/** The first zoom where √A is reached exactly — null when it never is on the ruler (the zoom then goes on). */
export const exactLevel = (areaH) => range(ZOOM_MAX + 1).find((z) => exactAt(areaH, z)) ?? null;

/**
 * The frame of √A at zoom z: { k, low, high, exact, tex, squaresTex } — `low` and `high` the two numbers with z decimals
 * around √A (equal when √A is one of them), `tex` the frame as he reads it (« 7 < √50 < 8 », « 7{,}0 < √50 < 7{,}1 »),
 * `squaresTex` why (« 7² = 49 < 50 < 64 = 8² »).
 */
export function frameAt(areaH, z) {
  const top = exactLevel(areaH);
  const r = `\\sqrt{${areaTex(areaH)}}`;
  if (top !== null && z >= top) {
    const k = scaledFloor(areaH, top);
    const v = k / 10 ** top;
    const t = fixedTex(k, top);
    return { k, low: v, high: v, exact: true, tex: `${r} = ${t}`, squaresTex: `${t}^2 = ${areaTex(areaH)}` };
  }
  const k = scaledFloor(areaH, z);
  const lo = fixedTex(k, z);
  const hi = fixedTex(k + 1, z);
  const sq = (j) => frTex((j * j) / 10 ** (2 * z));
  return {
    k,
    low: k / 10 ** z,
    high: (k + 1) / 10 ** z,
    exact: false,
    tex: `${lo} < ${r} < ${hi}`,
    squaresTex: `${lo}^2 = ${sq(k)} < ${areaTex(areaH)} < ${sq(k + 1)} = ${hi}^2`,
  };
}

/**
 * The ruler at zoom z: numbers above, their squares below. Zoom 0: 0…12. Zoom z ≥ 1: the eleven numbers with z decimals
 * between the two bounds of zoom z − 1. `pin` is where A falls on the row of squares, in tick units (3.4 = 40 % of the
 * way from the 4th tick to the 5th): the root stands right above it.
 */
export function rulerAt(areaH, z) {
  const start = z === 0 ? 0 : scaledFloor(areaH, z - 1) * 10;
  const ks = range(z === 0 ? SIDE_MAX + 1 : 11).map((i) => start + i);
  const ticks = ks.map((k) => {
    const square = (k * k) / 10 ** (2 * z);
    return { k, value: k / 10 ** z, label: fixedText(k, z), square, squareLabel: frText(square) };
  });
  const A = areaH / 100;
  const i = ticks.findIndex((t, j) => j < ticks.length - 1 && t.square <= A && A <= ticks[j + 1].square);
  const pin = i < 0 ? ticks.length - 1 : i + (A - ticks[i].square) / (ticks[i + 1].square - ticks[i].square);
  return { ticks, pin };
}

// ───────────────────────── the calculator and the exact value ─────────────────────────

const bigIsqrt = (N) => {
  if (N < 2n) return N;
  let x = BigInt(Math.floor(Math.sqrt(Number(N))));
  while (x * x > N) x -= 1n;
  while ((x + 1n) * (x + 1n) <= N) x += 1n;
  return x;
};
const decimalOf = (d, p) => {
  const s = d.toString().padStart(p + 1, '0');
  const dec = s.slice(-p).replace(/0+$/, '');
  return { int: s.slice(0, -p), dec };
};
/** The simplest exact writing a√b of √N (N whole): { a, b } with b free of squares, or null when there is none. */
export function simplestOf(N) {
  for (let a = isqrt(N); a >= 2; a -= 1) if (N % (a * a) === 0) return { a, b: N / (a * a) };
  return null;
}
/** √N written exactly another way: « 7 » for 49, « 5\sqrt{2} » for 50; null for √50… that has no other writing. */
export function exactTex(N) {
  if (isPerfect(N)) return frTex(isqrt(N));
  const s = simplestOf(N);
  return s ? `${s.a}\\sqrt{${s.b}}` : null;
}
/** √N rounded to d decimals, in TeX with exactly d decimals (exact integers, no float). */
export function roundedRootTex(N, d) {
  const M = N * 100 ** d;
  let k = isqrt(M);
  if ((2 * k + 1) ** 2 <= 4 * M) k += 1;
  return fixedTex(k, d);
}
/**
 * What a calculator with 9 decimals shows for √N: `screen` (« 7,071067812 »), then the SQUARE of what it shows,
 * recomputed exactly: `back` (« 50,000000002… »), `backExact` whether it gives N back.
 */
export function calculatorOf(N) {
  const big = BigInt(N) * 10n ** 18n;
  let d = bigIsqrt(big);
  if ((2n * d + 1n) ** 2n <= 4n * big) d += 1n;
  const s = decimalOf(d, 9);
  const b = decimalOf(d * d, 18);
  const cut = b.dec.length > 12;
  return {
    screen: s.dec ? `${s.int},${s.dec}` : s.int,
    back: b.dec ? `${b.int},${b.dec.slice(0, 12)}${cut ? '…' : ''}` : b.int,
    backExact: d * d === big,
  };
}

// ───────────────────────── the snail of Pythagoras (Theodorus) ─────────────────────────

/**
 * The snail's points: p[0] = (1, 0), then each p[k] = p[k − 1] + a step of 1 at a right angle — so that |p[k]| = √(k + 1).
 * The triangle k (1…n) is O, p[k − 1], p[k]: legs √k and 1, hypotenuse √(k + 1).
 */
export function snailOf(n) {
  const pts = [[1, 0]];
  for (let k = 1; k <= n; k += 1) {
    const [x, y] = pts[k - 1];
    const r = Math.hypot(x, y);
    pts.push([x - y / r, y + x / r]);
  }
  return pts;
}

// ───────────────────────── squares on the sides of a right triangle ─────────────────────────

/**
 * The right triangle of legs a (horizontal) and b (vertical) with its three squares drawn outside, fitted in a W × H box:
 * points (SVG, y downwards) of the triangle `tri`, the square on a `sa`, on b `sb`, on the hypotenuse `sc`.
 */
export function pythFigure(a, b, W, H, pad = 10) {
  const k = Math.min((W - 2 * pad) / (a + 2 * b), (H - 2 * pad) / (2 * a + b));
  const ox = (W - (a + 2 * b) * k) / 2;
  const oy = (H - (2 * a + b) * k) / 2;
  const P = (pts) => pts.map(([x, y]) => [round(ox + (x + b) * k, 1), round(oy + (a + b - y) * k, 1)]);
  return {
    k,
    tri: P([
      [0, 0],
      [a, 0],
      [0, b],
    ]),
    sa: P([
      [0, 0],
      [a, 0],
      [a, -a],
      [0, -a],
    ]),
    sb: P([
      [0, 0],
      [0, b],
      [-b, b],
      [-b, 0],
    ]),
    sc: P([
      [a, 0],
      [0, b],
      [b, a + b],
      [a + b, a],
    ]),
  };
}

// ───────────────────────── the wall of situations ─────────────────────────

const P = (key, label, unit, min, max, step, value) => ({ key, label, unit, min, max, step, value });
const u = (unit) => (unit ? `~\\text{${unit}}` : '');
const sq = (x) => frTex(round(x * x, 4));

/** The square kinds: an area A → its side √A, framed between two whole numbers. */
function squareSolve(A, unit, letter = 'c') {
  const side = Math.sqrt(A);
  const n = Math.floor(side + 1e-9);
  const exact = n * n === A;
  return {
    side,
    value: side,
    main: `${letter} = \\sqrt{${frTex(A)}} ${relTex(side)} ${numTex(side)}${u(unit)}`,
    steps: [
      `${letter}^2 = ${frTex(A)}`,
      exact ? `${n}^2 = ${frTex(A)}` : `${n}^2 = ${frTex(n * n)} < ${frTex(A)} < ${frTex((n + 1) ** 2)} = ${n + 1}^2`,
      `${letter} = \\sqrt{${frTex(A)}} ${relTex(side)} ${numTex(side)}${u(unit)}`,
    ],
  };
}
/** The hypotenuse from the two legs: c² = a² + b². */
function hypSolve(a, b, unit, letter = 'c') {
  const c2 = round(a * a + b * b, 4);
  const c = Math.sqrt(c2);
  return {
    a,
    b,
    c,
    value: c,
    main: `${letter}^2 = ${sq(a)} + ${sq(b)} = ${frTex(c2)} \\quad ${letter} = \\sqrt{${frTex(c2)}} ${relTex(c, 1)} ${numTex(c, 1)}${u(unit)}`,
    steps: [
      `${letter}^2 = ${frTex(a)}^2 + ${frTex(b)}^2`,
      `${letter}^2 = ${sq(a)} + ${sq(b)} = ${frTex(c2)}`,
      `${letter} = \\sqrt{${frTex(c2)}} ${relTex(c)} ${numTex(c)}${u(unit)}`,
    ],
  };
}
/** A leg from the hypotenuse L and the other leg a: b² = L² − a². */
function legSolve(L, a, unit, letter = 'h') {
  const b2 = round(L * L - a * a, 4);
  const b = Math.sqrt(b2);
  return {
    a,
    b,
    c: L,
    value: b,
    main: `${letter}^2 = ${sq(L)} - ${sq(a)} = ${frTex(b2)} \\quad ${letter} = \\sqrt{${frTex(b2)}} ${relTex(b)} ${numTex(b)}${u(unit)}`,
    steps: [
      `${letter}^2 + ${frTex(a)}^2 = ${frTex(L)}^2`,
      `${letter}^2 = ${sq(L)} - ${sq(a)} = ${frTex(b2)}`,
      `${letter} = \\sqrt{${frTex(b2)}} ${relTex(b)} ${numTex(b)}${u(unit)}`,
    ],
  };
}

/**
 * The situations of a 14-year-old's week — TRUE orders of magnitude, every number adjustable. `kind`: square (an area →
 * a side), pyth (two legs → the hypotenuse), leg (a hypotenuse and a leg → the other leg), horizon (d ≈ 3,57 × √h km).
 * `solve(p)` → { value, main (the formula line), steps (TeX), more (TeX lines of the situation), story (text with $…$) }.
 * Six girls and six boys, « À moi » first.
 */
export const SITUATIONS = [
  {
    id: 'own',
    name: 'À moi',
    line: 'Tes deux côtés',
    kind: 'pyth',
    params: [P('a', 'Premier côté', '', 1, 12, 1, 3), P('b', 'Deuxième côté', '', 1, 12, 1, 4)],
    solve: ({ a, b }) => {
      const s = hypSolve(a, b, '');
      return {
        ...s,
        more: [],
        story: `Un triangle rectangle de côtés $${a}$ et $${b}$. Les carrés de ses deux côtés font $${a * a} + ${b * b} = ${a * a + b * b}$ carreaux, autant que le grand carré.`,
      };
    },
  },
  {
    id: 'garden',
    name: 'Le jardin carré',
    line: 'Léa veut le clôturer',
    kind: 'square',
    unit: 'm',
    params: [P('A', 'Aire du jardin', 'm²', 10, 400, 1, 50)],
    solve: ({ A }) => {
      const s = squareSolve(A, 'm');
      return {
        ...s,
        more: [`\\text{grillage} : 4 \\times c ${relTex(4 * s.side)} ${numTex(4 * s.side)}~\\text{m}`],
        story: `Le jardin de Léa est un carré de $${frTex(A)}$ m². Pour en faire le tour, il lui faut d’abord son côté.`,
      };
    },
  },
  {
    id: 'photo',
    name: 'La photo carrée',
    line: 'Un tirage pour Hugo',
    kind: 'square',
    unit: 'cm',
    params: [P('A', 'Aire du tirage', 'cm²', 100, 2500, 25, 400)],
    solve: ({ A }) => {
      const s = squareSolve(A, 'cm');
      return {
        ...s,
        more: [`\\text{baguette du cadre} : 4 \\times c ${relTex(4 * s.side)} ${numTex(4 * s.side)}~\\text{cm}`],
        story: `Hugo fait tirer une photo carrée de $${frTex(A)}$ cm² pour sa chambre. Son côté est le nombre dont le carré est $${frTex(A)}$.`,
      };
    },
  },
  {
    id: 'chess',
    name: 'L’échiquier',
    line: '64 cases pour Inès',
    kind: 'square',
    unit: 'cm',
    params: [P('A', 'Aire du plateau', 'cm²', 400, 4900, 100, 1600)],
    solve: ({ A }) => {
      const s = squareSolve(A, 'cm');
      return {
        ...s,
        more: [
          `\\sqrt{64} = 8 \\text{ cases par rangée}`,
          `\\text{une case} : c \\div 8 ${relTex(s.side / 8)} ${numTex(s.side / 8)}~\\text{cm}`,
        ],
        story: `Le plateau d’échecs d’Inès est un carré de $${frTex(A)}$ cm², partagé en $64$ cases carrées.`,
      };
    },
  },
  {
    id: 'tiles',
    name: 'Le carrelage',
    line: 'La chambre de Nathan',
    kind: 'square',
    unit: 'm',
    params: [P('A', 'Aire de la chambre', 'm²', 6, 30, 0.5, 12)],
    solve: ({ A }) => {
      const s = squareSolve(A, 'm');
      const per = s.side / 0.3;
      const rows = Math.ceil(per - 1e-9);
      return {
        ...s,
        rows,
        more: [`c \\div 0{,}3 ${relTex(per)} ${numTex(per)}`, `${rows} \\text{ carreaux par rangée}`],
        story: `La chambre de Nathan est carrée : $${frTex(A)}$ m². On la pave de carreaux de $30$ cm de côté.`,
      };
    },
  },
  {
    id: 'phone',
    name: 'L’écran du téléphone',
    line: '6,1 pouces chez Chloé',
    kind: 'pyth',
    unit: 'cm',
    params: [P('a', 'Largeur', 'cm', 5, 9, 0.1, 6.5), P('b', 'Hauteur', 'cm', 10, 17, 0.1, 14.1)],
    solve: ({ a, b }) => {
      const s = hypSolve(a, b, 'cm', 'd');
      const inch = s.c / 2.54;
      return {
        ...s,
        more: [`d \\div 2{,}54 ${relTex(inch, 1)} ${numTex(inch, 1)} \\text{ pouces}`],
        story: `L’écran du téléphone de Chloé est annoncé « 6,1 pouces » : c’est sa diagonale. Un pouce vaut $2{,}54$ cm.`,
      };
    },
  },
  {
    id: 'tv',
    name: 'La télé du salon',
    line: 'Un écran de 55 pouces',
    kind: 'pyth',
    unit: 'cm',
    params: [P('a', 'Largeur', 'cm', 60, 180, 0.1, 121.8), P('b', 'Hauteur', 'cm', 34, 101, 0.1, 68.5)],
    solve: ({ a, b }) => {
      const s = hypSolve(a, b, 'cm', 'd');
      const inch = s.c / 2.54;
      return {
        ...s,
        more: [`d \\div 2{,}54 ${relTex(inch, 1)} ${numTex(inch, 1)} \\text{ pouces}`],
        story: `Adam mesure la télé du salon : largeur et hauteur. La taille annoncée en pouces est celle de la diagonale.`,
      };
    },
  },
  {
    id: 'ladder',
    name: 'L’échelle',
    line: 'Jade repeint un volet',
    kind: 'leg',
    unit: 'm',
    params: [P('L', 'Longueur de l’échelle', 'm', 3, 8, 0.1, 5), P('a', 'Pied au mur', 'm', 0.5, 2.5, 0.1, 1.2)],
    solve: ({ L, a }) => ({
      ...legSolve(L, a, 'm'),
      more: [],
      story: `Jade pose une échelle de $${frTex(L)}$ m contre le mur, le pied à $${frTex(a)}$ m du mur. Le mur et le sol font un angle droit.`,
    }),
  },
  {
    id: 'pitch',
    name: 'Le terrain de foot',
    line: 'Louis court en diagonale',
    kind: 'pyth',
    unit: 'm',
    params: [P('a', 'Longueur', 'm', 90, 120, 1, 105), P('b', 'Largeur', 'm', 45, 90, 1, 68)],
    solve: ({ a, b }) => {
      const s = hypSolve(a, b, 'm', 'd');
      return {
        ...s,
        more: [`\\text{par les lignes} : ${frTex(a)} + ${frTex(b)} = ${frTex(a + b)}~\\text{m}`],
        story: `Louis traverse le terrain de $${frTex(a)}$ m sur $${frTex(b)}$ m d’un coin au coin opposé.`,
      };
    },
  },
  {
    id: 'park',
    name: 'Le raccourci du parc',
    line: 'Emma coupe à travers',
    kind: 'pyth',
    unit: 'm',
    params: [P('a', 'Longueur', 'm', 100, 500, 10, 300), P('b', 'Largeur', 'm', 50, 400, 10, 200)],
    solve: ({ a, b }) => {
      const s = hypSolve(a, b, 'm', 'd');
      const saved = a + b - s.c;
      return {
        ...s,
        more: [
          `\\text{le tour} : ${frTex(a)} + ${frTex(b)} = ${frTex(a + b)}~\\text{m}`,
          `\\text{gagné} : ${relTex(saved, 1)} ${numTex(saved, 1)}~\\text{m}`,
        ],
        story: `Pour aller au collège, Emma traverse le parc rectangulaire en diagonale au lieu d’en longer deux côtés.`,
      };
    },
  },
  {
    id: 'zip',
    name: 'La tyrolienne',
    line: 'Gabriel au parc aventure',
    kind: 'pyth',
    unit: 'm',
    params: [P('a', 'Distance au sol', 'm', 30, 200, 1, 80), P('b', 'Hauteur de départ', 'm', 5, 40, 1, 12)],
    solve: ({ a, b }) => ({
      ...hypSolve(a, b, 'm', 'L'),
      more: [],
      story: `La tyrolienne de Gabriel part d’une plateforme à $${frTex(b)}$ m et arrive $${frTex(a)}$ m plus loin, au sol. Le câble est tendu.`,
    }),
  },
  {
    id: 'kite',
    name: 'Le cerf-volant',
    line: 'Raphaël tient le fil',
    kind: 'leg',
    unit: 'm',
    params: [P('L', 'Longueur du fil', 'm', 40, 100, 1, 50), P('a', 'Recul au sol', 'm', 5, 35, 1, 30)],
    solve: ({ L, a }) => ({
      ...legSolve(L, a, 'm'),
      more: [],
      story: `Le fil du cerf-volant de Raphaël est tendu : $${frTex(L)}$ m. Le cerf-volant est à la verticale d’un point du sol à $${frTex(a)}$ m de sa main.`,
    }),
  },
  {
    id: 'horizon',
    name: 'L’horizon',
    line: 'Jusqu’où voit Manon ?',
    kind: 'horizon',
    unit: 'km',
    params: [P('h', 'Hauteur des yeux', 'm', 1, 400, 0.1, 1.7)],
    solve: ({ h }) => {
      const r = Math.sqrt(h);
      const d = 3.57 * r;
      return {
        h,
        value: d,
        main: `d \\approx 3{,}57 \\times \\sqrt{${frTex(h)}} \\approx ${numTex(d)}~\\text{km}`,
        steps: [
          `d \\approx 3{,}57 \\times \\sqrt{h}`,
          `\\sqrt{${frTex(h)}} ${relTex(r, 3)} ${numTex(r, 3)}`,
          `d \\approx 3{,}57 \\times ${numTex(r, 3)}`,
          `d \\approx ${numTex(d)}~\\text{km}`,
        ],
        more: [`\\sqrt{4 \\times h} = 2 \\times \\sqrt{h}`],
        story: `Au bord de la mer, Manon voit jusqu’à l’horizon. Avec $h$ la hauteur de ses yeux en mètres, il est à environ $3{,}57 \\times \\sqrt{h}$ km.`,
      };
    },
  },
];
export const situationOf = (id) => SITUATIONS.find((s) => s.id === id) ?? SITUATIONS[0];
/** A situation's numbers as he set them, brought back inside their ranges and onto their steps. */
export function paramsOf(sit, raw) {
  const out = {};
  for (const p of sit.params) {
    const v = Number(raw?.[p.key]);
    out[p.key] = Number.isFinite(v)
      ? round(clamp(p.min + Math.round((v - p.min) / p.step) * p.step, p.min, p.max), 3)
      : p.value;
  }
  return out;
}

/** « Essaie aussi »: five values of the situation's first number across its range, and what each one gives. */
export function triesOf(sit, p) {
  const q = sit.params[0];
  return range(5).map((i) => {
    const v = round(clamp(q.min + Math.round(((q.max - q.min) * i) / 4 / q.step) * q.step, q.min, q.max), 3);
    return { v, value: sit.solve({ ...p, [q.key]: v }).value };
  });
}

// ───────────────────────── the whole state ─────────────────────────

/**
 * The atelier's state brought back inside its limits. At first: the AREA 50 (√50 is « un peu plus que 7 »), the snail
 * of 5 triangles, the testers on 4 and 9 (product) and 9 and 16 (sum), the calculator on the square's area.
 */
export function rootSet(s) {
  const mode = s?.mode === 'side' ? 'side' : 'area';
  const tenths = intIn(s?.tenths, 1, SIDE_MAX * 10, 70);
  const area = intIn(s?.area, 1, AREA_MAX, 50);
  const square = squareOf(mode, tenths, area);
  const top = exactLevel(square.areaH);
  return {
    view: VIEWS.includes(s?.view) ? s.view : 'square',
    mode,
    tenths,
    area,
    zoom: intIn(s?.zoom, 0, top ?? ZOOM_MAX, 0),
    situation: situationOf(s?.situation).id,
    params: s?.params && typeof s.params === 'object' ? s.params : {},
    snail: intIn(s?.snail, 1, SNAIL_MAX, 5),
    pa: intIn(s?.pa, 1, 50, 4),
    pb: intIn(s?.pb, 1, 50, 9),
    sa: intIn(s?.sa, 1, 50, 9),
    sb: intIn(s?.sb, 1, 50, 16),
    calc:
      typeof s?.calc === 'string' && /^\d{1,6}$/.test(s.calc)
        ? String(Number(s.calc))
        : String(Math.round(square.area)),
  };
}
