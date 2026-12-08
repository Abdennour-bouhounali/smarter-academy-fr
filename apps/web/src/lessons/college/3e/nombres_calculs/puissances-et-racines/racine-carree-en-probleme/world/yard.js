/**
 * Lesson 3 of « Puissances et racine carrée » (3e) — « Utiliser la racine carrée pour calculer une longueur », played in
 * the flat world « Le Grand Zoom » (`grand-zoom`, GAME_WORLD.md « The great zoom »). Every number the student reads or
 * must find is COMPUTED here from the square or the triangle it belongs to (`world/yard.test.js` checks it independently).
 * Learning points: P1 the exact value √a then an approximate value of the side of a square of area a (🗝 cote); P2 a
 * length with Pythagoras and the square root (🗝 pythagore); P3 exact or approximate, at the precision asked
 * (🗝 precision).
 * The game: ONE machine, the cable (`machines.js › cable`) — the two squares dragged into the frame, then a ruler that
 * zooms (a number above, its square below) until the root is caught between two hundredths, then the length the
 * situation asks for. What he cuts is what the world shows.
 */
import {
  written,
  brevet,
  fiche,
  numbersOf,
  runOf,
  cableOf,
  cutOf,
  frTex,
} from '../../../../../../common/gameworld/grandZoom';
import { GENERATORS } from './waves';

const K = { cote: 'cote', pythagore: 'pythagore', precision: 'precision' };

// —— the machines: DATA only ——
export const SQUARES = [
  {
    area: 30,
    cap: 'Le potager',
    intro:
      'Un potager *carré* de $30$ m². Combien mesure son côté ? C’est *le nombre dont le carré est* $30$. Zoome sur la règle : en haut un nombre, en bas son carré.',
  },
  {
    area: 12,
    cap: 'Le tapis de gym',
    intro: 'Un tapis de gym carré de $12$ m². Son côté : le nombre dont le carré est $12$.',
  },
  {
    area: 55,
    cap: 'La piste de danse',
    intro: 'Une piste de danse carrée de $55$ m². Encadre son côté, puis donne-le au dixième près.',
  },
];
export const CABLES = [
  {
    dx: 4,
    dy: 2,
    cap: 'La tyrolienne',
    intro:
      'Une tyrolienne entre deux plates-formes : $4$ m en largeur, $2$ m en hauteur. D’abord son *carré* : glisse dans le cadre ce que Pythagore additionne.',
  },
  {
    dx: 5,
    dy: 3,
    cap: 'Le toboggan',
    intro: 'Un toboggan : $5$ m en largeur, $3$ m en hauteur. Quelle longueur de glisse ?',
  },
  {
    dx: 6,
    dy: 5,
    cap: 'La passerelle',
    intro: 'Une passerelle de corde : $6$ m en largeur, $5$ m en hauteur.',
  },
];
export const ORDERS = [
  {
    dx: 3,
    dy: 2,
    ask: 'exact',
    cap: 'Le plan de l’architecte',
    intro:
      'L’architecte écrit sur son plan *la valeur exacte* du hauban : $3$ m en largeur, $2$ m en hauteur. Calcule son carré, approche-le, puis donne ce qu’elle demande.',
  },
  {
    area: 50,
    ask: 'unit',
    cap: 'La clôture',
    intro:
      'Un enclos carré de $50$ m². Le vendeur de clôture veut le côté *à l’unité près*, en mètres entiers. Approche-le d’abord sur la règle.',
  },
  {
    dx: 6,
    dy: 2,
    ask: 'hundredth',
    askText: 'la longueur au centimètre près',
    cap: 'Le menuisier',
    intro:
      'Le menuisier coupe une rampe *au centimètre près* : $6$ m en largeur, $2$ m en hauteur. Un centimètre, c’est un centième de mètre.',
  },
];

// —— the written answers ——
export const W1 = { area: 45 }; // √45 ≈ 6,7
export const W2 = { dx: 7, dy: 4 }; // x² = 65, x ≈ 8,1
export const W3 = { area: 90 }; // √90 = 9,4868… : 9 ; 9,49
const D1 = cableOf(W1);
const D2 = cableOf(W2);
const D3 = cableOf(W3);
/** A length to the tenth as its two typed digits groups: the whole part, the tenths. */
const parts = (v, p = 1) => [Math.floor(v), Math.round((v - Math.floor(v)) * 10 ** p)];
const show = (d) => `$\\sqrt{${d.A2}} \\approx ${frTex(Math.round(d.root * 10000) / 10000)}$`;

export const WRITTEN = {
  cote: {
    intro: 'Sans règle qui zoome, comme sur ta copie : la valeur exacte, puis la valeur approchée.',
    prompt: `Un carré a pour aire $${D1.A2}$ cm². Donne la valeur exacte de son côté, puis sa valeur approchée au dixième près. La calculatrice affiche ${show(D1)}.`,
    template: [
      '√',
      { a: D1.A2 },
      ' cm, soit environ ',
      { a: parts(D1.tenth)[0] },
      ',',
      { a: parts(D1.tenth)[1] },
      ' cm',
    ],
    help: 'Le côté est le nombre dont le carré est l’aire. Pour le dixième, regarde le chiffre des centièmes.',
    bravo: `$\\sqrt{${D1.A2}} \\approx ${frTex(D1.tenth)}$ cm.`,
    lineText: `un carré de $${D1.A2}$ cm²`,
    evidence: numbersOf(K.cote, [D1.A2, ...parts(D1.tenth)]),
  },
  pythagore: {
    intro: 'Un triangle rectangle : d’abord le carré de la longueur.',
    prompt: `Un triangle rectangle a des côtés de l’angle droit de $${W2.dx}$ cm et $${W2.dy}$ cm. Calcule le carré de son hypoténuse $x$, puis $x$ au dixième près. La calculatrice affiche ${show(D2)}.`,
    template: ['x² = ', { a: D2.A2 }, ' donc x ≈ ', { a: parts(D2.tenth)[0] }, ',', { a: parts(D2.tenth)[1] }, ' cm'],
    help: `Ajoute les carrés : $${W2.dx}^{2} + ${W2.dy}^{2}$. Puis prends la racine carrée.`,
    bravo: `$x^{2} = ${W2.dx ** 2} + ${W2.dy ** 2} = ${D2.A2}$, donc $x = \\sqrt{${D2.A2}} \\approx ${frTex(D2.tenth)}$ cm.`,
    lineText: `côtés $${W2.dx}$ et $${W2.dy}$`,
    evidence: numbersOf(K.pythagore, [D2.A2, ...parts(D2.tenth)]),
  },
  precision: {
    intro: 'La même racine, deux précisions.',
    prompt: `La calculatrice affiche ${show(D3)}. Donne sa valeur approchée à l’unité près, puis au centième près.`,
    template: [
      'à l’unité : ',
      { a: cutOf(D3, 'unit').right },
      ' ; au centième : ',
      { a: parts(cutOf(D3, 'hundredth').right, 2)[0] },
      ',',
      { a: parts(cutOf(D3, 'hundredth').right, 2)[1] },
    ],
    help: 'À l’unité : regarde le chiffre des dixièmes. Au centième : regarde le chiffre des millièmes.',
    bravo: `$\\sqrt{${D3.A2}} \\approx ${cutOf(D3, 'unit').right}$ à l’unité près, et $${frTex(cutOf(D3, 'hundredth').right)}$ au centième près.`,
    lineText: `$\\sqrt{${D3.A2}}$`,
    evidence: numbersOf(K.precision, [cutOf(D3, 'unit').right, ...parts(cutOf(D3, 'hundredth').right, 2)]),
  },
};

// —— the exam sheet: the screen of a phone ——
export const PHONE = { dx: 7, dy: 15 }; // cm
const DP = cableOf(PHONE);
export const BREVET = {
  title: 'L’écran du téléphone',
  statement: `L’écran d’un téléphone est un rectangle de $${PHONE.dx}$ cm sur $${PHONE.dy}$ cm. Sa taille, c’est la longueur $x$ de sa diagonale.`,
  parts: [
    {
      key: K.pythagore,
      q: 'La diagonale partage l’écran en deux triangles rectangles. Calcule $x^{2}$.',
      template: ['x² = ', { a: DP.A2 }],
      help: `Ajoute les carrés des deux côtés : $${PHONE.dx}^{2} + ${PHONE.dy}^{2}$.`,
      ok: `$x^{2} = ${PHONE.dx ** 2} + ${PHONE.dy ** 2} = ${DP.A2}$.`,
      evidence: numbersOf(K.pythagore, [DP.A2]),
    },
    {
      key: K.cote,
      q: `Donne la valeur exacte de $x$, puis sa valeur approchée au dixième près. La calculatrice affiche ${show(DP)}.`,
      template: ['√', { a: DP.A2 }, ' ≈ ', { a: parts(DP.tenth)[0] }, ',', { a: parts(DP.tenth)[1] }, ' cm'],
      help: 'La longueur est le nombre dont le carré est celui que tu viens de calculer.',
      ok: `$x = \\sqrt{${DP.A2}} \\approx ${frTex(DP.tenth)}$ cm.`,
      evidence: numbersOf(K.cote, [DP.A2, ...parts(DP.tenth)]),
    },
    {
      key: K.precision,
      q: 'La fiche technique donne la diagonale en millimètres, au millimètre près. Qu’écrit-elle ?',
      template: ['environ ', { a: Math.round(DP.tenth * 10) }, ' mm'],
      help: 'Un millimètre est un dixième de centimètre : ta valeur au dixième, en millimètres.',
      ok: `$${frTex(DP.tenth)}$ cm, c’est $${Math.round(DP.tenth * 10)}$ mm.`,
      evidence: numbersOf(K.precision, [Math.round(DP.tenth * 10)]),
    },
  ],
};

// —— the warm-up ——
export const SKILLS = {
  carre: {
    name: 'Le carré d’un nombre',
    recall: 'Le carré d’un nombre est ce nombre multiplié par lui-même.',
    ex: '$7^{2} = 7 \\times 7 = 49$.',
    more: [
      { q: '$8^{2}$', o: ['$64$', '$16$', '$82$'], a: 0, why: '$8 \\times 8$.' },
      { q: '$11^{2}$', o: ['$121$', '$22$', '$111$'], a: 0, why: '$11 \\times 11$.' },
      { q: '$0{,}5^{2}$', o: ['$0{,}25$', '$1$', '$2{,}5$'], a: 0, why: '$0{,}5 \\times 0{,}5$.' },
    ],
    lesson: { title: 'Puissances (4e)', path: '/courses/college/4e/nombres_calculs/puissances-4e' },
  },
  racine: {
    name: 'La racine carrée',
    recall: 'La racine carrée de $a$ est le nombre positif dont le carré est $a$.',
    ex: '$\\sqrt{49} = 7$ parce que $7^{2} = 49$.',
    more: [
      { q: '$\\sqrt{25}$', o: ['$5$', '$12{,}5$', '$625$'], a: 0, why: '$5^{2} = 25$.' },
      { q: '$\\sqrt{100}$', o: ['$10$', '$50$', '$1\\,000$'], a: 0, why: '$10^{2} = 100$.' },
      { q: '$\\sqrt{1}$', o: ['$1$', '$0{,}5$', '$2$'], a: 0, why: '$1^{2} = 1$.' },
    ],
    lesson: { title: 'Racines carrées (4e)', path: '/courses/college/4e/nombres_calculs/racines-carrees-4e' },
  },
};
const QUESTIONS = [
  { skill: 'carre', q: '$6^{2}$, c’est…', o: ['$36$', '$12$', '$62$'], a: 0, why: '$6 \\times 6$.' },
  { skill: 'carre', q: '$9^{2}$, c’est…', o: ['$81$', '$18$', '$92$'], a: 0, why: '$9 \\times 9$.' },
  { skill: 'racine', q: '$\\sqrt{64}$, c’est…', o: ['$8$', '$32$', '$16$'], a: 0, why: '$8^{2} = 64$.' },
  {
    skill: 'racine',
    q: 'Le côté d’un carré d’aire $16$ cm² mesure…',
    o: ['$4$ cm', '$8$ cm', '$256$ cm'],
    a: 0,
    why: '$4 \\times 4 = 16$.',
  },
];
// after a wrong portal the world says what is wrong with HIS choice, one sentence per answer (`null`: the right
// one) — never the right answer (owner, 2026-12-02)
const NO = [
  [
    null,
    '$12$, c’est $6 \\times 2$ : un carré multiplie le nombre par lui-même.',
    'Tu as écrit le $6$ puis le $2$ : un carré est un produit.',
  ],
  [
    null,
    '$18$, c’est $9 \\times 2$ : un carré multiplie le nombre par lui-même.',
    'Tu as écrit le $9$ puis le $2$ : un carré est un produit.',
  ],
  [
    null,
    '$32$ est la moitié de $64$ : la racine carrée cherche le nombre dont le *carré* vaut $64$.',
    'Teste ton choix : $16^{2} = 256$, pas $64$.',
  ],
  [
    null,
    'Teste ton choix : un carré de côté $8$ cm a une aire de $64$ cm².',
    '$256$, c’est $16 \\times 16$ : tu as pris le carré de l’aire, on cherche le côté.',
  ],
];
export const QUIZ = QUESTIONS.map((it, k) => ({ ...it, no: NO[k] }));

const S0 = cableOf(SQUARES[0]);
const C0 = cableOf(CABLES[0]);
const O2 = cableOf(ORDERS[2]);

export const YARD = {
  title: 'Utiliser la racine carrée pour calculer une longueur',
  tagline: 'le carré, la racine, la précision',
  world: 'Le Grand Zoom',
  hello: 'Dernière montée du chapitre. Tiens *↑* pour monter, *←* *→* pour te diriger.',
  volley: {
    gen: runOf(GENERATORS, [
      ['carre', { key: K.cote }],
      ['encadrer', { key: K.cote }],
      ['hypo', { key: K.pythagore }],
      ['arrondir', { key: K.precision }],
    ]),
  },
  method:
    'La méthode : le carré de la longueur, sa racine carrée — la valeur exacte —, puis la valeur approchée que la question demande.',
  next: {
    title: 'Vers le brevet — Puissances et racine carrée',
    path: '/courses/college/3e/nombres_calculs/vers-le-brevet-puissances-et-racines',
  },
  goals: [
    'donner la valeur exacte puis une valeur approchée du côté d’un carré',
    'calculer une longueur avec Pythagore et la racine carrée',
    'choisir la précision que la question demande',
  ],
  steps: [
    {
      id: 'warm',
      name: 'Le décollage',
      icon: '⚡',
      module: 0,
      text: 'Quatre questions rapides : un carré, une racine qui tombe juste.',
      bravo: 'Les carrés parfaits sont là. Plus haut, un carré qui ne tombe pas juste.',
      quiz: { items: QUIZ, skills: SKILLS },
    },
    {
      id: 'k1',
      name: 'Le carré',
      icon: '🗝',
      module: 1,
      key: {
        id: K.cote,
        name: 'la clé du côté',
        rule: 'aire $a$ : le côté mesure $\\sqrt{a}$\non l’encadre, puis on l’approche',
      },
      // stated after the step, in the lesson window: what he has just lived
      lesson: {
        blocks: [
          [
            'Définition',
            'La *racine carrée* d’un nombre positif $a$, notée $\\sqrt{a}$, est le nombre positif dont le carré est $a$. Un carré d’aire $a$ a pour côté $\\sqrt{a}$.',
          ],
          [
            'Méthode',
            'Quand la racine ne tombe pas juste, on l’encadre entre deux entiers, puis on l’approche à la calculatrice.',
          ],
        ],
        example:
          '$4^{2} = 16$ et $5^{2} = 25$, donc $4 < \\sqrt{20} < 5$ ; la calculatrice donne $\\sqrt{20} \\approx 4{,}47$.',
      },
      bravo: `Aucun nombre à virgule n’a pour carré $${S0.A2}$ : la valeur exacte s’écrit $\\sqrt{${S0.A2}}$, et $${frTex(S0.tenth)}$ en est une valeur approchée.`,
      machine: { kind: 'cable', items: SQUARES },
    },
    {
      id: 'k2',
      name: 'Le câble',
      icon: '🗝',
      module: 2,
      key: {
        id: K.pythagore,
        name: 'la clé du câble',
        rule: 'Pythagore donne le carré de la longueur\nla racine carrée donne la longueur',
      },
      // stated after the step, in the lesson window: what he has just lived
      lesson: {
        blocks: [
          [
            'Méthode',
            'Dans un triangle rectangle, le théorème de Pythagore donne le *carré* de la longueur cherchée ; sa racine carrée donne la longueur.',
          ],
        ],
        example:
          'Côtés de l’angle droit $3$ m et $4$ m : $3^{2} + 4^{2} = 25$, donc le câble mesure $\\sqrt{25} = 5$ m.',
      },
      bravo: `$x^{2} = ${C0.dx ** 2} + ${C0.dy ** 2} = ${C0.A2}$, donc $x = \\sqrt{${C0.A2}}$ : d’abord le carré, ensuite la racine.`,
      machine: { kind: 'cable', items: CABLES },
    },
    {
      id: 'k3',
      name: 'La commande',
      icon: '🗝',
      module: 3,
      key: {
        id: K.precision,
        name: 'la clé de la précision',
        rule: 'valeur exacte : avec le symbole $\\sqrt{\\ }$\nvaleur approchée : à la précision demandée',
      },
      // stated after the step, in the lesson window: what he has just lived
      lesson: {
        blocks: [
          [
            'Vocabulaire',
            'La *valeur exacte* s’écrit avec le symbole $\\sqrt{\\ }$ ; une *valeur approchée* est un nombre décimal, donné à la précision demandée.',
          ],
        ],
        example: '$\\sqrt{50}$ est la valeur exacte ; au dixième près, $\\sqrt{50} \\approx 7{,}1$.',
      },
      bravo: `La même longueur, $\\sqrt{${O2.A2}}$ m, s’écrit $${frTex(cutOf(O2, 'hundredth').right)}$ m au centimètre près : c’est la question qui choisit.`,
      machine: { kind: 'cable', items: ORDERS },
    },
    {
      id: 'carnet',
      name: 'Le carnet de bord',
      icon: '✍️',
      text: 'Trois réponses à écrire, comme sur ta copie.',
      bravo: 'Avec la règle ou sur ta copie : le carré, la racine, la précision.',
      rounds: [() => written(WRITTEN.cote), () => written(WRITTEN.pythagore), () => written(WRITTEN.precision)],
    },
    {
      id: 'brevet',
      name: 'L’atelier : défi brevet',
      icon: '🎓',
      module: 5,
      text: 'Un problème comme sur le sujet : trois questions qui s’enchaînent.',
      bravo: 'Le carré, la valeur exacte, la valeur approchée : les trois clés.',
      rounds: [() => brevet(BREVET)],
    },
    {
      id: 'fiche',
      name: 'Le refuge : la fiche',
      icon: '📄',
      module: 4,
      text: 'Ta page de révision : les méthodes, un exemple, les pièges.',
      bravo: 'Tout est dans le refuge : la fiche reste ouverte depuis la carte.',
      rounds: [
        () =>
          fiche({
            rules: [
              {
                rule: 'aire $a$ : côté $\\sqrt{a}$',
                name: 'le côté d’un carré',
                ex: `$\\sqrt{${S0.A2}} \\approx ${frTex(S0.tenth)}$`,
              },
              {
                rule: 'le carré, puis la racine',
                name: 'avec Pythagore',
                ex: `$x^{2} = ${C0.A2}$ donc $x = \\sqrt{${C0.A2}}$`,
              },
              {
                rule: 'arrondir au plus proche',
                name: 'la valeur approchée',
                ex: `$\\sqrt{${C0.A2}} \\approx ${frTex(C0.tenth)}$`,
              },
              {
                rule: 'la question choisit',
                name: 'exacte ou approchée',
                ex: `$\\sqrt{${O2.A2}} \\approx ${frTex(cutOf(O2, 'hundredth').right)}$`,
              },
            ],
            example: [
              `$x^{2} = ${W2.dx}^{2} + ${W2.dy}^{2} = ${D2.A2}$`,
              `$x = \\sqrt{${D2.A2}}$`,
              `$x \\approx ${frTex(D2.tenth)}$`,
            ],
            traps: [
              'Diviser l’aire par 2 pour trouver le côté.',
              'Ajouter les longueurs au lieu de leurs carrés.',
              'Couper les chiffres sans regarder le suivant.',
            ],
            words: [
              ['valeur exacte', 'l’écriture avec le symbole √'],
              ['valeur approchée', 'un nombre décimal proche, annoncé par ≈'],
              ['au dixième près', 'un chiffre après la virgule'],
            ],
          }),
      ],
    },
  ],
};
