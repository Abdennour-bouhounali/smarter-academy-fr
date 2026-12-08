/**
 * Lesson 3 of « La notion de fonction » (3e) — « Trouver un antécédent par le calcul », played in the flat world
 * « La galerie des nombres » (`number-gallery`, GAME_WORLD.md « The gallery »). Every number the student reads or must
 * find is COMPUTED here from the function it belongs to (`world/yard.test.js` checks it independently).
 * Learning points: P1 the antecedent by an affine function = a first-degree equation, the last step undone first
 * (🗝 remonter); P2 the antecedents of 0 by a product, a factor at 0 (🗝 produit); P3 a reading on a graph checked by
 * feeding it forward (🗝 verifier).
 * The game: ONE machine, « Le ticket à l’envers » (`machines.js › reverse`) — the kiosk run backwards (pipe), two
 * branches that multiply (product), a reading fed to the kiosk (check). What he sets is what the world shows.
 */
import {
  written,
  brevet,
  fiche,
  numbersOf,
  rootsOf,
  fnOf,
  productOf,
  checkOf,
  frTex,
} from '../../../../../../common/gameworld/numberGallery';

const K = { remonter: 'remonter', produit: 'produit', verifier: 'verifier' };
const E = ' €';
/** French typography outside the formulas: U+00A0 before « : », U+202F before « ; ? ! ». */
const fr = (s) =>
  s
    .split(/(\$[^$]*\$)/)
    .map((p, i) => (i % 2 ? p : p.replace(/ :/g, ' :').replace(/ ([;?!])/g, ' $1')))
    .join('');
/** The same on every string of plain data, IN PLACE (functions and numbers kept as they are); returns the data. */
const frAll = (x) => {
  if (Array.isArray(x) || (x && Object.getPrototypeOf(x) === Object.prototype))
    for (const k of Object.keys(x)) x[k] = typeof x[k] === 'string' ? fr(x[k]) : frAll(x[k]);
  return x;
};

// —— the functions of the mall: DATA only (FN = { name, ops: [OP, OP], labels, unit, x }) ——
const G = {
  name: 'g',
  ops: [
    ['times', 4],
    ['plus', 3],
  ],
  labels: [`$4$${E} par menu`, `$3$${E} de livraison`],
  unit: '€',
  x: 'menus',
};
const P = {
  name: 'p',
  ops: [
    ['times', 6],
    ['minus', 4],
  ],
  labels: [`$6$${E} par partie`, `$4$${E} de bon de réduction`],
  unit: '€',
  x: 'parties',
};
const M = {
  name: 'm',
  ops: [
    ['times', 6],
    ['plus', 5],
  ],
  labels: [`$6$${E} par heure`, `$5$${E} de chaussons`],
  unit: '€',
  x: 'heures',
};
const V = {
  name: 'v',
  ops: [
    ['times', 3],
    ['plus', 4],
  ],
  labels: [`$3$${E} par heure`, `$4$${E} d’abonnement`],
  unit: '€',
  x: 'heures',
};
const J = {
  name: 'j',
  ops: [
    ['times', 6],
    ['plus', 1],
  ],
  labels: [`$6$${E} le litre`, `$1$${E} la bouteille`],
  unit: '€',
  x: 'litres',
};
/** h(x) = (x − 3)(2x + 8) and q(x) = (2x − 10)(x + 2). */
const H = {
  name: 'h',
  factors: [
    [1, -3],
    [2, 8],
  ],
  min: -6,
  max: 6,
  step: 1,
};
const Q = {
  name: 'q',
  factors: [
    [2, -10],
    [1, 2],
  ],
  min: -6,
  max: 6,
  step: 1,
};

const GF = fnOf(G);
const VF = fnOf(V);
const JF = fnOf(J);
const HP = productOf(H);

export const PIPES = [
  {
    mode: 'pipe',
    fn: G,
    target: 31,
    cap: `Le ticket de 31${E}`,
    intro: `Un ticket traîne sur la table : total $31$${E}. Combien de menus ? Fais tourner la borne *à l’envers* : glisse sur le chemin du retour ce qui *défait* chaque étape.`,
  },
  {
    mode: 'pipe',
    fn: P,
    target: 32,
    cap: 'La salle d’arcade',
    intro: `À la salle d’arcade, $6$${E} la partie, et un bon de réduction retire $4$${E} au total. Léo a payé $32$${E}. Combien de parties ?`,
  },
  {
    mode: 'pipe',
    fn: M,
    target: 20,
    cap: 'Le mur d’escalade',
    intro: `Au mur d’escalade, $6$${E} l’heure, plus $5$${E} pour les chaussons. Sarah a payé $20$${E}. Combien d’heures a-t-elle grimpé ?`,
  },
];
export const PRODUCTS = [
  {
    mode: 'product',
    ...H,
    cap: 'Deux modules qui se multiplient',
    intro: `Cette machine calcule deux nombres, puis les *multiplie*. Règle $x$ : quels nombres font sortir $0$ ? Il y en a *plus d’un*.`,
  },
  {
    mode: 'product',
    ...Q,
    cap: 'Une autre ligne',
    intro: 'Une autre machine à deux branches. Cherche tous les nombres qui font sortir $0$.',
  },
];
export const CHECKS = [
  {
    mode: 'check',
    fn: V,
    target: 19,
    read: 5,
    cap: 'Le vélo en libre-service',
    intro: `Vélo en libre-service : $4$${E} d’abonnement, puis $3$${E} l’heure. Sur la courbe, Nina lit qu’avec $19$${E} on roule environ $5$ heures. Redonne $5$ à la borne : est-ce exact ?`,
  },
  {
    mode: 'check',
    fn: J,
    target: 16,
    read: 2.4,
    cap: 'Le jus pressé',
    intro: `Jus pressé : $6$${E} le litre, plus $1$${E} la bouteille. Sur la courbe, Malo lit qu’avec $16$${E} on a environ $2{,}4$ litres. La borne va trancher.`,
  },
  {
    mode: 'pipe',
    fn: J,
    target: 16,
    cap: 'Le jus pressé, exactement',
    intro: `La lecture ne suffit pas : remonte la borne pour trouver *exactement* combien de litres donnent $16$${E}.`,
  },
];

// —— the written answers ——
/** Jade's guitar lessons: f(x) = 5x + 8, she paid 48 €. */
export const W1 = {
  name: 'f',
  ops: [
    ['times', 5],
    ['plus', 8],
  ],
  target: 48,
};
/** k(x) = (x + 6)(3x − 12). */
export const W2 = {
  name: 'k',
  factors: [
    [1, 6],
    [3, -12],
  ],
};
/** f(x) = 2x + 11: Hugo reads « about 3 » for 18. */
export const W3 = {
  name: 'f',
  ops: [
    ['times', 2],
    ['plus', 11],
  ],
  target: 18,
  read: 3,
};
const F1 = fnOf(W1);
const F1mid = W1.target - W1.ops[1][1];
const P2 = productOf({ ...W2, min: -10, max: 10 });
const [lo2, hi2] = [Math.min(...P2.zeros), Math.max(...P2.zeros)];
const F3 = fnOf(W3);
const C3 = checkOf(W3, W3.target, W3.read);

export const WRITTEN = {
  remonter: {
    intro: 'Sans la borne, comme sur ta copie : l’équation, ligne par ligne.',
    prompt: `Jade prend des cours de guitare : $5$${E} par cours et $8$${E} d’inscription. Pour $x$ cours, elle paie $f(x) = ${F1.expr}$ euros. Elle a payé $${W1.target}$${E}. Résous $f(x) = ${W1.target}$.`,
    template: ['5x = ', { a: F1mid }, '   puis   ', 'x = ', { a: F1.antecedent(W1.target) }],
    help: 'Défais d’abord la dernière étape de la machine, puis la première.',
    bravo: `$${F1.expr} = ${W1.target}$, $5x = ${F1mid}$, $x = ${F1.antecedent(W1.target)}$ : Jade a pris $${F1.antecedent(W1.target)}$ cours.`,
    lineText: `$f(x) = ${W1.target}$`,
    evidence: numbersOf(K.remonter, [F1mid, F1.antecedent(W1.target)]),
  },
  produit: {
    intro: 'Un produit, et le nombre $0$ à faire sortir.',
    prompt: `On considère la fonction $k : x \\mapsto ${P2.tex}$. Trouve les antécédents de $0$ par $k$, le plus petit d’abord.`,
    template: ['x = ', { a: lo2 }, '   ou   ', 'x = ', { a: hi2 }],
    help: 'Le produit vaut $0$ quand l’un des deux facteurs vaut $0$ : écris chaque facteur égal à $0$.',
    bravo: `$${P2.factorTex[0]} = 0$ donne $x = ${P2.zeros[0]}$ ; $${P2.factorTex[1]} = 0$ donne $x = ${P2.zeros[1]}$.`,
    lineText: `$k(x) = 0$`,
    evidence: rootsOf(K.produit, W2.factors[0], W2.factors[1]),
  },
  verifier: {
    intro: 'Une lecture sur un graphique, vérifiée par le calcul.',
    prompt: `Sur la courbe de $f : x \\mapsto ${F3.expr}$, Hugo lit qu’un antécédent de $${W3.target}$ est environ $${W3.read}$. Calcule $f(${W3.read})$, puis l’antécédent exact de $${W3.target}$.`,
    template: [`f(${W3.read}) = `, { a: C3.out }, '   donc   ', 'x = ', { a: C3.x }],
    help: 'Remplace $x$ par le nombre lu. Si tu ne retrouves pas le nombre visé, résous l’équation.',
    bravo: `$f(${W3.read}) = ${C3.out}$, pas $${W3.target}$ : la lecture est approchée. L’antécédent exact est $${frTex(C3.x)}$.`,
    lineText: `une lecture de Hugo`,
    // the exact antecedent has one decimal: it is claimed in tenths (3,5 → 35), so the claim holds exactly when the
    // round accepts
    evidence: (values) =>
      numbersOf(K.verifier, [C3.out, Math.round(C3.x * 10)])([values[0], values[1] === null ? null : values[1] * 10]),
  },
};

// —— the exam sheet: Lina's calculation programme ——
/** « Choisir un nombre ; × 3 ; − 12 ; × (le nombre de départ + 2) »: P(x) = (3x − 12)(x + 2). */
export const PROG = { a: 3, b: 12, d: 2, read: 6, tom: 39 };
const PP = productOf({
  name: 'P',
  factors: [
    [PROG.a, -PROG.b],
    [1, PROG.d],
  ],
  min: -10,
  max: 10,
});
const PR = PP.at(PROG.read)[2];
const TF = fnOf({
  name: 'T',
  ops: [
    ['times', PROG.a],
    ['minus', PROG.b],
  ],
});
const [loP, hiP] = [Math.min(...PP.zeros), Math.max(...PP.zeros)];
export const BREVET = {
  title: 'Le programme de Lina',
  statement: `Lina invente un programme de calcul : « Choisir un nombre. Le multiplier par $${PROG.a}$. Soustraire $${PROG.b}$. Multiplier le résultat par le nombre de départ augmenté de $${PROG.d}$. » Pour un nombre de départ $x$, le programme donne $P(x) = ${PP.tex}$.`,
  parts: [
    {
      key: K.verifier,
      q: `Lina trace la courbe de $P$ et lit qu’un antécédent de $${PR}$ est $${PROG.read}$. Vérifie par le calcul.`,
      template: [`P(${PROG.read}) = `, { a: PR }],
      help: `Remplace $x$ par $${PROG.read}$ dans chaque facteur, puis multiplie.`,
      ok: `$P(${PROG.read}) = ${PP.at(PROG.read)[0]} \\times ${PP.at(PROG.read)[1]} = ${PR}$ : la lecture est exacte.`,
      evidence: numbersOf(K.verifier, [PR]),
    },
    {
      key: K.produit,
      q: 'Quels nombres de départ donnent $0$ ? Le plus petit d’abord.',
      template: ['x = ', { a: loP }, '   ou   ', 'x = ', { a: hiP }],
      help: 'Un produit est nul quand l’un de ses facteurs est nul.',
      ok: `$${PP.factorTex[0]} = 0$ donne $x = ${PP.zeros[0]}$ ; $${PP.factorTex[1]} = 0$ donne $x = ${PP.zeros[1]}$.`,
      evidence: rootsOf(K.produit, PP.factors[0], PP.factors[1]),
    },
    {
      key: K.remonter,
      q: `Tom ne garde que les deux premières étapes : $T(x) = ${TF.expr}$. Quel nombre doit-il choisir pour obtenir $${PROG.tom}$ ?`,
      template: [`${PROG.a}x = `, { a: PROG.tom + PROG.b }, '   puis   ', 'x = ', { a: TF.antecedent(PROG.tom) }],
      help: 'Défais d’abord la dernière étape du programme.',
      ok: `$${TF.expr} = ${PROG.tom}$, $${PROG.a}x = ${PROG.tom + PROG.b}$, $x = ${TF.antecedent(PROG.tom)}$.`,
      evidence: numbersOf(K.remonter, [PROG.tom + PROG.b, TF.antecedent(PROG.tom)]),
    },
  ],
};

// —— the warm-up: each wrong option says what is wrong with IT (never which one is right) ——
export const SKILLS = {
  equation: {
    name: 'Résoudre une équation',
    recall: 'On défait chaque opération en faisant la même chose aux deux membres.',
    ex: '$x - 4 = 9$ donne $x = 13$.',
    more: [
      { q: '$x + 6 = 15$', o: ['$x = 9$', '$x = 21$', '$x = 15$'], a: 0, why: '$15 - 6 = 9$.' },
      { q: '$4x = 28$', o: ['$x = 7$', '$x = 24$', '$x = 112$'], a: 0, why: '$28 \\div 4 = 7$.' },
      { q: '$2x + 1 = 13$', o: ['$x = 6$', '$x = 7$', '$x = 5{,}5$'], a: 0, why: '$2x = 12$, puis $x = 6$.' },
    ],
  },
  produit: {
    name: 'Le produit nul',
    recall: 'Un produit est nul quand l’un de ses facteurs est nul.',
    ex: '$0 \\times 17 = 0$ et $(5 - 5) \\times 8 = 0$.',
    more: [
      { q: '$(x - 2)(x + 9) = 0$ pour $x = $', o: ['$2$', '$-2$', '$9$'], a: 0, why: '$2 - 2 = 0$.' },
      { q: '$3 \\times (x - 4) = 0$ pour $x = $', o: ['$4$', '$3$', '$-4$'], a: 0, why: '$4 - 4 = 0$.' },
      { q: '$(x + 5) \\times 6 = 0$ pour $x = $', o: ['$-5$', '$5$', '$6$'], a: 0, why: '$-5 + 5 = 0$.' },
    ],
  },
  antecedent: {
    name: 'Image et antécédent',
    recall: 'Dans $f(a) = b$, $b$ est l’image de $a$, et $a$ est un antécédent de $b$.',
    ex: '$f(2) = 9$ : $2$ est un antécédent de $9$.',
    more: [
      {
        q: '$f(5) = 12$ : un antécédent de $12$ est',
        o: ['$5$', '$12$', '$17$'],
        a: 0,
        why: 'C’est le nombre qui entre.',
      },
      { q: '$f(3) = 0$ : l’image de $3$ est', o: ['$0$', '$3$', '$-3$'], a: 0, why: 'C’est le nombre qui sort.' },
      { q: '$f(8) = 1$ : un antécédent de $1$ est', o: ['$8$', '$1$', '$9$'], a: 0, why: 'C’est le nombre qui entre.' },
    ],
  },
};
export const QUIZ = [
  {
    skill: 'equation',
    q: 'La solution de $x + 9 = 23$ est…',
    o: ['$14$', '$32$', '$23$'],
    a: 0,
    why: '$23 - 9 = 14$.',
    no: ['', 'Avec $32$ : $32 + 9 = 41$, pas $23$.', 'Avec $23$ : $23 + 9 = 32$, pas $23$.'],
  },
  {
    skill: 'equation',
    q: '$3x - 5 = 16$ donne $x = $…',
    o: ['$7$', '$\\dfrac{11}{3}$', '$63$'],
    a: 0,
    why: '$3x = 21$, puis $x = 7$.',
    no: [
      '',
      'Avec $\\dfrac{11}{3}$ : $3 \\times \\dfrac{11}{3} - 5 = 6$, pas $16$.',
      'Avec $63$ : $3 \\times 63 - 5 = 184$, pas $16$.',
    ],
  },
  {
    skill: 'produit',
    q: 'Un produit de deux facteurs est nul quand…',
    o: ['l’un des facteurs est nul', 'les deux facteurs sont égaux', 'l’un des facteurs vaut $1$'],
    a: 0,
    why: 'Si un facteur vaut $0$, le produit vaut $0$.',
    no: [
      '',
      '$3 \\times 3 = 9$ : deux facteurs égaux, et pourtant le produit n’est pas nul.',
      '$1 \\times 5 = 5$ : un facteur vaut $1$, et pourtant le produit n’est pas nul.',
    ],
  },
  {
    skill: 'antecedent',
    q: '$g(7) = 31$. Un antécédent de $31$ par $g$ est…',
    o: ['$7$', '$31$', '$38$'],
    a: 0,
    why: 'Le nombre qui entre dans $g$ est $7$ ; celui qui sort est $31$.',
    no: [
      '',
      '$31$ est ce qui *sort* de $g$ : c’est une image.',
      '$38$ n’apparaît nulle part dans l’égalité : il n’entre ni ne sort de $g$.',
    ],
  },
];
[PIPES, PRODUCTS, CHECKS, WRITTEN, BREVET, SKILLS, QUIZ].forEach(frAll);

// —— « Les portiques »: three puzzles, each with exactly one path (`gateOf`) ——
export const GATES = [
  {
    start: 3,
    target: 15,
    banks: [
      [
        ['times', 4],
        ['plus', 4],
        ['minus', 1],
      ],
      [
        ['plus', 3],
        ['times', 2],
        ['minus', 5],
      ],
    ],
  },
  {
    start: 31,
    target: 7,
    banks: [
      [
        ['minus', 3],
        ['div', 4],
        ['plus', 1],
      ],
      [
        ['div', 4],
        ['times', 2],
        ['minus', 7],
      ],
    ],
  },
  {
    start: 20,
    target: 12,
    banks: [
      [
        ['minus', 5],
        ['div', 5],
        ['plus', 4],
      ],
      [
        ['div', 5],
        ['times', 3],
        ['minus', 2],
      ],
    ],
  },
];

const x31 = GF.antecedent(31);
const xJ = JF.antecedent(16);

export const YARD = {
  title: 'Trouver un antécédent par le calcul',
  tagline: 'remonter la borne, arrêter la ligne, vérifier',
  world: 'La galerie des nombres',
  hello: 'Troisième étage de la galerie. Tiens *→* pour avancer, *↑* *↓* pour changer d’étage.',
  method:
    'La méthode : chercher un antécédent, c’est résoudre une équation ; pour un produit, chaque facteur nul donne un antécédent de $0$ ; une lecture se vérifie en calculant l’image du nombre lu.',
  next: {
    title: 'Vers le brevet — La notion de fonction',
    path: '/courses/college/3e/organisation_gestion_donnees_fonctions/vers-le-brevet-la-notion-de-fonction',
  },
  goals: [
    'trouver l’antécédent d’un nombre par une fonction affine',
    'trouver les antécédents de 0 par un produit',
    'vérifier par le calcul un antécédent lu sur un graphique',
  ],
  gates: GATES,
  steps: [
    {
      id: 'warm',
      name: 'L’entrée de la galerie',
      icon: '⚡',
      module: 0,
      text: 'Quatre questions rapides : une équation, un produit nul, un antécédent.',
      bravo: 'Les outils sont là. Plus loin, la borne tourne à l’envers.',
      quiz: { items: QUIZ, skills: SKILLS },
    },
    {
      id: 'k1',
      name: 'Le ticket à l’envers',
      icon: '🗝',
      module: 1,
      key: {
        id: K.remonter,
        name: 'la clé du ticket',
        rule: 'chercher un antécédent, c’est résoudre $f(x) = b$\non défait la dernière étape d’abord',
      },
      bravo: `$${GF.expr} = 31$, $4x = ${31 - 3}$, $x = ${x31}$ : on a défait le $+\\,3$ en premier, la *dernière* étape de la borne.`,
      machine: { kind: 'reverse', levels: PIPES },
    },
    {
      id: 'k2',
      name: 'Les deux arrêts',
      icon: '🗝',
      module: 2,
      key: {
        id: K.produit,
        name: 'la clé des arrêts',
        rule: 'un produit est nul quand un facteur est nul\nchaque facteur donne un antécédent de 0',
      },
      bravo: `$${HP.factorTex[0]} = 0$ pour $x = ${HP.zeros[0]}$, $${HP.factorTex[1]} = 0$ pour $x = ${HP.zeros[1]}$ : un facteur à $0$ arrête toute la ligne.`,
      machine: { kind: 'reverse', levels: PRODUCTS },
    },
    {
      id: 'k3',
      name: 'Vérifier une lecture',
      icon: '🗝',
      module: 3,
      key: {
        id: K.verifier,
        name: 'la clé de la lecture',
        rule: 'on calcule l’image du nombre lu\nsi elle vaut $b$, la lecture est exacte',
      },
      bravo: `$v(5) = ${VF.f(5)}$ : lecture exacte. $j(2{,}4) = ${frTex(JF.f(2.4))}$ : lecture approchée, et l’antécédent exact de $16$ est $${frTex(xJ)}$.`,
      machine: { kind: 'reverse', levels: CHECKS },
    },
    {
      id: 'carnet',
      name: 'Le carnet de la galerie',
      icon: '✍️',
      text: 'Trois réponses à écrire, comme sur ta copie.',
      bravo: 'Avec la borne ou sur ta copie : résoudre, annuler un facteur, vérifier.',
      rounds: [() => written(WRITTEN.remonter), () => written(WRITTEN.produit), () => written(WRITTEN.verifier)],
    },
    {
      id: 'brevet',
      name: 'L’accueil : défi brevet',
      icon: '🎓',
      module: 5,
      text: 'Un problème comme sur le sujet : trois questions qui s’enchaînent.',
      bravo: 'Vérifier, annuler un facteur, remonter : les trois clés.',
      rounds: [() => brevet(BREVET)],
    },
    {
      id: 'fiche',
      name: 'Le comptoir : la fiche',
      icon: '📄',
      module: 4,
      text: 'Ta page de révision : les méthodes, un exemple, les pièges.',
      bravo: 'Tout est au comptoir : la fiche reste ouverte depuis la carte.',
      rounds: [
        () =>
          fiche(
            frAll({
              rules: [
                {
                  rule: '$f(x) = b$ : on résout',
                  name: 'un antécédent par le calcul',
                  ex: `$${GF.expr} = 31$ donne $x = ${x31}$`,
                },
                {
                  rule: 'la dernière étape d’abord',
                  name: 'remonter la machine',
                  ex: `$4x = ${31 - 3}$ puis $x = ${x31}$`,
                },
                {
                  rule: 'un facteur nul',
                  name: 'les antécédents de 0',
                  ex: `$${HP.tex} = 0$ : $${HP.zeros[0]}$ et $${HP.zeros[1]}$`,
                },
                {
                  rule: 'l’image du nombre lu',
                  name: 'vérifier une lecture',
                  ex: `$j(2{,}4) = ${frTex(JF.f(2.4))} \\neq 16$`,
                },
              ],
              example: [
                `$${F1.expr} = ${W1.target}$`,
                `$5x = ${F1mid}$`,
                `$x = ${F1.antecedent(W1.target)}$, et $f(${F1.antecedent(W1.target)}) = ${W1.target}$`,
              ],
              traps: [
                'Diviser d’abord, avant d’enlever ce qui a été ajouté.',
                'Recopier les nombres des parenthèses au lieu d’annuler chaque facteur.',
                'Croire une lecture sur le graphique sans calculer l’image du nombre lu.',
              ],
              words: [
                ['antécédent', 'le nombre qui entre, quand on connaît celui qui sort'],
                ['équation f(x) = b', 'ce qu’on résout pour trouver un antécédent de b'],
                ['valeur approchée', 'un nombre lu, proche de l’antécédent exact'],
              ],
            }),
          ),
      ],
    },
  ],
};
frAll(YARD);
