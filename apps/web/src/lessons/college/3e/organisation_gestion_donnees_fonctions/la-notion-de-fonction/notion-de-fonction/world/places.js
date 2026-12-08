/**
 * Lesson 1 of « La notion de fonction » in « LE MONDE RÉGLABLE » (`tunable-world`, GAME_WORLD.md « Le monde réglable »):
 * the ROAD of places Zéro rides through. Written by hand (the compiler's `world/index.js` reads `ROAD`). The functions are
 * the yard's (`yard.js › G, H, P` — imported, never copied); every number a person asks or the world shows is COMPUTED
 * from them (`places.test.js` checks it independently).
 *   1 « Chez Léa »   g : x ↦ 4x + 3 visible; he sets HIS till to the price he announces, launches; three customers,
 *                     the third with the first one's number again;
 *                     then a ONE-LAUNCH big order → 🗝 l'image (P2). Earns the receipt roll (the table).
 *   2 « Le bowling » h : x ↦ 6x + 2 HIDDEN (kind `mystery`): he rolls numbered balls into the ball return, reads the
 *                     prices, builds his machine; test balls roll through both. Earns the neon (the points).
 *   3 « La borne »   the notation, WRITTEN by him (kind `notate`): a receipt's two numbers carried into the holes of
 *                     g(☐) = ☐ then g : ☐ ⟼ ☐; of two receipts for the same number, the one that cannot exist thrown
 *                     away; customers who speak « g(6) ? »; one launch → 🗝 la notation (P1). Earns the formula tag.
 *   4 « Le parking » p : x ↦ 2x + 1, the price known (kind `park`): a lost ticket carried to the parked car that paid
 *                     it; the two word tags laid on a receipt; drivers who speak with the words; one launch →
 *                     🗝 les mots (P3). Earns the sentence strip.
 *   5–7              the yard's written answers, the brevet challenge, the fiche (the kit's rounds, unchanged).
 */
import { fnOf, numbersOf } from '../../../../../../common/gameworld/numberGallery';
import { G, H, P, QUIZ, SKILLS, YARD } from './yard';

const K = { image: 'image', notation: 'notation', mots: 'mots' };
const NB = '\u00a0'; // before € and :
const NN = '\u202f'; // before ? ! ;
const g = fnOf(G);
const p = fnOf(P);
const h = fnOf(H);

/** The yard's function as the atelier's line of modules: `times:4|plus:3`. */
export const modsOf = (F) => F.ops.map(([k, n]) => `${k}:${n}`).join('|');
const stepOf = (id) => YARD.steps.find((s) => s.id === id);
const plural = (n, one, many) => (n === 1 ? one : many);
// a calculation without the notation « g(6) = » in front: for the places BEFORE the notation is his (the borne)
const bare = (f, x) => f.calc(x).replace(/^.*?\) = /, '');

// —— the numbers of each place: DATA only ——
// the third customer asks for the first one's number again: the same number in, the same price out
export const LEA = { xs: [3, 5, 3], spare: [6, 4, 8, 9, 1], once: [37, 29, 46, 34, 41], ruleX: 6 };
// the balls he may roll into the hidden machine (0: the shoes alone), and the test balls HE chooses among (three of
// them must agree in one run: one ball that agrees proves nothing)
export const BOWLING = { balls: [0, 1, 2, 3, 5, 10], tests: [4, 6, 7, 8, 9], need: 3, ruleX: 2 };
// the receipts he writes as a line, the pairs of receipts (one true, one that cannot exist), the customers who speak
export const BORNE = {
  receipts: [4, 7],
  pairs: [
    { x: 3, wrong: 18 },
    { x: 6, wrong: 24 },
  ],
  xs: [6, 8],
  spare: [9, 1],
  once: [26, 52, 19],
  ruleX: 6,
};
export const PARKING = {
  // the parked cars (their hours) and the lost tickets: each ticket is the price of ONE parked car
  cars: [2, 4, 5, 7],
  tickets: [9, 15],
  // the receipts he lays the two words on
  receipts: [3, 6],
  // the drivers who speak with the two words: an image asked (hours → price), an antecedent asked (price → hours)
  images: [8, 10, 12],
  antecedents: [23, 27, 31],
  once: [39, 47, 53],
  ruleX: 4,
};

/**
 * THE LESSON WINDOW of a place (owner, 2026-12-03): what he has just LIVED there, stated as a lesson would — shown as a
 * big window when he passes the place. `blocks`: [label, text]; `example(x)`: his own last launch in the place.
 */
const lea = {
  id: 'lea',
  name: 'Chez Léa',
  art: 'menus',
  modules: [0, 1],
  earns: ['roll'],
  key: {
    id: K.image,
    name: 'la clé de l’image',
    rule: `Pour trouver l’image de $${LEA.ruleX}$ : on fait passer $${LEA.ruleX}$ dans la machine\n$${bare(g, LEA.ruleX)}$`,
  },
  bravo: 'Le nombre de menus entre, le prix sort : le prix est *l’image* du nombre de menus.',
  lesson: {
    blocks: [
      ['Vocabulaire', 'Le nombre qui sort de la machine est *l’image* du nombre qui entre.'],
      ['Méthode', 'Pour trouver l’image d’un nombre : on lui applique les opérations de la machine, dans l’ordre.'],
    ],
    example: (x) =>
      `Chez Léa, pour $${x}$ ${plural(x, 'menu', 'menus')}${NB}: $${bare(g, x)}$. L’image de $${x}$ est $${g.f(x)}$.`,
    x: LEA.ruleX,
  },
  scene: {
    kind: 'flow',
    sign: `Chez Léa — $4$${NB}€ le menu, $3$${NB}€ de livraison`,
    machine: { name: G.name, mods: modsOf(G), unitX: 'menus', unitX1: 'menu', unitY: '€' },
    goals: [
      {
        kind: 'serve',
        xs: LEA.xs,
        spare: LEA.spare,
        need: 3,
        battery: 5,
        intro:
          'Chaque client montre son nombre de menus. Annonce le prix dans *ta caisse*, puis fais passer le client dans la machine (ou *Lancer ▸*).',
        ask: (x, { again } = {}) =>
          again
            ? `Moi aussi, $${x}$ ${plural(x, 'menu', 'menus')}${NN}! Ça fait combien${NN}?`
            : `$${x}$ ${plural(x, 'menu', 'menus')}, ça fait combien${NN}?`,
      },
      {
        kind: 'once',
        mode: 'image',
        pool: LEA.once,
        intro: 'Une grosse commande ! *Un seul lancer* : annonce le prix du premier coup.',
        ask: (x) => `$${x}$ menus pour la fête du club${NN}!`,
        evidence: (x) => numbersOf(K.image, [g.f(x)]),
      },
    ],
  },
};

const bowling = {
  id: 'bowling',
  name: 'Le bowling',
  art: 'bowling',
  earns: ['neon'],
  bravo: 'Tu as construit le programme de calcul : multiplier par $6$, puis ajouter $2$.',
  lesson: {
    blocks: [
      [
        'Définition',
        'Un *programme de calcul* : une suite d’opérations, faites dans l’ordre, les mêmes pour tous les nombres.',
      ],
      [
        'Notation',
        `On l’écrit en une seule *expression* avec $x$ : « multiplier par $6$, puis ajouter $2$ » s’écrit $${h.expr}$.`,
      ],
    ],
    example: (x) => `Au bowling, pour $${x}$ ${plural(x, 'partie', 'parties')}${NB}: $${bare(h, x)}$.`,
    x: BOWLING.ruleX,
  },
  scene: {
    kind: 'mystery',
    sign: 'Le bowling',
    machine: { name: H.name, mods: modsOf(H), unitX: 'parties', unitX1: 'partie', unitY: '€' },
    goals: [
      {
        kind: 'find',
        balls: BOWLING.balls,
        tests: BOWLING.tests,
        need: BOWLING.need,
        battery: 8,
        intro:
          'La machine du bowling compte le prix, mais on ne voit pas comment. Glisse une boule dedans : son nombre de parties entre, le prix sort.',
      },
    ],
  },
};

const borne = {
  id: 'borne',
  name: 'La borne',
  art: 'borne',
  module: 2,
  earns: ['tag'],
  key: {
    id: K.notation,
    name: 'la clé de l’écran',
    rule: `$g(${BORNE.ruleX}) = ${g.f(BORNE.ruleX)}$ : entre parenthèses ce qui entre, après le signe égal ce qui sort\n$${g.maps}$ : à chaque nombre $x$, *un seul* nombre`,
  },
  bravo: 'Un nombre entre, *un seul* nombre sort : c’est une fonction.',
  lesson: {
    blocks: [
      ['Définition', 'Une *fonction* fait correspondre à chaque nombre $x$ *un seul* nombre.'],
      ['Notation', `$${g.maps}$ se lit « $g$ est la fonction qui, à $x$, associe $${g.expr}$ ».`],
      [
        'Notation',
        `$g(${BORNE.ruleX}) = ${g.f(BORNE.ruleX)}$ se lit « $g$ de $${BORNE.ruleX}$ égale $${g.f(BORNE.ruleX)}$ »${NB}: entre parenthèses ce qui entre, après le signe égal ce qui sort.`,
      ],
    ],
    example: (x) => `À la borne, on remplace $x$ par $${x}$${NB}: $${g.calc(x)}$.`,
    x: BORNE.ruleX,
  },
  scene: {
    kind: 'notate',
    sign: `La borne de Léa — $${g.maps}$`,
    machine: { name: G.name, mods: modsOf(G), unitX: 'menus', unitX1: 'menu', unitY: '€' },
    goals: [
      {
        kind: 'write',
        xs: BORNE.receipts,
        battery: 5,
        intro:
          'Un client tend son reçu. Sur l’écran, la ligne a deux trous : glisse les deux nombres du reçu à leur place, puis *Lancer ▸*.',
      },
      {
        kind: 'single',
        pairs: BORNE.pairs,
        battery: 3,
        intro: `Deux reçus pour le même nombre de menus, deux prix${NB}: l’un des deux ne peut pas exister. Jette-le à la corbeille, puis *Lancer ▸*.`,
      },
      {
        kind: 'say',
        xs: BORNE.xs,
        spare: BORNE.spare,
        need: 2,
        battery: 4,
        intro: 'Les clients parlent comme l’écran, maintenant. Tape ce qui vient après le signe, puis *Lancer ▸*.',
        ask: (x, i) => (i % 2 ? `$g : ${x} \\longmapsto \\ldots$${NN}?` : `$g(${x})$${NN}?`),
      },
      {
        kind: 'once',
        pool: BORNE.once,
        intro: '*Un seul lancer* : la borne attend ton prix.',
        ask: (x) => `$g(${x}) = \\ldots$${NN}?`,
        evidence: (x) => numbersOf(K.notation, [g.f(x)]),
      },
    ],
  },
};

const parking = {
  id: 'parking',
  name: 'Le parking',
  art: 'parking',
  module: 3,
  earns: ['strip'],
  key: {
    id: K.mots,
    name: 'la clé des mots',
    rule: `$p(${PARKING.ruleX}) = ${p.f(PARKING.ruleX)}$ : $${p.f(PARKING.ruleX)}$ est l’image de $${PARKING.ruleX}$ par $p$\n$${PARKING.ruleX}$ est un antécédent de $${p.f(PARKING.ruleX)}$ par $p$`,
  },
  bravo: 'Ce qui sort, le prix, est *l’image* ; ce qui entre, les heures, est *un antécédent*.',
  lesson: {
    blocks: [
      [
        'Vocabulaire',
        `Quand $p(${PARKING.ruleX}) = ${p.f(PARKING.ruleX)}$${NB}: $${p.f(PARKING.ruleX)}$ est *l’image* de $${PARKING.ruleX}$ par $p$, et $${PARKING.ruleX}$ est *un antécédent* de $${p.f(PARKING.ruleX)}$ par $p$.`,
      ],
      ['À retenir', 'L’image sort de la fonction ; l’antécédent y entre.'],
      ['À éviter', 'Échanger les deux mots : relis l’égalité, ce qui est entre parenthèses est l’antécédent.'],
    ],
    example: (x) =>
      `Au parking${NB}: $${p.calc(x)}$, donc $${p.f(x)}$ est l’image de $${x}$, et $${x}$ est un antécédent de $${p.f(x)}$.`,
    x: PARKING.ruleX,
  },
  scene: {
    kind: 'park',
    sign: `Le parking — $2$${NB}€ l’heure, $1$${NB}€ le ticket`,
    machine: { name: P.name, mods: modsOf(P), unitX: 'heures', unitX1: 'heure', unitY: '€' },
    goals: [
      {
        kind: 'match',
        cars: PARKING.cars,
        tickets: PARKING.tickets,
        battery: 5,
        intro:
          'Un ticket a été perdu à la sortie : on connaît *le prix*, pas la voiture. Porte le ticket à la voiture qui l’a payé.',
      },
      {
        kind: 'words',
        xs: PARKING.receipts,
        battery: 4,
        intro: `La borne imprime un reçu. Pose les deux étiquettes sur ses nombres : lequel est *l’image*, lequel est *un antécédent*${NN}? Puis *Lancer ▸*.`,
      },
      {
        kind: 'ask',
        items: [
          { word: 'image', xs: PARKING.images },
          { word: 'antecedent', ys: PARKING.antecedents },
        ],
        battery: 4,
        intro: 'Ces clients parlent avec les deux mots. Tape le nombre sur la borne, puis *Lancer ▸*.',
        ask: (it) =>
          it.word === 'image'
            ? `Je reste $${it.x}$ heures. Quelle est l’image de $${it.x}$ par $p$${NN}?`
            : `Trouve-moi un antécédent de $${it.y}$ par $p$.`,
      },
      {
        kind: 'once',
        pool: PARKING.once,
        intro: '*Un seul lancer* : trouve l’antécédent du premier coup.',
        ask: (it) => `J’ai payé $${it.y}$${NB}€. Quel est l’antécédent de $${it.y}$ par $p$${NN}?`,
        evidence: (y) => numbersOf(K.mots, [(y - P.ops[1][1]) / P.ops[0][1]]),
      },
    ],
  },
};

/**
 * « L’échauffement » — the prerequisite test, a ride on three lanes (`tunable/warmup`): the yard's questions and skills,
 * each skill with the published lesson that teaches it (the link of its « À revoir » line).
 */
const LESSONS = {
  priorites: { title: 'Opérations (5e)', path: '/courses/college/5e/nombres_calculs/operations-5e' },
  valeur: { title: 'Calcul littéral (5e)', path: '/courses/college/5e/nombres_calculs/calcul-litteral-5e' },
  produit: { title: 'Calcul littéral (5e)', path: '/courses/college/5e/nombres_calculs/calcul-litteral-5e' },
  programme: { title: 'Calcul littéral (4e)', path: '/courses/college/4e/nombres_calculs/calcul-litteral-4e' },
};
const warmup = {
  id: 'echauffement',
  name: 'L’échauffement',
  art: 'warmup',
  bravo: 'Tu es prêt pour la route.',
  scene: {
    kind: 'warmup',
    items: QUIZ,
    skills: Object.fromEntries(Object.entries(SKILLS).map(([id, s]) => [id, { ...s, lesson: LESSONS[id] ?? null }])),
  },
};

/** The kit's rounds of the yard's last steps, unchanged: the written answers, the brevet challenge, the fiche. */
const rounds = (id, name, art) => {
  const s = stepOf(id);
  return { id, name, art, module: s.module, text: s.text, bravo: s.bravo, rounds: s.rounds };
};

export const ROAD = {
  title: YARD.title,
  world: 'Le monde réglable',
  hello:
    'On part en tournée. D’abord un échauffement : la question est en haut, les réponses arrivent sur trois voies.',
  method: YARD.method,
  next: YARD.next,
  places: [
    warmup,
    lea,
    bowling,
    borne,
    parking,
    rounds('carnet', 'Le carnet', 'carnet'),
    rounds('brevet', 'Le défi brevet', 'brevet'),
    rounds('fiche', 'La fiche', 'fiche'),
  ],
};
