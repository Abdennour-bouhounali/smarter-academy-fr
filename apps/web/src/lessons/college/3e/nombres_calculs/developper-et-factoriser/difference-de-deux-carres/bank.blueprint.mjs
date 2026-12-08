/**
 * THE EXERCISE FAMILIES of lesson `difference-de-deux-carres` — compiled into the 50 sheets of
 * `content/practice/3e/difference-de-deux-carres/` by `npm run lesson:build -- difference-de-deux-carres --only bank`
 * (scripts/lib/lessonBuild.mjs › bankFiles). A family is one kind of exercise and its CASES (the numbers); every
 * answer is COMPUTED here from the case, never typed. No answer type takes « x² » yet: a square's answer is asked
 * through its numbers (the compromise of lesson 2's bank). Results stay under 1 000 (no thousands to group).
 */
import { affineAnswer, lin, num, quad } from '../../../../../../../../../scripts/lib/lessonBuild.mjs';

const INT = 'Un nombre entier';
const pair = (a, b) => `(${lin(a, b)})(${lin(a, -b)})`;

/** L1 — (x + a)(x − a) = x² − c, three times. */
const developper = {
  title: 'Somme × différence',
  tags: ['développer', 'différence de deux carrés'],
  point: 'P1',
  points: '03',
  minutes: 4,
  cases: [
    [3, 7, 10],
    [4, 9, 6],
    [5, 8, 11],
    [2, 12, 6],
    [9, 5, 7],
  ],
  build: (list) => ({
    statement: 'Chaque produit, une fois développé et réduit, s’écrit $x^2 − c$.',
    questions: list.map((a) => ({
      ask: `$${pair(1, a)}$ s’écrit $x^2 − c$. Quel est le nombre $c$ ?`,
      type: 'rational',
      answer: a * a,
      format: INT,
      look: 'Les deux parenthèses ont les mêmes termes : une somme et une différence.',
      direction: `Les produits croisés s’annulent : il reste $x^2$ et le carré de ${a}.`,
      right: `$${pair(1, a)} = ${quad(1, 0, -a * a)}$.`,
      wrong: 'Fais les quatre produits : les deux du milieu s’annulent.',
      lines: [`$${pair(1, a)} = x^2 − ${a}x + ${a}x − ${a * a}$.`, `$${pair(1, a)} = ${quad(1, 0, -a * a)}$.`],
      seconds: 60,
    })),
  }),
};

/** L1 — of what is each term the square? */
const reconnaitre = {
  title: 'Reconnaître deux carrés',
  tags: ['carrés', 'reconnaître'],
  point: 'P2',
  points: '03',
  minutes: 4,
  cases: [
    [7, 9, [3, 4]],
    [6, 11, [2, 5]],
    [8, 10, [5, 3]],
    [12, 5, [4, 7]],
    [9, 4, [6, 5]],
  ],
  build: ([b1, b2, [a, b]]) => ({
    statement: 'Une différence de deux carrés s’écrit $a^2 − b^2$, avec $b$ positif.',
    questions: [
      ...[b1, b2].map((b0) => ({
        ask: `$x^2 − ${b0 * b0}$ est la différence des carrés de $x$ et de quel nombre positif ?`,
        type: 'rational',
        answer: b0,
        format: INT,
        look: `Cherche le nombre positif dont le carré est ${b0 * b0}.`,
        direction: 'Récite les carrés : 1, 4, 9, 16, 25, 36, 49, 64, 81, 100, 121, 144.',
        right: `$${b0 * b0} = ${b0}^2$.`,
        wrong: `Cherche le nombre qui, multiplié par lui-même, donne ${b0 * b0}.`,
        lines: [`$${b0} \\times ${b0} = ${b0 * b0}$, donc $x^2 − ${b0 * b0} = x^2 − ${b0}^2$.`],
        seconds: 45,
      })),
      {
        ask: `$${a * a}x^2 − ${b * b}$ est la différence des carrés de $kx$ et de ${b}. Quel est le nombre positif $k$ ?`,
        type: 'rational',
        answer: a,
        format: INT,
        look: `Le carré de $kx$ est $k^2x^2$ : il faut que $k^2$ soit ${a * a}.`,
        direction: `Cherche le nombre positif dont le carré est ${a * a}.`,
        right: `$${a * a}x^2 = (${a}x)^2$.`,
        wrong: 'Le coefficient est au carré lui aussi : cherche sa racine.',
        lines: [`$(${a}x)^2 = ${a} \\times ${a} \\times x \\times x = ${a * a}x^2$.`],
        seconds: 60,
      },
    ],
  }),
};

/** L2 — factorise x² − b² and a²x² − b². */
const factoriser = {
  title: 'Factoriser une différence de deux carrés',
  tags: ['factoriser', 'différence de deux carrés'],
  point: 'P3',
  points: '02',
  minutes: 4,
  cases: [
    [9, [2, 3]],
    [6, [3, 5]],
    [11, [5, 2]],
    [8, [4, 3]],
    [12, [2, 7]],
  ],
  build: ([b0, [a, b]]) => ({
    statement: 'On factorise chaque expression en un produit d’une somme par une différence.',
    questions: [
      {
        ask: `$x^2 − ${b0 * b0} = (x + k)(x − k)$, avec $k$ positif. Quel est le nombre $k$ ?`,
        type: 'rational',
        answer: b0,
        format: INT,
        look: `${b0 * b0} est le carré d’un nombre entier.`,
        direction: 'Écris l’expression comme $x^2 − k^2$.',
        right: `$x^2 − ${b0 * b0} = ${pair(1, b0)}$.`,
        wrong: `Cherche le nombre dont le carré est ${b0 * b0}.`,
        lines: [`$x^2 − ${b0 * b0} = x^2 − ${b0}^2$.`, `$x^2 − ${b0 * b0} = ${pair(1, b0)}$.`],
      },
      {
        ask: `$${a * a}x^2 − ${b * b} = (kx + ${b})(kx − ${b})$, avec $k$ positif. Quel est le nombre $k$ ?`,
        type: 'rational',
        answer: a,
        format: INT,
        look: `$${a * a}x^2$ est le carré de $kx$.`,
        direction: `Cherche le nombre positif dont le carré est ${a * a}.`,
        right: `$${a * a}x^2 − ${b * b} = ${pair(a, b)}$.`,
        wrong: 'Le coefficient de $x^2$ est un carré : prends sa racine.',
        lines: [`$${a * a}x^2 − ${b * b} = (${a}x)^2 − ${b}^2$.`, `$${a * a}x^2 − ${b * b} = ${pair(a, b)}$.`],
      },
    ],
  }),
};

/** L2 — (x ± a)² = x² + bx + c. */
const carre = {
  title: 'Le carré d’une somme, d’une différence',
  tags: ['carré d’une somme', 'double produit'],
  point: 'P4',
  points: '02',
  minutes: 4,
  cases: [4, -3, 7, -6, 5],
  build: (a) => {
    const A = `(${lin(1, a)})^2`;
    const solution = [
      `$${A} = x^2 ${a < 0 ? '−' : '+'} 2 \\times x \\times ${Math.abs(a)} + ${Math.abs(a)}^2$.`,
      `$${A} = ${quad(1, 2 * a, a * a)}$.`,
    ];
    const q = (letter, answer, look) => ({
      ask: `Quel est le nombre $${letter}$ ?`,
      type: 'rational',
      answer,
      format: INT,
      look,
      direction: 'Écris le premier carré, le double produit avec son signe, puis le second carré.',
      right: `$${letter} = ${num(answer)}$.`,
      wrong: 'Le carré d’une somme porte un double produit : écris les quatre produits pour le retrouver.',
      lines: solution,
      result: num(answer),
    });
    return {
      statement: `On considère $A = ${A}$. Une fois développée et réduite, $A$ s’écrit $x^2 + bx + c$.`,
      questions: [
        q('b', 2 * a, '$b$ est le nombre de $x$ : c’est le double produit.'),
        q('c', a * a, '$c$ est le nombre seul : c’est un carré.'),
      ],
    };
  },
};

/** L3 — a mental product read as a² − b². */
const malin = {
  title: 'Un calcul malin',
  tags: ['calcul mental', 'différence de deux carrés'],
  point: 'P1',
  points: '03',
  minutes: 5,
  cases: [
    [20, 1],
    [30, 2],
    [20, 3],
    [30, 1],
    [25, 5],
  ],
  build: ([a, b]) => ({
    statement: `On calcule $${a + b} \\times ${a - b}$ de tête, en l’écrivant $(a + b)(a − b)$ avec $a$ et $b$ entiers positifs.`,
    questions: [
      {
        ask: 'Quel est le nombre $a$ ?',
        type: 'rational',
        answer: a,
        format: INT,
        look: `${a + b} et ${a - b} sont à la même distance d’un nombre rond.`,
        direction: '$a$ est le nombre au milieu des deux facteurs.',
        right: `$a = ${a}$.`,
        wrong: 'Cherche le nombre placé juste au milieu des deux facteurs.',
        lines: [`$${a + b} = ${a} + ${b}$ et $${a - b} = ${a} − ${b}$.`],
        seconds: 60,
      },
      {
        ask: 'Quel est le nombre $b$ ?',
        type: 'rational',
        answer: b,
        format: INT,
        look: '$b$ est l’écart entre $a$ et chacun des deux facteurs.',
        direction: `Calcule $${a + b} − ${a}$.`,
        right: `$b = ${b}$.`,
        wrong: 'Retire $a$ du plus grand des deux facteurs.',
        lines: [`$${a + b} − ${a} = ${b}$.`],
        seconds: 45,
      },
      {
        ask: `Combien vaut $${a + b} \\times ${a - b}$ ?`,
        type: 'rational',
        answer: a * a - b * b,
        format: INT,
        look: 'Le produit vaut $a^2 − b^2$.',
        direction: `Calcule $${a}^2$, puis retire $${b}^2$.`,
        right: `$${a + b} \\times ${a - b} = ${a * a - b * b}$.`,
        wrong: 'Calcule le carré de $a$, puis retire le carré de $b$.',
        lines: [
          `$${a + b} \\times ${a - b} = ${a}^2 − ${b}^2$.`,
          `$${a}^2 − ${b}^2 = ${a * a} − ${b * b} = ${a * a - b * b}$.`,
        ],
      },
    ],
  }),
};

/** L3 — (ax + b)(ax − b) = px² − q, then a value. */
const coefficient = {
  title: 'Développer avec un coefficient',
  tags: ['développer', 'coefficient'],
  point: 'P1',
  points: '03',
  minutes: 5,
  brevet: 2,
  calculator: true,
  heading: 'Exercice',
  cases: [
    [3, 2, 2],
    [2, 5, 3],
    [5, 1, 2],
    [4, 3, 1],
    [2, 7, 4],
  ],
  build: ([a, b, v]) => {
    const [p, q] = [a * a, b * b];
    const solution = [`$${pair(a, b)} = (${a}x)^2 − ${b}^2$.`, `$${pair(a, b)} = ${quad(p, 0, -q)}$.`];
    return {
      statement: `On considère $B = ${pair(a, b)}$. Une fois développée et réduite, $B$ s’écrit $px^2 − q$.`,
      questions: [
        {
          ask: 'Quel est le nombre $p$ ?',
          type: 'rational',
          answer: p,
          format: INT,
          look: `$p$ vient du carré de $${a}x$.`,
          direction: `$(${a}x)^2 = ${a} \\times ${a} \\times x^2$.`,
          right: `$p = ${p}$.`,
          wrong: 'Le coefficient est au carré lui aussi.',
          lines: solution,
        },
        {
          ask: 'Quel est le nombre $q$ ?',
          type: 'rational',
          answer: q,
          format: INT,
          look: `$q$ est le carré de ${b}.`,
          direction: `Calcule $${b} \\times ${b}$.`,
          right: `$q = ${q}$.`,
          wrong: `Le second terme est le carré de ${b}.`,
          lines: solution,
        },
        {
          ask: `Calcule $B$ pour $x = ${v}$.`,
          type: 'rational',
          answer: p * v * v - q,
          format: INT,
          look: 'Utilise la forme développée : elle est plus rapide à calculer.',
          direction: `Remplace $x$ par ${v} dans $${quad(p, 0, -q)}$.`,
          right: `Pour $x = ${v}$, $B = ${num(p * v * v - q)}$.`,
          wrong: 'Calcule d’abord le carré de $x$, puis multiplie, puis retire.',
          lines: [`$${p} \\times ${v}^2 − ${q} = ${p * v * v} − ${q} = ${num(p * v * v - q)}$.`],
          result: num(p * v * v - q),
          demand: 'transfer',
        },
      ],
    };
  },
};

/** L4 — a square terrace and its square pool. */
const terrasse = {
  title: 'Une terrasse et son bassin',
  tags: ['aire', 'factoriser'],
  point: 'P3',
  points: '04',
  minutes: 8,
  calculator: true,
  demand: 'transfer',
  cases: [
    [3, 13],
    [2, 12],
    [4, 14],
    [5, 15],
    [6, 16],
  ],
  build: ([b, v]) => ({
    statement: `Une terrasse carrée a pour côté $x$ mètres. Dans un coin, un bassin carré de côté ${b} mètres n’est pas dallé. Le nombre $x$ est plus grand que ${b}.`,
    questions: [
      {
        ask: `L’aire à daller s’écrit $x^2 − c$, en mètres carrés. Quel est le nombre $c$ ?`,
        type: 'rational',
        answer: b * b,
        format: INT,
        look: 'L’aire à daller est l’aire de la terrasse moins l’aire du bassin.',
        direction: `L’aire du bassin est $${b} \\times ${b}$.`,
        right: `L’aire à daller vaut $x^2 − ${b * b}$.`,
        wrong: 'Calcule l’aire du bassin carré.',
        lines: [
          'Aire de la terrasse : $x^2$.',
          `Aire du bassin : $${b}^2 = ${b * b}$.`,
          `Aire à daller : $x^2 − ${b * b}$.`,
        ],
        points: ['P2'],
      },
      {
        ask: `Cette aire se factorise en $(x + k)(x − k)$, avec $k$ positif. Quel est le nombre $k$ ?`,
        type: 'rational',
        answer: b,
        format: INT,
        look: `$x^2 − ${b * b}$ est une différence de deux carrés.`,
        direction: `${b * b} est le carré de ${b}.`,
        right: `$x^2 − ${b * b} = ${pair(1, b)}$.`,
        wrong: 'Écris chaque terme comme un carré.',
        lines: [`$x^2 − ${b * b} = x^2 − ${b}^2 = ${pair(1, b)}$.`],
      },
      {
        ask: `Calcule l’aire à daller pour $x = ${v}$, en mètres carrés.`,
        type: 'rational',
        answer: v * v - b * b,
        format: 'Un nombre entier, sans unité',
        look: 'La forme factorisée donne un produit facile.',
        direction: `Calcule $(${v} + ${b}) \\times (${v} − ${b})$.`,
        right: `L’aire à daller vaut ${v * v - b * b} mètres carrés.`,
        wrong: 'Remplace $x$ dans la forme factorisée, puis multiplie.',
        lines: [`$(${v} + ${b})(${v} − ${b}) = ${v + b} \\times ${v - b} = ${v * v - b * b}$.`],
      },
    ],
  }),
};

/** L4 — (x + a)² − x², then (x + a)² − (x − a)². */
const ecart = {
  title: 'Développer, puis réduire',
  tags: ['carré d’une somme', 'réduire'],
  point: 'P4',
  points: '04',
  minutes: 8,
  calculator: true,
  cases: [
    [3, 4],
    [5, 3],
    [2, 6],
    [4, 5],
    [6, 3],
  ],
  build: ([a, v]) => ({
    statement: `On considère $C = (x + ${a})^2 − x^2$ et $D = (x + ${a})^2 − (x − ${a})^2$.`,
    questions: [
      {
        ask: 'Développe et réduis $C$.',
        type: 'affine',
        answer: affineAnswer(2 * a, a * a),
        format: 'Une expression réduite, de la forme ax + b',
        look: 'Développe le carré, puis retire $x^2$.',
        direction: `Le double produit est $2 \\times x \\times ${a}$, le second carré est $${a}^2$.`,
        right: `$C = ${lin(2 * a, a * a)}$.`,
        wrong: 'Le carré d’une somme a trois termes : n’oublie pas le double produit.',
        lines: [
          `$(x + ${a})^2 = ${quad(1, 2 * a, a * a)}$.`,
          `$C = ${quad(1, 2 * a, a * a)} − x^2 = ${lin(2 * a, a * a)}$.`,
        ],
        result: lin(2 * a, a * a),
        seconds: 180,
      },
      {
        ask: `Calcule $C$ pour $x = ${v}$.`,
        type: 'rational',
        answer: 2 * a * v + a * a,
        format: INT,
        look: 'Utilise la forme réduite de $C$.',
        direction: `Remplace $x$ par ${v} dans $${lin(2 * a, a * a)}$.`,
        right: `Pour $x = ${v}$, $C = ${2 * a * v + a * a}$.`,
        wrong: 'Multiplie d’abord, ajoute ensuite.',
        lines: [`$${2 * a} \\times ${v} + ${a * a} = ${2 * a * v} + ${a * a} = ${2 * a * v + a * a}$.`],
      },
      {
        ask: 'Développe et réduis $D$.',
        type: 'affine',
        answer: affineAnswer(4 * a, 0),
        format: 'Une expression réduite, de la forme ax + b',
        look: 'Développe les deux carrés ; le − devant la seconde parenthèse change chaque signe.',
        direction: `$(x − ${a})^2 = ${quad(1, -2 * a, a * a)}$.`,
        right: `$D = ${4 * a}x$.`,
        wrong: 'Retire le second carré terme après terme, en changeant chaque signe.',
        lines: [
          `$D = (${quad(1, 2 * a, a * a)}) − (${quad(1, -2 * a, a * a)})$.`,
          `$D = ${quad(1, 2 * a, a * a)} − x^2 + ${2 * a}x − ${a * a}$.`,
          `$D = ${4 * a}x$.`,
        ],
        result: `${4 * a}x`,
        seconds: 240,
        points: ['P4', 'P1'],
      },
    ],
  }),
};

/** L5 — a square minus a product. */
const melange = {
  title: 'Un carré et un produit',
  tags: ['développer', 'réduire', 'identités'],
  point: 'P4',
  points: '04',
  minutes: 9,
  calculator: true,
  demand: 'transfer',
  cases: [
    [3, 2],
    [2, 5],
    [4, 3],
    [5, 4],
    [6, 2],
  ],
  build: ([a, v]) => ({
    statement: `On considère $E = (x + ${a})^2 − ${pair(1, a)}$.`,
    questions: [
      {
        ask: 'Développe et réduis $E$.',
        type: 'affine',
        answer: affineAnswer(2 * a, 2 * a * a),
        format: 'Une expression réduite, de la forme ax + b',
        look: 'Le premier terme est le carré d’une somme, le second une somme multipliée par une différence.',
        direction: `$${pair(1, a)} = ${quad(1, 0, -a * a)}$ : le − devant lui change chaque signe.`,
        right: `$E = ${lin(2 * a, 2 * a * a)}$.`,
        wrong: 'Développe chaque partie à part, puis retire la seconde en changeant ses signes.',
        lines: [
          `$(x + ${a})^2 = ${quad(1, 2 * a, a * a)}$.`,
          `$${pair(1, a)} = ${quad(1, 0, -a * a)}$.`,
          `$E = ${quad(1, 2 * a, a * a)} − x^2 + ${a * a} = ${lin(2 * a, 2 * a * a)}$.`,
        ],
        result: lin(2 * a, 2 * a * a),
        seconds: 260,
        points: ['P4', 'P1'],
      },
      {
        ask: `Calcule $E$ pour $x = ${v}$.`,
        type: 'rational',
        answer: 2 * a * v + 2 * a * a,
        format: INT,
        look: 'Utilise la forme réduite de $E$.',
        direction: `Remplace $x$ par ${v} dans $${lin(2 * a, 2 * a * a)}$.`,
        right: `Pour $x = ${v}$, $E = ${2 * a * v + 2 * a * a}$.`,
        wrong: 'Multiplie d’abord, ajoute ensuite.',
        lines: [`$${2 * a} \\times ${v} + ${2 * a * a} = ${2 * a * v} + ${2 * a * a} = ${2 * a * v + 2 * a * a}$.`],
      },
    ],
  }),
};

/** L5 — two differences of squares computed by factorising. */
const defi = {
  title: 'Factoriser pour calculer',
  tags: ['calcul mental', 'factoriser'],
  point: 'P3',
  points: '04',
  minutes: 8,
  heading: 'Défi',
  demand: 'transfer',
  cases: [
    [
      [13, 7],
      [26, 24],
    ],
    [
      [17, 3],
      [51, 49],
    ],
    [
      [18, 12],
      [16, 14],
    ],
    [
      [15, 5],
      [101, 99],
    ],
    [
      [23, 17],
      [32, 28],
    ],
  ],
  build: (pairs) => ({
    statement: 'Sans calculatrice : factorise chaque différence de deux carrés pour la calculer de tête.',
    questions: pairs.map(([a, b]) => ({
      ask: `Combien vaut $${a}^2 − ${b}^2$ ?`,
      type: 'rational',
      answer: a * a - b * b,
      format: INT,
      look: 'C’est une différence de deux carrés : elle s’écrit comme un produit.',
      direction: `Calcule $(${a} + ${b}) \\times (${a} − ${b})$.`,
      right: `$${a}^2 − ${b}^2 = ${a * a - b * b}$.`,
      wrong: 'Factorise d’abord : une somme multipliée par une différence.',
      lines: [`$${a}^2 − ${b}^2 = (${a} + ${b})(${a} − ${b})$.`, `$${a + b} \\times ${a - b} = ${a * a - b * b}$.`],
      seconds: 150,
    })),
  }),
};

export default {
  levels: {
    1: [developper, reconnaitre],
    2: [factoriser, carre],
    3: [malin, coefficient],
    4: [terrasse, ecart],
    5: [melange, defi],
  },
};
