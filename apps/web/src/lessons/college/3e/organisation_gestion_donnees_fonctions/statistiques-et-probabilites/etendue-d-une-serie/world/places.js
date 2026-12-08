/**
 * Lesson 1 of « Statistiques et probabilités » in « LE MONDE RÉGLABLE » (`tunable-world`, GAME_WORLD.md « Le monde
 * réglable »): the ROAD of places Zéro travels — ONE story for the chapter (owner, 2026-12-04), « La fête du collège »:
 * the basket stand, ON FOOT from one corner of the stand to the next. Written by hand (the compiler's `world/index.js`
 * reads `ROAD`). Every number a person says or the world shows is DATA here or in `yard.js`; `places.test.js` computes
 * each of them again.
 *   1 « Le tir au panier »      each player threw twelve balls: the balls that went in stand in a column. He announces
 *                                the length of the ribbon that goes from the shortest column to the tallest — that
 *                                length gets its name, the range; one launch → 🗝 etendue (P1).
 *   2 « Le partage des balles »  every column levelled at HIS height (the mean), then the columns lined up and HIS line
 *                                drawn (the median); one launch for both → 🗝 centre (P2).
 *   3 « Le duel des équipes »    two teams with the same mean: the range of each, and which one is the more regular;
 *                                one launch → 🗝 comparer (P3).
 *   4–6                          the yard's written answers, the brevet challenge, the fiche (the kit's rounds).
 */
import { numbersOf } from '../../../../../../common/gameworld/numberGallery';
import { meanOf, medianOf, sortedOf, spanOf, sumOf } from '../../../../../../common/gameworld/tunable/scores/scores';
import { DUEL, EQUIPE, QUIZ, SKILLS, YARD, highOf, listOf, lowOf } from './yard';

const K = { etendue: 'etendue', centre: 'centre', comparer: 'comparer' };
const NB = ' '; // before : and units
const NN = ' '; // before ? ! ;
const stepOf = (id) => YARD.steps.find((s) => s.id === id);
const series = (s) => listOf(s).replace(/ ;/g, `${NN};`);

// —— the teams of each place: DATA only (`[SCORES]`: one team; `[A, B]`: the two teams of a duel) ——
/** The basket stand: the ribbons he measures before the word, the ranges he gives, the one-launch teams. */
export const PANIER = {
  ribbon: [[[5, 9, 4, 11, 6]], [[8, 8, 2, 10, 7, 6]], [[6, 7, 5, 7, 6]]],
  range: [[[0, 9, 12, 4, 7, 10, 5]], [[11, 9, 10, 12, 9, 10]], [[3, 10, 6, 8]]],
  once: [[[4, 9, 6, 10, 7]], [[12, 5, 8, 7, 9, 3]], [[1, 6, 4, 5, 3]]],
};
/** The sharing: teams whose mean is whole, teams whose median is whole, teams where the two differ. */
export const PARTAGE = {
  mean: [[[5, 9, 4, 11, 6]], [[8, 2, 10, 3, 2]], [[3, 9, 5, 11, 10, 10]], [[12, 4, 9, 11]]],
  median: [[[5, 9, 4, 11, 6]], [[10, 3, 11, 8, 6, 4]], [[3, 12, 2, 9, 3]], [[4, 11, 8, 12, 2, 10, 8, 10]]],
  once: [[[2, 9, 3, 12, 4]], [[8, 1, 9, 10, 7]], [[5, 12, 4, 5, 2, 8]]],
};
/** The duels: two teams with the same mean, one clearly more regular than the other. */
export const DUELS = {
  duel: [
    DUEL,
    [
      [1, 9, 11, 3, 6],
      [5, 7, 6, 6, 6],
    ],
    [
      [8, 10, 9, 9],
      [12, 4, 10, 10],
    ],
    [
      [3, 8, 5, 0, 9],
      [4, 6, 5, 5, 5],
    ],
  ],
  once: [
    [
      [7, 9, 8, 8],
      [4, 12, 6, 10],
    ],
    [
      [0, 10, 4, 6],
      [4, 6, 5, 5],
    ],
    [
      [9, 3, 6, 12, 5],
      [6, 8, 7, 7, 7],
    ],
  ],
};
/** The team that is the more regular in a duel: 0 the first, 1 the second. */
export const calmOf = ([A, B]) => (spanOf(A) < spanOf(B) ? 0 : 1);

const players = ([s]) => `$${s.length}$ joueurs`;

const panier = {
  id: 'tir-au-panier',
  travel: 'walk', // the fair is in the schoolyard: he walks from one stand to the next
  name: 'Le tir au panier',
  art: 'panier',
  module: 1,
  key: stepOf('k1').key,
  bravo: `Un ruban du plus petit score au plus grand${NB}: sa longueur est l’étendue de la série. Plus il est court, plus les scores sont resserrés.`,
  lesson: {
    blocks: stepOf('k1').lesson.blocks,
    example: () =>
      `Une équipe a marqué ${series(EQUIPE)}. Le plus grand score est $${highOf(EQUIPE)}$, le plus petit est $${lowOf(EQUIPE)}$${NB}: l’étendue est $${highOf(EQUIPE)} - ${lowOf(EQUIPE)} = ${spanOf(EQUIPE)}$.`,
    x: 0,
  },
  scene: {
    kind: 'scores',
    goals: [
      {
        kind: 'range',
        plain: true,
        pool: PANIER.ribbon,
        need: 2,
        battery: 5,
        intro: `Voici le stand de tir au panier. Chaque joueur a lancé *douze* balles${NB}: ses paniers forment une colonne, et son score est écrit dessous. Un ruban doit aller du *plus petit* score au *plus grand*${NB}: annonce sa longueur, puis *Dérouler ▸*.`,
        again: `Une autre équipe a fini ses lancers. Quelle longueur de ruban annonces-tu${NN}?`,
        ask: (n) =>
          `Mon équipe de ${players(n)} a fini. Quelle longueur de ruban faut-il, du plus petit score au plus grand${NN}?`,
      },
      {
        kind: 'range',
        pool: PANIER.range,
        need: 2,
        battery: 4,
        intro: `Cette longueur a un nom${NB}: l’*étendue* de la série. Pour chaque équipe, annonce son étendue, puis *Dérouler ▸*.`,
        again: `Une autre équipe. Quelle est l’étendue de ses scores${NN}?`,
        ask: (n) => `Voici ${players(n)}. Quelle est l’étendue de leurs scores${NN}?`,
      },
      {
        kind: 'range',
        once: true,
        pool: PANIER.once,
        intro: `La dernière équipe${NB}: *un seul essai*. Repère ses deux scores extrêmes et annonce son étendue du premier coup.`,
        ask: (n) => `La dernière équipe, ${players(n)}. Son étendue${NN}?`,
        evidence: ([s]) => numbersOf(K.etendue, [spanOf(s)]),
      },
    ],
  },
};

const partage = {
  id: 'partage-des-balles',
  travel: 'walk',
  name: 'Le partage des balles',
  art: 'partage',
  module: 2,
  key: stepOf('k2').key,
  bravo: `La moyenne${NB}: toutes les balles, partagées également. La médiane${NB}: le score du milieu quand l’équipe est rangée. Deux résumés, deux calculs.`,
  lesson: {
    blocks: stepOf('k2').lesson.blocks,
    example: () =>
      `Les scores ${series(EQUIPE)}. Partagées également, les $${sumOf(EQUIPE)}$ balles donnent $${sumOf(EQUIPE)} \\div ${EQUIPE.length} = ${meanOf(EQUIPE)}$ par joueur${NB}: c’est la moyenne. Rangés, les scores s’écrivent ${series(sortedOf(EQUIPE))}${NB}: celui du milieu, $${medianOf(EQUIPE)}$, est la médiane.`,
    x: 0,
  },
  scene: {
    kind: 'scores',
    goals: [
      {
        kind: 'mean',
        pool: PARTAGE.mean,
        need: 2,
        battery: 5,
        intro: `Ici, on partage. Si toutes les colonnes avaient la *même hauteur*, sans ajouter ni retirer de balle, quelle serait cette hauteur${NN}? C’est la *moyenne* de l’équipe. Annonce-la, puis *Partager ▸*.`,
        again: `Une autre équipe à partager. Quelle moyenne annonces-tu${NN}?`,
        ask: (n) => `${players(n)}. Si chacun avait le même score, lequel serait-ce${NN}?`,
      },
      {
        kind: 'median',
        pool: PARTAGE.median,
        need: 2,
        battery: 5,
        intro: `Autre résumé${NB}: la *médiane*. Elle partage l’équipe en deux moitiés, autant de joueurs en dessous qu’au-dessus. Les scores ne sont pas rangés${NB}: annonce la médiane, puis *Ranger ▸*.`,
        again: `Une autre équipe. Quelle est la médiane de ses scores${NN}?`,
        ask: (n) => `${players(n)}, dans le désordre. Quel score partage l’équipe en deux moitiés${NN}?`,
      },
      {
        kind: 'both',
        once: true,
        pool: PARTAGE.once,
        intro: `La dernière équipe${NB}: *un seul essai*. Annonce sa moyenne *et* sa médiane du premier coup.`,
        ask: (n) => `${players(n)}. Leur moyenne, et leur médiane${NN}?`,
        evidence: ([s]) => numbersOf(K.centre, [meanOf(s), medianOf(s)]),
      },
    ],
  },
};

const duel = {
  id: 'duel-des-equipes',
  travel: 'walk',
  name: 'Le duel des équipes',
  art: 'duelequipes',
  module: 3,
  key: stepOf('k3').key,
  bravo: `Même moyenne, et pourtant deux équipes bien différentes${NB}: l’étendue montre laquelle est la plus régulière.`,
  lesson: {
    blocks: stepOf('k3').lesson.blocks,
    example: () =>
      `Les Rouges${NB}: ${series(DUEL[0])}. Les Bleus${NB}: ${series(DUEL[1])}. Les deux moyennes valent $${meanOf(DUEL[0])}$. L’étendue des Rouges est $${highOf(DUEL[0])} - ${lowOf(DUEL[0])} = ${spanOf(DUEL[0])}$, celle des Bleus est $${highOf(DUEL[1])} - ${lowOf(DUEL[1])} = ${spanOf(DUEL[1])}$${NB}: les Rouges sont les plus réguliers.`,
    x: 0,
  },
  scene: {
    kind: 'scores',
    goals: [
      {
        kind: 'duel',
        pool: DUELS.duel,
        need: 2,
        battery: 5,
        intro: `Deux équipes s’affrontent, et elles ont la *même moyenne*. Sont-elles pareilles pour autant${NN}? Annonce l’étendue de chacune, choisis l’équipe la plus *régulière*, puis *Comparer ▸*.`,
        again: `Un autre duel, encore la même moyenne. Laquelle est la plus régulière${NN}?`,
        ask: (n) => `Les deux équipes ont $${meanOf(n[0])}$ paniers de moyenne. Laquelle est la plus régulière${NN}?`,
      },
      {
        kind: 'duel',
        once: true,
        pool: DUELS.once,
        intro: `Le dernier duel${NB}: *un seul essai*. Les deux étendues et l’équipe la plus régulière, du premier coup.`,
        ask: (n) => `Dernier duel${NB}: $${meanOf(n[0])}$ de moyenne pour chacune. La plus régulière${NN}?`,
        evidence: (n) => numbersOf(K.comparer, [spanOf(n[0]), spanOf(n[1]), calmOf(n)]),
      },
    ],
  },
};

/** « L’échauffement » — the prerequisite test, a ride on three lanes (`tunable/warmup`): the yard's questions and skills. */
const warmup = {
  id: 'echauffement',
  name: 'L’échauffement',
  art: 'warmup',
  bravo: 'Tu es prêt. Le stand de tir au panier est au bout de la cour.',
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
  hello: `Aujourd’hui, c’est la fête du collège. D’abord un échauffement${NB}: la question est en haut, les réponses arrivent sur trois voies.`,
  method: YARD.method,
  places: [
    warmup,
    panier,
    partage,
    duel,
    rounds('carnet', 'Le carnet', 'carnet'),
    rounds('brevet', 'Le défi brevet', 'brevet'),
    rounds('fiche', 'La fiche', 'fiche'),
  ],
};
