/**
 * Lesson 3 of « La notion de fonction » in « LE MONDE RÉGLABLE » (`tunable-world`, GAME_WORLD.md « Le monde réglable »
 * › `blackbox`, `solve`, `gate`): the ROAD of places Zéro rides through — « La boîte noire » (proposition D), one
 * unknown per place since 2026-12-06 (GAME_WORLD.md « Lesson C »). Written by hand (the
 * compiler's `world/index.js` reads `ROAD`). The functions are the yard's (`yard.js › PIPES, PRODUCTS, CHECKS` —
 * imported, never copied); every number a person asks or the world shows is COMPUTED from them (`places.test.js`
 * checks it independently).
 *   0 « L'échauffement »      the prerequisite test as a ride (kind `warmup`): what the two earlier lessons of the
 *                             chapter taught (an antecedent in « g(7) = 31 », an antecedent read from a point of a
 *                             curve), a first-degree equation, the zero product — each with the lesson that teaches it.
 *   1 « La salle d'arcade »   p : x ↦ 6x − 4 SHUTTERED: he sends numbers (each prints on the roll), builds HIS twin on
 *                             the lane below, a crowd goes through in pairs; all the same → the shutters lift. Then
 *                             two tickets brought back: he lays the undo pieces. Then a ticket NO number of parties
 *                             gives (27 €: 31/6 is stopped at the entrance — « pas d'antécédent », here), and tickets
 *                             he STAMPS before the launch: « un antécédent » or « aucun antécédent ». Earns the roll
 *                             and the strip.
 *   2 « Le mur d'escalade »   kind `solve` — the unknown is THE EQUATION: m : x ↦ 6x + 5, tickets brought back (one whose
 *                             antecedent is not whole, 2,5); he lays two of the place's chips (the sign's 6x + 5, the
 *                             ticket's 41, the stopwatch's x) in « ☐ = ☐ » on HIS sheet, then types each line undone
 *                             (6x = …, x = …); the launch reads his sheet. A function given ONLY by its formula,
 *                             f(x) = 3x − 5, « antécédent de 16 » then « résous 3x − 5 = 31 »; ONE launch on a big
 *                             ticket → 🗝 remonter (P1).
 *   3 « Les deux arrêts »     kind `gate`: h(x) = (x − 3)(2x + 8), q(x) = (2x − 10)(x + 2): two machines whose tickets MULTIPLY; then
 *                             ONE launch, two numbers that both give 0 → 🗝 produit (P2).
 *   4 « Le vélo »             kind `reading`: readings on a curve checked by a calculation (v: the world says « exacte »
 *                             or « approchée »; then j, where HE stamps it before the launch), results SOLVED by
 *                             others (6x + 1 = b) checked and stamped the same way, the one launch → 🗝 verifier
 *                             (P3). Earns the neon.
 *   5–7                       the yard's written answers, the brevet challenge, the fiche (the kit's rounds, unchanged).
 * Places 1–4 each carry their LESSON WINDOW (`lesson`): what he has just lived there, stated as a lesson, with his own
 * last launch as the example. A window never uses what a later place brings (`places.test.js`).
 */
import { frTex, numbersOf, rootsOf } from '../../../../../../common/gameworld/numberGallery';
import { CHECKS, PIPES, PRODUCTS, QUIZ, SKILLS, YARD } from './yard';

const K = { remonter: 'remonter', produit: 'produit', verifier: 'verifier' };
const NB = ' '; // before € and :
const NN = ' '; // before ? ! ;
const stepOf = (id) => YARD.steps.find((s) => s.id === id);

/** The yard's function as a line of modules: `times:6|minus:4`. */
const modsOf = (F) => F.ops.map(([k, n]) => `${k}:${n}`).join('|');
/** The singular of what goes in (« 1 partie », « 1,5 heure »). */
const ONE = { parties: 'partie', heures: 'heure', litres: 'litre', menus: 'menu' };
const machineOf = (F) => ({ name: F.name, mods: modsOf(F), unitX: F.x, unitX1: ONE[F.x] ?? F.x, unitY: F.unit });
const fOf = (F) => (x) => F.ops.reduce((v, [k, n]) => ({ times: v * n, plus: v + n, minus: v - n })[k], x);
const backOf = (F) => (y) => F.ops.reduceRight((v, [k, n]) => ({ times: v / n, plus: v - n, minus: v + n })[k], y);
const r6 = (v) => Math.round(v * 1e6) / 1e6;

const P = PIPES.find((q) => q.fn.name === 'p').fn; // 6x − 4, the arcade
const M = PIPES.find((q) => q.fn.name === 'm').fn; // 6x + 5, the climbing wall
const V = CHECKS.find((q) => q.fn.name === 'v').fn; // 3x + 4, the bikes
const J = CHECKS.find((q) => q.fn.name === 'j').fn; // 6x + 1, the juice
const [H, Q] = PRODUCTS; // (x − 3)(2x + 8), (2x − 10)(x + 2)
/** The function given ONLY by its formula (no shop, no arches to read). */
const F = {
  name: 'f',
  ops: [
    ['times', 3],
    ['minus', 5],
  ],
  x: '',
  unit: '',
};

// —— the numbers of each place: DATA only ——
// `none`: a ticket no whole number of parties gives; `stamp` / `stampSpare`: tickets he stamps before the launch
// (« un antécédent » / « aucun antécédent »), one of each sort first, another after a miss
export const ARCADE = {
  probe: [0, 12, 1],
  start: 2,
  crowd: [1, 3, 5, 7],
  back: [32, 50],
  none: 27,
  stamp: [44, 33],
  stampSpare: [38, 21, 56, 45],
};
// `equation`: the same function, asked as an equation to solve (« résous 3x − 5 = 31 »)
export const WALL = { back: [41, 20], formula: 16, equation: 31, once: [143, 107, 131] };
export const STOPS = {
  range: [-6, 6, 1],
  once: [
    {
      name: 'k',
      factors: [
        [1, -7],
        [2, 16],
      ],
    },
    {
      name: 'k',
      factors: [
        [3, -27],
        [1, 6],
      ],
    },
    {
      name: 'k',
      factors: [
        [2, -22],
        [1, 7],
      ],
    },
  ],
  onceRange: [-12, 12, 1],
};
export const BIKE = {
  reads: [
    { read: 5, target: 19 },
    { read: 3.5, target: 14 },
  ],
  spare: [
    { read: 2.5, target: 11 },
    { read: 7.5, target: 26 },
  ],
  juice: [{ read: 2.4, target: 16 }],
  juiceSpare: [
    { read: 1.5, target: 10 },
    { read: 3.2, target: 20 },
  ],
  // results someone SOLVED (6x + 1 = b), stamped « exacte » or « approchée » like a reading: exact first, then a
  // spare of each sort (j(3,4) = 21,4: approchée; j(4,5) = 28: exacte)
  solved: [{ read: 2.5, target: 16 }],
  solvedSpare: [
    { read: 3.4, target: 22 },
    { read: 4.5, target: 28 },
  ],
  // he stamps these « exacte » or « approchée » himself: both sorts are in the pool
  once: [
    { read: 4.6, target: 18 },
    { read: 6.2, target: 22.6 },
    { read: 3.7, target: 15 },
    { read: 5.4, target: 20.2 },
  ],
};

const t = (v) => frTex(r6(v));
/** A price as it is printed: whole euros, or with its cents. */
const euros = (v) => (Number.isInteger(r6(v)) ? frTex(r6(v)) : r6(v).toFixed(2).replace('.', '{,}'));
/** A factor ax + b as TeX, and the number that makes it zero. */
const facTex = ([a, b]) => `${a === 1 ? '' : a}x ${b < 0 ? '-' : '+'} ${Math.abs(b)}`;
const rootOf = ([a, b]) => r6(-b / a);
const productTex = (Pr) => `(${facTex(Pr.factors[0])})(${facTex(Pr.factors[1])})`;

/** A ticket to the tenth, as the whole number of tenths the claim builders take (a value off the tenths never fits). */
const tenths = (v) => {
  const t = r6(v * 10);
  return Number.isInteger(t) ? t : -1;
};

const arcade = {
  id: 'arcade',
  name: 'La salle d’arcade',
  art: 'arcade',
  modules: [0],
  earns: ['roll', 'strip'],
  bravo: 'Pour remonter un ticket, on défait la *dernière* étape d’abord : $+\\,4$, puis $\\div\\,6$.',
  lesson: {
    blocks: [
      [
        'Méthode',
        'Pour retrouver le nombre de départ : on part du ticket et on défait la machine, la *dernière* étape d’abord.',
      ],
      ['À retenir', 'Défaire « $-\\,4$ », c’est ajouter $4$ ; défaire « $\\times\\,6$ », c’est diviser par $6$.'],
      [
        'Attention',
        `Ici, $x$ est un nombre de parties${NB}: un entier. Aucun entier ne donne $${ARCADE.none}$${NB}€${NB}: $${ARCADE.none}$ n’a pas d’antécédent.`,
      ],
    ],
    example: (x) => {
      // his last launch was a ticket stopped at the entrance (`ctx.lived({ none: y })`): no number of parties gives it
      if (x?.none != null) {
        const n = x.none;
        return `Le ticket de $${euros(n)}$${NB}€${NB}: $${t(n)} + 4 = ${t(n + 4)}$, puis $${t(n + 4)} \\div 6 = \\dfrac{${t(n + 4)}}{6}$, qui n’est pas un nombre entier de parties${NB}: $${t(n)}$ n’a pas d’antécédent.`;
      }
      const y = fOf(P)(x);
      return `Le ticket de $${euros(y)}$${NB}€${NB}: $${t(y)} + 4 = ${t(y + 4)}$, puis $${t(y + 4)} \\div 6 = ${t(x)}$. Avec $${t(x)}$${NB}${x < 2 ? ONE[P.x] : P.x}, la machine imprime bien $${euros(y)}$${NB}€.`;
    },
    x: backOf(P)(ARCADE.back[0]),
  },
  scene: {
    kind: 'blackbox',
    // parties are counted one by one: this machine takes whole numbers only
    machine: { ...machineOf(P), whole: true },
    goals: [
      {
        kind: 'box',
        probe: ARCADE.probe,
        start: ARCADE.start,
        crowd: ARCADE.crowd,
        battery: 8,
        intro:
          'La machine de l’arcade est *fermée*. Envoie des nombres de parties : chaque ticket s’imprime sur le rouleau. Puis construis *ta* machine en dessous et lance la foule.',
        ask: () => `Je joue combien de parties${NN}?`,
      },
      {
        kind: 'back',
        targets: ARCADE.back,
        battery: 6,
        intro:
          'Un joueur revient avec son ticket. Pose sur le chemin du retour les pièces qui *défont* la machine : le ticket les traverse de droite à gauche.',
        ask: (y) => `J’ai payé $${y}$${NB}€ : combien de parties${NN}?`,
      },
      {
        kind: 'back',
        targets: [ARCADE.none],
        battery: 4,
        intro: `Ce joueur réclame ses parties avec un ticket de $${ARCADE.none}$${NB}€. Remonte-le comme les autres, et regarde bien l’entrée de la machine.`,
        ask: (y) => `Mon ticket dit $${y}$${NB}€${NB}: rends-moi mes parties${NN}!`,
      },
      {
        kind: 'back',
        judge: true,
        targets: ARCADE.stamp,
        spare: ARCADE.stampSpare,
        need: 2,
        battery: 6,
        intro: `D’autres tickets arrivent. Avant de lancer, donne *ton avis* en bas à droite${NB}: ce prix a-t-il un antécédent, ou aucun${NN}?`,
        ask: (y) => `Et mon ticket de $${y}$${NB}€${NN}?`,
      },
    ],
  },
};

const wall = {
  id: 'escalade',
  name: 'Le mur d’escalade',
  art: 'escalade',
  module: 1,
  key: {
    id: K.remonter,
    name: 'la clé du ticket',
    rule: `chercher un antécédent de $b$, c’est résoudre $f(x) = b$\n$${'6x + 5'} = ${WALL.once[0]}$, $6x = ${WALL.once[0] - 5}$, $x = ${backOf(M)(WALL.once[0])}$ : on défait la dernière étape d’abord`,
  },
  bravo: `Tu as écrit l’équation $f(x) = b$, puis tu l’as résolue ligne après ligne${NB}: chercher un antécédent, c’est résoudre une équation.`,
  lesson: {
    blocks: [
      ['Définition', 'Chercher un antécédent de $b$ par $f$, c’est résoudre l’équation $f(x) = b$.'],
      ['Méthode', 'On défait la dernière étape d’abord, en faisant le même geste des deux côtés de l’égalité.'],
      [
        'À retenir',
        `Un antécédent n’est pas toujours un nombre entier${NB}: $6x + 5 = ${WALL.back[1]}$ donne $x = ${t(backOf(M)(WALL.back[1]))}$.`,
      ],
    ],
    example: (x) => {
      const y = fOf(M)(x);
      return `$6x + 5 = ${t(y)}$, donc $6x = ${t(y - 5)}$, donc $x = ${t(x)}$${NB}: l’antécédent de $${t(y)}$ par $m$ est $${t(x)}$.`;
    },
    x: backOf(M)(WALL.back[0]),
  },
  scene: {
    // the unknown is THE EQUATION (kind `solve`): he writes it with the place's three chips, then undoes it line by line
    kind: 'solve',
    machine: machineOf(M),
    goals: [
      {
        kind: 'solve',
        targets: WALL.back,
        battery: 6,
        intro: `Au mur d’escalade, $6$${NB}€ l’heure et $5$${NB}€ les chaussons. Sur *ta feuille*, écris l’équation du ticket avec deux étiquettes — le tarif, le ticket, le chrono —, puis tape chaque ligne.`,
        ask: (y) => `J’ai payé $${y}$${NB}€${NB}: combien d’heures${NN}?`,
      },
      {
        kind: 'solve',
        machine: machineOf(F),
        formula: true,
        targets: [WALL.formula, WALL.equation],
        battery: 5,
        intro: `Cette machine n’a *que sa formule*${NB}: $f(x) = 3x - 5$. Écris l’équation sur ta feuille, puis tape chaque ligne${NB}: trouve l’antécédent de $${WALL.formula}$.`,
        ask: (y) =>
          y === WALL.equation ? `Résous l’équation $3x - 5 = ${y}$.` : `L’antécédent de $${y}$ par $f$${NN}?`,
      },
      {
        kind: 'once',
        pool: WALL.once,
        intro: `*Un seul lancer*${NB}: un gros ticket, toute ta feuille juste du premier coup.`,
        ask: (y) => `Toute l’équipe a payé $${y}$${NB}€. Combien d’heures${NN}?`,
        evidence: (y) => numbersOf(K.remonter, [backOf(M)(y)]),
      },
    ],
  },
};

const stops = {
  id: 'arrets',
  name: 'Les deux arrêts',
  art: 'arrets',
  module: 2,
  key: {
    id: K.produit,
    name: 'la clé des arrêts',
    rule: 'un produit est nul quand l’un de ses facteurs est nul\n$(x - 3)(2x + 8) = 0$ pour $x = 3$ et pour $x = -4$',
  },
  bravo: 'Un seul ticket à $0$ suffit : le produit vaut $0$. Chaque facteur donne *son* antécédent de $0$.',
  lesson: {
    blocks: [
      ['Définition', 'Les antécédents de $0$ par $h$ sont les solutions de l’équation $h(x) = 0$.'],
      [
        'Méthode',
        'Quand $h(x)$ est un produit : il est nul quand l’un de ses facteurs est nul. On résout une petite équation par facteur.',
      ],
      ['À retenir', 'Chaque facteur donne *son* antécédent de $0$.'],
    ],
    example: (x) => {
      // the pair he last opened the gate with: every root of these products is its own
      const Pr = [...STOPS.once, Q, H].find((p) => p.factors.some((f) => rootOf(f) === r6(x))) ?? H;
      const [a, b] = Pr.factors;
      return `$${Pr.name}(x) = ${productTex(Pr)}$${NB}: $${facTex(a)} = 0$ donne $x = ${t(rootOf(a))}$${NN}; $${facTex(b)} = 0$ donne $x = ${t(rootOf(b))}$. Les antécédents de $0$ par $${Pr.name}$ sont $${t(rootOf(a))}$ et $${t(rootOf(b))}$.`;
    },
    x: rootOf(H.factors[0]),
  },
  scene: {
    kind: 'gate',
    machine: machineOf(V),
    goals: [
      {
        kind: 'zero',
        product: { name: H.name, factors: H.factors },
        range: STOPS.range,
        battery: 6,
        intro: `Deux machines, et leurs tickets *se multiplient* au portique. Règle le nombre de la paire : lesquels ouvrent le portique (produit $0$)${NN}?`,
      },
      {
        kind: 'zero',
        product: { name: Q.name, factors: Q.factors },
        range: STOPS.range,
        battery: 6,
        intro: `Une autre paire de machines${NB}: $${Q.name}(x) = ${productTex(Q)}$. Trouve *tous les antécédents de $0$* par $${Q.name}$.`,
      },
      {
        kind: 'zero',
        once: true,
        pool: STOPS.once,
        range: STOPS.onceRange,
        intro: '*Un seul lancer* : deux paires, deux nombres qui doivent *tous les deux* ouvrir le portique.',
        evidence: (Pr) => rootsOf(K.produit, Pr.factors[0], Pr.factors[1]),
      },
    ],
  },
};

const bike = {
  id: 'velo',
  name: 'Le vélo',
  art: 'velo',
  module: 3,
  earns: ['neon'],
  key: {
    id: K.verifier,
    name: 'la clé de la lecture',
    rule: `on calcule l’image du nombre lu\n$v(5) = 3 \\times 5 + 4 = ${fOf(V)(5)}$ : la lecture de $5$ pour $19$ est exacte`,
  },
  bravo: 'Une lecture sur la courbe se *vérifie* : on calcule l’image du nombre lu, on la compare.',
  lesson: {
    blocks: [
      [
        'Méthode',
        'Pour vérifier une lecture faite sur une courbe : on calcule l’image du nombre lu, puis on la compare à ce qui était annoncé.',
      ],
      [
        'Vocabulaire',
        'Si le calcul redonne le nombre annoncé, la lecture est *exacte*. Sinon, le nombre lu n’est qu’une *valeur approchée*.',
      ],
      ['À retenir', 'Pour la valeur exacte d’un antécédent, on résout l’équation.'],
    ],
    example: (x) => {
      const it = [...BIKE.once, ...BIKE.reads, ...BIKE.spare].find((r) => r.read === r6(x)) ?? BIKE.reads[0];
      const y = fOf(V)(it.read);
      const head = `On avait lu $${t(it.read)}$${NB}${it.read < 2 ? ONE[V.x] : V.x} pour $${euros(it.target)}$${NB}€. Le calcul${NB}: $v(${t(it.read)}) = 3 \\times ${t(it.read)} + 4 = ${t(y)}$`;
      return r6(y) === it.target
        ? `${head}${NB}: la lecture est exacte.`
        : `${head}, pas $${t(it.target)}$${NB}: $${t(it.read)}$ n’est qu’une valeur approchée de l’antécédent de $${t(it.target)}$.`;
    },
    x: BIKE.reads[0].read,
  },
  scene: {
    kind: 'reading',
    machine: machineOf(V),
    goals: [
      {
        kind: 'read',
        reads: BIKE.reads,
        spare: BIKE.spare,
        need: 2,
        battery: 6,
        intro: `Vélo en libre-service : $3$${NB}€ l’heure, $4$${NB}€ d’abonnement. On a lu des durées sur la courbe. Règle *ta caisse* sur le prix de la durée lue, puis lance.`,
      },
      {
        kind: 'read',
        machine: machineOf(J),
        reads: BIKE.juice,
        spare: BIKE.juiceSpare,
        need: 1,
        battery: 5,
        intro: `Jus pressé : $6$${NB}€ le litre, $1$${NB}€ la bouteille. Vérifie la lecture de Malo${NB}: règle ta caisse, puis dis toi-même si elle est *exacte* ou *approchée*.`,
        judge: true,
      },
      {
        // a result SOLVED by someone, checked like a reading (no undo pieces here: the way back is the arcade's)
        kind: 'read',
        machine: machineOf(J),
        reads: BIKE.solved,
        spare: BIKE.solvedSpare,
        need: 1,
        battery: 5,
        judge: true,
        solved: true,
        intro: `Pour la valeur *exacte* d’un antécédent, on résout l’équation. Des élèves ont résolu $6x + 1 = b$${NB}: vérifie leur résultat par le calcul. Règle ta caisse, puis dis s’il est *exact* ou *approché*.`,
      },
      {
        kind: 'read',
        once: true,
        pool: BIKE.once,
        min: 10,
        judge: true,
        intro: '*Un seul lancer* : ta caisse et ton avis sur cette lecture, du premier coup.',
        evidence: (it) => (values) => numbersOf(K.verifier, [tenths(fOf(V)(it.read))])(values.map((v) => tenths(v))),
      },
    ],
  },
};

/**
 * « L’échauffement » — the prerequisite test, a ride on three lanes (`tunable/warmup`). What the two EARLIER lessons of
 * this chapter taught comes first (an antecedent in an equality, an antecedent read from a point of a curve), then the
 * yard's own prerequisites (a first-degree equation, the zero product); each skill with the published lesson that
 * teaches it (the link of its « À revoir » line).
 */
const READING = {
  name: 'Lire un antécédent sur une courbe',
  recall: 'Un point $(a\\,;\\,b)$ de la courbe de $f$ dit que $f(a) = b$ : $a$ est un antécédent de $b$.',
  ex: 'Le point $(2\\,;\\,9)$ est sur la courbe de $f$ : $2$ est un antécédent de $9$.',
  more: [
    {
      q: 'Le point $(3\\,;\\,8)$ est sur la courbe de $f$. Un antécédent de $8$ est',
      o: ['$3$', '$8$', '$11$'],
      a: 0,
      why: 'L’antécédent se lit sur l’axe horizontal.',
    },
    {
      q: 'Le point $(6\\,;\\,1)$ est sur la courbe de $f$. Alors $f(6) = $',
      o: ['$1$', '$6$', '$7$'],
      a: 0,
      why: 'L’image se lit sur l’axe vertical.',
    },
  ],
};
const READ_ITEM = {
  skill: 'lecture',
  q: 'Le point $(4\\,;\\,10)$ est sur la courbe de $f$. Alors…',
  o: ['$4$ est un antécédent de $10$', '$10$ est un antécédent de $4$', '$f(10) = 4$'],
  a: 0,
  why: '$f(4) = 10$ : $4$ entre, $10$ sort.',
  no: [
    '',
    '$10$ se lit sur l’axe vertical : c’est ce qui *sort* de $f$, une image.',
    'Entre les parenthèses, on écrit le nombre lu sur l’axe horizontal : ici, ce n’est pas $10$.',
  ],
};
const LESSONS = {
  antecedent: {
    title: 'Qu’est-ce qu’une fonction ? Image et antécédent',
    path: '/courses/college/3e/organisation_gestion_donnees_fonctions/notion-de-fonction',
  },
  lecture: {
    title: 'Lire une fonction dans un tableau ou sur une courbe',
    path: '/courses/college/3e/organisation_gestion_donnees_fonctions/lire-une-fonction',
  },
  equation: {
    title: 'Équations du premier degré (4e)',
    path: '/courses/college/4e/nombres_calculs/equations-4e',
  },
  produit: {
    title: 'Résoudre une équation produit nul',
    path: '/courses/college/3e/nombres_calculs/equation-produit-nul',
  },
};
const quizOf = (skill, n = 0) => QUIZ.filter((q) => q.skill === skill)[n];
export const WARMUP = [quizOf('antecedent'), READ_ITEM, quizOf('equation', 1), quizOf('produit')];
const warmup = {
  id: 'echauffement',
  name: 'L’échauffement',
  art: 'warmup',
  bravo: 'Tu es prêt pour la tournée.',
  scene: {
    kind: 'warmup',
    items: WARMUP,
    skills: Object.fromEntries(
      Object.entries({ ...SKILLS, lecture: READING }).map(([id, sk]) => [id, { ...sk, lesson: LESSONS[id] ?? null }]),
    ),
  },
};

/** The kit's rounds of the yard's last steps, unchanged: the written answers, the brevet challenge, the fiche. */
const rounds = (id, name, art) => {
  const s = stepOf(id);
  return { id, name, art, module: s.module, text: s.text, bravo: s.bravo, rounds: s.rounds };
};

export const ROAD = {
  title: YARD.title,
  world: 'Le monde réglable',
  hello: `On part en tournée. D’abord un échauffement${NB}: la question est en haut, les réponses arrivent sur trois voies.`,
  method: YARD.method,
  next: YARD.next,
  places: [
    warmup,
    arcade,
    wall,
    stops,
    bike,
    rounds('carnet', 'Le carnet', 'carnet'),
    rounds('brevet', 'Le défi brevet', 'brevet'),
    rounds('fiche', 'La fiche', 'fiche'),
  ],
};
