/**
 * Lesson 2 of « Vitesses, débits et volumes » in « LE MONDE RÉGLABLE » (`tunable-world`, GAME_WORLD.md « Le monde
 * réglable »): the ROAD of places Zéro travels — the chapter's story, « Le centre aquatique »: the day before the pool
 * opens, ON FOOT from one room to the next. Written by hand (the compiler's `world/index.js` reads `ROAD`). Every
 * measure a place shows is DATA here (`rate.js`); `places.test.js` computes each answer again. No money.
 *   1 « La tournée des mesures »  the river's buoy, a pump, a block on the scale: two measures each time — he
 *                                  writes their quotient and chooses its unit; one launch → 🗝 composee (P1).
 *   2 « Le jour d’ouverture »     a speed, a flow, a mass per volume is known: he multiplies to find a distance or
 *                                  a volume, divides to find a duration; one launch → 🗝 mesure (P2).
 *   3 « Le tableau des unités »   a calculation written with its units: he says the unit of its result, and the
 *                                  board works the units as fractions; one launch → 🗝 unites (P3).
 *   4–6                            the yard's written answers, the brevet challenge, the fiche (the kit's rounds).
 */
import { numbersOf } from '../../../../../../common/gameworld/numberGallery';
import { answerOf } from '../../../../../../common/gameworld/tunable/rate/rate';
import { BOUEE, CALCUL, POMPE, QUIZ, SKILLS, YARD } from './yard';

const K = { composee: 'composee', mesure: 'mesure', unites: 'unites' };
const NB = ' '; // before : and units, inside « »
const NN = ' '; // before ? ! ;
const stepOf = (id) => YARD.steps.find((s) => s.id === id);
const M = (s) => `$${s}$`;
const qty = (v, u) => `${M(v)}${NB}${u}`;

// —— the measures: DATA only ——
const speed = (uB, more) => ({ q: 'speed', uA: 'm', uB, ...more });
const flow = (uA, uB, more) => ({ q: 'flow', uA, uB, ...more });
const dens = (uA, look, more) => ({ q: 'dens', uA, uB: 'L', look, ...more });
/** A unit: its tops, its bottoms. */
const U = (tops, bottoms = []) => [tops, bottoms];
const term = (v, tops, bottoms) => ({ v, u: U(tops, bottoms) });

/** The round of measures: two measures, the quantity is their quotient. */
export const MESURES = {
  find: [
    speed('min', { a: BOUEE.d, b: BOUEE.t }),
    flow('L', 'min', { a: 360, b: 8 }),
    dens('g', 'foam', { a: 150, b: 6 }),
    speed('s', { a: 120, b: 60 }),
    flow('m³', 'h', { a: 90, b: 6 }),
    dens('kg', 'metal', { a: 24, b: 3 }),
  ],
  once: [speed('min', { a: 200, b: 8 }), flow('L', 'min', { a: 450, b: 9 }), dens('g', 'cork', { a: 720, b: 3 })],
};
/** The opening day: the quantity is known — a measure is found with it. */
export const OUVERTURE = {
  times: [
    speed('min', { r: 30, known: 'B', val: 7 }),
    flow('L', 'min', { r: 150, known: 'B', val: 6 }),
    flow('m³', 'h', { r: 15, known: 'B', val: 8 }),
  ],
  divide: [
    flow('L', 'min', { r: POMPE.D, known: 'A', val: POMPE.V }),
    speed('s', { r: 2, known: 'A', val: 150 }),
    dens('g', 'cork', { r: 240, known: 'A', val: 720 }),
    flow('m³', 'h', { r: 15, known: 'A', val: 450 }),
  ],
  once: [
    flow('L', 'min', { r: 25, known: 'A', val: 400 }),
    speed('min', { r: 30, known: 'B', val: 12 }),
    dens('kg', 'metal', { r: 8, known: 'A', val: 56 }),
  ],
};
/** The board of units: a calculation, and the units its result may carry. */
export const TABLEAU = {
  check: [
    {
      x: term(240, ['L']),
      op: '÷',
      y: term(8, ['min']),
      opts: [U(['min'], ['L']), U(['L'], ['min']), U(['L', 'min'])],
    },
    {
      x: term(CALCUL.V, ['L']),
      op: '÷',
      y: term(CALCUL.D, ['L'], ['min']),
      opts: [U(['L'], ['min']), U(['L', 'L'], ['min']), U(['min']), U(['L'])],
    },
    {
      x: term(2, ['m'], ['s']),
      op: '×',
      y: term(75, ['s']),
      opts: [U(['m']), U(['m'], ['s', 's']), U(['m'], ['s']), U(['s'])],
    },
    {
      x: term(150, ['m']),
      op: '÷',
      y: term(2, ['m'], ['s']),
      opts: [U(['m', 'm'], ['s']), U(['m'], ['s']), U(['s']), U(['m'])],
    },
    {
      x: term(360, ['L']),
      op: '×',
      y: term(30, ['L'], ['min']),
      opts: [U(['min']), U(['L', 'L'], ['min']), U(['L'], ['min'])],
    },
    {
      x: term(8, ['kg'], ['L']),
      op: '×',
      y: term(4, ['L']),
      opts: [U(['kg'], ['L']), U(['kg']), U(['L']), U(['kg'], ['L', 'L'])],
    },
    {
      x: term(720, ['g']),
      op: '÷',
      y: term(240, ['g'], ['L']),
      opts: [U(['g']), U(['g', 'g'], ['L']), U(['L']), U(['g'], ['L'])],
    },
  ],
  once: [
    {
      x: term(900, ['L']),
      op: '÷',
      y: term(150, ['L'], ['min']),
      opts: [U(['L'], ['min']), U(['min']), U(['L', 'L'], ['min']), U(['L'])],
    },
    {
      x: term(30, ['m'], ['min']),
      op: '×',
      y: term(12, ['min']),
      opts: [U(['m'], ['min', 'min']), U(['min']), U(['m']), U(['m'], ['min'])],
    },
    {
      x: term(56, ['kg']),
      op: '÷',
      y: term(8, ['kg'], ['L']),
      opts: [U(['L']), U(['kg', 'kg'], ['L']), U(['kg'], ['L']), U(['kg'])],
    },
  ],
};

/** The block on the scale, in words. */
const BLOCK = { foam: 'Ce bloc de mousse', cork: 'Ce bloc de liège', metal: 'Ce lest de métal' };
const MATTER = { foam: 'La mousse des flotteurs', cork: 'Le liège des bouées', metal: 'Le métal des lests' };
/** The question of two measures. */
const findAsk = (n) => {
  if (n.q === 'speed')
    return `La bouée a dérivé de ${qty(n.a, n.uA)} en ${qty(n.b, n.uB)}. Quelle est la vitesse du courant${NN}?`;
  if (n.q === 'flow') return `La pompe a versé ${qty(n.a, n.uA)} en ${qty(n.b, n.uB)}. Quel est son débit${NN}?`;
  return `${BLOCK[n.look]} a un volume de ${qty(n.b, n.uB)} et une masse de ${qty(n.a, n.uA)}. Quelle est sa masse volumique${NN}?`;
};
/** The question of a measure to find. */
const measureAsk = (n) => {
  const rate = qty(n.r, `${n.uA}/${n.uB}`);
  if (n.q === 'speed')
    return n.known === 'B'
      ? `Le courant porte les bouées à ${rate}. Quelle distance une bouée parcourt-elle en ${qty(n.val, n.uB)}${NN}?`
      : `Le courant porte les bouées à ${rate}. En combien de temps une bouée parcourt-elle ${qty(n.val, n.uA)}${NN}?`;
  if (n.q === 'flow')
    return n.known === 'B'
      ? `La pompe a un débit de ${rate}. Quel volume verse-t-elle en ${qty(n.val, n.uB)}${NN}?`
      : `La pompe a un débit de ${rate}. En combien de temps verse-t-elle ${qty(n.val, n.uA)}${NN}?`;
  return n.known === 'B'
    ? `${MATTER[n.look]} a une masse volumique de ${rate}. Quelle est la masse d’un bloc de ${qty(n.val, n.uB)}${NN}?`
    : `${MATTER[n.look]} a une masse volumique de ${rate}. Quel volume faut-il pour une masse de ${qty(n.val, n.uA)}${NN}?`;
};

const vBouee = BOUEE.d / BOUEE.t;
const tournee = {
  id: 'tournee-des-mesures',
  travel: 'walk', // from one room of the pool to the next, on foot
  name: 'La tournée des mesures',
  art: 'mesures',
  module: 1,
  key: stepOf('k1').key,
  bravo: `Une grandeur composée${NB}: une mesure divisée par une autre, avec son unité.`,
  lesson: {
    blocks: stepOf('k1').lesson.blocks,
    example: () =>
      `La bouée de la rivière${NB}: ${qty(BOUEE.d, 'm')} en ${qty(BOUEE.t, 'min')}. Sa vitesse est ${M(`v = \\dfrac{${BOUEE.d}}{${BOUEE.t}} = ${vBouee}`)}${NB}m/min${NB}: ${M(vBouee)}${NB}mètres à chaque minute.`,
    x: 0,
  },
  scene: {
    kind: 'rate',
    host: 'Noé, technicien du bassin',
    look: { skin: 'wheat', hair: 'black', hairStyle: 'curly', outfit: 'orange' },
    goals: [
      {
        kind: 'find',
        pool: MESURES.find,
        need: 4,
        battery: 7,
        intro: `Demain, le centre ouvre. Noé fait sa tournée${NB}: il mesure le courant de la rivière, le débit des pompes, la matière des flotteurs. Chaque fois, il relève *deux mesures*. Écris le résultat de leur division, choisis son unité, puis *Mesurer ▸*.`,
        again: `Une autre mesure. Quelle mesure divises-tu par l’autre${NN}? L’unité se construit de la même façon.`,
        ask: findAsk,
      },
      {
        kind: 'find',
        once: true,
        pool: MESURES.once,
        intro: `La dernière mesure de la tournée${NB}: le résultat et son unité. *Un seul essai*.`,
        ask: (n) => `Dernière mesure. ${findAsk(n)}`,
        evidence: (n) => numbersOf(K.composee, answerOf({ kind: 'find' }, n)),
      },
    ],
  },
};

const tPompe = POMPE.V / POMPE.D;
const ouverture = {
  id: 'jour-d-ouverture',
  travel: 'walk',
  name: 'Le jour d’ouverture',
  art: 'ouverture',
  module: 2,
  key: stepOf('k2').key,
  bravo: `Pour une distance ou un volume, je multiplie${NN}; pour une durée, je divise.`,
  lesson: {
    blocks: stepOf('k2').lesson.blocks,
    example: () =>
      `La pataugeoire${NB}: ${qty(POMPE.V, 'L')} à verser, avec une pompe de ${qty(POMPE.D, 'L/min')}. À chaque minute, ${M(POMPE.D)}${NB}litres${NB}: il faut ${M(`${POMPE.V} \\div ${POMPE.D} = ${tPompe}`)}${NB}minutes. En ${M(tPompe)}${NB}minutes, la pompe verse bien ${M(`${POMPE.D} \\times ${tPompe} = ${POMPE.V}`)}${NB}litres.`,
    x: 0,
  },
  scene: {
    kind: 'rate',
    host: 'Jade, cheffe de bassin',
    look: { skin: 'tan', hair: 'black', hairStyle: 'curly', outfit: 'violet' },
    goals: [
      {
        kind: 'use',
        pool: OUVERTURE.times,
        need: 2,
        battery: 5,
        intro: `Jade prépare l’ouverture. Les mesures de Noé sont affichées${NB}: une vitesse, un débit. Avec elles, on prévoit une distance ou un volume. Choisis ton opération, écris le résultat, puis *Lancer ▸*${NB}: ta réponse est plantée, puis la bouée dérive ou la pompe tourne.`,
        again: `Une autre prévision. Que se passe-t-il à chaque minute, à chaque heure${NN}?`,
        ask: measureAsk,
      },
      {
        kind: 'use',
        pool: OUVERTURE.divide,
        need: 3,
        battery: 6,
        intro: `Maintenant, c’est la *durée* que Jade veut prévoir, ou le volume d’un bloc dont on connaît la masse. Choisis ton opération, écris le résultat, puis *Lancer ▸*${NB}: la pompe tourne pendant TA durée.`,
        again: `Une autre prévision. Regarde l’unité de la grandeur composée.`,
        ask: measureAsk,
      },
      {
        kind: 'use',
        once: true,
        pool: OUVERTURE.once,
        intro: `La dernière prévision avant l’ouverture${NB}: multiplier, ou diviser${NN}? *Un seul essai*.`,
        ask: (n) => `Dernière prévision. ${measureAsk(n)}`,
        evidence: (n) => numbersOf(K.mesure, answerOf({ kind: 'use' }, n)),
      },
    ],
  },
};

const tableau = {
  id: 'tableau-des-unites',
  travel: 'walk',
  name: 'Le tableau des unités',
  art: 'unites',
  module: 3,
  key: stepOf('k3').key,
  bravo: `L’unité du résultat doit être celle de la grandeur cherchée.`,
  lesson: {
    blocks: stepOf('k3').lesson.blocks,
    example: () =>
      `Au tableau${NB}: ${qty(CALCUL.V, 'L')} ${M('\\div')} ${qty(CALCUL.D, 'L/min')}. Les unités${NB}: ${M('\\text{L} \\div \\dfrac{\\text{L}}{\\text{min}} = \\text{L} \\times \\dfrac{\\text{min}}{\\text{L}} = \\text{min}')}. Le résultat, ${M(CALCUL.V / CALCUL.D)}, est une durée en minutes.`,
    x: 0,
  },
  scene: {
    kind: 'rate',
    host: 'Lina, maître-nageuse',
    look: { skin: 'light', hair: 'auburn', hairStyle: 'short', outfit: 'teal' },
    goals: [
      {
        kind: 'check',
        pool: TABLEAU.check,
        need: 4,
        battery: 7,
        intro: `Lina relit les calculs de la journée au tableau. Pour savoir si un calcul donne bien ce que l’on cherche, elle regarde ses *unités*${NB}: elles se multiplient et se divisent comme des nombres. Choisis l’unité du résultat, puis *Vérifier ▸*.`,
        again: `Un autre calcul. Écris chaque unité comme une fraction${NB}: qu’est-ce qui se simplifie${NN}?`,
        ask: () => `Quelle est l’unité du résultat de ce calcul${NN}?`,
      },
      {
        kind: 'check',
        once: true,
        pool: TABLEAU.once,
        intro: `Le dernier calcul du tableau${NB}: l’unité de son résultat. *Un seul essai*.`,
        ask: () => `Dernier calcul${NB}: quelle est l’unité de son résultat${NN}?`,
        evidence: (n) => numbersOf(K.unites, answerOf({ kind: 'check' }, n)),
      },
    ],
  },
};

const warmup = {
  id: 'echauffement',
  name: 'L’échauffement',
  art: 'warmup',
  bravo: 'Tu es prêt. La tournée des mesures commence.',
  scene: { kind: 'warmup', items: QUIZ, skills: SKILLS },
};

/** The kit's rounds of the yard's last steps, unchanged: the written answers, the brevet challenge, the fiche. */
const rounds = (id, name, art) => {
  const step = stepOf(id);
  return {
    id,
    name,
    art,
    travel: 'walk',
    module: step.module,
    text: step.text,
    bravo: step.bravo,
    rounds: step.rounds,
  };
};

export const ROAD = {
  title: YARD.title,
  world: 'Le centre aquatique',
  hello: `Demain, le centre aquatique ouvre. D’abord un échauffement${NB}: la question est en haut, les réponses arrivent sur trois voies.`,
  method: YARD.method,
  places: [
    warmup,
    tournee,
    ouverture,
    tableau,
    rounds('carnet', 'Le carnet', 'carnet'),
    rounds('brevet', 'Le défi brevet', 'brevet'),
    rounds('fiche', 'La fiche', 'fiche'),
  ],
};
