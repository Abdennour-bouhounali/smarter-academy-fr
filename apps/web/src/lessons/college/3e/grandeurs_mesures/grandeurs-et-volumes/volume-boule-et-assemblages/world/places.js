/**
 * Lesson 1 of « Vitesses, débits et volumes » in « LE MONDE RÉGLABLE » (`tunable-world`, GAME_WORLD.md « Le monde
 * réglable »): the ROAD of places Zéro travels — the chapter's story, « Le centre aquatique »: the pool gets its
 * equipment ready for the season, ON FOOT from one room to the next. Written by hand (the compiler's `world/index.js`
 * reads `ROAD`). Every solid a place shows is DATA here (`solid.js`: pieces in decimetres, a volume in litres);
 * `places.test.js` computes each of them again. No money.
 *   1 « Le bac à ballons »          balls lowered into a tank full to the brim: the water each one pushes out is its
 *                                    volume — three radii, and V ÷ r³ never changes; then HIS formula (the number in
 *                                    front of π, the power of the radius) is computed and set beside the measure;
 *                                    one launch, with a diameter on the figure → 🗝 boule (P1).
 *   2 « La réserve des flotteurs »  a round float: the number in front of π (the exact value), then the calculator's
 *                                    display rounded to the unit or to the tenth; one launch → 🗝 exacte (P2).
 *   3 « L’atelier des bouées »      a buoy on the workbench: he names each of its parts, and it is taken apart piece
 *                                    by piece; one launch → 🗝 decomposer (P3).
 *   4 « Le quai des balises »       a marker made of two parts, full or hollowed: he says whether the volumes are
 *                                    added or one is taken away, and writes the volume; one launch → 🗝 assemblage (P4).
 *   5–7                              the yard's written answers, the brevet challenge, the fiche (the kit's rounds).
 */
import { numbersOf } from '../../../../../../common/gameworld/numberGallery';
import { answerOf } from '../../../../../../common/gameworld/tunable/solid/solid';
import { BALISE, BALLON, BOUEE, QUIZ, SKILLS, YARD, kBall, kCyl, kHalf, tenth } from './yard';

const K = { boule: 'boule', exacte: 'exacte', decomposer: 'decomposer', assemblage: 'assemblage' };
const NB = ' '; // before : and units, inside « »
const NN = ' '; // before ? ! ;
const stepOf = (id) => YARD.steps.find((s) => s.id === id);
const d = (v) => String(v).replace('.', '{,}');
const M = (s) => `$${s}$`;
const dm = (v) => `${M(v)}${NB}dm`;

// —— the pieces: DATA only (decimetres) ——
const ball = (r) => ({ s: 'ball', r });
const half = (r, more = {}) => ({ s: 'half', r, ...more });
const cyl = (r, h, more = {}) => ({ s: 'cyl', r, h, ...more });
const cone = (r, h, more = {}) => ({ s: 'cone', r, h, ...more });
const box = (a, b, h, more = {}) => ({ s: 'box', a, b, h, ...more });
const pyr = (a, b, h, more = {}) => ({ s: 'pyr', a, b, h, ...more });
const HOLE = { hole: true };

/** The ball tank: the balls whose formula he writes, then the one whose diameter is given. */
export const BALLONS = {
  law: [{ r: 2 }, { r: 5 }, { r: 4 }, { r: 6 }],
  once: [
    { r: 5, diam: true },
    { r: 7, diam: true },
    { r: 8, diam: true },
  ],
};
/** The float store: round floats (their volume is a whole number of π), then displays to round. */
export const FLOTTEURS = {
  exact: [
    { P: [ball(BOUEE.r)] },
    { P: [cyl(2, 5)] },
    { P: [half(3)] },
    { P: [cone(3, 4)] },
    { P: [ball(6)], diam: true },
    { P: [cyl(3, 6)] },
  ],
  approx: [
    { k: kBall(BOUEE.r), digits: 0 },
    { k: 20, digits: 1 },
    { k: 12, digits: 0 },
    { k: 45, digits: 1 },
    { k: 54, digits: 0 },
  ],
  once: [{ P: [half(6)] }, { P: [ball(3)], diam: true }, { P: [cone(6, 5)] }],
};
/** The buoy workshop: buoys made of two or three known solids, full or carved. */
export const BOUEES = {
  parts: [
    { P: [cyl(BALISE.r, BALISE.h), half(BALISE.r)] },
    { P: [cyl(2, 5), cone(2, 3)] },
    { P: [half(3, { flip: true }), cone(3, 4)] },
    { P: [box(6, 4, 3), pyr(6, 4, 4)] },
    { P: [cyl(3, 5), half(3, HOLE)] },
    { P: [cone(3, 3, { flip: true }), cyl(3, 4), half(3)] },
  ],
  once: [
    { P: [box(5, 4, 4), cyl(2, 3)] },
    { P: [cyl(3, 4), cone(3, 3, HOLE)] },
    { P: [half(3, { flip: true }), cyl(3, 3), cone(3, 3)] },
  ],
};
/** The quay: markers of two parts — full on full, or a part carved out. */
export const BALISES = {
  total: [
    { P: [cyl(BALISE.r, BALISE.h), half(BALISE.r)] },
    { P: [cyl(BALISE.r, BALISE.h), half(BALISE.r, HOLE)] },
    { P: [cyl(3, 5), cone(3, 4)] },
    { P: [box(6, 6, 5), pyr(6, 6, 4)] },
    { P: [cyl(4, 6), cone(4, 6, HOLE)] },
    { P: [box(6, 5, 4), box(3, 2, 4, HOLE)] },
  ],
  once: [
    { P: [cyl(3, 6), half(3)] },
    { P: [cyl(3, 6), cone(3, 3, HOLE)] },
    { P: [half(3, { flip: true }), cone(3, 5)] },
  ],
};

const ballonK = kBall(BALLON.r);
const bac = {
  id: 'bac-a-ballons',
  travel: 'walk', // from one room of the pool to the next, on foot
  name: 'Le bac à ballons',
  art: 'ballons',
  module: 1,
  key: stepOf('k1').key,
  bravo: `Le volume d’une boule${NB}: quatre tiers de π fois le rayon au cube.`,
  lesson: {
    blocks: stepOf('k1').lesson.blocks,
    example: () =>
      `Le ballon de rayon ${dm(BALLON.r)} du bac${NB}: ${M(`V = \\dfrac{4}{3} \\times \\pi \\times ${BALLON.r}^3 = \\dfrac{${ballonK * 3}\\pi}{3}`)}, soit environ ${M(d(tenth(ballonK * Math.PI)))}${NB}litres. C’est ce que l’éprouvette a reçu.`,
    x: 0,
  },
  scene: {
    kind: 'solid',
    host: 'Samir, maître-nageur',
    look: { skin: 'brown', hair: 'black', hairStyle: 'short', outfit: 'red' },
    goals: [
      {
        kind: 'dip',
        range: [1, 6],
        need: 3,
        battery: 5,
        intro: `Samir gonfle les ballons du bassin. Pour connaître le volume d’un ballon, il le plonge dans un bac plein à ras bord${NB}: l’eau chassée coule dans l’éprouvette, et ${M('1')}${NB}dm³ d’eau fait ${M('1')}${NB}litre. Règle le rayon du ballon, puis *Plonger ▸*. Mesure trois ballons différents.`,
        again: `Change le rayon, puis plonge un autre ballon. Regarde la dernière colonne de tes mesures.`,
        ask: () =>
          `Quel volume d’eau un ballon chasse-t-il${NN}? Mesure trois ballons, et compare chaque volume au cube du rayon.`,
      },
      {
        kind: 'law',
        pool: BALLONS.law,
        need: 2,
        battery: 5,
        intro: `Dans tes mesures, le volume divisé par le cube du rayon donne toujours le même nombre, environ ${M('4{,}19')}. Ce nombre est un multiple de ${M('\\pi')}. Compose la formule du volume${NB}: le nombre devant ${M('\\pi')}, puis la puissance du rayon. *Plonger ▸*${NB}: ta formule est calculée pour ce ballon, puis le ballon est plongé.`,
        again: `Un autre ballon${NB}: ta formule doit annoncer ce que l’éprouvette reçoit.`,
        ask: (n) => `Un ballon de rayon ${dm(n.r)}. Quelle formule donne son volume${NN}?`,
      },
      {
        kind: 'law',
        once: true,
        pool: BALLONS.once,
        intro: `Le dernier ballon est trop gros pour la toise${NB}: Samir a mesuré son diamètre. Compose le calcul de son volume${NB}: le nombre devant ${M('\\pi')}, le nombre que tu élèves à une puissance, et cette puissance. *Un seul essai*.`,
        ask: (n) => `Dernier ballon${NB}: son diamètre mesure ${dm(2 * n.r)}. Compose le calcul de son volume.`,
        // three numbers at most in a claim: the fraction « 4/3 » travels as 43
        evidence: (n) => (values) => numbersOf(K.boule, lawOf(answerOf({ kind: 'law' }, n)))(lawOf(values)),
      },
    ],
  },
};

const boueeK = kBall(BOUEE.r);
/** A round float in words: « une bouée ronde de rayon 3 dm ». */
const floatWords = (n) => {
  const [p] = n.P;
  if (p.s === 'ball')
    return n.diam ? `une bouée ronde de diamètre ${dm(2 * p.r)}` : `une bouée ronde de rayon ${dm(p.r)}`;
  if (p.s === 'half') return `un dôme, moitié d’une boule de rayon ${dm(p.r)}`;
  if (p.s === 'cyl') return `un flotteur cylindrique de rayon ${dm(p.r)} et de hauteur ${dm(p.h)}`;
  return `un plot conique de rayon ${dm(p.r)} et de hauteur ${dm(p.h)}`;
};
const reserve = {
  id: 'reserve-des-flotteurs',
  travel: 'walk',
  name: 'La réserve des flotteurs',
  art: 'flotteurs',
  module: 2,
  key: stepOf('k2').key,
  bravo: `Je garde π jusqu’au bout${NB}: la valeur exacte d’abord, la valeur approchée à la fin.`,
  lesson: {
    blocks: stepOf('k2').lesson.blocks,
    example: () =>
      `La bouée ronde de la réserve, de rayon ${dm(BOUEE.r)}${NB}: ${M(`V = \\dfrac{4}{3} \\times \\pi \\times ${BOUEE.r}^3 = ${boueeK}\\pi`)}${NB}litres, c’est la valeur exacte. La calculatrice affiche ${M(`${d(Math.floor(boueeK * Math.PI * 1000) / 1000)}\\ldots`)}${NB}: environ ${M(d(tenth(boueeK * Math.PI)))}${NB}litres au dixième.`,
    x: 0,
  },
  scene: {
    kind: 'solid',
    host: 'Lina, maître-nageuse',
    look: { skin: 'light', hair: 'auburn', hairStyle: 'short', outfit: 'teal' },
    goals: [
      {
        kind: 'exact',
        pool: FLOTTEURS.exact,
        need: 3,
        battery: 6,
        intro: `Lina range les flotteurs. Sur chaque étiquette, elle écrit le volume *exact*${NB}: un nombre, suivi de ${M('\\pi')}. Calcule tout ce qui n’est pas ${M('\\pi')}, écris ce nombre, puis *Plonger ▸*${NB}: ton volume est marqué sur l’éprouvette, et le flotteur est plongé.`,
        again: `Un autre flotteur. Garde ${M('\\pi')}${NB}: calcule seulement le nombre qui le précède.`,
        ask: (n) => `Sur l’étiquette${NB}: ${floatWords(n)}. Son volume est ${M('\\ldots \\times \\pi')} litres.`,
      },
      {
        kind: 'approx',
        pool: FLOTTEURS.approx,
        need: 3,
        battery: 6,
        intro: `Pour commander l’eau, il faut des nombres sans ${M('\\pi')}. La calculatrice affiche la valeur du volume${NB}: écris son *arrondi*, puis *Vérifier ▸*${NB}: ton nombre est placé sur la règle, à côté de ce que montre l’écran.`,
        again: `Un autre affichage. Regarde le chiffre qui suit celui que tu gardes.`,
        ask: (n) =>
          `La calculatrice affiche la valeur de ${M(`${n.k}\\pi`)}. Arrondis-la ${n.digits ? 'au dixième' : 'à l’unité'}.`,
      },
      {
        kind: 'exact',
        once: true,
        pool: FLOTTEURS.once,
        intro: `La dernière étiquette${NB}: le volume exact, avec ${M('\\pi')}. *Un seul essai*.`,
        ask: (n) => `Dernière étiquette${NB}: ${floatWords(n)}. Son volume est ${M('\\ldots \\times \\pi')} litres.`,
        evidence: (n) => numbersOf(K.exacte, answerOf({ kind: 'exact' }, n)),
      },
    ],
  },
};

const atelier = {
  id: 'atelier-des-bouees',
  travel: 'walk',
  name: 'L’atelier des bouées',
  art: 'bouees',
  module: 3,
  key: stepOf('k3').key,
  bravo: `Je nomme chaque partie du solide avant de calculer.`,
  lesson: {
    blocks: stepOf('k3').lesson.blocks,
    example: () =>
      `La première balise de l’atelier${NB}: en bas, deux disques face à face, c’est un cylindre de rayon ${dm(BALISE.r)} et de hauteur ${dm(BALISE.h)}${NN}; en haut, un dôme posé sur un disque, c’est une demi-boule de même rayon.`,
    x: 0,
  },
  scene: {
    kind: 'solid',
    host: 'Noé, technicien du bassin',
    look: { skin: 'wheat', hair: 'black', hairStyle: 'curly', outfit: 'orange' },
    goals: [
      {
        kind: 'parts',
        pool: BOUEES.parts,
        need: 3,
        battery: 6,
        intro: `Noé répare les bouées et les balises. Chacune est faite de plusieurs solides que tu connais, posés l’un sur l’autre ou creusés l’un dans l’autre. Les parties sont numérotées${NB}: donne un nom à chacune, puis *Démonter ▸*${NB}: la bouée est démontée pièce par pièce.`,
        again: `Une autre bouée. Pour chaque partie, cherche ses faces planes.`,
        ask: (n) =>
          `Cette bouée a ${n.P.length === 2 ? 'deux' : 'trois'} parties${n.P.some((p) => p.hole) ? ', dont un creux (en pointillés)' : ''}. Nomme chacune.`,
      },
      {
        kind: 'parts',
        once: true,
        pool: BOUEES.once,
        intro: `La dernière bouée${NB}: nomme chaque partie avant de la démonter. *Un seul essai*.`,
        ask: (n) =>
          `Dernière bouée${NB}: ${n.P.length === 2 ? 'deux' : 'trois'} parties${n.P.some((p) => p.hole) ? ', dont un creux (en pointillés)' : ''}. Nomme chacune.`,
        evidence: (n) => numbersOf(K.decomposer, answerOf({ kind: 'parts' }, n)),
      },
    ],
  },
};

const baliseK = [kCyl(BALISE.r, BALISE.h), kHalf(BALISE.r)];
const quai = {
  id: 'quai-des-balises',
  travel: 'walk',
  name: 'Le quai des balises',
  art: 'balises',
  module: 4,
  key: stepOf('k4').key,
  bravo: `Plein sur plein, j’ajoute${NN}; un creux, je retranche.`,
  lesson: {
    blocks: stepOf('k4').lesson.blocks,
    example: () =>
      `La première balise du quai${NB}: un cylindre, ${M(`${baliseK[0]}\\pi`)}${NB}litres, sous une demi-boule, ${M(`${baliseK[1]}\\pi`)}${NB}litres. Deux parties pleines${NB}: ${M(`${baliseK[0]}\\pi + ${baliseK[1]}\\pi = ${baliseK[0] + baliseK[1]}\\pi`)}, soit environ ${M(d(tenth((baliseK[0] + baliseK[1]) * Math.PI)))}${NB}litres. Creusé de la même demi-boule, le cylindre ne ferait plus que ${M(`${baliseK[0]}\\pi - ${baliseK[1]}\\pi = ${baliseK[0] - baliseK[1]}\\pi`)}${NB}litres.`,
    x: 0,
  },
  scene: {
    kind: 'solid',
    host: 'Jade, cheffe de bassin',
    look: { skin: 'tan', hair: 'black', hairStyle: 'curly', outfit: 'violet' },
    goals: [
      {
        kind: 'total',
        pool: BALISES.total,
        need: 4,
        battery: 7,
        intro: `Jade met les balises à l’eau. Pour savoir combien d’eau chacune déplace, il faut son volume. Chaque balise a deux parties${NB}: ${M('V_1')} et ${M('V_2')}. Dis si les deux volumes s’ajoutent ou si l’un se retranche, écris le volume de la balise, puis *Plonger ▸*.`,
        again: `Une autre balise. Regarde bien${NB}: deux parties pleines, ou une partie creusée (en pointillés)${NN}?`,
        ask: (n) =>
          `${n.P[1].hole ? 'Cette balise est creusée (le creux est en pointillés).' : 'Cette balise est faite de deux parties pleines.'} Quel est son volume, en litres${NN}?`,
      },
      {
        kind: 'total',
        once: true,
        pool: BALISES.once,
        intro: `La dernière balise${NB}: ajouter, ou retrancher${NN}? *Un seul essai*.`,
        ask: () => `Dernière balise${NB}: regarde ses deux parties, puis donne son volume en litres.`,
        evidence: (n) => numbersOf(K.assemblage, answerOf({ kind: 'total' }, n)),
      },
    ],
  },
};

const warmup = {
  id: 'echauffement',
  name: 'L’échauffement',
  art: 'warmup',
  bravo: 'Tu es prêt. Le bac à ballons t’attend.',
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

/** A composed formula [numerator, denominator, exponent, base] as the three numbers of a claim. */
const lawOf = ([a, b, e, base]) => [10 * a + b, e, base];

export const ROAD = {
  title: YARD.title,
  world: 'Le centre aquatique',
  hello: `Le centre aquatique prépare son matériel pour la saison. D’abord un échauffement${NB}: la question est en haut, les réponses arrivent sur trois voies.`,
  method: YARD.method,
  places: [
    warmup,
    bac,
    reserve,
    atelier,
    quai,
    rounds('carnet', 'Le carnet', 'carnet'),
    rounds('brevet', 'Le défi brevet', 'brevet'),
    rounds('fiche', 'La fiche', 'fiche'),
  ],
};
