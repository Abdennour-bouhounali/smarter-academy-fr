/**
 * Lesson 1 of « Trigonométrie » in « LE MONDE RÉGLABLE » (`tunable-world`, GAME_WORLD.md « Le monde réglable »): the
 * ROAD of places Zéro travels — ONE story for the chapter, « Le parc dans les arbres »: a treetop adventure park, ON
 * FOOT from one tree to the next. Written by hand (the compiler's `world/index.js` reads `ROAD`). Every triangle a
 * place shows is DATA here (`slope.js › tri`: two data give the triangle); `places.test.js` computes each of them
 * again. No money.
 *   1 « La première tyrolienne »  a cable, a trunk, the ground: he gives each side its name for the angle that is
 *                                  marked — the park tries his names one after the other; one launch → 🗝 cotes (P1).
 *   2 « Les deux câbles »         a second cable k times as long must have the same slope: its height (or its
 *                                  ground) is his to find — same angle, same quotient; the words cosinus, sinus,
 *                                  tangente come after, and he writes each as a quotient of sides; one launch
 *                                  → 🗝 rapports (P2).
 *   3 « L’échelle de corde »      an angle, a known length, a length asked: which line links them (the tool alone);
 *                                  one launch → 🗝 choisir (P3).
 *   4 « La grande descente »      the calculator computes what HE composes — the known length times or divided by
 *                                  the line — and the park draws the side at his value; when the triangle closes,
 *                                  Zéro rides down the cable; one launch → 🗝 longueur (P4).
 *   5–7                           the yard's written answers, the brevet challenge, the fiche (the kit's rounds).
 */
import { numbersOf } from '../../../../../../common/gameworld/numberGallery';
import { SIDES, answerOf, nameOf, tri, winOf } from '../../../../../../common/gameworld/tunable/slope/slope';
import { DESCENTE, DOUBLE, ECHELLE, PETITE, QUIZ, SKILLS, SOL, YARD, tenth } from './yard';

const K = { cotes: 'cotes', rapports: 'rapports', choisir: 'choisir', longueur: 'longueur' };
const NB = '\u00a0'; // before : and units, inside « »
const NN = '\u202f'; // before ? ! ;
const stepOf = (id) => YARD.steps.find((s) => s.id === id);
const d = (v) => String(v).replace('.', '{,}');
const M = (s) => `$${s}$`;
const ALL = ['d', 'h', 'L'];
/** A triangle whose three whole lengths are written. */
const whole = (dd, h) => tri({ d: dd, h }, ALL);
/** A triangle drawn without any number: its sides are to be named. */
const bare = (dd, h) => tri({ d: dd, h }, []);
const LINE_NAME = ['le cosinus', 'le sinus', 'la tangente'];
const LINE_TEX = ['\\cos', '\\sin', '\\tan'];

// —— the questions of each place: DATA only ——
/** The first zip-line: triangles to name, for the angle at the anchor (`a`) or at the platform (`c`). */
export const TYROLIENNE = {
  name: [
    { T: [bare(12, 5)], corner: 'a' },
    { T: [bare(4, 3)], corner: 'c' },
    { T: [bare(8, 6)], corner: 'a' },
    { T: [bare(15, 8)], corner: 'c' },
  ],
  once: [
    { T: [bare(5, 12)], corner: 'c' },
    { T: [bare(8, 15)], corner: 'a' },
    { T: [bare(12, 9)], corner: 'c' },
  ],
};
/** The two cables: a cable k times as long with the same slope; then the lines written as quotients. */
export const CABLES = {
  same: [
    { T: [whole(PETITE.d, PETITE.h)], k: DOUBLE, want: 'h' },
    { T: [whole(12, 5)], k: 2, want: 'h' },
    { T: [whole(8, 6)], k: 3, want: 'd' },
    { T: [whole(15, 8)], k: 2, want: 'h' },
  ],
  ratio: [
    { T: [whole(PETITE.d, PETITE.h)], corner: 'a', line: 1 },
    { T: [whole(12, 5)], corner: 'a', line: 0 },
    { T: [whole(8, 6)], corner: 'a', line: 2 },
    { T: [whole(15, 8)], corner: 'c', line: 1 },
    { T: [whole(5, 12)], corner: 'c', line: 0 },
  ],
  once: [
    { T: [whole(8, 15)], corner: 'c', line: 2 },
    { T: [whole(12, 5)], corner: 'a', line: 2 },
    { T: [whole(PETITE.d, PETITE.h)], corner: 'c', line: 1 },
  ],
};
/** The rope ladder: an angle and a length are known, a length is asked — the line alone. */
export const ECHELLES = {
  tool: [
    { T: [tri(ECHELLE)], want: 'h' },
    { T: [tri({ d: 5, a: 55 })], want: 'h' },
    { T: [tri({ L: 8, a: 60 })], want: 'd' },
    { T: [tri({ h: 6, a: 65 })], want: 'L' },
    { T: [tri({ d: 3, a: 68 })], want: 'L' },
  ],
  once: [
    { T: [tri({ h: 7, a: 62 })], want: 'd' },
    { T: [tri({ L: 9, a: 58 })], want: 'h' },
    { T: [tri({ d: 4, a: 66 })], want: 'L' },
  ],
};
/** The great descent: the asked length on top of the quotient (he multiplies), then below (he divides). */
export const DESCENTES = {
  times: [
    { T: [tri(DESCENTE)], want: 'h' },
    { T: [tri({ L: 20, a: 25 })], want: 'd' },
    { T: [tri({ d: 15, a: 28 })], want: 'h' },
    { T: [tri({ L: 16, a: 40 })], want: 'h' },
  ],
  divide: [
    { T: [tri(SOL)], want: 'L' },
    { T: [tri({ h: 6, a: 30 })], want: 'L' },
    { T: [tri({ h: 5, a: 32 })], want: 'd' },
    { T: [tri({ d: 18, a: 20 })], want: 'L' },
  ],
  once: [
    { T: [tri({ L: 25, a: 22 })], want: 'h' },
    { T: [tri({ d: 14, a: 36 })], want: 'L' },
    { T: [tri({ h: 9, a: 27 })], want: 'L' },
  ],
};

const angleOf = (n) => M(nameOf(n.corner));
const wanted = (n) => M(nameOf(n.want));
/** What a step's figure gives, in words: « l’angle de 35° et AC = 12 m ». */
const given = (n) => {
  const X = n.T[0];
  const len = X.known.find((k) => SIDES.includes(k));
  const ang = X.known.find((k) => !SIDES.includes(k));
  return `l’angle ${M(`${nameOf(ang)} = ${d(X[ang])}^\\circ`)} et ${M(`${nameOf(len)} = ${d(X[len])}`)}${NB}m`;
};

const tyrolienne = {
  id: 'premiere-tyrolienne',
  travel: 'walk', // the park is a wood: he walks from one tree to the next
  name: 'La première tyrolienne',
  art: 'tyrolienne',
  module: 1,
  key: stepOf('k1').key,
  bravo: `Hypoténuse, côté adjacent, côté opposé${NB}: je les nomme pour l’angle que je regarde, avant tout calcul.`,
  lesson: {
    blocks: stepOf('k1').lesson.blocks,
    example: () =>
      `Au parc, la tyrolienne ${M('ABC')}${NB}: pour l’angle ${M('\\widehat{BAC}')}, le câble ${M('[AC]')} est l’hypoténuse, le sol ${M('[AB]')} le côté adjacent, le tronc ${M('[BC]')} le côté opposé. Pour l’angle ${M('\\widehat{ACB}')}, le tronc devient le côté adjacent.`,
    x: 0,
  },
  scene: {
    kind: 'slope',
    skin: 'zip',
    host: 'Jade, monitrice du parc',
    look: { skin: 'wheat', hair: 'black', hairStyle: 'curly', outfit: 'violet' },
    goals: [
      {
        kind: 'sides',
        pool: TYROLIENNE.name,
        need: 2,
        battery: 4,
        intro: `Un câble, un tronc, le sol${NB}: un triangle rectangle. Pour parler d’un angle, les monitrices donnent un nom à chaque côté${NB}: l’hypoténuse, le côté adjacent — celui qui touche l’angle —, le côté opposé — celui d’en face. Nomme les trois côtés pour l’angle marqué, puis *Essayer ▸*.`,
        again: `Une autre tyrolienne, un autre angle marqué. Trois côtés, trois noms.`,
        ask: (n) =>
          `Pour l’angle ${angleOf(n)}, quel côté est l’hypoténuse, lequel est adjacent, lequel est opposé${NN}?`,
      },
      {
        kind: 'sides',
        once: true,
        pool: TYROLIENNE.once,
        intro: `Regarde bien quel angle est marqué${NB}: en changeant d’angle, le côté adjacent et le côté opposé échangent leurs rôles. La dernière tyrolienne${NB}: *un seul essai*.`,
        ask: (n) => `Dernière tyrolienne${NB}: les trois noms pour l’angle ${angleOf(n)}${NN}?`,
        evidence: (n) => {
          const win = winOf({ kind: 'sides' }, n);
          return numbersOf(
            K.cotes,
            SIDES.map((s) => win[s]),
          );
        },
      },
    ],
  },
};

const cables = {
  id: 'deux-cables',
  travel: 'walk',
  name: 'Les deux câbles',
  art: 'deuxcables',
  module: 2,
  key: stepOf('k2').key,
  bravo: `Même angle, mêmes quotients${NB}: le cosinus, le sinus et la tangente ne dépendent que de l’angle.`,
  lesson: {
    blocks: stepOf('k2').lesson.blocks,
    example: () =>
      `Les deux câbles du parc${NB}: ${M(`\\dfrac{${PETITE.h}}{${PETITE.L}} = \\dfrac{${DOUBLE * PETITE.h}}{${DOUBLE * PETITE.L}} = ${d(PETITE.h / PETITE.L)}`)}, c’est le sinus de leur angle avec le sol. Son cosinus${NB}: ${M(`\\dfrac{${PETITE.d}}{${PETITE.L}} = ${d(PETITE.d / PETITE.L)}`)}. Sa tangente${NB}: ${M(`\\dfrac{${PETITE.h}}{${PETITE.d}} = ${d(PETITE.h / PETITE.d)}`)}.`,
    x: 0,
  },
  scene: {
    kind: 'slope',
    skin: 'zip',
    host: 'Malik, moniteur du parc',
    look: { skin: 'brown', hair: 'black', hairStyle: 'short', outfit: 'orange' },
    goals: [
      {
        kind: 'same',
        pool: CABLES.same,
        need: 2,
        battery: 4,
        intro: `Malik veut tendre un second câble, plus long, avec exactement la même pente que le premier. Règle la longueur qui manque au grand triangle, puis *Tendre ▸*${NB}: le parc tend ton câble et mesure son angle.`,
        again: `Deux autres câbles. Même pente${NB}: quelle longueur manque${NN}?`,
        ask: (n) =>
          n.want === 'h'
            ? `Mon second câble mesure ${M(n.k * n.T[0].L)}${NB}m. À quelle hauteur dois-je fixer sa plateforme pour qu’il ait la même pente${NN}?`
            : `Mon second câble mesure ${M(n.k * n.T[0].L)}${NB}m. À quelle distance du tronc dois-je l’ancrer pour qu’il ait la même pente${NN}?`,
      },
      {
        kind: 'ratio',
        pool: CABLES.ratio,
        need: 3,
        battery: 5,
        intro: `Même angle, même quotient${NB}: ces quotients appartiennent à l’angle, et ils ont un nom. Le *cosinus*${NB}: côté adjacent sur hypoténuse. Le *sinus*${NB}: côté opposé sur hypoténuse. La *tangente*${NB}: côté opposé sur côté adjacent. Choisis le côté du haut et le côté du bas, puis *Calculer ▸*.`,
        again: `Un autre quotient à écrire avec les côtés du triangle.`,
        ask: (n) =>
          `Écris ${LINE_NAME[n.line]} de l’angle ${angleOf(n)}${NB}: quel côté en haut, quel côté en bas${NN}?`,
      },
      {
        kind: 'ratio',
        once: true,
        pool: CABLES.once,
        intro: `Le dernier quotient${NB}: nomme d’abord les trois côtés pour l’angle demandé. *Un seul essai*.`,
        ask: (n) =>
          `Dernier quotient${NB}: ${M(`${LINE_TEX[n.line]} ${nameOf(n.corner)}`)}, quel côté sur quel côté${NN}?`,
        evidence: (n) => {
          const win = winOf({ kind: 'ratio' }, n);
          return numbersOf(K.rapports, [win.top, win.bottom]);
        },
      },
    ],
  },
};

const echelle = {
  id: 'echelle-de-corde',
  travel: 'walk',
  name: 'L’échelle de corde',
  art: 'echellecorde',
  module: 3,
  key: stepOf('k3').key,
  bravo: `Le côté connu et le côté cherché désignent le quotient${NB}: je les nomme d’abord.`,
  lesson: {
    blocks: stepOf('k3').lesson.blocks,
    example: () =>
      `L’échelle de ${M(ECHELLE.L)}${NB}m, à ${M(`${ECHELLE.a}^\\circ`)} du sol${NB}: l’échelle est l’hypoténuse, la hauteur cherchée ${M('BC')} est le côté opposé. Le quotient qui les contient est le sinus${NB}: ${M(`\\sin ${ECHELLE.a}^\\circ = \\dfrac{BC}{${ECHELLE.L}}`)}.`,
    x: 0,
  },
  scene: {
    kind: 'slope',
    skin: 'ladder',
    host: 'Inès, à la cabane',
    look: { skin: 'light', hair: 'auburn', hairStyle: 'short', outfit: 'red' },
    goals: [
      {
        kind: 'step',
        ops: false,
        pool: ECHELLES.tool,
        need: 3,
        battery: 5,
        intro: `Une échelle de corde monte à la cabane. On connaît un angle et une longueur${NB}; une autre longueur est cherchée. Un seul des trois quotients contient à la fois le côté connu et le côté cherché. Choisis-le, puis *Calculer ▸*${NB}: le parc allume les deux côtés que ton quotient relie.`,
        again: `Une autre échelle. Quel quotient relie ce qui est connu et ce qui est cherché${NN}?`,
        ask: (n) => `Je connais ${given(n)}. Je cherche ${wanted(n)}. Quel quotient${NN}?`,
      },
      {
        kind: 'step',
        ops: false,
        once: true,
        pool: ECHELLES.once,
        intro: `La dernière échelle${NB}: nomme le côté connu et le côté cherché pour l’angle connu, ils désignent le quotient. *Un seul essai*.`,
        ask: (n) => `Dernière échelle${NB}: je connais ${given(n)}, je cherche ${wanted(n)}. Quel quotient${NN}?`,
        evidence: (n) => numbersOf(K.choisir, [answerOf(n)]),
      },
    ],
  },
};

const descenteH = tenth(DESCENTE.L * Math.sin((DESCENTE.a * Math.PI) / 180));
const solL = tenth(SOL.d / Math.cos((SOL.a * Math.PI) / 180));
const descente = {
  id: 'grande-descente',
  travel: 'walk',
  name: 'La grande descente',
  art: 'descente',
  module: 4,
  key: stepOf('k4').key,
  bravo: `En haut du quotient, je multiplie${NB}; en bas, je divise. Et je vérifie${NB}: l’hypoténuse est le plus long côté.`,
  lesson: {
    blocks: stepOf('k4').lesson.blocks,
    example: () =>
      `La grande descente${NB}: ${M(`BC = ${DESCENTE.L} \\times \\sin ${DESCENTE.a}^\\circ \\approx ${d(descenteH)}`)}${NB}m — la hauteur est en haut du quotient. L’autre câble${NB}: ${M(`AC = ${SOL.d} \\div \\cos ${SOL.a}^\\circ \\approx ${d(solL)}`)}${NB}m — le câble est en bas du quotient.`,
    x: 0,
  },
  scene: {
    kind: 'slope',
    skin: 'zip',
    host: 'Jade, monitrice du parc',
    look: { skin: 'wheat', hair: 'black', hairStyle: 'curly', outfit: 'violet' },
    goals: [
      {
        kind: 'step',
        ride: true,
        pool: DESCENTES.times,
        need: 2,
        battery: 5,
        intro: `La grande descente se prépare au calcul. Choisis ton quotient, puis ce que tu en fais${NB}: multiplier la longueur connue par lui, ou la diviser. La calculatrice fait TON calcul, et le parc trace le côté à cette longueur. Si le triangle se ferme, tu descends.`,
        again: `Une autre descente à préparer. Ton quotient, puis ton opération.`,
        ask: (n) => `Je connais ${given(n)}. Calcule ${wanted(n)}${NB}: quel quotient, et multiplier ou diviser${NN}?`,
      },
      {
        kind: 'step',
        ride: true,
        pool: DESCENTES.divide,
        need: 2,
        battery: 5,
        intro: `Attention${NB}: la longueur cherchée n’est pas toujours en haut du quotient. Écris le quotient dans ta tête avec les deux côtés, et regarde où se trouve la longueur cherchée.`,
        again: `Encore une. Où est la longueur cherchée dans ton quotient${NB}: en haut ou en bas${NN}?`,
        ask: (n) => `Je connais ${given(n)}. Calcule ${wanted(n)}${NB}: quel quotient, et multiplier ou diviser${NN}?`,
      },
      {
        kind: 'step',
        ride: true,
        once: true,
        pool: DESCENTES.once,
        intro: `La dernière descente, la plus longue du parc${NB}: *un seul essai*.`,
        ask: (n) => `Dernière descente${NB}: je connais ${given(n)}. Calcule ${wanted(n)}.`,
        evidence: (n) => numbersOf(K.longueur, [answerOf(n)]),
      },
    ],
  },
};

const warmup = {
  id: 'echauffement',
  name: 'L’échauffement',
  art: 'warmup',
  bravo: 'Tu es prêt. La première tyrolienne t’attend.',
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
  hello: `Bienvenue au parc dans les arbres. D’abord un échauffement${NB}: la question est en haut, les réponses arrivent sur trois voies.`,
  method: YARD.method,
  places: [
    warmup,
    tyrolienne,
    cables,
    echelle,
    descente,
    rounds('carnet', 'Le carnet', 'carnet'),
    rounds('brevet', 'Le défi brevet', 'brevet'),
    rounds('fiche', 'La fiche', 'fiche'),
  ],
};
