/**
 * Lesson 4 of « Développer et factoriser » in « LE MONDE RÉGLABLE » (`tunable-world`, GAME_WORLD.md « Le monde
 * réglable »): the ROAD of places Zéro travels — ONE story (owner, 2026-12-04), « Le jardin partagé », the garden of
 * lessons 1 to 3: its greenhouse, where each gardener plants by a SLIP (scene kind `recipe`). A slip starts from one
 * closed tray — x seedlings, nobody has counted them — and each step acts on everything the bench holds.
 * Written by hand (`world/index.js` reads `ROAD`). Every number a person says or the world shows is DATA here;
 * `places.test.js` computes each of them again independently.
 *   1 « La fiche de plantation »  what the bench holds after the slip: trays and pots; one launch → 🗝 machine (P1).
 *   2 « Les deux fiches »         two gardeners, two slips: what each leaves, and « toujours pareil » or « pas
 *                                  toujours »; one launch → 🗝 preuve (P2).
 *   3 « Le contre-exemple »       « our slips always agree, I tried one tray »: he finds a tray for which they do
 *                                  not; one launch → 🗝 contre-exemple (P3).
 *   4 « Les rangées »             rows that follow one another, n, n + 1, n + 2…: their sum, then the same plants in
 *                                  equal rows; one launch → 🗝 entiers (P4).
 *   5–7                           the yard's written answers, the brevet challenge, the fiche (the kit's rounds).
 */
import { written } from '../../../../../../common/gameworld/riddleIsle';
import { linT } from '../../../../../../common/gameworld/tunable/plot/plot';
import {
  exprTex,
  formOf,
  rowsForm,
  rowsTex,
  termsOf,
  valueOf,
  WHO,
} from '../../../../../../common/gameworld/tunable/recipe/recipe';
import { QUIZ, SKILLS, WRITTEN, YARD } from './yard';

const NB = ' '; // before : and inside « »
const NN = ' '; // before ? ! ;
const stepOf = (id) => YARD.steps.find((s) => s.id === id);
const P = (n) => ['plus', n];
const M = (n) => ['minus', n];
const T = (n) => ['times', n];
const TRAYS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

// —— the numbers of each place: DATA only ——
/** [STEPS, X]: a slip, and the tray opened when his announcement does not hold. */
export const FICHE = {
  hold: [
    [[P(3), T(2)], 4],
    [[T(2), P(3)], 4],
    [[P(4), T(3)], 3],
    [[P(4), T(2), M(3)], 2],
    [[T(3), P(2), T(2)], 2],
  ],
  once: [
    [[P(2), T(4), M(3)], 3],
    [[P(6), T(2), M(5)], 4],
    [[P(1), T(5), M(2)], 2],
  ],
};
/** [STEPS of Inès, STEPS of Malik, X]. */
export const FICHES = {
  twin: [
    [[P(3), T(2)], [T(2), P(6)], 4],
    [[P(2), T(3)], [T(3), P(2)], 3],
    [[P(1), T(4)], [T(2), P(2), T(2)], 2],
    [[P(4), T(2), M(2)], [T(2), P(5)], 3],
    [[P(2), T(2), P(1)], [T(2), P(5)], 4],
  ],
  once: [
    [[P(3), T(3)], [T(3), P(9)], 2],
    [[P(4), T(2)], [T(2), P(4)], 3],
    [[P(2), T(2), M(1)], [T(2), P(3)], 4],
  ],
};
/** [STEPS of Inès, STEPS of Malik]: they agree for exactly ONE tray from 0 to 9 — the one Malik tried. */
export const CONTRE = {
  counter: [
    [
      [T(2), P(3)],
      [T(3), P(1)],
    ],
    [[T(2)], [P(3)]],
    [
      [P(1), T(3)],
      [T(2), P(7)],
    ],
    [[T(4)], [T(2), P(2)]],
  ],
  once: [
    [
      [T(3), P(2)],
      [T(2), P(7)],
    ],
    [[P(2), T(2)], [T(3)]],
    [[T(5)], [T(3), P(6)]],
  ],
};
/** [k, X]: k rows that follow one another, and the n of the tray opened. */
export const RANGEES = {
  rows: [
    [2, 4],
    [4, 3],
    [5, 2],
  ],
  equal: [
    [5, 2],
    [3, 4],
    [5, 4],
    [3, 6],
  ],
  once: [
    [5, 3],
    [3, 5],
  ],
};

/** The one tray for which two slips agree. */
export const agreeOf = ([A, B]) => TRAYS.find((x) => valueOf(A, x) === valueOf(B, x));
const form = (steps) => linT(...formOf(steps));

const holdAsk = () =>
  `Lis la fiche${NB}: elle part d’une barquette fermée de $x$ plants. Annonce ce que l’établi portera à la fin${NB}: combien de barquettes, combien de pots.`;
const twinAsk = () =>
  `${WHO.A} et ${WHO.B} ont chacun leur fiche. Annonce ce que chacune laisse sur l’établi, puis dis si elles donnent toujours le même nombre de plants.`;
const counterAsk = (n) =>
  `${WHO.B}${NB}: «${NB}Nos deux fiches donnent toujours pareil. J’ai essayé avec $x = ${agreeOf(n)}$${NB}». Choisis une barquette, calcule les deux fiches.`;
const rowsAsk = ([k]) =>
  `$${k}$ rangées${NB}: la première a $n$ plants, chaque rangée en a un de plus que la précédente. Annonce leur somme, réduite.`;
const equalAsk = ([k]) => `Les mêmes plants, replantés en $${k}$ rangées égales. Combien de plants dans chacune${NN}?`;

const F0 = FICHE.hold[0][0];
const T0 = FICHES.twin[0];
const C0 = CONTRE.counter[0];
const R0 = RANGEES.equal[0][0];

const fiche = {
  id: 'fiche-de-plantation',
  travel: 'walk', // he is in the garden already: he walks from one place to the next
  name: 'La fiche de plantation',
  art: 'ficheplant',
  module: 1,
  key: stepOf('k1').key,
  bravo: `Une fiche de plantation, c’est un programme de calcul${NB}: tu l’écris avec $x$, et chaque étape agit sur tout ce que l’établi porte déjà.`,
  lesson: {
    blocks: stepOf('k1').lesson.blocks,
    example: () =>
      `«${NB}Pars d’une barquette, ajoute $${F0[0][1]}$ pots, double tout${NB}» s’écrit $${exprTex(F0)}$, soit $${form(F0)}$${NB}: $${formOf(F0)[0]}$ barquettes et $${formOf(F0)[1]}$ pots.`,
    x: 0,
  },
  scene: {
    kind: 'recipe',
    goals: [
      {
        kind: 'hold',
        pool: FICHE.hold,
        need: 3,
        battery: 5,
        intro: `Dans la serre, chaque jardinier suit une fiche de plantation. Elle part d’une barquette fermée${NB}: personne n’a compté ses plants, on les appelle $x$. Annonce ce que l’établi portera à la fin, puis *Jouer la fiche ▸*.`,
        again: `Une autre fiche. Que portera l’établi${NN}?`,
        ask: holdAsk,
      },
      {
        kind: 'hold',
        once: true,
        pool: FICHE.once,
        intro: `La dernière fiche${NB}: *un seul essai*. Chaque étape agit sur tout l’établi.`,
        ask: holdAsk,
        evidence:
          ([steps]) =>
          ([a, b]) => ({ key: 'machine', claim: { kind: 'poly', terms: termsOf(steps), out: [0, a, b] } }),
      },
    ],
  },
};

const fiches = {
  id: 'deux-fiches',
  travel: 'walk',
  name: 'Les deux fiches',
  art: 'deuxfiches',
  module: 2,
  key: stepOf('k2').key,
  bravo: `Essayer des barquettes ne prouve rien. La même écriture réduite, elle, vaut pour toutes les barquettes${NB}: c’est une preuve.`,
  lesson: {
    blocks: stepOf('k2').lesson.blocks,
    example: () =>
      `La fiche d’${WHO.A}${NB}: $${exprTex(T0[0])} = ${form(T0[0])}$. Celle de ${WHO.B}${NB}: $${form(T0[1])}$. La même écriture réduite${NB}: elles donnent toujours le même nombre de plants.`,
    x: 0,
  },
  scene: {
    kind: 'recipe',
    goals: [
      {
        kind: 'twin',
        pool: FICHES.twin,
        need: 3,
        battery: 5,
        intro: `${WHO.A} et ${WHO.B} préparent la même commande, chacun avec sa fiche. Donnent-elles toujours le même nombre de plants, quelle que soit la barquette${NN}? Annonce ce que chaque fiche laisse sur l’établi, choisis ta réponse, puis *Jouer les fiches ▸*.`,
        again: `Deux autres fiches. Toujours pareil, ou pas toujours${NN}?`,
        ask: twinAsk,
      },
      {
        kind: 'twin',
        once: true,
        pool: FICHES.once,
        intro: `Les deux dernières fiches${NB}: *un seul essai*. Réduis chacune, puis compare.`,
        ask: twinAsk,
        // the claim: his reduced form of Inès's slip; made only when Malik's and his word hold too
        evidence:
          ([A, B]) =>
          ([a1, b1, a2, b2, v]) => {
            const [fa, fb] = [formOf(A), formOf(B)];
            const others = a2 === fb[0] && b2 === fb[1] && (v === 0) === (String(fa) === String(fb));
            return { key: 'preuve', claim: { kind: 'poly', terms: termsOf(A), out: [0, a1, others ? b1 : null] } };
          },
      },
    ],
  },
};

const contre = {
  id: 'contre-exemple',
  travel: 'walk',
  name: 'Le contre-exemple',
  art: 'barquette',
  module: 3,
  key: stepOf('k3').key,
  bravo: `Une barquette pour laquelle les deux fiches ne donnent pas le même nombre${NB}: c’est un contre-exemple, et un seul suffit.`,
  lesson: {
    blocks: stepOf('k3').lesson.blocks,
    example: () => {
      const x = TRAYS.find((v) => v > 0 && valueOf(C0[0], v) !== valueOf(C0[1], v));
      return `«${NB}Les fiches $${form(C0[0])}$ et $${form(C0[1])}$ donnent toujours pareil${NB}»${NB}: pour $x = ${x}$, l’une donne $${valueOf(C0[0], x)}$ et l’autre $${valueOf(C0[1], x)}$. Ce contre-exemple suffit à réfuter l’affirmation.`;
    },
    x: 0,
  },
  scene: {
    kind: 'recipe',
    goals: [
      {
        kind: 'counter',
        pool: CONTRE.counter,
        need: 3,
        battery: 6,
        intro: `${WHO.B} est sûr de lui${NB}: il a essayé une barquette, les deux fiches ont donné le même nombre. Est-ce une preuve${NN}? Choisis une barquette, annonce ce que donne chaque fiche, puis *Tester ▸*.`,
        again: `Deux autres fiches, la même affirmation. Trouve la barquette qui les sépare.`,
        ask: counterAsk,
      },
      {
        kind: 'counter',
        once: true,
        pool: CONTRE.once,
        intro: `La dernière affirmation${NB}: *un seul essai*. Il te faut une barquette pour laquelle les deux fiches diffèrent.`,
        ask: counterAsk,
        // the claim: the value of Inès's slip for HIS tray; made only when Malik's holds too and the two differ
        evidence:
          ([A, B]) =>
          ([x, l, r]) => ({
            key: 'contre-exemple',
            claim: {
              kind: 'poly',
              terms: termsOf(A, x),
              out: [0, 0, r === valueOf(B, x) && l !== r ? l : null],
            },
          }),
      },
    ],
  },
};

const rangees = {
  id: 'rangees',
  travel: 'walk',
  name: 'Les rangées',
  art: 'rangees',
  module: 4,
  key: stepOf('k4').key,
  bravo: `Des entiers qui se suivent s’écrivent $n$, $n + 1$, $n + 2$… Avec la lettre, ce que tu prouves vaut pour tous les entiers.`,
  lesson: {
    blocks: stepOf('k4').lesson.blocks,
    example: () => {
      const [a, b] = rowsForm(R0);
      return `$${rowsTex(R0)} = ${a}n + ${b} = ${a}(n + ${b / a})$${NB}: la somme de $${R0}$ entiers qui se suivent est toujours un multiple de $${R0}$.`;
    },
    x: 0,
  },
  scene: {
    kind: 'recipe',
    goals: [
      {
        kind: 'rows',
        pool: RANGEES.rows,
        need: 2,
        battery: 5,
        intro: `Au fond de la serre, on plante en rangées${NB}: chaque rangée a un plant de plus que la précédente. La première a une barquette de $n$ plants. Annonce la somme de toutes les rangées, puis *Planter ▸*.`,
        again: `D’autres rangées. Leur somme${NN}?`,
        ask: rowsAsk,
      },
      {
        kind: 'equal',
        pool: RANGEES.equal,
        need: 2,
        battery: 5,
        intro: `Les rangées longues peuvent donner des pots aux rangées courtes. Combien de plants dans chaque rangée, une fois qu’elles sont toutes égales${NN}?`,
        again: `D’autres rangées à égaliser.`,
        ask: equalAsk,
      },
      {
        kind: 'equal',
        once: true,
        pool: RANGEES.once,
        intro: `Les dernières rangées${NB}: *un seul essai*.`,
        ask: equalAsk,
        evidence:
          ([k]) =>
          ([c]) => ({
            key: 'entiers',
            claim: {
              kind: 'poly',
              terms: Array.from({ length: k }, (_, i) => ({ k: 1, f: [[1, i]] })),
              out: [0, k, k * c],
            },
          }),
      },
    ],
  },
};

/** « L’échauffement » — the prerequisite test, a ride on three lanes (`tunable/warmup`): the yard's questions and skills. */
const warmup = {
  id: 'echauffement',
  name: 'L’échauffement',
  art: 'warmup',
  bravo: 'Les mots deviennent des lettres. La serre t’attend.',
  scene: { kind: 'warmup', items: QUIZ, skills: SKILLS },
};

/** A written answer of the yard, in the garden's words: nothing here is a slab or a machine. */
const onPaper = (w, more = {}) =>
  written({
    ...w,
    intro: w.intro.replace(/^Sans machine, comme/, 'Comme'),
    help: w.help.replace(/ dalles/, ''),
    ...more,
  });

/** « Le carnet »: the yard's written answers, one after the other (in the yard they close each step). */
const carnet = {
  id: 'carnet',
  name: 'Le carnet',
  art: 'carnet',
  travel: 'walk',
  text: 'Quatre réponses à écrire, comme sur ta copie.',
  bravo: `Dans la serre ou sur ta copie, la méthode est la même${NB}: une lettre, puis développer et réduire.`,
  rounds: [
    () => onPaper(WRITTEN.programme),
    () => onPaper(WRITTEN.malik),
    () => onPaper(WRITTEN.counter),
    () => onPaper(WRITTEN.entiers),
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
  hello: `Dans la serre du jardin partagé, chacun plante en suivant une fiche. D’abord un échauffement${NB}: la question est en haut, les réponses arrivent sur trois voies.`,
  method: `La méthode${NB}: j’écris le programme avec une lettre${NN}; je développe et je réduis${NN}; la même écriture réduite prouve, un seul contre-exemple réfute.`,
  next: YARD.next,
  places: [
    warmup,
    fiche,
    fiches,
    contre,
    rangees,
    carnet,
    rounds('brevet', 'Le défi brevet', 'brevet'),
    rounds('fiche', 'La fiche', 'fiche'),
  ],
};
