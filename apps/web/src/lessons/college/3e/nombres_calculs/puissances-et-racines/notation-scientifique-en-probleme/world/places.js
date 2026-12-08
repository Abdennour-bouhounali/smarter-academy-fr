/**
 * Lesson 2 of « Puissances et racine carrée » in « LE MONDE RÉGLABLE » (`tunable-world`, GAME_WORLD.md « Le monde
 * réglable »): the ROAD of places Zéro travels — the chapter's story, « Le labo de sciences »: for its open day the
 * science club shows the sizes of things, from the microscope to the telescope, and he walks from one board of the
 * lab to the next. Written by hand (the compiler's `world/index.js` reads `ROAD`). Every measure a place shows is
 * DATA here (`sci.js` computes and refuses); `places.test.js` computes each answer again. The climb of « Le Grand
 * Zoom » stays playable at `?monde=zoom`.
 *   1 « Le mur des mesures »     a measure in decimal writing: he chooses the number in front, the sign of the
 *                                 exponent and its value; his writing is unfolded and a pin lands on the ruler of
 *                                 powers of ten; one launch → 🗝 ecrire (P1).
 *   2 « Le tableau de calcul »   a product or a quotient of two scientific writings: the numbers together, the
 *                                 powers together, ONE digit in front; one launch → 🗝 calculer (P2).
 *   3 « Combien de fois ? »      two measures: he chooses the operation — a quotient —, then its result; one launch
 *                                 → 🗝 ordre (P3).
 *   4–6                           the yard's written answers, the brevet challenge, the fiche (the kit's rounds).
 */
import { numbersOf, written } from '../../../../../../common/gameworld/grandZoom';
import { answerOf, calcTex, decTex, frontTex, targetOf } from '../../../../../../common/gameworld/tunable/sci/sci';
import { PRODUCTS, QUIZ, RATIOS, SKILLS, TARGETS, WRITTEN, YARD } from './yard';

const K = { ecrire: 'ecrire', calculer: 'calculer', ordre: 'ordre' };
const NB = ' '; // before : and units, inside « »
const NN = ' '; // before ? ! ;
const stepOf = (id) => YARD.steps.find((s) => s.id === id);
const M = (s) => `$${s}$`;
const HOST = 'Inès, du club sciences';
const mils = (a) => Math.round(a * 1000);
/** The claim of a one-launch answer: the numbers `sci.js › answerOf` gives for that goal. */
const claim = (key, kind) => (n) => numbersOf(key, answerOf({ kind }, n));
const sci = (kind, n) => {
  const T = targetOf({ kind }, n);
  return `${frontTex(T.c)} \\times 10^{${T.e}}`;
};

// —— the measures: DATA only ——
const size = (a, e, unit, name, text) => ({ a, e, unit, name, text });
/** The wall of measures: the yard's three targets, and others of the lab. */
export const MESURES = {
  write: [
    ...TARGETS.map((t) => size(t.a, t.e, t.unit, t.name, t.what)),
    size(7, -5, 'm', 'le cheveu', 'Un cheveu a une épaisseur de'),
  ],
  once: [
    size(1.28, 4, 'km', 'la Terre', 'La Terre a un diamètre de'),
    size(8, -6, 'm', 'le globule rouge', 'Un globule rouge mesure'),
    size(4.5, 9, 'km', 'Neptune', 'Neptune est à'),
    size(5, -4, 'm', 'le grain de sable', 'Un grain de sable fin mesure'),
  ],
};
/** The calculation board: products and quotients of two scientific writings. */
export const CALCULS = {
  calc: [
    PRODUCTS[0],
    PRODUCTS[1],
    { a: 8, m: 9, b: 4, n: 4, op: 'quot' },
    PRODUCTS[2],
    { a: 1.2, m: 3, b: 4, n: -2, op: 'quot' },
  ],
  once: [
    { a: 6, m: 5, b: 5, n: 2, op: 'prod' },
    { a: 9, m: 6, b: 3, n: -2, op: 'quot' },
    { a: 4, m: -3, b: 5, n: -4, op: 'prod' },
    { a: 2, m: 4, b: 8, n: 7, op: 'quot' },
  ],
};
/** « Combien de fois ? »: two measures, the big one first. */
export const FOIS = {
  // the host's bubble writes no bold: the yard's stars are taken off
  times: RATIOS.map(({ a, m, b, n, text }) => ({ a, m, b, n, text: text.replace(/\*/g, '') })),
  once: [
    {
      a: 9,
      m: 8,
      b: 3,
      n: 5,
      text: `Un fleuve apporte $9 \\times 10^{8}$${NB}L d’eau en une heure${NN}; une citerne en contient $3 \\times 10^{5}$${NB}L. Combien de citernes cela remplit-il${NN}?`,
    },
    {
      a: 4.8,
      m: -3,
      b: 8,
      n: -6,
      text: `Une goutte d’eau a un diamètre de $4{,}8 \\times 10^{-3}$${NB}m${NN}; un globule rouge, $8 \\times 10^{-6}$${NB}m. Combien de globules bout à bout dans la goutte${NN}?`,
    },
    {
      a: 3.6,
      m: 9,
      b: 1.2,
      n: 4,
      text: `Une bibliothèque numérique occupe $3{,}6 \\times 10^{9}$${NB}octets${NN}; une page, $1{,}2 \\times 10^{4}$${NB}octets. Combien de pages contient-elle${NN}?`,
    },
  ],
};

const measure = (n) => `${n.text} ${M(decTex(mils(n.a), n.e))}${NB}${n.unit}.`;
const [L1, L2] = MESURES.write;
const [, C2] = CALCULS.calc;
const [F1] = FOIS.times;
const T2 = targetOf({ kind: 'calc' }, C2);

const mur = {
  id: 'mesures',
  travel: 'walk', // indoors: he walks through the collège to the science lab
  name: 'Le mur des mesures',
  art: 'reglepuissances',
  module: 1,
  key: stepOf('k1').key,
  bravo: `Un seul chiffre non nul avant la virgule, et l’exposant compte les rangs${NB}: positif pour le très grand, négatif pour le très petit.`,
  lesson: {
    blocks: stepOf('k1').lesson.blocks,
    example: () =>
      `${measure(L1)} ${M(`${decTex(mils(L1.a), L1.e)} = ${sci('write', L1)}`)}. ${measure(L2)} ${M(`${decTex(mils(L2.a), L2.e)} = ${sci('write', L2)}`)}.`,
    x: 0,
  },
  scene: {
    kind: 'sci',
    host: HOST,
    goals: [
      {
        kind: 'write',
        pool: MESURES.write,
        need: 3,
        battery: 5,
        intro: `Pour la journée portes ouvertes, le club affiche les tailles des choses, du microscope au télescope. Trop de zéros${NB}! Écris chaque mesure avec *un seul chiffre* avant la virgule et une puissance de dix, puis *Afficher ▸*${NB}: ton nombre se place sur la règle.`,
        again: `Une autre mesure. Quel nombre devant, et quel exposant${NN}?`,
        ask: (n) => `${measure(n)} Écris cette mesure en notation scientifique.`,
      },
      {
        kind: 'write',
        once: true,
        pool: MESURES.once,
        intro: `La dernière mesure du mur${NB}: *un seul essai*. Compte les rangs avant d’écrire.`,
        ask: (n) => `${measure(n)} En notation scientifique${NN}?`,
        evidence: claim(K.ecrire, 'write'),
      },
    ],
  },
};

const tableau = {
  id: 'calcul',
  travel: 'walk',
  name: 'Le tableau de calcul',
  art: 'tableaucalcul',
  module: 2,
  key: stepOf('k2').key,
  bravo: `Les nombres ensemble, les puissances de dix ensemble${NN}; et à la fin, on revient à un seul chiffre devant.`,
  lesson: {
    blocks: stepOf('k2').lesson.blocks,
    example: () =>
      `${M(`${calcTex({ kind: 'calc' }, C2)} = ${frontTex(T2.rawC)} \\times 10^{${T2.rawE}} = ${sci('calc', C2)}`)}.`,
    x: 0,
  },
  scene: {
    kind: 'sci',
    host: HOST,
    goals: [
      {
        kind: 'calc',
        pool: CALCULS.calc,
        need: 3,
        battery: 5,
        intro: `Au tableau, deux mesures à multiplier ou à diviser. Calcule les nombres de devant ensemble, les puissances de dix ensemble, puis donne le résultat avec *un seul chiffre* devant et *Calculer ▸*.`,
        again: `Un autre calcul. Quel résultat, en notation scientifique${NN}?`,
        ask: (n) => `${M(calcTex({ kind: 'calc' }, n))}${NB}: quel résultat, en notation scientifique${NN}?`,
      },
      {
        kind: 'calc',
        once: true,
        pool: CALCULS.once,
        intro: `Le dernier calcul${NB}: *un seul essai*. N’oublie pas le chiffre de devant.`,
        ask: (n) => `${M(calcTex({ kind: 'calc' }, n))}${NB}: en notation scientifique${NN}?`,
        evidence: claim(K.calculer, 'calc'),
      },
    ],
  },
};

const fois = {
  id: 'fois',
  travel: 'walk',
  name: 'Combien de fois ?',
  art: 'combiendefois',
  module: 3,
  key: stepOf('k3').key,
  bravo: `«${NB}Combien de fois${NB}»${NB}: un quotient. Son exposant donne l’ordre de grandeur du résultat.`,
  lesson: {
    blocks: stepOf('k3').lesson.blocks,
    example: () =>
      `${M(`${calcTex({ kind: 'times' }, F1)} = ${sci('times', F1)}`)}${NB}: environ quarante mille tours de stade.`,
    x: 0,
  },
  scene: {
    kind: 'sci',
    host: HOST,
    goals: [
      {
        kind: 'times',
        pool: FOIS.times,
        need: 2,
        battery: 5,
        intro: `Les visiteurs poseront tous la même question${NB}: *combien de fois${NN}?* Choisis d’abord l’opération qui compare les deux mesures, puis donne son résultat et *Comparer ▸*.`,
        again: `Deux autres mesures. Quelle opération, et quel résultat${NN}?`,
        ask: (n) => n.text,
      },
      {
        kind: 'times',
        once: true,
        pool: FOIS.once,
        intro: `La dernière comparaison${NB}: *un seul essai*. L’opération d’abord.`,
        ask: (n) => n.text,
        evidence: claim(K.ordre, 'times'),
      },
    ],
  },
};

/**
 * The warm-up: the yard's questions, and one skill more — the calculation board multiplies and divides powers of
 * ten, the rules of the chapter's first lesson.
 */
export const WARM_SKILLS = {
  ...SKILLS,
  regles: {
    name: 'Multiplier et diviser des puissances de dix',
    recall:
      'On compte les facteurs $10$ : dans un produit les exposants s’ajoutent, dans un quotient ils se soustraient.',
    ex: '$10^{2} \\times 10^{3} = 10^{5}$ ; $\\dfrac{10^{7}}{10^{4}} = 10^{3}$.',
    more: [
      {
        q: '$10^{4} \\times 10^{2}$',
        o: ['$10^{6}$', '$10^{8}$', '$10^{2}$'],
        a: 0,
        why: 'Quatre facteurs et deux facteurs.',
      },
      { q: '$\\dfrac{10^{6}}{10^{2}}$', o: ['$10^{4}$', '$10^{3}$', '$10^{8}$'], a: 0, why: 'Deux facteurs partent.' },
      { q: '$10^{5} \\times 10^{-2}$', o: ['$10^{3}$', '$10^{7}$', '$10^{-10}$'], a: 0, why: '$5 + (-2) = 3$.' },
    ],
    lesson: {
      title: 'Les puissances d’exposant négatif',
      path: '/courses/college/3e/nombres_calculs/puissances-d-exposant-negatif',
    },
  },
};
export const WARMUP = [
  ...QUIZ,
  {
    skill: 'regles',
    q: '$10^{3} \\times 10^{4}$, c’est…',
    o: ['$10^{7}$', '$10^{12}$', '$100^{7}$'],
    a: 0,
    why: 'Trois facteurs $10$, puis quatre : sept en tout.',
    no: [
      null,
      'Dans ton choix, les exposants sont multipliés : compte plutôt les facteurs $10$, les uns après les autres.',
      'Les facteurs restent des $10$ : multiplier des $10$ ne donne pas des $100$.',
    ],
  },
  {
    skill: 'regles',
    q: '$\\dfrac{10^{5}}{10^{2}}$, c’est…',
    o: ['$10^{3}$', '$10^{7}$', '$10^{10}$'],
    a: 0,
    why: 'Deux facteurs $10$ partent avec ceux du bas : il en reste trois.',
    no: [
      null,
      'Dans ton choix, les exposants sont ajoutés : c’est la règle du produit, pas celle du quotient.',
      'Dans ton choix, les exposants sont multipliés : compte les facteurs $10$ qui partent.',
    ],
  },
];

/** « L’échauffement » — the prerequisite test, a ride on three lanes (`tunable/warmup`): the yard's questions and skills. */
const warmup = {
  id: 'echauffement',
  name: 'L’échauffement',
  art: 'warmup',
  bravo: 'Tu es prêt. Le labo de sciences est au bout du couloir.',
  scene: { kind: 'warmup', items: WARMUP, skills: WARM_SKILLS },
};

/** « Le carnet »: the yard's written answers, one after the other — said with the lab's words. */
const carnet = {
  id: 'carnet',
  name: 'Le carnet du labo',
  art: 'carnet',
  travel: 'walk',
  text: 'Trois réponses à écrire, comme sur ta copie.',
  bravo: `Au tableau ou sur ta copie, c’est la même méthode${NB}: un chiffre devant, une puissance de dix.`,
  rounds: [
    () =>
      written({
        ...WRITTEN.ecrire,
        intro: `Sans mur ni règle, comme sur ta copie${NB}: la notation scientifique.`,
      }),
    () => written(WRITTEN.calculer),
    () => written(WRITTEN.ordre),
  ],
};

/** The kit's rounds of the yard's last steps: the brevet challenge, the fiche. */
const rounds = (id, name, art, bravo) => {
  const s = stepOf(id);
  return { id, name, art, travel: 'walk', module: s.module, text: s.text, bravo: bravo ?? s.bravo, rounds: s.rounds };
};

export const ROAD = {
  title: YARD.title,
  world: 'Le labo de sciences',
  hello: `Le club sciences affiche les tailles des choses, de la bactérie au Soleil, et tu écris les mesures. D’abord un échauffement${NB}: la question est en haut, les réponses arrivent sur trois voies.`,
  method: YARD.method,
  next: YARD.next,
  places: [
    warmup,
    mur,
    tableau,
    fois,
    carnet,
    rounds('brevet', 'Le défi brevet', 'brevet'),
    rounds('fiche', 'La fiche', 'fiche', `Tout est sur ta fiche${NB}: elle reste ouverte depuis la carte.`),
  ],
};
