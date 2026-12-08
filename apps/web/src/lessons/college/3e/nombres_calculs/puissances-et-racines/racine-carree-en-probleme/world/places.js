/**
 * Lesson 3 of « Puissances et racine carrée » in « LE MONDE RÉGLABLE » (`tunable-world`, GAME_WORLD.md « Le monde
 * réglable »): the ROAD of places Zéro travels — the chapter's story, « Le labo de sciences »: the club builds its
 * stand for the open day, and in the workshop every length is known by its SQUARE. Written by hand (the compiler's
 * `world/index.js` reads `ROAD`). Every panel, every wire is DATA here (`root.js` computes and refuses);
 * `places.test.js` computes each answer again. The climb of « Le Grand Zoom » stays playable at `?monde=zoom`.
 *   1 « Le panneau carré »   a square panel of known area: its side between two whole numbers that follow each
 *                             other (his two squares are drawn around the panel), then to the tenth with the
 *                             calculator; one launch → 🗝 cote (P1).
 *   2 « Le hauban »          a guy-wire from the mast of the weather station: the square of its length — the sum
 *                             of two squares —, then its length; the calculator shows the root of HIS square; one
 *                             launch → 🗝 pythagore (P2).
 *   3 « La commande »        an order: he chooses the form the question asks for — exact, to the unit, to the
 *                             tenth, to the hundredth —, then gives the number; one launch → 🗝 precision (P3).
 *   4–6                       the yard's written answers, the brevet challenge, the fiche (the kit's rounds).
 */
import { numbersOf, written } from '../../../../../../common/gameworld/grandZoom';
import {
  answerOf,
  calcTex,
  decTex,
  isqrt,
  radOf,
  roundedOf,
} from '../../../../../../common/gameworld/tunable/root/root';
import { QUIZ, SKILLS, WRITTEN, YARD } from './yard';

const K = { cote: 'cote', pythagore: 'pythagore', precision: 'precision' };
const NB = ' '; // before : and units, inside « »
const NN = ' '; // before ? ! ;
const stepOf = (id) => YARD.steps.find((s) => s.id === id);
const M = (s) => `$${s}$`;
const HOST = 'Inès, du club sciences';
/** The claim of a one-launch answer: the numbers `root.js › answerOf` gives for that goal. */
const claim = (key, kind) => (n) => numbersOf(key, answerOf({ kind }, n));

// —— the workshop's pieces: DATA only ——
const panel = (area, text) => ({ area, unit: 'm', text });
const wire = (dx, dy, text) => ({ dx, dy, unit: 'm', text });
/** The square panels: an area, in m². */
export const PANNEAUX = {
  frame: [
    panel(30, 'Le fond du stand est une toile carrée de'),
    panel(12, 'Le tapis des expériences est un carré de'),
    panel(55, 'La bâche du stand est un carré de'),
    panel(20, 'Le panneau des planètes est un carré de'),
  ],
  side: [
    panel(12, 'Le tapis des expériences est un carré de'),
    panel(55, 'La bâche du stand est un carré de'),
    panel(30, 'Le fond du stand est une toile carrée de'),
  ],
  once: [
    panel(70, 'L’estrade des démonstrations est un carré de'),
    panel(40, 'Le plancher du stand est un carré de'),
    panel(85, 'L’enclos des fusées à eau est un carré de'),
    panel(18, 'L’écran de projection est un carré de'),
  ],
};
/** The guy-wires: how far from the mast's foot the wire is anchored (`dx`), how high it is tied (`dy`), in m. */
export const HAUBANS = {
  hyp: [
    wire(4, 2, 'Le mât de la station météo'),
    wire(5, 3, 'Le mât de l’antenne radio'),
    wire(6, 5, 'Le mât du drapeau du club'),
  ],
  once: [
    wire(3, 1, 'Le piquet de la manche à air'),
    wire(5, 2, 'Le mât de la girouette'),
    wire(6, 3, 'Le mât du projecteur'),
    wire(7, 2, 'Le mât de la banderole'),
  ],
};
const order = (shape, ask, want, text) => ({ ...shape, unit: 'm', ask, want, text });
/** The orders: the same lengths, in the form each one asks for. */
export const COMMANDES = {
  order: [
    order(
      { dx: 3, dy: 2 },
      'exact',
      'la valeur exacte',
      `Sur le plan du stand, la prof de techno veut la longueur $x$ d’un hauban, en mètres${NB}: elle demande la valeur exacte.`,
    ),
    order(
      { area: 50 },
      'unit',
      'en mètres entiers',
      `Le vendeur de clôture demande le côté $x$ d’un enclos carré, en mètres entiers.`,
    ),
    order(
      { dx: 6, dy: 2 },
      'hundredth',
      'au centimètre près',
      `Le menuisier coupe une rampe de longueur $x$, en mètres${NB}: il la veut au centimètre près.`,
    ),
    order(
      { area: 28 },
      'tenth',
      'au dixième de mètre près',
      `Pour la moquette du stand, un carré de côté $x$${NB}: le magasin demande $x$ au dixième de mètre près.`,
    ),
  ],
  once: [
    order(
      { area: 75 },
      'hundredth',
      'au centimètre près',
      `Le vitrier découpe une plaque carrée de côté $x$, en mètres${NB}: il la veut au centimètre près.`,
    ),
    order(
      { dx: 5, dy: 4 },
      'unit',
      'en mètres entiers',
      `La corde d’un hauban de longueur $x$ se vend en mètres entiers.`,
    ),
    order(
      { area: 34 },
      'tenth',
      'au dixième de mètre près',
      `Pour le cadre d’une affiche carrée de côté $x$, l’imprimeur demande $x$ au dixième de mètre près.`,
    ),
    order(
      { dx: 5, dy: 1 },
      'exact',
      'la valeur exacte',
      `Sur sa copie, Inès écrit la longueur $x$ d’un câble, en mètres${NB}: le professeur demande la valeur exacte.`,
    ),
  ],
};

const square = (n) => `${n.text} ${M(String(n.area))}${NB}m².`;
const mast = (n) =>
  `${n.text}${NB}: son hauban est attaché à ${M(String(n.dy))}${NB}m de haut et ancré au sol à ${M(String(n.dx))}${NB}m du pied.`;
const given = (n) =>
  n.area !== undefined
    ? `L’aire du carré est ${M(String(n.area))}${NB}m².`
    : `Elle a calculé ${M(`x^{2} = ${radOf(n)}`)}.`;
const tenth = (r) => decTex(roundedOf(r, 1), 1);
const [P1] = PANNEAUX.frame;
const [H1] = HAUBANS.hyp;
const R3 = radOf(COMMANDES.order[2]);

const panneau = {
  id: 'panneau',
  travel: 'walk', // indoors: he walks from the lab to the club's workshop
  name: 'Le panneau carré',
  art: 'panneaucarre',
  module: 1,
  key: stepOf('k1').key,
  bravo: `Aucun nombre à virgule n’a pour carré ${M(String(P1.area))}${NB}: la valeur exacte du côté s’écrit ${M(`\\sqrt{${P1.area}}`)}, et ${M(tenth(P1.area))} en est une valeur approchée.`,
  lesson: {
    blocks: stepOf('k1').lesson.blocks,
    example: () =>
      `${square(P1)} ${M(`${isqrt(P1.area)}^{2} = ${isqrt(P1.area) ** 2}`)} et ${M(`${isqrt(P1.area) + 1}^{2} = ${(isqrt(P1.area) + 1) ** 2}`)}, donc ${M(`${isqrt(P1.area)} < \\sqrt{${P1.area}} < ${isqrt(P1.area) + 1}`)}${NN}; la calculatrice affiche ${M(`\\sqrt{${P1.area}} = ${calcTex(P1.area)}`)}, soit ${M(tenth(P1.area))}${NB}m au dixième près.`,
    x: 0,
  },
  scene: {
    kind: 'root',
    host: HOST,
    goals: [
      {
        kind: 'frame',
        pool: PANNEAUX.frame,
        need: 2,
        battery: 4,
        intro: `Le club monte son stand, et tout y est *carré*. On connaît l’aire d’un carré${NB}: son côté est *le nombre dont le carré est l’aire*. Donne le plus petit des deux entiers qui l’encadrent, puis *Encadrer ▸*${NB}: tes deux carrés se dessinent autour du panneau.`,
        again: `Un autre carré. Entre quels entiers est son côté${NN}?`,
        ask: (n) => `${square(n)} Son côté, en mètres, est entre deux entiers qui se suivent${NB}: lesquels${NN}?`,
      },
      {
        kind: 'side',
        pool: PANNEAUX.side,
        need: 2,
        battery: 4,
        intro: `Maintenant la calculatrice est sur la table${NB}: elle affiche la racine carrée. La valeur exacte du côté s’écrit avec le symbole${NN}; donne sa valeur *au dixième près* — la plus proche —, puis *Vérifier ▸*.`,
        again: `Un autre carré. Son côté, au dixième près${NN}?`,
        ask: (n) => `${square(n)} Donne son côté au dixième de mètre près.`,
      },
      {
        kind: 'side',
        once: true,
        pool: PANNEAUX.once,
        intro: `Le dernier carré de l’atelier${NB}: *un seul essai*. Regarde bien le chiffre des centièmes.`,
        ask: (n) => `${square(n)} Son côté, au dixième de mètre près${NN}?`,
        evidence: claim(K.cote, 'side'),
      },
    ],
  },
};

const hauban = {
  id: 'hauban',
  travel: 'walk',
  name: 'Le hauban',
  art: 'hauban',
  module: 2,
  key: stepOf('k2').key,
  bravo: `Pythagore donne le carré de la longueur${NB}: ${M(`x^{2} = ${H1.dx ** 2} + ${H1.dy ** 2} = ${radOf(H1)}`)}. La racine carrée donne la longueur${NB}: ${M(`x = \\sqrt{${radOf(H1)}}`)}.`,
  lesson: {
    blocks: stepOf('k2').lesson.blocks,
    example: () =>
      `${mast(H1)} ${M(`x^{2} = ${H1.dx}^{2} + ${H1.dy}^{2} = ${radOf(H1)}`)}, donc ${M(`x = \\sqrt{${radOf(H1)}} \\approx ${tenth(radOf(H1))}`)}${NB}m.`,
    x: 0,
  },
  scene: {
    kind: 'root',
    host: HOST,
    goals: [
      {
        kind: 'hyp',
        pool: HAUBANS.hyp,
        need: 2,
        battery: 5,
        intro: `Dehors, le club dresse ses mâts, et chaque mât est tenu par un *hauban*${NB}: un câble tendu jusqu’au sol. Le mât, le sol et le câble forment un triangle rectangle. Donne d’abord le *carré* de la longueur du câble${NB}: la calculatrice affichera sa racine. Puis la longueur au dixième près, et *Calculer ▸*.`,
        again: `Un autre mât. Le carré de la longueur d’abord, puis la longueur.`,
        ask: (n) => `${mast(n)} Calcule ${M('x^{2}')}, puis la longueur ${M('x')} du hauban au dixième de mètre près.`,
      },
      {
        kind: 'hyp',
        once: true,
        pool: HAUBANS.once,
        intro: `Le dernier hauban${NB}: *un seul essai*. Les carrés d’abord, la racine ensuite.`,
        ask: (n) => `${mast(n)} ${M('x^{2}')}, puis ${M('x')} au dixième de mètre près${NN}?`,
        evidence: claim(K.pythagore, 'hyp'),
      },
    ],
  },
};

const commande = {
  id: 'commande',
  travel: 'walk',
  name: 'La commande',
  art: 'boncommande',
  module: 3,
  key: stepOf('k3').key,
  bravo: `La même longueur, ${M(`\\sqrt{${R3}}`)}${NB}m, s’écrit ${M(decTex(roundedOf(R3, 2), 2))}${NB}m au centimètre près${NB}: c’est la question qui choisit.`,
  lesson: {
    blocks: stepOf('k3').lesson.blocks,
    example: () =>
      `${M(`x^{2} = ${R3}`)}${NB}: la valeur exacte est ${M(`\\sqrt{${R3}}`)}${NB}m${NN}; au centimètre près, ${M(`x \\approx ${decTex(roundedOf(R3, 2), 2)}`)}${NB}m${NN}; en mètres entiers, ${M(`x \\approx ${roundedOf(R3, 0)}`)}${NB}m.`,
    x: 0,
  },
  scene: {
    kind: 'root',
    host: HOST,
    goals: [
      {
        kind: 'order',
        pool: COMMANDES.order,
        need: 3,
        battery: 5,
        intro: `Les commandes du stand partent aujourd’hui, et chacune demande la longueur à sa façon. Lis la demande, choisis *la forme* de ta réponse — exacte avec le symbole, ou approchée à la bonne précision —, donne le nombre, puis *Répondre ▸*.`,
        again: `Une autre commande. Que demande-t-elle${NN}?`,
        ask: (n) => `${n.text} ${given(n)}`,
      },
      {
        kind: 'order',
        once: true,
        pool: COMMANDES.once,
        intro: `La dernière commande${NB}: *un seul essai*. La forme d’abord, le nombre ensuite.`,
        ask: (n) => `${n.text} ${given(n)}`,
        evidence: claim(K.precision, 'order'),
      },
    ],
  },
};

/**
 * The warm-up: the yard's questions, and one skill more — the guy-wires need the theorem of Pythagoras (4e).
 */
export const WARM_SKILLS = {
  ...SKILLS,
  pythagore: {
    name: 'Le théorème de Pythagore',
    recall: 'Dans un triangle rectangle, le carré de l’hypoténuse est la somme des carrés des deux autres côtés.',
    ex: '$3^{2} + 4^{2} = 9 + 16 = 25$.',
    more: [
      { q: '$5^{2} + 12^{2}$', o: ['$169$', '$34$', '$289$'], a: 0, why: '$25 + 144$.' },
      { q: '$1^{2} + 2^{2}$', o: ['$5$', '$3$', '$9$'], a: 0, why: '$1 + 4$.' },
      { q: '$2^{2} + 3^{2}$', o: ['$13$', '$10$', '$25$'], a: 0, why: '$4 + 9$.' },
    ],
    lesson: { title: 'Le théorème de Pythagore (4e)', path: '/courses/college/4e/espace_geometrie/pythagore-4e' },
  },
};
export const WARMUP = [
  ...QUIZ,
  {
    skill: 'pythagore',
    q: 'Un triangle rectangle a des côtés de l’angle droit de $3$ cm et $4$ cm. Le carré de son hypoténuse vaut…',
    o: ['$25$', '$7$', '$49$'],
    a: 0,
    why: '$3^{2} + 4^{2} = 9 + 16$.',
    no: [
      null,
      `$7$, c’est $3 + 4$${NB}: Pythagore ajoute les carrés des longueurs, pas les longueurs.`,
      `$49$, c’est $(3 + 4)^{2}$${NB}: on prend le carré de chaque côté, puis on ajoute.`,
    ],
  },
  {
    skill: 'pythagore',
    q: '$6^{2} + 8^{2}$, c’est…',
    o: ['$100$', '$28$', '$196$'],
    a: 0,
    why: '$36 + 64$.',
    no: [
      null,
      `$28$, c’est $12 + 16$${NB}: un carré multiplie le nombre par lui-même, pas par $2$.`,
      `$196$, c’est $14^{2}$${NB}: on calcule chaque carré avant d’ajouter.`,
    ],
  },
];

/** « L’échauffement » — the prerequisite test, a ride on three lanes (`tunable/warmup`). */
const warmup = {
  id: 'echauffement',
  name: 'L’échauffement',
  art: 'warmup',
  bravo: 'Tu es prêt. L’atelier du club est au fond du labo.',
  scene: { kind: 'warmup', items: WARMUP, skills: WARM_SKILLS },
};

/** « Le carnet »: the yard's written answers, one after the other — said with the workshop's words. */
const carnet = {
  id: 'carnet',
  name: 'Le carnet du labo',
  art: 'carnet',
  travel: 'walk',
  text: 'Trois réponses à écrire, comme sur ta copie.',
  bravo: `À l’atelier ou sur ta copie${NB}: le carré, la racine, la précision.`,
  rounds: [
    () =>
      written({
        ...WRITTEN.cote,
        intro: `Sans règle sur la table, comme sur ta copie${NB}: la valeur exacte, puis la valeur approchée.`,
      }),
    () => written(WRITTEN.pythagore),
    () => written(WRITTEN.precision),
  ],
};

/** The kit's rounds of the yard's last steps: the brevet challenge, the fiche. */
const rounds = (id, name, art, bravo) => {
  const s = stepOf(id);
  return { id, name, art, travel: 'walk', module: s.module, text: s.text, bravo: bravo ?? s.bravo, rounds: s.rounds };
};

export const ROAD = {
  title: YARD.title,
  world: 'Le labo de sciences',
  hello: `Le club sciences monte son stand pour la journée portes ouvertes, et toutes ses longueurs se cachent derrière un carré. D’abord un échauffement${NB}: la question est en haut, les réponses arrivent sur trois voies.`,
  method: YARD.method,
  next: YARD.next,
  places: [
    warmup,
    panneau,
    hauban,
    commande,
    carnet,
    rounds('brevet', 'Le défi brevet', 'brevet'),
    rounds('fiche', 'La fiche', 'fiche', `Tout est sur ta fiche${NB}: elle reste ouverte depuis la carte.`),
  ],
};
