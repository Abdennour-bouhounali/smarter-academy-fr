/**
 * Lesson 5 of « Statistiques et probabilités » in « LE MONDE RÉGLABLE » (`tunable-world`, GAME_WORLD.md « Le monde
 * réglable »): the ROAD of places Zéro travels — ONE story for the chapter (owner, 2026-12-04), « La fête du collège »:
 * the last three stands, ON FOOT from one to the next. Written by hand (the compiler's `world/index.js` reads `ROAD`).
 * Every number a person says or the world shows is DATA here or in `yard.js`; `places.test.js` computes each of them
 * again. A series of throws is the sequence its SEED gives (`trials.js`). No money, no bet.
 *   1 « Le tableur du club »      the maths club simulates its games before building them: the bounds of the random
 *                                  function for a die, then the numbers that stand for a colour of a wheel; the word
 *                                  « simuler » comes after; one launch, in a programme → 🗝 simuler (P1).
 *   2 « Le lanceur automatique »  a machine throws a coin without end: the frequency after 10, 20, 50 … throws, his
 *                                  points on the chart; then where the frequency of a wheel will settle over a
 *                                  thousand throws; one launch → 🗝 stabiliser (P2).
 *   3 « Le dé mystère »           the dice of a stand: what a balanced die gives (the expected count), then observed
 *                                  counts — does the model hold or not; one launch → 🗝 juger (P3).
 *   4–6                           the yard's written answers, the brevet challenge, the fiche (the kit's rounds).
 */
import { numbersOf } from '../../../../../../common/gameworld/numberGallery';
import {
  STEPS,
  eventName,
  fitsOf,
  hitsOf,
  percentOf,
  spinner,
  wheel,
} from '../../../../../../common/gameworld/tunable/trials/trials';
import { DE, PIECE, QUIZ, ROUE, SERIE, SKILLS, TRUQUE, YARD } from './yard';

const K = { simuler: 'simuler', stabiliser: 'stabiliser', juger: 'juger' };
const NB = ' '; // before : and units, inside « »
const NN = ' '; // before ? ! ;
const stepOf = (id) => YARD.steps.find((s) => s.id === id);
const sum = (s) => s.reduce((t, v) => t + v, 0);
/** A whole number inside a formula, grouped by thousands. */
const nb = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');
const pct = (f) => `${f}\\,\\%`;
const thing = (X) => (X.look === 'die' ? 'ce dé' : 'cette roue');
const piece = (X) => (X.look === 'die' ? 'face' : 'part');

// —— the questions of each place: DATA only ——
/** The club's spreadsheet: numbered experiments (their bounds), coloured wheels (their code), the one-launch wheels. */
export const TABLEUR = {
  bounds: [[DE], [spinner(8)], [spinner(5)]],
  code: [[ROUE], [wheel(4, 1, 1)], [wheel(5, 2, 2)], [wheel(8, 3, 3)]],
  once: [[wheel(6, 1, 4)], [wheel(10, 7, 1)], [wheel(8, 5, 0)]],
};
/** The automatic thrower: ONE running series of the coin read later and later, then wheels and the seed of their
 *  thousand throws. */
export const LANCEUR = {
  point: STEPS.map((n) => [PIECE, SERIE, n]),
  settle: [
    [ROUE, 8],
    [wheel(4, 1, 1), 6],
    [wheel(5, 2, 2), 15],
    [wheel(4, 3, 3), 3],
  ],
  once: [
    [wheel(5, 1, 4), 8],
    [wheel(10, 7, 5), 13],
    [wheel(5, 3, 0), 1],
  ],
};
/** The mystery dice: balanced series (experiment, seed, throws), then observed counts to judge. */
export const MYSTERE = {
  expect: [
    [DE, 2, 600],
    [spinner(4), 2, 1000],
    [DE, 1, 1200],
    [spinner(5), 2, 400],
  ],
  judge: [
    [DE, [97, 104, 95, 108, 99, 97]],
    [DE, TRUQUE],
    [spinner(4), [103, 96, 94, 107]],
    [spinner(5), [90, 92, 150, 84, 84]],
  ],
  once: [
    [DE, [204, 193, 207, 190, 211, 195]],
    [DE, [44, 46, 45, 43, 47, 75]],
    [spinner(8), [96, 104, 99, 93, 108, 101, 97, 102]],
  ],
};

const early = hitsOf(PIECE, SERIE, STEPS[0])[STEPS[0]];
const late = hitsOf(PIECE, SERIE, STEPS[STEPS.length - 1])[STEPS[STEPS.length - 1]];
const thrown = sum(TRUQUE);
const heavy = Math.max(...TRUQUE);

const tableur = {
  id: 'tableur-du-club',
  travel: 'walk', // the fair is in the schoolyard: he walks from one stand to the next
  name: 'Le tableur du club',
  art: 'tableurclub',
  module: 1,
  key: stepOf('k1').key,
  bravo: `Autant de nombres que d’issues, avec les mêmes chances${NB}: la machine joue à ma place, autant de fois que je veux.`,
  lesson: {
    blocks: stepOf('k1').lesson.blocks,
    example: () =>
      `Au club, le dé${NB}: un nombre au hasard entre $1$ et $${DE.n}$. La roue de $${ROUE.n}$ parts dont $${ROUE.k}$ rouges${NB}: un nombre entre $1$ et $${ROUE.n}$, «${NB}rouge${NB}» s’il est inférieur ou égal à $${ROUE.k}$.`,
    x: 0,
  },
  scene: {
    kind: 'trials',
    host: 'Malo, au club de maths',
    look: { skin: 'wheat', hair: 'chestnut', hairStyle: 'short', outfit: 'teal' },
    goals: [
      {
        kind: 'bounds',
        pool: TABLEUR.bounds,
        need: 2,
        battery: 4,
        intro: `Avant de fabriquer un jeu pour la fête, le club de maths le fait jouer par son tableur. Une formule tire un nombre entier au hasard entre deux bornes. Règle les bornes pour qu’elle joue le rôle du dé, puis *Tirer ▸*.`,
        again: `Malo pose un autre jeu. Les deux bornes de la formule.`,
        ask: (n) =>
          `Ma formule tire un nombre entier au hasard entre deux bornes. Quelles bornes pour remplacer ${thing(n[0])}${NN}?`,
      },
      {
        kind: 'code',
        pool: TABLEUR.code,
        need: 2,
        battery: 5,
        intro: `Une roue de couleurs ne porte aucun nombre. Le tableur en tire quand même${NB}: autant de nombres que de parts, et les plus petits jouent la couleur. Règle le nombre de nombres, puis jusqu’où ils jouent la couleur.`,
        again: `Une autre roue${NB}: combien de nombres, et combien pour la couleur${NN}?`,
        ask: (n) =>
          `Je tire un nombre entre $1$ et combien${NN}? Et jusqu’à quel nombre j’affiche «${NB}${eventName(n[0])}${NB}»${NN}?`,
      },
      {
        kind: 'code',
        tool: 'block',
        once: true,
        pool: TABLEUR.once,
        intro: `Tu viens de *simuler* une expérience${NB}: des nombres tirés au hasard, avec les mêmes chances. Dans un programme, c’est le bloc «${NB}nombre aléatoire entre … et …${NB}» qui tire. La dernière roue${NB}: *un seul essai*.`,
        ask: (n) =>
          `Dernière roue, dans un programme${NB}: un nombre aléatoire entre $1$ et combien${NN}? «${NB}${eventName(n[0])}${NB}» jusqu’à quel nombre${NN}?`,
        evidence: (n) => numbersOf(K.simuler, [n[0].n, n[0].k]),
      },
    ],
  },
};

const lanceur = {
  id: 'lanceur-automatique',
  travel: 'walk',
  name: 'Le lanceur automatique',
  art: 'lanceur',
  module: 2,
  key: stepOf('k2').key,
  bravo: `Au début la fréquence saute${NB}; plus les lancers sont nombreux, plus elle se pose près de la probabilité.`,
  lesson: {
    blocks: stepOf('k2').lesson.blocks,
    example: () =>
      `La pièce du lanceur${NB}: «${NB}pile${NB}» $${early}$ fois sur $${STEPS[0]}$, soit $${pct((100 * early) / STEPS[0])}$${NB}; puis $${late}$ fois sur $${nb(STEPS[STEPS.length - 1])}$, soit $${pct((100 * late) / STEPS[STEPS.length - 1])}$, tout près de $p(\\text{pile}) = 50\\,\\%$.`,
    x: 0,
  },
  scene: {
    kind: 'trials',
    host: 'Théo, au lanceur automatique',
    look: { skin: 'brown', hair: 'black', hairStyle: 'short', outfit: 'orange' },
    goals: [
      {
        kind: 'point',
        pool: LANCEUR.point,
        need: 3,
        battery: 5,
        intro: `Le lanceur automatique lance une pièce, encore et encore, et son compteur retient les «${NB}pile${NB}». La *fréquence* de «${NB}pile${NB}», c’est le nombre de «${NB}pile${NB}» divisé par le nombre de lancers. Annonce-la en pourcentage, puis *Vérifier ▸*.`,
        again: `La machine continue de lancer. La fréquence, maintenant${NN}?`,
        ask: (n) =>
          `$${nb(n[2])}$ lancers, $${hitsOf(n[0], n[1], n[2])[n[2]]}$ fois «${NB}pile${NB}». Quelle est la fréquence de «${NB}pile${NB}», en pourcentage${NN}?`,
      },
      {
        kind: 'settle',
        pool: LANCEUR.settle,
        need: 2,
        battery: 5,
        intro: `Tu l’as vu${NB}: au début la fréquence saute, puis elle bouge de moins en moins. Théo installe une roue${NB}: elle sera lancée $1\\,000$ fois. Pose ta ligne là où la fréquence va *se stabiliser*, puis *Lancer ▸*.`,
        again: `Une autre roue, mille lancers${NB}: où la fréquence va-t-elle se poser${NN}?`,
        ask: (n) =>
          `Mille lancers de cette roue. Autour de quel pourcentage la fréquence de «${NB}${eventName(n[0])}${NB}» va-t-elle se stabiliser${NN}?`,
      },
      {
        kind: 'settle',
        once: true,
        pool: LANCEUR.once,
        intro: `La dernière roue${NB}: *un seul essai*. Où la fréquence va-t-elle se stabiliser, du premier coup${NN}?`,
        ask: (n) =>
          `Dernière roue, mille lancers${NB}: la fréquence de «${NB}${eventName(n[0])}${NB}» se stabilise autour de quel pourcentage${NN}?`,
        evidence: (n) => numbersOf(K.stabiliser, [percentOf(n[0])]),
      },
    ],
  },
};

const mystere = {
  id: 'de-mystere',
  travel: 'walk',
  name: 'Le dé mystère',
  art: 'demystere',
  module: 3,
  key: stepOf('k3').key,
  bravo: `De petits écarts, c’est le hasard${NB}; un grand écart sur beaucoup de lancers, et le modèle ne tient plus.`,
  lesson: {
    blocks: stepOf('k3').lesson.blocks,
    example: () =>
      `Le dé du stand, lancé $${thrown}$ fois${NB}: chaque face est attendue environ $${thrown / TRUQUE.length}$ fois. Le $${TRUQUE.indexOf(heavy) + 1}$ sort $${heavy}$ fois${NB}: sa fréquence, $\\dfrac{${heavy}}{${thrown}} \\approx ${pct(Math.round((100 * heavy) / thrown))}$, est loin de $\\dfrac{1}{6} \\approx 17\\,\\%$. Ce dé n’est sans doute pas équilibré.`,
    x: 0,
  },
  scene: {
    kind: 'trials',
    host: 'Sarah, au stand des dés',
    look: { skin: 'light', hair: 'brown', hairStyle: 'hijab', outfit: 'violet' },
    goals: [
      {
        kind: 'expect',
        pool: MYSTERE.expect,
        need: 2,
        battery: 5,
        intro: `Sarah a reçu des dés et des roues pour son stand. Sont-ils équilibrés${NN}? D’abord, ce que donne un dé équilibré${NB}: annonce combien de fois chaque face devrait sortir, puis *Lancer ▸*.`,
        again: `Un autre jeu équilibré${NB}: combien de fois chaque issue, environ${NN}?`,
        ask: (n) =>
          `$${nb(n[2])}$ lancers, et chaque ${piece(n[0])} a autant de chances. Environ combien de fois chaque ${piece(n[0])} devrait-elle sortir${NN}?`,
      },
      {
        kind: 'judge',
        pool: MYSTERE.judge,
        need: 2,
        battery: 5,
        intro: `Voici les lancers d’un jeu du stand. Le *modèle*${NB}: il est équilibré. Annonce l’effectif attendu pour chaque issue, puis dis si le modèle tient.`,
        again: `Un autre jeu du stand${NB}: l’effectif attendu, puis ton avis sur le modèle.`,
        ask: (n) =>
          `$${nb(sum(n[1]))}$ lancers de ${thing(n[0])}${NB}: voici combien de fois chaque ${piece(n[0])} est sortie. L’effectif attendu${NN}? Et le modèle, il tient${NN}?`,
      },
      {
        kind: 'judge',
        once: true,
        pool: MYSTERE.once,
        intro: `Le dernier jeu du stand${NB}: *un seul essai*. L’effectif attendu, et ton avis sur le modèle.`,
        ask: (n) =>
          `Dernier jeu, $${nb(sum(n[1]))}$ lancers${NB}: l’effectif attendu pour chaque ${piece(n[0])}${NN}? Le modèle tient-il${NN}?`,
        evidence: (n) => numbersOf(K.juger, [sum(n[1]) / n[0].n, fitsOf(n[1]) ? 1 : 0]),
      },
    ],
  },
};

/** « L’échauffement » — the prerequisite test, a ride on three lanes (`tunable/warmup`): the yard's questions and skills. */
const warmup = {
  id: 'echauffement',
  name: 'L’échauffement',
  art: 'warmup',
  bravo: 'Tu es prêt. Le club de maths t’attend devant son tableur.',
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
  hello: `Dernière tournée à la fête du collège. D’abord un échauffement${NB}: la question est en haut, les réponses arrivent sur trois voies.`,
  method: YARD.method,
  places: [
    warmup,
    tableur,
    lanceur,
    mystere,
    rounds('carnet', 'Le carnet', 'carnet'),
    rounds('brevet', 'Le défi brevet', 'brevet'),
    rounds('fiche', 'La fiche', 'fiche'),
  ],
};
