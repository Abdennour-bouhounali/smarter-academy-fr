/**
 * Lesson 2 of « Trigonométrie » in « LE MONDE RÉGLABLE » (`tunable-world`, GAME_WORLD.md « Le monde réglable »): the
 * ROAD of places Zéro travels — the chapter's story, « Le parc dans les arbres »: the park builds its children's
 * corner, ON FOOT from one place to the next. Written by hand (the compiler's `world/index.js` reads `ROAD`). Every
 * triangle a place shows is DATA here (`slope.js › tri`: two lengths give the triangle); `places.test.js` computes
 * each of them again. No money.
 *   1 « Le toboggan des petits »  the chute and the tower are measured, the angle is not: he looks for it by trials
 *                                  — his ray is drawn, and the line of his angle is compared with the quotient of the
 *                                  two lengths. Long. Then the calculator's key that goes back from the quotient to
 *                                  the angle (the direct key or the arc key: HIS key is played); one launch
 *                                  → 🗝 mesure (P1).
 *   2 « Le filet d’escalade »     two lengths are known, at the foot or at the top: which line gives the angle
 *                                  asked (the tool alone); one launch → 🗝 ligne (P2).
 *   3 « La fiche de sécurité »    the calculator's display is too long for the safety sheet: he rounds it to the
 *                                  degree, then to the tenth of a degree; one launch → 🗝 arrondir (P3).
 *   4–6                           the yard's written answers, the brevet challenge, the fiche (the kit's rounds).
 */
import { numbersOf } from '../../../../../../common/gameworld/numberGallery';
import { SIDES, answerOf, lineSides, nameOf, tri, winOf } from '../../../../../../common/gameworld/tunable/slope/slope';
import { FICHE, FILET, QUIZ, SKILLS, TOBOGGAN, YARD, display, tenth } from './yard';

const K = { mesure: 'mesure', ligne: 'ligne', arrondir: 'arrondir' };
const NB = ' '; // before : and units, inside « »
const NN = ' '; // before ? ! ;
const stepOf = (id) => YARD.steps.find((s) => s.id === id);
const d = (v) => String(v).replace('.', '{,}');
const M = (s) => `$${s}$`;
const deg = (r) => (r * 180) / Math.PI;
const LINE_NAME = ['le cosinus', 'le sinus', 'la tangente'];
const ARC_TEX = ['\\arccos', '\\arcsin', '\\arctan'];

// —— the questions of each place: DATA only ——
/** The children's slide: the angle looked for by trials (whole degrees), then with the calculator's key. */
export const TOBOGGANS = {
  seek: [
    { T: [tri(TOBOGGAN)], corner: 'a', line: 1 },
    { T: [tri({ d: 10, h: 7 })], corner: 'a', line: 2 },
    { T: [tri({ h: 9, L: 14 })], corner: 'a', line: 1 },
    { T: [tri({ d: 8, L: 13 })], corner: 'a', line: 0 },
  ],
  key: [
    { T: [tri(TOBOGGAN)], want: 'a' },
    { T: [tri({ d: 6, L: 12 })], want: 'a' },
    { T: [tri({ d: 7, h: 7 })], want: 'a' },
    { T: [tri({ h: 6, L: 10 })], want: 'a' },
  ],
  once: [
    { T: [tri({ d: 9, L: 15 })], want: 'a' },
    { T: [tri({ h: 8, L: 17 })], want: 'a' },
    { T: [tri({ d: 10, h: 4 })], want: 'a' },
  ],
};
/** The climbing net: two lengths known, the angle at the foot (`a`) or at the top (`c`) — the line alone. */
export const FILETS = {
  tool: [
    { T: [tri(FILET)], want: 'a' },
    { T: [tri({ d: 4, L: 9 })], want: 'a' },
    { T: [tri({ h: 7, L: 8 })], want: 'a' },
    { T: [tri({ d: 3, L: 8 })], want: 'c' },
    { T: [tri({ h: 6, L: 7 })], want: 'c' },
  ],
  once: [
    { T: [tri({ d: 2, h: 5 })], want: 'c' },
    { T: [tri({ d: 3, L: 7 })], want: 'a' },
    { T: [tri({ h: 5, L: 6 })], want: 'a' },
  ],
};
/** A display of the calculator: the angle whose line is top / bottom. */
const shown = (line, top, bottom, digits) => ({
  value: deg([Math.acos, Math.asin, Math.atan][line](top / bottom)),
  digits,
  unit: '°',
  tex: `${ARC_TEX[line]}\\left(\\dfrac{${top}}{${bottom}}\\right)`,
});
/** The safety sheet: displays to round to the degree, then to the tenth of a degree. */
export const FICHES = {
  unit: [shown(1, FICHE.h, FICHE.L, 0), shown(0, 8, 17, 0), shown(2, 7, 4, 0), shown(1, 3, 7, 0)],
  tenth: [shown(1, 4, 9, 1), shown(0, 5, 12, 1), shown(2, 9, 5, 1), shown(1, 11, 15, 1)],
  once: [shown(0, 4, 11, 1), shown(1, 7, 12, 0), shown(2, 11, 6, 1)],
};

/** The two lengths a figure gives, in words: « AC = 10 m et BC = 5 m ». */
const given = (n) =>
  n.T[0].known
    .filter((k) => SIDES.includes(k))
    .map((k) => `${M(`${nameOf(k)} = ${d(n.T[0][k])}`)}${NB}m`)
    .join(' et ');
/** The line the two known lengths give for the angle asked (0 cos, 1 sin, 2 tan). */
const lineFor = (n) => [0, 1, 2].find((l) => lineSides(l, n.want).every((s) => n.T[0].known.includes(s)));
const asked = (n) => M(nameOf(n.want ?? n.corner));

const toboggan = {
  id: 'toboggan-des-petits',
  travel: 'walk', // the park is a wood: he walks from one place to the next
  name: 'Le toboggan des petits',
  art: 'toboggan',
  module: 1,
  key: stepOf('k1').key,
  bravo: `Je connais le quotient${NB}: la touche arc remonte à l’angle.`,
  lesson: {
    blocks: stepOf('k1').lesson.blocks,
    example: () =>
      `Le toboggan du parc${NB}: glissière de ${M(TOBOGGAN.L)}${NB}m, tour de ${M(TOBOGGAN.h)}${NB}m. ${M(`\\sin \\widehat{BAC} = \\dfrac{${TOBOGGAN.h}}{${TOBOGGAN.L}} = ${d(TOBOGGAN.h / TOBOGGAN.L)}`)}, et la touche arcsin remonte à l’angle${NB}: ${M(`\\arcsin(${d(TOBOGGAN.h / TOBOGGAN.L)}) = ${Math.round(deg(Math.asin(TOBOGGAN.h / TOBOGGAN.L)))}^\\circ`)}.`,
    x: 0,
  },
  scene: {
    kind: 'slope',
    skin: 'slide',
    host: 'Malik, moniteur du parc',
    look: { skin: 'brown', hair: 'black', hairStyle: 'short', outfit: 'orange' },
    goals: [
      {
        kind: 'seek',
        pool: TOBOGGANS.seek,
        need: 2,
        battery: 6,
        intro: `Malik a monté le toboggan des petits. Il a mesuré deux longueurs, mais pas l’angle que la glissière fait avec le sol. Cherche-le${NB}: règle ton angle, puis *Viser ▸*. Ton rayon part du pied de la glissière${NB}; la ligne du haut compare le quotient des deux longueurs avec celui de TON angle.`,
        again: `Un autre toboggan. Règle ton angle jusqu’à ce que les deux nombres de la ligne du haut soient les mêmes.`,
        ask: (n) => `J’ai mesuré ${given(n)}. Quel est l’angle ${asked(n)}, au degré près${NN}?`,
      },
      {
        kind: 'step',
        pool: TOBOGGANS.key,
        need: 2,
        battery: 5,
        intro: `Par essais, c’est long. La calculatrice sait remonter d’un quotient à l’angle${NB}: à côté de chaque touche ${M('\\cos')}, ${M('\\sin')}, ${M('\\tan')}, il y a la touche *arc* — ${M('\\arccos')}, ${M('\\arcsin')}, ${M('\\arctan')}. Choisis le quotient que donnent les deux longueurs, puis ta touche${NB}: la calculatrice fait TON calcul, et le parc trace l’angle qu’elle affiche.`,
        again: `Un autre toboggan. Le quotient, puis la touche qui remonte à l’angle.`,
        ask: (n) =>
          `J’ai mesuré ${given(n)}${NB}: ces deux longueurs donnent ${LINE_NAME[lineFor(n)]} de l’angle ${asked(n)}. Quelle touche donne l’angle${NN}?`,
      },
      {
        kind: 'step',
        once: true,
        pool: TOBOGGANS.once,
        intro: `Le dernier toboggan${NB}: la touche ${M('\\sin')} part d’un angle, la touche ${M('\\arcsin')} part d’un quotient. *Un seul essai*.`,
        ask: (n) => `Dernier toboggan${NB}: j’ai mesuré ${given(n)}. Calcule l’angle ${asked(n)}.`,
        evidence: (n) => numbersOf(K.mesure, [answerOf(n)]),
      },
    ],
  },
};

const filetAngle = Math.round(deg(Math.atan(FILET.h / FILET.d)));
const filet = {
  id: 'filet-d-escalade',
  travel: 'walk',
  name: 'Le filet d’escalade',
  art: 'filet',
  module: 2,
  key: stepOf('k2').key,
  bravo: `Les deux côtés connus désignent le quotient${NB}: je les nomme pour l’angle que je cherche.`,
  lesson: {
    blocks: stepOf('k2').lesson.blocks,
    example: () =>
      `Le filet du parc${NB}: pied à ${M(FILET.d)}${NB}m du poteau, accroché à ${M(FILET.h)}${NB}m. Pour l’angle ${M('\\widehat{BAC}')}, ${M('[BC]')} est opposé et ${M('[AB]')} adjacent${NB}: ${M(`\\tan \\widehat{BAC} = \\dfrac{${FILET.h}}{${FILET.d}}`)}, donc ${M(`\\widehat{BAC} \\approx ${filetAngle}^\\circ`)}.`,
    x: 0,
  },
  scene: {
    kind: 'slope',
    skin: 'ladder',
    host: 'Inès, monitrice du parc',
    look: { skin: 'light', hair: 'auburn', hairStyle: 'short', outfit: 'red' },
    goals: [
      {
        kind: 'step',
        ops: false,
        pool: FILETS.tool,
        need: 3,
        battery: 5,
        intro: `Inès tend le filet d’escalade entre le sol et un poteau. Deux longueurs sont connues, un angle est cherché — au pied du filet, ou tout en haut. Un seul des trois quotients compare les deux côtés connus. Choisis-le, puis *Calculer ▸*${NB}: le parc allume les deux côtés que ton quotient compare.`,
        again: `Un autre filet. Nomme les deux côtés connus pour l’angle cherché${NB}: quel quotient${NN}?`,
        ask: (n) => `Je connais ${given(n)}. Je cherche l’angle ${asked(n)}. Quel quotient${NN}?`,
      },
      {
        kind: 'step',
        ops: false,
        once: true,
        pool: FILETS.once,
        intro: `Le dernier filet${NB}: regarde bien quel angle est cherché. En changeant d’angle, le côté adjacent et le côté opposé échangent leurs rôles. *Un seul essai*.`,
        ask: (n) => `Dernier filet${NB}: je connais ${given(n)}, je cherche l’angle ${asked(n)}. Quel quotient${NN}?`,
        evidence: (n) => numbersOf(K.ligne, [answerOf(n)]),
      },
    ],
  },
};

const ficheAngle = deg(Math.asin(FICHE.h / FICHE.L));
const typed = (n) => `J’ai tapé ${M(n.tex)}${NB}: la calculatrice affiche ${M(`${display(n.value)}\\ldots`)}`;
const fichePlace = {
  id: 'fiche-de-securite',
  travel: 'walk',
  name: 'La fiche de sécurité',
  art: 'fichesecurite',
  module: 3,
  key: stepOf('k3').key,
  bravo: `Arrondir n’est pas couper${NB}: je regarde le chiffre qui suit celui que je garde.`,
  lesson: {
    blocks: stepOf('k3').lesson.blocks,
    example: () =>
      `La fiche du toboggan${NB}: la calculatrice affiche ${M(`${display(ficheAngle)}\\ldots`)} Au degré près${NB}: ${M(`${Math.round(ficheAngle)}^\\circ`)}, car le chiffre des dixièmes est ${M(6)}. Au dixième de degré près${NB}: ${M(`${d(tenth(ficheAngle))}^\\circ`)}, car le chiffre des centièmes est ${M(1)}.`,
    x: 0,
  },
  scene: {
    kind: 'slope',
    skin: 'slide',
    host: 'Jade, monitrice du parc',
    look: { skin: 'wheat', hair: 'black', hairStyle: 'curly', outfit: 'violet' },
    goals: [
      {
        kind: 'round',
        pool: FICHES.unit,
        need: 2,
        battery: 4,
        intro: `Jade remplit la fiche de sécurité de chaque installation. La calculatrice affiche bien trop de chiffres${NB}: sur la fiche, elle écrit l’angle au degré près. Entre quels nombres entiers se trouve la valeur affichée, et duquel est-elle le plus près${NN}? Règle ta réponse, puis *Vérifier ▸*.`,
        again: `Une autre installation. Le nombre entier de degrés le plus proche${NN}?`,
        ask: (n) => `${typed(n)} Quel angle j’écris, au degré près${NN}?`,
      },
      {
        kind: 'round',
        pool: FICHES.tenth,
        need: 2,
        battery: 4,
        intro: `Pour les installations des petits, la fiche demande plus de précision${NB}: le dixième de degré. On garde un chiffre après la virgule, et c’est le chiffre suivant qui décide.`,
        again: `Encore une. Les degrés, puis le chiffre des dixièmes.`,
        ask: (n) => `${typed(n)} Quel angle j’écris, au dixième de degré près${NN}?`,
      },
      {
        kind: 'round',
        once: true,
        pool: FICHES.once,
        intro: `La dernière ligne de la fiche${NB}: lis bien la précision demandée. *Un seul essai*.`,
        ask: (n) =>
          `Dernière ligne${NB}: ${typed(n).replace(/^J/, 'j')} Quel angle j’écris, ${n.digits ? 'au dixième de degré près' : 'au degré près'}${NN}?`,
        evidence: (n) => {
          const win = winOf({ kind: 'round' }, n);
          return numbersOf(K.arrondir, [win.u, win.t ?? 0]);
        },
      },
    ],
  },
};

const warmup = {
  id: 'echauffement',
  name: 'L’échauffement',
  art: 'warmup',
  bravo: 'Tu es prêt. Le toboggan des petits t’attend.',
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
  world: 'Le parc dans les arbres',
  hello: `Le parc dans les arbres construit son coin des petits. D’abord un échauffement${NB}: la question est en haut, les réponses arrivent sur trois voies.`,
  method: YARD.method,
  places: [
    warmup,
    toboggan,
    filet,
    fichePlace,
    rounds('carnet', 'Le carnet', 'carnet'),
    rounds('brevet', 'Le défi brevet', 'brevet'),
    rounds('fiche', 'La fiche', 'fiche'),
  ],
};
