/**
 * Lesson 1 of « Fonctions linéaires et affines » in « LE MONDE RÉGLABLE » (`tunable-world`, GAME_WORLD.md « Le monde
 * réglable »): the ROAD of places Zéro travels — ONE story (owner, 2026-12-04), « La randonnée au lac »: a hike, ON
 * FOOT from the first place to the last (no scooter on a trail). Written by hand (the compiler's `world/index.js`
 * reads `ROAD`). Every number a person says or the world shows is DATA here or in `yard.js`; `places.test.js`
 * computes each of them again.
 * ONE UNKNOWN PER PLACE (owner's rule, 2026-12-06: « all the manipulations are the same, just the subject is
 * different »): each place asks for its own unknown with its own gesture (`places.test.js › one unknown per place`).
 *   1 « La fontaine »    THE FORMULA. The tap runs into his can, the gauge counts the centilitres second after second.
 *                         He fills, reads, fills his table, then WRITES the volume f(x) = ax — one number; one launch
 *                         on another tap → 🗝 lineaire (P1).
 *   2 « Le sentier »     THE LINE. Lina says his pace; at the start the pedometer reads 0: the origin. He places a
 *                         point of the walk on the graph — the line from the origin through it is drawn — and the walk
 *                         says whether the pedometer's point falls on it; one launch → 🗝 droite (P2).
 *   3 « Les marcheurs »  THE QUOTIENT. Other walkers on the trail: each one says a duration and a distance, two chips
 *                         he carries into « a = ☐ ÷ ☐ »; he walks at the pace HIS quotient gives; one launch → 🗝
 *                         coefficient (P4).
 *   4 « Le refuge »      THE INPUT. The hut's kitchen: Inès says what a ladle weighs and that the scale starts from
 *                         zero; he models the situation in his head and announces how many ladles make a mass; one
 *                         launch → 🗝 modeliser (P3).
 *   5–7                   the yard's written answers, the brevet challenge, the fiche (the kit's rounds).
 */
import { numbersOf } from '../../../../../../common/gameworld/numberGallery';
import { FONTAINE, QUIZ, REFUGE, SENTIER, SKILLS, YARD } from './yard';

const K = { lineaire: 'lineaire', droite: 'droite', coefficient: 'coefficient', modeliser: 'modeliser' };
const NB = ' '; // before : and units
const NN = ' '; // before ? ! ;
const stepOf = (id) => YARD.steps.find((s) => s.id === id);
const cl = (n) => `$${n}$${NB}cL`;
const m = (n) => `$${n}$${NB}m`;
const g = (n) => `$${n}$${NB}g`;
const min = (n) => `$${n}$${NB}min`;

// —— the numbers of each place: DATA only ——
/** The fountain: `[a, 0]` the other taps of the one launch. */
export const SOURCE = {
  taps: [
    [12, 0],
    [25, 0],
    [18, 0],
    [35, 0],
  ],
  example: 8,
};
/** The trail: the minutes whose point he places, then the points of the one launch. */
export const MARCHE = {
  start: [[0]],
  points: [[5], [10], [8], [12]],
  once: [[13], [11], [14]],
  example: 5,
};
/** The walkers: `[a, 0]` each one's metres a minute; what each one SAYS is the pair (minutes, metres) of `CLUES`. */
export const WALKERS = {
  pool: [
    [70, 0],
    [45, 0],
    [80, 0],
  ],
  once: [
    [65, 0],
    [75, 0],
    [85, 0],
    [55, 0],
  ],
  example: [4, 280],
};
/** The minutes each walker speaks of (never 1: the coefficient is to be found, not read). */
export const CLUES = { 70: 4, 45: 6, 80: 5, 65: 6, 75: 4, 85: 6, 55: 8 };
/** The hut: masses whose ladles he finds. */
export const CREPES = {
  reverse: [[240], [360], [200]],
  once: [[440], [520], [560], [640]],
  example: 13,
};

const fontaine = {
  id: 'fontaine',
  travel: 'walk', // a hike: he leaves his scooter and walks, to the last place
  land: 'meadow',
  name: 'La fontaine',
  art: 'fontaine',
  modules: [0, 1],
  key: {
    id: K.lineaire,
    name: 'la clé de la fonction linéaire',
    rule: `une fonction linéaire${NB}: $f(x) = ax$\nun seul nombre, et il multiplie $x$\n$f(x) = ${FONTAINE.a}x$`,
  },
  bravo: `Tu as écrit le volume avec $x$${NB}: le nombre de secondes, multiplié par ce que verse le robinet en une seconde.`,
  lesson: {
    blocks: stepOf('k1').lesson.blocks,
    example: () =>
      `Le robinet de la fontaine verse ${cl(FONTAINE.a)} chaque seconde. Avec $x$ le nombre de secondes, $f(x) = ${FONTAINE.a}x$${NB}: c’est une fonction linéaire de coefficient $${FONTAINE.a}$. En $${SOURCE.example}$ secondes${NB}: $f(${SOURCE.example}) = ${FONTAINE.a} \\times ${SOURCE.example} = ${FONTAINE.a * SOURCE.example}$, soit ${cl(FONTAINE.a * SOURCE.example)}.`,
    x: SOURCE.example,
  },
  scene: {
    kind: 'meter',
    setting: 'fountain',
    span: 12,
    host: 'Lina',
    lines: [{ name: 'f', label: 'le bidon', tint: 'blue', ...FONTAINE }],
    goals: [
      {
        kind: 'try',
        need: 3,
        secret: true,
        battery: 6,
        intro: `Voici la fontaine. Pose ton bidon sous le robinet, choisis une durée, puis *Remplir ▸*${NB}: regarde bien la jauge. Essaie *trois* durées différentes.`,
        ask: () => `Avant de partir, on remplit le bidon. Ouvre le robinet, et regarde la jauge${NN}!`,
      },
      {
        kind: 'write',
        linear: true,
        secret: true,
        battery: 5,
        intro: `Ton tableau en dit assez. Écris le volume $f(x)$ versé en $x$ secondes${NB}: règle le nombre, puis *Tester ▸*. La fontaine compare ta formule à la jauge, seconde après seconde.`,
        ask: () => `Alors, comment calcules-tu le volume, sans attendre que ça coule${NN}?`,
      },
      {
        kind: 'write',
        linear: true,
        once: true,
        pool: SOURCE.taps,
        intro: `Un autre robinet${NB}: *un seul essai*. Écoute Lina et écris la fonction du premier coup.`,
        ask: ([a]) => `Ce robinet-ci verse ${cl(a)} chaque seconde. Écris le volume versé en $x$ secondes.`,
        evidence: ([a]) => numbersOf(K.lineaire, [a]),
      },
    ],
  },
};

const sentier = {
  id: 'sentier',
  travel: 'walk',
  land: 'meadow',
  name: 'Le sentier',
  art: 'sentier',
  module: 2,
  key: {
    id: K.droite,
    name: 'la clé de la droite',
    rule: `sa représentation${NB}: une droite qui passe par l’origine\nun autre point suffit${NB}: $(x\\,; ax)$\n$d(x) = ${SENTIER.a}x$`,
  },
  bravo: `Au départ, $0$ minute et $0$ mètre${NB}: la droite part de l’origine. Un seul autre point la fixe.`,
  lesson: {
    blocks: stepOf('k2').lesson.blocks,
    example: () =>
      `Sur le sentier, tu avances de ${m(SENTIER.a)} chaque minute${NB}: $d(x) = ${SENTIER.a}x$. Au départ, $d(0) = 0$${NB}: l’origine. Au bout de ${min(MARCHE.example)}, $d(${MARCHE.example}) = ${SENTIER.a} \\times ${MARCHE.example} = ${SENTIER.a * MARCHE.example}$${NB}: le point $(${MARCHE.example}\\,;${SENTIER.a * MARCHE.example})$. La droite qui passe par ces deux points représente $d$.`,
    x: MARCHE.example,
  },
  scene: {
    kind: 'meter',
    setting: 'trail',
    span: 15,
    host: 'Lina',
    lines: [{ name: 'd', label: 'ta marche', tint: 'green', ...SENTIER }],
    goals: [
      {
        kind: 'price',
        draw: true,
        pool: MARCHE.start,
        battery: 3,
        intro: `Le sentier du lac. Tu avances de ${m(SENTIER.a)} chaque minute, toujours du même pas${NB}: ta distance est $d(x) = ${SENTIER.a}x$. Avant le premier pas, qu’affiche le podomètre au bout de $0$ minute${NN}? Place ce point sur le graphique, puis *Marcher ▸*.`,
        ask: () =>
          `Tu avances de ${m(SENTIER.a)} chaque minute. Tu n’as pas encore bougé${NB}: qu’affiche ton podomètre${NN}?`,
      },
      {
        kind: 'price',
        draw: true,
        pool: MARCHE.points,
        need: 2,
        battery: 4,
        intro: `Le point de départ est l’origine. Annonce maintenant la distance pour la durée demandée${NB}: ton point se pose, et la droite qui part de l’origine passe par lui. *Marcher ▸* te dira si le podomètre tombe dessus.`,
        again: `Une autre durée. Où poses-tu le point${NN}?`,
        ask: ([x]) => `On marche ${min(x)}. Où sera le point sur le graphique${NN}?`,
      },
      {
        kind: 'price',
        draw: true,
        once: true,
        pool: MARCHE.once,
        intro: `Le dernier point${NB}: *un seul essai*. Pose-le au bon endroit du premier coup.`,
        ask: ([x]) => `On marche ${min(x)} sans s’arrêter. Où sera le point${NN}?`,
        evidence: ([x]) => numbersOf(K.droite, [SENTIER.a * x]),
      },
    ],
  },
};

/** What a walker says: a duration and a distance — `{x}` and `{y}` are the chips the scene puts in the bubble. */
const said = () => `en {x}${NB}min, je parcours {y}${NB}m`;
/** The duration a walker speaks of. */
const clueOf = ([a]) => CLUES[a];
const marcheurs = {
  id: 'marcheurs',
  travel: 'walk',
  land: 'meadow',
  name: 'Les marcheurs',
  art: 'marcheurs',
  module: 3,
  key: {
    id: K.coefficient,
    name: 'la clé du coefficient',
    rule: `un nombre et son image suffisent\n$a = f(x) \\div x$\n$${WALKERS.example[1]} \\div ${WALKERS.example[0]} = ${WALKERS.example[1] / WALKERS.example[0]}$`,
  },
  bravo: `L’image divisée par le nombre${NB}: tu retrouves ce que chaque marcheur parcourt en une minute.`,
  lesson: {
    blocks: stepOf('k3').lesson.blocks,
    example: () =>
      `Une marcheuse dit${NB}: «${NB}en ${min(WALKERS.example[0])}, je parcours ${m(WALKERS.example[1])}${NB}». Sa distance est une fonction linéaire de la durée${NB}: $d(${WALKERS.example[0]}) = ${WALKERS.example[1]}$. Son coefficient est $${WALKERS.example[1]} \\div ${WALKERS.example[0]} = ${WALKERS.example[1] / WALKERS.example[0]}$, donc $d(x) = ${WALKERS.example[1] / WALKERS.example[0]}x$.`,
    x: WALKERS.example[0],
  },
  scene: {
    kind: 'meter',
    setting: 'trail',
    span: 15,
    host: 'Un marcheur',
    lines: [{ name: 'd', label: 'le marcheur', tint: 'rose', ...SENTIER }],
    goals: [
      {
        kind: 'ratio',
        pool: WALKERS.pool,
        at: clueOf,
        need: 2,
        battery: 4,
        intro: `D’autres marcheurs sur le sentier, chacun à son pas. Celui-ci te dit deux nombres${NB}: porte-les dans ton calcul $a = \\square \\div \\square$ (ou ← →), puis *Marcher ▸*${NB}: tu marches à ce pas pendant sa durée.`,
        again: `Un autre marcheur, un autre pas. Quel calcul donne son pas${NN}?`,
        ask: () => `Bonjour${NN}! Moi, ${said()}. Je marche toujours du même pas.`,
      },
      {
        kind: 'ratio',
        once: true,
        pool: WALKERS.once,
        at: clueOf,
        intro: `La dernière marcheuse${NB}: *un seul essai*. Un nombre et son image${NB}: trouve le calcul de son pas du premier coup.`,
        ask: () => `Moi, ${said()}, et je ne ralentis jamais. Quel est mon pas${NN}?`,
        evidence: ([a]) => numbersOf(K.coefficient, [a]),
      },
    ],
  },
};

const refuge = {
  id: 'refuge',
  travel: 'walk', // he walks in
  land: 'meadow',
  name: 'Le refuge',
  art: 'refuge',
  module: 4,
  key: {
    id: K.modeliser,
    name: 'la clé de la proportionnalité',
    rule: `une situation de proportionnalité${NB}: $f(x) = ax$\npour 1 unité${NB}: $a$\n$m(x) = ${REFUGE.a}x$`,
  },
  bravo: `Chaque louche ajoute ${g(REFUGE.a)}, et sans louche la balance affiche $0$${NB}: la masse de farine est proportionnelle au nombre de louches.`,
  lesson: {
    blocks: stepOf('k4').lesson.blocks,
    example: () =>
      `Au refuge, une louche de farine pèse ${g(REFUGE.a)} et la balance part de $0$${NB}: la masse est proportionnelle au nombre de louches, $m(x) = ${REFUGE.a}x$. Pour ${g(REFUGE.a * CREPES.example)} de farine, on résout $${REFUGE.a}x = ${REFUGE.a * CREPES.example}$${NB}: $x = ${CREPES.example}$ louches.`,
    x: CREPES.example,
  },
  scene: {
    kind: 'meter',
    setting: 'kitchen',
    span: 16,
    host: 'Inès',
    lines: [{ name: 'm', label: 'la balance', tint: 'rose', ...REFUGE }],
    goals: [
      {
        kind: 'reverse',
        pool: CREPES.reverse,
        secret: true, // the situation is said, never its formula: modelling it is his
        need: 2,
        battery: 4,
        intro: `Te voilà au refuge. Inès prépare la pâte à crêpes${NB}: le bol est sur la balance, remise à zéro. La recette donne la masse de farine. Combien de louches faut-il verser${NN}? Annonce-le, puis *Verser ▸*.`,
        again: `Une autre recette. Combien de louches${NN}?`,
        ask: ([y]) =>
          `Chaque louche pèse ${g(REFUGE.a)}, et la balance part de zéro. Il me faut ${g(y)} de farine${NB}: combien de louches${NN}?`,
      },
      {
        kind: 'reverse',
        once: true,
        pool: CREPES.once,
        secret: true,
        intro: `Les crêpes de tout le refuge${NB}: *un seul essai*. Une masse plus grande${NB}: calcule.`,
        ask: ([y]) =>
          `Pour tout le refuge, il faut ${g(y)} de farine. Une louche pèse toujours ${g(REFUGE.a)}${NB}: combien de louches${NN}?`,
        evidence: ([y]) => numbersOf(K.modeliser, [y / REFUGE.a]),
      },
    ],
  },
};

/** « L’échauffement » — the prerequisite test, a ride on three lanes (`tunable/warmup`): the yard's questions and skills. */
const warmup = {
  id: 'echauffement',
  name: 'L’échauffement',
  art: 'warmup',
  bravo: 'Tu es prêt. La fontaine est au bout de l’allée.',
  scene: { kind: 'warmup', items: QUIZ, skills: SKILLS },
};

/** The kit's rounds of the yard's last steps, unchanged: the written answers, the brevet challenge, the fiche. */
const rounds = (id, name, art) => {
  const s = stepOf(id);
  return {
    id,
    name,
    art,
    travel: 'walk',
    land: 'meadow',
    module: s.module,
    text: s.text,
    bravo: s.bravo,
    rounds: s.rounds,
  };
};

export const ROAD = {
  title: YARD.title,
  world: 'La randonnée au lac',
  hello: `Aujourd’hui, on marche jusqu’au lac. D’abord un échauffement${NB}: la question est en haut, les réponses arrivent sur trois voies.`,
  method: YARD.method,
  places: [
    warmup,
    fontaine,
    sentier,
    marcheurs,
    refuge,
    rounds('carnet', 'Le carnet', 'carnet'),
    rounds('brevet', 'Le défi brevet', 'brevet'),
    rounds('fiche', 'La fiche', 'fiche'),
  ],
};
