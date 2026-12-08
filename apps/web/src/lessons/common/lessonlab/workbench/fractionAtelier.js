/**
 * « L’atelier des fractions » (`tools/FractionAtelier.jsx`, its lesson in `tools.js`) — THE PURE PART, tested by
 * `fractionAtelier.test.js`. A fraction of a real situation (or his own), and the divisions he makes of its two terms:
 * a PATH of divisors, each dividing the numerator AND the denominator of the writing before it. Every view reads that
 * path: the writings it went through (the formula line, the staircase), the pieces of a divisor laid along the strip,
 * the prime factors struck in pairs, the point of the number line (the same for every writing), the percentage and the
 * decimal. The PGCD, the common divisors and the prime factors are the world's (`kit/authoring/numbers.js`,
 * `divisorIsles/factorLadder.js`), never rewritten.
 */
import { formatFr, texFr } from '@smarter-academy/core';
import { agreed, commonDivisors, gcd } from '../../gameworld/kit/authoring/numbers';
import { primeFactors } from '../../gameworld/divisorIsles/factorLadder';

const NB = ' ';

// ───────────────────────── writing numbers ─────────────────────────

/** A whole number in TeX, grouped by thousands: 1\,920. */
export const nTex = (n) => texFr(n);
/** A fraction in TeX: \dfrac{18}{24}. */
export const fracTex = (n, d) => `\\dfrac{${nTex(n)}}{${nTex(d)}}`;
/** PGCD(a ; b) in TeX. */
export const pgcdTex = (a, b) => `\\mathrm{PGCD}(${nTex(a)}\\,;\\,${nTex(b)})`;
/** A whole number in plain text (thin no-break space between thousands). */
const nText = (n) => formatFr(n);

// ───────────────────────── the situations ─────────────────────────

/**
 * The wall of situations: `n` over `d`, true numbers of a 14-year-old's week in France. `tell` the situation in one or
 * two sentences; `top` and `bottom` what the two terms count ([singular, plural], the unit glued to the number) and
 * `link` the word between them (« C’est comme 3 buts pour 4 tirs. »); `look` the drawing of « Le partage ».
 * Several land on the same point on purpose (18/24, 45/60, 36/48: three quarters).
 */
export const SITUATIONS = [
  {
    id: 'free',
    icon: '✏️',
    name: 'À moi',
    line: 'Ta fraction, tes nombres',
    n: 36,
    d: 48,
    look: 'pie',
    tell: 'Choisis le numérateur et le dénominateur avec − et +, puis simplifie.',
    top: null,
  },
  {
    id: 'goals',
    icon: '⚽',
    name: 'Les tirs au but',
    line: '18 buts sur 24 tirs',
    n: 18,
    d: 24,
    look: 'pie',
    tell: 'À l’entraînement, Inès tente 24 tirs au but. Elle en marque 18.',
    top: ['but', 'buts'],
    link: 'pour',
    bottom: ['tir', 'tirs'],
  },
  {
    id: 'lesson',
    icon: '⏰',
    name: 'Le cours de maths',
    line: `45${NB}min sur 60${NB}min`,
    n: 45,
    d: 60,
    look: 'clock',
    tell: `Le cours dure 60${NB}min. Il s’est écoulé 45${NB}min.`,
    top: ['minute passée', 'minutes passées'],
    link: 'sur',
    bottom: ['minute', 'minutes'],
  },
  {
    id: 'gear',
    icon: '⚙️',
    name: 'Les roues dentées',
    line: '36 dents contre 48',
    n: 36,
    d: 48,
    look: 'gear',
    tell: 'Deux roues dentées tournent ensemble. La petite a 36 dents, la grande 48.',
    top: ['tour de la grande roue', 'tours de la grande roue'],
    link: 'pour',
    bottom: ['tour de la petite', 'tours de la petite'],
  },
  {
    id: 'battery',
    icon: '🎧',
    name: 'La batterie du casque',
    line: `18${NB}h sur 30${NB}h`,
    n: 18,
    d: 30,
    look: 'battery',
    tell: `Le casque sans fil de Lucas tient 30${NB}h. Il l’a déjà utilisé 18${NB}h.`,
    top: ['heure utilisée', 'heures utilisées'],
    link: 'sur',
    bottom: ['heure', 'heures'],
  },
  {
    id: 'crepes',
    icon: '🥞',
    name: 'Les crêpes',
    line: `250${NB}g d’un paquet de 1${NB}kg`,
    n: 250,
    d: 1000,
    look: 'bar',
    tell: `Pour les crêpes, Léa prend 250${NB}g de farine dans un paquet de 1${NB}kg, soit ${nText(1000)}${NB}g.`,
    top: ['g pris', 'g pris'],
    link: 'sur',
    bottom: ['g', 'g'],
  },
  {
    id: 'download',
    icon: '📥',
    name: 'Le téléchargement',
    line: `360${NB}Mo sur 840${NB}Mo`,
    n: 360,
    d: 840,
    look: 'bar',
    tell: `Nathan télécharge un jeu de 840${NB}Mo. 360${NB}Mo sont déjà arrivés.`,
    top: ['Mo arrivé', 'Mo arrivés'],
    link: 'sur',
    bottom: ['Mo', 'Mo'],
  },
  {
    id: 'votes',
    icon: '🗳️',
    name: 'L’élection du délégué',
    line: '16 voix sur 28 votants',
    n: 16,
    d: 28,
    look: 'pie',
    tell: 'Les 28 élèves de la classe votent. Chloé obtient 16 voix.',
    top: ['voix pour Chloé', 'voix pour Chloé'],
    link: 'sur',
    bottom: ['votant', 'votants'],
  },
  {
    id: 'playlist',
    icon: '🎵',
    name: 'La playlist',
    line: '15 titres écoutés sur 40',
    n: 15,
    d: 40,
    look: 'bar',
    tell: 'La playlist d’Adam compte 40 titres. Il en a écouté 15.',
    top: ['titre écouté', 'titres écoutés'],
    link: 'sur',
    bottom: ['titre', 'titres'],
  },
  {
    id: 'sales',
    icon: '🏷️',
    name: 'Les soldes',
    line: `30${NB}€ de remise sur 120${NB}€`,
    n: 30,
    d: 120,
    look: 'bar',
    tell: `Un sweat coûte 120${NB}€. Pendant les soldes, il y a 30${NB}€ de remise.`,
    top: ['€ de remise', '€ de remise'],
    link: 'pour',
    bottom: ['€ de prix', '€ de prix'],
  },
  {
    id: 'screen',
    icon: '🖥️',
    name: 'Le format de l’écran',
    line: `${nText(1920)} pixels sur ${nText(1080)}`,
    n: 1920,
    d: 1080,
    look: 'bar',
    tell: `Un écran Full HD a ${nText(1920)} pixels de large et ${nText(1080)} pixels de haut.`,
    top: ['pixel de large', 'pixels de large'],
    link: 'pour',
    bottom: ['pixel de haut', 'pixels de haut'],
  },
  {
    id: 'pizza',
    icon: '🍕',
    name: 'La pizza',
    line: '4 parts sur 12',
    n: 4,
    d: 12,
    look: 'pizza',
    tell: 'La pizza est coupée en 12 parts. Hugo en mange 4.',
    top: ['part mangée', 'parts mangées'],
    link: 'sur',
    bottom: ['part', 'parts'],
  },
  {
    id: 'chocolate',
    icon: '🍫',
    name: 'La tablette',
    line: '9 carrés sur 24',
    n: 9,
    d: 24,
    look: 'tablet',
    tell: 'La tablette de chocolat a 24 carrés. Emma en mange 9.',
    top: ['carré mangé', 'carrés mangés'],
    link: 'sur',
    bottom: ['carré', 'carrés'],
  },
  {
    id: 'series',
    icon: '📺',
    name: 'La série',
    line: '7 épisodes vus sur 10',
    n: 7,
    d: 10,
    look: 'bar',
    tell: 'La série compte 10 épisodes. Jade en a vu 7.',
    top: ['épisode vu', 'épisodes vus'],
    link: 'sur',
    bottom: ['épisode', 'épisodes'],
  },
  {
    id: 'bus',
    icon: '🚌',
    name: 'Le trajet du matin',
    line: `20${NB}min de bus sur 50`,
    n: 20,
    d: 50,
    look: 'bar',
    tell: `Yanis met 50${NB}min pour aller au collège, dont 20${NB}min de bus.`,
    top: ['minute de bus', 'minutes de bus'],
    link: 'sur',
    bottom: ['minute de trajet', 'minutes de trajet'],
  },
];
export const situationOf = (id) => SITUATIONS.find((s) => s.id === id) ?? SITUATIONS[0];

/** The situations whose fraction is the same number as `id`'s (cross-multiplication), `id` left out. */
export const sameAs = (id) => {
  const s = situationOf(id);
  return SITUATIONS.filter((o) => o.id !== s.id && o.id !== 'free' && o.n * s.d === s.n * o.d);
};

/**
 * The flags of the number line: every distinct number of the wall (« À moi » left out), smallest first —
 * { a, b (irreducible), ids, level } — `level` 0, 1, 2 in turn, so that close flags stand at different heights.
 */
export function flagsOf() {
  const out = [];
  for (const s of SITUATIONS.filter((x) => x.id !== 'free')) {
    const g = gcd(s.n, s.d);
    const [a, b] = [s.n / g, s.d / g];
    const f = out.find((x) => x.a === a && x.b === b);
    if (f) f.ids.push(s.id);
    else out.push({ a, b, ids: [s.id] });
  }
  return out.sort((x, y) => x.a / x.b - y.a / y.b).map((f, i) => ({ ...f, level: i % 3 }));
}

// ───────────────────────── the free fraction ─────────────────────────

/** In « À moi »: the denominator from 1 to 240, the numerator from 1 to twice the denominator (the line goes to 2). */
export const FREE_MAX = 240;
export function clampFree(n, d) {
  const dd = Math.max(1, Math.min(FREE_MAX, Math.round(d)));
  return { n: Math.max(1, Math.min(FREE_MAX, 2 * dd, Math.round(n))), d: dd };
}

// ───────────────────────── the path of divisions ─────────────────────────

export const canDivide = (n, d, k) => Number.isInteger(k) && k > 1 && n % k === 0 && d % k === 0;

/** The writings the path went through: [{ n, d, k }] — the first is the situation's (k null), each next divided by k. */
export function writingsOf(n0, d0, path) {
  const out = [{ n: n0, d: d0, k: null }];
  for (const k of path) {
    const { n, d } = out.at(-1);
    if (!canDivide(n, d, k)) break;
    out.push({ n: n / k, d: d / k, k });
  }
  return out;
}
export const currentOf = (n0, d0, path) => writingsOf(n0, d0, path).at(-1);

/** The lengths of piece the stepper and the ruler offer: from 2 to the smaller term (120 at most). */
export const kRange = (n, d) => [2, Math.max(2, Math.min(n, d, 120))];
export const clampK = (k, n, d) => {
  const [lo, hi] = kRange(n, d);
  return Math.max(lo, Math.min(hi, Math.round(k)));
};
/** The divisor a fresh fraction offers first: its smallest common divisor above 1, else 2. */
export const firstK = (n, d) => commonDivisors(n, d).find((x) => x > 1) ?? 2;

/** The common divisors above 1, as chips: all of them, or the seven smallest and the largest (the PGCD). */
export function commonChips(n, d) {
  const all = commonDivisors(n, d).filter((x) => x > 1);
  return all.length > 8 ? [...all.slice(0, 7), all.at(-1)] : all;
}

/** The routes to the irreducible writing: in one step (÷ PGCD), and one prime at a time (smallest first). */
export const pgcdRoute = (n, d) => (gcd(n, d) > 1 ? [gcd(n, d)] : []);
export const primeRoute = (n, d) => (gcd(n, d) > 1 ? primeFactors(gcd(n, d)) : []);

/**
 * The height of a step of the staircase, from 1 (the denominator d0 of the start) down to 0 (b, the irreducible one),
 * on a logarithmic scale: the same writing stands at the same height on every path.
 */
export const stepLevel = (d, d0, b) => (d0 > b ? Math.log(d / b) / Math.log(d0 / b) : 0);

/** The formula line: the writings (the middle ones folded beyond five) and, in blue, the division by k in view. */
export function chainTex(writings, k) {
  const shown =
    writings.length > 5
      ? [
          ...writings.slice(0, 1).map((w) => fracTex(w.n, w.d)),
          '\\cdots',
          ...writings.slice(-3).map((w) => fracTex(w.n, w.d)),
        ]
      : writings.map((w) => fracTex(w.n, w.d));
  const { n, d } = writings.at(-1);
  const next = canDivide(n, d, k)
    ? ` = \\textcolor{#3b6fd4}{\\dfrac{${nTex(n)} \\div ${nTex(k)}}{${nTex(d)} \\div ${nTex(k)}}}`
    : '';
  return `${shown.join(' = ')}${next}`;
}

// ───────────────────────── the strip: pieces of k laid from 0 ─────────────────────────

/**
 * The pieces of k cells laid along the strip from 0: how the lit part (n cells) and the whole (d cells) fall —
 * n = k × q + r and d = k × q + r. `verdict`: both (k divides both: they end on joints), top (only n), bottom (only d),
 * none.
 */
export function piecesOf(n, d, k) {
  const top = { q: Math.floor(n / k), r: n % k };
  const bottom = { q: Math.floor(d / k), r: d % k };
  const verdict = !top.r && !bottom.r ? 'both' : !top.r ? 'top' : !bottom.r ? 'bottom' : 'none';
  return { top, bottom, verdict, count: Math.ceil(Math.max(n, d) / k) };
}
/** n = k × q (+ r) in TeX. */
export const splitTex = (n, k, { q, r }) => `${nTex(n)} = ${nTex(k)} \\times ${nTex(q)}${r ? ` + ${nTex(r)}` : ''}`;

/** What the strip shows with pieces of k, in words. */
export function pieceWords(n, d, k) {
  const { verdict } = piecesOf(n, d, k);
  const K = `$${nTex(k)}$`;
  if (verdict === 'both')
    return `Morceaux de ${K} cases${NB}: le bout allumé et le bout de la bande tombent sur une jointure. Les cases se regroupent par ${K}.`;
  if (verdict === 'top')
    return `Morceaux de ${K} cases${NB}: le bout allumé tombe sur une jointure, le bout de la bande au milieu d’un morceau.`;
  if (verdict === 'bottom')
    return `Morceaux de ${K} cases${NB}: le bout de la bande tombe sur une jointure, le bout allumé au milieu d’un morceau.`;
  return `Morceaux de ${K} cases${NB}: ni le bout allumé ni le bout de la bande ne tombent sur une jointure.`;
}

// ───────────────────────── the prime factors ─────────────────────────

/**
 * The prime factors of the situation's two terms as tiles, those the path divided away STRUCK (a pair: one above,
 * one below). → { top: [{ p, struck }], bottom: [...] }. 1 has no tile.
 */
export function tilesOf(n0, d0, path) {
  const { n } = currentOf(n0, d0, path);
  const gone = n0 / n > 1 ? primeFactors(n0 / n) : [];
  const strike = (m) => {
    const tiles = m > 1 ? primeFactors(m).map((p) => ({ p, struck: false })) : [];
    for (const p of gone) {
      const t = tiles.find((x) => x.p === p && !x.struck);
      if (t) t.struck = true;
    }
    return tiles;
  };
  return { top: strike(n0), bottom: strike(d0) };
}
/** The primes still standing above AND below: each may be struck as a pair. */
export function pairsLeft({ top, bottom }) {
  const up = top.filter((t) => !t.struck).map((t) => t.p);
  const down = bottom.filter((t) => !t.struck).map((t) => t.p);
  return [...new Set(up.filter((p) => down.includes(p)))];
}
/** The decomposition with its struck factors: \dfrac{\cancel{2} \times 3}{\cancel{2} \times 2} = \dfrac{3}{2}. */
export function cancelTex(n0, d0, path) {
  const { top, bottom } = tilesOf(n0, d0, path);
  const side = (tiles) =>
    tiles.length ? tiles.map((t) => (t.struck ? `\\cancel{${nTex(t.p)}}` : nTex(t.p))).join(' \\times ') : '1';
  const { n, d } = currentOf(n0, d0, path);
  const head = `\\dfrac{${side(top)}}{${side(bottom)}}`;
  return n === n0 ? head : `${head} = ${fracTex(n, d)}`;
}

// ───────────────────────── the same quantity, read another way ─────────────────────────

const comma = (s) => s.replace('.', '{,}');
const twosFives = (b) => {
  let m = b;
  let e2 = 0;
  let e5 = 0;
  while (m % 2 === 0) [m, e2] = [m / 2, e2 + 1];
  while (m % 5 === 0) [m, e5] = [m / 5, e5 + 1];
  return { rest: m, places: Math.max(e2, e5) };
};
/** n ÷ d as a decimal, in TeX: exact (0{,}75) when the irreducible denominator is made of 2 and 5, else ≈ to 3 places. */
export function decimalOf(n, d) {
  const g = gcd(n, d);
  const { rest, places } = twosFives(d / g);
  if (rest === 1) return { exact: true, tex: comma((n / d).toFixed(places)) };
  return { exact: false, tex: comma((n / d).toFixed(3)) };
}
/** n ÷ d as a percentage, in TeX: exact up to two places (37{,}5\,\%), else ≈ to one place. */
export function percentOf(n, d) {
  const g = gcd(100 * n, d);
  const { rest, places } = twosFives(d / g);
  const v = (100 * n) / d;
  if (rest === 1 && places <= 2) return { exact: true, tex: `${comma(v.toFixed(places))}\\,\\%`, value: v };
  return { exact: false, tex: `${comma(v.toFixed(1))}\\,\\%`, value: v };
}

/** The situation, said with the writing n/d: « C’est comme 3 buts pour 4 tirs. » (null for « À moi »). */
export function sayOf(sit, n, d) {
  if (!sit.top) return null;
  return `C’est comme $${nTex(n)}$${NB}${agreed(n, sit.top)} ${sit.link} $${nTex(d)}$${NB}${agreed(d, sit.bottom)}.`;
}

/** The common divisors of the writing in view, in words. */
export function commonWords(n, d) {
  const g = gcd(n, d);
  if (g === 1)
    return `Seul $1$ divise $${nTex(n)}$ et $${nTex(d)}$${NB}: la fraction $${fracTex(n, d)}$ est irréductible.`;
  return `Le plus grand${NB}: $${pgcdTex(n, d)} = ${nTex(g)}$. Diviser par lui mène à $${fracTex(n / g, d / g)}$ en une fois.`;
}

/** The path in words. */
export function pathWords(writings) {
  const ks = writings.slice(1).map((w) => `$${nTex(w.k)}$`);
  if (!ks.length) return 'Aucune division pour l’instant.';
  const list = ks.length === 1 ? ks[0] : `${ks.slice(0, -1).join(', puis par ')}, puis par ${ks.at(-1)}`;
  return `Tu as divisé en haut et en bas par ${list}.`;
}

// ───────────────────────── drawings ─────────────────────────

/** A d-cell rectangle as a grid: rows × cols = d, as square as can be (rows ≤ cols); null beyond 120 cells. */
export function gridOf(d) {
  if (d > 120) return null;
  let rows = 1;
  for (let r = 1; r * r <= d; r += 1) if (d % r === 0) rows = r;
  return { rows, cols: d / rows };
}

/** The writings of the same number with denominators up to `upTo`: 3/4, 6/8, 9/12, … — six at most, then the last. */
export function equalsOf(n, d, upTo) {
  const g = gcd(n, d);
  const [a, b] = [n / g, d / g];
  const all = [];
  for (let m = 1; b * m <= Math.max(upTo, b); m += 1) all.push({ n: a * m, d: b * m });
  return all.length > 7 ? { list: all.slice(0, 6), last: all.at(-1) } : { list: all, last: null };
}
