/**
 * « La leçon au tableau » of this lesson — the STEPS the class goes through together (CLASS_SESSION.md §5ter). The kinds
 * of step and what the board does with each: `features/classSession/lessonScripts.js`. Reached only through the lesson's
 * pack (`lesson.pack.js › board.script`).
 *
 * Built from the lesson's own keys (`world/yard.js`, in the order of the student's gallery): 1 `tableau` (each value
 * computed fills a column, each column places a point), 2 `image` (read from the horizontal axis up to the curve),
 * 3 `antecedents` (the line at the height $y$, one antecedent where it meets the curve), 4 `sens` (a reading said with
 * the units of its axes). The hour runs on the board's OWN curve — a camera drone, its altitude $d(x) = 4x(9 - x)$ in
 * metres $x$ minutes after take-off — never the student's battery ($5x(8 - x)$) or hike ($x(10 - x)$), never a curve of
 * the bank or the revision page (`board.test.js` checks it):
 *   1 the values minute by minute, the class computes $d(3)$ — the point appears — then which points are on the curve
 *     (the curve comes down as it went up); then the key's name (`tableau`);
 *   2 the whole curve: the altitude after 7 minutes, read; then the name (`image`);
 *   3 at what minutes the drone is at 72 m: two of them; then the name (`antecedents`);
 *   4 $d(2) = 56$ said in a sentence: which labels, with which units; then the name (`sens`).
 * The hour OPENS on the student's own situation (`situation`, on its plain card: the world `number-gallery` draws no
 * bridge, `lessonScripts.js › boardAskOf`): the gallery's first wall, the phone's battery $f(x) = 5x(8 - x)$, its points
 * for 0, 1 and 2 hours, and the hour the class computes, 3 (`world/yard.js › BATTERY`, `TRACES[0]`) — quoted from the
 * world on purpose. Then EVERY `ask` carries its figure: the drone's
 * curve as a line chart (`components/statChart.js`, type `line`: the computed points joined, an axis grid every 2 m),
 * drawn by the practice space's StatementFigure; a card then agrees when it is in `answer`. The chart joins the points
 * minute by minute: between 4 and 5 minutes it shows a flat top at 80 m, while $d(4{,}5) = 81$ — the memo's extension
 * asks the class to compute it.
 * No `forge` / `bridges` step: the keys are forged by each student in his world. A `cue` is at most 70 characters;
 * nothing the class reads before a name holds that name (the words of each key are listed in the test).
 */
import { listFr } from '../../../../../../common/gameworld/kit/authoring/numbers';
import { BATTERY, TRACES } from '../world/yard';

/**
 * The gallery's opening (`world/yard.js`): the phone's battery, the hours already placed (before the first hour the
 * wall asks the student to compute, 3) and that hour — the world's words and numbers.
 */
const ASKED = TRACES[0].ask[1];
export const OPENING = {
  shown: Array.from({ length: ASKED }, (_, x) => x),
  x: ASKED,
  y: BATTERY.f(ASKED),
};
/** The battery's curve as the practice space draws a line chart: the points of the given hours, joined. */
export const batteryChart = (xs) => ({
  kind: 'chart',
  type: 'line',
  ariaLabel: 'Courbe de la batterie du téléphone, en pourcentage, en fonction du temps, en heures.',
  xTitle: 'temps (h)',
  yTitle: 'batterie (%)',
  x: { min: 0, max: BATTERY.xMax, step: 1 },
  y: { max: BATTERY.yMax, step: BATTERY.yStep, minor: BATTERY.yStep / BATTERY.snap }, // a line every 5 %
  points: xs.map((x) => [x, BATTERY.f(x)]),
});

/** The four keys of the lesson (the tablets of the student's world), in the order of his road. */
export const KEYS = ['tableau', 'image', 'antecedents', 'sens'];

/** The board's numbers — ONE place: the script, the memo and the tests read them from here. */
export const BOARD = {
  /** The drone: d(x) = k·x·(top − x) metres, x minutes after take-off, from 0 to `top` minutes. */
  drone: { name: 'd', k: 4, top: 9 },
  /** 1 · the minutes already computed, then the one the class computes. */
  tableau: { known: [0, 1, 2], x: 3, options: [18, 33, 72, 108] },
  /** 1 · which points are on the curve (x ; y). */
  points: {
    options: [
      [4, 80],
      [5, 80],
      [6, 70],
    ],
  },
  /** 2 · the altitude read after 7 minutes. */
  image: { x: 7, options: [32, 56, 60, 72] },
  /** 3 · the minutes when the drone is at 72 m. */
  antecedents: { y: 72, options: [1, 2, 3, 4, 5, 6] },
  /** 4 · the labels of the sentence for d(2). */
  sens: { x: 2 },
};
const { drone: D, tableau: TB, points: PT, image: IM, antecedents: AN, sens: SE } = BOARD;

/** The drone's altitude, in metres, after x minutes. */
export const d = (x) => D.k * x * (D.top - x);
const minutes = Array.from({ length: D.top + 1 }, (_, i) => i);
const calc = (x) => `${D.name}(${x}) = ${D.k} \\times ${x} \\times ${D.top - x} = ${d(x)}`;
const pointText = ([x, y]) => `(${x}\u202f;\u00a0${y})`;
const pointTex = ([x, y]) => `(${x}\\,;\\,${y})`;

/** The drone's curve as the practice space draws a line chart: the points of the given minutes, joined. */
export const curve = (xs) => ({
  kind: 'chart',
  type: 'line',
  ariaLabel: 'Courbe de l’altitude du drone, en mètres, en fonction du temps, en minutes.',
  xTitle: 'temps (min)',
  yTitle: 'altitude (m)',
  x: { min: 0, max: D.top, step: 1 },
  y: { max: 90, step: 10, minor: 5 },
  points: xs.map((x) => [x, d(x)]),
});

// the answers, computed
const D3 = d(TB.x);
const ON = PT.options.filter(([x, y]) => d(x) === y);
const READ = d(IM.x);
const ANTE = AN.options.filter((x) => d(x) === AN.y);
const LABELS = { x: `${SE.x} min`, y: `${d(SE.x)} m` };
const SENS_OPTIONS = [`${SE.x} min`, `${SE.x} m`, `${d(SE.x)} min`, `${d(SE.x)} m`];

/** The words of the cards: the choices are altitudes, points, minutes and labels, never planks (A10). */
const ALT_WORDS = { card: 'Altitude', held: 'Elle convient', fell: 'Elle ne convient pas' };
const POINT_WORDS = { card: 'Point', held: 'Sur la courbe', fell: 'Hors de la courbe' };
const MIN_WORDS = { card: 'Minute', held: 'Elle convient', fell: 'Elle ne convient pas' };
const LABEL_WORDS = { card: 'Étiquette', held: 'Dans la phrase', fell: 'Pas dans cette phrase' };

export const SCRIPT = {
  title: 'Lire une fonction dans un tableau ou sur une courbe',
  steps: [
    // 0 · the real situation the gallery opens with: the phone's battery (`world/yard.js › BATTERY`, `TRACES[0]`)
    {
      id: 'situation',
      kind: 'situation',
      chapter: 'On découvre',
      title: 'La batterie du téléphone',
      text: `Ton téléphone se recharge sur la batterie externe ; quand elle est vide, il se décharge. $f(x) = ${BATTERY.tex}$ : sa batterie en %, au bout de $x$ heures.`,
      figure: batteryChart(OPENING.shown),
      facts: [`$f(x) = ${BATTERY.tex}$`, '$x$ en heures', '$f(x)$ en %'],
      question: `À combien est la batterie au bout de $${OPENING.x}$ heures ?`,
      after: `$f(${OPENING.x}) = 5 \\times ${OPENING.x} \\times ${8 - OPENING.x} = ${OPENING.y}$ : au bout de $${OPENING.x}$ heures, la batterie est à $${OPENING.y}$ %.`,
      cue: 'Qui calcule ? Que calcule-t-on en premier ?',
    },
    // 1 · the values, minute by minute
    {
      id: 'minute-par-minute',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Le drone, minute par minute',
      text: `Un drone filme un concert. Son altitude, en mètres, au bout de $x$ minutes : $${D.name}(x) = ${D.k}x(${D.top} - x)$. On a calculé $${TB.known.map((x) => `${D.name}(${x}) = ${d(x)}`).join('$, $')}$ et placé les points.`,
      question: `Quelle altitude pour $x = ${TB.x}$ ?`,
      a: D3,
      options: TB.options,
      answer: [D3],
      figure: curve(TB.known),
      figureAfter: curve([...TB.known, TB.x]),
      words: ALT_WORDS,
      after: `$${calc(TB.x)}$ : le point $${pointTex([TB.x, D3])}$ rejoint la courbe.`,
      cue: 'Qui a oublié la parenthèse ? Qui a additionné au lieu de multiplier ?',
    },
    {
      id: 'quels-points',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Les points suivants',
      text: `On continue le calcul pour les minutes suivantes, jusqu’à $${D.top}$ minutes.`,
      question: 'Lesquels de ces points sont sur la courbe du drone ?',
      a: 0,
      options: PT.options.map(pointText),
      answer: ON.map(pointText),
      figure: curve([...TB.known, TB.x]),
      figureAfter: curve(minutes),
      words: POINT_WORDS,
      after: `${PT.options.map(([x]) => `$${calc(x)}$`).join(' ; ')}. La courbe redescend comme elle est montée.`,
      cue: 'Qui a calculé l’altitude ? Qui a seulement regardé le dessin ?',
    },
    {
      id: 'name-1',
      kind: 'name',
      chapter: 'On nomme',
      tablet: KEYS[0],
      recall: ['colonne'],
      cue: 'Quelles valeurs de $x$ choisir pour tracer une courbe ? Combien ?',
    },
    // 2 · an altitude read
    {
      id: 'lire-l-altitude',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Lire une altitude',
      text: 'Voici toute la courbe du drone. On ne calcule plus : on lit.',
      question: `À quelle altitude est le drone au bout de $${IM.x}$ minutes ?`,
      a: READ,
      options: IM.options,
      answer: [READ],
      figure: curve(minutes),
      words: ALT_WORDS,
      after: `Au-dessus de $${IM.x}$ minutes, la courbe est à $${READ}$ m. Le calcul le confirme : $${calc(IM.x)}$.`,
      cue: 'D’où partir pour lire ? Où s’arrêter ?',
    },
    {
      id: 'name-2',
      kind: 'name',
      chapter: 'On nomme',
      tablet: KEYS[1],
      recall: ['axe horizontal'],
      cue: 'Lisez l’altitude au bout de 1 minute, puis de 8 minutes.',
    },
    // 3 · the minutes read
    {
      id: 'a-72-metres',
      kind: 'ask',
      chapter: 'On découvre',
      title: `Le drone à ${AN.y} m`,
      text: `Le réalisateur veut filmer depuis $${AN.y}$ m de haut.`,
      question: `À quelles minutes le drone est-il à $${AN.y}$ m ?`,
      a: AN.y,
      options: AN.options,
      answer: ANTE,
      figure: curve(minutes),
      words: MIN_WORDS,
      after: `La ligne à $${AN.y}$ m rencontre la courbe deux fois : $${D.name}(${ANTE[0]}) = ${AN.y}$ et $${D.name}(${ANTE[1]}) = ${AN.y}$. Le drone y passe en montant, puis en descendant.`,
      cue: 'Qui a trouvé un seul moment ? Et à 80 m, combien de moments ?',
    },
    {
      id: 'name-3',
      kind: 'name',
      chapter: 'On nomme',
      tablet: KEYS[2],
      recall: ['touche la courbe'],
      cue: 'Avec la courbe : quels nombres ont pour image 32 ?',
    },
    // 4 · a reading said with its units
    {
      id: 'la-phrase',
      kind: 'ask',
      chapter: 'On découvre',
      title: 'Le dire au réalisateur',
      text: `On a lu $${D.name}(${SE.x}) = ${d(SE.x)}$. Le réalisateur ne lit pas les fonctions : il faut une phrase, « Au bout de …, le drone vole à … ».`,
      question: 'Quelles étiquettes vont dans la phrase ?',
      a: 0,
      options: SENS_OPTIONS,
      answer: [LABELS.x, LABELS.y],
      figure: curve(minutes),
      words: LABEL_WORDS,
      after: `Au bout de ${LABELS.x}, le drone vole à ${LABELS.y} : $${SE.x}$ se lit sur l’axe du temps, en minutes, $${d(SE.x)}$ sur l’axe de l’altitude, en mètres.`,
      cue: 'Que dirait la phrase avec 56 minutes ? Est-ce possible ?',
    },
    {
      id: 'name-4',
      kind: 'name',
      chapter: 'On nomme',
      tablet: KEYS[3],
      recall: ['unité'],
      cue: 'Dites $d(7) = 56$ au réalisateur, avec les unités.',
    },
    // the copybook
    {
      id: 'trace-1',
      kind: 'trace',
      chapter: 'On écrit',
      title: 'Dans le cahier : les clés 1 et 2',
      tablets: [KEYS[0], KEYS[1]],
      cue: 'Après la copie : qui lit $d(6)$ sur la courbe, sans calculer ?',
    },
    {
      id: 'trace-2',
      kind: 'trace',
      chapter: 'On écrit',
      title: 'Dans le cahier : les clés 3 et 4',
      tablets: [KEYS[2], KEYS[3]],
      cue: 'Après la copie : combien d’antécédents a 80 ? Et 90 ?',
    },
  ],
};

/** For the memo and the tests: what the board computes. */
export const FACTS = {
  values: minutes.map(d),
  d3: D3,
  on: ON,
  read: READ,
  antecedents: ANTE,
  antecedentsText: listFr(ANTE.map(String)),
  labels: LABELS,
};
