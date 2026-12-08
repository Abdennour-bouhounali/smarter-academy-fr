/**
 * Lesson 1 of « Résoudre des équations » (3e) — « Résoudre des problèmes avec des fractions », played in the flat world
 * « L’île aux énigmes » (`riddle-isle`). Every fraction the student reads or must find is COMPUTED exactly from the statement
 * it belongs to (`vault/math.js`).
 * Learning points: P1 choose the operation that translates a statement (🗝 operation); P2 a fraction of a quantity,
 * then a fraction of WHAT IS LEFT (🗝 reste); P3 a calculation led by the priorities, its result irreducible
 * (🗝 priorites).
 * Situation: a club's cash box of 180 €: a third for the jerseys, then a quarter of what is left for the snack — what
 * is left? The vault's gold bar is cut by hand: the second cut is made in what is left, not in the whole.
 */
import {
  text,
  forge,
  written,
  brevet,
  fiche,
  sorter,
  gauge,
  priority,
  plate,
  C,
  V,
  numbersOf,
  fractionOf,
  runOf,
} from '../../../../../../common/gameworld/riddleIsle';
import { GENERATORS } from './waves';

const K = { operation: 'operation', reste: 'reste', priorites: 'priorites' };
const { F, sub, mul, compute } = V;
const T = (f) => `$${V.fracT(f)}$`;
const t = (f) => `$${V.fracT(f, true)}$`;
/** What is left of the whole after the steps [{ frac, of }] (`locks.js › gauge`). */
const leftAfter = (steps) =>
  steps.reduce((rest, s) => sub(rest, mul(F(...s.frac), s.of === 'rest' ? rest : F(1))), F(1));

// —— the story and the gold bars ——
export const BOX = { value: 180, unit: '€' };
export const BARS = {
  club: [
    {
      frac: [1, 3],
      of: 'whole',
      label: 'maillots',
      say: `Le club dépense $\\dfrac{1}{3}$ de la caisse pour les maillots. Coupe le lingot, puis prends la part.`,
    },
    {
      frac: [1, 4],
      of: 'rest',
      label: 'goûter',
      say: 'Puis $\\dfrac{1}{4}$ DE CE QUI RESTE pour le goûter. Que faut-il couper ?',
    },
  ],
  second: [
    { frac: [2, 5], of: 'whole', label: 'loyer', say: 'D’abord $\\dfrac{2}{5}$ de la réserve pour le loyer.' },
    { frac: [1, 3], of: 'rest', label: 'matériel', say: 'Puis $\\dfrac{1}{3}$ de ce qui reste pour le matériel.' },
  ],
  halves: [
    { frac: [1, 2], of: 'whole', label: 'lundi', say: 'Lundi, on retire la moitié du lingot.' },
    { frac: [1, 2], of: 'rest', label: 'mardi', say: 'Mardi, la moitié de ce qui reste.' },
    { frac: [1, 2], of: 'rest', label: 'mercredi', say: 'Mercredi, encore la moitié de ce qui reste.' },
  ],
};
const CLUB_LEFT = leftAfter(BARS.club);
const CLUB_SECOND = mul(F(1, 4), sub(F(1), F(1, 3)));

// —— the calculations of key 3 ——
export const CALC = {
  first: [F(1, 2), '+', F(1, 2), '×', F(1, 3)],
  bracket: ['(', F(3, 4), '−', F(1, 4), ')', '×', F(2, 3)],
  negative: [F(-1, 3), '+', F(5, 6), '÷', F(5, 2)],
};

// —— the written answers ——
export const W1 = { a: F(2, 3), b: F(3, 4) }; // the 2/3 of 3/4 kg
export const W2 = { first: F(3, 5), then: F(1, 2) }; // 3/5 of a tank, then 1/2 of what is left
export const W3 = [F(1, 4), '+', F(3, 4), '×', F(1, 3)];
const W1_R = mul(W1.a, W1.b);
const W2_REST = sub(F(1), W2.first);
const W2_SECOND = mul(W2.then, W2_REST);
const W2_LEFT = sub(W2_REST, W2_SECOND);
const W3_R = compute(W3);

export const WRITTEN = {
  operation: {
    intro: 'Sans cartes, comme sur ta copie : écris le résultat, sous forme irréductible.',
    prompt: `Un sac contient ${t(W1.b)} de kg de farine. On en utilise les ${t(W1.a)}. Quelle masse utilise-t-on, en kg ?`,
    template: [`${T(W1.a)} $\\times$ ${T(W1.b)} $=$ `, { a: W1_R[0] }, ' / ', { a: W1_R[1] }],
    help: '« Les deux tiers DE » : un produit. Multiplie les numérateurs, les dénominateurs, puis simplifie.',
    bravo: `${t(W1_R)} kg : une partie du sac, donc moins que ${t(W1.b)} de kg.`,
    lineText: `les ${t(W1.a)} de ${t(W1.b)}`,
    evidence: fractionOf(K.operation, W1_R),
  },
  second: {
    intro: 'Sans lingot : la fraction du reste, écrite en fraction du tout.',
    prompt: `On vide les ${t(W2.first)} d’une cuve, puis ${t(W2.then)} de ce qui reste. Il restait ${t(W2_REST)} : quelle fraction de la cuve vide-t-on la seconde fois ?`,
    template: [`${T(W2.then)} $\\times$ ${T(W2_REST)} $=$ `, { a: W2_SECOND[0] }, ' / ', { a: W2_SECOND[1] }],
    help: '« De ce qui reste » : on multiplie par ce reste, puis on simplifie.',
    bravo: `${t(W2_SECOND)} de la cuve : la seconde fraction portait sur le reste.`,
    lineText: `${t(W2.then)} de ${t(W2_REST)}`,
    evidence: fractionOf(K.reste, W2_SECOND),
  },
  left: {
    intro: 'Et pour finir : ce qui reste dans la cuve.',
    prompt: `On a vidé ${t(W2.first)}, puis ${t(W2_SECOND)} de la cuve. Quelle fraction de la cuve reste-t-il ?`,
    template: ['il reste ', { a: W2_LEFT[0] }, ' / ', { a: W2_LEFT[1] }, ' de la cuve'],
    help: `$1 - $ ${T(W2.first)} $-$ ${T(W2_SECOND)} : mets tout sur le même dénominateur.`,
    bravo: `Il reste ${t(W2_LEFT)} de la cuve.`,
    lineText: 'ce qui reste',
  },
  priorites: {
    intro: 'Sans la machine : mène le calcul sur ta feuille, puis écris le résultat irréductible.',
    prompt: `Calcule $A = ${V.exprT(W3)}$.`,
    template: ['A = ', { a: W3_R[0] }, ' / ', { a: W3_R[1] }],
    help: 'La multiplication d’abord, puis l’addition ; simplifie à la fin.',
    bravo: `$A = ${V.fracT(W3_R)}$ : le produit valait ${t(mul(F(3, 4), F(1, 3)))}.`,
    lineText: `$A = ${V.exprT(W3)}$`,
    evidence: fractionOf(K.priorites, W3_R, { at: [0, 1] }),
  },
};

// —— the exam sheet: the budget of an outing ——
export const TRIP = { total: 240, bus: F(3, 8), entry: F(2, 5) };
const TRIP_REST = sub(F(1), TRIP.bus);
const TRIP_ENTRY = mul(TRIP.entry, TRIP_REST);
const TRIP_LEFT = sub(TRIP_REST, TRIP_ENTRY);
const euros = (f) => (TRIP.total * f[0]) / f[1];
export const BREVET = {
  title: 'Le budget d’une sortie',
  statement: `Une classe a <b>${TRIP.total} €</b>. Elle dépense les ${t(TRIP.bus)} pour le car, puis les ${t(TRIP.entry)} de ce qui reste pour le musée.`,
  parts: [
    {
      key: K.operation,
      q: 'Combien coûte le car, en euros ?',
      template: ['car : ', { a: euros(TRIP.bus) }, ' €'],
      help: `Les ${t(TRIP.bus)} DE ${TRIP.total} : un produit.`,
      ok: `$${V.fracT(TRIP.bus)} \\times ${TRIP.total} = ${euros(TRIP.bus)}$ €`,
      evidence: numbersOf(K.operation, [euros(TRIP.bus)]),
    },
    {
      key: K.reste,
      q: 'Quelle fraction de la somme de départ les entrées représentent-elles ?',
      template: ['entrées : ', { a: TRIP_ENTRY[0] }, ' / ', { a: TRIP_ENTRY[1] }, ' de la somme'],
      help: `Après le car, il reste ${t(TRIP_REST)} de la somme : les entrées en prennent les ${t(TRIP.entry)}.`,
      ok: `$${V.fracT(TRIP.entry)} \\times ${V.fracT(TRIP_REST)} = ${V.fracT(TRIP_ENTRY)}$`,
      evidence: fractionOf(K.reste, TRIP_ENTRY),
    },
    {
      key: K.priorites,
      q: 'Combien d’euros reste-t-il après ces deux dépenses ?',
      template: ['il reste ', { a: euros(TRIP_LEFT) }, ' €'],
      help: `Les ${t(TRIP_LEFT)} de ${TRIP.total} €.`,
      ok: `$${V.fracT(TRIP_LEFT)} \\times ${TRIP.total} = ${euros(TRIP_LEFT)}$ €`,
    },
  ],
};

// —— drawings ——
const W = (x, fill = '#fff') => ((x.style.fill = fill), x);
const board = (x, y, w, h, lines) => {
  plate(x, y, w, h);
  lines.forEach((l, i) => W(text(l, x + w / 2, y + 44 + i * 34, i === 0 ? 22 : 20), C.ink));
};

const PATHS = {
  irreductible: {
    title: 'Rendre une fraction irréductible',
    path: '/courses/college/3e/nombres_calculs/fraction-irreductible',
  },
};
export const SKILLS = {
  simplifier: {
    name: 'Simplifier une fraction',
    recall: 'On divise le numérateur et le dénominateur par un même diviseur commun, jusqu’à ce qu’il n’y en ait plus.',
    ex: '$\\frac{12}{18} = \\frac{2}{3}$ : on a divisé par 6.',
    lesson: PATHS.irreductible,
    more: [
      { q: '$\\frac{6}{8}$', o: ['$\\frac{3}{4}$', '$\\frac{2}{4}$', '$\\frac{6}{4}$'], a: 0, why: 'On divise par 2.' },
      {
        q: '$\\frac{15}{20}$',
        o: ['$\\frac{3}{4}$', '$\\frac{5}{10}$', '$\\frac{3}{5}$'],
        a: 0,
        why: 'On divise par 5.',
      },
      {
        q: '$\\frac{9}{27}$',
        o: ['$\\frac{1}{3}$', '$\\frac{3}{9}$', '$\\frac{1}{9}$'],
        a: 0,
        why: 'On divise par 9.',
      },
    ],
  },
  produit: {
    name: 'Multiplier deux fractions',
    recall: 'On multiplie les numérateurs entre eux et les dénominateurs entre eux.',
    ex: '$\\frac{2}{3} \\times \\frac{4}{5} = \\frac{8}{15}$.',
    lesson: PATHS.irreductible,
    more: [
      {
        q: '$\\frac{1}{2} \\times \\frac{1}{3}$',
        o: ['$\\frac{1}{6}$', '$\\frac{2}{5}$', '$\\frac{1}{5}$'],
        a: 0,
        why: '$1 \\times 1$ sur $2 \\times 3$.',
      },
      {
        q: '$\\frac{3}{4} \\times \\frac{1}{2}$',
        o: ['$\\frac{3}{8}$', '$\\frac{4}{6}$', '$\\frac{3}{6}$'],
        a: 0,
        why: '$3 \\times 1$ sur $4 \\times 2$.',
      },
      {
        q: '$\\frac{2}{5} \\times 10$',
        o: ['4', '20', '$\\frac{2}{50}$'],
        a: 0,
        why: '$10 \\div 5 = 2$, puis $2 \\times 2$.',
      },
    ],
  },
  somme: {
    name: 'Ajouter deux fractions',
    recall: 'On les met au même dénominateur, puis on ajoute les numérateurs.',
    ex: '$\\frac{1}{2} + \\frac{1}{4} = \\frac{2}{4} + \\frac{1}{4} = \\frac{3}{4}$.',
    lesson: PATHS.irreductible,
    more: [
      {
        q: '$\\frac{1}{3} + \\frac{1}{3}$',
        o: ['$\\frac{2}{3}$', '$\\frac{2}{6}$', '$\\frac{1}{6}$'],
        a: 0,
        why: 'Même dénominateur : on ajoute les numérateurs.',
      },
      {
        q: '$\\frac{1}{2} + \\frac{1}{6}$',
        o: ['$\\frac{2}{3}$', '$\\frac{2}{8}$', '$\\frac{1}{4}$'],
        a: 0,
        why: '$\\frac{3}{6} + \\frac{1}{6} = \\frac{4}{6}$.',
      },
      {
        q: '$1 - \\frac{3}{5}$',
        o: ['$\\frac{2}{5}$', '$\\frac{3}{5}$', '$\\frac{4}{5}$'],
        a: 0,
        why: '$\\frac{5}{5} - \\frac{3}{5}$.',
      },
    ],
  },
};
const QUESTIONS = [
  {
    skill: 'simplifier',
    q: '$\\frac{4}{6}$',
    o: ['$\\frac{2}{3}$', '$\\frac{1}{3}$', '$\\frac{4}{3}$'],
    a: 0,
    why: 'On divise le numérateur et le dénominateur par 2.',
  },
  {
    skill: 'simplifier',
    q: '$\\frac{10}{25}$',
    o: ['$\\frac{2}{5}$', '$\\frac{1}{5}$', '$\\frac{5}{10}$'],
    a: 0,
    why: 'On divise par 5.',
  },
  {
    skill: 'produit',
    q: '$\\frac{2}{3} \\times \\frac{1}{4}$',
    o: ['$\\frac{1}{6}$', '$\\frac{3}{7}$', '$\\frac{2}{7}$'],
    a: 0,
    why: '$\\frac{2}{12}$, qui se simplifie en $\\frac{1}{6}$.',
  },
  {
    skill: 'produit',
    q: '$\\frac{3}{4}$ de 20',
    o: ['15', '5', '60'],
    a: 0,
    why: '$20 \\div 4 = 5$, puis $3 \\times 5$.',
  },
  {
    skill: 'somme',
    q: '$\\frac{1}{4} + \\frac{1}{2}$',
    o: ['$\\frac{3}{4}$', '$\\frac{2}{6}$', '$\\frac{1}{3}$'],
    a: 0,
    why: '$\\frac{1}{4} + \\frac{2}{4}$.',
  },
  {
    skill: 'somme',
    q: '$1 - \\frac{1}{3}$',
    o: ['$\\frac{2}{3}$', '$\\frac{1}{3}$', '$\\frac{3}{2}$'],
    a: 0,
    why: '$\\frac{3}{3} - \\frac{1}{3}$.',
  },
];
// after a wrong board the island says what is wrong with HIS choice, one sentence per answer (`null`: the right
// one) — never the right answer (owner, 2026-12-02)
const NO = [
  [
    null,
    'Tu as divisé le numérateur par 4 et le dénominateur par 2 : il faut diviser les deux par le même nombre.',
    'Tu n’as divisé que le dénominateur : la fraction obtenue n’est plus égale à $\\frac{4}{6}$.',
  ],
  [
    null,
    'Tu as divisé 10 par 10 et 25 par 5 : il faut le même diviseur en haut et en bas.',
    '$\\frac{5}{10}$ vaut un demi, alors que $\\frac{10}{25}$ est plus petit qu’un demi.',
  ],
  [
    null,
    'Tu as ajouté les numérateurs et les dénominateurs : dans un produit, on multiplie.',
    'En haut tu as multiplié, en bas tu as ajouté : les dénominateurs aussi se multiplient.',
  ],
  [
    null,
    '5, c’est un seul quart de 20 : il en faut trois.',
    'Tu as multiplié par 3 sans diviser par 4 : les trois quarts de 20 sont plus petits que 20.',
  ],
  [
    null,
    'Tu as ajouté les numérateurs entre eux et les dénominateurs entre eux : il faut d’abord le même dénominateur.',
    '$\\frac{1}{3}$ est plus petit que $\\frac{1}{2}$ : une somme de fractions positives dépasse chacun de ses termes.',
  ],
  [
    null,
    '$\\frac{1}{3}$, c’est ce que tu retires : cherche ce qui reste.',
    '$\\frac{3}{2}$ est plus grand que 1 : après avoir retiré, il reste moins que 1.',
  ],
];
export const QUIZ = QUESTIONS.map((q, k) => ({ ...q, no: NO[k] }));

export const YARD = {
  title: 'Résoudre des problèmes avec des fractions',
  tagline: 'choisir l’opération, puis calculer',
  world: 'L’île aux énigmes',
  // between two steps, Coco the parrot throws the answers of a quick question at Zéro (the runs' own waves)
  volley: {
    gen: runOf(GENERATORS, [
      ['operation', { key: K.operation }],
      ['reste', { key: K.reste }],
      ['priorite', { key: K.priorites }],
      ['quantite', { key: K.operation }],
      ['duReste', { key: K.reste }],
    ]),
  },
  hello:
    'Bienvenue sur l’île aux énigmes ! Ici, un lingot se partage à la main : attention à ce que l’on coupe. Avance avec *→*, saute avec *↑*.',
  next: {
    title: 'Mettre un problème en équation',
    path: '/courses/college/3e/nombres_calculs/mettre-un-probleme-en-equation',
  },
  goals: [
    'lire dans l’énoncé l’opération à faire',
    'calculer une fraction d’une quantité, puis une fraction du reste',
    'mener un calcul dans l’ordre des priorités',
  ],
  steps: [
    {
      id: 'warm',
      name: 'Échauffement',
      icon: '⚡',
      module: 0,
      gesture: 'toucher',
      text: 'Six questions rapides : simplifier, multiplier, ajouter des fractions.',
      bravo: 'Les fractions répondent. La suite : des problèmes.',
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
      name: 'Quelle opération ?',
      icon: '🗝',
      module: 1,
      gesture: 'glisser les cartes',
      key: {
        id: K.operation,
        name: 'la clé des mots',
        rule: '« de » se lit « fois »\nen tout : $+$ ; il reste : $-$',
      },
      // stated after the step, in the lesson window: what he has just lived
      lesson: {
        blocks: [
          [
            'Méthode',
            'Dans un énoncé, « de » se lit « fois » : une fraction *d’une* quantité, c’est un produit. « En tout » appelle une addition, « il reste » une soustraction.',
          ],
          [
            'Attention',
            'Avant de calculer, demande-toi de *quoi* on prend la fraction : du tout, ou d’une partie seulement.',
          ],
        ],
        example: `Les ${T(W1.a)} de ${T(W1.b)} de kilo : ${T(W1.a)} $\\times$ ${T(W1.b)} $=$ ${T(W1_R)} de kilo.`,
      },
      text: 'Chaque énoncé appelle une opération. Glisse-le vers la sienne.',
      bet: {
        q: '« Les deux tiers d’un sac de trois quarts de kilo. » Quelle opération ?',
        o: ['une addition', 'une multiplication', 'une soustraction'],
        a: 1,
      },
      rounds: [
        () =>
          sorter({
            intro: 'Lis chaque énoncé : quels mots disent l’opération ? Glisse la carte.',
            lineText: 'les mots de l’énoncé',
            bins: [
              { id: '+', label: 'une somme  +' },
              { id: '-', label: 'une différence  −' },
              { id: '*', label: 'un produit  ×' },
              { id: '/', label: 'un quotient  ÷' },
            ],
            cards: [
              {
                t: '3/4 L de jus, puis 1/2 L :\ncombien en tout ?',
                bin: '+',
                why: '« En tout » : on réunit deux quantités.',
              },
              {
                t: 'les 2/3 d’un gâteau\nde 3/4 de kg',
                bin: '*',
                why: '« Les deux tiers DE » : on prend une partie, c’est un produit.',
              },
              {
                t: '5/6 h prévues, 1/4 h faite :\ncombien reste-t-il ?',
                bin: '-',
                why: '« Il reste » : on enlève ce qui est fait.',
              },
              {
                t: 'des verres de 1/8 L\ndans 3/4 L de sirop',
                bin: '/',
                why: '« Combien de fois 1/8 dans 3/4 » : un quotient.',
              },
              { t: 'la moitié\ndes 3/5 d’un terrain', bin: '*', why: '« La moitié DE » : un produit.' },
              { t: '7/10 du trajet, puis 1/5 :\nquelle part au total ?', bin: '+', why: '« Au total » : une somme.' },
            ],
            bravo: 'Les mots disent l’opération : en tout, il reste, de, combien de fois.',
          }),
        () =>
          forge({
            intro: 'Six énoncés rangés. Écris TA règle pour lire l’opération.',
            evidence: {
              head: ['les mots', 'l’opération'],
              rows: [
                ['en tout, au total', 'une somme'],
                ['il reste', 'une différence'],
                ['les deux tiers de…', 'un produit'],
                ['combien de fois … dans …', 'un quotient'],
              ],
            },
            sentence: [
              'Prendre une fraction DE quelque chose, c’est ',
              { id: 'd', o: ['multiplier', 'ajouter', 'soustraire'], a: 'multiplier' },
              '. Chercher « combien de fois » une quantité tient dans une autre, c’est ',
              { id: 'q', o: ['diviser', 'multiplier'], a: 'diviser' },
              '.',
            ],
            idle: () => board(60, 170, 360, 150, ['les 2/3 de 3/4 kg', 'plus petit que 3/4 kg…', 'quelle opération ?']),
            lineText: '« de » = ?',
            test: (p) =>
              p.d !== 'multiplier'
                ? {
                    ok: false,
                    msg: 'Les deux tiers d’un sac pèsent MOINS que le sac : ni une somme, ni une différence de fractions.',
                  }
                : p.q !== 'diviser'
                  ? { ok: false, msg: 'Des verres de 1/8 L dans 3/4 L : il en faut 6. C’est 3/4 divisé par 1/8.' }
                  : { ok: true, line: `les ${t(W1.a)} de ${t(W1.b)} $=$ ${t(W1.a)} $\\times$ ${t(W1.b)}` },
            seal: {
              name: 'la clé des mots',
              rule: '« de » se lit « fois » ; « combien de fois » se lit « divisé par »',
            },
          }),
        () => written(WRITTEN.operation),
      ],
    },
    {
      id: 'k2',
      name: 'Le lingot partagé',
      icon: '🗝',
      module: 2,
      gesture: 'couper le lingot · choisir les parts',
      key: {
        id: K.reste,
        name: 'la clé du reste',
        rule: 'une fraction du reste\nse multiplie par ce reste',
      },
      // stated after the step, in the lesson window: what he has just lived
      lesson: {
        blocks: [
          [
            'Méthode',
            'Une fraction *de ce qui reste* : on calcule d’abord le reste, puis on multiplie la fraction par ce reste.',
          ],
          [
            'Attention',
            'La seconde part ne se prend pas dans le tout : un quart du reste est plus petit qu’un quart du tout.',
          ],
        ],
        example: `La caisse du club : ${T(F(...BARS.club[0].frac))} pour les maillots, il reste ${T(sub(F(1), F(...BARS.club[0].frac)))}. Le goûter : ${T(F(...BARS.club[1].frac))} $\\times$ ${T(sub(F(1), F(...BARS.club[0].frac)))} $=$ ${T(CLUB_SECOND)} de la caisse. Il reste ${T(CLUB_LEFT)} de la caisse, soit $${BOX.value * V.valueOf(CLUB_LEFT)}$ €.`,
      },
      text: 'Coupe le lingot en parts égales, prends celles qu’il faut. À la seconde coupe : attention à CE que tu coupes.',
      bet: {
        q: 'On prend un tiers d’un lingot, puis un quart de ce qui reste. Quelle part du lingot a-t-on prise en tout ?',
        o: ['sept douzièmes', 'la moitié', 'deux septièmes'],
        a: 1,
      },
      rounds: [
        () =>
          gauge({
            intro: `Le lingot vaut la caisse du club : ${BOX.value} €. Fais les deux dépenses de Jade, à la main.`,
            whole: BOX,
            steps: BARS.club,
            bravo: `Il reste ${V.fracS(CLUB_LEFT)} de la caisse, soit ${(BOX.value * CLUB_LEFT[0]) / CLUB_LEFT[1]} € : le quart du reste valait ${V.fracS(CLUB_SECOND)} du tout, pas un quart.`,
          }),
        () =>
          gauge({
            intro: 'Une autre réserve : 150 €. Le loyer, puis le matériel.',
            whole: { value: 150, unit: '€' },
            steps: BARS.second,
          }),
        () =>
          gauge({
            intro: 'Trois jours de suite, on retire la moitié de ce qui reste. Que reste-t-il mercredi soir ?',
            steps: BARS.halves,
          }),
        () =>
          forge({
            intro: 'Trois lingots coupés. Écris TA règle pour « une fraction de ce qui reste ».',
            evidence: {
              head: ['l’énoncé', 'la seconde part, en fraction du tout'],
              rows: [
                ['1/3, puis 1/4 du reste', V.fracS(CLUB_SECOND)],
                ['2/5, puis 1/3 du reste', V.fracS(mul(F(1, 3), F(3, 5)))],
                ['1/2, puis 1/2 du reste', V.fracS(F(1, 4))],
              ],
            },
            sentence: [
              'Après avoir pris $\\frac{1}{3}$, il reste ',
              { id: 'r', o: ['$1 - \\frac{1}{3}$', '$\\frac{1}{3}$'], a: '$1 - \\frac{1}{3}$' },
              '. Prendre $\\frac{1}{4}$ de ce reste, c’est ',
              {
                id: 'o',
                o: ['multiplier $\\frac{1}{4}$ par ce reste', 'ajouter $\\frac{1}{4}$ à $\\frac{1}{3}$'],
                a: 'multiplier $\\frac{1}{4}$ par ce reste',
              },
              '.',
            ],
            idle: () => board(60, 170, 360, 150, ['1/3, puis 1/4 du reste', 'le quart…', 'de quoi ?']),
            lineText: 'une fraction du reste',
            test: (p) =>
              p.r !== '$1 - \\frac{1}{3}$'
                ? { ok: false, msg: 'Sur le lingot, après le tiers pris, il restait deux parts sur trois.' }
                : p.o !== 'multiplier $\\frac{1}{4}$ par ce reste'
                  ? {
                      ok: false,
                      msg: `Sur le lingot, le quart du reste valait ${V.fracS(CLUB_SECOND)} du tout : c’est $\\frac{1}{4} \\times \\frac{2}{3}$.`,
                    }
                  : { ok: true, line: `$\\dfrac{1}{4} \\times \\dfrac{2}{3} = ${V.fracT(CLUB_SECOND)}$` },
            seal: { name: 'la fraction du reste', rule: 'on multiplie la fraction par ce qui reste' },
          }),
        () => written(WRITTEN.second),
        () => written(WRITTEN.left),
      ],
    },
    {
      id: 'k3',
      name: 'Une opération à la fois',
      icon: '🗝',
      module: 3,
      gesture: 'cliquer l’opération à faire en premier',
      key: {
        id: K.priorites,
        name: 'la clé des priorités',
        rule: 'parenthèses, puis $\\times$ et $\\div$, puis $+$ et $-$\nrésultat irréductible',
      },
      // stated after the step, in the lesson window: what he has just lived
      lesson: {
        blocks: [
          [
            'Méthode',
            'Dans un calcul : d’abord les parenthèses, puis les multiplications et les divisions, enfin les additions et les soustractions.',
          ],
          ['À retenir', 'On donne le résultat sous sa forme irréductible : on simplifie jusqu’au bout.'],
        ],
        example: `${T(CALC.first[0])} $+$ ${T(CALC.first[2])} $\\times$ ${T(CALC.first[4])} $=$ ${T(CALC.first[0])} $+$ ${T(mul(CALC.first[2], CALC.first[4]))} $=$ ${T(compute(CALC.first))} : la multiplication d’abord.`,
      },
      text: 'La machine fait UNE opération à la fois. À toi de dire laquelle vient en premier.',
      bet: {
        q: `Combien vaut $${V.exprT(CALC.first)}$ ?`,
        o: [t(F(1, 3)), t(compute(CALC.first)), t(F(1, 6))],
        a: 1,
      },
      rounds: [
        () =>
          priority({
            expr: CALC.first,
            intro: 'Clique l’opération à faire en premier. La machine la fait, et simplifie.',
          }),
        () => priority({ expr: CALC.bracket, name: 'B', intro: 'Des parenthèses : qu’est-ce qui passe d’abord ?' }),
        () =>
          priority({
            expr: CALC.negative,
            name: 'C',
            intro: 'Un nombre négatif et une division. Toujours une opération à la fois.',
          }),
        () =>
          forge({
            intro: 'Trois calculs menés. Écris TA règle.',
            evidence: {
              head: ['le calcul', 'la première opération'],
              rows: [
                [`$${V.exprT(CALC.first)}$`, 'la multiplication'],
                [`$${V.exprT(CALC.bracket)}$`, 'la parenthèse'],
                [`$${V.exprT(CALC.negative)}$`, 'la division'],
              ],
            },
            sentence: [
              'Je calcule d’abord ',
              { id: 'a', o: ['les parenthèses', 'ce qui est écrit à gauche'], a: 'les parenthèses' },
              ', puis ',
              {
                id: 'b',
                o: ['les multiplications et les divisions', 'les additions et les soustractions'],
                a: 'les multiplications et les divisions',
              },
              '. Je donne le résultat sous forme ',
              { id: 'c', o: ['irréductible', 'non simplifiée'], a: 'irréductible' },
              '.',
            ],
            idle: () => board(60, 170, 360, 150, [`$${V.exprT(CALC.first)}$`, 'par quoi commencer ?']),
            lineText: 'les priorités',
            test: (p) =>
              p.a !== 'les parenthèses'
                ? {
                    ok: false,
                    msg: 'Dans le calcul B, la machine refusait la multiplication tant que la parenthèse n’était pas calculée.',
                  }
                : p.b !== 'les multiplications et les divisions'
                  ? {
                      ok: false,
                      msg: 'Dans le premier calcul, la machine refusait l’addition : le produit passait d’abord.',
                    }
                  : p.c !== 'irréductible'
                    ? { ok: false, msg: 'La machine simplifiait chaque résultat : une fraction se donne irréductible.' }
                    : { ok: true },
            seal: { name: 'les priorités', rule: 'parenthèses, puis × et ÷, puis + et − ; résultat irréductible' },
          }),
        () => written(WRITTEN.priorites),
      ],
    },
    {
      id: 'brevet',
      place: 'lighthouse',
      name: 'Défi brevet',
      icon: '🎓',
      module: 5,
      gesture: 'écrire',
      text: 'Le budget d’une sortie, comme sur le sujet : quatre questions qui s’enchaînent.',
      bravo: 'Une fraction, puis une fraction du reste : c’est un classique du brevet.',
      rounds: [() => brevet(BREVET)],
    },
    {
      id: 'fiche',
      place: 'chest',
      name: 'La fiche',
      icon: '📄',
      module: 4,
      text: 'Ta page de révision : les mots, le reste, les priorités.',
      rounds: [
        () =>
          fiche({
            rules: [
              {
                rule: '« de » se lit « fois »',
                name: 'choisir l’opération',
                ex: `les ${t(W1.a)} de ${t(W1.b)} $=$ ${t(W1_R)}`,
              },
              {
                rule: 'reste $= 1 -$ la fraction prise',
                name: 'ce qui reste',
                ex: `après ${t(F(1, 3))}, il reste ${t(F(2, 3))}`,
              },
              {
                rule: 'fraction $\\times$ reste',
                name: 'une fraction du reste',
                ex: `${t(F(1, 4))} de ${t(F(2, 3))} $=$ ${t(CLUB_SECOND)}`,
              },
              {
                rule: 'parenthèses, $\\times$ $\\div$, puis $+$ $-$',
                name: 'les priorités',
                ex: `$${V.exprT(CALC.first)} = ${V.fracT(compute(CALC.first))}$`,
              },
            ],
            example: [
              `${BOX.value} € : ${t(F(1, 3))} puis ${t(F(1, 4))} du reste`,
              `maillots : ${BOX.value / 3} € ; il reste ${(BOX.value * 2) / 3} €`,
              `goûter : ${(BOX.value * 2) / 3 / 4} € ; il reste ${(BOX.value * CLUB_LEFT[0]) / CLUB_LEFT[1]} €`,
            ],
            traps: [
              'Ajouter deux fractions qui ne portent pas sur le même tout.',
              'Calculer de gauche à droite sans regarder les priorités.',
              'Oublier de simplifier le résultat.',
            ],
            words: [
              ['fraction irréductible', 'qu’on ne peut plus simplifier'],
              ['le reste', 'le tout moins ce qui est pris'],
              ['priorité', 'l’opération à faire en premier'],
            ],
          }),
      ],
    },
  ],
};
