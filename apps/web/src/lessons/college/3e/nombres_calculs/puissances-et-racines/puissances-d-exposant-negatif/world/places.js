/**
 * Lesson 1 of « Puissances et racine carrée » in « LE MONDE RÉGLABLE » (`tunable-world`, GAME_WORLD.md « Le monde
 * réglable »): the ROAD of places Zéro travels — the chapter's story, « Le labo de sciences »: the collège's science
 * club prepares its open day, and he walks from one bench of the lab to the next. Written by hand (the compiler's
 * `world/index.js` reads `ROAD`). Every bench a place shows is DATA here (`lens.js` computes and refuses);
 * `places.test.js` computes each answer again. The climb of « Le Grand Zoom » stays playable at `?monde=zoom`.
 *   1 « Le banc d’optique »       lenses « × a » and « ÷ a » between a lamp and a screen: a lens of each sort is a
 *                                  pair that changes nothing. He says what remains; one launch → 🗝 quotient (P1).
 *   2 « Plus petite que l’objet » only reducing lenses remain: the image is 1/aⁿ cm — he writes the exponent and
 *                                  the denominator; one launch → 🗝 inverse (P2).
 *   3 « La commande écrite »      the order is written with powers: he lays the lenses himself, then says the
 *                                  single power; one launch → 🗝 definition (P3).
 *   4 « Les boîtes de lentilles » too many lenses to lay: he counts with the exponents; one launch → 🗝 regles (P4,
 *                                  beyond the programme).
 *   5–7                            the yard's written answers, the brevet challenge, the fiche (the kit's rounds).
 */
import { numbersOf, written } from '../../../../../../common/gameworld/grandZoom';
import { answerOf, expOf, orderTex, quotTex, sizeTex } from '../../../../../../common/gameworld/tunable/lens/lens';
import { QUIZ, SKILLS, WRITTEN, YARD } from './yard';

const K = { quotient: 'quotient', inverse: 'inverse', definition: 'definition', regles: 'regles' };
const NB = ' '; // before : and units, inside « »
const NN = ' '; // before ? ! ;
const stepOf = (id) => YARD.steps.find((s) => s.id === id);
const M = (s) => `$${s}$`;
const HOST = 'Inès, du club sciences';
const lenses = (k, sign, a) => `${k} lentille${k > 1 ? 's' : ''} ${M(`${sign} ${a}`)}`;
/** The claim of a one-launch answer: the numbers `lens.js › answerOf` gives for that goal. */
const claim = (key, kind) => (n) => numbersOf(key, answerOf({ kind }, n));

// —— the benches: DATA only ——
/** The optics bench: m lenses × a and n lenses ÷ a. */
export const BANC = {
  pairs: [
    { a: 2, m: 3, n: 1 },
    { a: 10, m: 3, n: 5 },
    { a: 3, m: 2, n: 4 },
    { a: 10, m: 4, n: 1 },
  ],
  once: [
    { a: 5, m: 2, n: 5 },
    { a: 2, m: 5, n: 2 },
    { a: 10, m: 1, n: 4 },
    { a: 3, m: 4, n: 1 },
  ],
};
/** An image smaller than the slide: only reducing lenses remain. */
export const IMAGE = {
  under: [
    { a: 2, m: 0, n: 3 },
    { a: 10, m: 0, n: 2 },
    { a: 3, m: 1, n: 3 },
    { a: 5, m: 1, n: 3 },
  ],
  once: [
    { a: 3, m: 1, n: 4 },
    { a: 2, m: 1, n: 5 },
    { a: 4, m: 0, n: 2 },
    { a: 5, m: 0, n: 3 },
  ],
};
/** The written order: a product or a quotient of powers he unfolds in lenses. */
export const ECRIT = {
  unfold: [
    { a: 10, m: 2, n: 4 },
    { a: 2, m: 4, n: 1 },
    { a: 3, m: 2, n: 5, quot: true },
    { a: 5, m: 1, n: 3 },
  ],
  once: [
    { a: 10, m: 3, n: 5, quot: true },
    { a: 2, m: 1, n: 4 },
    { a: 7, m: 5, n: 2 },
    { a: 3, m: 2, n: 6, quot: true },
  ],
};
/** The boxes: too many lenses to lay. */
export const BOITES = {
  count: [
    { a: 10, m: 12, n: -9, op: 'prod' },
    { a: 7, m: 5, n: 8, op: 'quot' },
    { a: 2, m: 3, n: 4, op: 'pow' },
    { a: 10, m: -4, n: -3, op: 'prod' },
  ],
  once: [
    { a: 10, m: 7, n: -10, op: 'prod' },
    { a: 5, m: 6, n: 2, op: 'pow' },
    { a: 3, m: 4, n: 9, op: 'quot' },
    { a: 10, m: -2, n: 5, op: 'pow' },
  ],
};

const onBench = (n) => `Sur le banc${NB}: ${lenses(n.m, '\\times', n.a)} et ${lenses(n.n, '\\div', n.a)}.`;
const [B1] = BANC.pairs;
const [, I2] = IMAGE.under;
const [E1] = ECRIT.unfold;
const [C1, , C3] = BOITES.count;
const eOf = (kind, n) => expOf({ kind }, n);
const order = (kind, n) => M(orderTex({ kind }, n));

const banc = {
  id: 'banc',
  travel: 'walk', // indoors: he walks through the collège to the science lab
  name: 'Le banc d’optique',
  art: 'bancoptique',
  module: 1,
  key: stepOf('k1').key,
  bravo: `Une lentille qui agrandit et une lentille qui réduit${NB}: la paire ne change rien, elle vaut $1$. On compte celles qui restent.`,
  lesson: {
    blocks: stepOf('k1').lesson.blocks,
    example: () =>
      `${onBench(B1)} ${M(`${quotTex(B1.a, B1.m, B1.n)} = ${quotTex(B1.a, B1.m - B1.n, 0)} = ${B1.a}^{${B1.m - B1.n}}`)}${NB}: une paire simplifiée, il reste deux facteurs en haut.`,
    x: 0,
  },
  scene: {
    kind: 'lens',
    host: HOST,
    goals: [
      {
        kind: 'pairs',
        pool: BANC.pairs,
        need: 3,
        battery: 5,
        intro: `Voici le banc d’optique du club. Une lentille $\\times 2$ rend l’image deux fois plus grande, une lentille $\\div 2$ deux fois plus petite${NB}: une de chaque sorte, et rien ne change. Dis *ce qui reste* quand les paires sont retirées, puis *Allumer ▸*.`,
        again: `Un autre banc. Que reste-t-il, une fois les paires retirées${NN}?`,
        ask: (n) => `${onBench(n)} Que reste-t-il, une fois les paires retirées${NN}?`,
      },
      {
        kind: 'pairs',
        once: true,
        pool: BANC.once,
        intro: `Le dernier banc${NB}: *un seul essai*. Compte les paires avant d’annoncer.`,
        ask: (n) => `${onBench(n)} Que reste-t-il${NN}?`,
        evidence: claim(K.quotient, 'pairs'),
      },
    ],
  },
};

const image = {
  id: 'image',
  travel: 'walk',
  name: 'Plus petite que l’objet',
  art: 'petiteimage',
  module: 2,
  key: stepOf('k2').key,
  bravo: `Quand il ne reste que des lentilles qui réduisent, l’image passe sous $1$${NB}cm${NB}: c’est cela, un exposant négatif. Elle n’est jamais négative.`,
  lesson: {
    blocks: stepOf('k2').lesson.blocks,
    example: () =>
      `Deux lentilles ${M(`\\div ${I2.a}`)}${NB}: l’image mesure ${M(`${I2.a}^{${eOf('under', I2)}} = \\dfrac{1}{${I2.a}^{${-eOf('under', I2)}}} = ${sizeTex(I2.a, eOf('under', I2))}`)}${NB}cm, soit $0{,}01$${NB}cm.`,
    x: 0,
  },
  scene: {
    kind: 'lens',
    host: HOST,
    goals: [
      {
        kind: 'under',
        pool: IMAGE.under,
        need: 3,
        battery: 5,
        intro: `Sur ces bancs, il reste seulement des lentilles qui réduisent${NB}: l’image est plus petite que la diapositive de $1$${NB}cm. On l’écrit avec un exposant *négatif*. Écris l’exposant, puis la taille de l’image en fraction, et *Allumer ▸*.`,
        again: `Un autre banc. Quel exposant, et quelle taille pour l’image${NN}?`,
        ask: (n) => `${onBench(n)} Quel exposant, et quelle taille pour l’image${NN}?`,
      },
      {
        kind: 'under',
        once: true,
        pool: IMAGE.once,
        intro: `Le dernier banc${NB}: *un seul essai*. L’exposant d’abord, puis le dénominateur.`,
        ask: (n) => `${onBench(n)} Quel exposant, et quelle taille${NN}?`,
        evidence: claim(K.inverse, 'under'),
      },
    ],
  },
};

const ecrit = {
  id: 'commande',
  travel: 'walk',
  name: 'La commande écrite',
  art: 'puissancesecrites',
  module: 3,
  key: stepOf('k3').key,
  bravo: `Un exposant positif${NB}: des lentilles qui agrandissent. Un exposant négatif${NB}: des lentilles qui réduisent. On déplie, on simplifie, on compte.`,
  lesson: {
    blocks: stepOf('k3').lesson.blocks,
    example: () =>
      `${order('unfold', E1)}${NB}: ${lenses(E1.m, '\\times', E1.a)} et ${lenses(E1.n, '\\div', E1.a)}. ${M(`${quotTex(E1.a, E1.m, E1.n)} = ${E1.a}^{${eOf('unfold', E1)}}`)}.`,
    x: 0,
  },
  scene: {
    kind: 'lens',
    host: HOST,
    goals: [
      {
        kind: 'unfold',
        pool: ECRIT.unfold,
        need: 3,
        battery: 5,
        intro: `Cette fois le banc est vide${NB}: la commande est écrite avec des puissances. *Pose toi-même* les lentilles qu’elle demande, dis ce qui reste, puis *Allumer ▸*.`,
        again: `Une autre commande. Pose ses lentilles, puis dis ce qui reste.`,
        ask: (n) => `La commande${NB}: ${order('unfold', n)}. Quelles lentilles poses-tu, et que reste-t-il${NN}?`,
      },
      {
        kind: 'unfold',
        once: true,
        pool: ECRIT.once,
        intro: `La dernière commande${NB}: *un seul essai*. Déplie-la lentille par lentille.`,
        ask: (n) => `La commande${NB}: ${order('unfold', n)}. Que reste-t-il${NN}?`,
        evidence: claim(K.definition, 'unfold'),
      },
    ],
  },
};

const boites = {
  id: 'boites',
  travel: 'walk',
  name: 'Les boîtes de lentilles',
  art: 'boiteslentilles',
  module: 4,
  key: stepOf('k4').key,
  bravo: `Tu n’as plus besoin de poser les lentilles${NB}: tu les comptes avec les exposants.`,
  lesson: {
    blocks: stepOf('k4').lesson.blocks,
    example: () =>
      `${M(`${orderTex({ kind: 'count' }, C1)} = ${C1.a}^{${eOf('count', C1)}}`)}${NB}: douze lentilles qui agrandissent, neuf qui réduisent. ${M(`${orderTex({ kind: 'count' }, C3)} = ${C3.a}^{${eOf('count', C3)}}`)}${NB}: quatre boîtes de trois lentilles.`,
    x: 0,
  },
  scene: {
    kind: 'lens',
    host: HOST,
    goals: [
      {
        kind: 'count',
        pool: BOITES.count,
        need: 3,
        battery: 5,
        intro: `Pour la journée portes ouvertes, les lentilles arrivent par boîtes${NB}: trop nombreuses pour être posées une à une. *Compte-les* avec les exposants, dis ce que vaut tout le banc, puis *Allumer ▸*${NB}: le compteur ouvre les boîtes.`,
        again: `D’autres boîtes. Que vaut tout le banc${NN}?`,
        ask: (n) => `${order('count', n)}${NB}: une fois tout compté, que reste-t-il${NN}?`,
      },
      {
        kind: 'count',
        once: true,
        pool: BOITES.once,
        intro: `Les dernières boîtes${NB}: *un seul essai*. Nomme l’opération avant de toucher aux exposants.`,
        ask: (n) => `${order('count', n)}${NB}: que reste-t-il${NN}?`,
        evidence: claim(K.regles, 'count'),
      },
    ],
  },
};

/** « L’échauffement » — the prerequisite test, a ride on three lanes (`tunable/warmup`): the yard's questions and skills. */
const warmup = {
  id: 'echauffement',
  name: 'L’échauffement',
  art: 'warmup',
  bravo: 'Tu es prêt. Le labo de sciences est au bout du couloir.',
  scene: { kind: 'warmup', items: QUIZ, skills: SKILLS },
};

/** « Le carnet »: the yard's written answers, one after the other — said with the lab's words. */
const carnet = {
  id: 'carnet',
  name: 'Le carnet du labo',
  art: 'carnet',
  travel: 'walk',
  text: 'Quatre réponses à écrire, comme sur ta copie.',
  bravo: `Sur le banc ou sur ta copie, c’est la même idée${NB}: compter les facteurs qui restent.`,
  rounds: [
    () =>
      written({
        ...WRITTEN.quotient,
        intro: `Sans banc ni lentilles, comme sur ta copie${NB}: simplifie et dis ce qui reste.`,
      }),
    () => written(WRITTEN.inverse),
    () => written(WRITTEN.definition),
    () => written(WRITTEN.regles),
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
  hello: `Le club sciences du collège prépare sa journée portes ouvertes, et tu règles le banc d’optique. D’abord un échauffement${NB}: la question est en haut, les réponses arrivent sur trois voies.`,
  method: YARD.method,
  next: YARD.next,
  places: [
    warmup,
    banc,
    image,
    ecrit,
    boites,
    carnet,
    rounds('brevet', 'Le défi brevet', 'brevet'),
    rounds('fiche', 'La fiche', 'fiche', `Tout est sur ta fiche${NB}: elle reste ouverte depuis la carte.`),
  ],
};
