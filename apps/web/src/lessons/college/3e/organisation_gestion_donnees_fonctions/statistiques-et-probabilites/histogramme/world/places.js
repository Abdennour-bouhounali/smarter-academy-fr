/**
 * Lesson 2 of « Statistiques et probabilités » in « LE MONDE RÉGLABLE » (`tunable-world`, GAME_WORLD.md « Le monde
 * réglable »): the ROAD of places Zéro travels — ONE story for the chapter (owner, 2026-12-04), « La fête du collège »:
 * three more stands, ON FOOT from one to the next. Written by hand (the compiler's `world/index.js` reads `ROAD`).
 * Every number a person says or the world shows is DATA here or in `yard.js`; `places.test.js` computes each of them
 * again.
 *   1 « Le lancer de balle »        the lawn is cut in bands of 5 m: he sorts throws (one falls exactly on a bound),
 *                                    each adds a cell to the pile of its band; the piles get their name, an histogram,
 *                                    and he reads the count of a class, the total; one launch → 🗝 classes (P1).
 *   2 « La course en sac »          a sheet of times: he raises one bar per class, the times then fall under his
 *                                    bars; one launch → 🗝 tracer (P2).
 *   3 « Le tableau des résultats »  the count of a group of throws (at least, less than, between), then its
 *                                    frequency; one launch → 🗝 groupe (P3).
 *   4–6                             the yard's written answers, the brevet challenge, the fiche (the kit's rounds).
 */
import { numbersOf } from '../../../../../../common/gameworld/numberGallery';
import {
  classTex,
  countsOf,
  groupOf,
  groupWords,
  heightsClaim,
  sumOf,
  valueTex,
} from '../../../../../../common/gameworld/tunable/bands/bands';
import { LAWN, MATIN, QUIZ, RACE, SACS, SKILLS, YARD, barsOf, classOf, listOf, percentOf } from './yard';

const K = { classes: 'classes', tracer: 'tracer', groupe: 'groupe' };
const NB = ' '; // before : and units
const NN = ' '; // before ? ! ;
const stepOf = (id) => YARD.steps.find((s) => s.id === id);
const narrow = (s) => s.replace(/ ;/g, `${NN};`).replace(/ :/g, `${NB}:`);

// —— the questions of each place: DATA only ——
/** The lawn: throws to sort (tenths of a metre; two fall on a bound), histograms to read, the one-launch ones. */
export const LANCER = {
  sort: [[124], [100], [63], [187], [150], [38], [212], [50], [99]],
  read: [
    [MATIN, 2],
    [[3, 6, 8, 5, 3], 1],
    [[1, 4, 8, 5, 2], 3],
  ],
  total: [
    [MATIN, 0, 4],
    [[3, 6, 8, 5, 3], 0, 4],
  ],
  once: [
    [[3, 7, 6, 3, 1], 1],
    [[2, 4, 9, 6, 4], 2],
    [[4, 8, 5, 2, 1], 0],
  ],
};
/** The sack race: sheets of times (tenths of a second), each with times that fall on a bound. */
export const COURSE = {
  build: [
    [SACS],
    [[110, 200, 165, 140, 250, 190, 175, 225, 150, 280, 125, 205]],
    [[135, 100, 220, 180, 150, 265, 145, 200, 195, 240]],
  ],
  once: [
    [[160, 120, 250, 205, 150, 185, 100, 230, 175, 295, 145]],
    [[200, 130, 165, 255, 150, 115, 225, 190, 270, 140, 245, 105]],
    [[125, 175, 150, 210, 290, 100, 235, 160, 200, 180]],
  ],
};
/** The board of results: groups to count (`[COUNTS, lo, hi]`), then groups whose frequency is a whole percentage. */
export const RESULTATS = {
  group: [
    [MATIN, 2, 4],
    [[3, 6, 8, 5, 3], 0, 1],
    [[1, 4, 8, 5, 2], 1, 3],
    [[2, 7, 6, 3, 2], 3, 4],
  ],
  share: [
    [MATIN, 2, 4],
    [[3, 6, 8, 5, 3], 0, 1],
    [[1, 4, 8, 5, 2], 1, 2],
    [[4, 7, 9, 3, 2], 3, 4],
  ],
  once: [
    [[2, 6, 7, 4, 1], 2, 4],
    [[5, 8, 7, 3, 2], 0, 1],
    [[1, 3, 9, 5, 2], 3, 4],
  ],
};

const lancer = {
  id: 'lancer-de-balle',
  travel: 'walk', // the fair is in the schoolyard: he walks from one stand to the next
  name: 'Le lancer de balle',
  art: 'lancerballe',
  module: 1,
  key: stepOf('k1').key,
  bravo: `Une bande est une classe, sa pile est une barre${NB}: sa hauteur est l’effectif. Et un lancer qui tombe sur une borne ouvre la classe suivante.`,
  lesson: {
    blocks: stepOf('k1').lesson.blocks,
    example: () =>
      `Les lancers d’une matinée${NB}: ${narrow(barsOf(LAWN, MATIN))}. La plus haute barre est celle de la classe ${classOf(LAWN, 2)}${NB}: $${MATIN[2]}$ lancers. En tout${NB}: $${MATIN.join(' + ')} = ${sumOf(MATIN)}$ lancers.`,
    x: 0,
  },
  scene: {
    kind: 'bands',
    axis: LAWN,
    host: 'Sami, au lancer de balle',
    noun: { one: 'lancer', many: 'lancers' },
    goals: [
      {
        kind: 'sort',
        pool: LANCER.sort,
        need: 4,
        battery: 6,
        intro: `Voici le lancer de balle. La pelouse est découpée en *bandes* de $5$${NB}m, et chaque lancer ajoute une case sur la pile de sa bande. Regarde la longueur du lancer, choisis sa bande, puis *Lancer ▸*.`,
        again: `Un autre lancer. Dans quelle bande tombe-t-il${NN}?`,
        ask: (n) => `Un lancer de $${valueTex(n[0])}$${NB}m. Dans quelle bande tombe-t-il${NN}?`,
      },
      {
        kind: 'read',
        pool: LANCER.read,
        need: 2,
        battery: 4,
        intro: `Tous les lancers de la matinée sont rangés. Ces piles forment un *histogramme*${NB}: chaque bande est une *classe*, et la hauteur de sa barre est son *effectif*. Annonce l’effectif demandé, puis *Compter ▸*.`,
        again: `Un autre histogramme. Quel est l’effectif de la classe demandée${NN}?`,
        ask: (n) => `Combien de lancers dans la classe $${classTex(LAWN, n[1])}$${NN}?`,
      },
      {
        kind: 'group',
        pool: LANCER.total,
        need: 1,
        battery: 3,
        intro: `Et tous ensemble${NN}? Annonce le nombre total de lancers, puis *Compter ▸*.`,
        ask: () => `Combien de lancers en tout${NN}?`,
      },
      {
        kind: 'read',
        once: true,
        pool: LANCER.once,
        intro: `Le dernier histogramme${NB}: *un seul essai*. Lis l’effectif de la classe demandée du premier coup.`,
        ask: (n) => `Dernière lecture${NB}: l’effectif de la classe $${classTex(LAWN, n[1])}$${NN}?`,
        evidence: (n) => numbersOf(K.classes, [n[0][n[1]]]),
      },
    ],
  },
};

const times = ([v]) => `$${v.length}$ temps`;
const course = {
  id: 'course-en-sac',
  travel: 'walk',
  name: 'La course en sac',
  art: 'coursesac',
  module: 2,
  key: stepOf('k2').key,
  bravo: `Chaque temps dans sa classe, borne de gauche comprise${NB}: la somme des hauteurs est le nombre de coureurs.`,
  lesson: {
    blocks: stepOf('k2').lesson.blocks,
    example: () =>
      `Les temps ${narrow(listOf(SACS))}, en secondes. Rangés en quatre classes de $5$${NB}s, ils donnent les hauteurs $${countsOf(RACE, SACS).join('$, $')}$. Les deux temps de $15$${NB}s sont dans la classe ${classOf(RACE, 1)}.`,
    x: 0,
  },
  scene: {
    kind: 'bands',
    axis: RACE,
    host: 'Inès, à la course en sac',
    noun: { one: 'coureur', many: 'coureurs' },
    goals: [
      {
        kind: 'build',
        pool: COURSE.build,
        need: 2,
        battery: 5,
        intro: `Ici, on chronomètre la course en sac. Inès a noté les temps sur son relevé, en secondes. À toi de tracer l’histogramme${NB}: monte chaque barre à l’effectif de sa classe, puis *Vérifier ▸*. Attention aux temps qui tombent sur une borne.`,
        again: `Une autre course, un autre relevé. Monte les quatre barres.`,
        ask: (n) => `Mon relevé${NB}: ${times(n)}. Quelle hauteur pour chaque classe${NN}?`,
      },
      {
        kind: 'build',
        once: true,
        pool: COURSE.once,
        intro: `La dernière course${NB}: *un seul essai*. Range chaque temps dans sa classe et monte les quatre barres du premier coup.`,
        ask: (n) => `Dernier relevé${NB}: ${times(n)}. Les quatre hauteurs${NN}?`,
        evidence: ([v]) => heightsClaim(K.tracer, countsOf(RACE, v)),
      },
    ],
  },
};

const resultats = {
  id: 'tableau-des-resultats',
  travel: 'walk',
  name: 'Le tableau des résultats',
  art: 'resultats',
  module: 3,
  key: stepOf('k3').key,
  bravo: `Pour un groupe de valeurs, j’additionne ses barres. Pour sa fréquence, je divise par l’effectif total.`,
  lesson: {
    blocks: stepOf('k3').lesson.blocks,
    example: () =>
      `Les lancers d’au moins $10$${NB}m${NB}: $${MATIN.slice(2).join(' + ')} = ${groupOf(MATIN, 2, 4)}$. Sur $${sumOf(MATIN)}$ lancers, leur fréquence est $\\dfrac{${groupOf(MATIN, 2, 4)}}{${sumOf(MATIN)}}$, soit $${percentOf(groupOf(MATIN, 2, 4), sumOf(MATIN))}\\,\\%$.`,
    x: 0,
  },
  scene: {
    kind: 'bands',
    axis: LAWN,
    host: 'Louise, au tableau des résultats',
    noun: { one: 'lancer', many: 'lancers' },
    goals: [
      {
        kind: 'group',
        pool: RESULTATS.group,
        need: 3,
        battery: 5,
        intro: `Louise affiche l’histogramme des lancers. Elle ne demande plus une seule classe, mais un *groupe* de lancers${NB}: repère les barres du groupe, additionne-les, puis *Compter ▸*.`,
        again: `Un autre groupe. Quelles barres comptes-tu${NN}?`,
        ask: (n) => `Combien de lancers ${groupWords(LAWN, n[1], n[2])}${NN}?`,
      },
      {
        kind: 'share',
        pool: RESULTATS.share,
        need: 2,
        battery: 5,
        intro: `Un effectif ne dit pas tout${NB}: est-ce beaucoup, sur tous les lancers${NN}? La *fréquence* compare le groupe au total. Annonce l’effectif du groupe *et* sa fréquence en pourcentage, puis *Vérifier ▸*.`,
        again: `Un autre groupe${NB}: son effectif, puis sa fréquence.`,
        ask: (n) =>
          `Les lancers ${groupWords(LAWN, n[1], n[2])}${NB}: leur effectif, et leur fréquence en pourcentage${NN}?`,
      },
      {
        kind: 'share',
        once: true,
        pool: RESULTATS.once,
        intro: `Le dernier groupe${NB}: *un seul essai*. Son effectif et sa fréquence, du premier coup.`,
        ask: (n) => `Dernier groupe${NB}: les lancers ${groupWords(LAWN, n[1], n[2])}. Effectif et fréquence${NN}?`,
        evidence: (n) =>
          numbersOf(K.groupe, [groupOf(n[0], n[1], n[2]), percentOf(groupOf(n[0], n[1], n[2]), sumOf(n[0]))]),
      },
    ],
  },
};

/** « L’échauffement » — the prerequisite test, a ride on three lanes (`tunable/warmup`): the yard's questions and skills. */
const warmup = {
  id: 'echauffement',
  name: 'L’échauffement',
  art: 'warmup',
  bravo: 'Tu es prêt. La pelouse du lancer de balle est derrière le gymnase.',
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
  hello: `La fête du collège continue. D’abord un échauffement${NB}: la question est en haut, les réponses arrivent sur trois voies.`,
  method: YARD.method,
  places: [
    warmup,
    lancer,
    course,
    resultats,
    rounds('carnet', 'Le carnet', 'carnet'),
    rounds('brevet', 'Le défi brevet', 'brevet'),
    rounds('fiche', 'La fiche', 'fiche'),
  ],
};
