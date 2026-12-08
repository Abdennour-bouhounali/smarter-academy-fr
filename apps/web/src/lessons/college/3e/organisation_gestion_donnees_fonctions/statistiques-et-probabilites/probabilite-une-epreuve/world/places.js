/**
 * Lesson 3 of « Statistiques et probabilités » in « LE MONDE RÉGLABLE » (`tunable-world`, GAME_WORLD.md « Le monde
 * réglable »): the ROAD of places Zéro travels — ONE story for the chapter (owner, 2026-12-04), « La fête du collège »:
 * three more stands, ON FOOT from one to the next. Written by hand (the compiler's `world/index.js` reads `ROAD`).
 * Every number a person says or the world shows is DATA here or in `yard.js`; `places.test.js` computes each of them
 * again. No money, no bet: a wheel that is spun and a duck that is fished are experiments.
 *   1 « La roue des couleurs »   a wheel of coloured sectors: he counts its outcomes, then says whether they have
 *                                 the same chances — the wheel is cut in its equal parts; the word « équiprobables »
 *                                 comes after; one launch → 🗝 issues (P1).
 *   2 « La pêche aux canards »   a pond of ducks, each as likely as the others: favourable outcomes over possible
 *                                 ones, for one colour then for two; one launch → 🗝 compter (P2).
 *   3 « La roue aux étoiles »    a wheel of sectors again (count the equal parts, not the colours), then a wheel
 *                                 with a few stars: the probability of NOT landing on a star; one launch →
 *                                 🗝 contraire (P3).
 *   4–6                          the yard's written answers, the brevet challenge, the fiche (the kit's rounds).
 */
import { numbersOf } from '../../../../../../common/gameworld/numberGallery';
import {
  coloursOf,
  countOf,
  eventLabel,
  eventWords,
  notLabel,
  STAR,
} from '../../../../../../common/gameworld/tunable/chance/chance';
import { BASSIN, ETOILES, QUIZ, ROUE, SKILLS, YARD, fairOf, stars } from './yard';

const K = { issues: 'issues', compter: 'compter', contraire: 'contraire' };
const NB = ' '; // before : and units
const NN = ' '; // before ? ! ;
const stepOf = (id) => YARD.steps.find((s) => s.id === id);

// —— the questions of each place: DATA only (a wheel or a pond is the list of the colours of its equal parts) ——
/** The wheel of colours: wheels of sectors — their outcomes, then whether these have the same chances. */
export const COULEURS = {
  list: [[ROUE], [[3, 1, 1, 4, 4, 4, 0, 0]], [[2, 2, 5, 1, 1, 1, 0, 3, 3, 3]]],
  fair: [[[0, 0, 1, 1, 2, 2]], [[3, 3, 3, 3, 1, 1, 4, 4]], [[0, 1, 2, 3, 4]], [[2, 2, 2, 0, 0, 0, 5, 5, 5, 5, 5, 5]]],
  once: [[[1, 1, 1, 1, 3, 3, 3, 3]], [[4, 0, 0, 2, 2, 2]], [[5, 5, 3, 3, 0, 0, 1, 1]]],
};
/** The duck pond: one colour, then two colours, then the one-launch ponds. */
export const CANARDS = {
  one: [
    [BASSIN, [3]],
    [[1, 1, 3, 0, 1, 3, 2, 1, 0, 3], [1]],
    [[0, 2, 2, 3, 2, 0, 3, 2, 3, 2, 0, 2], [2]],
  ],
  two: [
    [
      [3, 0, 1, 3, 0, 3, 2, 0, 1, 2],
      [0, 1],
    ],
    [
      [4, 3, 3, 0, 4, 3, 1, 3, 0, 3, 4, 1],
      [4, 0],
    ],
    [
      [2, 5, 2, 3, 5, 2, 3, 2, 5, 3, 2, 2, 3, 5, 2],
      [5, 3],
    ],
  ],
  once: [
    [[0, 3, 3, 1, 0, 3, 1, 3, 3, 0, 1, 3, 2, 3, 0, 3], [0]],
    [
      [1, 4, 1, 3, 4, 1, 3, 3, 1, 4, 1, 3, 1, 4],
      [4, 3],
    ],
    [[2, 0, 2, 5, 2, 0, 5, 2, 2, 0, 2, 5, 2, 0, 2, 5, 2, 2], [5]],
  ],
};
/** The wheel of stars: wheels of sectors to count in equal parts, then wheels whose contrary event is asked. */
export const GRANDE = {
  parts: [
    [ROUE, [0]],
    [[3, 3, 3, 3, 3, 1, 1, 4], [1]],
    [
      [2, 2, 2, 2, 0, 0, 0, 5, 5, 5, 5, 5],
      [2, 0],
    ],
  ],
  contrary: [
    [ETOILES, [STAR]],
    [stars(16, [0, 3, 7, 10, 14]), [STAR]],
    [[1, 0, 1, 1, 2, 1, 1, 0, 1, 1], [1]],
  ],
  once: [
    [stars(24, [0, 5, 10, 14, 19]), [STAR]],
    [stars(18, [0, 2, 5, 8, 10, 13, 16]), [STAR]],
    [stars(20, [0, 7, 13]), [STAR]],
  ],
};

const given = ([parts, event]) =>
  `$p(\\text{${eventLabel(event)}}) = \\dfrac{${countOf(parts, event)}}{${parts.length}}$`;
const couleurs = {
  id: 'roue-des-couleurs',
  travel: 'walk', // the fair is in the schoolyard: he walks from one stand to the next
  name: 'La roue des couleurs',
  art: 'rouecouleurs',
  module: 1,
  key: stepOf('k1').key,
  bravo: `Une issue est un résultat possible. Pour savoir si des issues ont autant de chances, je compte les parts égales de chacune.`,
  lesson: {
    blocks: stepOf('k1').lesson.blocks,
    example: () =>
      `La roue de $${ROUE.length}$ parts égales${NB}: $3$ pour le rouge, $2$ pour le bleu, $1$ pour le vert. Les $${coloursOf(ROUE).length}$ couleurs ne sont pas équiprobables${NB}; les $${ROUE.length}$ parts le sont.`,
    x: 0,
  },
  scene: {
    kind: 'chance',
    skin: 'wheel',
    host: 'Nora, à la roue des couleurs',
    look: { skin: 'light', hair: 'chestnut', hairStyle: 'curly', outfit: 'orange' },
    goals: [
      {
        kind: 'list',
        pool: COULEURS.list,
        need: 2,
        battery: 4,
        intro: `Voici la roue des couleurs. On la lance une fois, et la flèche montre où elle s’arrête${NB}: chaque résultat possible est une *issue*. Annonce le nombre d’issues, puis *Compter ▸*.`,
        again: `Une autre roue. Combien d’issues${NN}?`,
        ask: () => `Je lance la roue une fois. Sur combien de couleurs peut-elle s’arrêter${NN}?`,
      },
      {
        kind: 'fair',
        pool: COULEURS.fair,
        need: 3,
        battery: 5,
        intro: `Nora demande autre chose${NB}: ces issues ont-elles toutes *autant de chances*${NN}? Les petits traits du bord marquent des parts égales. Annonce le nombre d’issues, choisis ta réponse, puis *Vérifier ▸*.`,
        again: `Une autre roue${NB}: ses issues, et leurs chances.`,
        ask: () => `Combien d’issues${NN}? Ont-elles toutes autant de chances${NN}?`,
      },
      {
        kind: 'fair',
        named: true,
        once: true,
        pool: COULEURS.once,
        intro: `Des issues qui ont toutes autant de chances sont des issues *équiprobables*. La dernière roue${NB}: *un seul essai*.`,
        ask: () => `Dernière roue${NB}: combien d’issues${NN}? Sont-elles équiprobables${NN}?`,
        evidence: ([parts]) => numbersOf(K.issues, [coloursOf(parts).length, fairOf(parts)]),
      },
    ],
  },
};

const canards = {
  id: 'peche-aux-canards',
  travel: 'walk',
  name: 'La pêche aux canards',
  art: 'pechecanards',
  module: 2,
  key: stepOf('k2').key,
  bravo: `Chaque canard a autant de chances d’être pêché${NB}: la probabilité, c’est les issues favorables sur les issues possibles.`,
  lesson: {
    blocks: stepOf('k2').lesson.blocks,
    example: () =>
      `Dans le bassin de $${BASSIN.length}$ canards, $${countOf(BASSIN, [3])}$ sont jaunes${NB}: $p(\\text{jaune}) = \\dfrac{${countOf(BASSIN, [3])}}{${BASSIN.length}}$. Et $p(\\text{jaune ou rouge}) = \\dfrac{${countOf(BASSIN, [3, 0])}}{${BASSIN.length}}$, soit $\\dfrac{3}{4}$.`,
    x: 0,
  },
  scene: {
    kind: 'chance',
    skin: 'pond',
    host: 'Malo, à la pêche aux canards',
    look: { skin: 'brown', hair: 'black', hairStyle: 'short', outfit: 'blue' },
    goals: [
      {
        kind: 'chance',
        pool: CANARDS.one,
        need: 2,
        battery: 5,
        intro: `À la pêche aux canards, on pêche un canard sans regarder${NB}: chaque canard a autant de chances que les autres. La *probabilité* d’un événement compare ses issues favorables à toutes les issues possibles. Annonce les deux nombres, puis *Vérifier ▸*.`,
        again: `Malo remet des canards à l’eau. Les issues favorables, puis les issues possibles.`,
        ask: (n) => `Je pêche un canard au hasard. La probabilité de pêcher ${eventWords('pond', n[1])}${NN}?`,
      },
      {
        kind: 'chance',
        pool: CANARDS.two,
        need: 2,
        battery: 5,
        intro: `Un événement peut réunir plusieurs couleurs${NB}: toutes ses issues sont favorables.`,
        again: `Un autre bassin, deux couleurs.`,
        ask: (n) => `La probabilité de pêcher ${eventWords('pond', n[1])}${NN}?`,
      },
      {
        kind: 'chance',
        once: true,
        pool: CANARDS.once,
        intro: `Le dernier bassin${NB}: *un seul essai*. Issues favorables et issues possibles, du premier coup.`,
        ask: (n) => `Dernier bassin${NB}: la probabilité de pêcher ${eventWords('pond', n[1])}${NN}?`,
        evidence: (n) => numbersOf(K.compter, [countOf(n[0], n[1]), n[0].length]),
      },
    ],
  },
};

const grande = {
  id: 'roue-aux-etoiles',
  travel: 'walk',
  name: 'La roue aux étoiles',
  art: 'roueetoiles',
  module: 3,
  key: stepOf('k3').key,
  bravo: `Un événement et son contraire font le tour de la roue${NB}: je retire la probabilité de l’un à $1$ pour avoir celle de l’autre.`,
  lesson: {
    blocks: stepOf('k3').lesson.blocks,
    example: () =>
      `Sur la roue de $${ETOILES.length}$ parts égales, ${given([ETOILES, [STAR]])}. Donc $p(\\text{${notLabel([STAR])}}) = 1 - \\dfrac{${countOf(ETOILES, [STAR])}}{${ETOILES.length}} = \\dfrac{${ETOILES.length - countOf(ETOILES, [STAR])}}{${ETOILES.length}}$, soit $\\dfrac{3}{4}$.`,
    x: 0,
  },
  scene: {
    kind: 'chance',
    skin: 'wheel',
    host: 'Jade, à la roue aux étoiles',
    look: { skin: 'wheat', hair: 'black', hairStyle: 'curly', outfit: 'violet' },
    goals: [
      {
        kind: 'chance',
        merged: true,
        pool: GRANDE.parts,
        need: 2,
        battery: 5,
        intro: `Jade a ressorti une roue de couleurs. Ses couleurs n’ont pas autant de chances${NB}: pour une probabilité, il faut des issues équiprobables. Compte donc les parts égales, avec les traits du bord.`,
        again: `Une autre roue${NB}: compte ses parts égales.`,
        ask: (n) => `La probabilité que la roue s’arrête sur ${eventWords('wheel', n[1])}${NN}?`,
      },
      {
        kind: 'contrary',
        pool: GRANDE.contrary,
        need: 2,
        battery: 5,
        intro: `Voici la roue aux étoiles. Jade donne la probabilité d’un événement, et demande celle de l’événement *contraire*${NB}: celui qui se réalise quand le premier ne se réalise pas. Annonce son numérateur et son dénominateur.`,
        again: `Une autre roue${NB}: la probabilité de l’événement contraire.`,
        ask: (n) => `${given(n)}. Et $p(\\text{${notLabel(n[1])}})$${NN}?`,
      },
      {
        kind: 'contrary',
        once: true,
        pool: GRANDE.once,
        intro: `La dernière roue${NB}: *un seul essai*. La probabilité de l’événement contraire, du premier coup.`,
        ask: (n) => `Dernière roue${NB}: ${given(n)}. Et $p(\\text{${notLabel(n[1])}})$${NN}?`,
        evidence: (n) => numbersOf(K.contraire, [n[0].length - countOf(n[0], n[1]), n[0].length]),
      },
    ],
  },
};

/** « L’échauffement » — the prerequisite test, a ride on three lanes (`tunable/warmup`): the yard's questions and skills. */
const warmup = {
  id: 'echauffement',
  name: 'L’échauffement',
  art: 'warmup',
  bravo: 'Tu es prêt. La roue des couleurs tourne près du préau.',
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
  world: 'La fête du collège',
  hello: `La fête du collège bat son plein. D’abord un échauffement${NB}: la question est en haut, les réponses arrivent sur trois voies.`,
  method: YARD.method,
  places: [
    warmup,
    couleurs,
    canards,
    grande,
    rounds('carnet', 'Le carnet', 'carnet'),
    rounds('brevet', 'Le défi brevet', 'brevet'),
    rounds('fiche', 'La fiche', 'fiche'),
  ],
};
