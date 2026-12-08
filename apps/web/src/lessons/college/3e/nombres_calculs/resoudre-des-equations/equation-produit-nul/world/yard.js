/**
 * Lesson 3 of « Résoudre des équations » (3e) — « Résoudre une équation produit nul », played in the flat world « La
 * île aux énigmes » (`riddle-isle`). Every number the student reads or must find is COMPUTED from the factors it belongs to.
 * Learning points: P1 a product is zero iff one of its factors is zero (🗝 produit-nul); P2 solve (ax + b)(cx + d) = 0
 * (🗝 resoudre); P3 factorise first — a common factor or a² − b² — to reach a zero product (🗝 factoriser).
 * Situation: a ball thrown upward is at the height 5t(2 − t): when is it on the ground? The vault's two-factor lock is
 * a machine with one meter per factor: their product is zero as soon as ONE meter is at 0.
 */
import {
  text,
  forge,
  written,
  brevet,
  fiche,
  sorter,
  dials,
  plate,
  C,
  V,
  numbersOf,
  rootsOf,
  runOf,
} from '../../../../../../common/gameworld/riddleIsle';
import { GENERATORS } from './waves';

const K = { nul: 'produit-nul', resoudre: 'resoudre', factoriser: 'factoriser' };
const P = (f) => `(${V.lin(f[0], f[1])})`;
const prodT = (f1, f2) => `$${P(f1)}${P(f2)} = 0$`;
/** The two zeros of (f1)(f2), the smaller first, as whole numbers (the lesson's written answers are integers). */
const roots = (f1, f2) => V.zeros(f1, f2).map(V.valueOf);
const n = (v) => String(v).replace('-', '−');

// —— the story: a ball thrown upward ——
export const BALL = { k: 5, top: 2 }; // h = 5t(2 − t)

// —— the locks ——
export const LOCKS = {
  first: { f1: [1, -2], f2: [1, 3], range: [-5, 5] }, // (x − 2)(x + 3)
  zero: { f1: [1, 0], f2: [1, -4], range: [-2, 6] }, // x(x − 4): the solution 0
  coef: { f1: [2, -6], f2: [1, 1], range: [-4, 5] }, // (2x − 6)(x + 1)
  half: { f1: [2, -1], f2: [1, 2], range: [-3, 3], snap: 0.5 }, // (2x − 1)(x + 2): a solution that is not whole
  common: { f1: [1, 0], f2: [1, -5], range: [-2, 7] }, // x² − 5x = x(x − 5)
};

// —— the written answers ——
export const W1 = { f1: [1, -3], f2: [1, 5], at: 3 }; // (x − 3)(x + 5) for x = 3
export const W2 = { f1: [1, -6], f2: [1, 9] }; // (x − 6)(x + 9) = 0
export const W3 = { f1: [3, -12], f2: [1, 5] }; // (3x − 12)(x + 5) = 0
export const W4 = { k: 5 }; // x² − 5x = x(x − 5)
export const W5 = { r: 7 }; // x² − 49 = 0
const [W2a, W2b] = roots(W2.f1, W2.f2);
const [W3a, W3b] = roots(W3.f1, W3.f2);
const val = (f, x) => f[0] * x + f[1];

export const WRITTEN = {
  nul: {
    intro: 'Sans la machine, comme sur ta copie : calcule chaque facteur, puis le produit.',
    prompt: `On donne $A = ${P(W1.f1)}${P(W1.f2)}$. Calcule pour $x = ${W1.at}$.`,
    template: [
      `${W1.at} − ${-W1.f1[1]} = `,
      { a: val(W1.f1, W1.at) },
      '   et   ',
      `${W1.at} + ${W1.f2[1]} = `,
      { a: val(W1.f2, W1.at) },
      '   donc   ',
      'A = ',
      { a: val(W1.f1, W1.at) * val(W1.f2, W1.at) },
    ],
    help: 'Un facteur vaut 0 : que vaut alors tout le produit ?',
    bravo: `$0 \\times ${val(W1.f2, W1.at)} = 0$ : un seul facteur nul annule tout le produit.`,
    lineText: `$A = ${P(W1.f1)}${P(W1.f2)}$`,
    evidence: numbersOf(K.nul, [val(W1.f1, W1.at), val(W1.f2, W1.at), 0]),
  },
  deux: {
    intro: 'Par écrit : chaque facteur égal à 0 donne une solution.',
    prompt: `Résous ${prodT(W2.f1, W2.f2)}. Écris la plus petite solution en premier.`,
    template: ['x = ', { a: W2a }, '   ou   ', 'x = ', { a: W2b }],
    help: `$x − ${-W2.f1[1]} = 0$ ou $x + ${W2.f2[1]} = 0$ : résous chaque petite équation.`,
    bravo: `$x = ${n(W2a)}$ ou $x = ${W2b}$ : deux facteurs, deux solutions.`,
    lineText: prodT(W2.f1, W2.f2),
    evidence: rootsOf(K.resoudre, W2.f1, W2.f2),
  },
  coef: {
    intro: 'Un coefficient devant $x$ : la petite équation demande une division.',
    prompt: `Résous ${prodT(W3.f1, W3.f2)}. Écris la plus petite solution en premier.`,
    template: ['x = ', { a: W3a }, '   ou   ', 'x = ', { a: W3b }],
    help: `$${W3.f1[0]}x = ${-W3.f1[1]}$ donne $x = ${-W3.f1[1] / W3.f1[0]}$ ; $x + ${W3.f2[1]} = 0$ donne $x = ${n(-W3.f2[1])}$.`,
    bravo: `$x = ${n(W3a)}$ ou $x = ${W3b}$.`,
    lineText: prodT(W3.f1, W3.f2),
  },
  commun: {
    intro: 'Pas encore un produit : factorise par $x$.',
    prompt: `Factorise $x^2 − ${W4.k}x$.`,
    template: [`x² − ${W4.k}x = x(x − `, { a: W4.k }, ')'],
    help: `$x^2 = x \\times x$ et $${W4.k}x = ${W4.k} \\times x$ : le facteur commun est $x$.`,
    bravo: `$x(x − ${W4.k})$ : un produit. La machine peut s’ouvrir.`,
    lineText: `$x^2 − ${W4.k}x = 0$`,
  },
  carres: {
    intro: 'Une différence de deux carrés : factorise, puis applique la règle.',
    prompt: `Résous $x^2 − ${W5.r * W5.r} = 0$, c’est-à-dire $(x + ${W5.r})(x − ${W5.r}) = 0$. La plus petite solution en premier.`,
    template: ['x = ', { a: -W5.r }, '   ou   ', 'x = ', { a: W5.r }],
    help: `$x + ${W5.r} = 0$ ou $x − ${W5.r} = 0$.`,
    bravo: `$x = −${W5.r}$ ou $x = ${W5.r}$ : deux nombres opposés.`,
    lineText: `$x^2 − ${W5.r * W5.r} = (x + ${W5.r})(x − ${W5.r})$`,
    evidence: rootsOf(K.factoriser, [1, W5.r], [1, -W5.r]),
  },
};

// —— the exam sheet ——
export const EX = { r: 6, g1: [1, -6], g2: [2, 5] }; // E = x² − 36, F = (x − 6)(2x + 5)
const [Fa, Fb] = roots(EX.g1, EX.g2);
export const BREVET = {
  title: 'Deux expressions',
  statement: `On considère <b>$E = x^2 − ${EX.r * EX.r}$</b> et <b>$F = ${P(EX.g1)}${P(EX.g2)}$</b>.`,
  parts: [
    {
      key: K.factoriser,
      q: 'Factorise $E$.',
      template: ['E = (x + ', { a: EX.r }, ')(x − ', { a: EX.r }, ')'],
      help: `${EX.r * EX.r} est le carré de ${EX.r} : $E$ est une différence de deux carrés.`,
      ok: `$E = (x + ${EX.r})(x − ${EX.r})$`,
    },
    {
      key: K.factoriser,
      q: 'Résous $E = 0$. Écris la plus petite solution en premier.',
      template: ['x = ', { a: -EX.r }, '   ou   ', 'x = ', { a: EX.r }],
      help: 'Un produit est nul si et seulement si l’un de ses facteurs est nul.',
      ok: `$x = −${EX.r}$ ou $x = ${EX.r}$`,
      evidence: rootsOf(K.factoriser, [1, EX.r], [1, -EX.r]),
    },
    {
      key: K.resoudre,
      q: 'Résous $F = 0$. Écris la plus petite solution en premier (un nombre décimal).',
      template: ['x = ', { a: Fa }, '   ou   ', 'x = ', { a: Fb }],
      help: `$${EX.g2[0]}x + ${EX.g2[1]} = 0$ donne $${EX.g2[0]}x = −${EX.g2[1]}$.`,
      ok: `$x = ${V.fr(Fa)}$ ou $x = ${Fb}$`,
    },
    {
      key: K.nul,
      q: 'Quel nombre annule à la fois $E$ et $F$ ?',
      template: ['x = ', { a: EX.r }],
      help: 'Cherche la solution commune aux deux équations.',
      ok: `$x = ${EX.r}$ : pour cette valeur, le facteur $x − ${EX.r}$ vaut 0 dans les deux expressions.`,
    },
  ],
};

// —— drawings ——
const W = (t, fill = '#fff') => ((t.style.fill = fill), t);
const board = (x, y, w, h, lines) => {
  plate(x, y, w, h);
  lines.forEach((l, i) => W(text(l, x + w / 2, y + 44 + i * 34, i === 0 ? 22 : 20), C.ink));
};

const PATHS = {
  equation: {
    title: 'Mettre un problème en équation',
    path: '/courses/college/3e/nombres_calculs/mettre-un-probleme-en-equation',
  },
  carres: {
    title: 'Factoriser une différence de deux carrés',
    path: '/courses/college/3e/nombres_calculs/difference-de-deux-carres',
  },
};
export const SKILLS = {
  equation: {
    name: 'Une équation simple',
    recall: 'On fait la même opération sur les deux membres jusqu’à isoler $x$.',
    ex: '$2x - 6 = 0$ : $2x = 6$, donc $x = 3$.',
    lesson: PATHS.equation,
    more: [
      { q: '$x - 8 = 0$', o: ['$x = 8$', '$x = -8$', '$x = 0$'], a: 0, why: 'On ajoute 8 aux deux membres.' },
      { q: '$x + 5 = 0$', o: ['$x = -5$', '$x = 5$', '$x = 0$'], a: 0, why: 'On retire 5 aux deux membres.' },
      { q: '$3x - 12 = 0$', o: ['$x = 4$', '$x = 12$', '$x = -4$'], a: 0, why: '$3x = 12$, puis on divise par 3.' },
    ],
  },
  commun: {
    name: 'Un facteur commun',
    recall: 'Quand chaque terme contient le même facteur, on le met devant une parenthèse.',
    ex: '$x^2 + 7x = x(x + 7)$ ; $4x + 12 = 4(x + 3)$.',
    lesson: PATHS.carres,
    more: [
      { q: '$x^2 + 2x$', o: ['$x(x + 2)$', '$x(x + 2x)$', '$2x^2$'], a: 0, why: '$x$ est dans chaque terme.' },
      { q: '$5x - 15$', o: ['$5(x - 3)$', '$5(x - 15)$', '$x(5 - 15)$'], a: 0, why: '$15 = 5 \\times 3$.' },
      { q: '$x^2 - 9x$', o: ['$x(x - 9)$', '$x(x - 9x)$', '$-8x$'], a: 0, why: '$x$ est dans chaque terme.' },
    ],
  },
  carres: {
    name: 'Une différence de deux carrés',
    recall: 'Une différence de deux carrés est le produit de la somme par la différence.',
    ex: '$x^2 - 25 = (x + 5)(x - 5)$.',
    lesson: PATHS.carres,
    more: [
      {
        q: '$x^2 - 16$',
        o: ['$(x + 4)(x - 4)$', '$(x - 4)^2$', '$(x + 8)(x - 8)$'],
        a: 0,
        why: '16 est le carré de 4.',
      },
      { q: '$x^2 - 1$', o: ['$(x + 1)(x - 1)$', '$(x - 1)^2$', '$x(x - 1)$'], a: 0, why: '1 est le carré de 1.' },
      {
        q: '$x^2 - 100$',
        o: ['$(x + 10)(x - 10)$', '$(x + 50)(x - 50)$', '$(x - 10)^2$'],
        a: 0,
        why: '100 est le carré de 10.',
      },
    ],
  },
};
const QUESTIONS = [
  {
    skill: 'equation',
    q: '$x - 4 = 0$',
    o: ['$x = 4$', '$x = -4$', '$x = 0$'],
    a: 0,
    why: 'On ajoute 4 aux deux membres.',
  },
  {
    skill: 'equation',
    q: '$2x + 10 = 0$',
    o: ['$x = -5$', '$x = 5$', '$x = -10$'],
    a: 0,
    why: '$2x = -10$, puis on divise par 2.',
  },
  {
    skill: 'commun',
    q: '$x^2 + 3x$',
    o: ['$x(x + 3)$', '$x(x + 3x)$', '$3x^2$'],
    a: 0,
    why: '$x$ est dans chaque terme.',
  },
  {
    skill: 'commun',
    q: '$6x - 18$',
    o: ['$6(x - 3)$', '$6(x - 18)$', '$x(6 - 18)$'],
    a: 0,
    why: '$18 = 6 \\times 3$.',
  },
  {
    skill: 'carres',
    q: '$x^2 - 9$',
    o: ['$(x + 3)(x - 3)$', '$(x - 3)^2$', '$x(x - 9)$'],
    a: 0,
    why: '9 est le carré de 3.',
  },
  {
    skill: 'carres',
    q: '$x^2 - 64$',
    o: ['$(x + 8)(x - 8)$', '$(x + 32)(x - 32)$', '$(x - 8)^2$'],
    a: 0,
    why: '64 est le carré de 8.',
  },
];
// after a wrong board the island says what is wrong with HIS choice, one sentence per answer (`null`: the right
// one) — never the right answer (owner, 2026-12-02)
const NO = [
  [null, 'Teste ton choix : $-4 - 4$ ne vaut pas 0.', 'Teste ton choix : $0 - 4$ ne vaut pas 0.'],
  [null, 'Teste ton choix : $2 \\times 5 + 10 = 20$, pas 0.', 'Teste ton choix : $2 \\times (-10) + 10 = -10$, pas 0.'],
  [
    null,
    'Développe ton choix : $x \\times 3x = 3x^2$, alors que l’expression contient $3x$.',
    '$x^2$ et $3x$ ne sont pas des termes de même sorte : on ne les ajoute pas.',
  ],
  [
    null,
    'Développe ton choix : $6 \\times 18 = 108$, alors que l’expression contient 18.',
    'Développe ton choix : tu obtiens $-12x$, sans le nombre 18.',
  ],
  [
    null,
    'Développe ton choix : $(x - 3)^2$ contient un terme en $x$, $-6x$.',
    'Développe ton choix : $x(x - 9) = x^2 - 9x$, alors que l’expression contient 9 tout seul.',
  ],
  [
    null,
    '64 n’est pas le carré de 32 : tu as pris sa moitié.',
    'Développe ton choix : $(x - 8)^2$ contient un terme en $x$, $-16x$.',
  ],
];
export const QUIZ = QUESTIONS.map((q, k) => ({ ...q, no: NO[k] }));

const lockIntro = (l, extra) =>
  `La machine mesure deux facteurs, $${V.lin(...l.f1)}$ et $${V.lin(...l.f2)}$, et les multiplie. ${extra}`;

export const YARD = {
  title: 'Résoudre une équation produit nul',
  tagline: 'quand un produit vaut zéro',
  world: 'L’île aux énigmes',
  // between two steps, Coco the parrot throws the answers of a quick question at Zéro (the runs' own waves)
  volley: {
    gen: runOf(GENERATORS, [
      ['zero', { key: K.nul }],
      ['deux', { key: K.resoudre }],
      ['commun', { key: K.factoriser }],
      ['coef', { key: K.resoudre }],
      ['carres', { key: K.factoriser }],
    ]),
  },
  hello:
    'Bienvenue sur l’île aux énigmes ! Plus loin, une machine à deux facteurs ne s’ouvre que si leur produit vaut zéro. Avance avec *→*, saute avec *↑*.',
  next: { title: 'Résoudre l’équation x² = a', path: '/courses/college/3e/nombres_calculs/equation-x-carre-egal-a' },
  goals: [
    'savoir quand un produit vaut zéro',
    'résoudre une équation produit nul',
    'factoriser pour se ramener à un produit nul',
  ],
  steps: [
    {
      id: 'warm',
      name: 'Échauffement',
      icon: '⚡',
      module: 0,
      gesture: 'toucher',
      text: 'Six questions rapides : une équation simple, un facteur commun, deux carrés.',
      bravo: 'Les outils sont là. La suite : un produit pas comme les autres.',
      // played ON the island: three boards hang over the path, he jumps to hit the one that carries the answer
      quiz: {
        intro:
          'Six questions sur ta route : avance avec *→*, et saute sous la bonne réponse pour la toucher. La barrière ne s’ouvre qu’avec elle.',
        items: QUIZ,
        skills: SKILLS,
      },
    },
    {
      id: 'k1',
      name: 'La machine à deux facteurs',
      icon: '🗝',
      module: 1,
      gesture: 'glisser le curseur x',
      key: {
        id: K.nul,
        name: 'la clé du produit nul',
        rule: '$A \\times B = 0$\nquand $A = 0$ ou $B = 0$',
      },
      // stated after the step, in the lesson window: what he has just lived
      lesson: {
        blocks: [
          [
            'Propriété',
            'Un produit est nul si, et seulement si, l’un au moins de ses facteurs est nul : $A \\times B = 0$ quand $A = 0$ ou $B = 0$.',
          ],
          ['Vocabulaire', 'Une équation de la forme $(ax + b)(cx + d) = 0$ s’appelle une *équation produit nul*.'],
        ],
        example: `Le produit $${P(LOCKS.first.f1)}${P(LOCKS.first.f2)}$ vaut 0 pour $x = ${n(roots(LOCKS.first.f1, LOCKS.first.f2)[1])}$ (le premier facteur est nul) et pour $x = ${n(roots(LOCKS.first.f1, LOCKS.first.f2)[0])}$ (le second est nul).`,
      },
      text: 'Glisse $x$ sur la ligne : les deux facteurs changent. Quand leur produit vaut-il 0 ?',
      bet: {
        q: 'Un produit de deux nombres vaut 0. Que peut-on dire de ces deux nombres ?',
        o: ['les deux valent 0', 'l’un au moins vaut 0', 'aucun ne vaut 0'],
        a: 1,
      },
      rounds: [
        () =>
          dials({
            ...LOCKS.first,
            intro: lockIntro(
              LOCKS.first,
              'Glisse $x$ : trouve les valeurs pour lesquelles le produit vaut 0. Il y a deux verrous.',
            ),
          }),
        () =>
          dials({ ...LOCKS.zero, intro: lockIntro(LOCKS.zero, 'Ici, un côté est $x$ lui-même. Deux verrous encore.') }),
        () =>
          sorter({
            intro: 'Sans calculer le produit : vaut-il 0 ? Regarde chaque facteur.',
            lineText: 'un facteur nul ?',
            bins: [
              { id: 'z', label: 'le produit vaut 0' },
              { id: 'n', label: 'il ne vaut pas 0' },
            ],
            cards: [
              { t: '$9 \\times (6 - 6)$', bin: 'z', why: '$6 - 6 = 0$ : un facteur est nul.' },
              { t: '$(4 + 4) \\times 3$', bin: 'n', why: 'Aucun facteur ne vaut 0 : $8 \\times 3 = 24$.' },
              { t: '$0 \\times (-7)$', bin: 'z', why: 'Le premier facteur est 0.' },
              {
                t: '$(-2) \\times (-5)$',
                bin: 'n',
                why: 'Deux facteurs négatifs, aucun n’est nul : le produit vaut 10.',
              },
              { t: '$(5 - 5) \\times (5 + 5)$', bin: 'z', why: '$5 - 5 = 0$ : cela suffit.' },
              { t: '$(3 - 4) \\times (3 + 4)$', bin: 'n', why: '$-1$ et 7 : aucun facteur nul.' },
            ],
            bravo: 'Un seul facteur nul suffit ; sans facteur nul, pas de produit nul.',
          }),
        () =>
          forge({
            intro: 'Deux machines ouvertes, six produits rangés. Écris TA règle.',
            evidence: {
              head: ['le produit', 'il vaut 0 pour'],
              rows: [
                [
                  `$${P(LOCKS.first.f1)}${P(LOCKS.first.f2)}$`,
                  roots(LOCKS.first.f1, LOCKS.first.f2)
                    .map((v) => `$x = ${v}$`)
                    .join(' et '),
                ],
                [
                  `$x${P(LOCKS.zero.f2)}$`,
                  roots(LOCKS.zero.f1, LOCKS.zero.f2)
                    .map((v) => `$x = ${v}$`)
                    .join(' et '),
                ],
              ],
            },
            sentence: [
              'Un produit vaut 0 quand ',
              {
                id: 'q',
                o: [
                  'l’un au moins de ses facteurs vaut 0',
                  'ses deux facteurs valent 0',
                  'la somme de ses facteurs vaut 0',
                ],
                a: 'l’un au moins de ses facteurs vaut 0',
              },
              '. Si aucun facteur ne vaut 0, le produit ',
              { id: 'n', o: ['ne vaut pas 0', 'peut quand même valoir 0'], a: 'ne vaut pas 0' },
              '.',
            ],
            idle: () => board(60, 170, 360, 150, ['$A \\times B = 0$', 'que sait-on', 'de $A$ et de $B$ ?']),
            lineText: 'A × B = 0 quand… ?',
            test: (p) =>
              p.q !== 'l’un au moins de ses facteurs vaut 0'
                ? {
                    ok: false,
                    msg: `Pour $x = ${roots(LOCKS.first.f1, LOCKS.first.f2)[1]}$, un seul facteur valait 0, et le produit valait 0.`,
                  }
                : p.n !== 'ne vaut pas 0'
                  ? { ok: false, msg: 'Deux facteurs qui ne sont pas nuls : leur produit n’est jamais 0.' }
                  : { ok: true, line: '$A \\times B = 0 \\iff A = 0$ ou $B = 0$' },
            seal: {
              name: 'la règle du produit nul',
              rule: 'un produit est nul si et seulement si l’un de ses facteurs est nul',
            },
          }),
        () => written(WRITTEN.nul),
      ],
    },
    {
      id: 'k2',
      name: 'Deux équations pour une',
      icon: '🗝',
      module: 2,
      gesture: 'glisser le curseur x · écrire',
      key: {
        id: K.resoudre,
        name: 'la clé des deux solutions',
        rule: '$(ax + b)(cx + d) = 0$\n$ax + b = 0$ ou $cx + d = 0$',
      },
      // stated after the step, in the lesson window: what he has just lived
      lesson: {
        blocks: [
          [
            'Méthode',
            'Pour résoudre $(ax + b)(cx + d) = 0$ : on écrit que l’un des facteurs est nul, on résout les deux petites équations, puis on donne les deux solutions.',
          ],
        ],
        example: `${prodT(LOCKS.coef.f1, LOCKS.coef.f2)} : $${V.lin(...LOCKS.coef.f1)} = 0$ ou $${V.lin(...LOCKS.coef.f2)} = 0$. Les solutions sont $${n(roots(LOCKS.coef.f1, LOCKS.coef.f2)[0])}$ et $${n(roots(LOCKS.coef.f1, LOCKS.coef.f2)[1])}$.`,
      },
      text: 'Chaque facteur a sa petite équation. Prévois les solutions, puis vérifie sur la machine.',
      bet: {
        q: `Combien de solutions a l’équation ${prodT(LOCKS.coef.f1, LOCKS.coef.f2)} ?`,
        o: ['une seule', 'deux', 'aucune'],
        a: 1,
      },
      rounds: [
        () =>
          dials({
            ...LOCKS.coef,
            intro: lockIntro(LOCKS.coef, 'Un côté vaut $2x - 6$ : pour quelle valeur de $x$ est-il nul ?'),
          }),
        () => written(WRITTEN.deux),
        () =>
          dials({
            ...LOCKS.half,
            intro: lockIntro(LOCKS.half, 'Attention : une des deux solutions n’est pas un nombre entier.'),
          }),
        () =>
          forge({
            intro: 'Écris TA méthode pour résoudre une équation produit nul.',
            evidence: {
              head: ['l’équation', 'ses solutions'],
              rows: [
                [prodT(LOCKS.coef.f1, LOCKS.coef.f2), roots(LOCKS.coef.f1, LOCKS.coef.f2).map(n).join(' et ')],
                [
                  prodT(LOCKS.half.f1, LOCKS.half.f2),
                  roots(LOCKS.half.f1, LOCKS.half.f2)
                    .map((v) => V.fr(v))
                    .join(' et '),
                ],
              ],
            },
            sentence: [
              'Pour résoudre $(ax + b)(cx + d) = 0$, je résous ',
              {
                id: 'e',
                o: ['$ax + b = 0$ et aussi $cx + d = 0$', '$ax + b = cx + d$', '$ax + b = 0$ seulement'],
                a: '$ax + b = 0$ et aussi $cx + d = 0$',
              },
              ' : en général, l’équation a ',
              { id: 'n', o: ['deux solutions', 'une solution'], a: 'deux solutions' },
              '.',
            ],
            idle: () =>
              board(60, 170, 360, 150, ['$(ax + b)(cx + d) = 0$', 'deux facteurs,', 'deux petites équations']),
            lineText: 'un produit, deux équations',
            test: (p) =>
              p.e !== '$ax + b = 0$ et aussi $cx + d = 0$'
                ? { ok: false, msg: 'La machine avait DEUX verrous : chaque facteur peut valoir 0.' }
                : p.n !== 'deux solutions'
                  ? { ok: false, msg: 'Deux verrous ont glissé à chaque fois : deux solutions.' }
                  : { ok: true },
            seal: { name: 'la méthode du produit nul', rule: 'chaque facteur égal à 0 donne une solution' },
          }),
        () => written(WRITTEN.coef),
      ],
    },
    {
      id: 'k3',
      name: 'Factoriser d’abord',
      icon: '🗝',
      module: 3,
      gesture: 'glisser les cartes · écrire',
      key: {
        id: K.factoriser,
        name: 'la clé du facteur caché',
        rule: 'tout dans un membre, 0 dans l’autre\npuis on factorise',
      },
      // stated after the step, in the lesson window: what he has just lived
      lesson: {
        blocks: [
          [
            'Méthode',
            'Si l’équation n’est pas un produit égal à 0 : on ramène tout dans un membre, puis on factorise — un facteur commun, ou une différence de deux carrés.',
          ],
          ['Attention', 'On ne divise jamais les deux membres par $x$ : on perdrait la solution 0.'],
        ],
        example: `$x^2 - ${W4.k}x = 0$ s’écrit $x(x - ${W4.k}) = 0$ : $x = 0$ ou $x = ${W4.k}$. Et $x^2 - ${W5.r ** 2} = 0$ s’écrit $(x + ${W5.r})(x - ${W5.r}) = 0$ : $x = -${W5.r}$ ou $x = ${W5.r}$.`,
      },
      text: 'La machine ne lit que les produits égaux à 0. Sinon : on factorise d’abord.',
      bet: {
        q: `Léa résout $x^2 = ${W4.k}x$. Elle divise par $x$ et trouve $x = ${W4.k}$. A-t-elle toutes les solutions ?`,
        o: ['oui', 'non : il manque 0', `non : il manque −${W4.k}`],
        a: 1,
      },
      rounds: [
        () =>
          sorter({
            intro: 'La machine accepte-t-elle l’équation telle quelle ? Il lui faut un PRODUIT, égal à 0.',
            lineText: 'un produit égal à 0 ?',
            bins: [
              { id: 'y', label: 'prête pour la machine' },
              { id: 'n', label: 'à transformer d’abord' },
            ],
            cards: [
              { t: '$(x - 1)(x + 4) = 0$', bin: 'y', why: 'Un produit, égal à 0 : la règle s’applique.' },
              { t: '$x^2 - 9 = 0$', bin: 'n', why: 'C’est une différence, pas encore un produit : on factorise.' },
              { t: '$x(x - 7) = 0$', bin: 'y', why: 'Un produit de $x$ par $x - 7$, égal à 0.' },
              { t: `$x^2 = ${W4.k}x$`, bin: 'n', why: 'Il n’y a pas de 0 : on met tout dans un membre.' },
              { t: '$(x + 2)(x - 2) = 3$', bin: 'n', why: 'Le produit vaut 3, pas 0 : la règle ne s’applique pas.' },
              { t: '$3x(x + 1) = 0$', bin: 'y', why: 'Un produit, égal à 0.' },
            ],
            bravo: 'Deux conditions : un produit, et 0 de l’autre côté.',
          }),
        () => written(WRITTEN.commun),
        () =>
          dials({
            ...LOCKS.common,
            intro: `$x^2 - ${W4.k}x = x(x - ${W4.k})$ : voilà un produit. Ouvre la machine, et regarde la solution que Léa avait perdue.`,
          }),
        () => written(WRITTEN.carres),
        () =>
          forge({
            intro: 'Écris TA règle pour les équations qui ne sont pas encore un produit nul.',
            sentence: [
              'Je mets tout dans un membre, puis je ',
              { id: 'f', o: ['factorise', 'développe', 'divise par $x$'], a: 'factorise' },
              '. Diviser par $x$ ferait perdre la solution ',
              { id: 'z', o: ['0', '1', `${W4.k}`], a: '0' },
              '.',
            ],
            idle: () => board(60, 170, 360, 150, [`$x^2 = ${W4.k}x$`, `$x^2 - ${W4.k}x = 0$`, `$x(x - ${W4.k}) = 0$`]),
            lineText: 'factoriser d’abord',
            test: (p) =>
              p.f !== 'factorise'
                ? { ok: false, msg: 'La machine veut un PRODUIT : c’est factoriser qui en fabrique un.' }
                : p.z !== '0'
                  ? { ok: false, msg: `Sur la machine de $x(x - ${W4.k})$, les verrous étaient en 0 et en ${W4.k}.` }
                  : { ok: true },
            seal: { name: 'factoriser d’abord', rule: 'un produit égal à 0 ; jamais de division par $x$' },
          }),
      ],
    },
    {
      id: 'brevet',
      place: 'lighthouse',
      name: 'Défi brevet',
      icon: '🎓',
      module: 5,
      gesture: 'écrire',
      text: 'Deux expressions, comme sur le sujet : factoriser, puis résoudre.',
      bravo: 'Factoriser, citer la règle, donner les deux solutions : c’est ce qu’on attend.',
      rounds: [() => brevet(BREVET)],
    },
    {
      id: 'fiche',
      place: 'chest',
      name: 'La fiche',
      icon: '📄',
      module: 4,
      text: 'Ta page de révision : la règle, la méthode, les pièges.',
      rounds: [
        () =>
          fiche({
            rules: [
              {
                rule: '$A \\times B = 0$ quand $A = 0$ ou $B = 0$',
                name: 'la règle du produit nul',
                ex: `$${P(W1.f1)}${P(W1.f2)}$ vaut 0 pour $x = ${W1.at}$`,
              },
              {
                rule: 'chaque facteur égal à 0',
                name: 'résoudre',
                ex: `${prodT(W2.f1, W2.f2)} : $x = ${n(W2a)}$ ou $x = ${W2b}$`,
              },
              {
                rule: 'factoriser d’abord',
                name: 'se ramener à un produit nul',
                ex: `$x^2 − ${W4.k}x = x(x − ${W4.k})$ : $x = 0$ ou $x = ${W4.k}$`,
              },
            ],
            example: [
              `$${BALL.k}t(${BALL.top} - t) = 0$`,
              `$${BALL.k}t = 0$ ou $${BALL.top} - t = 0$`,
              `$t = 0$ ou $t = ${BALL.top}$`,
              `la balle touche le sol au bout de ${BALL.top} secondes`,
            ],
            traps: [
              'Recopier le signe du facteur : x + 5 = 0 donne x = −5.',
              'Diviser par x : on perd la solution 0.',
              'Appliquer la règle à un produit qui ne vaut pas 0.',
            ],
            words: [
              ['facteur', 'chacun des nombres que l’on multiplie'],
              ['produit nul', 'un produit égal à 0'],
              ['factoriser', 'écrire une somme comme un produit'],
            ],
          }),
      ],
    },
  ],
};
