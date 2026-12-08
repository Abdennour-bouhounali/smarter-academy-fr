/**
 * Lesson 3 of « Fonctions linéaires et affines » in « LE MONDE RÉGLABLE » (`tunable-world`, GAME_WORLD.md « Le monde
 * réglable »): the ROAD of places Zéro travels — ONE story (owner, 2026-12-04), « L’atelier d’affiches »: the print
 * workshop of the school's exhibition, from one machine to the next ON FOOT. Written by hand (the compiler's
 * `world/index.js` reads `ROAD`). Every number a person says or the world shows is DATA here or in `yard.js`;
 * `places.test.js` computes each of them again.
 * ONE UNKNOWN PER PLACE (owner, 2026-12-06: « all the manipulations are the same, just the subject is different »):
 *   1 « L’agrandisseur »               THE MULTIPLIER of an increase (P1). A machine labelled « + 20 % »: he feeds it
 *                                       posters of the width he chooses and measures what comes out; then he says by
 *                                       WHICH NUMBER it multiplies; other machines (« + 8 % »…); one launch → 🗝 hausse.
 *   2 « Le réducteur »                 THE WIDTH THAT COMES OUT of a reducing machine (P2 applied: x × (1 − t/100)).
 *                                       A machine labelled « − 20 % »: a few free prints, then other reducing machines
 *                                       whose print he ANNOUNCES by pulling the edge of the poster's outline along the
 *                                       wall's ruler; one launch → 🗝 baisse.
 *   3 « Les machines sans étiquette »  THE PERCENTAGE read in a multiplier (P3): their screen only shows it (« × 1,35 »,
 *                                       « × 0,7 »): he announces whether the poster grows or shrinks, and by which
 *                                       percentage; one launch → 🗝 taux.
 *   4–6                                 the yard's written answers, the brevet challenge, the fiche (the kit's rounds).
 */
import { numbersOf } from '../../../../../../common/gameworld/numberGallery';
import { AFFICHE, AGRANDISSEUR, QUIZ, REDUCTEUR, SANS, SKILLS, YARD, after, coef } from './yard';

const K = { hausse: 'hausse', baisse: 'baisse', taux: 'taux' };
const NB = ' '; // before : and units
const NN = ' '; // before ? ! ;
const stepOf = (id) => YARD.steps.find((s) => s.id === id);
const d = (v) => String(v).replace('.', '{,}');
const cm = (n) => `$${d(n)}$${NB}cm`;
const pct = (t) => `$${Math.abs(t)}\\,\\%$`;

// —— the numbers of each place: DATA only (`[t, x]`: a machine's percentage, signed, and the width fed, in cm) ——
/** The enlarger: the poster of its test, the machines whose multiplier he gives. */
export const HAUSSE = {
  at: 70,
  coef: [
    [30, 50],
    [8, 50],
    [45, 40],
    [5, 80],
  ],
  once: [
    [12, 50],
    [6, 50],
    [35, 40],
    [9, 100],
  ],
};
/** The reducer: the machines that reduce whose print he announces (`[t, x]`: every print a whole number of cm). */
export const BAISSE = {
  result: [
    [-25, 80],
    [-5, 60],
    [-40, 50],
    [-15, 60],
  ],
  once: [
    [-35, 80],
    [-8, 50],
    [-16, 50],
    [-4, 100],
  ],
};
/** The machines without a label: `[c]` their multiplier, in hundredths. */
export const ETIQUETTES = {
  pool: [[135], [70], [108], [92], [150]],
  once: [[115], [85], [104], [65]],
};

const agrandisseur = {
  id: 'agrandisseur',
  travel: 'walk', // indoors: he walks from one machine to the next
  name: 'L’agrandisseur',
  art: 'agrandisseur',
  modules: [0, 1],
  key: {
    id: K.hausse,
    name: 'la clé de l’augmentation',
    rule: `augmenter de $t\\,\\%$${NB}:\nmultiplier par $1 + \\dfrac{t}{100}$\n$+\\,${AGRANDISSEUR.t}\\,\\%$${NB}: $\\times\\,${d(coef(AGRANDISSEUR.t))}$`,
  },
  bravo: `L’affiche entière, plus ${pct(AGRANDISSEUR.t)} d’elle-même${NB}: la machine fait une seule multiplication, par $${d(coef(AGRANDISSEUR.t))}$.`,
  lesson: {
    blocks: stepOf('k1').lesson.blocks,
    example: () =>
      `L’agrandisseur augmente la largeur de ${pct(AGRANDISSEUR.t)}${NB}: $1 + \\dfrac{${AGRANDISSEUR.t}}{100} = ${d(coef(AGRANDISSEUR.t))}$. Une affiche de ${cm(AFFICHE)} sort à $${AFFICHE} \\times ${d(coef(AGRANDISSEUR.t))} = ${after(AFFICHE, AGRANDISSEUR.t)}$, soit ${cm(after(AFFICHE, AGRANDISSEUR.t))}.`,
    x: AFFICHE,
  },
  scene: {
    kind: 'percent',
    machine: AGRANDISSEUR,
    goals: [
      {
        kind: 'try',
        need: 3,
        battery: 6,
        intro: `Voici l’agrandisseur${NB}: son étiquette dit $+\\,${AGRANDISSEUR.t}\\,\\%$. Choisis la largeur d’une affiche, puis *Imprimer ▸*${NB}: mesure ce qui sort. Essaie *trois* largeurs différentes.`,
        ask: () => `Glisse une affiche dans la machine${NN}! Elle ressort plus large de ${pct(AGRANDISSEUR.t)}.`,
      },
      {
        kind: 'coef',
        at: HAUSSE.at,
        battery: 5,
        intro: `Ton tableau en dit assez. La machine fait *une seule multiplication*${NB}: par quel nombre${NN}? Règle-le, puis *Tester ▸*. L’atelier compare ta multiplication à l’affiche qui sort.`,
        ask: () => `Par quel nombre cette machine multiplie-t-elle la largeur${NN}?`,
      },
      {
        kind: 'coef',
        pool: HAUSSE.coef,
        need: 2,
        battery: 4,
        intro: `D’autres machines, d’autres étiquettes. Pour chacune, règle le nombre par lequel elle multiplie, puis *Tester ▸*.`,
        again: `Une autre machine. Par quel nombre multiplie-t-elle${NN}?`,
        ask: ([t]) => `Celle-ci agrandit de ${pct(t)}. Par quel nombre multiplie-t-elle la largeur${NN}?`,
      },
      {
        kind: 'coef',
        once: true,
        pool: HAUSSE.once,
        intro: `La dernière machine${NB}: *un seul essai*. Lis son étiquette et règle son coefficient du premier coup.`,
        ask: ([t]) => `Cette machine agrandit de ${pct(t)}. Par quel nombre multiplie-t-elle${NN}?`,
        evidence: ([t]) => numbersOf(K.hausse, [100 + t]),
      },
    ],
  },
};

/** « Ton exemple » of the reducer: HIS last print there (`{ t, x }`), else the reducer's own poster. */
const reducedExample = (v) => {
  const [t, x] = v && typeof v === 'object' ? [v.t, v.x] : [REDUCTEUR.t, AFFICHE];
  const y = after(x, t);
  return `Diminuer de ${pct(t)}, c’est multiplier par $1 - \\dfrac{${-t}}{100} = ${d(coef(t))}$. Ton affiche de ${cm(x)} est sortie à $${d(x)} \\times ${d(coef(t))} = ${d(y)}$, soit ${cm(y)}.`;
};

const reducteur = {
  id: 'reducteur',
  travel: 'walk',
  name: 'Le réducteur',
  art: 'reducteur',
  module: 2,
  key: {
    id: K.baisse,
    name: 'la clé de la diminution',
    rule: `diminuer de $t\\,\\%$${NB}:\nmultiplier par $1 - \\dfrac{t}{100}$\n$-\\,${-REDUCTEUR.t}\\,\\%$${NB}: $\\times\\,${d(coef(REDUCTEUR.t))}$`,
  },
  bravo: `Tu annonces l’affiche avant qu’elle sorte${NB}: avec $-\\,${-REDUCTEUR.t}\\,\\%$, il en reste $${100 + REDUCTEUR.t}\\,\\%$ — la machine multiplie par $${d(coef(REDUCTEUR.t))}$, la part qui reste.`,
  lesson: {
    blocks: stepOf('k2').lesson.blocks,
    example: reducedExample,
    x: AFFICHE,
  },
  scene: {
    kind: 'percent',
    machine: REDUCTEUR,
    goals: [
      {
        kind: 'try',
        need: 3,
        battery: 6,
        intro: `Voici le réducteur${NB}: son étiquette dit $-\\,${-REDUCTEUR.t}\\,\\%$. Choisis la largeur d’une affiche, puis *Imprimer ▸*${NB}: mesure ce qui sort. Essaie *trois* largeurs différentes.`,
        ask: () => `Cette machine-ci rend les affiches plus étroites de ${pct(REDUCTEUR.t)}. Regarde ce qui sort${NN}!`,
      },
      {
        kind: 'result',
        pool: BAISSE.result,
        need: 2,
        battery: 4,
        intro: `D’autres machines qui réduisent. Cette fois, c’est toi qui annonces ce qui va sortir${NB}: tire le bord droit de l’affiche en pointillés le long de la règle du mur (ou tape le nombre), puis *Imprimer ▸*.`,
        again: `Une autre affiche, une autre machine. Quelle largeur annonces-tu${NN}?`,
        ask: ([t, x]) =>
          `Une affiche de ${cm(x)} dans une machine qui réduit de ${pct(t)}. Quelle largeur va sortir${NN}?`,
      },
      {
        kind: 'result',
        once: true,
        pool: BAISSE.once,
        intro: `La dernière machine${NB}: *un seul essai*. Lis son étiquette et annonce la largeur qui va sortir du premier coup.`,
        ask: ([t, x]) =>
          `Une affiche de ${cm(x)} dans une machine qui réduit de ${pct(t)}. Quelle largeur va sortir${NN}?`,
        evidence: ([t, x]) => numbersOf(K.baisse, [after(x, t)]),
      },
    ],
  },
};

const etiquettes = {
  id: 'etiquettes',
  travel: 'walk',
  name: 'Les machines sans étiquette',
  art: 'etiquette',
  module: 3,
  key: {
    id: K.taux,
    name: 'la clé du pourcentage',
    rule: `coefficient plus grand que $1$${NB}: augmentation\ncoefficient plus petit que $1$${NB}: diminution\n$\\times\\,${d(SANS.up / 100)}$${NB}: $+\\,${SANS.up - 100}\\,\\%$`,
  },
  bravo: `Au-dessus de $1$, l’affiche grandit${NN}; en dessous, elle rétrécit. L’écart avec $1$ dit de quel pourcentage.`,
  lesson: {
    blocks: stepOf('k3').lesson.blocks,
    example: () =>
      `Une machine affiche $\\times\\,${d(SANS.up / 100)}$${NB}: $${d(SANS.up / 100)} - 1 = ${d((SANS.up - 100) / 100)}$, elle agrandit de $${SANS.up - 100}\\,\\%$. Une autre affiche $\\times\\,${d(SANS.down / 100)}$${NB}: $1 - ${d(SANS.down / 100)} = ${d((100 - SANS.down) / 100)}$, elle réduit de $${100 - SANS.down}\\,\\%$. Une affiche de ${cm(100)} le montre${NB}: elle sort à ${cm(SANS.up)}, puis à ${cm(SANS.down)}.`,
    x: 100,
  },
  scene: {
    kind: 'percent',
    machine: { t: SANS.up - 100 },
    goals: [
      {
        kind: 'label',
        pool: ETIQUETTES.pool,
        need: 3,
        battery: 5,
        intro: `Ces machines ont perdu leur étiquette. Leur écran n’affiche plus que le nombre par lequel elles multiplient. Annonce si l’affiche *grandit* ou *rétrécit*, et de quel pourcentage, puis *Tester ▸*${NB}: une affiche de ${cm(100)} passe dans la machine.`,
        again: `Une autre machine sans étiquette. Que fait-elle${NN}?`,
        ask: () => `Il faut refaire l’étiquette de cette machine. Agrandit-elle ou réduit-elle, et de combien${NN}?`,
      },
      {
        kind: 'label',
        once: true,
        pool: ETIQUETTES.once,
        intro: `La dernière étiquette${NB}: *un seul essai*. Lis le coefficient et annonce le pourcentage du premier coup.`,
        ask: () => `Une dernière machine. Quelle étiquette lui écris-tu${NN}?`,
        evidence: ([c]) => numbersOf(K.taux, [c > 100 ? 1 : 2, Math.abs(c - 100)]),
      },
    ],
  },
};

/** « L’échauffement » — the prerequisite test, a ride on three lanes (`tunable/warmup`): the yard's questions and skills. */
const warmup = {
  id: 'echauffement',
  name: 'L’échauffement',
  art: 'warmup',
  bravo: 'Tu es prêt. L’atelier d’affiches est au bout du couloir.',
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
  world: 'L’atelier d’affiches',
  hello: `Aujourd’hui, on prépare les affiches de l’exposition du collège. D’abord un échauffement${NB}: la question est en haut, les réponses arrivent sur trois voies.`,
  method: YARD.method,
  places: [
    warmup,
    agrandisseur,
    reducteur,
    etiquettes,
    rounds('carnet', 'Le carnet', 'carnet'),
    rounds('brevet', 'Le défi brevet', 'brevet'),
    rounds('fiche', 'La fiche', 'fiche'),
  ],
};
