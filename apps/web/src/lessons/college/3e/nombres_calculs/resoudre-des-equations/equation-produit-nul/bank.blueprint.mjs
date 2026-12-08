/**
 * THE EXERCISE FAMILIES of lesson `equation-produit-nul` — compiled into the 50 sheets of
 * `content/practice/3e/equation-produit-nul/` by `npm run lesson:build -- equation-produit-nul --only bank`. Every
 * answer is COMPUTED from the case. An equation's two solutions are asked one by one (« la plus petite », « la plus
 * grande »): no answer type takes a pair. No number of the lesson's game.
 */
import { lin, num } from '../../../../../../../../../scripts/lib/lessonBuild.mjs';

const INT = 'Un nombre entier';
const REL = 'Un nombre entier, positif ou négatif';
const P = (a, b) => `(${lin(a, b)})`;
const par = (v) => (v < 0 ? `(${num(v)})` : String(v));
const RULE = 'Un produit vaut 0 exactement quand l’un de ses facteurs vaut 0.';
const small = (u, v) => Math.min(u, v);
const big = (u, v) => Math.max(u, v);

/** The two questions « smaller / larger solution » of a product (x-coefficients a, c; roots r, s — integers). */
const twoRoots = (expr, r, s, how) => [
  {
    ask: `Quelle est la plus petite solution de $${expr} = 0$ ?`,
    type: 'rational',
    answer: small(r, s),
    format: REL,
    look: RULE,
    direction: how,
    right: `Les solutions sont ${num(small(r, s))} et ${num(big(r, s))} : la plus petite est ${num(small(r, s))}.`,
    wrong: 'Résous chaque facteur égal à 0, puis compare les deux solutions.',
    lines: [RULE, how, `Les solutions sont ${num(small(r, s))} et ${num(big(r, s))}.`],
    result: num(small(r, s)),
    seconds: 90,
  },
  {
    ask: 'Quelle est la plus grande solution ?',
    type: 'rational',
    answer: big(r, s),
    format: REL,
    look: 'C’est la solution donnée par l’autre facteur.',
    direction: 'Compare les deux solutions trouvées.',
    right: `La plus grande solution est ${num(big(r, s))}.`,
    wrong: 'L’équation a deux solutions : une par facteur.',
    lines: [`Les solutions sont ${num(small(r, s))} et ${num(big(r, s))}.`],
    result: num(big(r, s)),
    seconds: 45,
  },
];

/** L1 — a product at three values: two of them make a factor zero. */
const facteurNul = {
  title: 'Un facteur nul',
  tags: ['produit nul', 'calculer'],
  point: 'P1',
  points: '03',
  minutes: 4,
  cases: [
    [4, 7, 5],
    [9, 2, 10],
    [6, 5, 4],
    [3, 8, 6],
    [11, 4, 9],
  ],
  build: ([r, s, v]) => ({
    statement: `On considère le produit $A = ${P(1, -r)}${P(1, s)}$.`,
    questions: [
      {
        ask: `Calcule $A$ pour $x = ${r}$.`,
        type: 'rational',
        answer: 0,
        format: INT,
        look: 'Calcule d’abord le premier facteur.',
        direction: `Le premier facteur vaut $${r} − ${r}$.`,
        right: `$0 \\times ${r + s} = 0$ : un facteur nul annule tout le produit.`,
        wrong: 'Calcule chaque facteur, puis multiplie-les.',
        lines: [`$(${r} − ${r})(${r} + ${s}) = 0 \\times ${r + s} = 0$.`],
        seconds: 45,
      },
      {
        ask: `Calcule $A$ pour $x = ${v}$.`,
        type: 'rational',
        answer: (v - r) * (v + s),
        format: REL,
        look: 'Calcule chaque facteur.',
        direction: `Les facteurs valent $${v} − ${r}$ et $${v} + ${s}$.`,
        right: `$${par(v - r)} \\times ${v + s} = ${num((v - r) * (v + s))}$ : aucun facteur n’est nul, le produit non plus.`,
        wrong: 'Calcule chaque facteur, puis multiplie-les : attention au signe.',
        lines: [`$(${v} − ${r})(${v} + ${s}) = ${par(v - r)} \\times ${v + s} = ${num((v - r) * (v + s))}$.`],
        result: num((v - r) * (v + s)),
        seconds: 60,
      },
      {
        ask: `Pour quel nombre NÉGATIF le produit $A$ vaut-il 0 ?`,
        type: 'rational',
        answer: -s,
        format: REL,
        look: 'Il faut qu’un facteur vaille 0 : regarde le second.',
        direction: `Cherche le nombre pour lequel $x + ${s}$ vaut 0.`,
        right: `Pour $x = ${num(-s)}$, le second facteur vaut 0.`,
        wrong: 'Un produit vaut 0 quand l’un de ses facteurs vaut 0.',
        lines: [`$x + ${s} = 0$ pour $x = ${num(-s)}$.`, `$A = ${par(-s - r)} \\times 0 = 0$.`],
        result: num(-s),
        seconds: 60,
      },
    ],
  }),
};

/** L1 — the small equations a zero product is made of. */
const petites = {
  title: 'Les petites équations',
  tags: ['équation', 'premier degré'],
  point: 'P2',
  points: '03',
  minutes: 4,
  cases: [
    [12, 9, 4, 28],
    [7, 15, 3, 27],
    [20, 6, 5, 35],
    [8, 13, 6, 42],
    [16, 3, 7, 56],
  ],
  build: ([a, b, k, m]) => ({
    statement: 'Chaque facteur d’un produit nul donne une petite équation comme celles-ci.',
    questions: [
      {
        ask: `Quelle est la solution de $x − ${a} = 0$ ?`,
        type: 'rational',
        answer: a,
        format: REL,
        look: `On ajoute ${a} aux deux membres.`,
        direction: 'Cherche le nombre auquel on retire cette valeur pour obtenir 0.',
        right: `$x = ${a}$.`,
        wrong: 'Ajoute le même nombre aux deux membres.',
        lines: [`$x − ${a} = 0$ donne $x = ${a}$.`],
        seconds: 30,
      },
      {
        ask: `Quelle est la solution de $x + ${b} = 0$ ?`,
        type: 'rational',
        answer: -b,
        format: REL,
        look: `On retire ${b} aux deux membres.`,
        direction: 'La solution est un nombre négatif.',
        right: `$x = ${num(-b)}$.`,
        wrong: 'Retire le même nombre aux deux membres : le résultat est négatif.',
        lines: [`$x + ${b} = 0$ donne $x = ${num(-b)}$.`],
        result: num(-b),
        seconds: 30,
      },
      {
        ask: `Quelle est la solution de $${k}x − ${m} = 0$ ?`,
        type: 'rational',
        answer: m / k,
        format: REL,
        look: `On ajoute ${m} aux deux membres, puis on divise par ${k}.`,
        direction: `Calcule $${m} \\div ${k}$.`,
        right: `$${k}x = ${m}$, donc $x = ${m / k}$.`,
        wrong: 'Deux opérations : isoler le terme en $x$, puis diviser.',
        lines: [`$${k}x = ${m}$.`, `$x = ${m} \\div ${k} = ${m / k}$.`],
        seconds: 45,
      },
    ],
  }),
};

/** L2 — (x − r)(x + s) = 0. */
const deuxSolutions = {
  title: 'Deux solutions',
  tags: ['équation produit nul'],
  point: 'P2',
  points: '03',
  minutes: 5,
  cases: [
    [5, 8],
    [12, 3],
    [4, 11],
    [9, 9],
    [15, 6],
  ],
  build: ([r, s]) => ({
    statement: `On veut résoudre l’équation $${P(1, -r)}${P(1, s)} = 0$.`,
    questions: twoRoots(`${P(1, -r)}${P(1, s)}`, r, -s, `$x − ${r} = 0$ ou $x + ${s} = 0$.`),
  }),
};

/** L2 — which of three numbers makes the product zero? */
const quelleValeur = {
  title: 'La valeur qui annule',
  tags: ['produit nul', 'tester'],
  point: 'P1',
  points: '03',
  minutes: 5,
  cases: [
    [6, 2, [2, 6, 12]],
    [3, 10, [3, 10, 30]],
    [8, 5, [5, 8, 40]],
    [7, 4, [4, 7, 11]],
    [2, 9, [2, 9, 18]],
  ],
  build: ([r, s, list]) => ({
    statement: `On considère le produit $B = ${P(1, -r)}${P(1, s)}$ et les nombres ${list.join(', ')}.`,
    questions: [
      {
        ask: 'Parmi ces trois nombres, lequel annule $B$ ?',
        type: 'rational',
        answer: r,
        format: INT,
        look: 'Cherche le nombre pour lequel un des deux facteurs vaut 0.',
        direction: 'Teste chaque nombre dans le premier facteur.',
        right: `Pour $x = ${r}$, le facteur $x − ${r}$ vaut 0.`,
        wrong: 'Un seul des trois nombres rend un facteur égal à 0.',
        lines: [
          `$x − ${r} = 0$ pour $x = ${r}$.`,
          `Le facteur $x + ${s}$ vaut 0 pour $x = ${num(-s)}$, qui n’est pas dans la liste.`,
        ],
        seconds: 60,
      },
      {
        ask: `Calcule $B$ pour $x = ${s}$.`,
        type: 'rational',
        answer: (s - r) * (2 * s),
        format: REL,
        look: `Attention : ${s} n’annule aucun facteur.`,
        direction: `Les facteurs valent $${s} − ${r}$ et $${s} + ${s}$.`,
        right: `$${par(s - r)} \\times ${2 * s} = ${num((s - r) * 2 * s)}$ : le signe + du second facteur compte.`,
        wrong: `$x + ${s}$ vaut 0 pour l’opposé de ${s}, pas pour ${s}.`,
        lines: [`$(${s} − ${r})(${s} + ${s}) = ${par(s - r)} \\times ${2 * s} = ${num((s - r) * 2 * s)}$.`],
        result: num((s - r) * 2 * s),
        seconds: 75,
      },
    ],
  }),
};

/** L3 — coefficients in front of x. */
const coefficients = {
  title: 'Avec des coefficients',
  tags: ['équation produit nul', 'coefficient'],
  point: 'P2',
  points: '03',
  minutes: 6,
  brevet: 2,
  heading: 'Exercice',
  cases: [
    [3, 5, 2, -4],
    [2, 9, 5, -1],
    [4, -3, 3, 6],
    [5, 2, 2, -7],
    [6, -2, 4, 3],
  ],
  build: ([a, r, c, s]) => ({
    statement: `On veut résoudre l’équation $${P(a, -a * r)}${P(c, -c * s)} = 0$.`,
    questions: twoRoots(
      `${P(a, -a * r)}${P(c, -c * s)}`,
      r,
      s,
      `$${lin(a, -a * r)} = 0$ donne $x = ${num(r)}$ ; $${lin(c, -c * s)} = 0$ donne $x = ${num(s)}$.`,
    ).map((q, i) =>
      i === 0 ? { ...q, direction: `Résous $${lin(a, -a * r)} = 0$, puis $${lin(c, -c * s)} = 0$.`, seconds: 150 } : q,
    ),
  }),
};

/** L3 — a common factor x. */
const facteurCommun = {
  title: 'Un facteur commun',
  tags: ['factoriser', 'équation produit nul'],
  point: 'P3',
  points: '03',
  minutes: 6,
  brevet: 2,
  heading: 'Exercice',
  cases: [
    [7, 4],
    [12, 9],
    [3, 15],
    [20, 6],
    [8, 11],
  ],
  build: ([k, j]) => ({
    statement: `On veut résoudre $x^2 − ${k}x = 0$, puis $x^2 + ${j}x = 0$.`,
    questions: [
      {
        ask: `$x^2 − ${k}x$ se factorise en $x(x − c)$. Quel est le nombre $c$ ?`,
        type: 'rational',
        answer: k,
        format: INT,
        look: 'Le facteur commun aux deux termes est $x$.',
        direction: `$x^2 = x \\times x$ et $${k}x = ${k} \\times x$.`,
        right: `$x^2 − ${k}x = x(x − ${k})$.`,
        wrong: 'Mets $x$ en facteur : que reste-t-il de chaque terme ?',
        lines: [`$x^2 − ${k}x = x \\times x − ${k} \\times x = x(x − ${k})$.`],
        seconds: 75,
      },
      {
        ask: `L’équation $x^2 − ${k}x = 0$ a deux solutions. L’une est 0. Quelle est l’autre ?`,
        type: 'rational',
        answer: k,
        format: REL,
        look: RULE,
        direction: `$x = 0$ ou $x − ${k} = 0$.`,
        right: `Les solutions sont 0 et ${k}.`,
        wrong: 'Le second facteur donne l’autre solution.',
        lines: [`$x(x − ${k}) = 0$.`, `$x = 0$ ou $x = ${k}$.`],
        seconds: 60,
      },
      {
        ask: `Quelle est la solution non nulle de $x^2 + ${j}x = 0$ ?`,
        type: 'rational',
        answer: -j,
        format: REL,
        look: `Factorise : $x^2 + ${j}x = x(x + ${j})$.`,
        direction: `Résous $x + ${j} = 0$.`,
        right: `Les solutions sont 0 et ${num(-j)}.`,
        wrong: 'Factorise par $x$, puis résous chaque facteur égal à 0 : attention au signe.',
        lines: [`$x(x + ${j}) = 0$.`, `$x = 0$ ou $x = ${num(-j)}$.`],
        result: num(-j),
        seconds: 90,
      },
    ],
  }),
};

/** L4 — a difference of two squares. */
const deuxCarres = {
  title: 'Une différence de deux carrés',
  tags: ['factoriser', 'identité', 'équation produit nul'],
  point: 'P3',
  points: '04',
  minutes: 8,
  calculator: true,
  cases: [
    [9, 2, 10],
    [11, 3, 12],
    [13, 2, 14],
    [8, 5, 20],
    [12, 4, 20],
  ],
  build: ([r, a, b]) => ({
    statement: `On veut résoudre $x^2 − ${r * r} = 0$, puis $${a * a}x^2 − ${b * b} = 0$.`,
    questions: [
      {
        ask: `$x^2 − ${r * r} = (x + k)(x − k)$, avec $k$ positif. Quel est le nombre $k$ ?`,
        type: 'rational',
        answer: r,
        format: INT,
        look: `${r * r} est le carré d’un nombre entier.`,
        direction: 'Écris l’expression comme $x^2 − k^2$.',
        right: `$x^2 − ${r * r} = (x + ${r})(x − ${r})$.`,
        wrong: `Cherche le nombre dont le carré est ${r * r}.`,
        lines: [`$x^2 − ${r * r} = x^2 − ${r}^2 = (x + ${r})(x − ${r})$.`],
        seconds: 75,
      },
      {
        ask: `Quelle est la solution NÉGATIVE de $x^2 − ${r * r} = 0$ ?`,
        type: 'rational',
        answer: -r,
        format: REL,
        look: RULE,
        direction: 'Résous le facteur qui porte le signe +.',
        right: `Les solutions sont ${num(-r)} et ${r}.`,
        wrong: 'Chaque facteur égal à 0 donne une solution : l’une est négative.',
        lines: [`$(x + ${r})(x − ${r}) = 0$.`, `$x = ${num(-r)}$ ou $x = ${r}$.`],
        result: num(-r),
        seconds: 75,
      },
      {
        ask: `Quelle est la solution POSITIVE de $${a * a}x^2 − ${b * b} = 0$ ?`,
        type: 'rational',
        answer: b / a,
        format: REL,
        look: `$${a * a}x^2$ est le carré de $${a}x$, et ${b * b} celui de ${b}.`,
        direction: `Factorise en $(${a}x + ${b})(${a}x − ${b})$, puis résous $${a}x − ${b} = 0$.`,
        right: `$${a}x = ${b}$, donc $x = ${b / a}$ ; l’autre solution est ${num(-b / a)}.`,
        wrong: 'Le coefficient est au carré lui aussi : factorise avant de résoudre.',
        lines: [`$${a * a}x^2 − ${b * b} = (${a}x + ${b})(${a}x − ${b})$.`, `$${a}x − ${b} = 0$ donne $x = ${b / a}$.`],
        seconds: 150,
      },
    ],
  }),
};

/** L4 — everything in one member first. */
const seRamener = {
  title: 'Se ramener à un produit nul',
  tags: ['factoriser', 'équation'],
  point: 'P3',
  points: '04',
  minutes: 8,
  calculator: true,
  demand: 'transfer',
  cases: [
    [6, 2, 7],
    [14, 3, 5],
    [9, 4, 9],
    [25, 1, 6],
    [11, 5, 8],
  ],
  build: ([k, a, b]) => ({
    statement: `On veut résoudre $x^2 = ${k}x$, puis $(x + ${a})^2 − ${b * b} = 0$.`,
    questions: [
      {
        ask: `Quelle est la solution non nulle de $x^2 = ${k}x$ ?`,
        type: 'rational',
        answer: k,
        format: REL,
        look: 'Mets tout dans le membre de gauche, puis factorise par $x$.',
        direction: `Résous $x(x − ${k}) = 0$.`,
        right: `Les solutions sont 0 et ${k} : diviser par $x$ aurait fait perdre 0.`,
        wrong: 'Ne divise pas par $x$ : retire le membre de droite aux deux membres, puis factorise.',
        lines: [`$x^2 − ${k}x = 0$.`, `$x(x − ${k}) = 0$.`, `$x = 0$ ou $x = ${k}$.`],
        seconds: 120,
      },
      ...twoRoots(
        `(x + ${a})^2 − ${b * b}`,
        -a - b,
        -a + b,
        `$(x + ${a})^2 − ${b}^2 = (x + ${a} + ${b})(x + ${a} − ${b}) = ${P(1, a + b)}${P(1, a - b)}$.`,
      ).map((q, i) =>
        i === 0
          ? {
              ...q,
              direction: `C’est une différence de deux carrés : celui de $x + ${a}$ et celui de ${b}.`,
              seconds: 210,
            }
          : q,
      ),
    ],
  }),
};

/** L5 — a thrown object: its height is a product. */
const lancer = {
  title: 'Une hauteur qui s’annule',
  tags: ['problème', 'équation produit nul', 'brevet'],
  point: 'P2',
  points: '05',
  minutes: 10,
  calculator: true,
  demand: 'transfer',
  cases: [
    ['un ballon', 5, 4, 1],
    ['une fusée à eau', 4, 6, 2],
    ['un volant', 3, 4, 3],
    ['une balle de tennis', 5, 6, 4],
    ['un javelot', 2, 8, 3],
  ],
  build: ([what, k, T, t1]) => {
    const h = (t) => k * t * (T - t);
    return {
      statement: `On lance ${what} vers le haut. Au bout de $t$ secondes, sa hauteur en mètres est $h = ${k}t(${T} − t)$.`,
      questions: [
        {
          ask: `Quelle est la hauteur au bout de ${t1} seconde${t1 > 1 ? 's' : ''} ?`,
          type: 'rational',
          answer: h(t1),
          format: 'Un nombre entier, sans unité',
          look: `Remplace $t$ par ${t1} dans les deux facteurs.`,
          direction: `Calcule $${k} \\times ${t1} \\times (${T} − ${t1})$.`,
          right: `$${k} \\times ${t1} \\times ${T - t1} = ${h(t1)}$ mètres.`,
          wrong: 'Calcule la parenthèse d’abord, puis les deux produits.',
          lines: [`$${k} \\times ${t1} \\times (${T} − ${t1}) = ${k * t1} \\times ${T - t1} = ${h(t1)}$.`],
          points: ['P1'],
          seconds: 90,
        },
        {
          ask: `L’objet est au sol quand $h = 0$. Au bout de combien de secondes retombe-t-il au sol ?`,
          type: 'rational',
          answer: T,
          format: 'Un nombre entier, sans unité',
          look: RULE,
          direction: `$${k}t = 0$ ou $${T} − t = 0$ : laquelle des deux solutions est le retour au sol ?`,
          right: `$t = 0$ est l’instant du lancer ; il retombe à $t = ${T}$ secondes.`,
          wrong: 'L’équation a deux solutions : l’une est le départ, l’autre la chute.',
          lines: [
            `$${k}t(${T} − t) = 0$.`,
            `$${k}t = 0$ ou $${T} − t = 0$.`,
            `$t = 0$ (le lancer) ou $t = ${T}$ (le retour au sol).`,
          ],
          seconds: 150,
        },
        {
          ask: `La hauteur est la plus grande à mi-parcours, pour $t = ${T / 2}$. Quelle est cette hauteur ?`,
          type: 'rational',
          answer: h(T / 2),
          format: 'Un nombre entier, sans unité',
          look: `Remplace $t$ par ${T / 2}.`,
          direction: `Calcule $${k} \\times ${T / 2} \\times (${T} − ${T / 2})$.`,
          right: `La hauteur la plus grande est ${h(T / 2)} mètres.`,
          wrong: 'Calcule la parenthèse d’abord, puis les deux produits.',
          lines: [`$${k} \\times ${T / 2} \\times ${T / 2} = ${h(T / 2)}$.`],
          points: ['P1'],
          seconds: 90,
        },
      ],
    };
  },
};

/** L5 — E = (x − a)² − b²: factorise, solve, a value. */
const typeBrevet = {
  title: 'Factoriser pour résoudre',
  tags: ['factoriser', 'équation produit nul', 'brevet'],
  point: 'P3',
  points: '05',
  minutes: 10,
  calculator: true,
  demand: 'transfer',
  cases: [
    [3, 5],
    [1, 6],
    [4, 9],
    [2, 7],
    [6, 10],
  ],
  build: ([a, b]) => ({
    statement: `On considère l’expression $E = (x − ${a})^2 − ${b * b}$.`,
    questions: [
      {
        ask: 'Calcule $E$ pour $x = 0$.',
        type: 'rational',
        answer: a * a - b * b,
        format: REL,
        look: `Pour $x = 0$, la parenthèse vaut $−${a}$.`,
        direction: `Calcule $(−${a})^2 − ${b * b}$.`,
        right: `$${a * a} − ${b * b} = ${num(a * a - b * b)}$.`,
        wrong: 'Le carré d’un nombre négatif est positif.',
        lines: [`$(0 − ${a})^2 − ${b * b} = ${a * a} − ${b * b} = ${num(a * a - b * b)}$.`],
        result: num(a * a - b * b),
        points: ['P1'],
        seconds: 75,
      },
      ...twoRoots('E', a - b, a + b, `$E = (x − ${a} + ${b})(x − ${a} − ${b}) = ${P(1, b - a)}${P(1, -a - b)}$.`).map(
        (q, i) =>
          i === 0
            ? {
                ...q,
                look: `$E$ est une différence de deux carrés : celui de $x − ${a}$ et celui de ${b}.`,
                direction: 'Factorise $E$, puis résous chaque facteur égal à 0.',
                seconds: 240,
              }
            : q,
      ),
    ],
  }),
};

export default {
  levels: {
    1: [facteurNul, petites],
    2: [deuxSolutions, quelleValeur],
    3: [coefficients, facteurCommun],
    4: [deuxCarres, seRamener],
    5: [lancer, typeBrevet],
  },
};
