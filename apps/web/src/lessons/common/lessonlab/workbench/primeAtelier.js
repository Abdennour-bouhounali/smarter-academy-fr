/**
 * « L’atelier des premiers » (`tools/PrimeAtelier.jsx`, its lesson in `tools.js`) — THE PURE PART,
 * tested by `primeAtelier.test.js`. One whole number n (2 … 9 999) seen five ways: two factor TREES he grows by choosing
 * any split (two paths, the same leaves), the LADDER of successive divisions (a prime laid on what is left), the
 * RECTANGLES n dots can make (a prime makes only a line), the SIEVE of Eratosthenes up to 100 he runs himself, and the
 * MACHINE À DIVISEURS that builds every divisor from the prime exponents. Here: the decomposition, the trees and their
 * layout, the ladder and its trials, the rectangles, the sieve, the divisors, the real situations and every sentence.
 * « Is p prime » and the prime factors are the world's (`gameworld/divisorIsles/factorLadder.js`), never rewritten;
 * the French writing of a whole number is the core's (`formatFr` « 2 431 », `texFr` « 2\,431 »).
 */
import { formatFr, texFr } from '@smarter-academy/core';
import { isPrime, primeFactors } from '../../gameworld/divisorIsles/factorLadder';

const NB = ' ';
export const MIN_N = 2;
export const MAX_N = 9999;
/** A number he sets, kept a whole number of 2 … 9 999. */
export const clampN = (v) => Math.min(MAX_N, Math.max(MIN_N, Math.round(Number(v) || MIN_N)));

const tx = (n) => texFr(n);
const $ = (n) => `$${tx(n)}$`;

// ───────────────────────── the decomposition ─────────────────────────

/** n as primes with their powers: 360 → [{ p: 2, e: 3 }, { p: 3, e: 2 }, { p: 5, e: 1 }]. */
export function powersOf(n) {
  const out = [];
  for (const p of primeFactors(n)) {
    const last = out.at(-1);
    if (last?.p === p) last.e += 1;
    else out.push({ p, e: 1 });
  }
  return out;
}
/** [{ p, e }] as TeX: 2^{3} \times 3^{2} \times 5 (an exponent 1 is not written). */
export const powTex = (fs) => fs.map(({ p, e }) => (e === 1 ? tx(p) : `${tx(p)}^{${e}}`)).join(' \\times ');
/** A row of factors as TeX: 2 \times 2 \times 3. */
export const productTex = (xs) => xs.map(tx).join(' \\times ');
/** The walk's key of a decomposition: « 2^3.3^2.5 ». */
export const factorsKey = (n) =>
  powersOf(n)
    .map(({ p, e }) => (e === 1 ? `${p}` : `${p}^${e}`))
    .join('.');

/** Every divisor of n, increasing. */
export function divisorsOf(n) {
  const lo = [];
  const hi = [];
  for (let d = 1; d * d <= n; d += 1)
    if (n % d === 0) {
      lo.push(d);
      if (d * d !== n) hi.unshift(n / d);
    }
  return [...lo, ...hi];
}

// ───────────────────────── the trees ─────────────────────────

/**
 * A tree is the number n and its SPLITS: { path: d } — the node at `path` ('' the root, then '0' left, '1' right) is
 * split into d × (v ÷ d). A split that does not divide its node is ignored. → { nodes, leaves, buds, depth, done }:
 * every node { path, v, depth, prime, x (0 … 1, by the order of the leaves), kids? }; a BUD is a leaf that is not prime.
 */
export function treeOf(n, splits = {}) {
  const nodes = [];
  const leaves = [];
  const walk = (v, path, depth) => {
    const node = { path, v, depth, prime: isPrime(v) };
    nodes.push(node);
    const d = splits[path];
    if (Number.isInteger(d) && d > 1 && d < v && v % d === 0) {
      node.kids = [`${path}0`, `${path}1`];
      walk(d, `${path}0`, depth + 1);
      walk(v / d, `${path}1`, depth + 1);
    } else leaves.push(node);
  };
  walk(n, '', 0);
  leaves.forEach((l, i) => {
    l.x = (i + 0.5) / leaves.length;
  });
  const at = Object.fromEntries(nodes.map((nd) => [nd.path, nd]));
  [...nodes]
    .sort((a, b) => b.depth - a.depth)
    .forEach((nd) => {
      if (nd.kids) nd.x = (at[nd.kids[0]].x + at[nd.kids[1]].x) / 2;
    });
  const buds = leaves.filter((l) => !l.prime);
  return { n, nodes, leaves, buds, depth: Math.max(...nodes.map((nd) => nd.depth)), done: buds.length === 0 };
}
/** The leaves of a tree, increasing (the walk's key and the strip under the trees). */
export const leafValues = (tree) => tree.leaves.map((l) => l.v).sort((a, b) => a - b);

/** The ways to split v in two (d × v ÷ d, 2 ⩽ d ⩽ √v); more than `max`: a spread that keeps the first and the last. */
export function splitsOf(v, max = 10) {
  const all = divisorsOf(v)
    .filter((d) => d > 1 && d * d <= v)
    .map((d) => [d, v / d]);
  if (all.length <= max) return all;
  return Array.from({ length: max }, (_, i) => all[Math.round((i * (all.length - 1)) / (max - 1))]);
}

/** The split a gardener makes by himself: `small` the smallest prime, `even` the pair nearest √v. */
const autoSplit = (v, how) => (how === 'small' ? primeFactors(v)[0] : splitsOf(v, Infinity).at(-1)[0]);
/** The splits that grow every bud of the tree to the end, the gardener's way (`small` or `even`). */
export function growAll(n, splits, how) {
  const out = { ...splits };
  let t = treeOf(n, out);
  while (!t.done) {
    for (const b of t.buds) out[b.path] = autoSplit(b.v, how);
    t = treeOf(n, out);
  }
  return out;
}
/** The two trees on opening: A grown to the end (pairs near √v), B only split once by its smallest prime. */
export const startTrees = (n) => ({
  a: growAll(n, {}, 'even'),
  b: isPrime(n) ? {} : { '': primeFactors(n)[0] },
});

// ───────────────────────── the ladder ─────────────────────────

/**
 * The ladder of successive divisions: n and the primes laid, each dividing what was left. A prime that does not divide
 * is ignored. → { rungs: [{ m, p, q }], left }.
 */
export function ladderOf(n, laid) {
  let m = n;
  const rungs = [];
  for (const p of laid)
    if (m > 1 && p > 1 && m % p === 0) {
      rungs.push({ m, p, q: m / p });
      m /= p;
    }
  return { rungs, left: m };
}
/** A prime laid on m: { m, p, q, r } — it holds when r = 0. */
export const layOn = (m, p) => ({ m, p, q: Math.floor(m / p), r: m % p });

/** The primes in order, from 2, up to `max`. */
export function primesUpTo(max) {
  const out = [];
  for (let p = 2; p <= max; p += 1) if (isPrime(p)) out.push(p);
  return out;
}
/** The next prime after p (d = 1) or before it (d = −1), kept inside 2 … max. */
export function primeStep(p, d, max) {
  let q = p + d;
  while (q >= 2 && q <= max && !isPrime(q)) q += d;
  return q < 2 || q > max ? p : q;
}

/**
 * What « Tout seul » tries on m: the primes 2, 3, 5 … in order, each with its remainder, until one divides m. When the
 * next prime times itself passes m, nothing smaller divided: m itself is laid (it is prime). m = 1: nothing.
 */
export function trialsTo(m) {
  const out = [];
  if (m < 2) return out;
  for (let p = 2; ; p = primeStep(p, 1, m)) {
    if (p * p > m) {
      out.push(layOn(m, m));
      return out;
    }
    const t = layOn(m, p);
    out.push(t);
    if (t.r === 0) return out;
  }
}

// ───────────────────────── the rectangles ─────────────────────────

/** n dots in rows of w: q full rows, r dots left over. */
export const rectOf = (n, w) => ({ w, q: Math.floor(n / w), r: n % w });
/** Every rectangle n dots can make, [a, b] with a ⩽ b: one per divisor up to √n. */
export const rectanglesOf = (n) =>
  divisorsOf(n)
    .filter((d) => d * d <= n)
    .map((d) => [d, n / d]);
/** The width he sees first: the divisor nearest √n (a square when n is one), or one line when n is prime. */
export const startWidth = (n) => (isPrime(n) ? n : rectanglesOf(n).at(-1)[0]);
/** The walk's key of a rectangle: « 18x20 », « 7x51+3 ». */
export const rectKey = ({ w, q, r }) => `${w}x${q}${r ? `+${r}` : ''}`;

// ───────────────────────── the sieve ─────────────────────────

export const SIEVE_MAX = 100;
/**
 * The grid 1 … 100 after the numbers he sieved, in his order: each cell { k, by (the first sieved number that crossed
 * it — a multiple of it, not itself), sieved (he chose it), one (1, which no one crosses and which is not prime) }.
 */
export const sieveOf = (sieved) =>
  Array.from({ length: SIEVE_MAX }, (_, i) => {
    const k = i + 1;
    return { k, by: sieved.find((p) => k !== p && k % p === 0) ?? null, sieved: sieved.includes(k), one: k === 1 };
  });
/** The numbers still white (not crossed, not 1). */
export const whitesOf = (sieved) => sieveOf(sieved).filter((c) => !c.one && c.by == null);
/** The next number to sieve: the smallest white one he has not sieved yet (null when none is left). */
export const nextSieve = (sieved) => whitesOf(sieved).find((c) => !c.sieved)?.k ?? null;
/** How many cells sieving p crossed that no one had crossed before. */
export const freshOf = (sieved, p) => {
  const before = sieved.slice(0, sieved.indexOf(p));
  return sieveOf(sieved).filter((c) => c.by === p && !before.some((q) => c.k % q === 0 && c.k !== q)).length;
};

// ───────────────────────── the divisors ─────────────────────────

/** The divisor the exponents build: 2^1 × 3^2 × 5^0 = 18. */
export const divisorFrom = (fs, exps) => fs.reduce((d, { p }, i) => d * p ** (exps[i] ?? 0), 1);
/** The exponents of a divisor d of n, prime by prime. */
export const expsOf = (fs, d) =>
  fs.map(({ p }) => {
    let e = 0;
    let m = d;
    while (m % p === 0) {
      m /= p;
      e += 1;
    }
    return e;
  });
/** The machine's writing of the divisor: 2^{1} \times 3^{2} \times 5^{0} (every exponent written, 0 too). */
export const divisorTex = (fs, exps) => fs.map(({ p }, i) => `${tx(p)}^{${exps[i] ?? 0}}`).join(' \\times ');
/** How many divisors, read on the exponents: (3 + 1)(2 + 1)(1 + 1) = 24. */
export function countTex(fs) {
  const total = fs.reduce((c, { e }) => c * (e + 1), 1);
  if (fs.length === 1) return `${fs[0].e} + 1 = ${total}`;
  return `${fs.map(({ e }) => `(${e} + 1)`).join('')} = ${total}`;
}
/** The divisor he sees first: the situation's own, else the divisor nearest √n. */
export const startDivisor = (n, d0) => (d0 && n % d0 === 0 ? d0 : rectanglesOf(n).at(-1)[0]);

// ───────────────────────── the situations ─────────────────────────

const pl = (n, [one, many]) => (n >= 2 ? many : one);

/**
 * The wall of situations (« À moi » first). Each: its number `n`, the divisor shown first `d0`, the GROUP and the ITEM
 * of its sentence (« 12 boîtes de 30 œufs »), its dots (`dot`: their shape and colour), its `fact` (true in France
 * today: the eggs by 6, 12 and 30, the cicadas of 13 and 17 years that met in 2024, 365 = 52 × 7 + 1…).
 */
export const SITUATIONS = [
  {
    id: 'free',
    name: 'À moi',
    line: 'Ton nombre, tes chemins',
    n: 84,
    d0: 12,
    group: ['groupe', 'groupes'],
    item: ['objet', 'objets'],
    dot: { shape: 'circle', fill: '#3b6fd4' },
    fact: `Change le nombre avec${NB}− et +, ou tape-le${NB}: les cinq vues le suivent.`,
  },
  {
    id: 'eggs',
    name: 'Les œufs',
    line: '360 œufs à mettre en boîtes',
    n: 360,
    d0: 30,
    group: ['boîte', 'boîtes'],
    item: ['œuf', 'œufs'],
    dot: { shape: 'egg', fill: '#f7e3bf' },
    fact: `Les œufs se vendent par $6$, par $12$ ou en plateaux de $30$${NB}: $6$, $12$ et $30$ divisent $360$, sans un œuf de reste.`,
  },
  {
    id: 'class',
    name: 'La classe',
    line: '28 élèves, des équipes égales',
    n: 28,
    d0: 4,
    group: ['équipe', 'équipes'],
    item: ['élève', 'élèves'],
    dot: { shape: 'circle', fill: '#e0763a' },
    fact: `En EPS, $28$ élèves font $7$ équipes de $4$ ou $4$ équipes de $7$${NB}; des équipes de $5$ laissent $3$ élèves sur le banc.`,
  },
  {
    id: 'chocolate',
    name: 'La tablette',
    line: 'Une tablette de 24 carrés',
    n: 24,
    d0: 4,
    group: ['rangée', 'rangées'],
    item: ['carré', 'carrés'],
    dot: { shape: 'square', fill: '#7a4a2a' },
    fact: `Une tablette de $24$ carrés se moule en $4 \\times 6$, en $3 \\times 8$ ou en $2 \\times 12$${NB}: toujours deux diviseurs de $24$.`,
  },
  {
    id: 'tiles',
    name: 'Le mur carrelé',
    line: '120 carreaux de faïence',
    n: 120,
    d0: 10,
    group: ['rangée', 'rangées'],
    item: ['carreau', 'carreaux'],
    dot: { shape: 'square', fill: '#7fb6e8' },
    fact: `Pour un panneau rectangulaire de $120$ carreaux sans en couper un seul, chaque rangée compte un diviseur de $120$.`,
  },
  {
    id: 'concert',
    name: 'La salle de concert',
    line: '1 200 places en rangs égaux',
    n: 1200,
    d0: 40,
    group: ['rang', 'rangs'],
    item: ['place', 'places'],
    dot: { shape: 'circle', fill: '#e0524f' },
    fact: `$1\\,200 = 2^{4} \\times 3 \\times 5^{2}$${NB}: $30$ façons de faire des rangs égaux${NB}: $30$ rangs de $40$, $24$ rangs de $50$, $25$ rangs de $48$…`,
  },
  {
    id: 'playlist',
    name: 'La playlist',
    line: '84 titres en parties égales',
    n: 84,
    d0: 12,
    group: ['partie', 'parties'],
    item: ['titre', 'titres'],
    dot: { shape: 'circle', fill: '#7b5bd6' },
    fact: `$84$ titres de $3$${NB}min${NB}: $7$ parties de $12$ titres font $7$ séances de sport de $36$${NB}min.`,
  },
  {
    id: 'code',
    name: 'Le code secret',
    line: 'Deux premiers multipliés',
    n: 8633,
    d0: 89,
    group: ['paquet', 'paquets'],
    item: ['unité', 'unités'],
    dot: { shape: 'circle', fill: '#16203d' },
    fact: `$89 \\times 97$ se calcule en une ligne. Retrouver $89$ et $97$ depuis $8\\,633$ demande $23$ divisions qui tombent à côté. Le cadenas des sites web cache ainsi deux premiers de plus de $300$ chiffres.`,
  },
  {
    id: 'cicadas',
    name: 'Les cigales',
    line: 'Tous les 13 ans, tous les 17 ans',
    n: 221,
    d0: 13,
    group: ['période', 'périodes'],
    item: ['an', 'ans'],
    dot: { shape: 'circle', fill: '#2fae6b' },
    fact: `Aux États-Unis, des cigales sortent de terre tous les $13$ ans, d’autres tous les $17$ ans. Les deux sont sorties ensemble en 2024${NB}: la prochaine fois, dans $221$ ans.`,
  },
  {
    id: 'gears',
    name: 'Les engrenages',
    line: 'Une roue de 48 dents',
    n: 48,
    d0: 12,
    group: ['groupe', 'groupes'],
    item: ['dent', 'dents'],
    dot: { shape: 'square', fill: '#9aa6c4' },
    fact: `Contre une roue de $48$ dents, un pignon de $11$ dents, un nombre premier${NB}: $11$ ne divise pas $48$, chaque dent finit par rencontrer toutes les autres et l’usure se répartit.`,
  },
  {
    id: 'calendar',
    name: 'L’année',
    line: '365 jours, combien de semaines ?',
    n: 365,
    d0: 5,
    group: ['période', 'périodes'],
    item: ['jour', 'jours'],
    dot: { shape: 'square', fill: '#f2b84b' },
    fact: `$365 = 5 \\times 73$${NB}: $7$ n’y est pas. Une année fait $52$ semaines et $1$ jour, d’où ton anniversaire qui change de jour chaque année.`,
  },
  {
    id: 'screen',
    name: 'L’écran',
    line: '1 920 pixels de large',
    n: 1920,
    d0: 480,
    group: ['colonne', 'colonnes'],
    item: ['pixel', 'pixels'],
    dot: { shape: 'square', fill: '#19a3a8' },
    fact: `Un écran Full HD fait $1\\,920$ pixels de large, soit $2^{7} \\times 3 \\times 5$${NB}: on le coupe en $2$, $3$, $4$, $5$, $6$ ou $8$ colonnes égales sans couper un pixel.`,
  },
  {
    id: 'hour',
    name: 'Une heure',
    line: '3 600 secondes',
    n: 3600,
    d0: 60,
    group: ['tranche', 'tranches'],
    item: ['seconde', 'secondes'],
    dot: { shape: 'circle', fill: '#52608a' },
    fact: `$3\\,600 = 2^{4} \\times 3^{2} \\times 5^{2}$ a $45$ diviseurs${NB}: des minutes de $60$${NB}s, des quarts d’heure de $900$${NB}s, des tranches de $40$${NB}s…`,
  },
];
export const situationOf = (id) => SITUATIONS.find((s) => s.id === id) ?? SITUATIONS[0];

/** The situation's sentence for n = q × d: « 12 boîtes de 30 œufs ». */
export const groupWords = (sit, d, q) => `${$(q)} ${pl(q, sit.group)} de ${$(d)} ${pl(d, sit.item)}`;

// ───────────────────────── the words of each view ─────────────────────────

/** Prime or not, by its divisors. */
export function primeWords(n) {
  if (isPrime(n)) return `${$(n)} a exactement deux diviseurs, $1$ et ${$(n)}${NB}: il est premier.`;
  return `${$(n)} a ${$(divisorsOf(n).length)} diviseurs${NB}: il n’est pas premier.`;
}

/** What a tree shows: its buds still to split, or its prime leaves. */
export function treeWords(name, tree) {
  if (tree.nodes.length === 1 && tree.done) return `L’arbre ${name} ne pousse pas${NB}: ${$(tree.n)} ne se casse pas.`;
  if (tree.done) return `L’arbre ${name} a fini${NB}: ses ${$(tree.leaves.length)} feuilles sont premières.`;
  const k = tree.buds.length;
  return k >= 2
    ? `L’arbre ${name} a encore ${$(k)} bourgeons dorés à casser.`
    : `L’arbre ${name} a encore $1$ bourgeon doré à casser.`;
}
/** The two trees side by side. */
export function bothWords(ta, tb) {
  if (!ta.done || !tb.done) return 'Quand les deux arbres ont fini, leurs feuilles se rangent ici, côte à côte.';
  const same = leafValues(ta).join() === leafValues(tb).join();
  const leaves = `$${productTex(leafValues(ta))}$`;
  if (ta.nodes.length === 1) return `Un seul nœud, la même feuille${NB}: ${leaves}.`;
  const paths = JSON.stringify(ta.nodes.map((n) => n.v)) !== JSON.stringify(tb.nodes.map((n) => n.v));
  if (same && paths) return `Deux chemins différents, les mêmes feuilles${NB}: ${leaves}.`;
  if (same) return `Les deux arbres ont poussé pareil${NB}: casse un nœud autrement, pour voir.`;
  return `Les feuilles des deux arbres${NB}: regarde-les côte à côte.`;
}

/** The ladder: the last prime laid or tried, then what is left. */
export function ladderWords(n, ladder, miss) {
  const out = [];
  if (miss)
    out.push(
      `$${tx(miss.m)} = ${tx(miss.p)} \\times ${tx(miss.q)} + ${tx(miss.r)}$${NB}: il reste ${$(miss.r)}, ${$(miss.p)} ne divise pas ${$(miss.m)}.`,
    );
  const last = ladder.rungs.at(-1);
  if (last && !miss) out.push(`$${tx(last.m)} \\div ${tx(last.p)} = ${tx(last.q)}$${NB}: la division tombe juste.`);
  if (ladder.left === 1)
    out.push(`On arrive à $1$${NB}: les nombres de droite donnent $${tx(n)} = ${powTex(powersOf(n))}$.`);
  else if (!ladder.rungs.length && !miss)
    out.push(`Pose un nombre premier sur ${$(n)}${NB}: s’il le divise, on descend.`);
  else out.push(`Il reste ${$(ladder.left)} à diviser.`);
  return out;
}

/** The rectangle he set, and how many rectangles n dots can make. */
export function rectWords(n, rect) {
  const all = rectanglesOf(n);
  const head = rect.r
    ? `${$(n)} points en rangées de ${$(rect.w)}${NB}: ${$(rect.q)} ${rect.q >= 2 ? 'rangées pleines' : 'rangée pleine'} et ${$(rect.r)} ${rect.r >= 2 ? 'points' : 'point'} de trop.`
    : `${$(n)} points en rangées de ${$(rect.w)}${NB}: ${$(rect.q)} ${rect.q >= 2 ? 'rangées' : 'rangée'}, un rectangle plein.`;
  const tail =
    all.length === 1
      ? `${$(n)} points ne font qu’un seul rectangle${NB}: une ligne.`
      : `${$(n)} points font ${$(all.length)} rectangles différents.`;
  return [head, tail];
}

/** The sieve: the last number sieved, then what stays white. */
export function sieveWords(sieved) {
  const out = [];
  const p = sieved.at(-1);
  const whites = whitesOf(sieved).length;
  if (p == null) out.push(`Choisis un nombre de la grille${NB}: ses multiples se barrent.`);
  else {
    const k = freshOf(sieved, p);
    out.push(
      k
        ? `Les multiples de ${$(p)} se barrent${NB}: ${$(k)} ${k >= 2 ? 'nouvelles cases' : 'nouvelle case'}.`
        : `Les multiples de ${$(p)} étaient déjà tous barrés.`,
    );
  }
  const next = nextSieve(sieved);
  if (next == null || next * next > SIEVE_MAX)
    out.push(
      next == null
        ? `Les ${$(whites)} nombres blancs n’ont été barrés par personne.`
        : `Le prochain blanc est ${$(next)}, et $${tx(next)} \\times ${tx(next)} = ${tx(next * next)}$ dépasse $100$${NB}: ses multiples de la grille sont déjà barrés. Il reste ${$(whites)} nombres blancs.`,
    );
  else out.push(`Il reste ${$(whites)} nombres blancs. Le prochain à essayer${NB}: ${$(next)}.`);
  return out;
}

/** The divisor the machine built, and its pair. */
export function divisorWords(n, d) {
  return [
    `${$(d)} divise ${$(n)}${NB}: $${tx(n)} = ${tx(d)} \\times ${tx(n / d)}$.`,
    `Les exposants donnent ${$(divisorsOf(n).length)} diviseurs, chacun construit une seule fois.`,
  ];
}

/** A number as plain text, grouped by thousands (« 1 200 »). */
export const nb = (n) => formatFr(n);
