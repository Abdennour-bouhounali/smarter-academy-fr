/**
 * « L’ATELIER DES PARTS » — PURE (tested by `shareAtelier.test.js`): the mathematics and the words of the workbench's
 * tool of its lesson (`tools.js`) (`tools/ShareAtelier.jsx`). Five views of the same fractions:
 *   same     two bars re-cut until they share one cut, then slid together (+) or one taken off the other (−)
 *   product  the unit square cut in columns and rows: a fraction OF a fraction is the area where they cross
 *   rest     successive shares taken from a whole, each « du tout » or « du reste »
 *   divide   how many times a cup fits in a quantity: jumps on a line, then « multiplier par l’inverse »
 *   chain    three fractions, two operations, parentheses: the priorities, step by step, against « de gauche à droite »
 * The exact fractions are the island's (`gameworld/vault/math.js`, the mathematics of the riddle isle's lessons).
 */
import { F, add, sub, mul, div, fracT, legal, step, valueOf, why } from '../../gameworld/vault/math';

export const NB = ' '; // before « : », inside « … », between a number and its unit
const NN = ' '; // before ; ! ? and between groups of thousands

const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
export const lcm = (a, b) => (a / gcd(a, b)) * b;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(Number.isFinite(v) ? v : lo)));

// ───────────────────────── numbers and fractions, as he reads them ─────────────────────────

const parts = (v, digits) => {
  const r = Math.round(Math.abs(v) * 10 ** digits) / 10 ** digits;
  const [a, b = ''] = String(r).split('.');
  return { neg: v < 0 && r !== 0, a, b };
};
/** A decimal number as TeX: 1250.5 → « 1\,250{,}5 ». `cents`: always two decimals when there are any. */
export function numTex(v, digits = 2, cents = false) {
  const { neg, a, b } = parts(v, digits);
  const dec = cents && b ? b.padEnd(2, '0') : b;
  return `${neg ? '-' : ''}${a.replace(/\B(?=(\d{3})+$)/g, '\\,')}${dec ? `{,}${dec}` : ''}`;
}
/** The same as plain text (graduations, labels): « 1 250,5 », « −3 ». */
export function numText(v, digits = 2) {
  const { neg, a, b } = parts(v, digits);
  return `${neg ? '−' : ''}${a.replace(/\B(?=(\d{3})+$)/g, NN)}${b ? `,${b}` : ''}`;
}
/** A fraction as TeX (`\dfrac`: its digits keep their size); a whole number as itself. */
export const fTex = (f) => fracT(f);
/** Does this fraction have an exact decimal writing (its denominator made of 2 and 5 only)? */
export function isDecimal([, d]) {
  let x = d;
  while (x % 2 === 0) x /= 2;
  while (x % 5 === 0) x /= 5;
  return x === 1;
}
/** A quantity: `f` of the whole `{ q, unit, money }`, as a sentence writes it (« $10$ € », « environ $417$ m »). */
export function qty(f, whole) {
  if (!whole) return `$${fTex(f)}$`;
  const v = mul(f, F(whole.q));
  if (isDecimal(v)) return `$${numTex(valueOf(v), 3, whole.money)}$${NB}${whole.unit}`;
  return `environ $${numTex(valueOf(v), whole.money ? 2 : 0, whole.money)}$${NB}${whole.unit}`;
}

/** The French name of the parts of a whole cut in n: « des tiers », « des huitièmes »… */
const PART_NAMES = [
  '',
  'unités',
  'demis',
  'tiers',
  'quarts',
  'cinquièmes',
  'sixièmes',
  'septièmes',
  'huitièmes',
  'neuvièmes',
  'dixièmes',
  'onzièmes',
  'douzièmes',
  'treizièmes',
  'quatorzièmes',
  'quinzièmes',
  'seizièmes',
  'dix-septièmes',
  'dix-huitièmes',
  'dix-neuvièmes',
  'vingtièmes',
  'vingt et unièmes',
  'vingt-deuxièmes',
  'vingt-troisièmes',
  'vingt-quatrièmes',
];
export const partName = (n) => PART_NAMES[n] ?? `parts de $\\dfrac{1}{${n}}$`;

// ───────────────────────── the views ─────────────────────────

export const VIEWS = [
  { id: 'same', label: 'Même découpe' },
  { id: 'product', label: 'Fraction de…' },
  { id: 'rest', label: 'Du reste' },
  { id: 'divide', label: 'Combien de fois ?' },
  { id: 'chain', label: 'Priorités' },
];
/** The words of a statement that say its operation (the lesson's key 1); each view lights its own. */
export const WORDS = [
  { id: 'same+', word: '« en tout »', op: '+' },
  { id: 'same-', word: '« il reste », « de plus »', op: '-' },
  { id: 'product', word: '« les … de »', op: '\\times' },
  { id: 'rest', word: '« du reste »', op: '\\times \\text{reste}' },
  { id: 'divide', word: '« combien de fois »', op: '\\div' },
];
export const wordOf = (view, op) => (view === 'same' ? `same${op === '−' ? '-' : '+'}` : view);

// ───────────────────────── the situations ─────────────────────────

const f = (n, d) => F(n, d);
/**
 * The wall: « À moi » first, then sixteen moments of a 14-year-old's week. Each opens ITS view with ITS numbers
 * (`set`), its whole (`whole`: { q, unit, money? } — what « 1 » is worth, or null), its story (`story`, a sentence) and
 * `say(r, Q)`, the sentence of the result `r` (Q writes a quantity of the whole).
 */
export const SITUATIONS = [
  { id: 'free', view: null, icon: 'free', name: 'À moi', line: 'Tes fractions, dans chaque vue' },
  // —— même découpe ——
  {
    id: 'hike',
    view: 'same',
    name: 'La randonnée',
    line: 'Un tiers le matin, deux cinquièmes l’après-midi',
    set: { a: 1, b: 3, c: 2, d: 5, op: '+' },
    whole: { q: 15, unit: 'km' },
    labels: ['le matin', 'l’après-midi'],
    story: `Léa marche $\\dfrac{1}{3}$ du parcours le matin, $\\dfrac{2}{5}$ l’après-midi. Le parcours fait $15$${NB}km.`,
    say: (r, Q) => `En tout, Léa a marché ${Q(r)}${NB}: $${fTex(r)}$ du parcours.`,
  },
  {
    id: 'storage',
    view: 'same',
    name: 'Le stockage',
    line: 'Photos et applis dans un téléphone',
    set: { a: 3, b: 8, c: 1, d: 4, op: '+' },
    whole: { q: 128, unit: 'Go' },
    labels: ['les photos', 'les applis'],
    story: `Le téléphone de Yanis a $128$${NB}Go. Les photos prennent $\\dfrac{3}{8}$ de la place, les applis $\\dfrac{1}{4}$.`,
    say: (r, Q) => `En tout, $${fTex(r)}$ de la place est prise${NB}: ${Q(r)}.`,
  },
  {
    id: 'relay',
    view: 'same',
    name: 'Le relais',
    line: 'Le relais de Chloé, déjà commencé',
    set: { a: 3, b: 4, c: 1, d: 3, op: '−' },
    whole: { q: 1000, unit: 'm' },
    labels: ['son relais', 'déjà couru'],
    story: `Le relais de Chloé fait $\\dfrac{3}{4}$ de kilomètre. Elle en a déjà couru $\\dfrac{1}{3}$ de kilomètre.`,
    say: (r, Q) => `Il reste à Chloé $${fTex(r)}$ de kilomètre à courir${NB}: ${Q(r)}.`,
  },
  // —— fraction de… ——
  {
    id: 'recipe',
    view: 'product',
    name: 'Les crêpes pour 6',
    line: 'Une recette pour 4, pour 6 personnes',
    set: { a: 3, b: 2, c: 1, d: 2 },
    whole: { q: 1, unit: 'L' },
    labels: ['pour 6 au lieu de 4', 'de lait'],
    story: `Pour $4$ personnes, il faut $\\dfrac{1}{2}$${NB}L de lait. Malik en reçoit $6$${NB}: il prend les $\\dfrac{3}{2}$ de la recette.`,
    say: (r, Q) => `Pour $6$ personnes, il faut ${Q(r)} de lait.`,
  },
  {
    id: 'pizza',
    view: 'product',
    name: 'La pizza',
    line: 'Les deux tiers de ce qui restait',
    set: { a: 2, b: 3, c: 3, d: 4 },
    whole: null,
    labels: ['mangés par Inès', 'de la pizza restaient'],
    story: 'Il restait $\\dfrac{3}{4}$ de la pizza. Inès en mange les $\\dfrac{2}{3}$.',
    say: (r) => `Inès a mangé $${fTex(r)}$ de la pizza entière.`,
  },
  {
    id: 'vote',
    view: 'product',
    name: 'Le vote',
    line: 'La sortie de la classe de Hugo',
    set: { a: 2, b: 3, c: 3, d: 5 },
    whole: { q: 30, unit: 'élèves' },
    labels: ['veulent y aller à vélo', 'ont voté pour le parc'],
    story:
      'Dans la classe de Hugo, $30$ élèves. Les $\\dfrac{3}{5}$ votent pour le parc, et les $\\dfrac{2}{3}$ d’entre eux veulent y aller à vélo.',
    say: (r, Q) => `À vélo${NB}: $${fTex(r)}$ de la classe, soit ${Q(r)}.`,
  },
  // —— du reste ——
  {
    id: 'pocket',
    view: 'rest',
    name: 'L’argent de poche',
    line: 'Un quart, puis un tiers du reste',
    set: {
      shares: [
        { n: 1, d: 4, of: 'whole' },
        { n: 1, d: 3, of: 'rest' },
      ],
    },
    whole: { q: 40, unit: '€', money: true },
    labels: ['le cinéma', 'un manga', 'un goûter'],
    story: 'Emma a $40$ € pour le mois. Un quart pour le cinéma, puis un tiers de ce qui reste pour un manga.',
    say: (r, Q) => `Il reste à Emma ${Q(r)}${NB}: $${fTex(r)}$ de son argent.`,
  },
  {
    id: 'battery',
    view: 'rest',
    name: 'La batterie',
    line: 'Les jeux, puis les vidéos',
    set: {
      shares: [
        { n: 2, d: 5, of: 'whole' },
        { n: 1, d: 2, of: 'rest' },
      ],
    },
    whole: { q: 100, unit: '%' },
    labels: ['les jeux', 'les vidéos', 'la musique'],
    story:
      'Nathan part avec une batterie pleine. Les jeux en prennent $\\dfrac{2}{5}$, puis les vidéos la moitié du reste.',
    say: (r, Q) => `Le soir, la batterie de Nathan affiche ${Q(r)}.`,
  },
  {
    id: 'tank',
    view: 'rest',
    name: 'Le plein',
    line: 'Un cinquième, puis la moitié du reste',
    set: {
      shares: [
        { n: 1, d: 5, of: 'whole' },
        { n: 1, d: 2, of: 'rest' },
      ],
    },
    whole: { q: 60, unit: 'L' },
    labels: ['le matin', 'l’après-midi', 'le soir'],
    story: 'Le réservoir de la voiture de Louis tient $60$ L. Le matin, $\\dfrac{1}{5}$, puis la moitié du reste.',
    say: (r, Q) => `Il reste ${Q(r)} dans le réservoir.`,
  },
  {
    id: 'playlist',
    view: 'rest',
    name: 'La playlist',
    line: 'Rap, puis pop, puis électro',
    set: {
      shares: [
        { n: 1, d: 4, of: 'whole' },
        { n: 1, d: 3, of: 'rest' },
        { n: 1, d: 2, of: 'rest' },
      ],
    },
    whole: { q: 60, unit: 'titres' },
    labels: ['le rap', 'la pop', 'l’électro'],
    story:
      'La playlist de Lucas a $60$ titres. Un quart de rap, un tiers du reste de pop, la moitié du nouveau reste d’électro.',
    say: (r, Q) => `Il reste ${Q(r)} d’autres styles${NB}: $${fTex(r)}$ de la playlist.`,
  },
  // —— combien de fois ——
  {
    id: 'bottles',
    view: 'divide',
    name: 'Les gourdes',
    line: 'Six litres en gourdes de trois quarts',
    set: { a: 6, b: 1, c: 3, d: 4 },
    whole: { q: 1, unit: 'L' },
    labels: ['gourdes'],
    story: 'Zoé remplit des gourdes de $\\dfrac{3}{4}$ L avec un bidon de $6$ L.',
    say: (r) => `Zoé remplit $${fTex(r)}$ gourdes.`,
  },
  {
    id: 'paint',
    view: 'divide',
    name: 'La peinture',
    line: 'Combien de couches sur la porte ?',
    set: { a: 3, b: 2, c: 3, d: 8 },
    whole: { q: 1, unit: 'L' },
    labels: ['couches'],
    story: 'Il reste $\\dfrac{3}{2}$ L de peinture à Tom. Une couche sur sa porte en prend $\\dfrac{3}{8}$ L.',
    say: (r) => `Tom peut passer $${fTex(r)}$ couches.`,
  },
  {
    id: 'cup',
    view: 'divide',
    name: 'Le verre doseur',
    line: 'Trois quarts de litre avec un verre d’un huitième',
    set: { a: 3, b: 4, c: 1, d: 8 },
    whole: { q: 1, unit: 'L' },
    labels: ['verres'],
    story: 'La recette de Manon demande $\\dfrac{3}{4}$ L de lait. Son verre doseur contient $\\dfrac{1}{8}$ L.',
    say: (r) => `Manon remplit son verre $${fTex(r)}$ fois.`,
  },
  // —— priorités ——
  {
    id: 'cake',
    view: 'chain',
    name: 'Le gâteau',
    line: 'Un quart, plus un sixième des trois quarts',
    set: { fr: [f(1, 4), f(1, 6), f(3, 4)], ops: ['+', '×'], par: 'none' },
    whole: null,
    story: 'Jade a $\\dfrac{1}{4}$ du gâteau. On lui donne aussi $\\dfrac{1}{6}$ des $\\dfrac{3}{4}$ qui restaient.',
    say: (r) => `Jade a en tout $${fTex(r)}$ du gâteau.`,
  },
  {
    id: 'download',
    view: 'chain',
    name: 'Le téléchargement',
    line: 'La nuit, les quatre cinquièmes du reste',
    set: { fr: [f(3, 8), f(4, 5), f(5, 8)], ops: ['+', '×'], par: 'none' },
    whole: { q: 100, unit: '%' },
    story:
      'Le jeu d’Adam est téléchargé aux $\\dfrac{3}{8}$. La nuit, la box télécharge les $\\dfrac{4}{5}$ des $\\dfrac{5}{8}$ restants.',
    say: (r, Q) => `Au matin, le jeu est téléchargé à ${Q(r)}.`,
  },
  {
    id: 'screen',
    view: 'chain',
    name: 'Le temps d’écran',
    line: 'Ce qui reste, puis les quatre cinquièmes',
    set: { fr: [f(5, 6), f(1, 3), f(4, 5)], ops: ['−', '×'], par: 'left' },
    whole: { q: 60, unit: 'min' },
    story:
      'Lina a droit à $\\dfrac{5}{6}$ h d’écran. Elle en a pris $\\dfrac{1}{3}$ h, puis joue les $\\dfrac{4}{5}$ de ce qui reste.',
    say: (r, Q) => `Lina joue $${fTex(r)}$ h, c’est-à-dire ${Q(r)}.`,
  },
];
export const situationOf = (id) => SITUATIONS.find((s) => s.id === id) ?? SITUATIONS[0];

/** What « À moi » opens in each view. */
const FREE = {
  same: { a: 1, b: 2, c: 1, d: 3, op: '+' },
  product: { a: 2, b: 3, c: 3, d: 4 },
  rest: {
    shares: [
      { n: 1, d: 3, of: 'whole' },
      { n: 1, d: 4, of: 'rest' },
    ],
  },
  divide: { a: 2, b: 1, c: 2, d: 3 },
  chain: { fr: [f(1, 2), f(1, 2), f(1, 3)], ops: ['+', '×'], par: 'none' },
};

/** The settings of a view when a situation (or « À moi ») opens it: alive, already filled. */
export function settingsOf(view, sitId) {
  const s = situationOf(sitId);
  const set = s.view === view ? s.set : FREE[view];
  if (view === 'same') return { ...set, ka: 1, kb: 1, joined: false };
  if (view === 'rest') return { shares: set.shares.map((x) => ({ ...x })), taken: 1 };
  if (view === 'divide') return { ...set, poured: Math.floor(valueOf(div(F(set.a, set.b), F(set.c, set.d)))) };
  if (view === 'chain') return { fr: set.fr.map((x) => [...x]), ops: [...set.ops], par: set.par, done: 0 };
  return { ...set };
}

// ───────────────────────── même découpe ─────────────────────────

export const MAX_PARTS = 24;
/** Bring two fractions and their re-cuts back to what the bars can show: proper fractions, at most 24 parts a bar. */
export function fixSame(s) {
  const b = clamp(s.b, 1, 12);
  const d = clamp(s.d, 1, 12);
  return {
    a: clamp(s.a, 1, b),
    b,
    c: clamp(s.c, 1, d),
    d,
    op: s.op === '−' ? '−' : '+',
    ka: clamp(s.ka ?? 1, 1, Math.floor(MAX_PARTS / b)),
    kb: clamp(s.kb ?? 1, 1, Math.floor(MAX_PARTS / d)),
    joined: !!s.joined,
  };
}
/** Everything the bars show: the parts of each bar after its re-cut, whether they share one cut, the result. */
export function sameOf(raw) {
  const s = fixSame(raw);
  const pa = s.b * s.ka;
  const pb = s.d * s.kb;
  const m = lcm(s.b, s.d);
  const A = F(s.a, s.b);
  const B = F(s.c, s.d);
  return {
    ...s,
    pa,
    pb,
    na: s.a * s.ka,
    nb: s.c * s.kb,
    shared: pa === pb,
    common: m,
    reachable: m <= MAX_PARTS,
    r: s.op === '+' ? add(A, B) : sub(A, B),
  };
}
const chainEq = (xs) => xs.filter((x, i) => i === 0 || x !== xs[i - 1]).join(' = ');
const opTex = (op) => ({ '+': '+', '−': '-', '×': '\\times', '÷': '\\div' })[op];
/** The formula line of the bars. */
export function sameTex(raw) {
  const s = sameOf(raw);
  const o = opTex(s.op);
  const start = `\\dfrac{${s.a}}{${s.b}} ${o} \\dfrac{${s.c}}{${s.d}}`;
  const cut = `\\dfrac{${s.na}}{${s.pa}} ${o} \\dfrac{${s.nb}}{${s.pb}}`;
  if (!s.shared) return `${chainEq([start, cut])} = \\;?`;
  const raw2 = `\\dfrac{${s.op === '+' ? s.na + s.nb : s.na - s.nb}}{${s.pa}}`;
  return chainEq([start, cut, raw2, fTex(s.r)]);
}
/** What the bars show, in words. */
export function sameWords(raw) {
  const s = sameOf(raw);
  if (!s.shared)
    return [
      `En haut, des ${partName(s.pa)}${NN}; en bas, des ${partName(s.pb)}. Les parts n’ont pas la même taille${NB}: on ne peut pas encore les compter ensemble.`,
      s.reachable
        ? `Les deux barres peuvent être coupées en ${partName(s.common)}.`
        : `Une découpe commune demanderait $${s.common}$ parts${NB}: plus que la barre n’en montre.`,
    ];
  const n = s.op === '+' ? s.na + s.nb : s.na - s.nb;
  const verb = s.op === '+' ? 'mises bout à bout' : 'retirées';
  return [
    `Les deux barres sont coupées en ${partName(s.pa)}${NB}: les parts ont la même taille.`,
    `$${s.na}$ parts ${s.op === '+' ? 'et' : 'moins'} $${s.nb}$ parts ${verb}${NB}: $${n}$ ${partName(s.pa)}, c’est-à-dire $${fTex(s.r)}$.`,
  ];
}

// ───────────────────────── fraction de… (the area) ─────────────────────────

/** The square: columns (a of b, a up to 2b: two squares side by side), rows (c of d). */
export function fixProduct(s) {
  const b = clamp(s.b, 1, 6);
  const d = clamp(s.d, 1, 6);
  return { a: clamp(s.a, 1, 2 * b), b, c: clamp(s.c, 1, d), d };
}
export function productOf(raw) {
  const s = fixProduct(raw);
  return { ...s, cells: s.a * s.c, total: s.b * s.d, squares: s.a > s.b ? 2 : 1, r: mul(F(s.a, s.b), F(s.c, s.d)) };
}
export function productTex(raw) {
  const s = productOf(raw);
  return chainEq([
    `\\dfrac{${s.a}}{${s.b}} \\times \\dfrac{${s.c}}{${s.d}}`,
    `\\dfrac{${s.a} \\times ${s.c}}{${s.b} \\times ${s.d}}`,
    `\\dfrac{${s.cells}}{${s.total}}`,
    fTex(s.r),
  ]);
}
export function productWords(raw) {
  const s = productOf(raw);
  return [
    `Les lignes coupent le carré en $${s.d}$, les colonnes en $${s.b}$${NB}: $${s.total}$ petites cases dans un carré.`,
    `$${s.c}$ lignes sur $${s.d}$, puis $${s.a}$ colonnes sur $${s.b}$${NB}: $${s.a} \\times ${s.c} = ${s.cells}$ cases se croisent.`,
    `Les $${fTex(F(s.a, s.b))}$ de $${fTex(F(s.c, s.d))}$, c’est $${s.cells}$ cases sur $${s.total}$${NB}: $${fTex(s.r)}$${s.squares > 1 ? ', plus grand que la part de départ' : ''}.`,
  ];
}

// ───────────────────────── du reste ─────────────────────────

export const MAX_SHARES = 3;
export function fixShares(shares) {
  return (shares?.length ? shares : FREE.rest.shares).slice(0, MAX_SHARES).map((x, i) => {
    const d = clamp(x.d, 2, 12);
    return { n: clamp(x.n, 1, d - 1), d, of: i === 0 ? 'whole' : x.of === 'whole' ? 'whole' : 'rest' };
  });
}
/**
 * The shares taken one after the other. Each step: `base` what its fraction is taken of (the whole, or what is left),
 * `part` its part of the WHOLE, `before` / `after` what is left, `over` when the share asks more than is left (then
 * only what is left is taken), `ghost` the part it would be of the other base (« du tout » ↔ « du reste »).
 */
export function restTrail(raw) {
  const shares = fixShares(raw);
  let left = F(1);
  return shares.map((x) => {
    const before = left;
    const base = x.of === 'rest' ? before : F(1);
    const asked = mul(F(x.n, x.d), base);
    const over = valueOf(asked) > valueOf(before);
    const part = over ? before : asked;
    left = sub(before, part);
    const other = mul(F(x.n, x.d), x.of === 'rest' ? F(1) : before);
    return { ...x, before, base, asked, part, after: left, over, ghost: other };
  });
}
/** The formula line after `taken` shares. */
export function restTex(raw, taken) {
  const t = restTrail(raw).slice(0, Math.max(1, taken));
  const last = t.at(-1);
  const sh = `\\dfrac{${last.n}}{${last.d}}`;
  const head = last.of === 'rest' ? `${sh} \\times ${fTex(last.before)}` : `${sh} \\text{ du tout}`;
  const steps = [head, fTex(last.asked)];
  const left = `\\text{il reste } ${fTex(last.after)}`;
  return `${chainEq(steps)} \\qquad ${left}`;
}
export function restWords(raw, taken, whole) {
  const t = restTrail(raw);
  const out = [];
  // the last share taken (the earlier ones are written on their cards), then what the next one cuts
  const from = Math.max(0, taken - 1);
  t.slice(from, taken).forEach((x, k) => {
    const i = from + k;
    const sh = `$\\dfrac{${x.n}}{${x.d}}$`;
    const what = x.of === 'rest' ? `${sh} de ce qui reste ($${fTex(x.before)}$)` : `${sh} du tout`;
    out.push(
      `Part ${i + 1}${NB}: ${what} = $${fTex(x.asked)}$ du tout, ${qty(x.part, whole)}${x.over ? `${NN}; il ne restait que $${fTex(x.before)}$` : ''}.`,
    );
  });
  const next = t[taken];
  if (next)
    out.push(
      next.of === 'rest'
        ? `La part ${taken + 1} se prend dans ce qui reste${NB}: le reste devient le nouveau tout, coupé en $${next.d}$.`
        : `La part ${taken + 1} se prend dans le tout${NB}: le tout est coupé en $${next.d}$.`,
    );
  return out;
}

// ───────────────────────── combien de fois ─────────────────────────

const MAX_TOTAL = 6;
export function fixDivide(s) {
  const b = clamp(s.b, 1, 4);
  const d = clamp(s.d, 1, 8);
  return { a: clamp(s.a, 1, MAX_TOTAL * b), b, c: clamp(s.c, 1, d), d };
}
/** How many cups in the total: the quotient, its whole number of cups, what is left (in cups and in the unit). */
export function divideOf(raw) {
  const s = fixDivide(raw);
  const T = F(s.a, s.b);
  const cup = F(s.c, s.d);
  const q = div(T, cup);
  const whole = Math.floor(valueOf(q));
  return { ...s, T, cup, q, whole, left: sub(q, F(whole)), leftQty: sub(T, mul(F(whole), cup)), inv: F(s.d, s.c) };
}
export function divideTex(raw) {
  const s = divideOf(raw);
  return chainEq([
    `${fTex(s.T)} \\div ${fTex(s.cup)}`,
    `${fTex(s.T)} \\times ${fTex(s.inv)}`,
    `\\dfrac{${s.a} \\times ${s.d}}{${s.b} \\times ${s.c}}`,
    fTex(s.q),
  ]);
}
export function divideWords(raw, poured) {
  const s = divideOf(raw);
  const out = [
    `$${poured}$ ${poured > 1 ? 'verres versés' : 'verre versé'} sur $${s.whole}$ pleins possibles.`,
    `Dans $${fTex(s.T)}$, $${fTex(s.cup)}$ tient $${fTex(s.q)}$ fois.`,
  ];
  if (s.left[0] !== 0)
    out.push(`Après $${s.whole}$ verres pleins, il reste $${fTex(s.leftQty)}$${NB}: $${fTex(s.left)}$ de verre.`);
  out.push(`Diviser par $${fTex(s.cup)}$, c’est multiplier par son inverse, $${fTex(s.inv)}$.`);
  return out;
}

// ───────────────────────── priorités ─────────────────────────

const OPS = ['+', '−', '×', '÷'];
export const nextOp = (op) => OPS[(OPS.indexOf(op) + 1) % OPS.length];
export function fixChain(s) {
  const fr = [0, 1, 2].map((i) => {
    const x = s.fr?.[i] ?? FREE.chain.fr[i];
    const d = clamp(x[1], 1, 12);
    return [clamp(x[0], 1, 12), d];
  });
  const ops = [0, 1].map((i) => (OPS.includes(s.ops?.[i]) ? s.ops[i] : FREE.chain.ops[i]));
  return { fr, ops, par: ['none', 'left', 'right'].includes(s.par) ? s.par : 'none' };
}
/** The tokens of the vault's calculations (`math.js › exprT`): fractions, operators, parentheses. */
export function tokensOf(raw) {
  const { fr, ops, par } = fixChain(raw);
  const [x, y, z] = fr.map((p) => F(...p));
  if (par === 'left') return ['(', x, ops[0], y, ')', ops[1], z];
  if (par === 'right') return [x, ops[0], '(', y, ops[1], z, ')'];
  return [x, ops[0], y, ops[1], z];
}
/** The index of the operation computed first (the priorities). */
const firstAt = (tokens) => tokens.findIndex((_, i) => legal(tokens, i));
/** The lines of the calculation, step by step: [{ tokens, at }] (`at`: the operation done to reach the next line). */
export function chainTrail(raw) {
  const lines = [];
  let t = tokensOf(raw);
  while (t.length > 1) {
    const at = firstAt(t);
    lines.push({ tokens: t, at });
    try {
      t = step(t, at);
    } catch {
      return { lines, zero: true, r: null };
    }
  }
  lines.push({ tokens: t, at: -1 });
  return { lines, zero: false, r: t[0] };
}
/** The same three fractions computed from left to right, parentheses first but no other priority. */
export function leftToRight(raw) {
  const { fr, ops, par } = fixChain(raw);
  const [x, y, z] = fr.map((p) => F(...p));
  const DO = { '+': add, '−': sub, '×': mul, '÷': div };
  try {
    if (par === 'right') return DO[ops[0]](x, DO[ops[1]](y, z));
    return DO[ops[1]](DO[ops[0]](x, y), z);
  } catch {
    return null;
  }
}
const tokTex = (t) =>
  Array.isArray(t) ? (t[0] < 0 ? `\\left(${fTex(t)}\\right)` : fTex(t)) : ({ '(': '(', ')': ')' }[t] ?? opTex(t));
/** One line as TeX; the operation done first is braced « d’abord ». */
export function lineTex(tokens, at = -1) {
  if (at < 1) return tokens.map(tokTex).join(' ');
  const before = tokens
    .slice(0, at - 1)
    .map(tokTex)
    .join(' ');
  const after = tokens
    .slice(at + 2)
    .map(tokTex)
    .join(' ');
  const hot = `\\underbrace{${tokTex(tokens[at - 1])} ${tokTex(tokens[at])} ${tokTex(tokens[at + 1])}}_{\\text{d’abord}}`;
  return [before, hot, after].filter(Boolean).join(' ');
}
export function chainTex(raw, done) {
  const { lines, zero } = chainTrail(raw);
  const k = Math.min(done, lines.length - 1);
  const shown = lines.slice(0, k + 1).map((l) => l.tokens.map(tokTex).join(' '));
  return `${chainEq(shown)}${zero && k === lines.length - 1 ? ' = \\;?' : ''}`;
}
/** Why the operation at `i` of the current line is not done first, in the lesson's words; null when it is. */
export function waitWords(tokens, i) {
  const w = why(tokens, i);
  if (w === null) return null;
  const at = firstAt(tokens);
  const first = `$${tokTex(tokens[at - 1])} ${tokTex(tokens[at])} ${tokTex(tokens[at + 1])}$`;
  if (w.includes('parenthèse')) return `La parenthèse passe d’abord${NB}: ${first} se calcule avant.`;
  if (w.includes('multiplication')) return `La multiplication et la division passent d’abord${NB}: ${first}.`;
  return `À priorité égale, de gauche à droite${NB}: ${first} d’abord.`;
}
export function chainWords(raw, done) {
  const { lines, zero, r } = chainTrail(raw);
  const ltr = leftToRight(raw);
  const out = [];
  const k = Math.min(done, lines.length - 1);
  const cur = lines[k];
  if (cur.at > 0) {
    const o = cur.tokens[cur.at];
    out.push(
      `Ligne ${k + 1}${NB}: on calcule d’abord $${tokTex(cur.tokens[cur.at - 1])} ${opTex(o)} ${tokTex(cur.tokens[cur.at + 1])}$.`,
    );
  } else if (!zero) out.push(`Le calcul est fini${NB}: $${fTex(r)}$, sous forme irréductible.`);
  if (zero) out.push(`Une division par $0$ arrive${NB}: ce calcul n’a pas de résultat.`);
  if (r && ltr)
    out.push(
      valueOf(ltr) === valueOf(r)
        ? `De gauche à droite, sans les priorités${NB}: $${fTex(ltr)}$, le même nombre ici.`
        : `De gauche à droite, sans les priorités${NB}: $${fTex(ltr)}$, un autre nombre.`,
    );
  return out;
}
