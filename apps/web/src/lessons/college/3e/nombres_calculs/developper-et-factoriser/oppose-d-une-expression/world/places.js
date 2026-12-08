/**
 * Lesson 1 of « Développer et factoriser » in « LE MONDE RÉGLABLE » (`tunable-world`, GAME_WORLD.md « Le monde
 * réglable »): the ROAD of places Zéro travels — ONE story (owner, 2026-12-04), « Le jardin partagé »: he helps in
 * the greenhouse of the neighbourhood's garden. A TRAY holds x seedlings, a POT holds one; a SLIP says what comes in
 * (+) and what goes out (−). Written by hand (`world/index.js` reads `ROAD`). Every number a person says or the world
 * shows is DATA here; `places.test.js` computes each of them again independently.
 *   1 « La serre »            a slip is made by mistake UNDER HIS EYES: he puts the bench back as it was, one tray
 *                             or pot at a time — his movement CANCELS the slip (the first questions mark on
 *                             the bench what the mistake did); one launch → 🗝 oppose (P1).
 *   2 « L’établi »            a slip is cancelled: he announces what the bench will hold, px + q − (ax + b); once the
 *                             slip is done AGAIN instead (the plus, the contrast); one launch → 🗝 parenthese (P2).
 *   3 « Les fiches en double » the same slip was made several times: he WRITES the slip that cancels them all,
 *                             −k(ax + b) term by term — a sign tapped, a number typed for each line —, and the
 *                             gardener carries it out on the bench; one launch → 🗝 facteur-negatif (P3). One unknown
 *                             per place (owner, 2026-12-06): the greenhouse MOVES, the bench ANNOUNCES, here he WRITES.
 *   4–6                       the yard's written answers, the brevet challenge, the fiche (the kit's rounds).
 */
import { written } from '../../../../../../common/gameworld/slabYard';
import {
  linT,
  potsWord,
  targetOf,
  termsOf,
  traysWord,
} from '../../../../../../common/gameworld/tunable/nursery/nursery';
import { linearPlus } from './evidence';
import { QUIZ, SKILLS, WRITTEN, YARD } from './yard';

const K = { oppose: 'oppose', parenthese: 'parenthese', facteur: 'facteur-negatif' };
const NB = ' '; // before : and units
const NN = ' '; // before ? ! ;
const stepOf = (id) => YARD.steps.find((s) => s.id === id);
/** An expression inside a sentence. */
const T = (c1, c0) => `$${linT(c1, c0)}$`;

// —— the numbers of each place: DATA only — [p, q, a, b, m]: the bench px + q, the slip ax + b, applied m times ——
/** The greenhouse: a slip to cancel. */
export const SERRE = {
  undo: [
    [5, 6, 2, 3, -1],
    [6, 2, 2, -3, -1],
    [2, 7, -3, 4, -1],
    [3, 1, -2, -5, -1],
    [7, 4, 4, -2, -1],
  ],
  once: [
    [6, 9, 3, 4, -1],
    [4, 3, 1, -6, -1],
    [1, 8, -4, 2, -1],
    [2, 2, -5, -3, -1],
  ],
};
/** The bench: what it holds once the slip is cancelled (m = −1) — or done once more (m = 1). */
export const ETABLI = {
  after: [
    [7, 2, 2, -3, -1],
    [6, 9, 4, 5, -1],
    [3, 5, 2, -3, 1],
    [8, 3, 3, -4, -1],
    [5, 10, -2, 6, -1],
  ],
  once: [
    [9, 1, 5, -6, -1],
    [7, 12, 3, 8, -1],
    [6, 4, -1, -5, -1],
    [10, 6, 4, -2, -1],
  ],
};
/** The slips made several times: m = −k. */
export const FICHES = {
  times: [
    [9, 2, 1, -2, -3],
    [8, 10, 2, 3, -2],
    [2, 13, -1, 4, -3],
    [11, 1, 2, -3, -4],
  ],
  once: [
    [12, 3, 3, -2, -3],
    [10, 14, 2, 5, -2],
    [9, 0, 2, -3, -4],
    [2, 16, -2, 3, -5],
  ],
};

/** What a slip did, in words: « 2 barquettes entrées et 3 pots sortis ». */
function done([, , a, b]) {
  const went = (n, word, e) => `${word(Math.abs(n))} ${n > 0 ? 'entré' : 'sorti'}${e}${Math.abs(n) > 1 ? 's' : ''}`;
  return `${went(a, traysWord, 'e')} et ${went(b, potsWord, '')}`;
}
const undoAsk = (n) => `Fiche faite par erreur${NB}: ${done(n)}. Annule-la.`;
const afterAsk = (n) =>
  n[4] < 0
    ? `L’établi porte ${T(n[0], n[1])}. On annule la fiche ${T(n[2], n[3])}. Que portera l’établi${NN}?`
    : `L’établi porte ${T(n[0], n[1])}. On refait la fiche ${T(n[2], n[3])} une deuxième fois. Que portera l’établi${NN}?`;
const timesAsk = (n) =>
  `La fiche ${T(n[2], n[3])} a été faite $${-n[4]}$ fois par erreur. Écris la fiche qui les annule toutes.`;

const U0 = SERRE.undo[1];
const A0 = ETABLI.after[0];
const F0 = FICHES.times[0];
/** « Ton exemple » of the slips: the slips he has just cancelled by writing (`ctx.lived`), else the pool's first. */
function fichesExample(F) {
  const [, , a, b, m] = F;
  return `La fiche ${T(a, b)} a été faite $${-m}$ fois. La fiche qui annule tout${NB}: $${m}(${linT(a, b)}) = ${linT(m * a, m * b)}$, car $${m} \\times ${a < 0 ? `(${a})` : a} = ${m * a}$ et $${m} \\times ${b < 0 ? `(${b})` : b} = ${m * b}$.`;
}

const serre = {
  id: 'serre',
  travel: 'walk', // the garden is at the end of the street: he walks from one place to the next
  name: 'La serre',
  art: 'serre',
  modules: [0, 1],
  key: stepOf('k1').key,
  bravo: `Annuler une fiche, c’est faire le mouvement opposé${NB}: chaque terme change de signe.`,
  lesson: {
    blocks: stepOf('k1').lesson.blocks,
    example: () =>
      `La fiche ${T(U0[2], U0[3])} fait entrer $${U0[2]}$ barquettes et sortir $${-U0[3]}$ pots. Pour l’annuler, les barquettes ressortent et les pots reviennent${NB}: $-(${linT(U0[2], U0[3])}) = ${linT(-U0[2], -U0[3])}$.`,
    x: 0,
  },
  scene: {
    kind: 'nursery',
    goals: [
      {
        kind: 'undo',
        pool: SERRE.undo,
        need: 3,
        battery: 5,
        marks: true,
        intro: `Bienvenue dans la serre${NN}! Une barquette contient $x$ plants${NN}; un pot en contient un. Regarde${NB}: Malo vient de faire cette fiche *par erreur*. Remets l’établi comme avant, avec *sortir* et *entrer*, puis *Annuler ▸*.`,
        again: `Une autre fiche faite par erreur. Remets l’établi comme avant.`,
        ask: undoAsk,
      },
      {
        kind: 'undo',
        once: true,
        pool: SERRE.once,
        intro: `La dernière fiche${NB}: *un seul essai*, et l’établi ne montre plus l’erreur. Lis le signe de chaque terme de la fiche.`,
        ask: undoAsk,
        evidence: (n) => linearPlus(K.oppose, termsOf({ kind: 'undo' }, n)),
      },
    ],
  },
};

const etabli = {
  id: 'etabli',
  travel: 'walk',
  name: 'L’établi',
  art: 'etabli',
  module: 2,
  key: stepOf('k2').key,
  bravo: `Un moins devant la parenthèse change chaque signe${NN}; un plus n’en change aucun. Ensuite, on réduit.`,
  lesson: {
    blocks: stepOf('k2').lesson.blocks,
    example: () => {
      const [p, q, a, b] = A0;
      const [t, u] = targetOf(A0);
      return `L’établi porte ${T(p, q)} et on annule la fiche ${T(a, b)}${NB}: $${linT(p, q)} - (${linT(a, b)}) = ${p}x + ${q} - ${a}x + ${-b} = ${linT(t, u)}$.`;
    },
    x: 0,
  },
  scene: {
    kind: 'nursery',
    goals: [
      {
        kind: 'after',
        pool: ETABLI.after,
        need: 4,
        battery: 6,
        intro: `Ici, on prépare l’établi à l’avance. Lis ce qu’il porte et la fiche qu’on annule, puis *annonce* ce qu’il portera${NB}: combien de barquettes, combien de pots. Ensuite *Annoncer ▸*${NB}: pour vérifier, la fiche sera refaite.`,
        again: `Un autre établi. Lis bien${NB}: la fiche est-elle annulée, ou refaite${NN}?`,
        ask: afterAsk,
      },
      {
        kind: 'after',
        once: true,
        pool: ETABLI.once,
        intro: `Le dernier établi${NB}: *un seul essai*. Supprime la parenthèse avant de réduire.`,
        ask: afterAsk,
        evidence: (n) => linearPlus(K.parenthese, termsOf({ kind: 'after' }, n)),
      },
    ],
  },
};

const fiches = {
  id: 'fiches',
  travel: 'walk',
  name: 'Les fiches en double',
  art: 'fiches',
  module: 3,
  key: stepOf('k3').key,
  bravo: `Le facteur négatif multiplie chaque terme, signe compris${NB}: moins par moins donne plus.`,
  lesson: {
    blocks: stepOf('k3').lesson.blocks,
    example: (lived) => fichesExample(lived?.slip ?? F0),
    x: 0,
  },
  scene: {
    kind: 'nursery',
    goals: [
      {
        kind: 'times',
        pool: FICHES.times,
        need: 3,
        battery: 5,
        intro: `Quelqu’un a fait la même fiche plusieurs fois${NN}! Écris la fiche qui les annule *toutes*${NB}: pour chaque ligne, touche le signe (*entrer* ou *sortir*) et tape le nombre. Puis *Annuler ▸*${NB}: Malo fera ta fiche sur l’établi.`,
        again: `Encore des fiches en double. Écris la fiche qui les annule toutes.`,
        ask: timesAsk,
      },
      {
        kind: 'times',
        once: true,
        pool: FICHES.once,
        intro: `Les dernières fiches${NB}: *un seul essai*. Le facteur multiplie chaque terme${NB}: écris la fiche qui les annule toutes.`,
        ask: timesAsk,
        evidence: (n) => linearPlus(K.facteur, termsOf({ kind: 'times' }, n)),
      },
    ],
  },
};

/** « L’échauffement » — the prerequisite test, a ride on three lanes (`tunable/warmup`): the yard's questions and skills. */
const warmup = {
  id: 'echauffement',
  name: 'L’échauffement',
  art: 'warmup',
  bravo: 'Tu es prêt. Le jardin partagé est au bout de la rue.',
  scene: { kind: 'warmup', items: QUIZ, skills: SKILLS },
};

/** A written answer of the yard, in the garden's words: nothing here is a slab. */
const onPaper = (w) => written({ ...w, intro: w.intro.replace(/^Sans dalles, comme/, 'Comme') });

/** « Le carnet »: the yard's written answers, one after the other (in the yard they close each step). */
const carnet = {
  id: 'carnet',
  name: 'Le carnet',
  art: 'carnet',
  travel: 'walk',
  text: 'Quatre réponses à écrire, comme sur ta copie.',
  bravo: `Dans la serre ou sur ta copie, c’est la même règle${NB}: un moins devant une parenthèse change chaque signe.`,
  rounds: [
    () => onPaper(WRITTEN.oppose),
    () => onPaper(WRITTEN.parenthese),
    () => onPaper(WRITTEN.parenthese2),
    () => onPaper(WRITTEN.facteur),
  ],
};

/** The kit's rounds of the yard's last steps, unchanged: the brevet challenge, the fiche. */
const rounds = (id, name, art) => {
  const s = stepOf(id);
  return { id, name, art, travel: 'walk', module: s.module, text: s.text, bravo: s.bravo, rounds: s.rounds };
};

export const ROAD = {
  title: YARD.title,
  world: 'Le jardin partagé',
  hello: `Aujourd’hui, tu aides au jardin partagé du quartier. D’abord un échauffement${NB}: la question est en haut, les réponses arrivent sur trois voies.`,
  method: `La méthode${NB}: l’opposé d’une expression change le signe de chaque terme${NN}; un moins devant une parenthèse aussi${NN}; un facteur négatif multiplie chaque terme, signe compris.`,
  next: YARD.next,
  places: [
    warmup,
    serre,
    etabli,
    fiches,
    carnet,
    rounds('brevet', 'Le défi brevet', 'brevet'),
    rounds('fiche', 'La fiche', 'fiche'),
  ],
};
