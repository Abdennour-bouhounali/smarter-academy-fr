/**
 * « L’échauffement » — the question families of NUMBERS AND ALGEBRA the 3e chapters « Développer et factoriser »,
 * « Puissances et racines » and « Résoudre des équations » stand on (2026-12-03), PURE. Each family warms up ONE earlier
 * savoir-faire of the learning net (its item), never the lesson it opens: what the item says the student already knows.
 *
 * A « write » question carries its operation (`calc: { op, … }`): `ALGEBRA_OPS[op].slots(calc)` re-computes the value
 * every box must hold, `frac` names the two boxes of ONE fraction (an equal fraction is accepted), `slip` names the
 * mistake an answer shows. The keypad has digits only, three a box: a typed value is a whole number from 0 to 999 —
 * a negative or a decimal value is only ever a sort card. A plain string (a token, a « say » card, a mistake, a title)
 * holds no formula: `$…$` is read only in a prompt, a LaTeX card, a worked step and a memo line.
 */
import { int, pick, S, bins, cardsOf, drawUntil, andList, gcdOf } from './familyKit.js';

/** The named mistakes of these families (merged into `MISTAKES`). Plain text: never a formula. */
export const ALGEBRA_MISTAKES = {
  'distribute-all': 'Attention\u00a0: le facteur multiplie chaque terme de la parenthèse, pas seulement le premier.',
  'distribute-add':
    'Attention\u00a0: développer, c’est multiplier chaque terme par le facteur — on ne lui ajoute pas le facteur.',
  'factor-keep':
    'Attention\u00a0: pour factoriser, on divise chaque terme par le facteur commun — dans la parenthèse, il reste le quotient.',
  'reduce-like':
    'Attention\u00a0: on regroupe les termes de même nature — les termes en x entre eux, les nombres seuls entre eux.',
  'four-products':
    'Attention\u00a0: chaque terme de la première parenthèse multiplie chaque terme de la seconde — cela fait quatre produits.',
  'constant-sum': 'Attention\u00a0: les deux nombres seuls se multiplient entre eux — on ne les additionne pas.',
  'order-steps':
    'Attention\u00a0: l’ordre des étapes compte — «\u00a0ajoute, puis multiplie\u00a0» ne donne pas «\u00a0multiplie, puis ajoute\u00a0».',
  'base-exponent':
    'Attention\u00a0: le nombre répété s’écrit en bas, et l’exposant, en haut, compte combien de fois il est répété.',
  'mixed-bases':
    'Attention\u00a0: une puissance n’écrit qu’un seul nombre répété — on compte à part les facteurs de chaque nombre.',
  'zeros-count':
    'Attention\u00a0: l’exposant de 10 dit de combien de rangs la virgule se déplace — on compte les rangs, pas les zéros.',
  'mantissa-range':
    'Attention\u00a0: en notation scientifique, le nombre devant la puissance de 10 est au moins égal à 1 et plus petit que 10.',
  'fraction-places':
    'Attention\u00a0: autant de chiffres après la virgule, autant de zéros au dénominateur — un chiffre après la virgule, c’est des dixièmes.',
  'root-half':
    'Attention\u00a0: la racine carrée n’est pas la moitié du nombre — c’est le nombre positif dont le carré lui est égal.',
  'root-square':
    'Attention\u00a0: on ne met pas le nombre au carré — on cherche le nombre positif dont le carré lui est égal.',
  'root-close':
    'Attention\u00a0: le carré de la racine carrée est exactement le nombre — vérifie en multipliant ta réponse par elle-même.',
  'add-tops':
    'Attention\u00a0: on n’additionne pas les dénominateurs — on écrit d’abord les deux fractions avec le même dénominateur.',
  'times-terms':
    'Attention\u00a0: pour multiplier deux fractions, on multiplie les numérateurs entre eux et les dénominateurs entre eux.',
  'divide-no-inverse':
    'Attention\u00a0: diviser par une fraction, c’est multiplier par son inverse — on retourne la fraction par laquelle on divise.',
  'coef-swapped':
    'Attention\u00a0: le nombre répété à chaque fois multiplie la lettre — le nombre qui ne compte qu’une fois s’écrit seul.',
  'order-words':
    'Attention\u00a0: suis l’ordre de la phrase — «\u00a0le triple d’un nombre, augmenté de…\u00a0» multiplie d’abord, «\u00a0le triple de la somme…\u00a0» ajoute d’abord.',
  'triple-times':
    'Attention\u00a0: le double ou le triple d’un nombre, c’est ce nombre multiplié par 2 ou par 3 — on ne lui ajoute pas 2 ou 3.',
  'sum-both': 'Attention\u00a0: «\u00a0ensemble\u00a0», c’est l’une plus l’autre — compte aussi la première personne.',
  'undo-sign':
    'Attention\u00a0: pour défaire une addition, on soustrait le même nombre aux deux membres — on n’ajoute pas.',
  'divide-coef':
    'Attention\u00a0: le nombre devant x le multiplie — pour le défaire, on divise les deux membres par ce nombre.',
  'undo-order': 'Attention\u00a0: on défait d’abord l’addition, puis la multiplication.',
  'move-sign':
    'Attention\u00a0: quand on retire des x aux deux membres, le nombre de x diminue à gauche — on ne les ajoute pas.',
  'quotient-flipped':
    'Attention\u00a0: pour trouver x, on divise le nombre seul par le nombre devant x — pas l’inverse.',
  'sign-lost':
    'Attention\u00a0: on retire le même nombre aux deux membres, puis on garde le signe du résultat — il peut être négatif.',
};

/** « 3x + 4 », « x + 4 », « 3x » — an affine expression, written plainly (a token) or in LaTeX (the same here). */
const lin = (a, b, v = 'x') => `${a === 1 ? '' : a}${v}${b ? ` + ${b}` : ''}`;
/** « 4,5 » — a decimal d ÷ 10ᵏ, with its French comma; `tex` writes the comma for KaTeX. */
const dec = (d, k, tex = false) => {
  if (k === 0) return String(d);
  const s = String(d).padStart(k + 1, '0');
  return `${s.slice(0, -k)}${tex ? '{,}' : ','}${s.slice(-k)}`;
};
const WORDS = { 2: ['le double', 'Le double'], 3: ['le triple', 'Le triple'], 4: ['le quadruple', 'Le quadruple'] };

/**
 * The operations of a « write » question. `slots(c)` → the value of each box; `frac` → [top, bottom] when two boxes write
 * ONE fraction; `slip(c, a)` → the mistake the typed numbers `a` show (every box filled, the answer wrong), or null.
 */
export const ALGEBRA_OPS = {
  // k(bx + a) = ▢x + ▢
  expand: {
    slots: (c) => ({ c: c.k * c.b, v: c.k * c.a }),
    slip: (c, a) =>
      a.v === c.a || (a.c === c.b && a.v === c.k * c.a)
        ? 'distribute-all'
        : a.v === c.k + c.a
          ? 'distribute-add'
          : null,
  },
  // k(bx + a) + mx = ▢x + ▢
  expandReduce: {
    slots: (c) => ({ c: c.k * c.b + c.m, v: c.k * c.a }),
    slip: (c, a) =>
      a.v === c.a || a.c === c.b + c.m ? 'distribute-all' : a.c === c.k * c.b + c.m + c.k * c.a ? 'reduce-like' : null,
  },
  // kx + s = k(x + ▢)
  factor1: {
    slots: (c) => ({ v: c.s / c.k }),
    slip: (c, a) => (a.v === c.s || a.v === c.s - c.k ? 'factor-keep' : null),
  },
  // (px + a)(qx + b) = [▢x² +] ▢x + ▢ — `square: false` when the x² term is written (p = q = 1)
  double: {
    slots: (c) => ({
      ...(c.p * c.q === 1 ? {} : { s: c.p * c.q }),
      m: c.p * c.b + c.a * c.q,
      v: c.a * c.b,
    }),
    slip: (c, a) =>
      a.v === c.a + c.b ? 'constant-sum' : [c.p * c.b, c.a * c.q, 0].includes(a.m) ? 'four-products' : null,
  },
  // a program « + a, then × k » run on n
  program: {
    slots: (c) => ({ v: (c.n + c.a) * c.k }),
    slip: (c, a) => (a.v === c.n * c.k + c.a ? 'order-steps' : null),
  },
  // (x + a) × k = x × k + ▢
  twin: {
    slots: (c) => ({ v: c.k * c.a }),
    slip: (c, a) => (a.v === c.a ? 'distribute-all' : a.v === c.k + c.a ? 'distribute-add' : null),
  },
  // b × b × … × b = b^▢
  count: {
    slots: (c) => ({ e: c.e }),
    slip: (c, a) => (a.e === c.b ? 'base-exponent' : null),
  },
  // a product of two numbers repeated = b1^▢ × b2^▢
  mixed: {
    slots: (c) => ({ e: c.factors.filter((f) => f === c.b1).length, f: c.factors.filter((f) => f === c.b2).length }),
    slip: (c, a) => {
      const [e, f] = [c.factors.filter((x) => x === c.b1).length, c.factors.filter((x) => x === c.b2).length];
      return a.e === f && a.f === e ? 'mixed-bases' : null;
    },
  },
  // (d ÷ 10ᵏ) × 10ᵉ = ▢
  sci: {
    slots: (c) => ({ v: c.d * 10 ** (c.e - c.k) }),
    slip: (c, a) => (a.v === c.d * 10 ** c.e || a.v === c.d * 10 ** (c.e - c.k + 1) ? 'zeros-count' : null),
  },
  // (d ÷ 10ᵏ) × 10⁻ᵉ = ▢ / 100
  sciFrac: {
    slots: (c) => ({ v: (c.d * c.den) / 10 ** (c.k + c.e) }),
    slip: (c, a) => {
      const v = (c.d * c.den) / 10 ** (c.k + c.e);
      return a.v === v * 10 || a.v * 10 === v ? 'zeros-count' : null;
    },
  },
  // √a = ▢
  sqrt: {
    slots: (c) => ({ v: Math.round(Math.sqrt(c.a)) }),
    slip: (c, a) => (a.v * 2 === c.a ? 'root-half' : a.v === c.a * c.a ? 'root-square' : 'root-close'),
  },
  // a/b ± c/d = ▢/den
  fracAdd: {
    slots: (c) => ({ v: ((c.a * c.d + c.sign * c.c * c.b) * c.den) / (c.b * c.d) }),
    slip: (c, a) => (c.b !== c.d && a.v === c.a + c.sign * c.c ? 'add-tops' : null),
  },
  // a/b × c/d = ▢/▢
  fracTimes: {
    slots: (c) => ({ n: c.a * c.c, d: c.b * c.d }),
    frac: ['n', 'd'],
    slip: (c, a) => (a.n === c.a * c.c && (a.d === c.b || a.d === c.d) ? 'times-terms' : null),
  },
  // a/b ÷ c/d = a/b × ▢/▢
  inverse: {
    slots: (c) => ({ n: c.d, d: c.c }),
    frac: ['n', 'd'],
    slip: (c, a) => (a.n * c.d === a.d * c.c ? 'divide-no-inverse' : null),
  },
  // an expression ▢x + ▢ of the words
  linear: {
    slots: (c) => ({ c: c.k, v: c.b }),
    slip: (c, a) =>
      a.c === c.b && a.v === c.k
        ? 'coef-swapped'
        : c.one != null && a.c === c.one && a.v === c.b
          ? 'sum-both'
          : a.c === 1 && a.v === c.k + c.b
            ? 'triple-times'
            : null,
  },
  // ax + b = c ⟹ x = ▢
  solve1: {
    slots: (c) => ({ v: (c.c - c.b) / c.a }),
    slip: (c, a) =>
      a.v * c.a === c.c + c.b
        ? 'undo-sign'
        : c.a > 1 && (a.v === c.c - c.b - c.a || a.v === (c.c - c.b) * c.a)
          ? 'divide-coef'
          : c.b > 0 && c.a > 1 && a.v === c.c / c.a - c.b
            ? 'undo-order'
            : null,
  },
  // ax + b = cx + d ⟹ x = ▢
  solve2: {
    slots: (c) => ({ v: (c.d - c.b) / (c.a - c.c) }),
    slip: (c, a) =>
      a.v * (c.a + c.c) === c.d - c.b ? 'move-sign' : a.v * (c.a - c.c) === c.d + c.b ? 'undo-sign' : null,
  },
  // ax = c ⟹ x = ▢/▢
  solveFrac: {
    slots: (c) => ({ n: c.c, d: c.a }),
    frac: ['n', 'd'],
    slip: (c, a) => (a.n * c.c === a.d * c.a ? 'quotient-flipped' : null),
  },
};

const YES_NO = bins('Égalité vraie', 'Égalité fausse');
/** « Vraie » / « Fausse » is how an equality is said in class; never « faux » about the student. */
const card = (id, text, trap) => ({ id, text, bin: trap ? 'no' : 'yes', trap: trap ?? null });

// ───────────────────────── 4e.m1.r10 — la distributivité simple (4e) ─────────────────────────
// What « L’opposé d’une expression » and « Développer un produit de deux sommes » stand on from 4e: k(a + b) = ka + kb
// to develop, to factorise and to reduce. Every factor is POSITIVE and every sign a « + » (a minus before a bracket is the
// first lesson's discovery), and never a product of two sums (the second's).

function distExpand(rand, level, first) {
  const k = first ? 2 : int(rand, 2, 9);
  const a = first
    ? int(rand, 1, 4)
    : drawUntil(
        () => int(rand, 1, 9),
        (x) => x !== k && k + x !== k * x,
      );
  const calc = { op: 'expand', k, b: 1, a };
  return {
    gesture: 'write',
    calc,
    prompt: 'Développe\u00a0:',
    tokens: [`${k}(x + ${a})`, '=', S('c', 'devant x', 1), 'x +', S('v', 'nombre', String(k * a).length)],
  };
}
function distFactor(rand) {
  const k = int(rand, 2, 9);
  const a = drawUntil(
    () => int(rand, 1, 9),
    (x) => x !== k && x > 1,
  );
  return {
    gesture: 'write',
    calc: { op: 'factor1', k, s: k * a },
    prompt: 'Factorise par le facteur commun\u00a0:',
    tokens: [`${k}x + ${k * a}`, '=', `${k}(x +`, S('v', 'nombre', 1), ')'],
  };
}
function distReduce(rand) {
  const [k, b, a, m] = [int(rand, 2, 6), int(rand, 2, 5), int(rand, 1, 9), int(rand, 1, 9)];
  return {
    gesture: 'write',
    calc: { op: 'expandReduce', k, b, a, m },
    prompt: 'Développe, puis réduis\u00a0:',
    tokens: [`${k}(${b}x + ${a}) + ${lin(m, 0)}`, '=', S('c', 'devant x', 2), 'x +', S('v', 'nombre', 2)],
  };
}
function distCard(rand, kind, id) {
  const [k, b, a] = [int(rand, 2, 6), int(rand, 2, 5), int(rand, 1, 9)];
  const [p, q] = [int(rand, 2, 9), int(rand, 1, 9)];
  switch (kind) {
    case 'expand':
      return card(id, `$${k}(${lin(b, a)}) = ${lin(k * b, k * a)}$`);
    case 'expandTrap':
      return card(id, `$${k}(${lin(b, a)}) = ${lin(k * b, a)}$`, 'distribute-all');
    case 'reduce':
      return card(id, `$${lin(p, 0)} + ${lin(q, 0)} = ${lin(p + q, 0)}$`);
    case 'reduceTrap':
      return card(id, `$${lin(p, 0)} + ${q} = ${lin(p + q, 0)}$`, 'reduce-like');
    case 'factor':
      return card(id, `$${lin(k * b, k * a)} = ${k}(${lin(b, a)})$`);
    default:
      return card(id, `$${lin(k * b, k * a)} = ${k}(${lin(b, k * a)})$`, 'factor-keep');
  }
}
function distSort(rand) {
  return {
    gesture: 'sort',
    prompt: 'Chaque égalité est-elle vraie pour tous les nombres $x$\u202f? Envoie-la dans sa boîte.',
    bins: YES_NO,
    cards: cardsOf(
      rand,
      [
        ['expand', 'reduceTrap', 'factor'],
        ['expandTrap', 'reduce', 'factorTrap'],
        ['factor', 'expandTrap', 'reduceTrap'],
        ['reduce', 'factorTrap', 'expand'],
      ],
      (kind, id) => distCard(rand, kind, id),
    ),
  };
}
function distExample(rand, level, { mistake = null } = {}) {
  const k = int(rand, 2, 9);
  const a = drawUntil(
    () => int(rand, 2, 9),
    (x) => x !== k,
  );
  if (mistake === 'factor-keep')
    return {
      title: `Factoriser ${k}x + ${k * a}`,
      steps: [
        `Les deux termes ont le facteur commun ${k}\u00a0: $${k}x = ${k} \\times x$ et $${k * a} = ${k} \\times ${a}$.`,
        `Dans la parenthèse, il reste les quotients\u00a0: $x$ et $${k * a} \\div ${k} = ${a}$.`,
        `Donc $${k}x + ${k * a} = ${k}(x + ${a})$.`,
      ],
    };
  if (mistake === 'reduce-like') {
    const [p, q] = [int(rand, 2, 9), int(rand, 1, 9)];
    return {
      title: 'Réduire une expression',
      steps: [
        `Dans $${p}x + ${q}x + ${a}$, les termes $${p}x$ et $${q}x$ sont des termes en $x$\u00a0; ${a} est un nombre seul.`,
        `$${p}x + ${q}x = ${p + q}x$\u00a0: ${p} fois $x$ plus ${q} fois $x$.`,
        `Donc $${p}x + ${q}x + ${a} = ${p + q}x + ${a}$\u00a0: le nombre seul reste à part.`,
      ],
    };
  }
  return {
    title: `Développer ${k}(x + ${a})`,
    steps: [
      `Le facteur ${k} multiplie chaque terme de la parenthèse\u00a0: $x$ et ${a}.`,
      `$${k}(x + ${a}) = ${k} \\times x + ${k} \\times ${a}$.`,
      `Donc $${k}(x + ${a}) = ${k}x + ${k * a}$.`,
    ],
  };
}
export const DISTRIBUTIVITY = {
  item: '4e.m1.r10',
  name: 'La distributivité simple',
  icon: '🧮',
  // no French lesson of 4e is written: no instrument belongs to this item yet (the capsule skips its lab step)
  labTool: null,
  mistakes: ['distribute-all', 'distribute-add', 'factor-keep', 'reduce-like'],
  forms: { 1: ['expand', 'factor'], 2: ['sort', 'reduce'] },
  make: (rand, level, form, { first = false } = {}) =>
    form === 'sort'
      ? distSort(rand)
      : form === 'factor'
        ? distFactor(rand)
        : form === 'reduce'
          ? distReduce(rand)
          : distExpand(rand, level, first),
  example: distExample,
  rules: [
    {
      id: 'expand',
      title: 'Développer',
      text: 'Pour développer $k(a + b)$, on multiplie chaque terme de la parenthèse par $k$\u00a0: $k(a + b) = ka + kb$.',
      example: '$3(x + 4) = 3x + 12$.',
      check: { k: 3, a: 4, x: [1, 3], v: 12 },
    },
    {
      id: 'factor',
      title: 'Factoriser',
      text: 'Factoriser, c’est faire le chemin inverse\u00a0: $ka + kb = k(a + b)$, avec $k$ un facteur commun aux deux termes.',
      example: '$5x + 20 = 5(x + 4)$.',
      check: { k: 5, a: 4, x: [1, 5], v: 20 },
    },
    {
      id: 'reduce',
      title: 'Réduire',
      text: 'Pour réduire, on regroupe les termes en $x$ entre eux et les nombres seuls entre eux.',
      example: '$2x + 7x + 3 = 9x + 3$.',
      check: { k: 1, a: 3, x: [9, 3], v: 3 },
    },
  ],
  memo: [
    'Développer\u00a0: $k(a + b) = ka + kb$ — le facteur multiplie chaque terme.',
    'Factoriser\u00a0: $ka + kb = k(a + b)$ — on met le facteur commun devant la parenthèse.',
    'Réduire\u00a0: $2x + 7x = 9x$, mais $2x + 7$ ne se réduit pas.',
    'Exemple\u00a0: $3(x + 4) = 3x + 12$.',
  ],
};

// ───────────────────────── 3e.m1.r10 — la double distributivité (3e) ─────────────────────────
// What « Factoriser une différence de deux carrés » stands on from the lesson before: (a + b)(c + d) = ac + ad + bc + bd,
// four products. Every sign is a « + » and the two brackets are never the same nor « the same with a minus »: no square
// of a sum, no (a + b)(a − b) — the lesson's own discovery. No word « carré », « différence », « identité » (tested).

function pairAB(rand, first) {
  return first
    ? [int(rand, 1, 2), int(rand, 3, 4)]
    : drawUntil(
        () => [int(rand, 1, 9), int(rand, 1, 9)],
        ([a, b]) => a !== b,
      );
}
function doubleWrite(rand, level, first) {
  if (level === 1) {
    const [a, b] = pairAB(rand, first);
    return {
      gesture: 'write',
      calc: { op: 'double', p: 1, a, q: 1, b },
      prompt: 'Développe et réduis\u00a0:',
      tokens: [`(x + ${a})(x + ${b})`, '=', 'x² +', S('m', 'devant x', 2), 'x +', S('v', 'nombre', 2)],
    };
  }
  const [p, a, q, b] = drawUntil(
    () => [int(rand, 1, 4), int(rand, 1, 9), int(rand, 2, 4), int(rand, 1, 9)],
    ([p1, a1, q1, b1]) => !(p1 === q1 && a1 === b1) && p1 * b1 !== a1 * q1 && a1 * b1 !== a1 + b1,
  );
  return {
    gesture: 'write',
    calc: { op: 'double', p, a, q, b },
    prompt: 'Développe et réduis\u00a0:',
    tokens: [
      `(${lin(p, a)})(${lin(q, b)})`,
      '=',
      S('s', 'devant x²', 2),
      'x² +',
      S('m', 'devant x', 2),
      'x +',
      S('v', 'nombre', 2),
    ],
  };
}
/** (px + a)(qx + b) = sx² + mx + v, its slips written as the result. */
function doubleCard(rand, level, kind, id) {
  const [p, q] = level === 1 ? [1, 1] : [int(rand, 1, 3), int(rand, 2, 3)];
  const [a, b] = drawUntil(
    () => [int(rand, 1, 9), int(rand, 1, 9)],
    ([x, y]) => x !== y && x * y !== x + y && p * y !== x * q,
  );
  const left = `(${lin(p, a)})(${lin(q, b)})`;
  const sq = p * q === 1 ? 'x^2' : `${p * q}x^2`;
  const right = (m, v) => (m ? `${sq} + ${lin(m, v)}` : `${sq} + ${v}`);
  const m = p * b + a * q;
  if (kind === 'right') return card(id, `$${left} = ${right(m, a * b)}$`);
  if (kind === 'none') return card(id, `$${left} = ${right(0, a * b)}$`, 'four-products');
  if (kind === 'one') return card(id, `$${left} = ${right(p * b, a * b)}$`, 'four-products');
  return card(id, `$${left} = ${right(m, a + b)}$`, 'constant-sum');
}
function doubleSort(rand, level) {
  return {
    gesture: 'sort',
    prompt: 'Chaque développement est-il juste\u202f? Envoie-le dans sa boîte.',
    bins: bins('Développement juste', 'Il manque ou il change un terme'),
    cards: cardsOf(
      rand,
      [
        ['right', 'none', 'sum'],
        ['right', 'one', 'right'],
        ['one', 'sum', 'right'],
        ['none', 'right', 'one'],
      ],
      (kind, id) => doubleCard(rand, level, kind, id),
    ),
  };
}
function doubleExample(rand, level, { mistake = null } = {}) {
  const [a, b] = drawUntil(
    () => [int(rand, 2, 9), int(rand, 2, 9)],
    ([x, y]) => x !== y,
  );
  const head =
    mistake === 'constant-sum'
      ? `Les deux nombres seuls, ${a} et ${b}, se multiplient\u00a0: $${a} \\times ${b} = ${a * b}$.`
      : 'Chaque terme de la première parenthèse multiplie chaque terme de la seconde\u00a0: quatre produits.';
  return {
    title: `Développer (x + ${a})(x + ${b})`,
    steps: [
      head,
      `$(x + ${a})(x + ${b}) = x \\times x + x \\times ${b} + ${a} \\times x + ${a} \\times ${b}$.`,
      `$(x + ${a})(x + ${b}) = x^2 + ${b}x + ${a}x + ${a * b}$.`,
      `Donc $(x + ${a})(x + ${b}) = x^2 + ${a + b}x + ${a * b}$.`,
    ],
  };
}
export const DOUBLE_DISTRIBUTIVITY = {
  item: '3e.m1.r10',
  name: 'Le produit de deux sommes',
  icon: '🔀',
  // its home lesson, « Développer un produit de deux sommes », has no instrument in « Mon labo » yet
  labTool: null,
  mistakes: ['four-products', 'constant-sum'],
  forms: { 1: ['write', 'sort'], 2: ['sort', 'write'] },
  make: (rand, level, form, { first = false } = {}) =>
    form === 'sort' ? doubleSort(rand, level) : doubleWrite(rand, level, first),
  example: doubleExample,
  rules: [
    {
      id: 'four',
      title: 'Quatre produits',
      text: 'Pour développer $(a + b)(c + d)$, chaque terme de la première parenthèse multiplie chaque terme de la seconde\u00a0: $(a + b)(c + d) = ac + ad + bc + bd$.',
      example: '$(x + 2)(x + 5) = x^2 + 5x + 2x + 10 = x^2 + 7x + 10$.',
      check: { a: 2, b: 5, m: 7, v: 10 },
    },
    {
      id: 'simple',
      title: 'Deux fois la distributivité simple',
      text: 'On distribue d’abord la seconde parenthèse\u00a0: $(a + b)(c + d) = a(c + d) + b(c + d)$, puis on distribue encore.',
      example: '$(x + 3)(x + 4) = x(x + 4) + 3(x + 4) = x^2 + 7x + 12$.',
      check: { a: 3, b: 4, m: 7, v: 12 },
    },
  ],
  memo: [
    '$(a + b)(c + d) = ac + ad + bc + bd$\u00a0: quatre produits.',
    'Puis on réduit\u00a0: les termes en $x$ entre eux.',
    'Les deux nombres seuls se multiplient\u00a0: dans $(x + 2)(x + 5)$, $2 \\times 5 = 10$.',
    'Exemple\u00a0: $(x + 2)(x + 5) = x^2 + 7x + 10$.',
  ],
};

// ───────────────────────── 4e.m1.r11 — deux programmes de calcul équivalents (4e) ─────────────────────────
// What « Prouver avec le calcul littéral » stands on from 4e: a program run on a number, the same program written with a
// letter, and two programs that give the same result whatever the number chosen — by the simple distributivity. Never a
// counter-example, never consecutive numbers, never the words « prouver », « démontrer » (the lesson's keys, tested).

const ACT = { add: (n) => `ajoute ${n}`, times: (n) => `multiplie par ${n}`, sub: (n) => `retire ${n}` };
const sentence = (steps) => {
  const s = steps.map(([k, n]) => ACT[k](n));
  const t = s.length === 2 ? `${s[0]}, puis ${s[1]}` : `${s.slice(0, -1).join(', ')}, puis ${s.at(-1)}`;
  return `${t[0].toUpperCase()}${t.slice(1)}.`;
};
function progRun(rand, level, first) {
  const k = first ? 2 : int(rand, 2, 6);
  const a = first ? int(rand, 1, 3) : int(rand, 1, 9);
  const n = drawUntil(
    () => int(rand, 2, 9),
    (x) => x * k + a !== (x + a) * k && x !== a,
  );
  return {
    gesture: 'write',
    calc: { op: 'program', k, a, n },
    prompt: `Programme\u00a0: choisis un nombre, ajoute ${a}, puis multiplie le résultat par ${k}. On choisit ${n}.`,
    tokens: ['Résultat', '=', S('v', 'résultat', String((n + a) * k).length)],
  };
}
function progTwin(rand) {
  const k = int(rand, 2, 6);
  const a = drawUntil(
    () => int(rand, 2, 9),
    (x) => x !== k && k + x !== k * x,
  );
  return {
    gesture: 'write',
    calc: { op: 'twin', k, a },
    prompt: `Le programme A\u00a0: ajoute ${a}, puis multiplie par ${k}. Le programme B\u00a0: multiplie par ${k}, puis ajoute un nombre. Complète B pour que les deux programmes donnent le même résultat, quel que soit le nombre $x$ choisi.`,
    tokens: [`(x + ${a}) × ${k}`, '=', `x × ${k} +`, S('v', 'nombre', String(k * a).length)],
  };
}
function progBack(rand) {
  const k = int(rand, 2, 6);
  const a = drawUntil(
    () => int(rand, 2, 9),
    (x) => x !== k,
  );
  return {
    gesture: 'write',
    calc: { op: 'factor1', k, s: k * a },
    prompt: `Le programme B\u00a0: multiplie par ${k}, puis ajoute ${k * a}. Le programme A\u00a0: ajoute un nombre, puis multiplie par ${k}. Quel nombre A doit-il ajouter pour donner le même résultat que B, quel que soit le nombre $x$ choisi\u202f?`,
    tokens: [`x × ${k} + ${k * a}`, '=', '(x +', S('v', 'nombre', 1), `) × ${k}`],
  };
}
function progSort(rand) {
  const k = int(rand, 2, 5);
  const a = drawUntil(
    () => int(rand, 2, 9),
    (x) => x !== k,
  );
  const CARDS = {
    right: [
      [
        ['times', k],
        ['add', k * a],
      ],
      null,
    ],
    right2: [
      [
        ['add', 2 * a],
        ['times', k],
        ['sub', k * a],
      ],
      null,
    ],
    partial: [
      [
        ['times', k],
        ['add', a],
      ],
      'distribute-all',
    ],
    order: [
      [
        ['add', k * a],
        ['times', k],
      ],
      'order-steps',
    ],
  };
  return {
    gesture: 'sort',
    base: { k, a },
    prompt: `Le programme A\u00a0: ajoute ${a}, puis multiplie par ${k}. Chaque programme donne-t-il le même résultat que A, quel que soit le nombre choisi\u202f?`,
    bins: bins('Même résultat', 'Pas toujours le même'),
    cards: cardsOf(
      rand,
      [
        ['right', 'partial', 'order'],
        ['right2', 'partial', 'right'],
        ['order', 'right2', 'partial'],
        ['right', 'order', 'right2'],
      ],
      (kind, id) => {
        const [steps, trap] = CARDS[kind];
        return { id, text: sentence(steps), say: true, steps, bin: trap ? 'no' : 'yes', trap };
      },
    ),
  };
}
function progExample(rand, level, { mistake = null } = {}) {
  const k = int(rand, 2, 6);
  const a = drawUntil(
    () => int(rand, 2, 9),
    (x) => x !== k,
  );
  const n = drawUntil(
    () => int(rand, 2, 9),
    (x) => x !== a && x !== k,
  );
  const head =
    mistake === 'order-steps'
      ? `L’ordre compte\u00a0: avec ${n}, $(${n} + ${a}) \\times ${k} = ${(n + a) * k}$, mais $${n} \\times ${k} + ${a} = ${n * k + a}$.`
      : `On écrit le programme A avec une lettre\u00a0: avec le nombre $x$, il donne $(x + ${a}) \\times ${k}$.`;
  return {
    title: `Ajouter ${a}, puis multiplier par ${k}`,
    steps: [
      head,
      `$(x + ${a}) \\times ${k} = x \\times ${k} + ${a} \\times ${k} = ${k}x + ${k * a}$.`,
      `C’est le programme «\u00a0multiplie par ${k}, puis ajoute ${k * a}\u00a0»\u00a0: les deux donnent le même résultat, quel que soit le nombre choisi.`,
      `Avec ${n}\u00a0: $(${n} + ${a}) \\times ${k} = ${(n + a) * k}$ et $${n} \\times ${k} + ${k * a} = ${(n + a) * k}$.`,
    ],
  };
}
export const EQUIVALENT_PROGRAMS = {
  item: '4e.m1.r11',
  name: 'Deux programmes de calcul',
  icon: '🔁',
  labTool: null,
  mistakes: ['order-steps', 'distribute-all', 'distribute-add', 'factor-keep'],
  forms: { 1: ['run', 'twin'], 2: ['sort', 'back'] },
  make: (rand, level, form, { first = false } = {}) =>
    form === 'sort'
      ? progSort(rand)
      : form === 'twin'
        ? progTwin(rand)
        : form === 'back'
          ? progBack(rand)
          : progRun(rand, level, first),
  example: progExample,
  rules: [
    {
      id: 'letter',
      title: 'Un programme écrit avec une lettre',
      text: 'On écrit les étapes du programme dans l’ordre sur un nombre $x$\u00a0: «\u00a0ajoute 4, puis multiplie par 3\u00a0» donne $(x + 4) \\times 3$.',
      example: 'Avec 5\u00a0: $(5 + 4) \\times 3 = 27$.',
      check: { k: 3, a: 4, n: 5, v: 27 },
    },
    {
      id: 'same',
      title: 'Le même résultat pour tous les nombres',
      text: 'Deux programmes donnent le même résultat, quel que soit le nombre choisi, quand leurs expressions deviennent égales une fois développées et réduites.',
      example: '$(x + 4) \\times 3 = 3x + 12$\u00a0: c’est «\u00a0multiplie par 3, puis ajoute 12\u00a0».',
      check: { k: 3, a: 4, n: 5, v: 27 },
    },
  ],
  memo: [
    'On écrit le programme avec une lettre, étape après étape, dans l’ordre.',
    'L’ordre compte\u00a0: «\u00a0ajoute 4, puis multiplie par 3\u00a0» donne $(x + 4) \\times 3$.',
    'On développe et on réduit\u00a0: $(x + 4) \\times 3 = 3x + 12$.',
    'Même expression réduite\u00a0: même résultat, quel que soit le nombre choisi.',
  ],
};

// ───────────────────────── 4e.m1.r04 — écrire un produit avec une puissance (4e) ─────────────────────────
// What « Les puissances d’exposant négatif » stands on from 4e: a product of equal factors written as a power (the
// exponent COUNTS the factors), and its value. Exponents are whole and positive; no quotient, no fraction, no two powers of
// the same number multiplied (aᵐ × aⁿ is the lesson's rule, tested); a product of two numbers repeated is written with two
// powers of DIFFERENT numbers.

const POW_1 = [
  [2, 3],
  [3, 3],
  [2, 4],
  [4, 3],
  [2, 5],
  [3, 4],
  [5, 3],
];
const POW_2 = [...POW_1, [6, 3], [2, 6], [7, 3], [3, 5], [4, 4], [2, 7]];
const timesOf = (b, e) => Array(e).fill(b).join(' × ');
function powCount(rand, level, first) {
  const b = first ? 2 : int(rand, 2, 9);
  const e = first
    ? 3
    : drawUntil(
        () => int(rand, 3, 6),
        (x) => x !== b,
      );
  return {
    gesture: 'write',
    calc: { op: 'count', b, e },
    prompt: 'Écris ce produit avec une puissance\u00a0:',
    tokens: [timesOf(b, e), '=', { pow: [String(b), S('e', 'exposant', 1)] }],
  };
}
function powValue(rand, level, first) {
  const [x, e] = first ? [3, 3] : pick(rand, level === 1 ? POW_1 : POW_2);
  return {
    gesture: 'write',
    calc: { op: 'pow', x, e },
    prompt: 'Calcule\u00a0:',
    tokens: [{ pow: [String(x), String(e)] }, '=', S('v', 'valeur', String(x ** e).length)],
  };
}
/** Two different numbers, each repeated 2 to 4 times, in a mixed order. */
function mixedFactors(rand) {
  const [b1, b2] = pick(rand, [
    [2, 3],
    [2, 5],
    [2, 7],
    [3, 5],
    [3, 7],
    [5, 7],
  ]);
  const [e, f] = drawUntil(
    () => [int(rand, 2, 4), int(rand, 2, 4)],
    ([x, y]) => x !== y,
  );
  const factors = [...Array(e).fill(b1), ...Array(f).fill(b2)];
  // a mixed order, never all of one number first (the student counts each number apart)
  const order = drawUntil(
    () =>
      factors
        .map((v) => [v, rand()])
        .sort((p, q) => p[1] - q[1])
        .map(([v]) => v),
    (xs) => xs.some((v, i) => i > 0 && v === b1 && xs[i - 1] === b2),
  );
  return { b1, b2, factors: order };
}
function powMixed(rand) {
  const { b1, b2, factors } = mixedFactors(rand);
  return {
    gesture: 'write',
    calc: { op: 'mixed', b1, b2, factors },
    prompt: 'Écris ce produit avec deux puissances\u00a0:',
    tokens: [
      factors.join(' × '),
      '=',
      { pow: [String(b1), S('e', `exposant de ${b1}`, 1)] },
      '×',
      { pow: [String(b2), S('f', `exposant de ${b2}`, 1)] },
    ],
  };
}
function powCard(rand, kind, id) {
  // never 2⁴ and 4²: the two numbers swapped give the same value, a slip that would be true
  const [b, e] = drawUntil(
    () => pick(rand, POW_2),
    ([x, y]) => x !== y && x ** y !== y ** x,
  );
  const prod = Array(e).fill(b).join(' \\times ');
  if (kind === 'right') return card(id, `$${prod} = ${b}^${e}$`);
  if (kind === 'swap') return card(id, `$${prod} = ${e}^${b}$`, 'base-exponent');
  if (kind === 'times') return card(id, `$${b}^${e} = ${b * e}$`, 'power-times');
  const { b1, b2, factors } = mixedFactors(rand);
  const [c1, c2] = [factors.filter((x) => x === b1).length, factors.filter((x) => x === b2).length];
  const left = factors.join(' \\times ');
  if (kind === 'mixed') return card(id, `$${left} = ${b1}^${c1} \\times ${b2}^${c2}$`);
  return card(id, `$${left} = ${b1 * b2}^${c1 + c2}$`, 'mixed-bases');
}
function powSort(rand) {
  return {
    gesture: 'sort',
    prompt: 'Chaque égalité est-elle vraie\u202f? Envoie-la dans sa boîte.',
    bins: YES_NO,
    cards: cardsOf(
      rand,
      [
        ['right', 'swap', 'mixedTrap'],
        ['mixed', 'times', 'right'],
        ['swap', 'mixed', 'times'],
        ['mixedTrap', 'right', 'swap'],
      ],
      (kind, id) => powCard(rand, kind, id),
    ),
  };
}
function powExample(rand, level, { mistake = null } = {}) {
  if (mistake === 'mixed-bases') {
    const { b1, b2, factors } = mixedFactors(rand);
    const [c1, c2] = [factors.filter((x) => x === b1).length, factors.filter((x) => x === b2).length];
    return {
      title: 'Un produit de deux nombres répétés',
      steps: [
        `Dans $${factors.join(' \\times ')}$, on compte à part chaque nombre.`,
        `${b1} est répété ${c1} fois, ${b2} est répété ${c2} fois.`,
        `Donc $${factors.join(' \\times ')} = ${b1}^${c1} \\times ${b2}^${c2}$.`,
      ],
    };
  }
  const [b, e] = drawUntil(
    () => pick(rand, POW_1),
    ([x, y]) => x !== y,
  );
  const prod = Array(e).fill(b).join(' \\times ');
  return {
    title: `Écrire et calculer ${timesOf(b, e)}`,
    steps: [
      `Le produit a ${e} facteurs, tous égaux à ${b}\u00a0: on l’écrit $${b}^${e}$, et l’exposant ${e} compte les facteurs.`,
      `$${prod} = ${b}^${e}$.`,
      `$${b}^${e} = ${b ** e}$, et non $${b} \\times ${e} = ${b * e}$.`,
    ],
  };
}
export const POWERS_OF_A_NUMBER = {
  item: '4e.m1.r04',
  name: 'Un produit écrit avec une puissance',
  icon: '🔢',
  labTool: null,
  mistakes: ['base-exponent', 'power-times', 'mixed-bases'],
  forms: { 1: ['count', 'value'], 2: ['sort', 'mixed'] },
  make: (rand, level, form, { first = false } = {}) =>
    form === 'sort'
      ? powSort(rand)
      : form === 'value'
        ? powValue(rand, level, first)
        : form === 'mixed'
          ? powMixed(rand)
          : powCount(rand, level, first),
  example: powExample,
  rules: [
    {
      id: 'power',
      title: 'Un produit de facteurs égaux',
      text: 'Un produit de $n$ facteurs tous égaux à $a$ s’écrit $a^n$\u00a0: l’exposant $n$ compte les facteurs.',
      example: '$5 \\times 5 \\times 5 = 5^3 = 125$.',
      check: { b: 5, e: 3, v: 125 },
    },
    {
      id: 'value',
      title: 'Ce que vaut une puissance',
      text: '$a^n$ ne vaut pas $a \\times n$\u00a0: on multiplie $a$ par lui-même.',
      example: '$2^4 = 2 \\times 2 \\times 2 \\times 2 = 16$, et non $2 \\times 4 = 8$.',
      check: { b: 2, e: 4, v: 16 },
    },
  ],
  memo: [
    '$7 \\times 7 \\times 7 \\times 7 = 7^4$\u00a0: l’exposant compte les facteurs.',
    'Le nombre répété est en bas, l’exposant en haut.',
    '$2^4 = 16$, et non $2 \\times 4 = 8$.',
    'Deux nombres répétés\u00a0: $2 \\times 3 \\times 2 \\times 3 \\times 2 = 2^3 \\times 3^2$.',
  ],
};

// ───────────────────────── 4e.m1.r03 — écriture décimale, fractionnaire, scientifique (4e) ─────────────────────────
// What « La notation scientifique en problème » stands on from 4e: ONE decimal number in its three writings, and which
// writing is a scientific notation. It never writes a decimal number in scientific notation from its digits (the lesson's
// first point), never a product or a quotient of two such numbers, never an order of magnitude (tested).

/** A mantissa d ÷ 10ᵏ in [1 ; 10) whose last digit is not 0. */
const mantissa = (rand, k) => {
  const d = drawUntil(
    () => int(rand, 10 ** k, 10 ** (k + 1) - 1),
    (x) => x % 10 !== 0,
  );
  return d;
};
function sciDecimal(rand, level, first) {
  const k = first ? 0 : pick(rand, [1, 1, 2]);
  const d = first ? int(rand, 2, 9) : mantissa(rand, k);
  const e = first ? 2 : k === 2 ? 2 : pick(rand, [1, 2]);
  const v = d * 10 ** (e - k);
  return {
    gesture: 'write',
    calc: { op: 'sci', d, k, e },
    prompt: 'Écris ce nombre sans puissance de 10\u00a0:',
    tokens: [dec(d, k), '×', { pow: ['10', String(e)] }, '=', S('v', 'nombre', String(v).length)],
  };
}
function sciFracWrite(rand) {
  const [k, e] = pick(rand, [
    [1, 1],
    [0, 2],
    [0, 1],
  ]);
  const d = k === 0 ? int(rand, 2, 9) : mantissa(rand, 1);
  const den = 10 ** (k + e);
  return {
    gesture: 'write',
    calc: { op: 'sciFrac', d, k, e, den },
    prompt: 'Écris ce nombre comme une fraction\u00a0:',
    tokens: [dec(d, k), '×', { pow: ['10', `−${e}`] }, '=', { frac: [S('v', 'numérateur', 2), String(den)] }],
  };
}
/** Is it a scientific notation? Right ones (positive or negative exponent), or the mantissa out of [1 ; 10). */
function sciNotationCard(rand, kind, id) {
  const k = pick(rand, [0, 1, 2]);
  const d = k === 0 ? int(rand, 2, 9) : mantissa(rand, k);
  const e = int(rand, 2, 7);
  if (kind === 'right') return card(id, `$${dec(d, k, true)} \\times 10^{${e}}$`);
  if (kind === 'small') return card(id, `$${dec(d, k, true)} \\times 10^{-${e}}$`);
  if (kind === 'big') return card(id, `$${dec(d * 10, k, true)} \\times 10^{${e - 1}}$`, 'mantissa-range');
  return card(id, `$${dec(d, k + 1, true)} \\times 10^{${e + 1}}$`, 'mantissa-range');
}
function sciNotationSort(rand) {
  return {
    gesture: 'sort',
    prompt: 'Chaque écriture est-elle une notation scientifique\u202f? Envoie-la dans sa boîte.',
    bins: bins('Notation scientifique', 'Une autre écriture'),
    cards: cardsOf(
      rand,
      [
        ['right', 'big', 'tiny'],
        ['small', 'big', 'right'],
        ['tiny', 'small', 'big'],
        ['right', 'tiny', 'small'],
      ],
      (kind, id) => sciNotationCard(rand, kind, id),
    ),
  };
}
/** One decimal number under 1, two of its writings: equal, or one place counted wrong. */
function sciEqualCard(rand, kind, id) {
  const p = pick(rand, [2, 3]); // the places after the comma
  const d = drawUntil(
    () => int(rand, 1, p === 2 ? 99 : 99),
    (x) => x % 10 !== 0,
  );
  const den = p === 2 ? '100' : '1\\,000';
  const k = d >= 10 ? 1 : 0; // the mantissa d ÷ 10ᵏ
  if (kind === 'frac') return card(id, `$${dec(d, p, true)} = \\frac{${d}}{${den}}$`);
  if (kind === 'fracTrap') return card(id, `$${dec(d, p + 1, true)} = \\frac{${d}}{${den}}$`, 'fraction-places');
  if (kind === 'sci') return card(id, `$${dec(d, p, true)} = ${dec(d, k, true)} \\times 10^{-${p - k}}$`);
  return card(id, `$${dec(d, p, true)} = ${dec(d, k, true)} \\times 10^{-${p - k - 1 || p - k + 1}}$`, 'zeros-count');
}
function sciEqualSort(rand) {
  return {
    gesture: 'sort',
    prompt: 'Les deux écritures donnent-elles le même nombre\u202f? Envoie chaque égalité dans sa boîte.',
    bins: YES_NO,
    cards: cardsOf(
      rand,
      [
        ['frac', 'fracTrap', 'sciTrap'],
        ['sci', 'fracTrap', 'frac'],
        ['sciTrap', 'sci', 'fracTrap'],
        ['frac', 'sciTrap', 'sci'],
      ],
      (kind, id) => sciEqualCard(rand, kind, id),
    ),
  };
}
function sciExample(rand, level, { mistake = null } = {}) {
  if (mistake === 'mantissa-range') {
    const d = mantissa(rand, 1);
    return {
      title: 'Reconnaître une notation scientifique',
      steps: [
        'En notation scientifique, le nombre devant la puissance de 10 est au moins égal à 1 et plus petit que 10.',
        `$${dec(d, 1, true)} \\times 10^{3}$\u00a0: ${dec(d, 1)} est entre 1 et 10, c’est une notation scientifique.`,
        `$${d} \\times 10^{2}$ donne le même nombre, mais ${d} dépasse 10\u00a0: ce n’est pas une notation scientifique.`,
      ],
    };
  }
  if (mistake === 'fraction-places' || level === 2) {
    const d = drawUntil(
      () => int(rand, 11, 99),
      (x) => x % 10 !== 0,
    );
    return {
      title: `Trois écritures de ${dec(d, 2)}`,
      steps: [
        `${dec(d, 2)} a deux chiffres après la virgule\u00a0: ce sont des centièmes.`,
        `$${dec(d, 2, true)} = \\frac{${d}}{100}$.`,
        `La virgule se déplace d’un rang pour donner ${dec(d, 1)}\u00a0: $${dec(d, 2, true)} = ${dec(d, 1, true)} \\times 10^{-1}$.`,
      ],
    };
  }
  const d = mantissa(rand, 1);
  return {
    title: `Écrire ${dec(d, 1)} × 10² sans puissance`,
    steps: [
      'Multiplier par $10^2$, c’est multiplier par 100\u00a0: la virgule se déplace de 2 rangs vers la droite.',
      `${dec(d, 1)} devient ${d}, puis ${d * 10}.`,
      `Donc $${dec(d, 1, true)} \\times 10^2 = ${d * 10}$.`,
    ],
  };
}
export const DECIMAL_WRITINGS = {
  item: '4e.m1.r03',
  name: 'Trois écritures d’un nombre',
  icon: '🔬',
  labTool: null,
  mistakes: ['zeros-count', 'mantissa-range', 'fraction-places'],
  forms: { 1: ['decimal', 'notation'], 2: ['sort', 'fraction'] },
  make: (rand, level, form, { first = false } = {}) =>
    form === 'notation'
      ? sciNotationSort(rand)
      : form === 'sort'
        ? sciEqualSort(rand)
        : form === 'fraction'
          ? sciFracWrite(rand)
          : sciDecimal(rand, level, first),
  example: sciExample,
  rules: [
    {
      id: 'notation',
      title: 'La notation scientifique',
      text: 'Un nombre décimal s’écrit $a \\times 10^n$, avec $a$ au moins égal à 1 et plus petit que 10, et $n$ un nombre entier.',
      example: '$4{,}5 \\times 10^2 = 450$ et $3{,}6 \\times 10^{-1} = 0{,}36$.',
      check: { d: 45, k: 1, e: 2, v: 450 },
    },
    {
      id: 'three',
      title: 'Trois écritures du même nombre',
      text: 'Écriture décimale, fraction de dénominateur 10, 100, 1\u202f000…, notation scientifique\u00a0: trois écritures d’un même nombre.',
      example: '$0{,}07 = \\frac{7}{100} = 7 \\times 10^{-2}$.',
      check: { d: 7, k: 0, e: 2, den: 100, v: 7 },
    },
  ],
  memo: [
    'Notation scientifique\u00a0: $a \\times 10^n$, avec $a$ au moins égal à 1 et plus petit que 10.',
    'Multiplier par $10^2$, c’est déplacer la virgule de 2 rangs vers la droite\u00a0: $4{,}5 \\times 10^2 = 450$.',
    'Deux chiffres après la virgule, ce sont des centièmes\u00a0: $0{,}07 = \\frac{7}{100}$.',
    'Exemple\u00a0: $0{,}07 = \\frac{7}{100} = 7 \\times 10^{-2}$.',
  ],
};

// ───────────────────────── 4e.m1.r05 — la racine carrée d’un nombre positif (4e) ─────────────────────────
// What « La racine carrée en problème » and « Résoudre x² = a » stand on from 4e: the perfect squares from 1 to 144 and
// the definition of √a, the POSITIVE number whose square is a. Never an approximate value, a square's side, Pythagoras,
// an equation, two numbers of the same square, a negative number (the two lessons' keys, tested).

function rootWrite(rand, level, first) {
  const r = first ? 3 : level === 1 ? int(rand, 3, 9) : int(rand, 8, 12);
  return {
    gesture: 'write',
    calc: { op: 'sqrt', a: r * r },
    prompt: 'Calcule\u00a0:',
    tokens: [`√${r * r}`, '=', S('v', 'nombre', String(r).length)],
  };
}
function squareWrite(rand) {
  const x = int(rand, 4, 12);
  return {
    gesture: 'write',
    calc: { op: 'pow', x, e: 2 },
    prompt: 'Calcule le carré\u00a0:',
    tokens: [{ pow: [String(x), '2'] }, '=', S('v', 'valeur', String(x * x).length)],
  };
}
function rootCard(rand, kind, id) {
  const r = kind === 'half' ? pick(rand, [4, 6, 8, 10, 12]) : int(rand, 4, 12);
  const a = r * r;
  if (kind === 'right') return card(id, `$\\sqrt{${a}} = ${r}$`);
  if (kind === 'half') return card(id, `$\\sqrt{${a}} = ${a / 2}$`, 'root-half');
  if (kind === 'near') return card(id, `$\\sqrt{${a + pick(rand, [1, 2])}} = ${r}$`, 'root-close');
  return card(id, `$\\sqrt{${a}} = ${r + 1}$`, 'root-close');
}
function rootSort(rand) {
  return {
    gesture: 'sort',
    prompt: 'Chaque égalité est-elle vraie\u202f? Envoie-la dans sa boîte.',
    bins: YES_NO,
    cards: cardsOf(
      rand,
      [
        ['right', 'half', 'near'],
        ['near', 'right', 'next'],
        ['half', 'next', 'right'],
        ['right', 'near', 'right'],
      ],
      (kind, id) => rootCard(rand, kind, id),
    ),
  };
}
/** A whole number in LaTeX, its thousands apart by a thin space (« 2\\,500 »). */
const texThousands = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, '\\,');
function rootExample(rand, level, { mistake = null } = {}) {
  const r = mistake === 'root-half' ? pick(rand, [6, 8, 10, 12]) : int(rand, 4, 12);
  const a = r * r;
  const head =
    mistake === 'root-half'
      ? `La moitié de ${a} est ${a / 2}, mais $${a / 2} \\times ${a / 2} = ${texThousands((a / 2) ** 2)}$\u00a0: ce n’est pas ${a}.`
      : `$\\sqrt{${a}}$ est le nombre positif dont le carré est ${a}.`;
  return {
    title: `La racine carrée de ${a}`,
    steps: [
      head,
      `On cherche dans les carrés parfaits\u00a0: $${r} \\times ${r} = ${a}$.`,
      `Donc $\\sqrt{${a}} = ${r}$.`,
    ],
  };
}
export const SQUARE_ROOT = {
  item: '4e.m1.r05',
  name: 'Carrés parfaits et racine carrée',
  icon: '🌱',
  labTool: null,
  mistakes: ['root-half', 'root-square', 'root-close', 'power-times'],
  forms: { 1: ['root', 'square'], 2: ['sort', 'root'] },
  make: (rand, level, form, { first = false } = {}) =>
    form === 'sort' ? rootSort(rand) : form === 'square' ? squareWrite(rand) : rootWrite(rand, level, first),
  example: rootExample,
  rules: [
    {
      id: 'root',
      title: 'La racine carrée',
      text: 'La racine carrée d’un nombre positif $a$ est le nombre positif dont le carré est $a$. On la note $\\sqrt{a}$.',
      example: '$\\sqrt{49} = 7$, car $7 \\times 7 = 49$.',
      check: { a: 49, r: 7 },
    },
    {
      id: 'squares',
      title: 'Les carrés parfaits',
      text: 'Les carrés des nombres entiers de 1 à 12\u00a0: 1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121 et 144.',
      example: '$\\sqrt{144} = 12$, car $12 \\times 12 = 144$.',
      check: { a: 144, r: 12 },
    },
  ],
  memo: [
    '$\\sqrt{a}$ est le nombre positif dont le carré est $a$.',
    '$\\sqrt{64} = 8$, car $8 \\times 8 = 64$ — et non 32, la moitié.',
    `Carrés parfaits\u00a0: ${andList([1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144])}.`,
    'On vérifie toujours\u00a0: le carré de la réponse redonne le nombre.',
  ],
};

// ───────────────────────── 4e.m1.r01 — les quatre opérations sur les fractions (4e) ─────────────────────────
// What « Calculer avec des fractions » stands on from 4e: ONE operation on two positive fractions — the sum (one
// denominator a multiple of the other), the product, the quotient by the inverse. Never a story to translate, never a
// fraction of a quantity or of what remains, never a negative number, never a chain of operations, and an equal fraction
// is always accepted (« irréductible » is the lesson's, tested).

const F = (n, d) => ({ frac: [String(n), String(d)] });
const ftex = (n, d) => `\\frac{${n}}{${d}}`;
function fracAddWrite(rand, level, first) {
  const b = first ? int(rand, 3, 7) : int(rand, 2, 6);
  const m = first ? 1 : int(rand, 2, 4);
  const D = b * m;
  const a = int(rand, 1, b - 1 || 1);
  const c = int(rand, 1, D - 1 || 1);
  const sign = first || rand() < 0.6 || a * m <= c ? 1 : -1;
  const v = a * m + sign * c;
  return {
    gesture: 'write',
    calc: { op: 'fracAdd', a, b, c, d: D, sign, den: D },
    prompt: 'Calcule\u00a0:',
    tokens: [
      F(a, b),
      sign > 0 ? '+' : '−',
      F(c, D),
      '=',
      { frac: [S('v', 'numérateur', String(v).length), String(D)] },
    ],
  };
}
function fracTimesWrite(rand) {
  const [a, b, c, d] = drawUntil(
    () => [int(rand, 1, 7), int(rand, 2, 9), int(rand, 1, 7), int(rand, 2, 9)],
    ([w, x, y, z]) => x !== z && w !== x && y !== z,
  );
  return {
    gesture: 'write',
    calc: { op: 'fracTimes', a, b, c, d },
    prompt: 'Calcule\u00a0:',
    tokens: [
      F(a, b),
      '×',
      F(c, d),
      '=',
      { frac: [S('n', 'numérateur', String(a * c).length), S('d', 'dénominateur', String(b * d).length)] },
    ],
  };
}
function fracDivideWrite(rand) {
  const [a, b, c, d] = drawUntil(
    () => [int(rand, 1, 8), int(rand, 2, 9), int(rand, 1, 8), int(rand, 2, 9)],
    ([w, x, y, z]) => y !== z && w !== x && !(w === z && x === y),
  );
  return {
    gesture: 'write',
    calc: { op: 'inverse', a, b, c, d },
    prompt: 'Complète\u00a0: diviser, c’est multiplier par…',
    tokens: [F(a, b), '÷', F(c, d), '=', F(a, b), '×', { frac: [S('n', 'numérateur', 1), S('d', 'dénominateur', 1)] }],
  };
}
function fracOpCard(rand, kind, id) {
  const [a, b, c, d] = drawUntil(
    () => [int(rand, 1, 5), int(rand, 2, 7), int(rand, 1, 5), int(rand, 2, 7)],
    ([w, x, y, z]) => x !== z && w < x && y < z && gcdOf(x, z) === 1 && w * z !== y * x,
  );
  if (kind === 'add') return card(id, `$${ftex(a, b)} + ${ftex(c, d)} = ${ftex(a * d + c * b, b * d)}$`);
  if (kind === 'addTrap') return card(id, `$${ftex(a, b)} + ${ftex(c, d)} = ${ftex(a + c, b + d)}$`, 'add-tops');
  if (kind === 'times') return card(id, `$${ftex(a, b)} \\times ${ftex(c, d)} = ${ftex(a * c, b * d)}$`);
  if (kind === 'timesTrap') return card(id, `$${ftex(a, b)} \\times ${ftex(c, b)} = ${ftex(a * c, b)}$`, 'times-terms');
  if (kind === 'divide') return card(id, `$${ftex(a, b)} \\div ${ftex(c, d)} = ${ftex(a * d, b * c)}$`);
  return card(id, `$${ftex(a, b)} \\div ${ftex(c, d)} = ${ftex(a * c, b * d)}$`, 'divide-no-inverse');
}
function fracOpSort(rand) {
  return {
    gesture: 'sort',
    prompt: 'Chaque calcul est-il juste\u202f? Envoie-le dans sa boîte.',
    bins: bins('Calcul juste', 'Calcul qui change le résultat'),
    cards: cardsOf(
      rand,
      [
        ['add', 'timesTrap', 'divideTrap'],
        ['addTrap', 'times', 'divide'],
        ['divide', 'addTrap', 'timesTrap'],
        ['times', 'divideTrap', 'add'],
      ],
      (kind, id) => fracOpCard(rand, kind, id),
    ),
  };
}
function fracOpExample(rand, level, { mistake = null } = {}) {
  const [a, b, c, d] = drawUntil(
    () => [int(rand, 1, 4), int(rand, 2, 5), int(rand, 1, 4), int(rand, 2, 5)],
    ([w, x, y, z]) => x !== z && w < x && y < z && gcdOf(x, z) === 1,
  );
  if (mistake === 'divide-no-inverse')
    return {
      title: 'Diviser par une fraction',
      steps: [
        `L’inverse de $${ftex(c, d)}$ est $${ftex(d, c)}$\u00a0: on retourne la fraction par laquelle on divise.`,
        `$${ftex(a, b)} \\div ${ftex(c, d)} = ${ftex(a, b)} \\times ${ftex(d, c)}$.`,
        `$${ftex(a, b)} \\times ${ftex(d, c)} = ${ftex(a * d, b * c)}$.`,
      ],
    };
  if (mistake === 'times-terms')
    return {
      title: 'Multiplier deux fractions',
      steps: [
        'On multiplie les numérateurs entre eux et les dénominateurs entre eux.',
        `$${ftex(a, b)} \\times ${ftex(c, d)} = ${ftex(`${a} \\times ${c}`, `${b} \\times ${d}`)}$.`,
        `$${ftex(a, b)} \\times ${ftex(c, d)} = ${ftex(a * c, b * d)}$.`,
      ],
    };
  return {
    title: 'Additionner deux fractions',
    steps: [
      `On écrit les deux fractions avec le même dénominateur ${b * d}\u00a0: on n’additionne pas les dénominateurs.`,
      `$${ftex(a, b)} = ${ftex(a * d, b * d)}$ et $${ftex(c, d)} = ${ftex(c * b, b * d)}$.`,
      `$${ftex(a, b)} + ${ftex(c, d)} = ${ftex(a * d, b * d)} + ${ftex(c * b, b * d)} = ${ftex(a * d + c * b, b * d)}$.`,
    ],
  };
}
export const FRACTION_OPERATIONS = {
  item: '4e.m1.r01',
  name: 'Les opérations sur les fractions',
  icon: '➗',
  labTool: null,
  mistakes: ['add-tops', 'times-terms', 'divide-no-inverse'],
  forms: { 1: ['add', 'times'], 2: ['sort', 'divide'] },
  make: (rand, level, form, { first = false } = {}) =>
    form === 'sort'
      ? fracOpSort(rand)
      : form === 'times'
        ? fracTimesWrite(rand)
        : form === 'divide'
          ? fracDivideWrite(rand)
          : fracAddWrite(rand, level, first),
  example: fracOpExample,
  rules: [
    {
      id: 'add',
      title: 'Additionner, soustraire',
      text: 'On écrit les deux fractions avec le même dénominateur, puis on additionne (ou on soustrait) les numérateurs.',
      example: '$\\frac{1}{3} + \\frac{1}{6} = \\frac{2}{6} + \\frac{1}{6} = \\frac{3}{6}$.',
      check: { a: 1, b: 3, c: 1, d: 6 },
    },
    {
      id: 'times',
      title: 'Multiplier',
      text: 'On multiplie les numérateurs entre eux et les dénominateurs entre eux.',
      example: '$\\frac{2}{3} \\times \\frac{4}{5} = \\frac{8}{15}$.',
      check: { a: 2, b: 3, c: 4, d: 5 },
    },
    {
      id: 'divide',
      title: 'Diviser',
      text: 'Diviser par une fraction, c’est multiplier par son inverse.',
      example: '$\\frac{2}{3} \\div \\frac{5}{7} = \\frac{2}{3} \\times \\frac{7}{5} = \\frac{14}{15}$.',
      check: { a: 2, b: 3, c: 5, d: 7 },
    },
  ],
  memo: [
    'Somme\u00a0: même dénominateur d’abord — $\\frac{1}{3} + \\frac{1}{6} = \\frac{2}{6} + \\frac{1}{6} = \\frac{3}{6}$.',
    'Produit\u00a0: $\\frac{2}{3} \\times \\frac{4}{5} = \\frac{8}{15}$.',
    'Quotient\u00a0: on multiplie par l’inverse — $\\frac{2}{3} \\div \\frac{5}{7} = \\frac{2}{3} \\times \\frac{7}{5}$.',
    'On n’additionne jamais les dénominateurs.',
  ],
};

// ───────────────────────── 4e.m1.r12 — une lettre pour une valeur inconnue (4e) ─────────────────────────
// What « Mettre un problème en équation » stands on from 4e: a letter for an unknown number, a sentence written with it
// (an expression, or ONE equation ax + b = c or a(x + b) = c). The unknown is never in both members, nothing is solved,
// nothing is checked against a story (the lesson's keys, tested).

function unknownWrite(rand, level, first) {
  const k = first ? 2 : pick(rand, [2, 3, 4]);
  if (level === 2) {
    const b = int(rand, 22, 35);
    return {
      gesture: 'write',
      calc: { op: 'linear', k: k + 1, b, one: k },
      prompt: `Mia a $x$ ans. Sa mère a ${WORDS[k][0]} de son âge, plus ${b} ans. Écris leur âge à toutes les deux, ensemble.`,
      tokens: [S('c', 'devant x', 1), 'x +', S('v', 'nombre', 2), 'ans'],
    };
  }
  const b = drawUntil(
    () => int(rand, first ? 1 : 2, 9),
    (x) => x !== k,
  );
  const money = !first && rand() < 0.5;
  return {
    gesture: 'write',
    calc: { op: 'linear', k, b },
    prompt: money
      ? `Inès a $x$\u00a0€. Tom a ${WORDS[k][0]} de cette somme, plus ${b}\u00a0€. Écris ce que Tom a, en euros.`
      : `On note $x$ un nombre. Écris ${WORDS[k][0]} de ce nombre, augmenté de ${b}.`,
    tokens: [S('c', 'devant x', 1), 'x +', S('v', 'nombre', 1), ...(money ? ['€'] : [])],
  };
}
/** A sentence « … est égal à c » and three equations: the one it says, or a slip. */
function unknownSort(rand, level) {
  const k = pick(rand, [2, 3, 4]);
  const inside = level === 2;
  // the number s the sentence speaks of: every slip equation is FALSE for it (it says something else)
  const cOf = (o) => (inside ? k * (o.s + o.b) : k * o.s + o.b);
  const { b, s } = drawUntil(
    () => ({ b: int(rand, 2, 9), s: int(rand, 2, 9) }),
    (o) => o.b !== k && o.s !== o.b && o.s + k + o.b !== cOf(o) && o.b * o.s + k !== cOf(o),
  );
  const c = cOf({ b, s });
  const said = inside
    ? `${WORDS[k][1]} de la somme d’un nombre et de ${b} est égal à ${c}.`
    : `${WORDS[k][1]} d’un nombre, augmenté de ${b}, est égal à ${c}.`;
  const right = inside ? `${k}(x + ${b}) = ${c}` : `${k}x + ${b} = ${c}`;
  const other = inside ? `${k}x + ${b} = ${c}` : `${k}(x + ${b}) = ${c}`;
  const CARDS = {
    right: [right, null],
    other: [other, 'order-words'],
    plus: [inside ? `x + ${b} + ${k} = ${c}` : `x + ${k} + ${b} = ${c}`, 'triple-times'],
    swap: [`${b}x + ${k} = ${c}`, 'coef-swapped'],
  };
  return {
    gesture: 'sort',
    said: { k, b, c, inside },
    prompt: `«\u00a0${said}\u00a0» Chaque équation traduit-elle cette phrase, avec $x$ le nombre\u202f?`,
    bins: bins('Elle traduit la phrase', 'Elle dit autre chose'),
    cards: cardsOf(
      rand,
      [
        ['right', 'other', 'plus'],
        ['other', 'right', 'swap'],
        ['plus', 'swap', 'right'],
      ],
      (kind, id) => card(id, `$${CARDS[kind][0]}$`, CARDS[kind][1]),
    ),
  };
}
function unknownExample(rand, level, { mistake = null } = {}) {
  const k = pick(rand, [2, 3, 4]);
  const b = drawUntil(
    () => int(rand, 2, 9),
    (x) => x !== k,
  );
  if (mistake === 'order-words')
    return {
      title: 'Deux phrases, deux écritures',
      steps: [
        `«\u00a0${WORDS[k][1]} d’un nombre, augmenté de ${b}\u00a0»\u00a0: on multiplie d’abord, $${k}x + ${b}$.`,
        `«\u00a0${WORDS[k][1]} de la somme d’un nombre et de ${b}\u00a0»\u00a0: on ajoute d’abord, $${k}(x + ${b})$.`,
        'La phrase dit l’ordre des calculs\u00a0: les parenthèses le gardent.',
      ],
    };
  return {
    title: `${WORDS[k][1]} d’un nombre, augmenté de ${b}`,
    steps: [
      'On appelle $x$ le nombre inconnu.',
      `${WORDS[k][1]} de ce nombre, c’est $${k} \\times x$, soit $${k}x$.`,
      `Augmenté de ${b}\u00a0: $${k}x + ${b}$.`,
    ],
  };
}
export const UNKNOWN_LETTER = {
  item: '4e.m1.r12',
  name: 'Une lettre pour l’inconnue',
  icon: '🔤',
  labTool: null,
  mistakes: ['coef-swapped', 'order-words', 'triple-times', 'sum-both'],
  forms: { 1: ['write', 'sort'], 2: ['sort', 'write'] },
  make: (rand, level, form, { first = false } = {}) =>
    form === 'sort' ? unknownSort(rand, level) : unknownWrite(rand, level, first),
  example: unknownExample,
  rules: [
    {
      id: 'letter',
      title: 'Une lettre pour un nombre inconnu',
      text: 'On désigne le nombre inconnu par une lettre, par exemple $x$, puis on écrit la phrase avec elle.',
      example: 'Le triple d’un nombre, augmenté de 5\u00a0: $3x + 5$.',
      check: { k: 3, b: 5 },
    },
    {
      id: 'order',
      title: 'L’ordre de la phrase',
      text: 'La phrase dit l’ordre des calculs\u00a0: «\u00a0le triple de la somme d’un nombre et de 5\u00a0» s’écrit $3(x + 5)$.',
      example: 'Le triple d’un nombre, augmenté de 5, est égal à 26\u00a0: $3x + 5 = 26$.',
      check: { k: 3, b: 5, c: 26 },
    },
  ],
  memo: [
    'On appelle $x$ le nombre inconnu.',
    'Le double, le triple d’un nombre\u00a0: $2x$, $3x$.',
    '«\u00a0Le triple d’un nombre, augmenté de 5\u00a0»\u00a0: $3x + 5$\u00a0; «\u00a0le triple de la somme d’un nombre et de 5\u00a0»\u00a0: $3(x + 5)$.',
    '«\u00a0… est égal à 26\u00a0» donne l’équation $3x + 5 = 26$.',
  ],
};

// ───────────────────────── 4e.m1.r13 — résoudre une équation du premier degré (4e) ─────────────────────────
// What « Mettre un problème en équation » stands on from 4e: x + b = c, ax = c and ax + b = c solved by undoing, the
// solution a whole positive number. The unknown is never in both members and nothing needs a bracket developed (the
// lesson's second point, tested).

const eqText = (a, b, c) => `${lin(a, b)} = ${c}`;
function solve1Write(rand, level, first) {
  let a;
  let b;
  let s;
  if (first) [a, b, s] = [1, int(rand, 2, 9), int(rand, 2, 9)];
  else if (level === 1)
    [a, b, s] = pick(rand, [
      [1, int(rand, 2, 30), int(rand, 3, 40)],
      [int(rand, 2, 9), 0, int(rand, 2, 9)],
      [int(rand, 2, 5), int(rand, 1, 9), int(rand, 2, 9)],
    ]);
  else [a, b, s] = [int(rand, 3, 9), int(rand, 5, 40), int(rand, 4, 19)];
  const c = a * s + b;
  return {
    gesture: 'write',
    calc: { op: 'solve1', a, b, c },
    prompt: 'Résous l’équation\u00a0:',
    tokens: [eqText(a, b, c), '⟹', 'x =', S('v', 'solution', String(s).length)],
  };
}
/** Values of x for ax + b = c: the solution, and slips each naming its mistake. */
function solve1Check(rand) {
  const { a, b, s } = drawUntil(
    () => ({ a: int(rand, 2, 5), b: int(rand, 2, 9), s: int(rand, 2, 9) }),
    (o) => {
      const c = o.a * o.s + o.b;
      const slips = [(c + o.b) / o.a, c - o.b - o.a];
      return slips.every((v) => Number.isInteger(v) && v > 0 && v !== o.s) && slips[0] !== slips[1];
    },
  );
  const c = a * s + b;
  const VALUES = { right: [s, null], sign: [(c + b) / a, 'undo-sign'], coef: [c - b - a, 'divide-coef'] };
  return {
    gesture: 'sort',
    eq: { a, b, c },
    prompt: `Chaque valeur de $x$ est-elle solution de l’équation $${eqText(a, b, c)}$\u202f?`,
    bins: bins('Solution', 'Pas solution'),
    cards: cardsOf(rand, [['right', 'sign', 'coef']], (kind, id) =>
      card(id, `$x = ${VALUES[kind][0]}$`, VALUES[kind][1]),
    ),
  };
}
/** One step of a resolution: « ax + b = c donc ax = c − b », « ax = c donc x = c ÷ a » — right or a slip. */
function solve1StepCard(rand, kind, id) {
  const [a, b, s] = drawUntil(
    () => [int(rand, 2, 9), int(rand, 2, 20), int(rand, 2, 12)],
    ([x, , z]) => x * z - x !== z && x !== z,
  );
  const c = a * s + b;
  if (kind === 'sub') return card(id, `$${eqText(a, b, c)}$ donc $${a}x = ${c - b}$`);
  if (kind === 'subTrap') return card(id, `$${eqText(a, b, c)}$ donc $${a}x = ${c + b}$`, 'undo-sign');
  if (kind === 'div') return card(id, `$${a}x = ${a * s}$ donc $x = ${s}$`);
  return card(id, `$${a}x = ${a * s}$ donc $x = ${a * s - a}$`, 'divide-coef');
}
function solve1Sort(rand) {
  return {
    gesture: 'sort',
    prompt: 'Chaque étape de résolution est-elle juste\u202f? Envoie-la dans sa boîte.',
    bins: bins('Étape juste', 'Étape qui change la solution'),
    cards: cardsOf(
      rand,
      [
        ['sub', 'divTrap', 'subTrap'],
        ['div', 'subTrap', 'sub'],
        ['divTrap', 'div', 'subTrap'],
        ['sub', 'div', 'divTrap'],
      ],
      (kind, id) => solve1StepCard(rand, kind, id),
    ),
  };
}
function solve1Example(rand, level, { mistake = null } = {}) {
  const [a, b, s] = [int(rand, 2, 6), int(rand, 3, 12), int(rand, 2, 9)];
  const c = a * s + b;
  const head =
    mistake === 'divide-coef'
      ? `$${a}x$ veut dire $${a} \\times x$\u00a0: pour défaire «\u00a0fois ${a}\u00a0», on divise par ${a}.`
      : mistake === 'undo-order'
        ? 'On défait d’abord l’addition, puis la multiplication.'
        : `Pour défaire «\u00a0+ ${b}\u00a0», on soustrait ${b} aux deux membres.`;
  return {
    title: `Résoudre ${eqText(a, b, c)}`,
    steps: [
      head,
      `$${eqText(a, b, c)}$ donc $${a}x = ${c} - ${b} = ${c - b}$.`,
      `$${a}x = ${c - b}$ donc $x = ${c - b} \\div ${a} = ${s}$.`,
      `La solution est ${s}.`,
    ],
  };
}
export const SIMPLE_EQUATIONS = {
  item: '4e.m1.r13',
  name: 'Résoudre une équation simple',
  icon: '🔓',
  labTool: null,
  mistakes: ['undo-sign', 'divide-coef', 'undo-order'],
  forms: { 1: ['write', 'check'], 2: ['sort', 'write'] },
  make: (rand, level, form, { first = false } = {}) =>
    form === 'check' ? solve1Check(rand) : form === 'sort' ? solve1Sort(rand) : solve1Write(rand, level, first),
  example: solve1Example,
  rules: [
    {
      id: 'undo',
      title: 'Défaire une addition',
      text: 'On peut soustraire un même nombre aux deux membres d’une équation\u00a0: $x + 7 = 19$ donne $x = 19 - 7 = 12$.',
      example: '$x + 7 = 19$, donc $x = 12$.',
      check: { a: 1, b: 7, c: 19, s: 12 },
    },
    {
      id: 'divide',
      title: 'Défaire une multiplication',
      text: 'On peut diviser les deux membres par un même nombre non nul\u00a0: $4x = 28$ donne $x = 28 \\div 4 = 7$.',
      example: '$4x + 3 = 31$, donc $4x = 28$, donc $x = 7$.',
      check: { a: 4, b: 3, c: 31, s: 7 },
    },
  ],
  memo: [
    'On soustrait le même nombre aux deux membres\u00a0: $x + 7 = 19$ donne $x = 12$.',
    'On divise les deux membres par le même nombre\u00a0: $4x = 28$ donne $x = 7$.',
    'D’abord l’addition, puis la multiplication\u00a0: $4x + 3 = 31$, $4x = 28$, $x = 7$.',
  ],
};

// ───────────────────────── 3e.m1.r13 — l’équation du premier degré (3e) ─────────────────────────
// What « Résoudre une équation produit nul » and « Trouver un antécédent par le calcul » stand on from « Mettre un problème
// en équation »: ax + b = cx + d (the unknown in both members), ax = c whose solution is a fraction, a solution that may be
// negative (a sort card: the keypad has no minus). Never a product equal to zero, never « antécédent », « fonction »,
// « image » (the two lessons' keys, tested).

const bothText = (a, b, c, d) => `${lin(a, b)} = ${lin(c, d)}`;
function solve2Write(rand, level, first) {
  const { a, b, c, s } = drawUntil(
    () =>
      first
        ? { a: int(rand, 2, 3), b: int(rand, 1, 5), c: 1, s: int(rand, 2, 6) }
        : level === 1
          ? { a: int(rand, 3, 6), b: int(rand, 1, 9), c: int(rand, 1, 2), s: int(rand, 2, 9) }
          : { a: int(rand, 5, 9), b: int(rand, 1, 20), c: int(rand, 2, 4), s: int(rand, 2, 15) },
    (o) => o.a > o.c && o.s * (o.a - o.c) !== 0,
  );
  const d = (a - c) * s + b;
  return {
    gesture: 'write',
    calc: { op: 'solve2', a, b, c, d },
    prompt: 'Résous l’équation\u00a0:',
    tokens: [bothText(a, b, c, d), '⟹', 'x =', S('v', 'solution', String(s).length)],
  };
}
function solveFracWrite(rand) {
  const [a, c] = drawUntil(
    () => [int(rand, 2, 9), int(rand, 1, 9)],
    ([x, y]) => y % x !== 0 && x !== y,
  );
  return {
    gesture: 'write',
    calc: { op: 'solveFrac', a, c },
    prompt: 'Résous l’équation\u00a0: la solution est une fraction.',
    tokens: [`${a}x = ${c}`, '⟹', 'x =', { frac: [S('n', 'numérateur', 1), S('d', 'dénominateur', 1)] }],
  };
}
const solTex = (n, d = 1) => {
  if (d === 1) return String(n);
  const sign = n < 0 ? '-' : '';
  return `${sign}\\frac{${Math.abs(n)}}{${d}}`;
};
function solve2Card(rand, kind, id) {
  if (kind === 'neg' || kind === 'negTrap') {
    const [b, d] = drawUntil(
      () => [int(rand, 5, 15), int(rand, 1, 9)],
      ([x, y]) => x > y,
    );
    return card(
      id,
      `$x + ${b} = ${d}$ a pour solution $x = ${kind === 'neg' ? d - b : b - d}$`,
      kind === 'neg' ? null : 'sign-lost',
    );
  }
  if (kind === 'frac' || kind === 'fracTrap') {
    const [a, c] = drawUntil(
      () => [int(rand, 2, 9), int(rand, 1, 9)],
      ([x, y]) => y % x !== 0 && x % y !== 0,
    );
    return card(
      id,
      `$${a}x = ${c}$ a pour solution $x = ${kind === 'frac' ? solTex(c, a) : solTex(a, c)}$`,
      kind === 'frac' ? null : 'quotient-flipped',
    );
  }
  const [a, b, c, s] = [int(rand, 3, 7), int(rand, 1, 9), int(rand, 1, 2), int(rand, 2, 9)];
  const d = (a - c) * s + b;
  // the x moved with the wrong sign: (a + c)x = d − b, written as it comes (a fraction, never the solution)
  return card(
    id,
    `$${bothText(a, b, c, d)}$ a pour solution $x = ${kind === 'both' ? s : solTex(d - b, a + c)}$`,
    kind === 'both' ? null : 'move-sign',
  );
}
function solve2Sort(rand) {
  return {
    gesture: 'sort',
    prompt: 'Chaque solution est-elle juste\u202f? Envoie-la dans sa boîte.',
    bins: bins('Solution juste', 'Pas la solution'),
    cards: cardsOf(
      rand,
      [
        ['neg', 'fracTrap', 'bothTrap'],
        ['both', 'negTrap', 'frac'],
        ['frac', 'bothTrap', 'negTrap'],
        ['negTrap', 'neg', 'both'],
      ],
      (kind, id) => solve2Card(rand, kind, id),
    ),
  };
}
function solve2Example(rand, level, { mistake = null } = {}) {
  if (mistake === 'quotient-flipped') {
    const [a, c] = drawUntil(
      () => [int(rand, 2, 9), int(rand, 1, 9)],
      ([x, y]) => y % x !== 0,
    );
    return {
      title: `Résoudre ${a}x = ${c}`,
      steps: [
        `On divise les deux membres par ${a}, le nombre devant $x$.`,
        `$${a}x = ${c}$ donc $x = ${c} \\div ${a}$.`,
        `Donc $x = \\frac{${c}}{${a}}$.`,
      ],
    };
  }
  if (mistake === 'sign-lost') {
    const [b, d] = drawUntil(
      () => [int(rand, 5, 15), int(rand, 1, 9)],
      ([x, y]) => x > y,
    );
    return {
      title: `Résoudre x + ${b} = ${d}`,
      steps: [
        `On soustrait ${b} aux deux membres.`,
        `$x + ${b} = ${d}$ donc $x = ${d} - ${b}$.`,
        `${d} est plus petit que ${b}\u00a0: $x = ${d - b}$, un nombre négatif.`,
      ],
    };
  }
  const [a, b, c, s] = [int(rand, 4, 8), int(rand, 1, 9), int(rand, 1, 3), int(rand, 2, 9)];
  const d = (a - c) * s + b;
  return {
    title: `Résoudre ${bothText(a, b, c, d)}`,
    steps: [
      `On retire $${lin(c, 0)}$ aux deux membres\u00a0: $${a}x - ${lin(c, 0)} = ${lin(a - c, 0)}$.`,
      `$${bothText(a, b, c, d)}$ donc $${lin(a - c, b)} = ${d}$.`,
      `$${lin(a - c, b)} = ${d}$ donc $${lin(a - c, 0)} = ${d - b}$.`,
      `$${lin(a - c, 0)} = ${d - b}$ donc $x = ${s}$.`,
    ],
  };
}
export const FIRST_DEGREE = {
  item: '3e.m1.r13',
  name: 'L’inconnue dans les deux membres',
  icon: '🎯',
  // its home lesson, « Mettre un problème en équation », has no instrument in « Mon labo » yet
  labTool: null,
  mistakes: ['move-sign', 'undo-sign', 'quotient-flipped', 'sign-lost'],
  forms: { 1: ['both', 'fraction'], 2: ['sort', 'both'] },
  make: (rand, level, form, { first = false } = {}) =>
    form === 'sort' ? solve2Sort(rand) : form === 'fraction' ? solveFracWrite(rand) : solve2Write(rand, level, first),
  example: solve2Example,
  rules: [
    {
      id: 'both',
      title: 'L’inconnue dans les deux membres',
      text: 'On retire le même nombre de $x$ aux deux membres pour n’en garder que d’un côté, puis on défait l’addition et la multiplication.',
      example: '$5x + 3 = 2x + 18$ donne $3x + 3 = 18$, puis $3x = 15$, puis $x = 5$.',
      check: { a: 5, b: 3, c: 2, d: 18, s: 5 },
    },
    {
      id: 'fraction',
      title: 'Une solution qui n’est pas entière',
      text: 'La solution de $ax = c$ est $\\frac{c}{a}$\u00a0: elle peut être une fraction, ou un nombre négatif.',
      example: '$7x = 3$ donne $x = \\frac{3}{7}$\u00a0; $x + 9 = 4$ donne $x = -5$.',
      check: { a: 7, c: 3 },
    },
  ],
  memo: [
    'On retire le même nombre de $x$ aux deux membres\u00a0: $5x + 3 = 2x + 18$ donne $3x + 3 = 18$.',
    'Puis on défait\u00a0: $3x = 15$, donc $x = 5$.',
    '$7x = 3$ donne $x = \\frac{3}{7}$\u00a0: on divise par le nombre devant $x$.',
    'Une solution peut être négative\u00a0: $x + 9 = 4$ donne $x = -5$.',
  ],
};
