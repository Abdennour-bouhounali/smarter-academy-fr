/**
 * Lesson 3 of « Trigonométrie » in « LE MONDE RÉGLABLE » (`tunable-world`, GAME_WORLD.md « Le monde réglable »): the
 * ROAD of places Zéro travels — the chapter's story, « Le parc dans les arbres »: the park raises its great mast, ON
 * FOOT from one place to the next. Written by hand (the compiler's `world/index.js` reads `ROAD`). Every triangle a
 * place shows is DATA here (`slope.js › tri`, `beside`: two data give the triangle); `places.test.js` computes each
 * of them again. No money.
 *   1 « L’atelier des cordes »   two measures are known, a third one is asked: which tool — the cosine, the sine,
 *                                 the tangent or Pythagoras (the tool alone); one launch → 🗝 outil (P1).
 *   2 « Le grand mât »           a guy-wire and its angle, then two lengths: the whole triangle, one measure at a
 *                                 time — a tool and what he does with it, the calculator computes HIS calculation
 *                                 and the park draws it; what he found is written on the figure for the next step;
 *                                 one launch → 🗝 resoudre (P2).
 *   3 « Les deux haubans »       a second wire on the other side: two right triangles share the mast. He says in
 *                                 which triangle he works; the height found in one is a datum of the other;
 *                                 one launch → 🗝 accoles (P3).
 *   4–6                          the yard's written answers, the brevet challenge, the fiche (the kit's rounds).
 */
import { numbersOf } from '../../../../../../common/gameworld/numberGallery';
import { SIDES, answerOf, beside, nameOf, tri } from '../../../../../../common/gameworld/tunable/slope/slope';
import { CORDE, HAUBANS, MAT, QUIZ, SKILLS, YARD, tenth } from './yard';

const K = { outil: 'outil', resoudre: 'resoudre', accoles: 'accoles' };
const NB = ' '; // before : and units, inside « »
const NN = ' '; // before ? ! ;
const stepOf = (id) => YARD.steps.find((s) => s.id === id);
const d = (v) => String(v).replace('.', '{,}');
const M = (s) => `$${s}$`;
const rad = (a) => (a * Math.PI) / 180;

// —— the questions of each place: DATA only ——
/** The rope workshop: two data, one item asked — the tool alone. */
export const CORDES = {
  tool: [
    { T: [tri({ d: 6, h: 8 })], want: 'L' },
    { T: [tri({ L: 10, a: 40 })], want: 'h' },
    { T: [tri({ d: 4, L: 9 })], want: 'a' },
    { T: [tri({ L: 13, d: 5 })], want: 'h' },
    { T: [tri({ d: 7, a: 35 })], want: 'h' },
    { T: [tri({ d: 5, h: 9 })], want: 'a' },
  ],
  once: [
    { T: [tri({ h: 6, L: 11 })], want: 'd' },
    { T: [tri({ L: 12, a: 55 })], want: 'd' },
    { T: [tri({ h: 7, L: 10 })], want: 'a' },
  ],
};
/**
 * A triangle solved one measure at a time: what was found is written on the figure for the next step — a step that
 * `follows` is dealt only after a hit (`slope.js › nextIndex`): a measure he missed is never told.
 */
const chain = (data, wants) => {
  const keys = Object.keys(data);
  return wants.map((want, i) => ({
    T: [tri(data, [...keys, ...wants.slice(0, i)])],
    want,
    ...(i ? { follows: true } : {}),
  }));
};
/** The great mast: a wire and its angle, then two lengths — the whole triangle. */
export const MATS = {
  angle: [...chain(MAT, ['h', 'd', 'c']), ...chain({ L: 15, a: 35 }, ['h', 'd', 'c'])],
  sides: [...chain({ d: 9, h: 12 }, ['L', 'a', 'c']), ...chain({ d: 8, h: 15 }, ['L', 'a', 'c'])],
  once: [
    { T: [tri({ h: 7, a: 25 })], want: 'L' },
    { T: [tri({ d: 8, L: 17 })], want: 'c' },
    { T: [tri({ d: 6, a: 65 })], want: 'h' },
  ],
};
/**
 * A mast and its two wires: the height in the first triangle (two data), then an item of the second one, where the
 * height is now written. `first`: the first triangle's data; `second`: the second one's datum; `want`: its item asked.
 */
const mast = (first, second, want) => {
  const X = tri(first);
  const [key] = Object.keys(second);
  return [
    { T: [X, beside(X, second)], t: 0, want: 'h' },
    { T: [{ ...X, known: [...X.known, 'h'] }, beside(X, second, [key, 'h'])], t: 1, want, follows: true },
  ];
};
/** The second step alone: the mast's height is given. */
const found = ([, { follows, ...second }]) => second;
export const DEUX = {
  pair: [
    ...mast({ d: HAUBANS.d, a: HAUBANS.a }, { a: HAUBANS.b }, 'L'),
    ...mast({ L: 15, a: 40 }, { a: 55 }, 'd'),
    ...mast({ d: 8, a: 60 }, { d: 10 }, 'a'),
    ...mast({ L: 12, a: 65 }, { a: 30 }, 'L'),
  ],
  once: [
    found(mast({ d: 5, a: 55 }, { a: 40 }, 'L')),
    found(mast({ L: 10, a: 35 }, { a: 50 }, 'd')),
    found(mast({ d: 9, a: 45 }, { d: 12 }, 'a')),
  ],
};

/** An item written on a figure, in words: « AC = 20 m », « BC ≈ 15,3 m », « l’angle BAC = 50° ». */
const item = (k, X, t) => {
  const side = SIDES.includes(k);
  const shown = side ? tenth(X[k]) : Math.round(X[k]);
  const sign = Math.abs(shown - X[k]) < 1e-9 ? '=' : '\\approx';
  return side ? `${M(`${nameOf(k, t)} ${sign} ${d(shown)}`)}${NB}m` : M(`${nameOf(k, t)} ${sign} ${shown}^\\circ`);
};
/** Everything the figure gives, over its one or two triangles (the shared mast is said once). */
const given = (n) => {
  const said = n.T.flatMap((X, t) => X.known.filter((k) => !(t === 1 && k === 'h')).map((k) => item(k, X, t)));
  return said.length > 1 ? `${said.slice(0, -1).join(', ')} et ${said[said.length - 1]}` : said[0];
};
const asked = (n) => `${SIDES.includes(n.want) ? 'la longueur' : 'l’angle'} ${M(nameOf(n.want, n.t ?? 0))}`;

const cordeH = Math.sqrt(CORDE.L ** 2 - CORDE.d ** 2);
const atelier = {
  id: 'atelier-des-cordes',
  travel: 'walk', // the park is a wood: he walks from one place to the next
  name: 'L’atelier des cordes',
  art: 'cordes',
  module: 1,
  key: stepOf('k1').key,
  bravo: `Je liste ce que je connais et ce que je cherche${NB}: la liste désigne l’outil.`,
  lesson: {
    blocks: stepOf('k1').lesson.blocks,
    example: () =>
      `Une corde de l’atelier${NB}: ${M(CORDE.L)}${NB}m de long, ancrée à ${M(CORDE.d)}${NB}m du pied. Deux longueurs connues, la hauteur cherchée${NB}: c’est le théorème de Pythagore, ${M(`BC^2 = ${CORDE.L}^2 - ${CORDE.d}^2 = ${CORDE.L ** 2 - CORDE.d ** 2}`)}, donc ${M(`BC = ${cordeH}`)}${NB}m.`,
    x: 0,
  },
  scene: {
    kind: 'slope',
    skin: 'zip',
    host: 'Malik, moniteur du parc',
    look: { skin: 'brown', hair: 'black', hairStyle: 'short', outfit: 'orange' },
    goals: [
      {
        kind: 'step',
        ops: false,
        tools: [0, 1, 2, 3],
        pool: CORDES.tool,
        need: 4,
        battery: 6,
        intro: `Malik prépare les cordes du grand mât. Pour chaque corde, deux mesures sont connues et une troisième est cherchée. Quatre outils sont sur l’établi${NB}: le cosinus, le sinus, la tangente et le théorème de Pythagore. Choisis celui qui convient, puis *Calculer ▸*${NB}: le parc allume ce que ton outil relie.`,
        again: `Une autre corde. Fais la liste${NB}: ce qui est connu, ce qui est cherché. Un angle est-il en jeu${NN}?`,
        ask: (n) => `Je connais ${given(n)}. Je cherche ${asked(n)}. Quel outil${NN}?`,
      },
      {
        kind: 'step',
        ops: false,
        tools: [0, 1, 2, 3],
        once: true,
        pool: CORDES.once,
        intro: `La dernière corde${NB}: trois longueurs en jeu, ou un angle en jeu${NN}? *Un seul essai*.`,
        ask: (n) => `Dernière corde${NB}: je connais ${given(n)}, je cherche ${asked(n)}. Quel outil${NN}?`,
        evidence: (n) => numbersOf(K.outil, [answerOf(n)]),
      },
    ],
  },
};

const matH = MAT.L * Math.sin(rad(MAT.a));
const matD = MAT.L * Math.cos(rad(MAT.a));
const grandMat = {
  id: 'grand-mat',
  travel: 'walk',
  name: 'Le grand mât',
  art: 'grandmat',
  module: 2,
  key: stepOf('k2').key,
  bravo: `Deux données, et tout le triangle se calcule${NB}: une mesure à la fois.`,
  lesson: {
    blocks: stepOf('k2').lesson.blocks,
    example: () =>
      `Le grand mât du parc${NB}: hauban de ${M(MAT.L)}${NB}m, à ${M(`${MAT.a}^\\circ`)} du sol. ${M(`BC = ${MAT.L} \\times \\sin ${MAT.a}^\\circ \\approx ${d(tenth(matH))}`)}${NB}m, ${M(`AB = ${MAT.L} \\times \\cos ${MAT.a}^\\circ \\approx ${d(tenth(matD))}`)}${NB}m et ${M(`\\widehat{ACB} = 90^\\circ - ${MAT.a}^\\circ = ${90 - MAT.a}^\\circ`)}${NB}: le triangle est résolu.`,
    x: 0,
  },
  scene: {
    kind: 'slope',
    skin: 'mast',
    host: 'Inès, monitrice du parc',
    look: { skin: 'light', hair: 'auburn', hairStyle: 'short', outfit: 'red' },
    goals: [
      {
        kind: 'step',
        tools: [0, 1, 2, 3, 4],
        pool: MATS.angle,
        need: 3,
        battery: 6,
        intro: `Inès dresse le grand mât. Un hauban est tendu${NB}: sa longueur et son angle avec le sol sont mesurés. Tout le reste se calcule, une mesure à la fois. Choisis ton outil, puis ce que tu en fais${NB}: la calculatrice fait TON calcul, et le parc trace ce qu’elle affiche.`,
        again: `La mesure suivante. Ce que tu as trouvé est maintenant écrit sur la figure.`,
        ask: (n) => `Sur la figure${NB}: ${given(n)}. Calcule ${asked(n)}.`,
      },
      {
        kind: 'step',
        tools: [0, 1, 2, 3, 4],
        pool: MATS.sides,
        need: 3,
        battery: 6,
        intro: `Un autre mât, mesuré autrement${NB}: cette fois, deux longueurs sont connues, et aucun angle. Les outils changent, la méthode reste${NB}: une mesure à la fois.`,
        again: `La mesure suivante. Ce que tu as trouvé est maintenant écrit sur la figure.`,
        ask: (n) => `Sur la figure${NB}: ${given(n)}. Calcule ${asked(n)}.`,
      },
      {
        kind: 'step',
        tools: [0, 1, 2, 3, 4],
        once: true,
        pool: MATS.once,
        intro: `Le dernier mât${NB}: fais ta liste avant de choisir. *Un seul essai*.`,
        ask: (n) => `Dernier mât${NB}: ${given(n)}. Calcule ${asked(n)}.`,
        evidence: (n) => numbersOf(K.resoudre, [answerOf(n)]),
      },
    ],
  },
};

const haubansH = HAUBANS.d * Math.tan(rad(HAUBANS.a));
const haubansL = haubansH / Math.sin(rad(HAUBANS.b));
const deuxHaubans = {
  id: 'deux-haubans',
  travel: 'walk',
  name: 'Les deux haubans',
  art: 'haubans',
  module: 3,
  key: stepOf('k3').key,
  bravo: `Le côté commun fait le lien${NB}: trouvé dans un triangle, il sert dans l’autre.`,
  lesson: {
    blocks: stepOf('k3').lesson.blocks,
    example: () =>
      `Les deux haubans du parc${NB}: dans ${M('ABC')}, ${M(`BC = ${HAUBANS.d} \\times \\tan ${HAUBANS.a}^\\circ \\approx ${d(tenth(haubansH))}`)}${NB}m. Le mât est aussi un côté de ${M('BCD')}${NB}: ${M(`CD = BC \\div \\sin ${HAUBANS.b}^\\circ \\approx ${d(tenth(haubansL))}`)}${NB}m.`,
    x: 0,
  },
  scene: {
    kind: 'slope',
    skin: 'mast',
    host: 'Jade, monitrice du parc',
    look: { skin: 'wheat', hair: 'black', hairStyle: 'curly', outfit: 'violet' },
    goals: [
      {
        kind: 'step',
        tools: [0, 1, 2, 3],
        pool: DEUX.pair,
        need: 4,
        battery: 7,
        intro: `Jade tend un second hauban, de l’autre côté du mât. Deux triangles rectangles sont accolés${NB}: ${M('ABC')} et ${M('BCD')}. Le mât ${M('[BC]')} appartient aux deux. Dis dans quel triangle tu travailles, choisis ton outil et ce que tu en fais, puis *Calculer ▸*.`,
        again: `La suite. Regarde dans quel triangle deux données sont connues.`,
        ask: (n) => `Sur la figure${NB}: ${given(n)}. Calcule ${asked(n)}.`,
      },
      {
        kind: 'step',
        tools: [0, 1, 2, 3],
        once: true,
        pool: DEUX.once,
        intro: `Le dernier mât${NB}: sa hauteur est déjà trouvée. Un angle et un côté ne vont ensemble que s’ils sont dans le même triangle. *Un seul essai*.`,
        ask: (n) => `Dernier mât${NB}: ${given(n)}. Calcule ${asked(n)}.`,
        evidence: (n) => numbersOf(K.accoles, [answerOf(n)]),
      },
    ],
  },
};

const warmup = {
  id: 'echauffement',
  name: 'L’échauffement',
  art: 'warmup',
  bravo: 'Tu es prêt. L’atelier des cordes t’attend.',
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
  hello: `Le parc dans les arbres dresse son grand mât. D’abord un échauffement${NB}: la question est en haut, les réponses arrivent sur trois voies.`,
  method: YARD.method,
  places: [
    warmup,
    atelier,
    grandMat,
    deuxHaubans,
    rounds('carnet', 'Le carnet', 'carnet'),
    rounds('brevet', 'Le défi brevet', 'brevet'),
    rounds('fiche', 'La fiche', 'fiche'),
  ],
};
