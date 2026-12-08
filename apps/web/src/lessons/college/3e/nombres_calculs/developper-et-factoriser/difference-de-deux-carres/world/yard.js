/**
 * Lesson 3 of « Développer et factoriser » (3e) — « Factoriser une différence de deux carrés », played in the flat world
 * « Le chantier des dalles » (`slab-yard`). Ported from the prototype `docs/reports/mockups/chantier/l3.js`: the steps,
 * their numbers and their French sentences are the prototype's; every number the student reads or must find is
 * COMPUTED here from the expression it belongs to (`world/yard.test.js` checks it). The lesson's own rounds and
 * drawings are in `rounds.js`.
 * Learning points: P1 expand (a + b)(a − b) and recognise a² − b²; P2 recognise a² − b² and name a and b;
 * P3 factorise a² − b²; P4 expand and factorise with (a + b)² and (a − b)² (beyond the programme).
 * Situation: a SQUARE terrace of side a with a square pond of side b in its corner; the slabs arrive on rectangular
 * pallets — can what is left around the pond make ONE rectangle?
 * ADDED to the prototype: the written round of key 2 « 36x² − 121 = ([6]x)² − [11]² » (P2 had no written answer).
 */
import {
  poly,
  side,
  expand,
  signedTerm,
  canceller,
  corner,
  namer,
  order,
  terraceTest,
  story,
  quiz,
  arcade,
  forge,
  written,
  brevet,
  fiche,
} from '../../../../../../common/gameworld/slabYard';
import { K, nat, opp, developed, factored, named } from './evidence';
import { art, productTest, testDiff, testSquare, sorter, FORGE1_A, FORGE3_A } from './rounds';

const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const shuffle = (a) =>
  a
    .map((v) => [Math.random(), v])
    .sort((p, q) => p[0] - q[0])
    .map((p) => p[1]);
const SIGNS = ['+', '−'];
/** One term k·Π(a·x + b) as the `poly` claim and `expand` read it. */
const T = (k, ...f) => ({ k, f });
/** (a·x + b)(c·x + d) expanded: [c2, c1, c0]. */
const product = (f1, f2) => expand([T(1, f1, f2)]);
/** « (x + 3)(x − 3) » — the pair of a sum and a difference. */
const pair = (a) => `(${side(a)})(${side(-a)})`;

// —— key 1: the cancellers and the written developments ——
const K1_CANCEL = [
  [3, -3],
  [-5, 5],
  [1, -1],
];
/** The bet: the strips left by (x + 3)(x − 3). */
export const K1_BET = K1_CANCEL[0][0] + K1_CANCEL[0][1];
/** (x + 7)(x − 7), written. */
const W1_A = 7;
const W1_TERMS = [T(1, [1, W1_A], [1, -W1_A])];
const [, , W1_C0] = expand(W1_TERMS);
/** (2x + 3)(2x − 3), written. */
const W2_TERMS = [T(1, [2, 3], [2, -3])];
const [W2_C2, , W2_C0] = expand(W2_TERMS);

// —— key 2: naming a and b, factorising ——
/** ADDED: 36x² − 121 = (6x)² − 11² — the written answer that proves P2 (numbers used nowhere else). */
const N_A = 6;
const N_B = 11;
const N_POLY = [N_A * N_A, 0, -N_B * N_B];
/** x² − 64 = (x + 8)(x − 8). */
const F1_B = 8;
const F1_POLY = [1, 0, -F1_B * F1_B];
/** 9x² − 25 = (3x + 5)(3x − 5). */
const F2_A = 3;
const F2_B = 5;
const F2_POLY = [F2_A * F2_A, 0, -F2_B * F2_B];

// —— key 3: the squares ——
const K3_ORDER = 3; // the terrace (x + 3)², ordered
/** (x + 5)², (x − 4)², x² + 6x + 9 = (x + 3)². */
const S1_A = 5;
const S1 = product([1, S1_A], [1, S1_A]);
const S2_A = 4;
const S2 = product([1, -S2_A], [1, -S2_A]);
const S3_A = 3;
const S3 = product([1, S3_A], [1, S3_A]);

// —— the brevet: E = (2x + 3)² − 16 ——
const E_TERMS = [T(1, [2, 3], [2, 3]), T(-16)];
export const E = expand(E_TERMS); // [4, 12, −7]
const E_B = 4; // 16 = 4²
/** E = (2x + 3 + 4)(2x + 3 − 4) = (2x + 7)(2x − 1). */
export const E_F = [3 + E_B, 3 - E_B];
const valueOfE = (x) => E[0] * x * x + E[1] * x + E[2];
const E_AT = [0, 1];

const nSq = (n) => `${n}²`;

export const WRITTEN = {
  produit: {
    intro: 'Sans dalles, comme sur ta copie.',
    prompt: 'Développe.',
    template: [`${pair(W1_A)} = x² − `, { a: -W1_C0 }],
    help: `Les bandes s’annulent ; il reste ${W1_A} × ${W1_A} dalles à retirer.`,
    bravo: `${poly(1, 0, W1_C0)} : un carré moins un carré.`,
    evidence: developed(K.produit, W1_TERMS, ([c0]) => [1, 0, opp(c0)]),
  },
  produit2: {
    intro: 'Ici a = 2x : son carré aussi compte.',
    prompt: 'Développe.',
    template: ['(2x + 3)(2x − 3) = ', { a: W2_C2 }, 'x² − ', { a: -W2_C0 }],
    help: `(2x)² = 2x × 2x = ${W2_C2}x², et 3² = ${-W2_C0}.`,
    bravo: `${poly(W2_C2, 0, W2_C0)} = (2x)² − 3².`,
    evidence: developed(K.produit, W2_TERMS, ([c2, c0]) => [c2, 0, opp(c0)]),
  },
  nommer: {
    intro: 'Par écrit : le côté de chaque carré, pas son aire.',
    prompt: 'Écris cette expression comme une différence de deux carrés.',
    template: [`${poly(...N_POLY)} = (`, { a: N_A }, 'x)² − ', { a: N_B }, '²'],
    help: `${N_A * N_A}x² = ${N_A}x × ${N_A}x et ${N_B * N_B} = ${N_B} × ${N_B}.`,
    bravo: `${poly(...N_POLY)} = (${N_A}x)² − ${nSq(N_B)} : a = ${N_A}x et b = ${N_B}.`,
    evidence: named(K.factoriser, N_POLY),
  },
  factoriser: {
    intro: 'Par écrit : a = x, et b ?',
    prompt: 'Factorise.',
    template: [`${poly(...F1_POLY)} = (x + `, { a: F1_B }, ')(x − ', { a: F1_B }, ')'],
    help: `${-F1_POLY[2]} = ${F1_B} × ${F1_B} : b = ${F1_B}, pas ${-F1_POLY[2] / 2}.`,
    bravo: `${poly(...F1_POLY)} = ${pair(F1_B)}.`,
    evidence: factored(
      K.factoriser,
      ([p, q]) => [
        [1, nat(p)],
        [1, opp(nat(q))],
      ],
      F1_POLY,
    ),
  },
  factoriser2: {
    intro: `Deux côtés à trouver : celui de ${F2_POLY[0]}x² et celui de ${-F2_POLY[2]}.`,
    prompt: 'Factorise.',
    template: [
      `${poly(...F2_POLY)} = (`,
      { a: F2_A },
      'x + ',
      { a: F2_B },
      ')(',
      { a: F2_A },
      'x − ',
      { a: F2_B },
      ')',
    ],
    help: `${F2_POLY[0]}x² = ${F2_A}x × ${F2_A}x et ${-F2_POLY[2]} = ${F2_B} × ${F2_B}.`,
    bravo: `${poly(...F2_POLY)} = (${F2_A}x + ${F2_B})(${F2_A}x − ${F2_B}).`,
    evidence: factored(
      K.factoriser,
      ([a1, b1, a2, b2]) => [
        [nat(a1), nat(b1)],
        [nat(a2), opp(nat(b2))],
      ],
      F2_POLY,
    ),
  },
  carre: {
    intro: 'Par écrit : a² + 2ab + b².',
    prompt: 'Développe.',
    template: [`(${side(S1_A)})² = x² + `, { a: S1[1] }, 'x + ', { a: S1[2] }],
    help: `2 × x × ${S1_A} = ${S1[1]}x, et ${S1_A}² = ${S1[2]}.`,
    bravo: `${poly(...S1)} : deux bandes de ${S1_A}, et ${S1[2]} dalles.`,
    evidence: developed(K.carres, [T(1, [1, S1_A], [1, S1_A])], ([c1, c0]) => [1, c1, c0]),
  },
  carre2: {
    intro: 'Avec un moins : a² − 2ab + b².',
    prompt: 'Développe.',
    template: [`(${side(-S2_A)})² = x² − `, { a: -S2[1] }, 'x + ', { a: S2[2] }],
    help: `2 × x × ${S2_A} = ${-S2[1]}x à retirer ; (−${S2_A})² = + ${S2[2]}.`,
    bravo: `${poly(...S2)} : le dernier terme est à poser.`,
    evidence: developed(K.carres, [T(1, [1, -S2_A], [1, -S2_A])], ([c1, c0]) => [1, opp(c1), c0]),
  },
  carre3: {
    intro: 'À l’envers : retrouve le carré.',
    prompt: 'Factorise.',
    template: [`${poly(...S3)} = (x + `, { a: S3_A }, ')²'],
    help: `${S3[2]} = ${S3_A}², et 2 × x × ${S3_A} = ${S3[1]}x.`,
    bravo: `${poly(...S3)} = (${side(S3_A)})² : une terrasse carrée.`,
    evidence: factored(
      K.carres,
      ([a]) => [
        [1, a],
        [1, a],
      ],
      S3,
    ),
  },
};

export const BREVET = {
  title: 'Une expression, deux formes',
  statement: 'On donne <b>E = (2x + 3)² − 16</b>.',
  parts: [
    {
      q: 'Développe et réduis E.',
      template: [
        'E = ',
        { a: E[0] },
        'x² + ',
        { a: E[1] },
        'x ',
        { a: E[2] < 0 ? '−' : '+', o: SIGNS },
        ' ',
        { a: Math.abs(E[2]) },
      ],
      help: `(2x + 3)² = ${poly(...product([2, 3], [2, 3]))}, puis 9 − 16 = ${poly(0, 0, 9 - 16)}.`,
      ok: `E = ${poly(...E)}`,
      evidence: developed(K.carres, E_TERMS, ([c2, c1, s, c0]) => [c2, c1, signedTerm(s, c0)]),
    },
    {
      q: `Factorise E : 16 = ${E_B}², c’est une différence de deux carrés.`,
      template: [
        'E = (2x + ',
        { a: E_F[0] },
        ')(2x ',
        { a: E_F[1] < 0 ? '−' : '+', o: SIGNS },
        ' ',
        { a: Math.abs(E_F[1]) },
        ')',
      ],
      help: `a = 2x + 3, b = ${E_B} : (2x + 3 + ${E_B})(2x + 3 − ${E_B}).`,
      ok: `E = (2x + ${E_F[0]})(${poly(0, 2, E_F[1])})`,
      evidence: factored(
        K.factoriser,
        ([p, s, q]) => [
          [2, nat(p)],
          [2, signedTerm(s, q)],
        ],
        E,
      ),
    },
    {
      q: `Calcule E pour x = ${E_AT[0]} avec les deux formes.`,
      template: [
        `4 × 0² + 12 × 0 − 7 = `,
        { a: valueOfE(E_AT[0]) },
        '   (2 × 0 + 7)(2 × 0 − 1) = ',
        { a: (2 * E_AT[0] + E_F[0]) * (2 * E_AT[0] + E_F[1]) },
      ],
      help: `${E_F[0]} × (${poly(0, 0, E_F[1])}) = ${poly(0, 0, valueOfE(0))} : les deux formes donnent la même valeur.`,
      ok: `${poly(0, 0, valueOfE(0))} des deux côtés : les formes sont d’accord`,
    },
    {
      q: `Calcule E pour x = ${E_AT[1]}.`,
      template: ['E = ', { a: valueOfE(E_AT[1]) }],
      help: `Avec la forme factorisée : (2 + ${E_F[0]})(2 − ${-E_F[1]}) = ${2 + E_F[0]} × ${2 + E_F[1]}.`,
      ok: `(2 + ${E_F[0]})(2 − ${-E_F[1]}) = ${(2 + E_F[0]) * (2 + E_F[1])}`,
    },
  ],
};

// —— the sprint: three families of bare calculations, taken from the lesson's own computations ——
const three = (ans, ds) => ({ o: [ans, ...shuffle([...new Set(ds.filter((d) => d !== ans))]).slice(0, 2)], a: 0 });
export function gen() {
  const fam = rnd(0, 2);
  if (fam === 0) {
    const a = rnd(1, 9);
    if (Math.random() < 0.3)
      return {
        q: `(2x + ${a})(2x − ${a})`,
        ...three(poly(4, 0, -a * a), [poly(2, 0, -a * a), poly(4, 0, a * a), poly(4, 0, -2 * a)]),
      };
    return {
      q: `(x + ${a})(x − ${a})`,
      ...three(poly(1, 0, -a * a), [poly(1, 0, a * a), poly(1, 0, -2 * a), poly(1, -2 * a, a * a)]),
    };
  }
  if (fam === 1) {
    const n = rnd(2, 9);
    return {
      q: poly(1, 0, -n * n),
      ...three(`(x + ${n})(x − ${n})`, [`(x − ${n})²`, `(x + ${n * n})(x − ${n * n})`, `(x + ${n})²`]),
    };
  }
  const a = rnd(1, 9),
    s = Math.random() < 0.5 ? 1 : -1;
  return {
    q: `(${side(s * a)})²`,
    ...three(poly(1, 2 * s * a, a * a), [
      poly(1, 0, a * a),
      poly(1, s * a, a * a),
      poly(1, 0, s * a * a),
      poly(1, 2 * s * a, s * a * a),
    ]),
  };
}

/** The warm-up: what the lesson stands on (its answers are checked by `yard.test.js`). */
const QUESTIONS = [
  { q: '7²', o: ['49', '14', '72'], a: 0, why: '7² = 7 × 7, pas 7 × 2.' },
  {
    q: 'Le côté d’un carré d’aire 49',
    o: ['7', '24,5', '49'],
    a: 0,
    why: 'Quel nombre, multiplié par lui-même, donne 49 ?',
  },
  { q: '(2x)²', o: ['4x²', '2x²', '4x'], a: 0, why: '(2x)² = 2x × 2x : le 2 aussi est au carré.' },
  { q: '(−3)²', o: ['9', '−9', '−6'], a: 0, why: '(−3) × (−3) : moins par moins donne plus.' },
  { q: 'x × x', o: ['x²', '2x', 'x'], a: 0, why: 'x fois lui-même : c’est x au carré.' },
  {
    q: '(x + 2)(x + 5)',
    o: ['x² + 7x + 10', 'x² + 10', 'x² + 7x + 7'],
    a: 0,
    why: 'Chaque terme multiplie chaque terme : x², 5x, 2x et 10.',
  },
];
// after a wrong pallet the yard says what is wrong with HIS choice, one sentence per answer (`null`: the right
// one) — never the right answer (owner, 2026-12-02)
const NO = [
  [
    null,
    '14, c’est 7 × 2 : un carré multiplie le nombre par lui-même.',
    'Tu as écrit le 7 puis le 2 : un carré est un produit.',
  ],
  [
    null,
    '24,5 est la moitié de 49 : on cherche le nombre qui, multiplié par lui-même, donne 49.',
    '49 est l’aire : un côté de 49 donnerait une aire bien plus grande.',
  ],
  [
    null,
    'Dans ton choix, seul x est au carré : le 2 est aussi dans la parenthèse.',
    'Dans ton choix, seul le 2 est au carré : x est aussi dans la parenthèse.',
  ],
  [
    null,
    'Un carré n’est jamais négatif : regarde le signe de « moins par moins ».',
    '−6, c’est (−3) × 2 : un carré multiplie le nombre par lui-même.',
  ],
  [null, '2x, c’est x + x : ici on multiplie.', 'x fois x ne redonne pas x : essaie avec x = 3.'],
  [
    null,
    'Il manque les deux produits croisés : x par 5 et 2 par x.',
    'Le dernier terme est un produit, 2 × 5 : dans ton choix il est une somme.',
  ],
];
/**
 * WHAT THE WARM-UP MEASURES (what this lesson rests on) — for its report: the idea in one sentence and an example,
 * other questions on the same idea (one is asked after a miss), and the lesson it comes from.
 */
export const SKILLS = {
  carre: {
    name: 'Le carré d’un nombre',
    recall: 'Le carré d’un nombre est ce nombre multiplié par lui-même. Un carré n’est jamais négatif.',
    ex: '6² = 6 × 6 = 36 ; (−5)² = 25.',
    lesson: { title: 'Puissances (4e)', path: '/courses/college/4e/nombres_calculs/puissances-4e' },
    more: [
      { q: '9²', o: ['81', '18', '92'], a: 0, why: '9² = 9 × 9.' },
      { q: '(−4)²', o: ['16', '−16', '−8'], a: 0, why: '(−4) × (−4) : moins par moins donne plus.' },
      { q: 'Le côté d’un carré d’aire 36', o: ['6', '18', '36'], a: 0, why: '6 × 6 = 36.' },
    ],
  },
  lettre: {
    name: 'Le carré avec une lettre',
    recall: 'x × x s’écrit x². Dans (3x)², le 3 et le x sont tous les deux au carré.',
    ex: '(3x)² = 3x × 3x = 9x².',
    lesson: { title: 'Calcul littéral (4e)', path: '/courses/college/4e/nombres_calculs/calcul-litteral-4e' },
    more: [
      { q: '(3x)²', o: ['9x²', '3x²', '6x'], a: 0, why: '3x × 3x : le 3 aussi est au carré.' },
      { q: '(5x)²', o: ['25x²', '5x²', '10x'], a: 0, why: '5x × 5x : le 5 aussi est au carré.' },
      { q: '2x × 2x', o: ['4x²', '4x', '2x²'], a: 0, why: '2 × 2 = 4 et x × x = x².' },
    ],
  },
  double: {
    name: 'La double distributivité',
    recall: 'Chaque terme de la première somme multiplie chaque terme de la seconde.',
    ex: '(x + 1)(x + 4) = x² + 4x + x + 4 = x² + 5x + 4.',
    lesson: {
      title: 'Développer un produit de deux sommes',
      path: '/courses/college/3e/nombres_calculs/double-distributivite',
    },
    more: [
      { q: '(x + 1)(x + 3)', o: ['x² + 4x + 3', 'x² + 3', 'x² + 4x + 4'], a: 0, why: 'x², 3x, x et 3.' },
      { q: '(x + 2)(x + 4)', o: ['x² + 6x + 8', 'x² + 8', 'x² + 6x + 6'], a: 0, why: 'x², 4x, 2x et 8.' },
      { q: '(x + 3)(x + 3)', o: ['x² + 6x + 9', 'x² + 9', 'x² + 6x + 6'], a: 0, why: 'x², 3x, 3x et 9.' },
    ],
  },
};
// the idea behind each question, in the order of the questions
const SKILL_OF = ['carre', 'carre', 'lettre', 'carre', 'lettre', 'double'];
export const QUIZ = QUESTIONS.map((it, k) => ({ ...it, skill: SKILL_OF[k], no: NO[k] }));

/** The two namer rounds of key 2: the expression, its two areas, the two sides, the chips. */
export const NAMERS = [
  {
    expr: 'x² − 9',
    t1: 'x²',
    t2: '9',
    A: 'x',
    B: '3',
    chips: ['x²', '3', '9', 'x', '4,5', '81'],
    result: '(x + 3)(x − 3)',
    intro: 'x² − 9 : glisse le côté de chaque carré, pas son aire.',
  },
  {
    expr: '4x² − 49',
    t1: '4x²',
    t2: '49',
    A: '2x',
    B: '7',
    chips: ['4x', '7', '49', '2x', 'x', '24,5'],
    result: '(2x + 7)(2x − 7)',
    intro: '4x² − 49 : quel côté donne 4x² ? Et 49 ?',
  },
];

/** The fiche's rules and the brevet's worked example. */
export const FICHE = {
  rules: [
    { rule: '$(a + b)(a - b) = a^2 - b^2$', name: 'somme × différence', ex: `${pair(W1_A)} = ${poly(1, 0, W1_C0)}` },
    {
      rule: '$a^2 - b^2 = (a + b)(a - b)$',
      name: 'factoriser a² − b²',
      ex: '4x² − 49 = (2x + 7)(2x − 7)',
    },
    {
      rule: '$(a + b)^2 = a^2 + 2ab + b^2$',
      name: 'carré d’une somme',
      ex: `(${side(3)})² = ${poly(...product([1, 3], [1, 3]))}`,
    },
    {
      rule: '$(a - b)^2 = a^2 - 2ab + b^2$',
      name: 'carré d’une différence',
      ex: `${poly(...product([2, -3], [2, -3]))} = (2x − 3)²`,
    },
  ],
  example: [
    `E = (2x + 3)² − 16 = (2x + 3)² − ${E_B}²`,
    `= (2x + 3 + ${E_B})(2x + 3 − ${E_B})`,
    `= (2x + ${E_F[0]})(${poly(0, 2, E_F[1])})`,
  ],
  traps: [
    '(a + b)² n’est pas a² + b² : il manque les deux rectangles 2ab.',
    'a² − b² n’est pas (a − b)² : (a − b)² = a² − 2ab + b².',
    'Le côté, pas l’aire : dans 4x² − 49, a = 2x et b = 7.',
  ],
  words: [
    ['factoriser', 'transformer une somme en produit'],
    ['développer', 'transformer un produit en somme'],
    ['carré', 'a² = a × a ; le côté d’un carré d’aire 49 est 7'],
    ['identité', 'une égalité vraie pour toutes les valeurs des lettres'],
  ],
};

export const YARD = {
  title: 'Factoriser une différence de deux carrés',
  tagline: 'et les carrés d’une somme, d’une différence',
  world: 'Le chantier des dalles',
  hello:
    'Une cliente veut une terrasse carrée avec un bassin dans un coin. Et nos palettes sont rectangulaires… Clique la première étape.',
  goals: [
    'développer (a + b)(a − b) et reconnaître a² − b²',
    'reconnaître une différence de deux carrés et nommer a et b',
    'factoriser x² − 64 ou 4x² − 49',
    'développer et factoriser avec (a + b)² et (a − b)²',
  ],
  next: {
    title: 'Prouver avec des lettres',
    path: '/courses/college/3e/nombres_calculs/prouver-avec-le-calcul-litteral',
  },
  steps: [
    {
      id: 'warm',
      name: 'Échauffement',
      icon: '⚡',
      module: 0,
      gesture: 'toucher',
      text: 'Six calculs rapides : des carrés, des côtés, et la double distributivité de la leçon 2.',
      bravo: 'Carrés et côtés sont prêts. La suite : des terrasses carrées.',
      rounds: [
        () =>
          quiz({
            intro: 'Six calculs éclair : on va parler de carrés tout le temps.',
            items: QUIZ,
            skills: SKILLS,
          }),
      ],
    },
    {
      id: 'story',
      name: 'La terrasse',
      icon: '💬',
      auto: true,
      text: 'Une cliente, une terrasse carrée, un bassin… et des palettes.',
      rounds: [
        () =>
          story([
            {
              art: art.terrace,
              who: 'LA CLIENTE',
              say: 'Je veux une terrasse CARRÉE de côté a, avec un bassin carré de côté b dans un coin.',
              zero: 'Terrasse : a × a = a². Bassin : b × b = b².',
              chest: 'a²',
              line: 'la terrasse : a²     le bassin : b²',
            },
            {
              art: art.pallets,
              who: 'ZÉRO',
              say: 'Nos dalles arrivent sur des palettes rectangulaires. Une palette, c’est longueur × largeur.',
              zero: 'Un rectangle, c’est un produit.',
              chest: '▭',
              line: 'une palette : longueur × largeur',
            },
            {
              art: art.question,
              who: 'ZÉRO',
              say: 'Autour du bassin, il reste a² − b². Peut-on en faire UN seul rectangle, une seule palette ?',
              zero: 'Si oui, a² − b² s’écrit comme un produit.',
              line: 'a² − b² = ? × ?',
            },
          ]),
      ],
    },
    {
      id: 'k1',
      name: '(a + b)(a − b)',
      icon: '🗝',
      module: 1,
      gesture: 'glisser · valider · écrire sa règle',
      key: {
        id: K.produit,
        name: 'la clé du produit somme × différence',
        rule: '$(a + b)(a - b) = a^2 - b^2$',
        // the class board's naming card and copybook: the knowledge sheet's example and its hook (`knowledge.js`)
        math: ['(x + 5)(x - 5) = x^2 - 25'],
        notes: ['Les deux produits croisés s’annulent.'],
      },
      // stated after the step, in the lesson window: what he has just lived
      lesson: {
        blocks: [
          [
            'Propriété',
            'Le produit d’une somme par la différence des deux mêmes termes est la différence de leurs carrés : $(a + b)(a - b) = a^2 - b^2$.',
          ],
          ['Attention', 'Les deux produits croisés, $-ab$ et $+ab$, s’annulent : il ne reste que deux termes.'],
        ],
        example: '$(x + 3)(x - 3) = x^2 - 3x + 3x - 9 = x^2 - 9$.',
      },
      text: 'Une bande à poser et une bande à retirer s’annulent : glisse l’une sur l’autre. Quand tout est réduit, valide.',
      bet: {
        q: `${pair(K1_CANCEL[0][0])} : combien de bandes x restera-t-il ?`,
        o: [String(2 * K1_CANCEL[0][0]), String(K1_BET), String(K1_CANCEL[0][0])],
        a: 1,
      },
      rounds: [
        () =>
          canceller(
            K1_CANCEL[0][0],
            K1_CANCEL[0][1],
            'Un côté x + 3, l’autre x − 3. Développe, puis annule ce qui s’annule.',
          ),
        () =>
          canceller(
            K1_CANCEL[1][0],
            K1_CANCEL[1][1],
            '(x − 5)(x + 5) : le moins passe devant. Ça change quelque chose ?',
          ),
        () => canceller(K1_CANCEL[2][0], K1_CANCEL[2][1], '(x + 1)(x − 1) : le plus petit cas. Que reste-t-il ?'),
        () =>
          forge({
            intro: `Trois fois, les bandes ont disparu. Écris TA règle : je la teste sur ${pair(FORGE1_A)}.`,
            evidence: {
              head: ['le produit', 'réduit'],
              rows: K1_CANCEL.map(([a, b]) => [`(${side(a)})(${side(b)})`, poly(...product([1, a], [1, b]))]),
            },
            sentence: ['(x + a)(x − a) = x² ', { id: 'r', o: ['− a²', '+ a²', '− 2a', '− a'], a: '− a²' }],
            idle: () => productTest(null),
            lineText: '(x + a)(x − a) = ?',
            test: testDiff,
            seal: { name: 'la différence de deux carrés', rule: '$(a + b)(a - b) = a^2 - b^2$' },
          }),
        () => written(WRITTEN.produit),
        () => written(WRITTEN.produit2),
      ],
    },
    {
      id: 'k2',
      name: 'Factoriser a² − b²',
      icon: '🗝',
      module: 2,
      gesture: 'couper · tourner · trier · glisser',
      key: {
        id: K.factoriser,
        name: 'la clé de la factorisation',
        rule: '$a^2 - b^2 = (a + b)(a - b)$',
        math: ['4x^2 - 49 = (2x + 7)(2x - 7)'],
        notes: ['Deux carrés, un − entre eux : un produit.'],
      },
      // stated after the step, in the lesson window: what he has just lived
      lesson: {
        blocks: [
          [
            'Méthode',
            'Pour factoriser une différence de deux carrés, on cherche de quoi chaque terme est le carré : $a^2 - b^2 = (a + b)(a - b)$.',
          ],
          ['Vocabulaire', '*Factoriser*, c’est transformer une somme en produit.'],
        ],
        example: '$x^2 - 25 = x^2 - 5^2 = (x + 5)(x - 5)$, et $4x^2 - 9 = (2x)^2 - 3^2 = (2x + 3)(2x - 3)$.',
      },
      text: 'Le bassin est creusé. Coupe ce qui reste, tourne le morceau, et fais UN rectangle : une seule palette.',
      bet: { q: 'Un carré troué d’un carré dans son coin : peut-on en faire UN rectangle ?', o: ['oui', 'non'], a: 0 },
      rounds: [
        () => corner('Il reste a² − b² autour du bassin. Coupe, tourne, déplace : fais UN rectangle.'),
        () => sorter('Toutes les commandes ne sont pas des carrés troués. Lesquelles sont un carré MOINS un carré ?'),
        () => namer(NAMERS[0]),
        () => namer(NAMERS[1]),
        () => written(WRITTEN.nommer),
        () => written(WRITTEN.factoriser),
        () => written(WRITTEN.factoriser2),
      ],
    },
    {
      id: 'k3',
      name: 'Le carré d’une somme',
      icon: '🗝',
      module: 3,
      gesture: 'commander · glisser · écrire sa règle',
      key: {
        id: K.carres,
        name: 'la clé des carrés',
        rule: '$(a + b)^2 = a^2 + 2ab + b^2$\n$(a - b)^2 = a^2 - 2ab + b^2$',
        math: ['(x + 3)^2 = x^2 + 6x + 9', '(x - 5)^2 = x^2 - 10x + 25'],
        notes: ['Deux carrés et un double produit.', 'Le double produit prend le signe −.'],
      },
      // stated after the step, in the lesson window: what he has just lived
      lesson: {
        blocks: [
          ['Propriété', '$(a + b)^2 = a^2 + 2ab + b^2$ et $(a - b)^2 = a^2 - 2ab + b^2$.'],
          ['Attention', 'Le carré d’une somme n’est pas la somme des carrés : il y a aussi le double produit $2ab$.'],
        ],
        example: '$(x + 3)^2 = x^2 + 6x + 9$ et $(x - 3)^2 = x^2 - 6x + 9$.',
      },
      text: 'Une terrasse carrée sans bassin, de côté x + 3. Commande ses dalles, puis développe (x − 3)².',
      bet: {
        q: `(${side(K3_ORDER)})² = ?`,
        o: [
          poly(1, 0, K3_ORDER * K3_ORDER),
          poly(...product([1, K3_ORDER], [1, K3_ORDER])),
          poly(1, K3_ORDER, K3_ORDER * K3_ORDER),
        ],
        a: 1,
      },
      rounds: [
        () =>
          order(
            K3_ORDER,
            K3_ORDER,
            'Terrasse carrée de côté x + 3. On entend « (x + 3)² = x² + 9 »… Commande, et le plateau dira.',
          ),
        () =>
          canceller(-K3_ORDER, -K3_ORDER, '(x − 3)² = (x − 3)(x − 3). Cette fois, y a-t-il quelque chose à annuler ?'),
        () =>
          forge({
            intro: `Écris TA règle du carré d’une somme. Je commande avec elle la terrasse (${side(FORGE3_A)})².`,
            evidence: {
              head: ['le carré', 'développé'],
              rows: [K3_ORDER, -K3_ORDER].map((a) => [`(${side(a)})²`, poly(...product([1, a], [1, a]))]),
            },
            sentence: [
              '(x + a)² = x² + ',
              { id: 'b', o: ['2a', 'a', 'a²'], a: '2a' },
              'x + ',
              { id: 'c', o: ['a²', '2a', 'a'], a: 'a²' },
            ],
            idle: () => terraceTest(FORGE3_A, FORGE3_A, [0, 0, 0]),
            lineText: '(x + a)² = ?',
            test: testSquare,
            seal: { name: 'le carré d’une somme', rule: '$(a + b)^2 = a^2 + 2ab + b^2$' },
          }),
        () => written(WRITTEN.carre),
        () => written(WRITTEN.carre2),
        () => written(WRITTEN.carre3),
      ],
    },
    {
      id: 'sprint',
      name: 'La course de Zéro',
      icon: '🏁',
      gesture: 'toucher vite',
      text: 'Soixante secondes. Un calcul, trois réponses, tu touches la bonne.',
      bravo: 'Somme × différence, carrés : tu les reconnais au premier coup d’œil.',
      rounds: [
        () =>
          arcade({
            intro: 'À toi de me piloter ! Flèches pour courir, espace pour sauter : pose-moi sur la bonne réponse.',
            gen,
            goals: [5, 8, 11],
          }),
      ],
    },
    {
      id: 'brevet',
      name: 'Défi brevet',
      icon: '🎓',
      module: 5,
      gesture: 'écrire',
      text: 'Un exercice comme sur le sujet : quatre questions qui s’enchaînent.',
      bravo: 'Développer, factoriser, vérifier : l’exercice complet du brevet.',
      rounds: [() => brevet(BREVET)],
    },
    {
      id: 'fiche',
      name: 'La fiche',
      icon: '📄',
      module: 4,
      auto: true,
      text: 'Ta page de révision : les identités, un exemple, les pièges.',
      rounds: [() => fiche(FICHE)],
    },
  ],
};
