/**
 * Lesson 2 of « Fonctions linéaires et affines » in « LE MONDE RÉGLABLE » (`tunable-world`, GAME_WORLD.md « Le monde
 * réglable »): the ROAD of places Zéro travels — ONE story (owner, 2026-12-04), « La tour panoramique »: the lifts of
 * a tower, from one to the next ON FOOT. Written by hand (the compiler's `world/index.js` reads `ROAD`). Every number
 * a person says or the world shows is DATA here or in `yard.js`; `places.test.js` computes each of them again.
 * ONE UNKNOWN PER PLACE (owner's rule, 2026-12-06: « all the manipulations are the same, just the subject is
 * different »): each place asks for its own unknown with its own gesture (`places.test.js › one unknown per place`).
 *   1 « L’ascenseur de verre »  THE FORMULA. The lift leaves a footbridge and climbs; its altimeter counts the metres
 *                                above the ground, second after second. He rides, reads, fills his table, then WRITES
 *                                the height h(x) = ax + b — two numbers; one launch on another lift → 🗝 affine (P1).
 *   2 « Le panoramique »        THE LINE. The keeper SAYS its formula; he places the point of its start on the graph —
 *                                it is on the axis of ordinates, not at the origin —, then other points: the line from
 *                                the start through his point is drawn; one launch → 🗝 droite (P2).
 *   3 « Le parking »            THE SIGNS. Cabins that start under the ground or above it, that go up or down: the
 *                                keeper shows the LINE of a cabin, he announces where it starts and which way it goes,
 *                                the cabin runs; one launch → 🗝 signes (P3).
 *   4 « La cabine mystère »     THE EXPRESSION BY CALCULATION. Nobody saw it leave: the keeper says two readings, four
 *                                chips he carries into « a = (☐ − ☐) ÷ (☐ − ☐) »; the cabin runs at HIS pace from the
 *                                first reading to the second; then he TYPES b, the cabin starts from HIS b; one launch
 *                                asks both → 🗝 calcul (P4).
 *   5–7                          the yard's written answers, the brevet challenge, the fiche (the kit's rounds).
 */
import { numbersOf } from '../../../../../../common/gameworld/numberGallery';
import { ASCENSEUR, MESURES, PANORAMIQUE, QUIZ, SKILLS, YARD } from './yard';

const K = { affine: 'affine', droite: 'droite', signes: 'signes', calcul: 'calcul' };
const NB = ' '; // before : and units
const NN = ' '; // before ? ! ;
const stepOf = (id) => YARD.steps.find((s) => s.id === id);
const m = (n) => `$${n}$${NB}m`;
const s = (n) => `$${n}$${NB}s`;
const at = ({ a, b }, x) => a * x + b;

// —— the numbers of each place: DATA only ——
/** The glass lift: `[a, b]` the other lifts of the one launch. */
export const VERRE = {
  lifts: [
    [4, 8],
    [2, 15],
    [5, 6],
    [3, 20],
  ],
  example: 5,
};
/** The panoramic lift: its start, the seconds whose point he places, the points of the one launch. */
export const FACADE = {
  start: [[0]],
  points: [[5], [10], [8], [4]],
  once: [[9], [7], [2]],
  example: 5,
};
/** The car park: `[a, b]` the cabins whose line he reads — under or above the ground, up or down. */
export const PARKING = {
  pool: [
    [3, -9],
    [-2, 20],
    [-3, -6],
    [4, 10],
  ],
  once: [
    [-4, 30],
    [2, -8],
    [5, 15],
    [-1, -5],
  ],
};
/** The mystery cabins `[a, b]`, and the two seconds the keeper read each one at (never 0: b is to be found). */
export const MYSTERE = {
  pool: [
    [3, 8],
    [2, 11],
    [4, 5],
  ],
  once: [
    [5, 7],
    [3, 14],
    [2, 9],
    [4, 13],
  ],
};
export const TIMES = {
  '3,8': [2, 5],
  '2,11': [1, 5],
  '4,5': [1, 3],
  '5,7': [1, 3],
  '3,14': [2, 6],
  '2,9': [3, 7],
  '4,13': [2, 5],
};

const ascenseur = {
  id: 'ascenseur',
  travel: 'walk', // a city tower: he walks from one lift to the next
  name: 'L’ascenseur de verre',
  art: 'ascenseur',
  modules: [0, 1],
  key: {
    id: K.affine,
    name: 'la clé de la fonction affine',
    rule: `une fonction affine${NB}: $f(x) = ax + b$\n$a$ multiplie $x$, $b$ s’ajoute\n$h(x) = ${ASCENSEUR.a}x + ${ASCENSEUR.b}$`,
  },
  bravo: `Tu as écrit la hauteur avec $x$${NB}: ce que chaque seconde ajoute multiplie $x$, la hauteur de départ s’ajoute.`,
  lesson: {
    blocks: stepOf('k1').lesson.blocks,
    example: () =>
      `L’ascenseur de verre part d’une passerelle à ${m(ASCENSEUR.b)} du sol et monte de ${m(ASCENSEUR.a)} chaque seconde. Avec $x$ le nombre de secondes, $h(x) = ${ASCENSEUR.a}x + ${ASCENSEUR.b}$${NB}: c’est une fonction affine, avec $a = ${ASCENSEUR.a}$ et $b = ${ASCENSEUR.b}$. En $${VERRE.example}$ secondes${NB}: $h(${VERRE.example}) = ${ASCENSEUR.a} \\times ${VERRE.example} + ${ASCENSEUR.b} = ${at(ASCENSEUR, VERRE.example)}$, soit ${m(at(ASCENSEUR, VERRE.example))}.`,
    x: VERRE.example,
  },
  scene: {
    kind: 'meter',
    setting: 'lift',
    span: 12,
    lines: [{ name: 'h', label: 'l’ascenseur de verre', tint: 'blue', ...ASCENSEUR }],
    goals: [
      {
        kind: 'try',
        need: 3,
        secret: true,
        battery: 6,
        intro: `Voici l’ascenseur de verre. Il part de la passerelle. Choisis une durée, puis *Démarrer ▸*${NB}: regarde bien l’altimètre. Essaie *trois* durées différentes.`,
        ask: () => `Monte dans la cabine${NN}! L’altimètre affiche ta hauteur au-dessus du sol.`,
      },
      {
        kind: 'write',
        secret: true,
        battery: 5,
        intro: `Ton tableau en dit assez. Écris la hauteur $h(x)$ au bout de $x$ secondes${NB}: règle les deux nombres, puis *Tester ▸*. La tour compare ta formule à l’altimètre, seconde après seconde.`,
        ask: () => `Alors, comment calcules-tu la hauteur, sans attendre que la cabine monte${NN}?`,
      },
      {
        kind: 'write',
        once: true,
        pool: VERRE.lifts,
        intro: `Un autre ascenseur${NB}: *un seul essai*. Écoute le gardien et écris la fonction du premier coup.`,
        ask: ([a, b]) =>
          `Cet ascenseur-ci part d’un palier à ${m(b)} du sol et monte de ${m(a)} chaque seconde. Écris sa hauteur au bout de $x$ secondes.`,
        evidence: ([a, b]) => numbersOf(K.affine, [a, b]),
      },
    ],
  },
};

const panoramique = {
  id: 'panoramique',
  travel: 'walk',
  name: 'Le panoramique',
  art: 'panoramique',
  module: 2,
  key: {
    id: K.droite,
    name: 'la clé de la droite',
    rule: `sa représentation${NB}: une droite\ndeux points suffisent pour la tracer\n$h(x) = ${PANORAMIQUE.a}x + ${PANORAMIQUE.b}$`,
  },
  bravo: `Au départ, $0$ seconde et $${PANORAMIQUE.b}$ mètres${NB}: la droite coupe l’axe des ordonnées en $${PANORAMIQUE.b}$. Un second point la fixe.`,
  lesson: {
    blocks: stepOf('k2').lesson.blocks,
    example: () =>
      `Le panoramique part de ${m(PANORAMIQUE.b)} et monte de ${m(PANORAMIQUE.a)} chaque seconde${NB}: $h(x) = ${PANORAMIQUE.a}x + ${PANORAMIQUE.b}$. Au départ, $h(0) = ${PANORAMIQUE.b}$${NB}: le point $(0\\,;${PANORAMIQUE.b})$, sur l’axe des ordonnées. Au bout de ${s(FACADE.example)}, $h(${FACADE.example}) = ${PANORAMIQUE.a} \\times ${FACADE.example} + ${PANORAMIQUE.b} = ${at(PANORAMIQUE, FACADE.example)}$${NB}: le point $(${FACADE.example}\\,;${at(PANORAMIQUE, FACADE.example)})$. La droite qui passe par ces deux points représente $h$.`,
    x: FACADE.example,
  },
  scene: {
    kind: 'meter',
    setting: 'lift',
    span: 10,
    lines: [{ name: 'h', label: 'le panoramique', tint: 'green', ...PANORAMIQUE }],
    goals: [
      {
        kind: 'price',
        draw: true,
        pool: FACADE.start,
        battery: 3,
        intro: `Le panoramique monte le long de la façade. Le gardien te dit sa fonction${NB}: $h(x) = ${PANORAMIQUE.a}x + ${PANORAMIQUE.b}$. Avant le départ, qu’affiche l’altimètre au bout de $0$ seconde${NN}? Place ce point sur le graphique, puis *Démarrer ▸*.`,
        ask: () =>
          `Celui-ci part d’un palier à ${m(PANORAMIQUE.b)} et monte de ${m(PANORAMIQUE.a)} chaque seconde. La cabine n’a pas encore bougé${NB}: qu’affiche l’altimètre${NN}?`,
      },
      {
        kind: 'price',
        draw: true,
        pool: FACADE.points,
        need: 2,
        battery: 4,
        intro: `Le point de départ n’est pas l’origine${NB}: il est plus haut, sur l’axe des ordonnées. Annonce maintenant la hauteur pour la durée demandée${NB}: ton point se pose, et la droite part du point de départ et passe par ton point. *Démarrer ▸* te dira si l’altimètre tombe dessus.`,
        again: `Une autre durée. Où poses-tu le point${NN}?`,
        ask: ([x]) => `La cabine monte ${s(x)}. Où sera le point sur le graphique${NN}?`,
      },
      {
        kind: 'price',
        draw: true,
        once: true,
        pool: FACADE.once,
        intro: `Le dernier point${NB}: *un seul essai*. Pose-le au bon endroit du premier coup.`,
        ask: ([x]) => `La cabine monte ${s(x)} sans s’arrêter. Où sera le point${NN}?`,
        evidence: ([x]) => numbersOf(K.droite, [at(PANORAMIQUE, x)]),
      },
    ],
  },
};

const signOf = (v) => (v > 0 ? 1 : 2);
const parking = {
  id: 'parking',
  travel: 'walk',
  name: 'Le parking',
  art: 'souterrain',
  module: 3,
  key: {
    id: K.signes,
    name: 'la clé des signes',
    rule: `$a > 0$${NB}: la droite monte\n$a < 0$${NB}: la droite descend\n$b$${NB}: là où elle coupe l’axe des ordonnées`,
  },
  bravo: `Le sens de la droite donne le signe de $a$${NN}; l’endroit où elle coupe l’axe des ordonnées donne celui de $b$.`,
  lesson: {
    blocks: stepOf('k3').lesson.blocks,
    example: () =>
      `Une cabine part de ${m(9)} sous le sol et monte${NB}: sur sa droite, $b < 0$ et $a > 0$, comme $f(x) = 3x - 9$. Une autre part de ${m(20)} au-dessus du sol et descend${NB}: $b > 0$ et $a < 0$, comme $g(x) = -2x + 20$.`,
    x: 0,
  },
  scene: {
    kind: 'meter',
    setting: 'lift',
    span: 10,
    lines: [{ name: 'h', label: 'la cabine', tint: 'rose', a: 3, b: 12 }],
    goals: [
      {
        kind: 'signs',
        pool: PARKING.pool,
        need: 3,
        until: 6,
        battery: 5,
        intro: `Les cabines du parking. Sur le graphique, le gardien te montre la droite d’une cabine. Annonce d’où elle part et si elle monte ou descend, puis *Démarrer ▸*${NB}: la cabine part, et tu vois si tu avais lu juste.`,
        again: `Une autre cabine, une autre droite. Que lis-tu${NN}?`,
        ask: () => `Voici la droite de cette cabine. D’où part-elle, et dans quel sens va-t-elle${NN}?`,
      },
      {
        kind: 'signs',
        once: true,
        pool: PARKING.once,
        until: 6,
        intro: `La dernière cabine${NB}: *un seul essai*. Lis sa droite du premier coup.`,
        ask: () => `Une dernière droite. D’où part la cabine, et où va-t-elle${NN}?`,
        evidence: ([a, b]) => numbersOf(K.signes, [signOf(a), signOf(b)]),
      },
    ],
  },
};

/** The two seconds the keeper read a cabin at. */
const readAt = ([a, b]) => TIMES[`${a},${b}`];
/** The keeper's two readings — `{x1}` `{y1}` `{x2}` `{y2}` are the chips the scene puts in the bubble. */
const said = () => `au bout de {x1}${NB}s, {y1}${NB}m${NN}; au bout de {x2}${NB}s, {y2}${NB}m`;
const M_A = (MESURES.y2 - MESURES.y1) / (MESURES.x2 - MESURES.x1);
const M_B = MESURES.y1 - M_A * MESURES.x1;
const mystere = {
  id: 'mystere',
  travel: 'walk',
  name: 'La cabine mystère',
  art: 'mystere',
  module: 4,
  key: {
    id: K.calcul,
    name: 'la clé des deux images',
    rule: `deux nombres et leurs images suffisent\nd’abord $a$, par les différences${NN}; ensuite $b$\n$a = \\dfrac{${MESURES.y2} - ${MESURES.y1}}{${MESURES.x2} - ${MESURES.x1}} = ${M_A}$`,
  },
  bravo: `La différence des hauteurs divisée par la différence des durées${NB}: voilà $a$. Une mesure donne ensuite $b$.`,
  lesson: {
    blocks: stepOf('k4').lesson.blocks,
    example: () =>
      `Le gardien a noté${NB}: au bout de ${s(MESURES.x1)}, ${m(MESURES.y1)}${NN}; au bout de ${s(MESURES.x2)}, ${m(MESURES.y2)}. En $${MESURES.x2 - MESURES.x1}$ secondes, la cabine a monté de $${MESURES.y2 - MESURES.y1}$ m${NB}: $a = \\dfrac{${MESURES.y2} - ${MESURES.y1}}{${MESURES.x2} - ${MESURES.x1}} = ${M_A}$. Puis $b = ${MESURES.y1} - ${M_A} \\times ${MESURES.x1} = ${M_B}$${NB}: $h(x) = ${M_A}x + ${M_B}$.`,
    x: MESURES.x1,
  },
  scene: {
    kind: 'meter',
    setting: 'lift',
    span: 10,
    lines: [{ name: 'h', label: 'la cabine mystère', tint: 'rose', a: M_A, b: M_B }],
    goals: [
      {
        kind: 'ratio',
        pairs: 2,
        secret: true,
        pool: MYSTERE.pool,
        at: readAt,
        need: 2,
        battery: 6, // two launches a cabin: its pace, then its start
        intro: `La cabine mystère${NB}: personne ne l’a vue partir. Le gardien a noté deux mesures. Porte leurs nombres dans ton calcul $a = (\\square - \\square) \\div (\\square - \\square)$ (ou ← → ↑ ↓), puis *Démarrer ▸*${NB}: la cabine part de la première mesure, à ton rythme.`,
        then: `Ton rythme est le bon. D’où la cabine est-elle partie, au bout de $0$ seconde${NN}? Tape $b$, puis *Démarrer ▸*${NB}: elle repart de ta hauteur.`,
        again: `Une autre cabine, deux autres mesures. Quel calcul donne son rythme${NN}?`,
        ask: () => `J’ai noté deux mesures${NB}: ${said()}. Elle monte toujours à la même vitesse.`,
      },
      {
        kind: 'ratio',
        pairs: 2,
        secret: true,
        once: true,
        pool: MYSTERE.once,
        at: readAt,
        intro: `La dernière cabine${NB}: *un seul essai*. Deux mesures${NB}: pose le calcul de $a$ et tape $b$, du premier coup.`,
        ask: () => `Deux mesures encore${NB}: ${said()}. D’où est-elle partie, et à quel rythme${NN}?`,
        evidence: ([a, b]) => numbersOf(K.calcul, [a, b]),
      },
    ],
  },
};

/** « L’échauffement » — the prerequisite test, a ride on three lanes (`tunable/warmup`): the yard's questions and skills. */
const warmup = {
  id: 'echauffement',
  name: 'L’échauffement',
  art: 'warmup',
  bravo: 'Tu es prêt. La tour est au bout de l’avenue.',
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
  world: 'La tour panoramique',
  hello: `Aujourd’hui, on monte en haut de la tour panoramique. D’abord un échauffement${NB}: la question est en haut, les réponses arrivent sur trois voies.`,
  method: YARD.method,
  places: [
    warmup,
    ascenseur,
    panoramique,
    parking,
    mystere,
    rounds('carnet', 'Le carnet', 'carnet'),
    rounds('brevet', 'Le défi brevet', 'brevet'),
    rounds('fiche', 'La fiche', 'fiche'),
  ],
};
