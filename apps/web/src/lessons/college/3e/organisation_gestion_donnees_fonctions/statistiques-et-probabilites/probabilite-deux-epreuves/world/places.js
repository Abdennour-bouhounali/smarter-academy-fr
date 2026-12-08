/**
 * Lesson 4 of « Statistiques et probabilités » in « LE MONDE RÉGLABLE » (`tunable-world`, GAME_WORLD.md « Le monde
 * réglable »): the ROAD of places Zéro travels — ONE story for the chapter (owner, 2026-12-04), « La fête du collège »:
 * three more stands, ON FOOT from one to the next. Written by hand (the compiler's `world/index.js` reads `ROAD`).
 * Every number a person says or the world shows is DATA here or in `yard.js`; `places.test.js` computes each of them
 * again. No money, no bet: two wheels spun and two dice thrown are experiments. No tree: a double-entry table only.
 *   1 « Le photomaton »          a wheel chooses the hat, another the scarf: he draws the table of all the costumes
 *                                 (its rows, its columns), counts its cells; the name « tableau à double entrée »
 *                                 comes after; one launch → 🗝 tableau (P1).
 *   2 « Les dés géants »         two dice, their sum in every cell of the table: favourable cells over all the
 *                                 cells, for one sum then for several; one launch → 🗝 cases (P2).
 *   3 « Deux lancers de roue »   the wheel of stars spun twice: two stars, no star, then AT LEAST one star through
 *                                 its contrary; one launch → 🗝 aumoins (P3).
 *   4–6                          the yard's written answers, the brevet challenge, the fiche (the kit's rounds).
 */
import { numbersOf } from '../../../../../../common/gameworld/numberGallery';
import { STAR } from '../../../../../../common/gameworld/tunable/chance/chance';
import { eventLabel, eventWords, favOf, neverOf, wheel } from '../../../../../../common/gameworld/tunable/pairs/pairs';
import { CHAPEAUX, DE, ECHARPES, QUIZ, ROUE, SEPT, SKILLS, UNE, YARD, stars } from './yard';

const K = { tableau: 'tableau', cases: 'cases', aumoins: 'aumoins' };
const NB = ' '; // before : and units, inside « »
const NN = ' '; // before ? ! ;
const stepOf = (id) => YARD.steps.find((s) => s.id === id);
const sizeOf = ([A, B]) => [A.faces.length, B.faces.length];
const all = (n) => sizeOf(n)[0] * sizeOf(n)[1];

// —— the questions of each place: DATA only (an experiment is the list of its equal parts) ——
/** The photo booth: a wheel of hats then a wheel of scarves — the lines of their table, its cells, both. */
export const PHOTO = {
  lines: [
    [CHAPEAUX, ECHARPES],
    [wheel([1, 3]), wheel([0, 2, 4, 5, 1])],
    [wheel([0, 1, 2, 3]), wheel([4, 5, 0])],
  ],
  cells: [
    [wheel([0, 1, 2, 3]), wheel([4, 5])],
    [wheel([2, 4, 5]), wheel([0, 1, 2, 3, 4])],
    [wheel([0, 1, 3, 5]), wheel([2, 4, 0, 1])],
  ],
  once: [
    [wheel([0, 2, 4, 5]), wheel([0, 1, 2, 3, 4, 5])],
    [wheel([3, 5]), wheel([0, 1, 2, 3, 4, 5])],
    [wheel([0, 1, 2, 4, 5]), wheel([3, 1, 0])],
  ],
};
/** The giant dice: one sum, then an event of several sums, then the one-launch throws. */
export const DES = {
  sum: [
    [DE, DE, SEPT],
    [DE, DE, { t: 'sum', v: 4 }],
    [DE, DE, { t: 'sum', v: 9 }],
  ],
  more: [
    [DE, DE, { t: 'min', v: 10 }],
    [DE, DE, { t: 'max', v: 5 }],
    [DE, DE, { t: 'same' }],
  ],
  once: [
    [DE, DE, { t: 'sum', v: 8 }],
    [DE, DE, { t: 'min', v: 11 }],
    [DE, DE, { t: 'sum', v: 6 }],
  ],
};
/** The wheel of stars spun twice: two stars or none, then at least one star. */
const DEUX_SUR_CINQ = stars(5, [0, 2]);
export const LANCERS = {
  count: [
    [ROUE, ROUE, { t: 'both', c: STAR }],
    [ROUE, ROUE, { t: 'none', c: STAR }],
    [DEUX_SUR_CINQ, DEUX_SUR_CINQ, { t: 'none', c: STAR }],
  ],
  least: [
    [ROUE, ROUE, UNE],
    [DEUX_SUR_CINQ, DEUX_SUR_CINQ, UNE],
    [stars(3, [0]), stars(3, [0]), UNE],
  ],
  once: [
    [stars(6, [0]), stars(6, [0]), UNE],
    [stars(6, [0, 3]), stars(6, [0, 3]), UNE],
    [stars(5, [0]), stars(5, [0]), UNE],
  ],
};

/** The probability of the contrary, as the host gives it. */
const given = ([A, B, ev]) =>
  `$p(${eventLabel(A, neverOf(ev))}) = \\dfrac{${favOf(A, B, neverOf(ev))}}{${A.faces.length * B.faces.length}}$`;

const photomaton = {
  id: 'photomaton',
  travel: 'walk', // the fair is in the schoolyard: he walks from one stand to the next
  name: 'Le photomaton',
  art: 'photomaton',
  module: 1,
  key: stepOf('k1').key,
  bravo: `Une ligne par issue de la première épreuve, une colonne par issue de la seconde${NB}: chaque case du tableau est une issue des deux épreuves.`,
  lesson: {
    blocks: stepOf('k1').lesson.blocks,
    example: () =>
      `Au photomaton, $${CHAPEAUX.faces.length}$ chapeaux et $${ECHARPES.faces.length}$ écharpes${NB}: un tableau de $${CHAPEAUX.faces.length}$ lignes et $${ECHARPES.faces.length}$ colonnes, donc $${CHAPEAUX.faces.length} \\times ${ECHARPES.faces.length} = ${all([CHAPEAUX, ECHARPES])}$ costumes, qui ont tous autant de chances.`,
    x: 0,
  },
  scene: {
    kind: 'pairs',
    skin: 'costume',
    host: 'Lina, au photomaton',
    names: ['la roue des chapeaux', 'la roue des écharpes'],
    captions: ['roue des chapeaux', 'roue des écharpes'],
    look: { skin: 'deep', hair: 'black', hairStyle: 'curly', outfit: 'green' },
    goals: [
      {
        kind: 'lines',
        pool: PHOTO.lines,
        need: 2,
        battery: 4,
        intro: `Au photomaton, une roue choisit la couleur du chapeau, puis une autre celle de l’écharpe. Pour n’oublier aucun costume, Lina les range dans un tableau${NB}: une ligne par chapeau, une colonne par écharpe. Règle ton tableau, puis *Dresser ▸*.`,
        again: `Lina change les roues. Les lignes, puis les colonnes.`,
        ask: () =>
          `Une roue pour le chapeau, une roue pour l’écharpe. Combien de lignes et de colonnes pour ranger tous les costumes${NN}?`,
      },
      {
        kind: 'cells',
        pool: PHOTO.cells,
        need: 2,
        battery: 4,
        intro: `Le tableau est dressé${NB}: chaque case est un costume, une *issue* des deux épreuves. Annonce le nombre d’issues, puis *Compter ▸*.`,
        again: `D’autres roues${NB}: combien d’issues${NN}?`,
        ask: () => `Je lance les deux roues. Combien de costumes peuvent sortir${NN}?`,
      },
      {
        kind: 'table',
        once: true,
        pool: PHOTO.once,
        intro: `Ce tableau s’appelle un *tableau à double entrée*. Le dernier${NB}: *un seul essai* — ses lignes, ses colonnes et son nombre d’issues.`,
        ask: () =>
          `Dernières roues${NB}: les lignes, les colonnes et le nombre d’issues du tableau à double entrée${NN}?`,
        evidence: (n) => numbersOf(K.tableau, [...sizeOf(n), all(n)]),
      },
    ],
  },
};

const des = {
  id: 'des-geants',
  travel: 'walk',
  name: 'Les dés géants',
  art: 'desgeants',
  module: 2,
  key: stepOf('k2').key,
  bravo: `Les cases du tableau ont toutes autant de chances${NB}: la probabilité, c’est les cases favorables sur toutes les cases.`,
  lesson: {
    blocks: stepOf('k2').lesson.blocks,
    example: () =>
      `Avec les deux dés géants, le tableau des sommes a $${all([DE, DE])}$ cases. La somme $${SEPT.v}$ en occupe $${favOf(DE, DE, SEPT)}$${NB}: $p(${eventLabel(DE, SEPT)}) = \\dfrac{${favOf(DE, DE, SEPT)}}{${all([DE, DE])}}$, soit $\\dfrac{1}{6}$.`,
    x: 0,
  },
  scene: {
    kind: 'pairs',
    host: 'Hugo, aux dés géants',
    names: ['le premier dé', 'le second dé'],
    captions: ['1er dé', '2e dé'],
    look: { skin: 'light', hair: 'auburn', hairStyle: 'short', outfit: 'red' },
    goals: [
      {
        kind: 'chance',
        show: 'sum',
        pool: DES.sum,
        need: 2,
        battery: 5,
        intro: `Aux dés géants, on lance deux dés en mousse et on ajoute leurs faces. Hugo a dressé le tableau${NB}: une ligne par face du premier dé, une colonne par face du second, la somme dans chaque case. Chaque case a autant de chances que les autres. Annonce les cases favorables, puis toutes les cases.`,
        again: `Hugo relance les dés. Les cases favorables, puis toutes les cases.`,
        ask: (n) => `Je lance les deux dés et j’ajoute. La probabilité d’obtenir ${eventWords(n[0], n[2])}${NN}?`,
      },
      {
        kind: 'chance',
        show: 'sum',
        pool: DES.more,
        need: 2,
        battery: 5,
        intro: `Un événement peut réunir plusieurs sommes${NB}: toutes ses cases sont favorables.`,
        again: `Un autre événement, le même tableau.`,
        ask: (n) => `La probabilité d’obtenir ${eventWords(n[0], n[2])}${NN}?`,
      },
      {
        kind: 'chance',
        show: 'sum',
        once: true,
        pool: DES.once,
        intro: `Le dernier lancer${NB}: *un seul essai*. Cases favorables et cases en tout, du premier coup.`,
        ask: (n) => `Dernier lancer${NB}: la probabilité d’obtenir ${eventWords(n[0], n[2])}${NN}?`,
        evidence: (n) => numbersOf(K.cases, [favOf(n[0], n[1], n[2]), all(n)]),
      },
    ],
  },
};

const lancers = {
  id: 'deux-lancers',
  travel: 'walk',
  name: 'Deux lancers de roue',
  art: 'deuxlancers',
  module: 3,
  key: stepOf('k3').key,
  bravo: `«${NB}Au moins une fois${NB}» est le contraire de «${NB}aucune fois${NB}»${NB}: je retire à $1$ la probabilité de «${NB}aucune fois${NB}».`,
  lesson: {
    blocks: stepOf('k3').lesson.blocks,
    example: () =>
      `La roue aux étoiles lancée deux fois${NB}: ${given([ROUE, ROUE, UNE])}. Donc $p(${eventLabel(ROUE, UNE)}) = 1 - \\dfrac{${favOf(ROUE, ROUE, neverOf(UNE))}}{${all([ROUE, ROUE])}} = \\dfrac{${all([ROUE, ROUE]) - favOf(ROUE, ROUE, neverOf(UNE))}}{${all([ROUE, ROUE])}}$.`,
    x: 0,
  },
  scene: {
    kind: 'pairs',
    host: 'Jade, à la roue aux étoiles',
    names: ['le premier lancer', 'le second lancer'],
    captions: ['1er lancer', '2e lancer'],
    look: { skin: 'wheat', hair: 'black', hairStyle: 'curly', outfit: 'violet' },
    goals: [
      {
        kind: 'chance',
        pool: LANCERS.count,
        need: 2,
        battery: 5,
        intro: `Jade lance sa roue aux étoiles *deux fois*. Elle a dressé le tableau${NB}: une ligne par part du premier lancer, une colonne par part du second. Compte les cases favorables, puis toutes les cases.`,
        again: `Un autre événement${NB}: ses cases favorables, puis toutes les cases.`,
        ask: (n) => `Je lance la roue deux fois. La probabilité d’obtenir ${eventWords(n[0], n[2])}${NN}?`,
      },
      {
        kind: 'least',
        pool: LANCERS.least,
        need: 2,
        battery: 5,
        intro: `«${NB}Au moins une étoile${NB}»${NB}: une étoile ou deux, cela fait des cases un peu partout. Son contraire, «${NB}aucune étoile${NB}», est plus simple à repérer${NB}: Jade donne sa probabilité. Annonce les cases de «${NB}au moins une étoile${NB}», puis toutes les cases.`,
        again: `Une autre roue, lancée deux fois${NB}: au moins une étoile.`,
        ask: (n) => `${given(n)}. Et $p(${eventLabel(n[0], n[2])})$${NN}?`,
      },
      {
        kind: 'least',
        once: true,
        pool: LANCERS.once,
        intro: `La dernière roue${NB}: *un seul essai*. La probabilité d’obtenir au moins une étoile, du premier coup.`,
        ask: (n) => `Dernière roue${NB}: ${given(n)}. Et $p(${eventLabel(n[0], n[2])})$${NN}?`,
        evidence: (n) => numbersOf(K.aumoins, [all(n) - favOf(n[0], n[1], neverOf(n[2])), all(n)]),
      },
    ],
  },
};

/** « L’échauffement » — the prerequisite test, a ride on three lanes (`tunable/warmup`): the yard's questions and skills. */
const warmup = {
  id: 'echauffement',
  name: 'L’échauffement',
  art: 'warmup',
  bravo: 'Tu es prêt. Le photomaton est sous le préau.',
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
    photomaton,
    des,
    lancers,
    rounds('carnet', 'Le carnet', 'carnet'),
    rounds('brevet', 'Le défi brevet', 'brevet'),
    rounds('fiche', 'La fiche', 'fiche'),
  ],
};
