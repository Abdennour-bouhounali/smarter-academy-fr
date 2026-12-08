/**
 * THE EXERCISE FAMILIES of lesson `equation-x-carre-egal-a` — compiled into the 50 sheets of
 * `content/practice/3e/equation-x-carre-egal-a/` by `npm run lesson:build -- equation-x-carre-egal-a --only bank`.
 * Every answer is COMPUTED from the case. The two solutions are asked one by one (« positive », « négative »); a
 * solution that is not whole (√7) cannot be typed, so it is asked through the whole numbers that frame it.
 * No number of the lesson's game.
 */
import { num } from '../../../../../../../../../scripts/lib/lessonBuild.mjs';

const INT = 'Un nombre entier';
const REL = 'Un nombre entier, positif ou négatif';
const COUNT = 'Un nombre : 0, 1 ou 2';
const count = (a) => (a > 0 ? 2 : a === 0 ? 1 : 0);
const sayCount = (a) =>
  a > 0
    ? `${a} est positif : deux solutions.`
    : a === 0
      ? 'Seul 0 a pour carré 0 : une solution.'
      : 'Un carré n’est jamais négatif : aucune solution.';

/** One question « how many solutions has x² = a? ». */
const howMany = (a) => ({
  ask: `Combien de solutions a l’équation $x^2 = ${num(a)}$ ?`,
  type: 'rational',
  answer: count(a),
  format: COUNT,
  look: 'Regarde seulement le signe du nombre de droite.',
  direction: 'Un carré peut-il être positif ? nul ? négatif ?',
  right: sayCount(a),
  wrong: 'Le carré d’un nombre n’est jamais négatif, et seul 0 a pour carré 0.',
  lines: [sayCount(a)],
  seconds: 30,
});
/** The two questions « positive / negative solution » of x² = r². */
const bothRoots = (r, how) => [
  {
    ask: `Quelle est la solution positive de $x^2 = ${r * r}$ ?`,
    type: 'rational',
    answer: r,
    format: INT,
    look: `Cherche le nombre positif dont le carré est ${r * r}.`,
    direction: how ?? 'Récite les carrés des nombres entiers.',
    right: `$${r}^2 = ${r * r}$.`,
    wrong: `Cherche le nombre qui, multiplié par lui-même, donne ${r * r}.`,
    lines: [`$${r} \\times ${r} = ${r * r}$.`],
    seconds: 45,
  },
  {
    ask: 'Quelle est l’autre solution ?',
    type: 'rational',
    answer: -r,
    format: REL,
    look: 'Un nombre et son opposé ont le même carré.',
    direction: 'Prends l’opposé de la solution positive.',
    right: `$(${num(-r)})^2 = ${r * r}$ aussi : les solutions sont ${r} et ${num(-r)}.`,
    wrong: 'L’autre solution est l’opposé de la première.',
    lines: [`$(${num(-r)}) \\times (${num(-r)}) = ${r * r}$.`, `Les solutions sont ${r} et ${num(-r)}.`],
    result: num(-r),
    seconds: 30,
  },
];

/** L1 — squares and their two numbers. */
const carres = {
  title: 'Deux nombres, un même carré',
  tags: ['carré', 'opposé'],
  point: 'P2',
  points: '03',
  minutes: 4,
  cases: [9, 12, 7, 15, 11],
  build: (r) => ({
    statement: 'Un nombre et son opposé ont le même carré.',
    questions: [
      {
        ask: `Calcule $(${num(-r)})^2$.`,
        type: 'rational',
        answer: r * r,
        format: INT,
        look: 'Le carré d’un nombre est ce nombre multiplié par lui-même.',
        direction: `Calcule $(${num(-r)}) \\times (${num(-r)})$ : moins par moins donne plus.`,
        right: `$(${num(-r)})^2 = ${r * r}$.`,
        wrong: 'Le carré d’un nombre négatif est positif.',
        lines: [`$(${num(-r)}) \\times (${num(-r)}) = ${r * r}$.`],
        seconds: 40,
      },
      ...bothRoots(r),
    ],
  }),
};

/** L1 — the sign decides. */
const signe = {
  title: 'Le signe décide',
  tags: ['nombre de solutions'],
  point: 'P1',
  points: '03',
  minutes: 3,
  cases: [
    [36, -4, 0],
    [-25, 0, 49],
    [0, 64, -1],
    [-9, 81, -16],
    [100, 1, 0],
  ],
  build: (list) => ({
    statement: 'Pour chaque équation, on ne demande pas les solutions : seulement leur nombre.',
    questions: list.map(howMany),
  }),
};

/** L2 — two equations, both solutions. */
const deuxSolutions = {
  title: 'Les deux solutions',
  tags: ['équation', 'carré'],
  point: 'P2',
  points: '03',
  minutes: 5,
  cases: [8, 13, 6, 20, 14],
  build: (r) => ({
    statement: `On veut résoudre l’équation $x^2 = ${r * r}$.`,
    questions: [howMany(r * r), ...bothRoots(r)],
  }),
};

/** L2 — a square field: the equation has two solutions, the problem one answer. */
const terrain = {
  title: 'Le côté d’un carré',
  tags: ['problème', 'aire', 'carré'],
  point: 'P2',
  points: '03',
  minutes: 5,
  cases: [
    ['Un jardin', 16],
    ['Une cour', 25],
    ['Un parking', 30],
    ['Une place', 22],
    ['Une salle', 9],
  ],
  build: ([what, r]) => ({
    statement: `${what} a la forme d’un carré d’aire ${r * r} m². On appelle $x$ la longueur de son côté, en mètres : $x^2 = ${r * r}$.`,
    questions: [
      howMany(r * r),
      {
        ask: 'Quelle est la longueur du côté, en mètres ?',
        type: 'rational',
        answer: r,
        format: 'Un nombre entier, sans unité',
        look: 'Une longueur est un nombre positif.',
        direction: `Cherche le nombre positif dont le carré est ${r * r}.`,
        right: `Le côté mesure ${r} m : la solution négative n’est pas une longueur.`,
        wrong: 'Des deux solutions de l’équation, une seule peut être une longueur.',
        lines: [
          `$x^2 = ${r * r}$ : $x = ${r}$ ou $x = ${num(-r)}$.`,
          `Une longueur est positive : le côté mesure ${r} m.`,
        ],
        seconds: 60,
        points: ['P2'],
      },
      {
        ask: 'Quel est son périmètre, en mètres ?',
        type: 'rational',
        answer: 4 * r,
        format: 'Un nombre entier, sans unité',
        look: 'Un carré a quatre côtés de même longueur.',
        direction: 'Multiplie la longueur du côté par 4.',
        right: `$4 \\times ${r} = ${4 * r}$ m.`,
        wrong: 'Le périmètre d’un carré est quatre fois son côté.',
        lines: [`$4 \\times ${r} = ${4 * r}$.`],
        seconds: 40,
      },
    ],
  }),
};

/** L3 — isolate the square: one operation. */
const isoler = {
  title: 'Isoler le carré',
  tags: ['équation', 'se ramener'],
  point: 'P3',
  points: '03',
  minutes: 6,
  brevet: 2,
  heading: 'Exercice',
  cases: [
    [7, 13],
    [10, 4],
    [12, 30],
    [5, 8],
    [9, 21],
  ],
  build: ([r, d]) => ({
    statement: `On veut résoudre $x^2 − ${r * r} = 0$, puis $x^2 + ${d} = 0$.`,
    questions: [
      {
        ask: `$x^2 − ${r * r} = 0$ se ramène à $x^2 = a$. Quel est le nombre $a$ ?`,
        type: 'rational',
        answer: r * r,
        format: REL,
        look: 'On isole $x^2$ : la même opération sur les deux membres.',
        direction: 'Ajoute aux deux membres ce qui est retiré à $x^2$.',
        right: `$x^2 = ${r * r}$.`,
        wrong: 'Ajoute le même nombre aux deux membres pour laisser $x^2$ seul.',
        lines: [`$x^2 − ${r * r} + ${r * r} = 0 + ${r * r}$.`, `$x^2 = ${r * r}$.`],
        seconds: 45,
      },
      {
        ask: `Quelle est la solution NÉGATIVE de $x^2 − ${r * r} = 0$ ?`,
        type: 'rational',
        answer: -r,
        format: REL,
        look: 'L’équation a deux solutions opposées.',
        direction: 'Cherche le nombre positif qui convient, puis prends son opposé.',
        right: `Les solutions sont ${r} et ${num(-r)}.`,
        wrong: 'Les deux solutions sont un nombre et son opposé.',
        lines: [`$x^2 = ${r * r}$ : $x = ${r}$ ou $x = ${num(-r)}$.`],
        result: num(-r),
        seconds: 60,
      },
      {
        ask: `Combien de solutions a l’équation $x^2 + ${d} = 0$ ?`,
        type: 'rational',
        answer: 0,
        format: COUNT,
        look: 'Isole d’abord $x^2$, puis regarde le signe.',
        direction: `Retire ${d} aux deux membres.`,
        right: `$x^2 = ${num(-d)}$ : aucun nombre n’a un carré négatif.`,
        wrong: 'Une fois $x^2$ isolé, le membre de droite est négatif.',
        lines: [`$x^2 = ${num(-d)}$.`, 'Un carré n’est jamais négatif : aucune solution.'],
        seconds: 60,
        points: ['P1'],
      },
    ],
  }),
};

/** L3 — a solution that is not whole, framed by two whole numbers. */
const encadrer = {
  title: 'Une racine qui ne tombe pas juste',
  tags: ['racine carrée', 'encadrer'],
  point: 'P2',
  points: '03',
  minutes: 6,
  brevet: 2,
  heading: 'Exercice',
  cases: [20, 75, 90, 12, 150],
  build: (n) => {
    const k = Math.floor(Math.sqrt(n));
    return {
      statement: `On considère l’équation $x^2 = ${n}$. Le nombre ${n} n’est pas un carré parfait.`,
      questions: [
        howMany(n),
        {
          ask: `La solution positive s’écrit $\\sqrt{${n}}$. Elle est comprise entre deux entiers qui se suivent. Quel est le plus petit des deux ?`,
          type: 'rational',
          answer: k,
          format: INT,
          look: `Cherche deux carrés parfaits qui se suivent, l’un plus petit que ${n}, l’autre plus grand.`,
          direction: 'Récite les carrés des entiers, de celui de 1 à celui de 13.',
          right: `$${k}^2 = ${k * k}$ et $${k + 1}^2 = ${(k + 1) ** 2}$ : $\\sqrt{${n}}$ est entre ${k} et ${k + 1}.`,
          wrong: `Encadre ${n} par deux carrés parfaits qui se suivent.`,
          lines: [`$${k * k} < ${n} < ${(k + 1) ** 2}$.`, `Donc $${k} < \\sqrt{${n}} < ${k + 1}$.`],
          seconds: 90,
        },
        {
          ask: 'L’autre solution est comprise entre deux entiers négatifs qui se suivent. Quel est le plus petit des deux ?',
          type: 'rational',
          answer: -(k + 1),
          format: REL,
          look: `L’autre solution est $-\\sqrt{${n}}$, l’opposé de la première.`,
          direction: 'Prends les opposés des deux entiers trouvés : attention à l’ordre des nombres négatifs.',
          right: `$-\\sqrt{${n}}$ est entre ${num(-(k + 1))} et ${num(-k)}.`,
          wrong: 'Sur la droite graduée, les opposés se rangent dans l’ordre inverse.',
          lines: [`$${k} < \\sqrt{${n}} < ${k + 1}$.`, `Donc $${num(-(k + 1))} < -\\sqrt{${n}} < ${num(-k)}$.`],
          result: num(-(k + 1)),
          seconds: 90,
        },
      ],
    };
  },
};

/** L4 — two operations before the square is alone. */
const deuxOperations = {
  title: 'Deux opérations pour isoler',
  tags: ['équation', 'se ramener'],
  point: 'P3',
  points: '04',
  minutes: 8,
  calculator: true,
  cases: [
    [3, 5, 4],
    [2, -9, 6],
    [5, 12, 3],
    [4, -20, 5],
    [6, 1, 2],
  ],
  build: ([k, b, r]) => {
    const c = k * r * r + b;
    const lhs = `${k}x^2 ${b < 0 ? '−' : '+'} ${Math.abs(b)}`;
    return {
      statement: `On veut résoudre l’équation $${lhs} = ${c}$.`,
      questions: [
        {
          ask: 'L’équation se ramène à $x^2 = a$. Quel est le nombre $a$ ?',
          type: 'rational',
          answer: r * r,
          format: REL,
          look: `Isole d’abord $${k}x^2$, puis divise.`,
          direction: `${b < 0 ? `Ajoute ${-b}` : `Retire ${b}`} aux deux membres, puis divise par ${k}.`,
          right: `$${k}x^2 = ${c - b}$, donc $x^2 = ${r * r}$.`,
          wrong: 'Deux opérations sur les deux membres : la première laisse le terme en $x^2$ seul.',
          lines: [
            `$${k}x^2 = ${c} ${b < 0 ? '+' : '−'} ${Math.abs(b)} = ${c - b}$.`,
            `$x^2 = ${c - b} \\div ${k} = ${r * r}$.`,
          ],
          seconds: 120,
        },
        ...bothRoots(r, `Cherche le nombre positif dont le carré est ${r * r}.`).map((q) => ({
          ...q,
          ask: q.ask.replace(`de $x^2 = ${r * r}$`, 'de l’équation'),
        })),
      ],
    };
  },
};

/** L4 — a square with the area of a rectangle. */
const memeAire = {
  title: 'Un carré de même aire',
  tags: ['problème', 'aire'],
  point: 'P3',
  points: '04',
  minutes: 8,
  calculator: true,
  demand: 'transfer',
  cases: [
    [27, 3],
    [32, 2],
    [20, 5],
    [45, 5],
    [12, 3],
  ],
  build: ([L, l]) => {
    const A = L * l,
      r = Math.sqrt(A);
    return {
      statement: `Un rectangle mesure ${L} cm sur ${l} cm. Un carré de côté $x$ cm a la même aire que ce rectangle.`,
      questions: [
        {
          ask: 'L’équation du problème s’écrit $x^2 = a$. Quel est le nombre $a$ ?',
          type: 'rational',
          answer: A,
          format: INT,
          look: 'L’aire du carré est $x^2$ ; elle est égale à celle du rectangle.',
          direction: `Calcule $${L} \\times ${l}$.`,
          right: `L’aire du rectangle est ${A} cm² : $x^2 = ${A}$.`,
          wrong: 'Calcule l’aire du rectangle : c’est aussi celle du carré.',
          lines: [`$${L} \\times ${l} = ${A}$.`, `$x^2 = ${A}$.`],
          seconds: 60,
        },
        {
          ask: 'Quel est le côté du carré, en centimètres ?',
          type: 'rational',
          answer: r,
          format: 'Un nombre entier, sans unité',
          look: 'Des deux solutions de l’équation, une seule est une longueur.',
          direction: `Cherche le nombre positif dont le carré est ${A}.`,
          right: `Le carré a pour côté ${r} cm.`,
          wrong: 'Une longueur est positive : garde la solution positive.',
          lines: [`$x^2 = ${A}$ : $x = ${r}$ ou $x = ${num(-r)}$.`, `Le côté mesure ${r} cm.`],
          points: ['P2'],
          seconds: 90,
        },
        {
          ask: 'De combien de centimètres le périmètre du rectangle dépasse-t-il celui du carré ?',
          type: 'rational',
          answer: 2 * (L + l) - 4 * r,
          format: 'Un nombre entier, sans unité',
          look: 'Calcule les deux périmètres.',
          direction: `Le rectangle : $2 \\times (${L} + ${l})$. Le carré : quatre fois son côté.`,
          right: `${2 * (L + l)} cm pour le rectangle, ${4 * r} cm pour le carré : ${2 * (L + l) - 4 * r} cm de plus.`,
          wrong: 'Même aire ne veut pas dire même périmètre : calcule chacun.',
          lines: [
            `Rectangle : $2 \\times ${L + l} = ${2 * (L + l)}$.`,
            `Carré : $4 \\times ${r} = ${4 * r}$.`,
            `Écart : ${2 * (L + l) - 4 * r}.`,
          ],
          seconds: 120,
        },
      ],
    };
  },
};

/** L5 — (x − a)² = b²: the square of a bracket. */
const parenthese = {
  title: 'Le carré d’une parenthèse',
  tags: ['équation', 'carré', 'brevet'],
  point: 'P3',
  points: '05',
  minutes: 10,
  calculator: true,
  demand: 'transfer',
  cases: [
    [3, 8],
    [5, 2],
    [1, 10],
    [7, 12],
    [4, 9],
  ],
  build: ([a, b]) => ({
    statement: `On veut résoudre l’équation $(x − ${a})^2 = ${b * b}$. On pose $X = x − ${a}$ : l’équation devient $X^2 = ${b * b}$.`,
    questions: [
      {
        ask: `Quelle est la solution positive de $X^2 = ${b * b}$ ?`,
        type: 'rational',
        answer: b,
        format: INT,
        look: `Cherche le nombre positif dont le carré est ${b * b}.`,
        direction: 'Récite les carrés des nombres entiers.',
        right: `$X = ${b}$ ou $X = ${num(-b)}$.`,
        wrong: `Cherche le nombre qui, multiplié par lui-même, donne ${b * b}.`,
        lines: [`$X^2 = ${b * b}$ : $X = ${b}$ ou $X = ${num(-b)}$.`],
        seconds: 60,
      },
      {
        ask: 'Quelle est la plus grande solution $x$ de l’équation de départ ?',
        type: 'rational',
        answer: a + b,
        format: REL,
        look: `$X = x − ${a}$ : pour retrouver $x$, on ajoute ${a}.`,
        direction: `Résous $x − ${a} = ${b}$.`,
        right: `$x = ${a} + ${b} = ${a + b}$.`,
        wrong: 'Reviens à $x$ : chaque valeur de $X$ donne une valeur de $x$.',
        lines: [`$x − ${a} = ${b}$ donne $x = ${a + b}$.`],
        seconds: 120,
      },
      {
        ask: 'Quelle est la plus petite solution ?',
        type: 'rational',
        answer: a - b,
        format: REL,
        look: `L’autre valeur de $X$ est ${num(-b)}.`,
        direction: `Résous $x − ${a} = ${num(-b)}$.`,
        right: `$x = ${a} − ${b} = ${num(a - b)}$. Vérification : $(${num(a - b)} − ${a})^2 = (${num(-b)})^2 = ${b * b}$.`,
        wrong: 'N’oublie pas la valeur négative de $X$.',
        lines: [`$x − ${a} = ${num(-b)}$ donne $x = ${num(a - b)}$.`, `Les solutions sont ${num(a - b)} et ${a + b}.`],
        result: num(a - b),
        seconds: 120,
      },
    ],
  }),
};

/** L5 — a calculation program run backwards. */
const programme = {
  title: 'Un programme à l’envers',
  tags: ['programme de calcul', 'équation', 'brevet'],
  point: 'P3',
  points: '05',
  minutes: 10,
  calculator: true,
  demand: 'transfer',
  cases: [
    [2, 7, 5, 3],
    [3, 4, 4, 2],
    [5, 20, 3, 4],
    [4, 9, 6, 1],
    [2, 30, 7, 5],
  ],
  build: ([k, c, r, v]) => {
    const f = (x) => k * x * x - c;
    return {
      statement: `Programme : choisir un nombre ; l’élever au carré ; multiplier le résultat par ${k} ; soustraire ${c}.`,
      questions: [
        {
          ask: `Quel résultat obtient-on en choisissant ${num(-v)} ?`,
          type: 'rational',
          answer: f(v),
          format: REL,
          look: 'Le carré d’un nombre négatif est positif.',
          direction: `Calcule $(${num(-v)})^2$, multiplie par ${k}, puis retire ${c}.`,
          right: `$${k} \\times ${v * v} − ${c} = ${num(f(v))}$.`,
          wrong: 'Commence par le carré : il est positif.',
          lines: [`$(${num(-v)})^2 = ${v * v}$.`, `$${k} \\times ${v * v} − ${c} = ${num(f(v))}$.`],
          result: num(f(v)),
          seconds: 75,
        },
        {
          ask: `On veut obtenir ${f(r)}. Cela revient à résoudre $x^2 = a$. Quel est le nombre $a$ ?`,
          type: 'rational',
          answer: r * r,
          format: INT,
          look: `Avec $x$ au départ, le programme donne $${k}x^2 − ${c}$.`,
          direction: `Résous $${k}x^2 − ${c} = ${f(r)}$ : ajoute ${c}, puis divise par ${k}.`,
          right: `$${k}x^2 = ${f(r) + c}$, donc $x^2 = ${r * r}$.`,
          wrong: 'Remonte le programme : défais la soustraction, puis la multiplication.',
          lines: [`$${k}x^2 − ${c} = ${f(r)}$.`, `$${k}x^2 = ${f(r) + c}$.`, `$x^2 = ${r * r}$.`],
          seconds: 150,
        },
        {
          ask: `Quel nombre NÉGATIF faut-il choisir pour obtenir ${f(r)} ?`,
          type: 'rational',
          answer: -r,
          format: REL,
          look: 'Deux nombres opposés donnent ce résultat.',
          direction: `Cherche les nombres dont le carré est ${r * r}.`,
          right: `${r} et ${num(-r)} donnent tous les deux ${f(r)}.`,
          wrong: 'L’équation a deux solutions : on demande la négative.',
          lines: [`$x^2 = ${r * r}$ : $x = ${r}$ ou $x = ${num(-r)}$.`],
          result: num(-r),
          points: ['P2'],
          seconds: 60,
        },
        {
          ask: `Combien de nombres donnent le résultat ${num(-c - k)} ?`,
          type: 'rational',
          answer: 0,
          format: COUNT,
          look: 'Isole $x^2$, puis regarde le signe.',
          direction: `Résous $${k}x^2 − ${c} = ${num(-c - k)}$.`,
          right: `$${k}x^2 = ${num(-k)}$, donc $x^2 = −1$ : aucun nombre ne convient.`,
          wrong: 'Une fois $x^2$ isolé, le membre de droite est négatif.',
          lines: [`$${k}x^2 = ${num(-c - k)} + ${c} = ${num(-k)}$.`, '$x^2 = −1$ : un carré n’est jamais négatif.'],
          points: ['P1'],
          seconds: 120,
        },
      ],
    };
  },
};

export default {
  levels: {
    1: [carres, signe],
    2: [deuxSolutions, terrain],
    3: [isoler, encadrer],
    4: [deuxOperations, memeAire],
    5: [parenthese, programme],
  },
};
