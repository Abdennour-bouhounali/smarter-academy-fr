/**
 * « LE GRAND ZOOM LIBRE » — the PURE part of the atelier `power-winch` (`tools/PowerAtelier.jsx`; tested by
 * `powerAtelier.test.js`), its lesson in `tools.js`. Nothing is asked: here is what the settings ARE.
 *   the zoom       a power of ten of the metre, from 10⁻¹⁰ (an atom) to 10²² (Andromeda), and the true things there
 *   compare        two landmarks: 10^a ÷ 10^b = 10^(a−b), the wheels of each, the pairs that cancel
 *   the winch      wheels « × a » / « ÷ a »; two stacks that merge (product); a stack copied n times (power)
 *   in real life   ten situations of a 14-year-old's week, each a power with its slider
 *   the table      the row a⁻⁴ … a⁶: one cell to the right, × a; to the left, ÷ a
 * Every number is exact (BigInt) when it is written whole; « ≈ » marks a rounded one. TeX the French way: `{,}`, `\,`.
 */

const clampInt = (v, lo, hi, first) => (Number.isFinite(v) ? Math.max(lo, Math.min(hi, Math.round(v))) : first);

// ───────────────────────── writing numbers ─────────────────────────

const groupInt = (s) => s.replace(/\B(?=(\d{3})+$)/g, '\\,');
const groupDec = (s) => s.replace(/(\d{3})(?=\d)/g, '$1\\,');
/** A decimal string (« 1234.5 », no exponent) in French TeX. */
const decTex = (s) => {
  const [a, b] = s.split('.');
  return b ? `${groupInt(a)}{,}${groupDec(b)}` : groupInt(a);
};
/** A number rounded to three significant digits, in French TeX (|x| < 10²¹). */
export function sigTex(x) {
  const r = Number(x.toPrecision(3));
  const s = Math.abs(r) >= 1 ? String(r) : r.toFixed(Math.max(0, 2 - Math.floor(Math.log10(Math.abs(r)))));
  return decTex(s.includes('.') ? s.replace(/0+$/, '').replace(/\.$/, '') : s);
}
/** x as a × 10ⁿ, a rounded to three digits. */
const sciTex = (x) => {
  const [m, e] = x.toExponential(2).split('e');
  return `${decTex(String(Number(m)))} \\times 10^{${Number(e)}}`;
};
/** aⁿ written whole, in TeX: exact for n ≥ 0, and for n < 0 when a is 2, 5 or 10 (else « ≈ » four digits). */
export function decimalTex(a, n) {
  if (n >= 0) return groupInt((BigInt(a) ** BigInt(n)).toString());
  const k = -n;
  const top = { 2: 5n, 5: 2n, 10: 1n }[a];
  if (top) return `0{,}${groupDec((top ** BigInt(k)).toString().padStart(k, '0'))}`;
  return `\\approx ${sigTex(a ** n)}`;
}
/** The three faces of aⁿ: the power, the fraction (only when n < 0), the decimal writing. */
export const facesOf = (a, n) => ({
  power: `${a}^{${n}}`,
  fraction: n < 0 ? `\\dfrac{1}{${a}^{${-n}}} = \\dfrac{1}{${decimalTex(a, -n)}}` : null,
  decimal: decimalTex(a, n),
});
/** A big count, readable: whole below a million, else a × 10ⁿ (« ≈ »), with its word when it has one. */
export function countTex(x) {
  if (x < 1e6) return decTex(String(Math.round(x)));
  const words = [
    [1e12, ''],
    [1e9, 'milliard'],
    [1e6, 'million'],
  ].find(([v]) => x >= v);
  const say =
    words[1] && x < 1e12
      ? ` \\text{, soit } ${sigTex(x / words[0])}\\ \\text{${words[1]}${x / words[0] >= 2 ? 's' : ''}}`
      : '';
  return `\\approx ${sciTex(x)}${say}`;
}
/** A length in metres with the unit that reads best (mm, cm, m, km). */
export function lengthTex(m) {
  const [raw, u] = m < 0.01 ? [m * 1000, 'mm'] : m < 1 ? [m * 100, 'cm'] : m < 1000 ? [m, 'm'] : [m / 1000, 'km'];
  const v = Number(raw.toPrecision(12));
  const shown = v >= 1e6 ? sciTex(v) : sigTex(v);
  const exact = Number(v.toPrecision(3)) === v;
  return `${exact ? '' : '\\approx '}${shown}\\ \\text{${u}}`;
}
/** A mass in grams with the unit that reads best (g, kg, t). */
export function massTex(g) {
  const [v, u] = g < 1000 ? [g, 'g'] : g < 1e6 ? [g / 1000, 'kg'] : [g / 1e6, 't'];
  return `\\approx ${v >= 1e6 ? sciTex(v) : sigTex(v)}\\ \\text{${u}}`;
}

// ───────────────────────── the zoom through real things ─────────────────────────

export const ZOOM = [-10, 22];
/** The order of magnitude of a measure: a × 10ⁿ (1 ≤ a < 10) is near 10ⁿ when a < 5, near 10ⁿ⁺¹ otherwise. */
function orderOf(m) {
  const [a, e] = m.toExponential().split('e');
  return Number(a) >= 5 ? Number(e) + 1 : Number(e);
}
/**
 * TRUE things of the world, in metres. `who` names it as a subject, `than` after « plus grand… », `f` feminine.
 * The landmark's exponent is `orderOf(m)` (the tests check every one).
 */
export const LANDMARKS = [
  { id: 'atom', label: 'Un atome', who: 'Un atome', than: 'qu’un atome', m: 1e-10, size: '0,1 nm (hydrogène)' },
  { id: 'dna', label: 'Un brin d’ADN', who: 'Un brin d’ADN', than: 'qu’un brin d’ADN', m: 2e-9, size: '2 nm de large' },
  { id: 'virus', label: 'Un virus', who: 'Un virus de la grippe', than: 'qu’un virus', m: 1e-7, size: '0,1 µm' },
  { id: 'bacterium', label: 'Une bactérie', who: 'Une bactérie', than: 'qu’une bactérie', m: 2e-6, size: '2 µm', f: 1 },
  {
    id: 'redcell',
    label: 'Un globule rouge',
    who: 'Un globule rouge',
    than: 'qu’un globule rouge',
    m: 7e-6,
    size: '7 µm',
  },
  {
    id: 'pollen',
    label: 'Un grain de pollen',
    who: 'Un grain de pollen',
    than: 'qu’un grain de pollen',
    m: 2.5e-5,
    size: '25 µm (bouleau)',
  },
  {
    id: 'hair',
    label: 'Un cheveu',
    who: 'L’épaisseur d’un cheveu',
    than: 'qu’un cheveu',
    m: 7e-5,
    size: '0,07 mm d’épaisseur',
    f: 1,
  },
  {
    id: 'pen',
    label: 'La bille d’un stylo',
    who: 'La bille d’un stylo',
    than: 'que la bille d’un stylo',
    m: 7e-4,
    size: '0,7 mm',
    f: 1,
  },
  { id: 'ant', label: 'Une fourmi', who: 'Une fourmi', than: 'qu’une fourmi', m: 8e-3, size: '8 mm', f: 1 },
  { id: 'phone', label: 'Un téléphone', who: 'Un téléphone', than: 'qu’un téléphone', m: 0.15, size: '15 cm' },
  { id: 'teen', label: 'Un ado', who: 'Un ado', than: 'qu’un ado', m: 1.65, size: '1,65 m' },
  { id: 'bus', label: 'Un bus', who: 'Un bus', than: 'qu’un bus', m: 12, size: '12 m' },
  {
    id: 'pitch',
    label: 'Un terrain de foot',
    who: 'Un terrain de foot',
    than: 'qu’un terrain de foot',
    m: 105,
    size: '105 m',
  },
  {
    id: 'eiffel',
    label: 'La tour Eiffel',
    who: 'La tour Eiffel',
    than: 'que la tour Eiffel',
    m: 330,
    size: '330 m',
    f: 1,
  },
  {
    id: 'montblanc',
    label: 'Le mont Blanc',
    who: 'Le mont Blanc',
    than: 'que le mont Blanc',
    m: 4806,
    size: '4 806 m d’altitude',
  },
  {
    id: 'plane',
    label: 'Un avion en vol',
    who: 'L’altitude d’un avion de ligne',
    than: 'que l’altitude d’un avion',
    m: 11000,
    size: '11 km d’altitude',
    f: 1,
  },
  {
    id: 'parislyon',
    label: 'Paris – Lyon',
    who: 'La distance Paris – Lyon',
    than: 'que Paris – Lyon',
    m: 3.9e5,
    size: '390 km à vol d’oiseau',
    f: 1,
  },
  {
    id: 'france',
    label: 'La France',
    who: 'La France',
    than: 'que la France',
    m: 9.5e5,
    size: '950 km du nord au sud',
    f: 1,
  },
  {
    id: 'earth',
    label: 'La Terre',
    who: 'La Terre',
    than: 'que la Terre',
    m: 1.2742e7,
    size: '12 742 km de diamètre',
    f: 1,
  },
  {
    id: 'moon',
    label: 'Terre – Lune',
    who: 'La distance Terre – Lune',
    than: 'que Terre – Lune',
    m: 3.844e8,
    size: '384 400 km',
    f: 1,
  },
  {
    id: 'sun',
    label: 'Le Soleil',
    who: 'Le Soleil',
    than: 'que le Soleil',
    m: 1.392e9,
    size: '1,4 million de km de diamètre',
  },
  {
    id: 'earthsun',
    label: 'Terre – Soleil',
    who: 'La distance Terre – Soleil',
    than: 'que Terre – Soleil',
    m: 1.496e11,
    size: '150 millions de km',
    f: 1,
  },
  {
    id: 'saturn',
    label: 'Soleil – Saturne',
    who: 'La distance Soleil – Saturne',
    than: 'que Soleil – Saturne',
    m: 1.43e12,
    size: '1,4 milliard de km',
    f: 1,
  },
  {
    id: 'solar',
    label: 'Le système solaire',
    who: 'Le système solaire',
    than: 'que le système solaire',
    m: 9e12,
    size: '9 milliards de km jusqu’à Neptune',
  },
  {
    id: 'lightyear',
    label: 'Une année-lumière',
    who: 'Une année-lumière',
    than: 'qu’une année-lumière',
    m: 9.461e15,
    size: '9 461 milliards de km',
    f: 1,
  },
  {
    id: 'galaxy',
    label: 'Notre galaxie',
    who: 'Notre galaxie',
    than: 'que notre galaxie',
    m: 9.5e20,
    size: '100 000 années-lumière',
    f: 1,
  },
  {
    id: 'andromeda',
    label: 'Andromède',
    who: 'La distance jusqu’à Andromède',
    than: 'que la distance jusqu’à Andromède',
    m: 2.4e22,
    size: '2,5 millions d’années-lumière',
    f: 1,
  },
].map((l) => ({ ...l, e: orderOf(l.m) }));
export const landmarkOf = (id) => LANDMARKS.find((l) => l.id === id) ?? null;
export const landmarksAt = (n) => LANDMARKS.filter((l) => l.e === n);
/**
 * The row of each landmark's picture above the ruler: a picture is wider than one cran, so two pictures share a row only
 * when two crans or more apart. { id: row } (0 is the row on the ruler).
 */
export function rulerRows() {
  const rows = [];
  const out = {};
  for (const l of LANDMARKS) {
    let r = 0;
    while ((rows[r] ?? []).some((e) => Math.abs(e - l.e) < 2)) r += 1;
    rows[r] = [...(rows[r] ?? []), l.e];
    out[l.id] = r;
  }
  return out;
}
/** The zoom's exponent, inside the scale (at first 10⁰: a teenager). */
export const zoomSet = (n) => clampInt(n, ZOOM[0], ZOOM[1], 0);
/** The next exponent where something stands, going `dir` (+1 bigger, −1 smaller); null at the end. */
export function nextLandmark(n, dir) {
  const es = [...new Set(LANDMARKS.map((l) => l.e))];
  const found = dir > 0 ? es.filter((e) => e > n).sort((a, b) => a - b) : es.filter((e) => e < n).sort((a, b) => b - a);
  return found[0] ?? null;
}
const PREFIXES = {
  '-9': ['nano', 'nm'],
  '-6': ['micro', 'µm'],
  '-3': ['milli', 'mm'],
  '-2': ['centi', 'cm'],
  '-1': ['déci', 'dm'],
  3: ['kilo', 'km'],
  6: ['méga', 'Mm'],
  9: ['giga', 'Gm'],
  12: ['téra', 'Tm'],
};
/** The unit prefix of 10ⁿ m, when one exists: { name, unit }. */
export const prefixOf = (n) => (PREFIXES[n] ? { name: PREFIXES[n][0], unit: PREFIXES[n][1] } : null);
const WORDS = {
  '-9': 'un milliardième de mètre',
  '-6': 'un millionième de mètre',
  '-3': 'un millième de mètre',
  '-2': 'un centième de mètre',
  '-1': 'un dixième de mètre',
  0: 'un mètre',
  1: 'dix mètres',
  2: 'cent mètres',
  3: 'mille mètres',
  6: 'un million de mètres',
  9: 'un milliard de mètres',
  12: 'mille milliards de mètres',
};
/** 10ⁿ m in words, when it has a short name. */
export const wordOf = (n) => WORDS[n] ?? null;

// ───────────────────────── « Combien de fois plus grand ? » ─────────────────────────

/**
 * Two landmarks a and b: the quotient 10^a ÷ 10^b. Each power is a stack of wheels (10³: three « × 10 »; 10⁻²: two
 * « ÷ 10 »); dividing by 10^b turns B's wheels over. Returns the wheels of both rows, each tagged with its landmark
 * (`from` 'a' | 'b') and whether it cancels with one of the other row (`gone`), and k = a − b.
 */
export function compareOf(a, b) {
  const up = [...Array(Math.max(a, 0)).fill('a'), ...Array(Math.max(-b, 0)).fill('b')];
  const down = [...Array(Math.max(-a, 0)).fill('a'), ...Array(Math.max(b, 0)).fill('b')];
  const pairs = Math.min(up.length, down.length);
  const tag = (row) => row.map((from, i) => ({ from, gone: i < pairs }));
  return { k: a - b, pairs, up: tag(up), down: tag(down) };
}
/** The pair he compares, inside the list (at first the football pitch and the ant: 10 000 times). */
export function pairSet(state) {
  return {
    a: landmarkOf(state?.a)?.id ?? 'pitch',
    b: landmarkOf(state?.b)?.id ?? 'ant',
    slot: state?.slot === 'b' ? 'b' : 'a',
  };
}
/** 10ᵏ as a count (« 10 000 », or 10ᵏ itself past a billion). */
export const timesTex = (k) => (k <= 9 ? groupInt(10n ** BigInt(k) + '') : `10^{${k}}`);
/** The sentence of the pair, bigger one first (MathText: TeX between dollars). */
export function compareSays(A, B) {
  if (A.e === B.e)
    return `${A.who} et ${B.who[0].toLowerCase()}${B.who.slice(1)} ont le même ordre de grandeur : $10^{${A.e}}$ m.`;
  const [big, small] = A.e > B.e ? [A, B] : [B, A];
  const k = big.e - small.e;
  return `${big.who} est environ $${timesTex(k)}$ fois plus grand${big.f ? 'e' : ''} ${small.than}.`;
}

// ───────────────────────── the winch ─────────────────────────

export const WHEELS = 8; // at most, on each row
export const BASES = [10, 2, 5];
const WINCH_MODES = ['wheels', 'product', 'power'];
/** Everything the winch keeps, inside its limits (2 wheels up and 5 down at first, as in the lesson). */
export function winchSet(s) {
  return {
    base: BASES.includes(s?.base) ? s.base : 10,
    mode: WINCH_MODES.includes(s?.mode) ? s.mode : 'wheels',
    up: clampInt(s?.up, 0, WHEELS, 2),
    down: clampInt(s?.down, 0, WHEELS, 5),
    p: clampInt(s?.p, -6, 6, 3),
    q: clampInt(s?.q, -6, 6, -5),
    merged: s?.merged === true,
    r: clampInt(s?.r, -4, 4, 2),
    times: clampInt(s?.times, 0, 5, 3),
  };
}
/** The winch once every pair « × a » / « ÷ a » has cancelled: the exponent does not change. */
export function simplified({ up, down }) {
  const k = Math.min(up, down);
  return { up: up - k, down: down - k };
}
/** A power aᵉ as a stack of wheels: { row: 'up' | 'down', count }. */
export const stackOf = (e) => ({ row: e < 0 ? 'down' : 'up', count: Math.abs(e) });
/** The exponent the winch shows, in its mode. */
export function winchExp(w) {
  if (w.mode === 'product') return w.p + w.q;
  if (w.mode === 'power') return w.r * w.times;
  return w.up - w.down;
}
/** What the winch writes on the formula line, in its mode. */
export function winchTex(w) {
  const a = w.base;
  const n = winchExp(w);
  const par = (e) => (e < 0 ? `(${e})` : `${e}`);
  if (w.mode === 'product') return `${a}^{${w.p}} \\times ${a}^{${w.q}} = ${a}^{${w.p} + ${par(w.q)}} = ${a}^{${n}}`;
  if (w.mode === 'power')
    return `\\left(${a}^{${w.r}}\\right)^{${w.times}} = ${a}^{${par(w.r)} \\times ${w.times}} = ${a}^{${n}}`;
  return `${wheelsTex(a, w.up, w.down)} = ${a}^{${n}}`;
}
const prod = (a, k) => Array(k).fill(a).join(' \\times ');
/** What is on the two rows of wheels, as TeX: a quotient, an inverse, a product, or 1. */
const wheelsTex = (a, up, down) =>
  up && down
    ? `\\dfrac{${prod(a, up)}}{${prod(a, down)}}`
    : down
      ? `\\dfrac{1}{${prod(a, down)}}`
      : up
        ? prod(a, up)
        : '1';

// ───────────────────────── in real life ─────────────────────────

const pl = (n, word) => `${word}${Math.abs(n) >= 2 ? 's' : ''}`;
const hourOf = (minutes) => {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h} h${m ? ` ${String(m).padStart(2, '0')}` : ''}`;
};
const PAPER = 1e-4; // the thickness of a sheet, in metres: 0,1 mm (80 g/m²)
/** How many folds before the stack is higher than h metres. */
export const foldsFor = (h) => Math.ceil(Math.log2(h / PAPER) + 1e-12);
const PAPER_MARKS = [
  ['phone', 0.15, 'plus haut qu’un téléphone'],
  ['teen', 1.65, 'plus haut que toi'],
  ['eiffel', 330, 'plus haut que la tour Eiffel'],
  ['moon', 3.844e8, 'jusqu’à la Lune'],
].map(([icon, h, text]) => ({ n: foldsFor(h), icon, text }));
const SOUNDS = [
  [0, 'le plus faible son que l’oreille entend'],
  [3, 'un chuchotement'],
  [6, 'une conversation'],
  [9, 'une tondeuse à gazon'],
  [10, 'un casque au maximum permis en France'],
  [11, 'un concert'],
  [12, 'le seuil de la douleur'],
];
/**
 * The situations of the wall (`id`, `icon`, `name`, `line`) and of the stage: the base, the exponent's range and start,
 * the marks on the slider, and `read(n)` → { value (TeX), says (MathText) }. The first is « À moi », the free mode.
 */
export const SITUATIONS = [
  {
    id: 'free',
    icon: '✋',
    name: 'À moi',
    line: 'ta base, ton exposant',
    base: null,
    min: -6,
    max: 10,
    start: 3,
    marks: [],
    read: (n, a) => ({
      value: decimalTex(a, n),
      says:
        n > 0
          ? `On part de $1$ et on multiplie $${n}$ ${pl(n, 'fois')} par $${a}$.`
          : n === 0
            ? `Zéro cran : on ne multiplie pas, on reste sur $1$.`
            : `On part de $1$ et on divise $${-n}$ ${pl(-n, 'fois')} par $${a}$ : plus petit que $1$, jamais négatif.`,
    }),
  },
  {
    id: 'paper',
    icon: '📄',
    name: 'Plier une feuille',
    line: 'son épaisseur double',
    base: 2,
    min: 0,
    max: 42,
    start: 5,
    marks: PAPER_MARKS,
    read: (n) => ({
      value: lengthTex(PAPER * 2 ** n),
      says: `Après $${n}$ ${pl(n, 'pliage')} : $2^{${n}} = ${decimalTex(2, n)}$ ${pl(2 ** n, 'épaisseur')} de $0{,}1$ mm, soit $${lengthTex(PAPER * 2 ** n)}$.${n > 7 ? ' En vrai, on bloque vers 7 pliages : ici, c’est le calcul qui plie.' : ''}`,
    }),
  },
  {
    id: 'phone',
    icon: '📱',
    name: 'La mémoire du téléphone',
    line: '32, 64, 128, 256 Go…',
    base: 2,
    min: 3,
    max: 10,
    start: 7,
    marks: [
      { n: 5, text: '32 Go' },
      { n: 7, text: '128 Go' },
      { n: 10, text: '1 024 Go ≈ 1 To' },
    ],
    read: (n) => ({
      value: `${decimalTex(2, n)}\\ \\text{Go}`,
      says: `$2^{${n}} = ${decimalTex(2, n)}$ Go. Une photo pèse environ $4$ Mo : $1$ Go en garde à peu près $250$, donc environ $${countTex(250 * 2 ** n)}$ photos.`,
    }),
  },
  {
    id: 'bacteria',
    icon: '🦠',
    name: 'Des bactéries',
    line: 'elles doublent toutes les 20 min',
    base: 2,
    min: 0,
    max: 30,
    start: 6,
    marks: [
      { n: 3, text: '9 h' },
      { n: 12, text: '12 h' },
      { n: 30, text: '18 h' },
    ],
    read: (n) => ({
      value: countTex(2 ** n),
      says: `Une bactérie à 8 h. À ${hourOf(480 + 20 * n)}, après $${n}$ ${pl(n, 'doublement')} : $2^{${n}} ${2 ** n < 1e6 ? '=' : ''} ${countTex(2 ** n)}$ ${pl(2 ** n, 'bactérie')}.`,
    }),
  },
  {
    id: 'bracket',
    icon: '🏆',
    name: 'Un tournoi',
    line: 'le perdant sort à chaque match',
    base: 2,
    min: 1,
    max: 7,
    start: 4,
    marks: [{ n: 6, text: '64 joueurs' }],
    read: (n) => ({
      value: `${decimalTex(2, n)}\\ \\text{joueurs}`,
      says: `$2^{${n}} = ${decimalTex(2, n)}$ joueurs : chaque tour divise par $2$, il faut $${n}$ ${pl(n, 'tour')} pour qu’il en reste $1$.`,
    }),
  },
  {
    id: 'video',
    icon: '📹',
    name: 'Une vidéo partagée',
    line: 'chacun l’envoie à 3 amis',
    base: 3,
    min: 0,
    max: 18,
    start: 4,
    marks: [{ n: 17, text: 'plus que les 68 millions de Français' }],
    read: (n) => ({
      value: countTex(3 ** n),
      says: `Chaque heure, chaque nouveau spectateur l’envoie à $3$ amis. Heure $${n}$ : $3^{${n}} ${3 ** n < 1e6 ? '=' : ''} ${countTex(3 ** n)}$ nouveaux spectateurs.`,
    }),
  },
  {
    id: 'rice',
    icon: '🍚',
    name: 'Le riz de l’échiquier',
    line: 'deux fois plus à chaque case',
    base: 2,
    min: 0,
    max: 63,
    start: 9,
    marks: [{ n: 63, text: 'la 64ᵉ case' }],
    read: (n) => ({
      value: countTex(2 ** n),
      says: `Case $${n + 1}$ : $2^{${n}} ${2 ** n < 1e6 ? '=' : ''} ${countTex(2 ** n)}$ grains de riz. Un grain pèse $0{,}025$ g : $${massTex(0.025 * 2 ** n)}$.`,
    }),
  },
  {
    id: 'pizza',
    icon: '🍕',
    name: 'Une pizza partagée',
    line: 'coupée en deux, encore et encore',
    base: 2,
    min: -6,
    max: 0,
    start: -3,
    marks: [
      { n: -1, text: 'une moitié' },
      { n: -3, text: 'un huitième' },
    ],
    read: (n) => ({
      value: decimalTex(2, n),
      says:
        n === 0
          ? 'La pizza entière : $2^{0} = 1$.'
          : `Coupée en deux $${-n}$ ${pl(-n, 'fois')} : ta part vaut $2^{${n}} = \\dfrac{1}{${2 ** -n}}$ de la pizza, environ $${sigTex(707 * 2 ** n)}$ cm² sur $707$.`,
    }),
  },
  {
    id: 'medicine',
    icon: '💊',
    name: 'Un médicament',
    line: 'divisé par 2 toutes les 4 h',
    base: 2,
    min: -8,
    max: 0,
    start: -2,
    marks: [{ n: -6, text: '24 h' }],
    read: (n) => ({
      value: `${sigTex(500 * 2 ** n)}\\ \\text{mg}`,
      says: `Un comprimé de $500$ mg. Toutes les $4$ h, le sang en élimine la moitié. Après $${-4 * n}$ h : $500 \\times 2^{${n}} = ${sigTex(500 * 2 ** n)}$ mg.`,
    }),
  },
  {
    id: 'pixels',
    icon: '🖥️',
    name: 'Un écran carré',
    line: 'côté 2ⁿ pixels',
    base: 2,
    min: 1,
    max: 11,
    start: 4,
    marks: [{ n: 11, text: '2 048 px' }],
    read: (n) => ({
      value: `${countTex(4 ** n)}\\ \\text{pixels}`,
      says: `$${decimalTex(2, n)}$ pixels de côté : $\\left(2^{${n}}\\right)^{2} = 2^{${2 * n}} ${4 ** n < 1e6 ? '=' : ''} ${countTex(4 ** n)}$ pixels en tout.`,
    }),
  },
  {
    id: 'sound',
    icon: '🔊',
    name: 'Le son, en décibels',
    line: '+10 dB : 10 fois plus intense',
    base: 10,
    min: 0,
    max: 12,
    start: 6,
    marks: SOUNDS.map(([n, text]) => ({ n, text })),
    read: (n) => ({
      value: `${10 * n}\\ \\text{dB}`,
      says: `$${10 * n}$ dB, ${soundAt(n)} : $10^{${n}} = ${decimalTex(10, n)}$ fois l’intensité du son le plus faible.${n >= 9 ? ' Au-delà de $85$ dB, l’oreille s’abîme vite.' : ''}`,
    }),
  },
];
/** The thing one hears at 10n dB (the loudest one at or below it). */
export const soundAt = (n) => SOUNDS.filter(([k]) => k <= n).at(-1)[1];
export const situationOf = (id) => SITUATIONS.find((s) => s.id === id) ?? SITUATIONS[1];
export const LIFE_BASES = [2, 3, 5, 10];
/** The situation he looks at and its exponent, inside its range; the base of « À moi » is his. */
export function lifeSet(state) {
  const sit = situationOf(state?.sit);
  const n = clampInt(state?.life?.[sit.id], sit.min, sit.max, sit.start);
  const base = sit.base ?? (LIFE_BASES.includes(state?.freeBase) ? state.freeBase : 2);
  return { sit, n, base };
}

// ───────────────────────── the table ─────────────────────────

export const TABLE = [-4, 6];
/** The row a⁻⁴ … a⁶: each cell { n, power, value } (a fraction for a negative exponent). */
export function rowOf(a) {
  const out = [];
  for (let n = TABLE[0]; n <= TABLE[1]; n += 1)
    out.push({ n, power: `${a}^{${n}}`, value: n < 0 ? `\\dfrac{1}{${decimalTex(a, -n)}}` : decimalTex(a, n) });
  return out;
}
/** The table he fills: its base (10 at first) and its lit exponent. */
export const tableSet = (s) => ({
  base: LIFE_BASES.includes(s?.tbase) ? s.tbase : 10,
  n: clampInt(s?.tn, TABLE[0], TABLE[1], 0),
});
/** Why the lit cell is what it is: the walk from 1, one cell at a time. */
export function tableSays(a, n) {
  if (n === 0)
    return `Zéro cran depuis $1$ : $${a}^{0} = 1$. Une case à droite, $\\times ${a}$ ; une case à gauche, $\\div ${a}$.`;
  if (n > 0) return `$${n}$ ${pl(n, 'case')} à droite de $1$ : $1$ multiplié $${n}$ ${pl(n, 'fois')} par $${a}$.`;
  return `$${-n}$ ${pl(-n, 'case')} à gauche de $1$ : $1$ divisé $${-n}$ ${pl(-n, 'fois')} par $${a}$, donc $${a}^{${n}} = \\dfrac{1}{${a}^{${-n}}}$.`;
}

/**
 * The walk from 1 to aⁿ, one cell at a time: [{ op, value }] — `op` the TeX of the hop (× a or ÷ a), `value` where it
 * lands (a fraction when the decimal writing is not exact).
 */
export function chainOf(a, n) {
  return Array.from({ length: Math.abs(n) }, (_, i) => {
    const k = n > 0 ? i + 1 : -(i + 1);
    const exact = k >= 0 || a !== 3;
    return {
      op: `${n > 0 ? '\\times' : '\\div'} ${a}`,
      value: exact ? decimalTex(a, k) : `\\dfrac{1}{${decimalTex(a, -k)}}`,
    };
  });
}

/** Ideas to try, for each view (and each mode of the winch): nothing is checked, they only open doors. */
export const IDEAS = {
  zoom: [
    'Lance le grand voyage et regarde chaque chose devenir un point.',
    'Va à $10^{-3}$ : quelle chose y vit ? Et à $10^{3}$ ?',
    'Compte les crans entre toi et la Lune.',
  ],
  wheels: [
    'Mets autant de roues en haut qu’en bas : où s’arrête la cabine ?',
    'Enlève toutes les roues du haut : la cabine passe sous $1$.',
    'Change la base : les étages gardent leur place.',
  ],
  product: [
    'Prends deux piles opposées, comme $10^{4}$ et $10^{-4}$.',
    'Fusionne deux piles négatives : la cabine descend encore.',
  ],
  power: ['Copie une pile $\\div$ : les roues $\\div$ s’accumulent.', 'Mets $0$ copie : il reste $1$.'],
};

// ───────────────────────── the views ─────────────────────────

export const VIEWS = [
  { id: 'zoom', label: 'Le zoom' },
  { id: 'compare', label: 'Combien de fois ?' },
  { id: 'winch', label: 'Le treuil' },
  { id: 'life', label: 'La vraie vie' },
  { id: 'table', label: 'La table' },
];
export const viewOf = (s) => (VIEWS.some((v) => v.id === s?.view) ? s.view : 'zoom');
