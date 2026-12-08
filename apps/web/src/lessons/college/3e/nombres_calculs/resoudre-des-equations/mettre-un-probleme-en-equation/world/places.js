/**
 * Lesson 2 of « Résoudre des équations » in « LE MONDE RÉGLABLE » (`tunable-world`, GAME_WORLD.md « Le monde réglable »):
 * the ROAD of places Zéro travels — ONE story (owner, 2026-12-04): he comes by BARGE on the canal, passes the lock,
 * lands, and rides on to the MARKET. Written by hand (the compiler's `world/index.js` reads `ROAD`). Every number a
 * person says or the world shows is DATA here; `places.test.js` computes each of them again independently.
 *   1 « L’écluse »   (he arrives on his barge) two basins, each level `a·x + b` after x minutes; the gate opens when the
 *                     two levels are equal. ONE unknown here (owner's rule « one unknown per place », 2026-12-06): THE
 *                     EQUATION. First he explores, free (`try`): the plates are written, he runs three minutes of his
 *                     choice and his table keeps the two levels of each — nothing is asked. Then the plates are EMPTY:
 *                     the keeper says each basin in words, he writes them (TRADUIRE); one launch on new basins
 *                     → 🗝 traduire (P1). The minute of the meeting is never asked here: solving is the market's.
 *   2 « Le marché »  (he has landed) the balance: sacks that all weigh x, brass weights. The seller takes things off one
 *                     pan: he keeps the balance level. Then he takes the same off both pans down to the weight of one
 *                     sack; one launch on heavy sacks → 🗝 resoudre (P2).
 *   3 « La pesée de contrôle »  a customer says what a sack weighs: he computes what EACH pan carries with that number;
 *                     one launch → 🗝 verifier (P3).
 *   4–6               the yard's written answers, the brevet challenge, the fiche (the kit's rounds, unchanged).
 */
import { numbersOf, solutionOf } from '../../../../../../common/gameworld/riddleIsle';
import { QUIZ, SKILLS, YARD } from './yard';

const K = { traduire: 'traduire', resoudre: 'resoudre', verifier: 'verifier' };
const NB = ' '; // before : and units
const NN = ' '; // before ? ! ;
const stepOf = (id) => YARD.steps.find((s) => s.id === id);

// —— the numbers of each place: DATA only ——
/** The lock: `[a1, b1, a2, b2]` — the left basin is at b1 dm and gains a1 dm a minute, the right one b2 and a2. */
export const ECLUSE = {
  // the lock he explores: the lesson window's example, so « Ton exemple » is the lock he has just run
  try: [[3, 2, 1, 10]],
  write: [
    [2, 5, 1, 9],
    [-2, 24, 3, 4],
    [3, 4, 2, 10],
    [-1, 16, 4, 1],
  ],
  once: [
    [7, 13, 4, 28],
    [6, 17, 3, 41],
    [8, 11, 5, 26],
  ],
  example: [3, 2, 1, 10],
};
/** The market: `[a, b, c, d]` — a sacks and b kg on the left pan, c sacks and d kg on the right one. */
export const MARCHE = {
  // `[a, b, c, d, ds, dk]`: the seller takes ds sacks and dk kg off the left pan
  even: [
    [3, 5, 2, 8, 1, 2],
    [4, 6, 2, 14, 1, 3],
    [3, 4, 1, 14, 1, 4],
    [5, 3, 3, 9, 2, 1],
  ],
  solve: [
    [3, 2, 1, 8],
    [4, 3, 2, 11],
    [5, 1, 2, 16],
    [3, 4, 1, 16],
  ],
  once: [
    [5, 7, 2, 43],
    [4, 9, 1, 60],
    [6, 5, 3, 47],
    [7, 2, 4, 41],
  ],
  example: [4, 3, 2, 11],
};
/** The control weighing: `[a, b, c, d, n]` — the customer says a sack weighs n kg. */
export const CONTROLE = {
  check: [
    [3, 2, 1, 8, 3],
    [4, 3, 2, 11, 5],
    [2, 5, 1, 9, 4],
    [3, 1, 2, 6, 4],
  ],
  once: [
    [5, 7, 2, 43, 12],
    [4, 9, 1, 60, 16],
    [6, 5, 3, 47, 14],
    [7, 2, 4, 41, 12],
  ],
  example: [4, 3, 2, 11, 4],
};

// —— the words of the people ——
const lin = (a, b) => {
  const ax = a === 1 ? 'x' : a === -1 ? '-x' : `${a}x`;
  if (a === 0) return `${b}`;
  return b === 0 ? ax : `${ax} ${b > 0 ? '+' : '-'} ${Math.abs(b)}`;
};
const eq = ([a, b, c, d]) => `$${lin(a, b)} = ${lin(c, d)}$`;
const dm = (n) => `$${n}$${NB}dm`;
const kg = (n) => `$${n}$${NB}kg`;
const sacs = (n) => `$${n}$ ${n > 1 ? 'sacs' : 'sac'}`;
/** One basin in the keeper's words: where it starts, what it does each minute. */
export const basinWords = (side, [a, b]) => {
  const start = b === 0 ? 'vide au départ' : `${dm(b)} au départ`;
  const move = a >= 0 ? `${dm(a)} de plus` : `${dm(-a)} de moins`;
  return `${side}${NB}: ${start}, puis ${move} chaque minute.`;
};
const lockWords = ([a1, b1, a2, b2]) => `${basinWords('À gauche', [a1, b1])}\n${basinWords('À droite', [a2, b2])}`;
const pile = (s, k) => [s ? sacs(s) : null, k ? kg(k) : null].filter(Boolean).join(' et ');

const [ea1, eb1, ea2, eb2] = ECLUSE.example;
const EX_T = (eb2 - eb1) / (ea1 - ea2);
const [ma, mb, mc, md] = MARCHE.example;
const EX_X = (md - mb) / (ma - mc);
const [ca, cb, cc, cd, cn] = CONTROLE.example;

const ecluse = {
  id: 'ecluse',
  name: 'L’écluse',
  art: 'ecluse',
  travel: 'boat',
  modules: [0, 1],
  key: {
    id: K.traduire,
    name: 'la clé de l’inconnue',
    rule: `$x$ = le nombre de minutes\n«${NB}${dm(eb1)} au départ, ${dm(ea1)} de plus chaque minute${NB}»${NB}: $${lin(ea1, eb1)}$`,
  },
  bravo: `Tu as nommé ce que l’on cherche — le nombre de minutes, $x$ — puis écrit chaque bassin avec $x$. La porte s’ouvre quand les deux niveaux sont égaux${NB}: c’est l’équation.`,
  lesson: {
    blocks: stepOf('k1').lesson.blocks,
    example: () =>
      `À l’écluse, $x$ est le nombre de minutes. À gauche${NB}: $${lin(ea1, eb1)}$. À droite${NB}: $${lin(ea2, eb2)}$. La porte s’ouvre quand les deux niveaux sont égaux${NB}: ${eq(ECLUSE.example)}, au bout de $${EX_T}$${NB}min.`,
    x: EX_T,
  },
  scene: {
    kind: 'lock',
    unit: 'dm',
    keeper: 'L’éclusier',
    goals: [
      {
        kind: 'try',
        pool: ECLUSE.try,
        need: 3,
        battery: 6,
        intro: `Chaque plaque dit le niveau de son bassin après $x$ minutes. Plante ton *drapeau* sur une minute de ton choix, puis *Lancer ▸*${NB}: ton tableau garde les deux niveaux. Essaie *trois* minutes différentes.`,
        again: `Une autre minute${NN}? Plante ton drapeau ailleurs, puis lance.`,
        ask: () => 'La porte ne s’ouvre que si l’eau est au même niveau des deux côtés.',
      },
      {
        kind: 'write',
        pool: ECLUSE.write,
        need: 2,
        battery: 4,
        until: 4,
        intro: `Ici les plaques sont vides${NB}: c’est toi qui les écris. Écoute l’éclusier, règle les deux nombres de chaque plaque, puis lance${NB}: ta marque violette doit suivre l’eau.`,
        again: 'Encore deux bassins à écrire.',
        ask: lockWords,
      },
      {
        kind: 'write',
        once: true,
        pool: ECLUSE.once,
        until: 4,
        intro: `La grande écluse${NB}: *un seul lancer*. Écris les deux plaques du premier coup.`,
        ask: lockWords,
        // his four plates as three numbers a claim can carry: a1, b1, then a2 and b2 side by side
        values: ([a1, b1, a2, b2]) => [a1, b1, a2 * 100 + b2],
        evidence: ([a1, b1, a2, b2]) => numbersOf(K.traduire, [a1, b1, a2 * 100 + b2]),
      },
    ],
  },
};

const marche = {
  id: 'marche',
  travel: 'walk', // he has landed: he walks to the market
  name: 'Le marché',
  art: 'marche',
  module: 2,
  key: {
    id: K.resoudre,
    name: 'la clé de la balance',
    rule: `la même opération sur les deux membres\n${eq(MARCHE.example)} donne $${lin(ma - mc, 0)} = ${md - mb}$, donc $x = ${EX_X}$`,
  },
  bravo: `Ce que tu retires d’un plateau, tu le retires de l’autre${NB}: la balance reste en équilibre, et l’équation reste vraie.`,
  lesson: {
    blocks: stepOf('k2').lesson.blocks,
    example: () =>
      `Au marché${NB}: ${eq(MARCHE.example)}. On retire $${lin(mc, 0)}$ des deux membres${NB}: $${lin(ma - mc, mb)} = ${md}$. On retire $${mb}$ des deux membres${NB}: $${lin(ma - mc, 0)} = ${md - mb}$. On divise par $${ma - mc}$${NB}: $x = ${EX_X}$.`,
    x: EX_X,
  },
  scene: {
    kind: 'scale',
    unit: 'kg',
    seller: 'Le marchand',
    goals: [
      {
        kind: 'even',
        pool: MARCHE.even,
        need: 2,
        battery: 4,
        intro:
          'La balance était en équilibre. Le marchand a retiré des choses du plateau de gauche, et il tient le fléau. Retire ce qu’il faut du plateau de droite, puis *Lâcher ▸*.',
        again: 'Il recommence avec d’autres sacs.',
        ask: (n) => `J’ai retiré ${pile(n[4], n[5])} du plateau de gauche. À toi, à droite${NN}!`,
      },
      {
        kind: 'solve',
        pool: MARCHE.solve,
        need: 2,
        battery: 5,
        intro: `Tous les sacs pèsent le même poids${NB}: $x$ kg. Retire la même chose de *chaque* plateau, jusqu’à voir ce que pèse un sac. Annonce-le, puis *Peser ▸*.`,
        again: `D’autres sacs. Combien pèse un sac${NN}?`,
        ask: () => `La balance est en équilibre. Combien pèse un sac${NN}?`,
      },
      {
        kind: 'solve',
        once: true,
        pool: MARCHE.once,
        intro: `De gros sacs${NB}: *une seule pesée*. Trouve le poids d’un sac du premier coup.`,
        ask: () => `Ceux-là sont lourds. Combien pèse un sac${NN}?`,
        evidence: (n) => solutionOf(K.resoudre, n),
      },
    ],
  },
};

const controle = {
  id: 'controle',
  travel: 'walk',
  name: 'La pesée de contrôle',
  art: 'balance',
  module: 3,
  key: {
    id: K.verifier,
    name: 'la clé du contrôle',
    rule: `on teste la valeur dans les deux membres\n${eq(CONTROLE.example)} pour $x = ${cn}$${NB}: $${ca * cn + cb}$ et $${cc * cn + cd}$`,
  },
  bravo: `Une valeur trouvée se vérifie${NB}: on remplace $x$ dans chaque membre, et les deux résultats doivent être égaux.`,
  lesson: {
    blocks: stepOf('k3').lesson.blocks,
    example: () =>
      `${eq(CONTROLE.example)} pour $x = ${cn}$${NB}: à gauche $${ca} \\times ${cn} + ${cb} = ${ca * cn + cb}$, à droite $${cc} \\times ${cn} + ${cd} = ${cc * cn + cd}$. Les deux membres sont égaux${NB}: $${cn}$ est la solution. Un sac pèse ${kg(cn)}.`,
    x: cn,
  },
  scene: {
    kind: 'scale',
    unit: 'kg',
    seller: 'Un client',
    goals: [
      {
        kind: 'check',
        pool: CONTROLE.check,
        need: 2,
        battery: 4,
        intro: `Un client annonce ce que pèse un sac. On contrôle${NB}: remplace $x$ par son nombre sur *chaque* plateau, annonce les deux poids, puis *Peser ▸*.`,
        again: 'Un autre client, une autre annonce.',
        ask: (n) => `Je dis qu’un sac pèse ${kg(n[4])}. Tu contrôles${NN}?`,
      },
      {
        kind: 'check',
        once: true,
        pool: CONTROLE.once,
        intro: `Les gros sacs${NB}: *une seule pesée*. Annonce ce que porte chaque plateau du premier coup.`,
        ask: (n) => `Pour ces gros sacs, je dis ${kg(n[4])} le sac.`,
        evidence: ([a, b, c, d, n]) => numbersOf(K.verifier, [a * n + b, c * n + d]),
      },
    ],
  },
};

/** « L’échauffement » — the prerequisite test, a ride on three lanes (`tunable/warmup`): the yard's questions and skills. */
const warmup = {
  id: 'echauffement',
  name: 'L’échauffement',
  art: 'warmup',
  bravo: 'Tu es prêt à embarquer.',
  scene: { kind: 'warmup', items: QUIZ, skills: SKILLS },
};

/** The kit's rounds of the yard's last steps, unchanged: the written answers, the brevet challenge, the fiche. */
const rounds = (id, name, art) => {
  const s = stepOf(id);
  return { id, name, art, travel: 'walk', module: s.module, text: s.text, bravo: s.bravo, rounds: s.rounds };
};

export const ROAD = {
  title: YARD.title,
  world: 'Du canal au marché',
  hello: `On embarque sur le canal. D’abord un échauffement${NB}: la question est en haut, les réponses arrivent sur trois voies.`,
  method: YARD.method,
  next: YARD.next,
  places: [
    warmup,
    ecluse,
    marche,
    controle,
    rounds('carnet', 'Le carnet', 'carnet'),
    rounds('brevet', 'Le défi brevet', 'brevet'),
    rounds('fiche', 'La fiche', 'fiche'),
  ],
};
