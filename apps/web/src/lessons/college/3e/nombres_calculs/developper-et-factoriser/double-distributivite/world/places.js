/**
 * Lesson 2 of « Développer et factoriser » in « LE MONDE RÉGLABLE » (`tunable-world`, GAME_WORLD.md « Le monde
 * réglable »): the ROAD of places Zéro travels — ONE story (owner, 2026-12-04), « Le jardin partagé »: the garden's
 * old plot, a square of side x metres that nobody has measured yet, is made bigger — and its plan is on the board.
 * Written by hand (`world/index.js` reads `ROAD`). Every number a person says or the world shows is DATA here;
 * `places.test.js` computes each of them again independently.
 *   1 « Le plan »     the plot (x + a)(x + d): the area of each new bed, then the whole area reduced — the tape
 *                      measures x and counts the squares; one launch → 🗝 quatre-produits (P1).
 *   2 « Le cordeau »  a string cuts the plot in two bands: x(cx + d) and a(cx + d); one launch → 🗝 preuve (P2).
 *   3 « L’allée »     a path takes width away: (x − a)(x + d), each term with its sign; one launch → 🗝 signes (P3).
 *   4 « Le panneau »  a signboard gives a wrong expansion: he finds a value of x that refutes it; one launch
 *                      → 🗝 controle (P4).
 *   5–7               the yard's written answers, the brevet challenge, the fiche (the kit's rounds).
 */
import { numbersOf, written } from '../../../../../../common/gameworld/riddleIsle';
import {
  boardTex,
  expandOf,
  linT,
  productTex,
  quadT,
  squaresAt,
  termsOf,
} from '../../../../../../common/gameworld/tunable/plot/plot';
import { QUIZ, SKILLS, WRITTEN, YARD } from './yard';

const K = { produits: 'quatre-produits', preuve: 'preuve', signes: 'signes', controle: 'controle' };
const NB = ' '; // before : and units
const NN = ' '; // before ? ! ;
const stepOf = (id) => YARD.steps.find((s) => s.id === id);
const SUM = { kind: 'sum' };
const BANDS = { kind: 'bands' };
const SIGNS = { kind: 'signs' };
const CHECK = { kind: 'check' };
const m = (n) => `$${n}$${NB}m`;

// —— the numbers of each place: DATA only — [a, c, d, X]: the plot (x + a)(cx + d), the tape's x ——
export const PLAN = {
  parts: [
    [4, 1, 2, 3],
    [2, 1, 5, 4],
    [5, 1, 1, 3],
  ],
  sum: [
    [3, 1, 4, 4],
    [5, 1, 2, 3],
    [2, 1, 4, 5],
    [1, 1, 5, 4],
  ],
  once: [
    [4, 1, 5, 3],
    [3, 1, 5, 4],
    [5, 1, 3, 3],
    [4, 1, 3, 4],
  ],
};
export const CORDEAU = {
  bands: [
    [2, 2, 1, 3],
    [4, 1, 3, 4],
    [3, 2, 2, 3],
    [2, 1, 5, 4],
  ],
  once: [
    [2, 2, 3, 3],
    [5, 1, 4, 3],
    [4, 2, 1, 3],
    [1, 2, 5, 4],
  ],
};
export const ALLEE = {
  signs: [
    [-2, 1, 4, 5],
    [3, 1, -1, 4],
    [-1, 1, -4, 7],
    [-4, 1, 2, 6],
    [2, 1, -5, 7],
  ],
  once: [
    [-3, 1, 5, 5],
    [4, 1, -3, 5],
    [-2, 1, -5, 7],
    [-5, 1, 1, 7],
  ],
};
/** The signboards: [a, d, w1, w0] — « (x + a)(x + d) = x² + w1·x + w0 », each one wrong. */
export const PANNEAU = {
  check: [
    [3, 1, 0, 3],
    [2, 4, 6, 6],
    [2, 2, 2, 4],
    [4, 3, 7, 7],
    [1, 5, 5, 5],
  ],
  once: [
    [3, 2, 5, 5],
    [1, 4, 4, 4],
    [5, 2, 7, 7],
    [2, 3, 6, 6],
  ],
};

const partsAsk = ([a, , d]) =>
  `La vieille parcelle est un carré de côté $x$ mètres. On l’agrandit${NB}: ${m(a)} en largeur, ${m(d)} en profondeur. Annonce l’aire de chaque nouveau parterre.`;
const sumAsk = (n) =>
  `La nouvelle parcelle mesure $${linT(1, n[0])}$ sur $${linT(n[1], n[2])}$ mètres. Annonce son aire, réduite.`;
const bandsAsk = (n) =>
  `Un cordeau coupe la parcelle $${productTex(BANDS, n)}$ en deux bandes. Annonce l’aire de chaque bande.`;
const change = (v) => (v < 0 ? `une allée prend ${m(-v)}` : `on gagne ${m(v)}`);
const signsAsk = (n) =>
  `En largeur, ${change(n[0])}${NN}; en profondeur, ${change(n[2])}. L’aire est $${productTex(SIGNS, n)}$${NB}: annonce-la, réduite.`;
const checkAsk = () => `Le panneau annonce une égalité. Choisis une valeur de $x$, calcule les deux côtés, puis teste.`;

const P0 = PLAN.sum[0];
const B0 = CORDEAU.bands[0];
const S0 = ALLEE.signs[0];
const C0 = PANNEAU.check[0];
/** The four products of (x + a)(cx + d), not reduced yet. */
const four = ([a, c, d]) =>
  `${c === 1 ? '' : c}x^2 ${d < 0 ? '-' : '+'} ${Math.abs(d) === 1 ? '' : Math.abs(d)}x ${a < 0 ? '-' : '+'} ${Math.abs(a * c) === 1 ? '' : Math.abs(a * c)}x ${a * d < 0 ? '-' : '+'} ${Math.abs(a * d)}`;

const plan = {
  id: 'plan',
  travel: 'walk', // he is in the garden already: he walks from one place to the next
  name: 'Le plan',
  art: 'plan',
  modules: [0, 1],
  key: stepOf('k1').key,
  bravo: `Chaque terme de la première parenthèse multiplie chaque terme de la seconde${NB}: quatre produits, puis on réduit.`,
  lesson: {
    blocks: stepOf('k1').lesson.blocks,
    example: () =>
      `La parcelle $${productTex(SUM, P0)}$ a quatre parterres${NB}: $${productTex(SUM, P0)} = ${four(P0)} = ${quadT(...expandOf(SUM, P0))}$.`,
    x: 0,
  },
  scene: {
    kind: 'plot',
    goals: [
      {
        kind: 'parts',
        pool: PLAN.parts,
        need: 2,
        battery: 5,
        intro: `Voici le plan du jardin. La vieille parcelle est un carré de côté $x$ mètres${NB}: personne ne l’a encore mesurée. On l’agrandit, et le plan montre quatre parterres. Annonce l’aire des trois nouveaux, puis *Mesurer ▸*${NB}: le mètre donnera $x$ et l’on comptera les carrés.`,
        again: `Une autre parcelle. Quelle est l’aire de chaque nouveau parterre${NN}?`,
        ask: partsAsk,
      },
      {
        kind: 'sum',
        pool: PLAN.sum,
        need: 2,
        battery: 5,
        intro: `Maintenant, l’aire de toute la parcelle en une seule expression${NB}: regroupe les deux bandes en $x$, puis *Mesurer ▸*.`,
        again: `Une autre parcelle. Son aire, réduite${NN}?`,
        ask: sumAsk,
      },
      {
        kind: 'sum',
        once: true,
        pool: PLAN.once,
        intro: `La dernière parcelle${NB}: *un seul essai*. Quatre produits, puis tu réduis.`,
        ask: sumAsk,
        evidence: (n) => (values) => ({
          key: K.produits,
          claim: { kind: 'poly', terms: termsOf(SUM, n), out: [n[1], values[0], values[1]] },
        }),
      },
    ],
  },
};

const cordeau = {
  id: 'cordeau',
  travel: 'walk',
  name: 'Le cordeau',
  art: 'cordeau',
  module: 2,
  key: stepOf('k2').key,
  bravo: `Couper la parcelle une fois, puis chaque bande${NB}: deux distributivités simples donnent les quatre produits.`,
  lesson: {
    blocks: stepOf('k2').lesson.blocks,
    example: () => {
      const [a, c, d] = B0;
      return `Le cordeau coupe $${productTex(BANDS, B0)}$ en deux bandes${NB}: $x(${linT(c, d)}) + ${a}(${linT(c, d)}) = ${four(B0)} = ${quadT(...expandOf(BANDS, B0))}$.`;
    },
    x: 0,
  },
  scene: {
    kind: 'plot',
    goals: [
      {
        kind: 'bands',
        pool: CORDEAU.bands,
        need: 3,
        battery: 5,
        intro: `Pourquoi quatre produits${NN}? Malo tend un cordeau${NB}: la parcelle est coupée en *deux bandes* seulement. Annonce l’aire de la bande de gauche, puis celle de droite, et *Mesurer ▸*.`,
        again: `Un autre cordeau, deux autres bandes.`,
        ask: bandsAsk,
      },
      {
        kind: 'bands',
        once: true,
        pool: CORDEAU.once,
        intro: `Le dernier cordeau${NB}: *un seul essai*. Chaque bande est une distributivité simple.`,
        ask: bandsAsk,
        evidence: ([a, c, d]) => numbersOf(K.preuve, [d, a * c, a * d]),
      },
    ],
  },
};

const allee = {
  id: 'allee',
  travel: 'walk',
  name: 'L’allée',
  art: 'allee',
  module: 3,
  key: { ...stepOf('k3').key, rule: 'plus par moins donne moins\nmoins par moins donne plus' },
  bravo: `Chaque terme garde son signe dans les quatre produits${NB}: plus par moins donne moins, moins par moins donne plus.`,
  lesson: {
    blocks: stepOf('k3').lesson.blocks,
    example: () =>
      `Une allée prend ${m(-S0[0])} sur la largeur${NB}: $${productTex(SIGNS, S0)} = ${four(S0)} = ${quadT(...expandOf(SIGNS, S0))}$.`,
    x: 0,
  },
  scene: {
    kind: 'plot',
    goals: [
      {
        kind: 'signs',
        pool: ALLEE.signs,
        need: 3,
        battery: 5,
        intro: `Cette fois, une allée traverse le jardin${NB}: la parcelle *perd* de la largeur ou de la profondeur (la partie hachurée). Annonce son aire, réduite${NB}: choisis le *signe* de chaque terme, puis *Mesurer ▸*.`,
        again: `Une autre parcelle, une autre allée. Attention aux signes.`,
        ask: signsAsk,
      },
      {
        kind: 'signs',
        once: true,
        pool: ALLEE.once,
        intro: `La dernière allée${NB}: *un seul essai*. Chaque produit prend le signe de ses deux facteurs.`,
        ask: signsAsk,
        evidence: (n) => (values) => ({
          key: K.signes,
          claim: { kind: 'poly', terms: termsOf(SIGNS, n), out: [1, values[0], values[1]] },
        }),
      },
    ],
  },
};

/** A value that refutes the board: his x, and the two sides computed — they must differ. */
const refutes = (n) => (values) => {
  const x = values[0];
  const [L, R] = [squaresAt(CHECK, n, x), x * x + n[2] * x + n[3]];
  return numbersOf(K.controle, L === R ? [-1] : [L, R], { at: L === R ? [1] : [1, 2] })(values);
};
const panneau = {
  id: 'panneau',
  travel: 'walk',
  name: 'Le panneau',
  art: 'panneau',
  module: 4,
  key: stepOf('k4').key,
  bravo: `Une valeur qui ne marche pas suffit à réfuter${NN}; une valeur qui marche ne prouve rien.`,
  lesson: {
    blocks: stepOf('k4').lesson.blocks,
    example: () => {
      const at = (x) => [squaresAt(CHECK, C0, x), x * x + C0[2] * x + C0[3]];
      return `Le panneau dit $${boardTex(CHECK, C0)}$. Pour $x = 0$, les deux côtés valent $${at(0)[0]}$${NB}: cela ne prouve rien. Pour $x = 1$, la parcelle vaut $${at(1)[0]}$ et le panneau $${at(1)[1]}$${NB}: le panneau est réfuté.`;
    },
    x: 0,
  },
  scene: {
    kind: 'plot',
    goals: [
      {
        kind: 'check',
        pool: PANNEAU.check,
        need: 3,
        battery: 6,
        intro: `Quelqu’un a planté des panneaux avec des développements… douteux. Pour en contrôler un, choisis une valeur de $x$, calcule la parcelle et le panneau pour cette valeur, puis *Tester ▸*. Il te faut une valeur pour laquelle les deux *diffèrent*.`,
        again: `Un autre panneau. Quelle valeur de $x$ le réfute${NN}?`,
        ask: checkAsk,
      },
      {
        kind: 'check',
        once: true,
        pool: PANNEAU.once,
        intro: `Le dernier panneau${NB}: *un seul essai*. Choisis ta valeur avec soin${NB}: une valeur qui marche ne prouve rien.`,
        ask: checkAsk,
        evidence: refutes,
      },
    ],
  },
};

/** « L’échauffement » — the prerequisite test, a ride on three lanes (`tunable/warmup`): the yard's questions and skills. */
const warmup = {
  id: 'echauffement',
  name: 'L’échauffement',
  art: 'warmup',
  bravo: 'Tu es prêt. Le plan du jardin t’attend.',
  scene: { kind: 'warmup', items: QUIZ, skills: SKILLS },
};

/** A written answer of the yard, in the garden's words: nothing here is a slab or a board of slabs. */
const onPaper = (w, more = {}) =>
  written({
    ...w,
    intro: w.intro.replace(/^Sans dalles, comme/, 'Comme').replace(/^Sans plateau, la preuve/, 'La preuve'),
    ...more,
  });

/** « Le carnet »: the yard's written answers, one after the other (in the yard they close each step). */
const carnet = {
  id: 'carnet',
  name: 'Le carnet',
  art: 'carnet',
  travel: 'walk',
  text: 'Cinq réponses à écrire, comme sur ta copie.',
  bravo: `Sur le plan ou sur ta copie, c’est la même règle${NB}: chaque terme par chaque terme, signe compris, puis on réduit.`,
  rounds: [
    () => onPaper(WRITTEN.produits),
    () => onPaper(WRITTEN.preuve),
    () =>
      onPaper(WRITTEN.signes, {
        help: `x² + 6x − 4x − 24${NB}: les termes en x donnent 6x − 4x, et −4 × 6 = −24.`,
        bravo: `x² + 2x − 24${NB}: 6x − 4x = 2x, et −4 × 6 = −24.`,
      }),
    () => onPaper(WRITTEN.isoles),
    () => onPaper(WRITTEN.controle),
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
  hello: `Le jardin partagé s’agrandit, et tu aides à préparer son plan. D’abord un échauffement${NB}: la question est en haut, les réponses arrivent sur trois voies.`,
  method: `La méthode${NB}: chaque terme de la première parenthèse multiplie chaque terme de la seconde, signe compris${NN}; je réduis${NN}; je contrôle avec une valeur de $x$.`,
  next: YARD.next,
  places: [
    warmup,
    plan,
    cordeau,
    allee,
    panneau,
    carnet,
    rounds('brevet', 'Le défi brevet', 'brevet'),
    rounds('fiche', 'La fiche', 'fiche'),
  ],
};
