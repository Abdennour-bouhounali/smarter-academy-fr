/**
 * Lesson 3 of « Résoudre des équations » in « LE MONDE RÉGLABLE » (`tunable-world`, GAME_WORLD.md « Le monde réglable »):
 * the ROAD of places Zéro travels — ONE story (owner, 2026-12-04), « Le ciné-club »: the film club of the school gets
 * its projection room ready, and he walks from the screen to the control desk. Written by hand (the compiler's
 * `world/index.js` reads `ROAD`). Every number a person says or the world shows is DATA here; `places.test.js`
 * computes each of them again independently.
 *   1 « L’écran »          the image is as wide as the curtains leave open and as high as the canvas is down: its
 *                           area is their PRODUCT. He projects images, then puts the image out in TWO ways (a width of
 *                           0, a height of 0), announces areas before the projection; one launch → 🗝 produit-nul (P1).
 *   2 « La télécommande »  ONE number x drives both motors, each reads its plate (x − 4, x + 1): he looks for the two
 *                           values that put the image out, then ANNOUNCES them (each factor gives its small equation,
 *                           a coefficient included); one launch → 🗝 resoudre (P2).
 *   3 « La carte du film »  the card gives the area unfactorised (x² − 5x, x² − 36): its ONE unknown is THE FACTORISED
 *                           FORM — he lays a plate shape on each motor (x, x − ☐, x + ☐) and types each number; the
 *                           room multiplies HIS plates; right plates and the remote puts the image out by itself;
 *                           one launch → 🗝 factoriser (P3). (Until 2026-12-06 he also solved from the card: the
 *                           remote's unknown, removed — « one unknown per place ».)
 *   4–6                     the yard's written answers, the brevet challenge, the fiche (the kit's rounds).
 */
import { numbersOf, rootsOf, written } from '../../../../../../common/gameworld/riddleIsle';
import {
  CARD,
  cardCodes,
  cardTex,
  linTex,
  platesOf,
  prodTex,
  zerosOf,
} from '../../../../../../common/gameworld/tunable/screen/screen';
import { QUIZ, SKILLS, WRITTEN, YARD } from './yard';

const K = { nul: 'produit-nul', resoudre: 'resoudre', factoriser: 'factoriser' };
const NB = ' '; // before : and units
const NN = ' '; // before ? ! ;
const stepOf = (id) => YARD.steps.find((s) => s.id === id);
const m = (n) => `$${n}$${NB}m`;
const f1 = (n) => [n[0], n[1]];
const f2 = (n) => [n[2], n[3]];
const prod = (n) => prodTex(f1(n), f2(n));

// —— the numbers of each place: DATA only ——
/** The screen: `[w, h]` — the curtains open w metres wide, the canvas is h metres down. */
export const ECRAN = {
  example: [6, 3],
  area: [
    [6, 3],
    [0, 4],
    [5, 4],
    [7, 0],
  ],
  once: [
    [0, 5],
    [4, 3],
    [8, 0],
    [2, 5],
    [0, 2],
    [7, 2],
  ],
};
/** The remote: `[a, b, c, d]` — the curtains' motor reads ax + b, the canvas's motor reads cx + d. */
export const TELECOMMANDE = {
  zero: [
    [1, -4, 1, 1],
    [1, 0, 1, -6],
  ],
  solve: [
    [1, -3, 1, 5],
    [1, 2, 1, -7],
    [1, -6, 1, 4],
  ],
  coef: [
    [2, -8, 1, 3],
    [3, -6, 1, 5],
    [2, 6, 1, -1],
  ],
  once: [
    [1, -7, 1, 2],
    [2, -10, 1, 4],
    [1, 8, 1, -3],
    [3, -9, 1, 6],
  ],
};
/** The film's cards: `[type, k]` — `CARD.common` is x² − kx, `CARD.squares` is x² − k². */
export const CARTE = {
  plates: [
    [CARD.squares, 9],
    [CARD.common, 5],
    [CARD.squares, 6],
    [CARD.common, 8],
    [CARD.squares, 4],
    [CARD.common, 3],
  ],
  once: [
    [CARD.common, 9],
    [CARD.squares, 3],
    [CARD.common, 6],
    [CARD.squares, 7],
  ],
};

const [EW, EH] = ECRAN.example;
const TC = TELECOMMANDE.coef[0];
const [C1, C2] = [CARTE.plates[1], CARTE.plates[2]];

const ecran = {
  id: 'ecran',
  travel: 'walk', // indoors: he walks through the school to the projection room
  name: 'L’écran',
  art: 'ecran',
  modules: [0, 1],
  key: {
    ...stepOf('k1').key,
    rule: `${stepOf('k1').key.rule}\n$0 \\times ${EH} = 0$ et $${EW} \\times 0 = 0$`,
  },
  bravo: `Une largeur de $0$${NB}m ou une hauteur de $0$${NB}m${NB}: un seul facteur nul suffit, il n’y a plus d’image.`,
  lesson: {
    blocks: stepOf('k1').lesson.blocks,
    example: () =>
      `L’aire de l’image est le produit de sa largeur par sa hauteur. Avec ${m(EW)} sur ${m(EH)}${NB}: $${EW} \\times ${EH} = ${EW * EH}$${NB}m². Rideaux fermés${NB}: $0 \\times ${EH} = 0$. Toile remontée${NB}: $${EW} \\times 0 = 0$. Dans les deux cas, plus d’image.`,
    x: 0,
  },
  scene: {
    kind: 'screen',
    goals: [
      {
        kind: 'try',
        need: 3,
        battery: 6,
        intro: `Voici l’écran du ciné-club. Les rideaux s’ouvrent sur les côtés, la toile descend d’en haut${NB}: règle la *largeur* et la *hauteur*, puis *Projeter ▸*. Projette *trois* images différentes.`,
        ask: () => `Règle l’écran comme tu veux${NN}! L’aire de l’image, c’est sa largeur multipliée par sa hauteur.`,
      },
      {
        kind: 'dark',
        battery: 6,
        intro: `La séance est finie${NB}: il faut *éteindre l’image*, c’est-à-dire obtenir une aire de $0$${NB}m². Trouve *deux façons différentes* d’y arriver, puis *Projeter ▸* à chaque fois.`,
        ask: () => `Comment obtenir une aire de $0$${NB}m²${NN}? Il y a deux façons.`,
      },
      {
        kind: 'area',
        pool: ECRAN.area,
        need: 3,
        battery: 5,
        intro: `Maintenant, c’est moi qui règle l’écran. Annonce l’*aire* de l’image *avant* la projection, puis *Projeter ▸*.`,
        again: `Un autre réglage. Quelle aire annonces-tu${NN}?`,
        ask: ([w, h]) => `Rideaux ouverts de ${m(w)}, toile descendue de ${m(h)}. Quelle sera l’aire de l’image${NN}?`,
      },
      {
        kind: 'area',
        once: true,
        pool: ECRAN.once,
        intro: `Le dernier réglage${NB}: *un seul essai*. Regarde chaque dimension avant d’annoncer l’aire.`,
        ask: ([w, h]) => `Rideaux ouverts de ${m(w)}, toile descendue de ${m(h)}. Quelle aire${NN}?`,
        evidence: ([w, h]) => numbersOf(K.nul, [w * h]),
      },
    ],
  },
};

const telecommande = {
  id: 'telecommande',
  travel: 'walk',
  name: 'La télécommande',
  art: 'telecommande',
  module: 2,
  key: {
    ...stepOf('k2').key,
    rule: `${stepOf('k2').key.rule}\n$${prod(TC)} = 0$${NB}: $x = 4$ ou $x = -3$`,
  },
  bravo: `Chaque moteur donne sa petite équation${NB}: deux facteurs, deux valeurs de $x$ qui éteignent l’image.`,
  lesson: {
    blocks: stepOf('k2').lesson.blocks,
    example: () =>
      `Les moteurs lisent $${linTex(f1(TC))}$ et $${linTex(f2(TC))}$${NB}: l’image s’éteint quand $${prod(TC)} = 0$. $${linTex(f1(TC))} = 0$ donne $x = 4$${NN}; $${linTex(f2(TC))} = 0$ donne $x = -3$. L’équation a deux solutions${NB}: $-3$ et $4$.`,
    x: 4,
  },
  scene: {
    kind: 'screen',
    goals: [
      {
        kind: 'zero',
        pool: TELECOMMANDE.zero,
        need: 2,
        battery: 8,
        intro: `Voici la télécommande${NB}: un seul nombre, $x$, commande les deux moteurs, et chacun lit sa plaque. Une taille négative retourne l’image, mais elle est toujours là. Cherche les *deux* valeurs de $x$ qui *éteignent* l’image${NB}: règle $x$, puis *Régler ▸*.`,
        again: `D’autres plaques. Cherche encore les deux valeurs de $x$ qui éteignent l’image.`,
        ask: (n) =>
          `Les moteurs lisent $${linTex(f1(n))}$ et $${linTex(f2(n))}$. Pour quelles valeurs de $x$ l’image s’éteint-elle${NN}?`,
      },
      {
        kind: 'solve',
        pool: TELECOMMANDE.solve,
        need: 2,
        battery: 4,
        intro: `Plus besoin de chercher${NB}: chaque moteur donne sa petite équation. *Annonce* les deux valeurs de $x$, puis *Régler ▸*${NB}: la télécommande essaie les deux.`,
        again: `Une autre équation. Quelles sont ses deux solutions${NN}?`,
        ask: (n) => `$${prod(n)} = 0$. Quelles sont les deux solutions${NN}?`,
      },
      {
        kind: 'solve',
        pool: TELECOMMANDE.coef,
        need: 2,
        battery: 4,
        intro: `Cette fois, une plaque porte un coefficient, comme $${linTex(f1(TC))}$. Pour quelle valeur de $x$ vaut-elle $0$${NN}? Annonce les deux solutions.`,
        again: `Une autre plaque à coefficient. Quelles sont les deux solutions${NN}?`,
        ask: (n) => `$${prod(n)} = 0$. Quelles sont les deux solutions${NN}?`,
      },
      {
        kind: 'solve',
        once: true,
        pool: TELECOMMANDE.once,
        intro: `La dernière équation${NB}: *un seul essai*. Résous chaque facteur égal à $0$, puis annonce les deux solutions.`,
        ask: (n) => `$${prod(n)} = 0$. Quelles sont les deux solutions${NN}?`,
        evidence: (n) => rootsOf(K.resoudre, f1(n), f2(n)),
      },
    ],
  },
};

/** The card factorised by the plates `[p, q]`, then the two values that put the image out. */
function carteExample(card, [p, q]) {
  const [u, v] = zerosOf(p, q);
  return `Ta carte disait $${cardTex(card)}$. Tu l’as factorisée${NB}: $${cardTex(card)} = ${prodTex(p, q)}$. Un produit est nul quand l’un de ses facteurs est nul${NB}: l’image s’éteint pour $x = ${u}$ ou $x = ${v}$.`;
}
const carteDefault = () =>
  `La carte dit $${cardTex(C1)}$${NB}: on factorise, $${cardTex(C1)} = ${prodTex(...platesOf(...C1))}$, et l’image s’éteint pour $x = ${zerosOf(...platesOf(...C1)).join('$ ou $x = ')}$. Une autre dit $${cardTex(C2)}$${NB}: $${cardTex(C2)} = ${prodTex(...platesOf(...C2))}$, et l’image s’éteint pour $x = ${zerosOf(...platesOf(...C2)).join('$ ou $x = ')}$.`;

const carte = {
  id: 'carte',
  travel: 'walk',
  name: 'La carte du film',
  art: 'cartefilm',
  module: 3,
  key: {
    ...stepOf('k3').key,
    rule: `${stepOf('k3').key.rule}\n$${cardTex(C1)} = ${prodTex(...platesOf(...C1))}$`,
  },
  bravo: `Tes plaques donnent l’aire de la carte${NB}: la carte est factorisée. Un produit, et chaque facteur nul éteint l’image${NN}; on ne divise jamais par $x$, la solution $0$ serait perdue.`,
  lesson: {
    blocks: stepOf('k3').lesson.blocks,
    // « Ton exemple »: HIS last right plates here (`ctx.lived`: the card and his plates); before any, the place's cards
    example: (lived) => (lived?.card ? carteExample(lived.card, lived.plates) : carteDefault()),
    x: 0,
  },
  scene: {
    kind: 'screen',
    goals: [
      {
        kind: 'plates',
        pool: CARTE.plates,
        need: 3,
        battery: 6,
        intro: `La carte de ce film donne l’aire *sans la factoriser*${NB}: les moteurs ne savent pas la lire, leurs porte-plaques sont vides. Glisse une *plaque* sur chaque moteur, écris ses nombres, puis *Tester ▸*${NB}: la régie multiplie tes deux plaques et compare avec la carte.`,
        again: `Une autre carte. Quelles plaques poses-tu sur les moteurs${NN}?`,
        ask: (n) => `La carte dit $${cardTex(n)}$. Quel produit de deux plaques donne la même aire${NN}?`,
      },
      {
        kind: 'plates',
        once: true,
        pool: CARTE.once,
        intro: `La dernière carte${NB}: *un seul essai*. Pose les deux plaques qui donnent exactement la carte.`,
        ask: (n) => `La carte dit $${cardTex(n)}$. Quelles plaques poses-tu${NN}?`,
        evidence: (n) => numbersOf(K.factoriser, cardCodes(n)),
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
  bravo: `Dans la salle ou sur ta copie, c’est la même règle${NB}: un produit est nul quand l’un de ses facteurs est nul.`,
  rounds: [
    () => written(WRITTEN.nul),
    () => written(WRITTEN.deux),
    () => written(WRITTEN.coef),
    () => written(WRITTEN.commun),
    () => written(WRITTEN.carres),
  ],
};

/** The kit's rounds of the yard's last steps, unchanged: the brevet challenge, the fiche. */
const rounds = (id, name, art) => {
  const s = stepOf(id);
  return { id, name, art, travel: 'walk', module: s.module, text: s.text, bravo: s.bravo, rounds: s.rounds };
};

export const ROAD = {
  title: YARD.title,
  world: 'Le ciné-club',
  hello: `Ce soir, le ciné-club du collège projette un film, et tu prépares la salle. D’abord un échauffement${NB}: la question est en haut, les réponses arrivent sur trois voies.`,
  method: `La méthode${NB}: un produit est nul quand l’un de ses facteurs est nul${NN}; je résous chaque facteur égal à $0$${NN}; s’il n’y a pas encore de produit, je factorise d’abord.`,
  next: YARD.next,
  places: [
    warmup,
    ecran,
    telecommande,
    carte,
    carnet,
    rounds('brevet', 'Le défi brevet', 'brevet'),
    rounds('fiche', 'La fiche', 'fiche'),
  ],
};
