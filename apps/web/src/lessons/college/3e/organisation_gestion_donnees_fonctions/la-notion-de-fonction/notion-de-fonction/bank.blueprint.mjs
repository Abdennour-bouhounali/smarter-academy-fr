/**
 * THE EXERCISE FAMILIES of lesson `notion-de-fonction` — compiled into the 50 sheets of
 * `content/practice/3e/notion-de-fonction/` by `npm run lesson:build -- notion-de-fonction --only bank`.
 * Every answer is COMPUTED from the case (`apply`, `value`). No number of the lesson's game: never $4x + 3$, never the
 * bowling's $6x + 2$; functions and contexts of a 14-year-old's week, positive and negative inputs, some decimals.
 */
import { affineAnswer, lin } from '../../../../../../../../../scripts/lib/lessonBuild.mjs';

const INT = 'Un nombre entier, avec le signe − s’il est négatif';
const DEC = 'Un nombre décimal, avec une virgule si besoin';
const AFF = 'Une expression de la forme ax + b';
const dec = (v) => String(Math.round(v * 1000) / 1000).replace('.', ',');
const tx = (v) => (v < 0 ? `-${dec(-v).replace(',', '{,}')}` : dec(v).replace(',', '{,}'));
/** A number inside a product: −4 in brackets. */
const par = (v) => (v < 0 ? `(${tx(v)})` : tx(v));

/** One step of a « programme de calcul »: ['times', 3] | ['plus', 4] | ['minus', 2]. */
const STEP = {
  times: { text: (n) => `multiplier par $${n}$`, f: (v, n) => v * n, tex: (v, n) => `${par(v)} \\times ${n}` },
  plus: { text: (n) => `ajouter $${n}$`, f: (v, n) => v + n, tex: (v, n) => `${tx(v)} + ${n}` },
  minus: { text: (n) => `soustraire $${n}$`, f: (v, n) => v - n, tex: (v, n) => `${tx(v)} - ${n}` },
};
const apply = (steps, x) => steps.reduce((v, [k, n]) => STEP[k].f(v, n), x);
const programText = (steps) => `Choisir un nombre ; ${steps.map(([k, n]) => STEP[k].text(n)).join(' ; puis ')}.`;
/** The lines of a run through the programme: « 5 × 3 = 15 », « 15 + 4 = 19 ». */
const runLines = (steps, x) => {
  let v = x;
  return steps.map(([k, n]) => {
    const w = STEP[k].f(v, n);
    const line = `$${STEP[k].tex(v, n)} = ${tx(w)}$`;
    v = w;
    return line;
  });
};
/** f(x) = ax + b at x, its TeX line « f(5) = 3 × 5 + 4 = 19 ». */
const value = (a, b, x) => a * x + b;
const valueLine = (f, a, b, x) =>
  `$${f}(${tx(x)}) = ${tx(a)} \\times ${par(x)} ${b < 0 ? '-' : '+'} ${tx(Math.abs(b))} = ${tx(value(a, b, x))}$`;
const isInt = (v) => Number.isInteger(v);

const number = (ask, answer, look, direction, lines, right, extra = {}) => ({
  ask,
  type: 'rational',
  answer: isInt(answer) ? String(answer) : dec(answer),
  result: tx(answer),
  format: isInt(answer) ? INT : DEC,
  look,
  direction,
  right,
  wrong: 'Reprends le calcul étape par étape.',
  lines,
  seconds: 60,
  ...extra,
});

/** L1 — the image of a number by an expression. */
const images = {
  title: 'Calculer une image',
  tags: ['fonction', 'image', 'expression'],
  point: 'P2',
  points: '02',
  minutes: 3,
  cases: [
    ['f', 3, 5, 4, 10],
    ['g', 2, -1, 6, -3],
    ['h', 5, 2, 3, 0],
    ['k', 7, -4, 2, 5],
    ['p', 4, 9, 5, -2],
  ],
  build: ([f, a, b, n, m]) => ({
    statement: `On considère la fonction $${f}$ définie par $${f}(x) = ${lin(a, b)}$.`,
    questions: [n, m].map((x) =>
      number(
        `Calcule l’image de $${tx(x)}$ par $${f}$.`,
        value(a, b, x),
        `Remplace $x$ par $${tx(x)}$ dans $${lin(a, b)}$.`,
        `$${a}x$ veut dire $${a} \\times x$ : la multiplication d’abord.`,
        [valueLine(f, a, b, x)],
        `$${f}(${tx(x)}) = ${tx(value(a, b, x))}$.`,
      ),
    ),
  }),
};

/** L1 — reading the notation: the number that goes in, the number that comes out. */
const lire = {
  title: 'Lire la notation des fonctions',
  tags: ['fonction', 'notation'],
  point: 'P1',
  points: '02',
  minutes: 2,
  cases: [
    ['t', 6, 20],
    ['m', 3, 11],
    ['r', 10, 4],
    ['v', 0, 7],
    ['s', 8, -3],
  ],
  build: ([f, x, y]) => ({
    statement: `La fonction $${f}$ associe au nombre $${tx(x)}$ le nombre $${tx(y)}$.`,
    questions: [
      number(
        `Avec la notation des fonctions, on écrit $${f}(\\ldots) = ${tx(y)}$. Quel nombre s’écrit entre les parenthèses ?`,
        x,
        'Les parenthèses accueillent le nombre que la fonction reçoit.',
        `La fonction $${f}$ reçoit un nombre et en donne un autre : lequel reçoit-elle ?`,
        [`$${f}$ reçoit $${tx(x)}$ et donne $${tx(y)}$.`, `$${f}(${tx(x)}) = ${tx(y)}$.`],
        `On écrit $${f}(${tx(x)}) = ${tx(y)}$.`,
        { demand: 'recall' },
      ),
      number(
        `Combien vaut $${f}(${tx(x)})$ ?`,
        y,
        `$${f}(${tx(x)})$ est le nombre que $${f}$ associe à $${tx(x)}$.`,
        'Relis la phrase de l’énoncé.',
        [`$${f}(${tx(x)}) = ${tx(y)}$.`],
        `$${f}(${tx(x)}) = ${tx(y)}$.`,
        { demand: 'recall' },
      ),
    ],
  }),
};

/** L2 — a « programme de calcul », run on two numbers. */
const programmes = {
  title: 'Un programme de calcul',
  tags: ['fonction', 'programme de calcul', 'image'],
  point: 'P2',
  points: '02',
  minutes: 4,
  cases: [
    [
      [
        ['times', 3],
        ['plus', 4],
      ],
      5,
      -2,
    ],
    [
      [
        ['plus', 2],
        ['times', 5],
      ],
      4,
      -6,
    ],
    [
      [
        ['minus', 7],
        ['times', 2],
      ],
      10,
      3,
    ],
    [
      [
        ['times', 6],
        ['minus', 9],
      ],
      2,
      0,
    ],
    [
      [
        ['plus', 8],
        ['times', 3],
      ],
      1,
      -10,
    ],
  ],
  build: ([steps, n, m]) => ({
    statement: `Voici un programme de calcul. ${programText(steps)}`,
    questions: [n, m].map((x) =>
      number(
        `Quel résultat obtient-on en choisissant $${tx(x)}$ ?`,
        apply(steps, x),
        'Fais les étapes dans l’ordre où le programme les donne.',
        `Commence par : ${STEP[steps[0][0]].text(steps[0][1])}.`,
        runLines(steps, x),
        `Avec $${tx(x)}$, le programme donne $${tx(apply(steps, x))}$.`,
      ),
    ),
  }),
};

/** L2 — from a programme to the expression of its function. */
const expressions = {
  title: 'Du programme à l’expression',
  tags: ['fonction', 'programme de calcul', 'notation'],
  point: 'P1',
  points: '02',
  minutes: 4,
  cases: [
    ['f', 5, -3, 4],
    ['g', 9, 1, 2],
    ['h', 2, -8, 7],
    ['u', 4, 6, -1],
    ['w', 8, -5, 3],
  ],
  build: ([f, a, b, n]) => {
    const steps = [
      ['times', a],
      [b < 0 ? 'minus' : 'plus', Math.abs(b)],
    ];
    return {
      statement: `${programText(steps)} On appelle $${f}$ la fonction qui, au nombre choisi $x$, associe le résultat du programme.`,
      questions: [
        {
          ask: `Écris $${f}(x)$ en fonction de $x$.`,
          type: 'affine',
          answer: affineAnswer(a, b),
          result: lin(a, b),
          format: AFF,
          look: 'Fais tourner le programme sur la lettre $x$ au lieu d’un nombre.',
          direction: `La première étape donne $${a} \\times x$, qu’on écrit $${a}x$.`,
          right: `$${f} : x \\mapsto ${lin(a, b)}$.`,
          wrong: 'Suis les étapes du programme dans l’ordre, avec la lettre $x$.',
          lines: [`$x \\times ${a} = ${a}x$`, `$${f}(x) = ${lin(a, b)}$`],
          seconds: 90,
        },
        number(
          `Calcule $${f}(${tx(n)})$.`,
          value(a, b, n),
          `Remplace $x$ par $${tx(n)}$ dans ton expression.`,
          'La multiplication d’abord.',
          [valueLine(f, a, b, n)],
          `$${f}(${tx(n)}) = ${tx(value(a, b, n))}$.`,
          { points: ['P2', 'P1'] },
        ),
      ],
    };
  },
};

/** L3 — an equality said with « image » and « antécédent ». */
const mots = {
  title: 'Image et antécédent',
  tags: ['fonction', 'image', 'antécédent'],
  point: 'P3',
  points: '03',
  minutes: 3,
  cases: [
    ['h', 5, 17],
    ['f', 12, 4],
    ['q', -3, 8],
    ['d', 9, 0],
    ['c', 0, -6],
  ],
  build: ([f, x, y]) => ({
    statement: `On sait que $${f}(${tx(x)}) = ${tx(y)}$.`,
    questions: [
      number(
        `Quelle est l’image de $${tx(x)}$ par $${f}$ ?`,
        y,
        'Cherche le nombre que la fonction fournit : ce qui sort.',
        `Dans $${f}(${tx(x)}) = ${tx(y)}$, ce qui sort est après le signe égal.`,
        [`$${f}(${tx(x)}) = ${tx(y)}$ : l’image de $${tx(x)}$ par $${f}$ est $${tx(y)}$.`],
        `L’image de $${tx(x)}$ par $${f}$ est $${tx(y)}$.`,
        { demand: 'reason' },
      ),
      number(
        `Donne un antécédent de $${tx(y)}$ par $${f}$.`,
        x,
        'Un antécédent est un nombre qui entre dans la fonction.',
        `Dans $${f}(${tx(x)}) = ${tx(y)}$, ce qui entre est entre les parenthèses.`,
        [`$${f}(${tx(x)}) = ${tx(y)}$ : $${tx(x)}$ est un antécédent de $${tx(y)}$ par $${f}$.`],
        `$${tx(x)}$ est un antécédent de $${tx(y)}$ par $${f}$.`,
        { demand: 'reason' },
      ),
    ],
  }),
};

/** L3 — compute an image, then say it with the words. Some functions are x² + c. */
const calculerDire = {
  title: 'Calculer, puis le dire',
  tags: ['fonction', 'image', 'antécédent'],
  point: 'P3',
  points: '03',
  minutes: 4,
  cases: [
    ['f', 'square', 1, -3, 4],
    ['g', 'line', 6, -5, 3],
    ['k', 'square', 1, 2, -3],
    ['m', 'line', -2, 10, 4],
    ['r', 'square', 1, -10, 5],
  ],
  build: ([f, kind, a, b, x]) => {
    const expr = kind === 'square' ? `x^2 ${b < 0 ? '-' : '+'} ${Math.abs(b)}` : lin(a, b);
    const y = kind === 'square' ? x * x + b : value(a, b, x);
    const line =
      kind === 'square'
        ? `$${f}(${tx(x)}) = ${par(x)}^2 ${b < 0 ? '-' : '+'} ${Math.abs(b)} = ${x * x} ${b < 0 ? '-' : '+'} ${Math.abs(b)} = ${tx(y)}$`
        : valueLine(f, a, b, x);
    return {
      statement: `On considère la fonction $${f} : x \\mapsto ${expr}$.`,
      questions: [
        number(
          `Calcule l’image de $${tx(x)}$ par $${f}$.`,
          y,
          `Remplace $x$ par $${tx(x)}$.`,
          kind === 'square' ? `$${par(x)}^2 = ${par(x)} \\times ${par(x)}$.` : 'La multiplication d’abord.',
          [line],
          `$${f}(${tx(x)}) = ${tx(y)}$.`,
          { points: ['P2', 'P3'] },
        ),
        number(
          `Complète la phrase : « $${tx(x)}$ est un antécédent de … par $${f}$ ».`,
          y,
          'Un antécédent entre dans la fonction ; de quel nombre est-il l’antécédent ?',
          'C’est le nombre que tu viens de calculer.',
          [`$${f}(${tx(x)}) = ${tx(y)}$`, `$${tx(x)}$ est un antécédent de $${tx(y)}$ par $${f}$.`],
          `$${tx(x)}$ est un antécédent de $${tx(y)}$ par $${f}$.`,
          { demand: 'reason' },
        ),
      ],
    };
  },
};

/** L4 — a price of the week as a function: its expression, an image, the words. */
const SITUATIONS = [
  ['Une piscine vend une carte à $12$ €, puis chaque entrée coûte $3$ €.', 'p', 'entrées', 3, 12, 8, 5],
  [
    'Pour une trottinette en libre-service, on paie $1$ € pour la déverrouiller, puis $0{,}20$ € par minute.',
    't',
    'minutes',
    0.2,
    1,
    15,
    30,
  ],
  ['Une sortie en kayak coûte $6$ € par heure, plus $10$ € pour le gilet et la pagaie.', 'k', 'heures', 6, 10, 3, 2],
  ['Un atelier de poterie demande $25$ € d’inscription, puis $7$ € par séance.', 'a', 'séances', 7, 25, 6, 10],
  ['Un cinéma propose une carte à $10$ €, puis chaque place coûte $5$ €.', 'c', 'places', 5, 10, 4, 7],
  ['Une imprimerie compte $3$ € de frais, puis $0{,}15$ € par page imprimée.', 'i', 'pages', 0.15, 3, 40, 100],
  ['Un cours de guitare coûte $20$ € d’inscription, puis $15$ € par heure.', 'g', 'heures', 15, 20, 4, 9],
  ['Au karting, chaque série de tours coûte $9$ €, et le casque se loue $4$ €.', 'v', 'séries', 9, 4, 3, 5],
  ['Un club de badminton demande $30$ € d’adhésion, puis $2$ € par tube de volants.', 'b', 'tubes', 2, 30, 5, 12],
  ['Une laverie fait payer $4$ € par machine, plus $1$ € de lessive.', 'l', 'machines', 4, 1, 3, 6],
];
const situations = {
  title: 'Une fonction de la vie courante',
  tags: ['fonction', 'image', 'antécédent', 'problème'],
  point: 'P2',
  points: '04',
  minutes: 6,
  cases: SITUATIONS,
  build: ([text, f, what, a, b, n, m]) => {
    const ax = isInt(a) ? lin(a, b) : `${tx(a)}x + ${b}`;
    return {
      statement: `${text} On note $${f}(x)$ le prix payé, en euros, pour $x$ ${what}.`,
      questions: [
        {
          ask: `Écris $${f}(x)$ en fonction de $x$.`,
          type: 'affine',
          answer: affineAnswer(a, b),
          result: ax,
          format: AFF,
          look: `Pour $x$ ${what}, on paie $x$ fois le prix unitaire, puis on ajoute la somme fixe.`,
          direction: `Le prix unitaire : $${tx(a)}$ € ; la somme fixe : $${b}$ €.`,
          right: `$${f}(x) = ${ax}$.`,
          wrong: 'Sépare ce qui dépend du nombre de ce qui se paie une seule fois.',
          lines: [`$${f}(x) = ${ax}$`],
          points: ['P1', 'P2'],
          seconds: 120,
        },
        number(
          `Calcule $${f}(${n})$.`,
          value(a, b, n),
          `Remplace $x$ par $${n}$.`,
          'La multiplication d’abord.',
          [valueLine(f, a, b, n), `Pour $${n}$ ${what}, on paie $${tx(value(a, b, n))}$ €.`],
          `$${f}(${n}) = ${tx(value(a, b, n))}$ : pour $${n}$ ${what}, on paie $${tx(value(a, b, n))}$ €.`,
        ),
        number(
          `Complète : « … est l’image de $${m}$ par $${f}$ ».`,
          value(a, b, m),
          'L’image de $' + m + '$ est le nombre que la fonction associe à $' + m + '$.',
          `Calcule $${f}(${m})$.`,
          [valueLine(f, a, b, m), `$${tx(value(a, b, m))}$ est l’image de $${m}$ par $${f}$.`],
          `$${tx(value(a, b, m))}$ est l’image de $${m}$ par $${f}$.`,
          { points: ['P3', 'P2'], demand: 'reason' },
        ),
      ],
    };
  },
};

/** L5 — two programmes, as on the brevet: run both, write one as a function, say a result with the words. */
const PAIRS = [
  [
    [
      ['times', 3],
      ['plus', 5],
    ],
    [
      ['plus', 1],
      ['times', 4],
    ],
    2,
    6,
  ],
  [
    [
      ['times', 2],
      ['minus', 7],
    ],
    [
      ['minus', 3],
      ['times', 5],
    ],
    9,
    4,
  ],
  [
    [
      ['times', 5],
      ['plus', 1],
    ],
    [
      ['plus', 6],
      ['times', 2],
    ],
    3,
    -1,
  ],
  [
    [
      ['times', 4],
      ['minus', 2],
    ],
    [
      ['plus', 2],
      ['times', 3],
    ],
    5,
    0,
  ],
  [
    [
      ['times', 7],
      ['plus', 3],
    ],
    [
      ['minus', 1],
      ['times', 6],
    ],
    2,
    10,
  ],
  [
    [
      ['times', 3],
      ['minus', 8],
    ],
    [
      ['plus', 5],
      ['times', 2],
    ],
    6,
    -4,
  ],
  [
    [
      ['times', 9],
      ['plus', 2],
    ],
    [
      ['minus', 4],
      ['times', 3],
    ],
    1,
    8,
  ],
  [
    [
      ['times', 6],
      ['minus', 1],
    ],
    [
      ['plus', 3],
      ['times', 4],
    ],
    4,
    -2,
  ],
  [
    [
      ['times', 2],
      ['plus', 9],
    ],
    [
      ['minus', 2],
      ['times', 7],
    ],
    8,
    5,
  ],
  [
    [
      ['times', 8],
      ['minus', 5],
    ],
    [
      ['plus', 4],
      ['times', 2],
    ],
    3,
    1,
  ],
];
const deuxProgrammes = {
  title: 'Deux programmes de calcul',
  tags: ['programme de calcul', 'fonction', 'image', 'antécédent', 'problème'],
  point: 'P2',
  points: '05',
  minutes: 8,
  brevet: 2,
  cases: PAIRS,
  build: ([A, B, n, m]) => {
    const [a, b] = [A[0][1], A[1][0] === 'plus' ? A[1][1] : -A[1][1]];
    return {
      statement: `Programme A : ${programText(A).replace(/^C/, 'c')} Programme B : ${programText(B).replace(/^C/, 'c')} On note $f$ la fonction qui, au nombre choisi $x$, associe le résultat du programme A.`,
      questions: [
        number(
          `Quel résultat donne le programme A avec $${tx(n)}$ ?`,
          apply(A, n),
          'Fais les étapes du programme A dans l’ordre.',
          `Commence par : ${STEP[A[0][0]].text(A[0][1])}.`,
          runLines(A, n),
          `Le programme A donne $${tx(apply(A, n))}$.`,
        ),
        number(
          `Quel résultat donne le programme B avec $${tx(m)}$ ?`,
          apply(B, m),
          'Fais les étapes du programme B dans l’ordre.',
          `Commence par : ${STEP[B[0][0]].text(B[0][1])}.`,
          runLines(B, m),
          `Le programme B donne $${tx(apply(B, m))}$.`,
        ),
        {
          ask: 'Écris $f(x)$ en fonction de $x$.',
          type: 'affine',
          answer: affineAnswer(a, b),
          result: lin(a, b),
          format: AFF,
          look: 'Fais tourner le programme A sur la lettre $x$.',
          direction: `La première étape donne $${a}x$.`,
          right: `$f(x) = ${lin(a, b)}$.`,
          wrong: 'Suis les étapes du programme A dans l’ordre, avec la lettre $x$.',
          lines: [`$x \\times ${a} = ${a}x$`, `$f(x) = ${lin(a, b)}$`],
          points: ['P1', 'P2'],
          seconds: 120,
        },
        number(
          `Le résultat de la question 1 est l’image d’un nombre par $f$. Quel est ce nombre, un antécédent de $${tx(apply(A, n))}$ par $f$ ?`,
          n,
          'Un antécédent est le nombre qui entre dans le programme.',
          'Relis la question 1 : quel nombre avais-tu choisi ?',
          [`$f(${tx(n)}) = ${tx(apply(A, n))}$`, `$${tx(n)}$ est un antécédent de $${tx(apply(A, n))}$ par $f$.`],
          `$f(${tx(n)}) = ${tx(apply(A, n))}$ : $${tx(n)}$ est un antécédent de $${tx(apply(A, n))}$.`,
          { points: ['P3', 'P2'], demand: 'reason' },
        ),
      ],
    };
  },
};

export default {
  levels: {
    1: [images, lire],
    2: [programmes, expressions],
    3: [mots, calculerDire],
    4: [situations],
    5: [deuxProgrammes],
  },
};
