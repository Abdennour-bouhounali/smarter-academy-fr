/**
 * Lesson 4 of « Résoudre des équations » in « LE MONDE RÉGLABLE » (`tunable-world`, GAME_WORLD.md « Le monde réglable »):
 * the ROAD of places Zéro travels — ONE story (owner, 2026-12-04), « La soirée photo »: the school's film club shows
 * the square photos of the year on its SQUARE screen, and he walks from the screen to the wall of photos. Written by
 * hand (the compiler's `world/index.js` reads `ROAD`). Every number a person says or the world shows is DATA here;
 * `places.test.js` computes each of them again independently.
 *   1 « L’écran carré »           the remote sets the SIDE x: the photo measures x × x. He looks for the settings that
 *                                  give an area — two opposite ones —, then says HOW MANY settings give an area: two,
 *                                  one for 0, none for a negative area; one launch → 🗝 combien (P1).
 *   2 « Deux réglages opposés »   he ANNOUNCES both solutions of x² = a; when a is no perfect square he frames the
 *                                  positive one, √a, between two settings in a row; one launch → 🗝 racines (P2).
 *   3 « Le mur de photos »        k square photos and a title strip cover an area: kx² + b = c. ONE unknown (owner's
 *                                  rule, 2026-12-06): what x² is worth — the area of ONE photo, typed ON a photo of the
 *                                  wall; the room covers the wall with his photos; right, it sets the remote on the
 *                                  two opposite settings by itself; one launch → 🗝 ramener (P3).
 *   4–6                            the yard's written answers, the brevet challenge, the fiche (the kit's rounds).
 */
import { numbersOf, squareRootsOf, written } from '../../../../../../common/gameworld/riddleIsle';
import { eqTex } from '../../../../../../common/gameworld/tunable/screen/screen';
import { QUIZ, SKILLS, WRITTEN, YARD } from './yard';

const K = { combien: 'combien', racines: 'racines', ramener: 'ramener' };
const NB = ' '; // before : and units
const NN = ' '; // before ? ! ;
const stepOf = (id) => YARD.steps.find((s) => s.id === id);
const m2 = (n) => `$${n}$${NB}m²`;
/** How many numbers have the square a. */
const countOf = (a) => (a > 0 ? 2 : a === 0 ? 1 : 0);
/** What x² is worth on a wall: k photos and a strip of b m² cover c m². */
const photoOf = ([k, b, c]) => (c - b) / k;

// —— the numbers of each place: DATA only ——
/** The square screen: areas he searches ([a]), areas whose settings he counts, the one-launch pool. */
export const CARRE = {
  search: [[16], [49]],
  count: [[36], [-9], [0], [25], [-4]],
  once: [[-16], [64], [0], [-1], [81]],
  example: { two: 25, none: -9 },
};
/** Two opposite settings: perfect squares he solves, numbers he frames, the one-launch pool. */
export const OPPOSES = {
  solve: [[81], [4], [64]],
  frame: [[7], [20], [50]],
  once: [[36], [9], [1], [25]],
  example: { exact: 7, lo: 2, hi: 3 },
};
/** The wall of photos: [k, b, c] — k square photos and a strip of b m² cover c m². */
export const MUR = {
  isolate: [
    [2, 0, 50],
    [3, 0, 48],
    [1, 9, 25],
    [2, 6, 56],
  ],
  once: [
    [3, 0, 27],
    [2, 10, 82],
    [1, 15, 64],
    [5, 0, 20],
  ],
};

const HOW_MANY = [
  'Une photo carrée',
  'Deux photos carrées',
  'Trois photos carrées',
  'Quatre photos carrées',
  'Cinq photos carrées',
];
/** The wall as the projectionist says it. */
const wall = ([k, b, c]) =>
  `${HOW_MANY[k - 1]}${b ? ` et un bandeau de ${m2(b)}` : ''} ${k === 1 && !b ? 'couvre' : 'couvrent'} ${m2(c)}.`;

const { two: E2, none: E0 } = CARRE.example;
const EX = OPPOSES.example;
const [W1, W2] = [MUR.isolate[0], MUR.isolate[3]];
/** « Ton exemple » of the wall: a wall brought down to x² = a, then the two solutions — HIS last right wall, or W2. */
function murExample(n) {
  const [k, b, c] = n;
  const a = photoOf(n);
  const r = Math.sqrt(a);
  const strip = b ? ` On retire le bandeau${NB}: $${k === 1 ? '' : k}x^2 = ${c - b}$.` : '';
  const divide = k > 1 ? ` On divise par $${k}$${NB}: $x^2 = ${a}$.` : '';
  return `${wall(n)} On écrit $${eqTex(n)}$.${strip}${divide} L’aire d’une photo est $x^2 = ${a}$${NB}: les solutions sont $${r}$ et $-${r}$${NN}; le côté d’une photo, une longueur, mesure $${r}$${NB}m.`;
}

const carre = {
  id: 'carre',
  travel: 'walk', // indoors: he walks through the school to the projection room
  name: 'L’écran carré',
  art: 'ecran',
  modules: [0, 1],
  key: {
    ...stepOf('k1').key,
    rule: `${stepOf('k1').key.rule}\n$${Math.sqrt(E2)}^2 = ${E2}$ et $(-${Math.sqrt(E2)})^2 = ${E2}$`,
  },
  bravo: `Une aire positive${NB}: deux réglages opposés. Une aire de $0$${NB}: un seul. Une aire négative${NB}: aucun.`,
  lesson: {
    blocks: [
      stepOf('k1').lesson.blocks[0],
      [
        'Attention',
        `Un carré n’est jamais négatif${NB}: c’est pour cela que $x^2 = a$ n’a aucune solution quand $a$ est négatif.`,
      ],
    ],
    example: () =>
      `Une photo de ${m2(E2)}${NB}: deux réglages, $x = ${Math.sqrt(E2)}$ et $x = -${Math.sqrt(E2)}$, car $${Math.sqrt(E2)} \\times ${Math.sqrt(E2)} = ${E2}$ et $(-${Math.sqrt(E2)}) \\times (-${Math.sqrt(E2)}) = ${E2}$. Une aire de $0$${NB}m²${NB}: un seul réglage, $x = 0$. Une aire de $${E0}$${NB}m²${NB}: aucun réglage.`,
    x: 0,
  },
  scene: {
    kind: 'screen',
    goals: [
      {
        kind: 'zero',
        square: true,
        pool: CARRE.search,
        need: 2,
        battery: 8,
        intro: `Ce soir, le club projette des photos *carrées*${NB}: la télécommande règle le *côté*, les deux moteurs lisent $x$. Un réglage négatif retourne la photo, mais elle garde sa taille. Cherche *tous* les réglages qui donnent l’aire demandée${NB}: règle $x$, puis *Régler ▸*.`,
        again: `Une autre aire. Cherche encore tous les réglages qui la donnent.`,
        ask: ([a]) => `Une photo de ${m2(a)}${NB}: pour quels réglages de $x$${NN}?`,
      },
      {
        kind: 'count',
        pool: CARRE.count,
        need: 3,
        battery: 4,
        intro: `Tu l’as vu${NB}: un nombre et son opposé donnent la même aire. Maintenant, *sans chercher*${NB}: combien de réglages donnent l’aire demandée${NN}? Annonce ce nombre, puis *Compter ▸*${NB}: la salle essaie tous les réglages.`,
        again: `Une autre aire. Combien de réglages la donnent${NN}?`,
        ask: ([a]) => `$x^2 = ${a}$${NB}: combien de réglages donnent une aire de ${m2(a)}${NN}?`,
      },
      {
        kind: 'count',
        once: true,
        pool: CARRE.once,
        intro: `La dernière aire${NB}: *un seul essai*. Regarde son signe avant d’annoncer.`,
        ask: ([a]) => `$x^2 = ${a}$${NB}: combien de solutions${NN}?`,
        evidence: ([a]) => numbersOf(K.combien, [countOf(a)]),
      },
    ],
  },
};

const opposes = {
  id: 'opposes',
  travel: 'walk',
  name: 'Deux réglages opposés',
  art: 'telecommande',
  module: 2,
  key: {
    ...stepOf('k2').key,
    rule: `${stepOf('k2').key.rule}\n$x^2 = ${OPPOSES.solve[0][0]}$${NB}: $x = ${Math.sqrt(OPPOSES.solve[0][0])}$ ou $x = -${Math.sqrt(OPPOSES.solve[0][0])}$`,
  },
  bravo: `Deux solutions opposées${NB}: $\\sqrt{a}$ et $-\\sqrt{a}$. Quand la racine ne tombe pas juste, on garde son écriture exacte.`,
  lesson: {
    blocks: stepOf('k2').lesson.blocks,
    example: () =>
      `Une photo de ${m2(EX.exact)}${NB}: aucun réglage entier ne convient, car $${EX.lo}^2 = ${EX.lo ** 2}$ et $${EX.hi}^2 = ${EX.hi ** 2}$. Les solutions de $x^2 = ${EX.exact}$ s’écrivent $x = \\sqrt{${EX.exact}}$ ou $x = -\\sqrt{${EX.exact}}$, et $\\sqrt{${EX.exact}}$ est entre $${EX.lo}$ et $${EX.hi}$.`,
    x: 0,
  },
  scene: {
    kind: 'screen',
    goals: [
      {
        kind: 'solve',
        square: true,
        pool: OPPOSES.solve,
        need: 2,
        battery: 4,
        intro: `Plus besoin de chercher${NB}: *annonce* les deux réglages qui donnent l’aire demandée, puis *Régler ▸*${NB}: la télécommande essaie les deux.`,
        again: `Une autre équation. Quelles sont ses deux solutions${NN}?`,
        ask: ([a]) => `$x^2 = ${a}$. Quelles sont les deux solutions${NN}?`,
      },
      {
        kind: 'frame',
        pool: OPPOSES.frame,
        need: 2,
        battery: 4,
        intro: `Cette aire n’est pas un carré parfait${NB}: aucun réglage entier ne tombe juste. La solution positive s’écrit avec une racine carrée. Encadre-la entre deux réglages qui se suivent, puis *Régler ▸*${NB}: la salle projette les deux photos.`,
        again: `Une autre aire. Entre quels réglages est la solution positive${NN}?`,
        // no root sign in the room's box: KaTeX draws it with a very wide clipped picture; Zéro says it after the launch
        ask: ([a]) => `$x^2 = ${a}$${NB}: aucun réglage entier. Entre quels réglages est la solution positive${NN}?`,
      },
      {
        kind: 'solve',
        square: true,
        once: true,
        pool: OPPOSES.once,
        intro: `La dernière équation${NB}: *un seul essai*. N’oublie aucune solution.`,
        ask: ([a]) => `$x^2 = ${a}$. Quelles sont les deux solutions${NN}?`,
        evidence: ([a]) => squareRootsOf(K.racines, a),
      },
    ],
  },
};

const mur = {
  id: 'mur',
  travel: 'walk',
  name: 'Le mur de photos',
  art: 'cartefilm',
  module: 3,
  key: {
    ...stepOf('k3').key,
    rule: `${stepOf('k3').key.rule}\n$${eqTex(W1)}$${NB}: $x^2 = ${photoOf(W1)}$`,
  },
  bravo: `On ramène l’équation à $x^2 = a$${NB}: l’aire d’UNE photo. Ensuite, deux réglages opposés la donnent.`,
  lesson: {
    blocks: stepOf('k3').lesson.blocks,
    // « Ton exemple »: HIS last right wall here (`ctx.lived`: { wall }); before any, the place's wall W2
    example: (lived) => murExample(lived?.wall ?? W2),
    x: 0,
  },
  scene: {
    kind: 'screen',
    goals: [
      {
        kind: 'isolate',
        pool: MUR.isolate,
        need: 3,
        battery: 5,
        intro: `Sur ce mur, des photos carrées identiques, parfois avec un bandeau de titre${NB}: on connaît l’aire couverte. Combien vaut $x^2$, l’aire d’UNE photo${NN}? Touche une photo, *tape* son aire, puis *Couvrir ▸*${NB}: la salle couvre le mur avec tes photos.`,
        again: `Un autre mur. Combien vaut $x^2$${NN}?`,
        ask: (n) => `${wall(n)} Combien vaut $x^2$${NN}?`,
      },
      {
        kind: 'isolate',
        once: true,
        pool: MUR.once,
        intro: `Le dernier mur${NB}: *un seul essai*. Combien vaut $x^2$, l’aire d’UNE photo${NN}?`,
        ask: (n) => `${wall(n)} Combien vaut $x^2$${NN}?`,
        // the claim: HIS typed area of one photo is (c − b) / k
        evidence: (n) => numbersOf(K.ramener, [photoOf(n)]),
      },
    ],
  },
};

/** « L’échauffement » — the prerequisite test, a ride on three lanes (`tunable/warmup`): the yard's questions and skills. */
const warmup = {
  id: 'echauffement',
  name: 'L’échauffement',
  art: 'warmup',
  bravo: 'Tu es prêt. La salle de projection est au bout du couloir.',
  scene: { kind: 'warmup', items: QUIZ, skills: SKILLS },
};

/** « Le carnet »: the yard's written answers, one after the other (on the island they close each step). */
const carnet = {
  id: 'carnet',
  name: 'Le carnet',
  art: 'carnet',
  travel: 'walk',
  text: 'Cinq réponses à écrire, comme sur ta copie.',
  bravo: `Dans la salle ou sur ta copie, c’est la même règle${NB}: le signe d’abord, puis les deux solutions opposées.`,
  rounds: [
    () => written(WRITTEN.combien),
    () => written(WRITTEN.racines),
    () => written(WRITTEN.isoler),
    () => written(WRITTEN.ramener),
    () => written(WRITTEN.aucune),
  ],
};

/** The kit's rounds of the yard's last steps, unchanged: the brevet challenge, the fiche. */
const rounds = (id, name, art) => {
  const s = stepOf(id);
  return { id, name, art, travel: 'walk', module: s.module, text: s.text, bravo: s.bravo, rounds: s.rounds };
};

export const ROAD = {
  title: YARD.title,
  world: 'La soirée photo',
  hello: `Ce soir, le ciné-club projette les photos de l’année sur son écran carré, et tu règles la salle. D’abord un échauffement${NB}: la question est en haut, les réponses arrivent sur trois voies.`,
  method: `La méthode${NB}: j’isole $x^2$${NN}; je regarde le signe de l’autre membre${NN}; s’il est positif, j’écris les deux solutions opposées.`,
  next: YARD.next,
  places: [
    warmup,
    carre,
    opposes,
    mur,
    carnet,
    rounds('brevet', 'Le défi brevet', 'brevet'),
    rounds('fiche', 'La fiche', 'fiche'),
  ],
};
