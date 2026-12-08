/**
 * Lesson 2 of « Puissances et racine carrée » (3e) — « Très grand, très petit : la notation scientifique », played in the
 * flat world « Le Grand Zoom » (`grand-zoom`, GAME_WORLD.md « The great zoom »). Every number the student reads or must
 * find is COMPUTED here from the target or the calculation it belongs to (`world/yard.test.js` checks it independently).
 * Learning points: P1 write a number in scientific notation (🗝 ecrire); P2 a product or a quotient (🗝 calculer);
 * P3 an order of magnitude in a problem (🗝 ordre).
 * The game: the BEAM (its length is HIS number on a track of powers of ten: with the wrong exponent it stops far before
 * or far after the target), then the CALCULATOR (the numbers in front, the powers of ten, then one digit in front).
 */
import {
  written,
  brevet,
  fiche,
  numbersOf,
  runOf,
  beamOf,
  sciOf,
  frTex,
} from '../../../../../../common/gameworld/grandZoom';
import { GENERATORS } from './waves';

const K = { ecrire: 'ecrire', calculer: 'calculer', ordre: 'ordre' };

// —— the machines: DATA only ——
export const TARGETS = [
  {
    cap: 'Le phare vise la Lune',
    what: 'La Lune est à',
    name: 'la Lune',
    a: 3.84,
    e: 5,
    unit: 'km',
    from: '🗼',
    to: '🌙',
  },
  {
    cap: 'Le microscope vise une bactérie',
    what: 'Une bactérie mesure',
    name: 'la bactérie',
    a: 2,
    e: -6,
    unit: 'm',
    from: '🔬',
    to: '🦠',
  },
  {
    cap: 'Le phare vise le Soleil',
    what: 'Le Soleil est à',
    name: 'le Soleil',
    a: 1.5,
    e: 8,
    unit: 'km',
    from: '🗼',
    to: '☀️',
  },
];
export const PRODUCTS = [
  { a: 3, m: 4, b: 2, n: 3, op: 'prod' },
  { a: 5, m: 3, b: 4, n: 2, op: 'prod' },
  { a: 2.5, m: 6, b: 4, n: -2, op: 'prod' },
];
export const RATIOS = [
  {
    a: 8,
    m: 7,
    b: 2,
    n: 3,
    op: 'quot',
    text: 'Un avion parcourt $8 \\times 10^{7}$ m. Un tour de stade mesure $2 \\times 10^{3}$ m. *Combien de tours* cela fait-il ?',
  },
  {
    a: 1.4,
    m: 9,
    b: 7,
    n: 6,
    op: 'quot',
    text: 'Le Soleil a un diamètre de $1{,}4 \\times 10^{9}$ m ; la planète Mars, $7 \\times 10^{6}$ m. *Combien de fois* Mars tient-elle dans la largeur du Soleil ?',
  },
  {
    a: 6,
    m: -3,
    b: 3,
    n: -6,
    op: 'quot',
    text: 'Un grain de sable mesure $6 \\times 10^{-3}$ m ; une bactérie, $3 \\times 10^{-6}$ m. *Combien de bactéries* bout à bout dans le grain ?',
  },
];

// —— the written answers: a mantissa is written digit by digit, an exponent as a number ——
export const W1 = { a: 7.3, e: 4 }; // 73 000
export const W2 = { a: 4, m: 5, b: 3, n: -2, op: 'prod' }; // 12 × 10³ = 1,2 × 10⁴
export const W3 = { a: 6, m: 8, b: 3, n: 5, op: 'quot' }; // 2 × 10³
const P2 = sciOf(W2);
const P3 = sciOf(W3);
const digits = (c) => [Math.floor(c), Math.round((c - Math.floor(c)) * 10)];

export const WRITTEN = {
  ecrire: {
    intro: 'Sans phare ni faisceau, comme sur ta copie : la notation scientifique.',
    prompt: `Écris $${frTex(beamOf(W1).value)}$ en notation scientifique.`,
    template: [{ a: digits(W1.a)[0] }, ',', { a: digits(W1.a)[1] }, ' × 10 exposant ', { a: W1.e }],
    help: 'Place la virgule après le premier chiffre non nul, puis compte de combien de rangs elle a bougé.',
    bravo: `$${frTex(beamOf(W1).value)} = ${frTex(W1.a)} \\times 10^{${W1.e}}$.`,
    lineText: `$${frTex(beamOf(W1).value)}$`,
    evidence: numbersOf(K.ecrire, [...digits(W1.a), W1.e]),
  },
  calculer: {
    intro: 'Un produit : les nombres devant, les puissances de dix, puis un seul chiffre devant.',
    prompt: `Calcule $${P2.tex}$ et donne le résultat en notation scientifique.`,
    template: [{ a: digits(P2.c)[0] }, ',', { a: digits(P2.c)[1] }, ' × 10 exposant ', { a: P2.e }],
    help: `$${W2.a} \\times ${W2.b} = ${P2.rawC}$ et $10^{${W2.m}} \\times 10^{${W2.n}} = 10^{${P2.rawE}}$. Puis remets en forme.`,
    bravo: `$${P2.rawC} \\times 10^{${P2.rawE}} = ${frTex(P2.c)} \\times 10^{${P2.e}}$.`,
    lineText: `$${P2.tex}$`,
    evidence: numbersOf(K.calculer, [...digits(P2.c), P2.e]),
  },
  ordre: {
    intro: '« Combien de fois » : un quotient.',
    prompt: `Une ville compte $${frTex(W3.a)} \\times 10^{${W3.m}}$ grains de riz en réserve ; un sac en contient $${frTex(W3.b)} \\times 10^{${W3.n}}$. Combien de sacs cela fait-il ?`,
    template: [{ a: P3.c }, ' × 10 exposant ', { a: P3.e }, ' sacs'],
    help: `Divise les nombres, $${W3.a} \\div ${W3.b}$, puis les puissances de dix.`,
    bravo: `$${P3.tex} = ${frTex(P3.c)} \\times 10^{${P3.e}}$ : environ deux mille sacs.`,
    lineText: 'combien de fois ?',
    evidence: numbersOf(K.ordre, [P3.c, P3.e]),
  },
};

// —— the exam sheet: the light of the Sun ——
export const SUN = { a: 1.5, e: 8, va: 3, ve: 5 }; // 1,5 × 10⁸ km at 3 × 10⁵ km/s
const TIME = sciOf({ a: SUN.a, m: SUN.e, b: SUN.va, n: SUN.ve, op: 'quot' });
const SECONDS = TIME.c * 10 ** TIME.e;
export const BREVET = {
  title: 'La lumière du Soleil',
  statement: `Le Soleil est à environ $${frTex(beamOf(SUN).value)}$ km de la Terre. La lumière parcourt $${SUN.va} \\times 10^{${SUN.ve}}$ km par seconde.`,
  parts: [
    {
      key: K.ecrire,
      q: 'Écris la distance Terre–Soleil en notation scientifique.',
      template: [{ a: digits(SUN.a)[0] }, ',', { a: digits(SUN.a)[1] }, ' × 10 exposant ', { a: SUN.e }],
      help: 'La virgule après le premier chiffre non nul ; compte les rangs.',
      ok: `$${frTex(SUN.a)} \\times 10^{${SUN.e}}$ km.`,
      evidence: numbersOf(K.ecrire, [...digits(SUN.a), SUN.e]),
    },
    {
      key: K.calculer,
      q: 'Combien de secondes la lumière met-elle pour venir du Soleil ? Réponds en notation scientifique.',
      template: [{ a: TIME.c }, ' × 10 exposant ', { a: TIME.e }, ' s'],
      help: `Divise la distance par la vitesse : $${frTex(SUN.a)} \\div ${SUN.va} = ${frTex(TIME.rawC)}$, puis les puissances.`,
      ok: `$${frTex(TIME.rawC)} \\times 10^{${TIME.rawE}} = ${frTex(TIME.c)} \\times 10^{${TIME.e}}$ s.`,
      evidence: numbersOf(K.calculer, [TIME.c, TIME.e]),
    },
    {
      key: K.ordre,
      q: `Cela fait ${SECONDS} secondes. Environ combien de minutes entières ?`,
      template: ['environ ', { a: Math.floor(SECONDS / 60) }, ' minutes'],
      help: 'Une minute, c’est 60 secondes.',
      ok: `$${SECONDS} \\div 60 \\approx ${frTex(Math.round((SECONDS / 60) * 10) / 10)}$ : environ ${Math.floor(SECONDS / 60)} minutes.`,
      evidence: numbersOf(K.ordre, [Math.floor(SECONDS / 60)]),
    },
  ],
};

// —— the warm-up ——
export const SKILLS = {
  dix: {
    name: 'Les puissances de dix',
    recall: '$10^{n}$ : un $1$ suivi de $n$ zéros ; $10^{-n}$ : le $1$ au $n$-ième rang après la virgule.',
    ex: '$10^{3} = 1\\,000$ ; $10^{-2} = 0{,}01$.',
    more: [
      { q: '$10^{4}$', o: ['$10\\,000$', '$40$', '$1\\,000$'], a: 0, why: 'Quatre zéros.' },
      { q: '$10^{-1}$', o: ['$0{,}1$', '$-10$', '$0{,}01$'], a: 0, why: 'Un dixième.' },
      { q: '$10^{0}$', o: ['$1$', '$0$', '$10$'], a: 0, why: 'Aucun facteur : il reste $1$.' },
    ],
    lesson: { title: 'Puissances (4e)', path: '/courses/college/4e/nombres_calculs/puissances-4e' },
  },
  virgule: {
    name: 'Multiplier par une puissance de dix',
    recall:
      'La virgule se déplace d’autant de rangs que l’exposant : à droite s’il est positif, à gauche s’il est négatif.',
    ex: '$4{,}5 \\times 10^{2} = 450$ ; $4{,}5 \\times 10^{-2} = 0{,}045$.',
    more: [
      { q: '$2{,}5 \\times 100$', o: ['$250$', '$25$', '$2\\,500$'], a: 0, why: 'Deux rangs.' },
      { q: '$37 \\div 10$', o: ['$3{,}7$', '$0{,}37$', '$370$'], a: 0, why: 'Un rang vers la gauche.' },
      { q: '$0{,}6 \\times 1\\,000$', o: ['$600$', '$60$', '$6\\,000$'], a: 0, why: 'Trois rangs.' },
    ],
    lesson: { title: 'Puissances (4e)', path: '/courses/college/4e/nombres_calculs/puissances-4e' },
  },
};
const QUESTIONS = [
  { skill: 'dix', q: '$10^{3}$, c’est…', o: ['$1\\,000$', '$30$', '$300$'], a: 0, why: '$10 \\times 10 \\times 10$.' },
  {
    skill: 'dix',
    q: '$10^{-2}$, c’est…',
    o: ['$0{,}01$', '$-100$', '$0{,}2$'],
    a: 0,
    why: 'Deux rangs sous $1$ : un centième.',
  },
  {
    skill: 'virgule',
    q: '$4{,}5 \\times 100$, c’est…',
    o: ['$450$', '$45$', '$4\\,500$'],
    a: 0,
    why: 'La virgule avance de deux rangs.',
  },
  {
    skill: 'virgule',
    q: '$72 \\div 1\\,000$, c’est…',
    o: ['$0{,}072$', '$0{,}72$', '$7{,}2$'],
    a: 0,
    why: 'La virgule recule de trois rangs.',
  },
];
// after a wrong portal the world says what is wrong with HIS choice, one sentence per answer (`null`: the right
// one) — never the right answer (owner, 2026-12-02)
const NO = [
  [
    null,
    '$30$, c’est $10 \\times 3$ : l’exposant compte les facteurs $10$, il ne multiplie pas.',
    '$300$ n’est pas un produit de facteurs $10$ seulement : compte les zéros.',
  ],
  [
    null,
    'Un exposant négatif ne rend pas le nombre négatif : il le place sous $1$.',
    'L’exposant ne s’écrit pas après la virgule : il compte les rangs.',
  ],
  [
    null,
    'Dans ton choix, la virgule n’a avancé que d’un rang : c’est multiplier par $10$.',
    'Dans ton choix, la virgule a avancé de trois rangs : c’est multiplier par $1\\,000$.',
  ],
  [
    null,
    'Dans ton choix, la virgule n’a reculé que de deux rangs : c’est diviser par $100$.',
    'Dans ton choix, la virgule n’a reculé que d’un rang : c’est diviser par $10$.',
  ],
];
export const QUIZ = QUESTIONS.map((it, k) => ({ ...it, no: NO[k] }));

const T0 = beamOf(TARGETS[0]);
const C0 = sciOf(PRODUCTS[1]);

export const YARD = {
  title: 'Très grand, très petit : la notation scientifique',
  tagline: 'un chiffre, une puissance de dix',
  world: 'Le Grand Zoom',
  hello: 'On repart vers le haut de la règle. Tiens *↑* pour monter, *←* *→* pour te diriger.',
  volley: {
    gen: runOf(GENERATORS, [
      ['ecrire', { key: K.ecrire }],
      ['lire', { key: K.ecrire }],
      ['produit', { key: K.calculer }],
      ['comparer', { key: K.ordre }],
    ]),
  },
  method:
    'La méthode : la virgule après le premier chiffre non nul, l’exposant compte les rangs ; les nombres ensemble, les puissances ensemble.',
  next: {
    title: 'Utiliser la racine carrée pour calculer une longueur',
    path: '/courses/college/3e/nombres_calculs/racine-carree-en-probleme',
  },
  goals: [
    'écrire un nombre en notation scientifique',
    'calculer un produit ou un quotient en notation scientifique',
    'donner un ordre de grandeur dans un problème',
  ],
  steps: [
    {
      id: 'warm',
      name: 'Le décollage',
      icon: '⚡',
      module: 0,
      text: 'Quatre questions rapides : les puissances de dix, la virgule qui se déplace.',
      bravo: 'Les outils sont là. Plus haut, un phare t’attend.',
      quiz: { items: QUIZ, skills: SKILLS },
    },
    {
      id: 'k1',
      name: 'Le phare',
      icon: '🗝',
      module: 1,
      key: {
        id: K.ecrire,
        name: 'la clé des rangs',
        rule: 'un seul chiffre non nul avant la virgule\nl’exposant compte les rangs',
      },
      // stated after the step, in the lesson window: what he has just lived
      lesson: {
        blocks: [
          [
            'Définition',
            'L’*écriture scientifique* d’un nombre positif est $a \\times 10^{n}$ : $a$ a un seul chiffre non nul avant la virgule, $n$ est un entier relatif.',
          ],
          [
            'Méthode',
            'L’exposant compte de combien de rangs la virgule s’est déplacée : positif pour un grand nombre, négatif pour un nombre plus petit que $1$.',
          ],
        ],
        example: '$45\\,000 = 4{,}5 \\times 10^{4}$ et $0{,}003\\,2 = 3{,}2 \\times 10^{-3}$.',
      },
      bravo:
        'Le faisceau a la longueur de ton nombre : avec le mauvais exposant, il s’arrête dix ou cent fois trop tôt.',
      machine: {
        kind: 'beam',
        targets: TARGETS,
      },
    },
    {
      id: 'k2',
      name: 'Le calculateur',
      icon: '🗝',
      module: 2,
      key: {
        id: K.calculer,
        name: 'la clé du calculateur',
        rule: 'les nombres ensemble, les puissances ensemble\npuis un seul chiffre devant',
      },
      // stated after the step, in the lesson window: what he has just lived
      lesson: {
        blocks: [
          [
            'Méthode',
            'Pour multiplier ou diviser deux écritures scientifiques, on calcule les nombres ensemble et les puissances de dix ensemble, puis on revient à un seul chiffre non nul avant la virgule.',
          ],
        ],
        example: '$(4 \\times 10^{3}) \\times (5 \\times 10^{2}) = 20 \\times 10^{5} = 2 \\times 10^{6}$.',
      },
      bravo: `$${frTex(C0.rawC)} \\times 10^{${C0.rawE}}$ est le bon nombre, mais pas encore une notation scientifique : $${frTex(C0.c)} \\times 10^{${C0.e}}$.`,
      machine: {
        kind: 'sci',
        name: 'Le calculateur',
        items: PRODUCTS,
        intro:
          'Deux nombres en notation scientifique à multiplier. *Choisis le nombre de devant*, règle l’exposant de dix, puis valide.',
      },
    },
    {
      id: 'k3',
      name: 'Combien de fois ?',
      icon: '🗝',
      module: 3,
      key: {
        id: K.ordre,
        name: 'la clé de l’ordre de grandeur',
        rule: '« combien de fois » : un quotient\nl’exposant donne la taille du résultat',
      },
      // stated after the step, in the lesson window: what he has just lived
      lesson: {
        blocks: [
          ['Méthode', '« Combien de fois plus grand ? » se calcule par un quotient.'],
          ['Vocabulaire', 'L’exposant de l’écriture scientifique donne l’*ordre de grandeur* du résultat.'],
        ],
        example:
          '$\\dfrac{6 \\times 10^{8}}{3 \\times 10^{5}} = 2 \\times 10^{3}$ : environ deux mille fois plus grand.',
      },
      bravo:
        'Comparer deux tailles, c’est diviser : l’exposant du résultat dit tout de suite si c’est dix, mille ou un million de fois.',
      machine: {
        kind: 'sci',
        name: 'Combien de fois ?',
        items: RATIOS,
        intro: 'Maintenant des *situations*. « Combien de fois » : c’est un quotient.',
      },
    },
    {
      id: 'carnet',
      name: 'Le carnet de bord',
      icon: '✍️',
      text: 'Trois réponses à écrire, comme sur ta copie.',
      bravo: 'Avec le phare ou sur ta copie : la virgule, puis les rangs.',
      rounds: [() => written(WRITTEN.ecrire), () => written(WRITTEN.calculer), () => written(WRITTEN.ordre)],
    },
    {
      id: 'brevet',
      name: 'La station météo : défi brevet',
      icon: '🎓',
      module: 5,
      text: 'Un problème comme sur le sujet : trois questions qui s’enchaînent.',
      bravo: 'Écrire, calculer, conclure par un ordre de grandeur : les trois clés.',
      rounds: [() => brevet(BREVET)],
    },
    {
      id: 'fiche',
      name: 'Le refuge : la fiche',
      icon: '📄',
      module: 4,
      text: 'Ta page de révision : les règles, un exemple, les pièges.',
      bravo: 'Tout est dans le refuge : la fiche reste ouverte depuis la carte.',
      rounds: [
        () =>
          fiche({
            rules: [
              {
                rule: '$a \\times 10^{n}$ avec $1 \\leqslant a < 10$',
                name: 'la notation scientifique',
                ex: `$${frTex(T0.value)} = ${frTex(T0.a)} \\times 10^{${T0.e}}$`,
              },
              {
                rule: 'les nombres, puis les puissances',
                name: 'un produit',
                ex: `$${C0.tex} = ${frTex(C0.rawC)} \\times 10^{${C0.rawE}}$`,
              },
              {
                rule: 'un seul chiffre devant',
                name: 'remettre en forme',
                ex: `$${frTex(C0.rawC)} \\times 10^{${C0.rawE}} = ${frTex(C0.c)} \\times 10^{${C0.e}}$`,
              },
              {
                rule: 'combien de fois : un quotient',
                name: 'l’ordre de grandeur',
                ex: `$${P3.tex} = ${frTex(P3.c)} \\times 10^{${P3.e}}$`,
              },
            ],
            example: [`$${P2.tex}$`, `$${P2.rawC} \\times 10^{${P2.rawE}}$`, `$${frTex(P2.c)} \\times 10^{${P2.e}}$`],
            traps: [
              'Compter les zéros au lieu des rangs.',
              'Laisser deux chiffres avant la virgule.',
              'Soustraire pour répondre à « combien de fois ».',
            ],
            words: [
              ['notation scientifique', 'a × 10ⁿ, un seul chiffre non nul avant la virgule'],
              ['ordre de grandeur', 'la puissance de dix la plus proche'],
              ['exposant', 'le nombre de rangs dont la virgule se déplace'],
            ],
          }),
      ],
    },
  ],
};
