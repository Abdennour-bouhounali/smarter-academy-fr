/**
 * Lesson 3 of « Développer et factoriser » in « LE MONDE RÉGLABLE » (`tunable-world`, GAME_WORLD.md « Le monde
 * réglable »): the ROAD of places Zéro travels — ONE story (owner, 2026-12-04), « Le jardin partagé », the garden of
 * lessons 1 and 2: its square plot of side x metres, on the plan (scene kind `plot`).
 * Written by hand (`world/index.js` reads `ROAD`). Every number a person says or the world shows is DATA here;
 * `places.test.js` computes each of them again independently.
 *   1 « L’échange »  a path takes b metres of width, b metres of depth are given back: (x − b)(x + b). How many
 *                     squares does the plot lose? Then a side 2x, 3x; one launch → 🗝 somme-difference (P1).
 *   2 « Le bassin »  a square pond of b² m² in the corner of the square plot: he orders ONE rectangle of the same
 *                     area — (cx + b) by (cx − b); one launch → 🗝 factoriser (P3; P2 is the carnet's « nommer »).
 *   3 « Le carré »   the plot grows, then shrinks, by the same length on both sides: (x + b)², (x − b)²; one launch
 *                     → 🗝 carres (P4, beyond the programme).
 *   4–6              the yard's written answers, the brevet challenge, the fiche (the kit's rounds).
 */
import { written } from '../../../../../../common/gameworld/riddleIsle';
import { expandOf, productTex, quadT, termsOf } from '../../../../../../common/gameworld/tunable/plot/plot';
import { K } from './evidence';
import { QUIZ, SKILLS, WRITTEN, YARD } from './yard';

const NB = ' '; // before : and units
const NN = ' '; // before ? ! ;
const stepOf = (id) => YARD.steps.find((s) => s.id === id);
const SWAP = { kind: 'swap' };
const SWAPX = { kind: 'swapx' };
const POND = { kind: 'pond' };
const PLUS = { kind: 'sum', square: true };
const MINUS = { kind: 'signs', square: true };
const m = (n) => `$${n}$${NB}m`;
const cx = (c) => `${c === 1 ? '' : c}x`;

// —— the numbers of each place: DATA only ——
/** [b, c, X]: the square plot of side cx, b metres exchanged, the tape's x. */
export const ECHANGE = {
  swap: [
    [3, 1, 5],
    [2, 1, 6],
    [4, 1, 6],
    [3, 1, 7],
    [6, 1, 8],
  ],
  swapx: [
    [1, 2, 3],
    [4, 2, 3],
    [1, 3, 2],
    [6, 2, 4],
  ],
  once: [
    [2, 2, 3],
    [3, 3, 2],
    [5, 2, 3],
  ],
};
/** [b, c, X]: the square plot of side cx, a pond of side b (the plan writes its AREA), the tape's x. */
export const BASSIN = {
  pond: [
    [2, 1, 5],
    [4, 1, 6],
    [5, 2, 4],
    [7, 1, 8],
    [1, 2, 2],
  ],
  once: [
    [1, 1, 4],
    [4, 2, 3],
    [2, 2, 2],
  ],
};
/** [a, 1, a, X]: the square plot (x + a)², the tape's x. */
export const CARRE = {
  plus: [
    [2, 1, 2, 4],
    [4, 1, 4, 3],
    [1, 1, 1, 5],
  ],
  minus: [
    [-2, 1, -2, 5],
    [-1, 1, -1, 4],
    [-3, 1, -3, 6],
  ],
  once: [
    [-7, 1, -7, 8],
    [-6, 1, -6, 7],
  ],
};

const swapAsk = ([b]) =>
  `L’allée prend ${m(b)} en largeur${NN}; on rend ${m(b)} en profondeur. La nouvelle parcelle mesure $x - ${b}$ sur $x + ${b}$ mètres. Son aire${NB}: $x^2$ moins combien${NN}?`;
const swapxAsk = (n) =>
  `La parcelle carrée a pour côté $${cx(n[1])}$ mètres. L’allée prend ${m(n[0])}, on rend ${m(n[0])}${NB}: $${productTex(SWAPX, n)}$. Annonce son aire.`;
const pondAsk = (n) =>
  `La parcelle carrée a pour côté $${cx(n[1])}$ mètres${NN}; le bassin carré occupe $${n[0] * n[0]}$${NB}m². Il reste $${productTex(POND, n)}$. Commande le rectangle de même aire.`;
const plusAsk = ([a]) =>
  `On ajoute ${m(a)} en largeur et ${m(a)} en profondeur${NB}: un carré de côté $x + ${a}$. Annonce son aire, réduite.`;
const minusAsk = ([a]) =>
  `Deux allées prennent ${m(-a)} en largeur et ${m(-a)} en profondeur${NB}: un carré de côté $x - ${-a}$. Annonce son aire, réduite.`;

const W0 = ECHANGE.swap[0];
const B0 = BASSIN.pond[2];
const P0 = CARRE.plus[0];
const M0 = CARRE.minus[0];

const echange = {
  id: 'echange',
  travel: 'walk', // he is in the garden already: he walks from one place to the next
  name: 'L’échange',
  art: 'echange',
  module: 1,
  key: stepOf('k1').key,
  bravo: `Une somme multipliée par une différence${NB}: les deux bandes se compensent, sauf un coin. Il reste un carré moins un carré.`,
  lesson: {
    blocks: stepOf('k1').lesson.blocks,
    example: () => {
      const [b] = W0;
      return `Un échange de ${m(b)}${NB}: $${productTex(SWAP, W0)} = x^2 + ${b}x - ${b}x - ${b * b} = ${quadT(...expandOf(SWAP, W0))}$. Quel que soit $x$, la parcelle perd $${b * b}$ carrés.`;
    },
    x: 0,
  },
  scene: {
    kind: 'plot',
    goals: [
      {
        kind: 'swap',
        pool: ECHANGE.swap,
        need: 3,
        battery: 5,
        intro: `La mairie propose un échange${NB}: une allée prend une bande sur la largeur de la parcelle carrée, et l’on rend la même longueur en profondeur. La parcelle garde-t-elle son aire${NN}? Annonce combien de carrés d’un mètre elle perd, puis *Mesurer ▸*.`,
        again: `Une autre parcelle, un autre échange. Combien de carrés perdus${NN}?`,
        ask: swapAsk,
      },
      {
        kind: 'swapx',
        pool: ECHANGE.swapx,
        need: 2,
        battery: 5,
        intro: `Même échange sur une parcelle plus grande${NB}: son côté mesure plusieurs fois $x$. Annonce son aire${NB}: le nombre de $x^2$, puis ce que l’échange fait perdre.`,
        again: `Un autre côté, un autre échange.`,
        ask: swapxAsk,
      },
      {
        kind: 'swapx',
        once: true,
        pool: ECHANGE.once,
        intro: `Le dernier échange${NB}: *un seul essai*. Le carré du côté, moins le carré de ce qu’on échange.`,
        ask: swapxAsk,
        evidence: (n) => (values) => ({
          key: K.produit,
          claim: { kind: 'poly', terms: termsOf(SWAPX, n), out: [values[0], 0, -values[1]] },
        }),
      },
    ],
  },
};

const bassin = {
  id: 'bassin',
  travel: 'walk',
  name: 'Le bassin',
  art: 'bassin',
  module: 2,
  key: stepOf('k2').key,
  bravo: `Deux carrés séparés par un moins${NB}: tu cherches le côté de chacun, puis tu écris la somme multipliée par la différence.`,
  lesson: {
    blocks: stepOf('k2').lesson.blocks,
    example: () => {
      const [b, c] = B0;
      return `Un bassin de $${b * b}$${NB}m² dans une parcelle de côté $${cx(c)}$${NB}: $${productTex(POND, B0)} = (${cx(c)})^2 - ${b}^2 = (${cx(c)} + ${b})(${cx(c)} - ${b})$.`;
    },
    x: 0,
  },
  scene: {
    kind: 'plot',
    goals: [
      {
        kind: 'pond',
        pool: BASSIN.pond,
        need: 3,
        battery: 5,
        intro: `Le jardin creuse un bassin carré dans un coin de sa parcelle carrée. Les voisins proposent, pour ce qui reste, *un seul* terrain rectangulaire de même aire. Commande-le${NB}: sa largeur, sa profondeur, puis *Mesurer ▸*.`,
        again: `Un autre bassin. Quel rectangle a la même aire${NN}?`,
        ask: pondAsk,
      },
      {
        kind: 'pond',
        once: true,
        pool: BASSIN.once,
        intro: `Le dernier bassin${NB}: *un seul essai*. De quoi chaque terme est-il le carré${NN}?`,
        ask: pondAsk,
        evidence:
          ([b, c]) =>
          ([p, q]) => ({
            key: K.factoriser,
            claim: {
              kind: 'poly',
              terms: [
                {
                  k: 1,
                  f: [
                    [c, p],
                    [c, -q],
                  ],
                },
              ],
              out: [c * c, 0, -b * b],
            },
          }),
      },
    ],
  },
};

const carre = {
  id: 'carre',
  travel: 'walk',
  name: 'Le carré',
  art: 'carre',
  module: 3,
  key: stepOf('k3').key,
  bravo: `Le carré d’une somme${NB}: deux carrés et un double produit. Pour une différence, le double produit est retiré, et le dernier carré reste positif.`,
  lesson: {
    blocks: stepOf('k3').lesson.blocks,
    example: () => {
      const [a] = P0;
      const [, p1, p0] = expandOf(PLUS, P0);
      return `$${productTex(PLUS, P0)} = x^2 + ${a}x + ${a}x + ${p0} = x^2 + ${p1}x + ${p0}$ et $${productTex(MINUS, M0)} = ${quadT(...expandOf(MINUS, M0))}$.`;
    },
    x: 0,
  },
  scene: {
    kind: 'plot',
    goals: [
      {
        kind: 'sum',
        square: true,
        pool: CARRE.plus,
        need: 2,
        battery: 5,
        intro: `Dernier projet${NB}: agrandir la parcelle carrée de la même longueur en largeur et en profondeur. Elle reste carrée, et le plan montre quatre parterres. Annonce son aire, réduite, puis *Mesurer ▸*.`,
        again: `Un autre carré. Son aire, réduite${NN}?`,
        ask: plusAsk,
      },
      {
        kind: 'signs',
        square: true,
        pool: CARRE.minus,
        need: 2,
        battery: 5,
        intro: `Et si deux allées prennent la même longueur en largeur et en profondeur${NN}? La parcelle reste carrée, plus petite. Annonce son aire${NB}: le *signe* de chaque terme, puis *Mesurer ▸*.`,
        again: `Un autre carré, plus petit. Attention aux signes.`,
        ask: minusAsk,
      },
      {
        kind: 'signs',
        square: true,
        once: true,
        pool: CARRE.once,
        intro: `Le dernier carré${NB}: *un seul essai*. Deux carrés et un double produit.`,
        ask: minusAsk,
        evidence: (n) => (values) => ({
          key: K.carres,
          claim: { kind: 'poly', terms: termsOf(MINUS, n), out: [1, values[0], values[1]] },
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
  bravo: 'Carrés et côtés sont prêts. Le jardin t’attend.',
  scene: { kind: 'warmup', items: QUIZ, skills: SKILLS },
};

/** A written answer of the yard, in the garden's words: nothing here is a slab or a terrace. */
const onPaper = (w, more = {}) => written({ ...w, intro: w.intro.replace(/^Sans dalles, comme/, 'Comme'), ...more });

/** « Le carnet »: the yard's written answers, one after the other (in the yard they close each step). */
const carnet = {
  id: 'carnet',
  name: 'Le carnet',
  art: 'carnet',
  travel: 'walk',
  text: 'Six réponses à écrire, comme sur ta copie.',
  bravo: `Sur le plan ou sur ta copie, ce sont les mêmes égalités${NB}: tu les lis dans les deux sens, pour développer et pour factoriser.`,
  rounds: [
    () => onPaper(WRITTEN.produit2),
    () => onPaper(WRITTEN.nommer),
    () => onPaper(WRITTEN.factoriser),
    () => onPaper(WRITTEN.factoriser2),
    () =>
      onPaper(WRITTEN.carre2, {
        bravo: `x² − 8x + 16${NB}: le dernier terme est un carré, il est positif.`,
      }),
    () => onPaper(WRITTEN.carre3, { bravo: `x² + 6x + 9 = (x + 3)²${NB}: un carré parfait.` }),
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
  hello: `Le jardin partagé prépare un échange de terrain, puis un bassin. D’abord un échauffement${NB}: la question est en haut, les réponses arrivent sur trois voies.`,
  method: `La méthode${NB}: je repère les deux carrés${NN}; une somme multipliée par une différence donne leur différence${NN}; je contrôle en développant.`,
  next: YARD.next,
  places: [
    warmup,
    echange,
    bassin,
    carre,
    carnet,
    rounds('brevet', 'Le défi brevet', 'brevet'),
    rounds('fiche', 'La fiche', 'fiche'),
  ],
};
