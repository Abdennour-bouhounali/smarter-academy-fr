/**
 * « L’atelier du PGCD » (`tools/GcdAtelier.jsx`, its lesson in `tools.js`) — THE PURE PART, tested by
 * `gcdAtelier.test.js`. Two whole numbers a and b, and ONE number d he tries on them; five ways to see the same
 * mathematics: the two lists of divisors written by pairs, the prime factors dropping into a common basket, the
 * a × b rectangle paved with square tiles of side d, the rectangle cut by its biggest squares in turn, and the sharing
 * bench (d identical lots, or pieces of length d). Here: the situations (true, France today), the lists, the basket,
 * the divisions, the squares, the formula line and the sentences that say what is on the screen — never a verdict.
 * The arithmetic is the world's and the authoring kit's (`gameworld/divisorIsles/factorLadder.js`,
 * `gameworld/kit/authoring/numbers.js`), never rewritten.
 */
import { primeFactors } from '../../gameworld/divisorIsles/factorLadder';
import { commonDivisors, euclid, gcd, listFr } from '../../gameworld/kit/authoring/numbers';

const NB = ' ';

/** The numbers he may set: 1 to NUM_MAX. */
export const NUM_MAX = 400;
export const clampNum = (n) => Math.max(1, Math.min(NUM_MAX, Math.round(Number(n) || 1)));

// ───────────────────────── numbers in TeX and in sentences ─────────────────────────

/** A whole number in TeX, thousands grouped: 86\,400. */
export const ntex = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, '\\,');
const m = (n) => `$${ntex(n)}$`;
const agree = (n, [one, more]) => (n < 2 ? one : more);
const cnt = (n, forms) => `${m(n)} ${agree(n, forms)}`;
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
/** PGCD(48 ; 36) in TeX. */
export const pgcdTex = (a, b) => `\\mathrm{PGCD}(${ntex(a)}\\,;\\,${ntex(b)})`;
/** The division of n by d as one writes it: 48 = 5 \times 9 + 3 (no « + 0 »). */
export const divTex = (n, d) => {
  const q = Math.floor(n / d);
  const r = n % d;
  return `${ntex(n)} = ${ntex(d)} \\times ${ntex(q)}${r ? ` + ${ntex(r)}` : ''}`;
};

// ───────────────────────── the situations ─────────────────────────

const TILE = ['carré', 'carrés'];
const LOT = ['part', 'parts'];
const PACK = ['paquet', 'paquets'];
const PIECE = ['morceau', 'morceaux'];

/**
 * The wall of situations. Each: `a`, `b` its two true numbers; `kind` share (two kinds of things put into identical
 * lots), rect (a rectangle paved or cut into squares), line (two lengths cut into equal pieces) or free; `unit` of a
 * length (null for things one counts); `A`, `B` the things counted [singular, plural] (none for lengths); `lot` a lot (`lotF` when the
 * noun is feminine); `piece` a piece of length d; `lab` the names of the two numbers (the steppers' labels); `col`
 * the colours of the two kinds of things; `d0` the number tried on arrival; `view` the view it opens on (« À moi »
 * keeps the one on screen); `story(a, b)` what the situation is, written with HIS numbers (he may change them).
 * Real orders of magnitude: a florist's bouquet, a handball team of seven, a room of 3,6 m × 2,4 m, 60 cm × 84 cm a
 * real drawing sheet (A1), 30 cm square photo prints.
 */
export const SITUATIONS = [
  {
    id: 'free',
    name: 'À moi',
    line: 'Tes deux nombres, tous les essais',
    kind: 'free',
    a: 12,
    b: 18,
    unit: '',
    A: ['jeton bleu', 'jetons bleus'],
    B: ['jeton orange', 'jetons orange'],
    lot: ['lot', 'lots'],
    piece: PIECE,
    lab: ['premier nombre', 'second nombre'],
    col: ['#3b6fd4', '#e0763a'],
    d0: 4,
    story: (a, b) =>
      `Deux nombres à toi${NB}: ${m(a)} et ${m(b)}. Change-les avec les boutons, ou prends une autre paire.`,
  },
  {
    id: 'bouquets',
    name: 'Le fleuriste',
    line: 'Des bouquets tous pareils',
    kind: 'share',
    a: 48,
    b: 36,
    unit: null,
    A: ['rose', 'roses'],
    B: ['tulipe', 'tulipes'],
    lot: ['bouquet', 'bouquets'],
    piece: PACK,
    lab: ['roses', 'tulipes'],
    col: ['#e0524f', '#f2b84b'],
    d0: 4,
    view: 'share',
    story: (a, b) =>
      `Un fleuriste a ${cnt(a, ['rose', 'roses'])} et ${cnt(b, ['tulipe', 'tulipes'])}. Il fait des bouquets tous pareils, sans garder une seule fleur.`,
  },
  {
    id: 'teams',
    name: 'Le tournoi',
    line: 'Des équipes mixtes identiques',
    kind: 'share',
    a: 24,
    b: 18,
    unit: null,
    A: ['fille', 'filles'],
    B: ['garçon', 'garçons'],
    lot: ['équipe', 'équipes'],
    lotF: true,
    piece: ['groupe', 'groupes'],
    lab: ['filles', 'garçons'],
    col: ['#7b5bd6', '#19a3a8'],
    d0: 3,
    view: 'share',
    story: (a, b) =>
      `Au tournoi de handball du collège, ${cnt(a, ['fille', 'filles'])} et ${cnt(b, ['garçon', 'garçons'])}. Toutes les équipes ont la même composition, personne sur le banc.`,
  },
  {
    id: 'snacks',
    name: 'Le goûter',
    line: 'Des sachets pour la sortie',
    kind: 'share',
    a: 45,
    b: 30,
    unit: null,
    A: ['biscuit', 'biscuits'],
    B: ['jus', 'jus'],
    lot: ['sachet', 'sachets'],
    piece: PACK,
    lab: ['biscuits', 'jus'],
    col: ['#c08a1e', '#2fae6b'],
    d0: 5,
    view: 'share',
    story: (a, b) =>
      `Pour la sortie de la classe, ${cnt(a, ['biscuit', 'biscuits'])} et ${cnt(b, ['brique de jus', 'briques de jus'])}. Chaque sachet de goûter contient la même chose.`,
  },
  {
    id: 'goodies',
    name: 'Le festival',
    line: 'Des sacs-cadeaux identiques',
    kind: 'share',
    a: 120,
    b: 84,
    unit: null,
    A: ['autocollant', 'autocollants'],
    B: ['badge', 'badges'],
    lot: ['sac', 'sacs'],
    piece: PACK,
    lab: ['autocollants', 'badges'],
    col: ['#e0524f', '#3b6fd4'],
    d0: 6,
    view: 'share',
    story: (a, b) =>
      `Au festival de musique, ${cnt(a, ['autocollant', 'autocollants'])} et ${cnt(b, ['badge', 'badges'])} vont dans des sacs-cadeaux tous identiques.`,
  },
  {
    id: 'macarons',
    name: 'La pâtisserie',
    line: 'Des boîtes de macarons',
    kind: 'share',
    a: 42,
    b: 28,
    unit: null,
    A: ['macaron chocolat', 'macarons chocolat'],
    B: ['macaron framboise', 'macarons framboise'],
    lot: ['boîte', 'boîtes'],
    lotF: true,
    piece: PACK,
    lab: ['chocolat', 'framboise'],
    col: ['#8a4b2a', '#e86a8e'],
    d0: 7,
    view: 'share',
    story: (a, b) =>
      `La pâtisserie a ${cnt(a, ['macaron au chocolat', 'macarons au chocolat'])} et ${cnt(b, ['macaron à la framboise', 'macarons à la framboise'])}, à ranger dans des boîtes identiques.`,
  },
  {
    id: 'tiles',
    name: 'Le carrelage',
    line: 'Une chambre, des carreaux carrés',
    kind: 'rect',
    a: 360,
    b: 240,
    unit: 'cm',
    lot: LOT,
    lotF: true,
    piece: ['carreau', 'carreaux'],
    lab: ['longueur', 'largeur'],
    col: ['#3b6fd4', '#19a3a8'],
    d0: 50,
    view: 'tiles',
    story: (a, b) =>
      `Une chambre de ${m(a)}${NB}cm sur ${m(b)}${NB}cm. On la pave avec des carreaux carrés tous pareils, sans en couper un seul.`,
  },
  {
    id: 'sheet',
    name: 'Arts plastiques',
    line: 'Une feuille découpée en carrés',
    kind: 'rect',
    a: 84,
    b: 60,
    unit: 'cm',
    lot: LOT,
    lotF: true,
    piece: TILE,
    lab: ['longueur', 'largeur'],
    col: ['#e0763a', '#7b5bd6'],
    d0: 6,
    view: 'cut',
    story: (a, b) =>
      `Une grande feuille de dessin de ${m(a)}${NB}cm sur ${m(b)}${NB}cm, à découper en carrés tous pareils, sans aucune chute.`,
  },
  {
    id: 'photos',
    name: 'Le mur de photos',
    line: 'Des tirages carrés bord à bord',
    kind: 'rect',
    a: 150,
    b: 90,
    unit: 'cm',
    lot: LOT,
    lotF: true,
    piece: ['tirage', 'tirages'],
    lab: ['longueur', 'hauteur'],
    col: ['#2fae6b', '#f2b84b'],
    d0: 15,
    view: 'tiles',
    story: (a, b) =>
      `Un pan de mur de ${m(a)}${NB}cm sur ${m(b)}${NB}cm à couvrir de tirages photo carrés, tous de la même taille, bord à bord.`,
  },
  {
    id: 'ribbons',
    name: 'Les rubans',
    line: 'Deux rubans, des morceaux égaux',
    kind: 'line',
    a: 140,
    b: 100,
    unit: 'cm',
    lot: LOT,
    lotF: true,
    piece: PIECE,
    lab: ['ruban rouge', 'ruban bleu'],
    col: ['#e0524f', '#3b6fd4'],
    d0: 30,
    view: 'share',
    story: (a, b) =>
      `Un ruban rouge de ${m(a)}${NB}cm et un ruban bleu de ${m(b)}${NB}cm, à couper en morceaux tous de la même longueur, sans perte.`,
  },
  {
    id: 'fence',
    name: 'La clôture',
    line: 'Des poteaux à intervalles égaux',
    kind: 'line',
    a: 54,
    b: 42,
    unit: 'm',
    lot: LOT,
    lotF: true,
    piece: ['intervalle', 'intervalles'],
    lab: ['grand côté', 'petit côté'],
    col: ['#8d6a22', '#2fae6b'],
    d0: 4,
    view: 'share',
    story: (a, b) =>
      `Un jardin a deux côtés de ${m(a)}${NB}m et ${m(b)}${NB}m. On plante des poteaux à intervalles égaux, un poteau à chaque coin.`,
  },
  {
    id: 'garden',
    name: 'Le potager',
    line: 'Des parcelles carrées',
    kind: 'rect',
    a: 12,
    b: 9,
    unit: 'm',
    lot: LOT,
    lotF: true,
    piece: ['parcelle', 'parcelles'],
    lab: ['longueur', 'largeur'],
    col: ['#2fae6b', '#8d6a22'],
    d0: 2,
    view: 'tiles',
    story: (a, b) =>
      `Le potager du collège mesure ${m(a)}${NB}m sur ${m(b)}${NB}m. Il est partagé en parcelles carrées toutes pareilles, sans bout perdu.`,
  },
];
export const situationOf = (id) => SITUATIONS.find((s) => s.id === id) ?? SITUATIONS[0];
/** The share bench's mode a situation opens on: lots for things one counts, pieces for lengths. */
export const modeOf = (sit) => (sit.kind === 'share' || sit.kind === 'free' ? 'lots' : 'pieces');

/** « D’autres nombres » in « À moi »: pairs worth trying, in turn (no chance in it). */
export const PAIRS = [
  [12, 18],
  [35, 24],
  [17, 51],
  [64, 48],
  [91, 65],
  [100, 75],
  [13, 13],
  [210, 154],
  [1, 9],
  [256, 192],
];

// ───────────────────────── the two lists, by pairs ─────────────────────────

/**
 * The divisors of n written by PAIRS [d, n / d], d ≤ n / d, after 1, 2, …, `tried` were tried (all when `tried` is
 * null). `last` = ⌊√n⌋, the last number worth trying: the list is `done` once it was tried.
 */
export function listOf(n, tried = null) {
  const last = Math.floor(Math.sqrt(n));
  const upTo = tried == null ? last : Math.min(tried, last);
  const pairs = [];
  for (let d = 1; d <= upTo; d += 1) if (n % d === 0) pairs.push([d, n / d]);
  return { n, last, pairs, done: upTo >= last };
}
/** The common divisors of a and b, smallest first, and the greatest. */
export const commonOf = (a, b) => commonDivisors(a, b);
/** The last number the lists need: past it, both are complete. */
export const lastTry = (a, b) => Math.max(Math.floor(Math.sqrt(a)), Math.floor(Math.sqrt(b)));

// ───────────────────────── the basket of prime factors ─────────────────────────

/** The prime factors of a and of b, and how they share: `both` (one-to-one, increasing), `onlyA`, `onlyB`. */
export function basketOf(a, b) {
  const fa = a > 1 ? primeFactors(a) : [];
  const fb = b > 1 ? primeFactors(b) : [];
  const restB = [...fb];
  const both = [];
  const onlyA = [];
  for (const p of fa) {
    const i = restB.indexOf(p);
    if (i >= 0) {
      both.push(p);
      restB.splice(i, 1);
    } else onlyA.push(p);
  }
  return { fa, fb, both, onlyA, onlyB: restB };
}
/** Prime factors as powers: [2, 2, 2, 2, 3] → 2^{4} \times 3; none → 1. */
export function powTex(fs) {
  if (!fs.length) return '1';
  const groups = [];
  for (const p of fs) {
    const g = groups.at(-1);
    if (g && g.p === p) g.e += 1;
    else groups.push({ p, e: 1 });
  }
  return groups.map((g) => (g.e > 1 ? `${g.p}^{${g.e}}` : `${g.p}`)).join(' \\times ');
}
/** Prime factors as a product: [2, 2, 3] → 2 \times 2 \times 3. */
export const prodTex = (fs) => (fs.length ? fs.join(' \\times ') : '1');
const countIn = (fs, p) => fs.filter((x) => x === p).length;
/**
 * Which balls of the basket d takes (true / false, ball by ball): d made of the basket's factors takes, for each prime,
 * its first occurrences. null when d is not made of them (it does not divide both numbers).
 */
export function takenOf(d, both) {
  const fd = d > 1 ? primeFactors(d) : [];
  const left = [...both];
  for (const p of fd) {
    const i = left.indexOf(p);
    if (i < 0) return null;
    left.splice(i, 1);
  }
  const seen = {};
  return both.map((p) => {
    seen[p] = (seen[p] ?? 0) + 1;
    return seen[p] <= countIn(fd, p);
  });
}
/** Ball i of the basket touched: a lit ball goes out (with those of its prime after it), an unlit one comes in. */
export function toggleBall(d, both, i) {
  const taken = takenOf(d, both) ?? both.map(() => false);
  const p = both[i];
  const j = both.slice(0, i).filter((x) => x === p).length;
  const have = both.filter((x, k) => x === p && taken[k]).length;
  const want = j < have ? j : j + 1;
  let out = 1;
  for (const q of [...new Set(both)]) {
    const e = q === p ? want : both.filter((x, k) => x === q && taken[k]).length;
    out *= q ** e;
  }
  return out;
}

// ───────────────────────── the divisions of the two numbers by d ─────────────────────────

/** a and b divided by d: quotients, remainders, and whether d goes into both with nothing left. */
export function splitOf(a, b, d) {
  const qa = Math.floor(a / d);
  const qb = Math.floor(b / d);
  return { qa, ra: a % d, qb, rb: b % d, fits: a % d === 0 && b % d === 0 };
}

// ───────────────────────── the biggest squares, in turn ─────────────────────────

/**
 * The a × b rectangle laid long side across (W × H), cut by the biggest square it holds, again and again: `squares`
 * [{ x, y, side, step }] in cutting order; `lines` Euclid's divisions, one per step (the world's `euclid`).
 */
export function squaresOf(a, b) {
  const W = Math.max(a, b);
  const H = Math.min(a, b);
  const squares = [];
  let x = 0;
  let y = 0;
  let w = W;
  let h = H;
  let step = 0;
  while (w > 0 && h > 0) {
    if (w >= h) {
      const q = Math.floor(w / h);
      for (let i = 0; i < q; i += 1) squares.push({ x: x + i * h, y, side: h, step });
      x += q * h;
      w -= q * h;
    } else {
      const q = Math.floor(h / w);
      for (let i = 0; i < q; i += 1) squares.push({ x, y: y + i * w, side: w, step });
      y += q * w;
      h -= q * w;
    }
    step += 1;
  }
  return { W, H, squares, lines: euclid(a, b) };
}

// ───────────────────────── the formula line ─────────────────────────

/** What the formula line writes beside PGCD(a ; b) = g, for the view on screen. → [main, ...asides] (TeX). */
export function formulaOf(view, { a, b, d, cut }) {
  const g = gcd(a, b);
  const head = `${pgcdTex(a, b)} = ${ntex(g)}`;
  if (view === 'primes') {
    const { fa, fb, both } = basketOf(a, b);
    return [
      `${pgcdTex(a, b)} = ${both.length > 1 ? `${powTex(both)} = ` : ''}${ntex(g)}`,
      `${ntex(a)} = ${powTex(fa)}`,
      `${ntex(b)} = ${powTex(fb)}`,
    ];
  }
  if (view === 'cut') {
    const { squares, lines } = squaresOf(a, b);
    const k = cut == null ? squares.length : cut;
    if (!k) return [head];
    const { step } = squares[k - 1];
    const whole = squares.findLastIndex((s) => s.step === step) < k;
    const l = lines[whole ? step : step - 1];
    return l ? [head, `${ntex(l.a)} = ${ntex(l.b)} \\times ${ntex(l.q)} + ${ntex(l.r)}`] : [head];
  }
  return [head, divTex(a, d), divTex(b, d)];
}

// ───────────────────────── the words of the screen ─────────────────────────

const amount = (sit, n, which) =>
  sit.unit == null ? cnt(n, which === 'a' ? sit.A : sit.B) : `${m(n)}${sit.unit ? `${NB}${sit.unit}` : ''}`;
const len = (sit, n) => `${m(n)}${sit.unit ? `${NB}${sit.unit}` : ''}`;

/** What the lists say: how far the hand has tried, what is in both, and the number he picked. */
export function listsWords(a, b, d, tried) {
  const A = listOf(a, tried);
  const B = listOf(b, tried);
  const out = [];
  if (!A.done || !B.done)
    out.push(
      `On essaie $1$, $2$, $3$… sur les deux nombres à la fois${NB}: chaque diviseur trouvé s’écrit avec son partenaire.`,
    );
  for (const L of [A, B])
    if (L.done && tried != null && tried <= lastTry(a, b))
      out.push(
        `La liste de ${m(L.n)} est complète${NB}: $${L.last + 1} \\times ${L.last + 1} = ${ntex((L.last + 1) ** 2)}$ dépasse ${m(L.n)}.`,
      );
  if (A.done && B.done) {
    const c = commonOf(a, b);
    out.push(`Dans les deux listes${NB}: ${listFr(c.map(m))}. Le plus grand${NB}: ${m(c.at(-1))}.`);
  }
  const inA = a % d === 0;
  const inB = b % d === 0;
  if (inA && inB) out.push(`${m(d)} divise ${m(a)} et ${m(b)}${NB}: il est dans les deux listes.`);
  else if (inA || inB)
    out.push(
      `${m(d)} divise ${m(inA ? a : b)} mais pas ${m(inA ? b : a)}${NB}: il n’est que dans la liste de ${m(inA ? a : b)}.`,
    );
  else out.push(`${m(d)} ne divise ni ${m(a)} ni ${m(b)}.`);
  return out;
}

/** What the basket says. */
export function primesWords(a, b, d) {
  const { fa, fb, both } = basketOf(a, b);
  const dec = (n, fs) => (fs.length ? `$${ntex(n)} = ${prodTex(fs)}$` : `${m(n)} n’a aucun facteur premier`);
  const out = [`${dec(a, fa)} et ${dec(b, fb)}.`];
  if (!both.length)
    out.push(`Aucun facteur premier en commun${NB}: le panier est vide, le seul diviseur commun est $1$.`);
  else
    out.push(
      `Dans le panier${NB}: ${listFr(both.map(m))}. Leur produit${NB}: $${prodTex(both)} = ${ntex(gcd(a, b))}$.`,
    );
  const taken = takenOf(d, both);
  if (!taken) out.push(`${m(d)} ne se fait pas avec les facteurs du panier${NB}: il ne divise pas les deux nombres.`);
  else if (d === 1) out.push(`Aucune boule prise${NB}: c’est le diviseur commun $1$.`);
  else {
    const fd = primeFactors(d);
    out.push(
      `Tu as pris ${fd.length > 1 ? `$${prodTex(fd)} = ${ntex(d)}$` : m(d)}${NB}: ${m(d)} divise ${m(a)} et ${m(b)}.`,
    );
  }
  return out;
}

/** What the paved rectangle says: tiles of side d on a (across) and on b (down). */
export function tilesWords(sit, a, b, d) {
  const s = splitOf(a, b, d);
  const tile = sit.kind === 'rect' ? sit.piece : TILE;
  if (d > Math.min(a, b))
    return [`Un ${tile[0]} de ${len(sit, d)} ne rentre pas${NB}: un côté ne mesure que ${len(sit, Math.min(a, b))}.`];
  const side = (n, q, r) =>
    `Sur ${len(sit, n)}${NB}: ${cnt(q, tile)} de ${len(sit, d)}, ${r ? `il reste ${len(sit, r)}` : 'rien ne reste'}.`;
  const out = [side(a, s.qa, s.ra), side(b, s.qb, s.rb)];
  if (s.fits)
    out.push(
      `Ça tombe juste${NB}: $${ntex(s.qa)} \\times ${ntex(s.qb)} = ${ntex(s.qa * s.qb)}$ ${agree(s.qa * s.qb, tile)}, sans rien couper.`,
    );
  else out.push(`Le bord n’est pas couvert${NB}: il faudrait couper des ${tile[1]}.`);
  return out;
}

/** What the cutting says, after k squares (all when k is null). */
export function cutWords(a, b, k) {
  const { squares, lines } = squaresOf(a, b);
  const n = k == null ? squares.length : k;
  const W = Math.max(a, b);
  const H = Math.min(a, b);
  if (!n) return [`Un rectangle de ${m(W)} sur ${m(H)}. Coupe le plus grand carré qu’il contient.`];
  const last = squares[n - 1];
  const inStep = squares.filter((s) => s.step === last.step);
  const cutNow = squares.slice(0, n).filter((s) => s.step === last.step).length;
  const out = [
    `Carrés de ${m(last.side)}${NB}: ${cnt(cutNow, ['carré coupé', 'carrés coupés'])} sur ${m(inStep.length)}.`,
  ];
  if (n === squares.length) {
    out.push(`Les derniers carrés ont ${m(last.side)} de côté${NB}: ils finissent le rectangle, sans reste.`);
    out.push(`${cnt(squares.length, ['carré', 'carrés'])} en tout, en ${cnt(lines.length, ['étape', 'étapes'])}.`);
  } else if (cutNow === inStep.length) {
    const l = lines[last.step];
    out.push(`Il reste un rectangle de ${m(l.b)} sur ${m(l.r)}.`);
  }
  return out;
}

/** What the sharing bench says: d identical lots, or pieces of d. */
export function shareWords(sit, a, b, d, mode) {
  const s = splitOf(a, b, d);
  const g = gcd(a, b);
  const out = [];
  if (mode === 'lots') {
    const each = sit.lotF ? 'chacune' : 'chacun';
    const thing = (n, which) => (!sit.unit ? cnt(n, which === 'a' ? sit.A : sit.B) : len(sit, n));
    out.push(`${cap(cnt(d, sit.lot))}${NB}: ${each} reçoit ${thing(s.qa, 'a')} et ${thing(s.qb, 'b')}.`);
    const left = [s.ra ? thing(s.ra, 'a') : null, s.rb ? thing(s.rb, 'b') : null].filter(Boolean);
    if (left.length) out.push(`Il reste ${listFr(left)}.`);
    else
      out.push(
        d === g ? `Rien ne reste. Avec plus de ${sit.lot[1]}, il reste toujours quelque chose.` : `Rien ne reste.`,
      );
    return out;
  }
  const side = (n, which, q, r) =>
    `${cap(sit.lab[which === 'a' ? 0 : 1])}${NB}: ${cnt(q, sit.piece)} de ${amount(sit, d, which)}, ${r ? `il reste ${amount(sit, r, which)}` : 'rien ne reste'}.`;
  out.push(side(a, 'a', s.qa, s.ra), side(b, 'b', s.qb, s.rb));
  if (s.fits)
    out.push(
      d === g
        ? `Ça tombe juste des deux côtés, et rien de plus long que ${m(d)} ne tombe juste.`
        : `Ça tombe juste des deux côtés.`,
    );
  return out;
}
