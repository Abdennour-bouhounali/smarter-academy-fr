/**
 * Lesson 3 of « Vitesses, débits et volumes » in « LE MONDE RÉGLABLE » (`tunable-world`, GAME_WORLD.md « Le monde
 * réglable »): the ROAD of places Zéro travels — the chapter's story, « Le centre aquatique »: the opening day, ON
 * FOOT from one room to the next. Written by hand (the compiler's `world/index.js` reads `ROAD`). Every measure a
 * place shows is DATA here (`convert.js`); `places.test.js` computes each answer again. No money.
 *   1 « Le radar du toboggan »    the radar shows km/h, the stopwatch gives m/s: he changes the distance, the
 *                                  duration, writes the speed; one launch → 🗝 vitesse (P1).
 *   2 « La salle des pompes »     flows in L/s, L/min, m³/h: the volume, the duration, the quotient; one launch
 *                                  → 🗝 debit (P2).
 *   3 « Le carrelage et la cuve » an area, a volume changed of unit: × or ÷, and the exponent of 10; one launch
 *                                  → 🗝 puissance (P3).
 *   4–6                            the yard's written answers, the brevet challenge, the fiche (the kit's rounds).
 */
import { numbersOf } from '../../../../../../common/gameworld/numberGallery';
import { answerOf, fromUnit, toUnit } from '../../../../../../common/gameworld/tunable/convert/convert';
import { POMPE, QUIZ, RADAR, SKILLS, SOL, YARD } from './yard';

const K = { vitesse: 'vitesse', debit: 'debit', puissance: 'puissance' };
const NB = ' '; // before : and units, inside « »
const NN = ' '; // before ? ! ;
const stepOf = (id) => YARD.steps.find((s) => s.id === id);
const M = (s) => `$${s}$`;
const group = (v) => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');
const qty = (v, u) => `${M(group(v))}${NB}${u}`;

// —— the measures: DATA only ——
const speed = (v, from, to) => ({ q: 'speed', v, from, to });
const flow = (v, from, to) => ({ q: 'flow', v, from, to });
const KMH = ['km', 'h'];
const MS = ['m', 's'];
const area = (v, big, small, dir = 'down') => ({ dim: 2, big, small, v, dir });
const volume = (v, big, small, dir = 'down') => ({ dim: 3, big, small, v, dir });
const litres = (v, dir = 'down') => ({ dim: 3, big: 'm', small: 'dm', v, dir, litre: true });

/** The slide's radar: speeds between km/h and m/s. */
export const RADARS = {
  down: [speed(RADAR.v, KMH, MS), speed(36, KMH, MS), speed(90, KMH, MS), speed(18, KMH, MS)],
  up: [speed(20, MS, KMH), speed(5, MS, KMH), speed(30, MS, KMH), speed(15, MS, KMH)],
  once: [speed(72, KMH, MS), speed(25, MS, KMH), speed(108, KMH, MS)],
};
/** The pump room: flows — one unit changes, then both. */
export const POMPES = {
  one: [
    flow(2, ['L', 's'], ['L', 'min']),
    flow(600, ['L', 'min'], ['L', 's']),
    flow(5, ['L', 'min'], ['L', 'h']),
    flow(480, ['L', 'h'], ['L', 'min']),
  ],
  both: [
    flow(POMPE.D, ['m³', 'h'], ['L', 'min']),
    flow(5, ['L', 's'], ['m³', 'h']),
    flow(36, ['m³', 'h'], ['L', 'min']),
    flow(3, ['m³', 'min'], ['L', 's']),
    flow(10, ['L', 's'], ['m³', 'h']),
  ],
  once: [flow(6, ['m³', 'h'], ['L', 'min']), flow(15, ['L', 's'], ['m³', 'h']), flow(18, ['m³', 'h'], ['L', 'min'])],
};
/** The tiling and the tank: areas, then volumes, with powers of ten. */
export const CARREAUX = {
  area: [area(SOL.A, 'm', 'cm'), area(12, 'm', 'dm'), area(5, 'dm', 'cm'), area(400, 'm', 'cm', 'up')],
  volume: [volume(2, 'm', 'cm'), litres(5), volume(3, 'dm', 'cm'), litres(8000, 'up'), volume(4, 'cm', 'mm')],
  once: [area(7, 'm', 'cm'), litres(25), volume(3, 'm', 'cm'), area(9, 'dm', 'cm')],
};

/** The question of a speed. */
const speedAsk = (n) =>
  n.from[0] === 'km'
    ? `Le radar du toboggan affiche ${qty(n.v, 'km/h')}. Le chronométreur veut cette vitesse en m/s.`
    : `Au chronomètre, une descente se fait à ${qty(n.v, 'm/s')}. Le panneau du toboggan est en km/h.`;
/** The question of a flow. */
const flowAsk = (n) =>
  `Le cadran de la pompe indique ${qty(n.v, n.from.join('/'))}. Le carnet d’entretien se remplit en ${n.to.join('/')}.`;
/** The question of an area or a volume. */
const powerAsk = (n) => {
  const from = qty(n.v, fromUnit(n));
  if (n.dim === 2)
    return n.dir === 'down'
      ? `Le carreleur doit couvrir ${from}. Ses carreaux se comptent en ${toUnit(n)}.`
      : `Un carreau mesure ${from}. Le plan du bassin est en ${toUnit(n)}.`;
  return n.dir === 'down'
    ? `La cuve contient ${from}. Le produit d’entretien se dose en ${toUnit(n)}.`
    : `Le bac contient ${from}. Le registre du centre est en ${toUnit(n)}.`;
};

const radar = {
  id: 'radar-du-toboggan',
  travel: 'walk', // from one room of the pool to the next, on foot
  name: 'Le radar du toboggan',
  art: 'radar',
  module: 1,
  key: stepOf('k1').key,
  bravo: `La même vitesse${NB}: des mètres et des secondes, ou des kilomètres et des heures.`,
  lesson: {
    blocks: stepOf('k1').lesson.blocks,
    example: () =>
      `Le radar affiche ${qty(RADAR.v, 'km/h')}${NB}: ${qty(RADAR.v, 'km')} en ${qty(1, 'h')}, donc ${qty(RADAR.v * 1000, 'm')} en ${qty(3600, 's')}. La vitesse est ${M(`\\dfrac{${group(RADAR.v * 1000)}}{3\\,600} = ${(RADAR.v * 1000) / 3600}`)}${NB}m/s.`,
    x: 0,
  },
  scene: {
    kind: 'convert',
    host: 'Sami, chronométreur',
    look: { skin: 'wheat', hair: 'black', hairStyle: 'short', outfit: 'orange' },
    goals: [
      {
        kind: 'chain',
        pool: RADARS.down,
        need: 2,
        battery: 6,
        intro: `Le centre ouvre aujourd’hui. Le radar du toboggan affiche des *km/h*${NN}; Sami, lui, chronomètre en *m/s*. Une vitesse en km/h, ce sont des kilomètres parcourus en une heure${NB}: change la distance, change la durée, écris la vitesse, puis *Convertir ▸*. Le tableau écrit tes choix, ligne après ligne.`,
        again: `Une autre vitesse du radar. La distance en mètres, la durée en secondes.`,
        ask: speedAsk,
      },
      {
        kind: 'chain',
        pool: RADARS.up,
        need: 2,
        battery: 5,
        intro: `Dans l’autre sens${NB}: Sami a mesuré en *m/s*, le panneau du toboggan est en *km/h*. Cherche d’abord la distance parcourue en une heure, puis écris-la en kilomètres.`,
        again: `Une autre mesure de Sami. Combien de mètres en une heure${NN}?`,
        ask: speedAsk,
      },
      {
        kind: 'chain',
        once: true,
        pool: RADARS.once,
        intro: `La dernière vitesse de la matinée. *Un seul essai*.`,
        ask: (n) => `Dernière vitesse. ${speedAsk(n)}`,
        evidence: (n) => numbersOf(K.vitesse, answerOf({ kind: 'chain' }, n)),
      },
    ],
  },
};

const pompes = {
  id: 'salle-des-pompes',
  travel: 'walk',
  name: 'La salle des pompes',
  art: 'pompes',
  module: 2,
  key: stepOf('k2').key,
  bravo: `Le volume, puis la durée${NB}: le même débit dans une autre unité.`,
  lesson: {
    blocks: stepOf('k2').lesson.blocks,
    example: () =>
      `La pompe du petit bain${NB}: ${qty(POMPE.D, 'm³/h')}. ${qty(POMPE.D, 'm³')}, ce sont ${qty(POMPE.D * 1000, 'L')}${NN}; une heure dure ${qty(60, 'min')}. Le débit est ${M(`\\dfrac{${group(POMPE.D * 1000)}}{60} = ${(POMPE.D * 1000) / 60}`)}${NB}L/min.`,
    x: 0,
  },
  scene: {
    kind: 'convert',
    host: 'Noé, technicien du bassin',
    look: { skin: 'wheat', hair: 'black', hairStyle: 'curly', outfit: 'orange' },
    goals: [
      {
        kind: 'chain',
        pool: POMPES.one,
        need: 2,
        battery: 5,
        intro: `Dans la salle des pompes, chaque cadran a son unité${NB}: des litres par seconde, par minute, par heure. Noé reporte tout dans son carnet. Ici, seule la *durée* change${NB}: en une durée plus longue, il s’écoule davantage. Choisis, écris le débit, puis *Convertir ▸*.`,
        again: `Un autre cadran. La nouvelle durée est-elle plus longue, ou plus courte${NN}?`,
        ask: flowAsk,
      },
      {
        kind: 'chain',
        pool: POMPES.both,
        need: 3,
        battery: 6,
        intro: `Les grosses pompes affichent des *m³/h*. Cette fois, le volume ET la durée changent d’unité${NB}: un mètre cube contient ${qty(1000, 'L')}. Le tableau écrit chaque étape.`,
        again: `Une autre pompe. Le volume d’abord, ou la durée d’abord${NB}: regarde l’ordre des réglages.`,
        ask: flowAsk,
      },
      {
        kind: 'chain',
        once: true,
        pool: POMPES.once,
        intro: `Le dernier cadran du carnet. *Un seul essai*.`,
        ask: (n) => `Dernier cadran. ${flowAsk(n)}`,
        evidence: (n) => numbersOf(K.debit, answerOf({ kind: 'chain' }, n)),
      },
    ],
  },
};

const carrelage = {
  id: 'carrelage-et-cuve',
  travel: 'walk',
  name: 'Le carrelage et la cuve',
  art: 'carrelage',
  module: 3,
  key: stepOf('k3').key,
  bravo: `Le côté d’abord, puis une fois par direction${NB}: deux pour une aire, trois pour un volume.`,
  lesson: {
    blocks: stepOf('k3').lesson.blocks,
    example: () =>
      `Le sol du vestiaire${NB}: ${qty(SOL.A, 'm²')}. Dans ${qty(1, 'm')}, il y a ${M('10^2')}${NB}cm${NB}: dans ${qty(1, 'm²')}, ${M('10^2 \\times 10^2 = 10^4')}${NB}cm². Le sol mesure ${M(`${SOL.A} \\times 10^4 = ${group(SOL.A * 10 ** 4)}`)}${NB}cm².`,
    x: 0,
  },
  scene: {
    kind: 'convert',
    host: 'Lina, maître-nageuse',
    look: { skin: 'light', hair: 'auburn', hairStyle: 'short', outfit: 'teal' },
    goals: [
      {
        kind: 'power',
        pool: CARREAUX.area,
        need: 2,
        battery: 5,
        intro: `Dernier chantier${NB}: le carreleur finit le sol. Ses plans sont en m², ses carreaux en cm². Regarde le *côté* du carré${NB}: combien de petites unités sur un côté${NN}? Une aire a *deux directions*. Choisis ${M('\\times')} ou ${M('\\div')}, règle l’exposant de ${M(10)}, puis *Convertir ▸*.`,
        again: `Une autre aire. Le côté d’abord, puis les deux directions.`,
        ask: powerAsk,
      },
      {
        kind: 'power',
        pool: CARREAUX.volume,
        need: 3,
        battery: 6,
        intro: `Maintenant la cuve${NB}: un *volume*. Un cube a *trois directions*. Et un litre, c’est un décimètre cube.`,
        again: `Un autre volume. Combien de petites unités sur une arête${NN}? Puis trois directions.`,
        ask: powerAsk,
      },
      {
        kind: 'power',
        once: true,
        pool: CARREAUX.once,
        intro: `La dernière conversion du chantier. *Un seul essai*.`,
        ask: (n) => `Dernière conversion. ${powerAsk(n)}`,
        evidence: (n) => numbersOf(K.puissance, answerOf({ kind: 'power' }, n)),
      },
    ],
  },
};

const warmup = {
  id: 'echauffement',
  name: 'L’échauffement',
  art: 'warmup',
  bravo: 'Tu es prêt. Le toboggan t’attend.',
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
  hello: `Le centre aquatique ouvre aujourd’hui. D’abord un échauffement${NB}: la question est en haut, les réponses arrivent sur trois voies.`,
  method: YARD.method,
  places: [
    warmup,
    radar,
    pompes,
    carrelage,
    rounds('carnet', 'Le carnet', 'carnet'),
    rounds('brevet', 'Le défi brevet', 'brevet'),
    rounds('fiche', 'La fiche', 'fiche'),
  ],
};
