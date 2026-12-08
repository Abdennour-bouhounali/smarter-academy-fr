/**
 * THE EXERCISE FAMILIES of lesson `prouver-avec-le-calcul-litteral` — compiled into the 50 sheets of
 * `content/practice/3e/prouver-avec-le-calcul-litteral/` by `npm run lesson:build -- prouver-avec-le-calcul-litteral
 * --only bank` (scripts/lib/lessonBuild.mjs › bankFiles). A family is one kind of exercise and its CASES (the numbers);
 * every answer is COMPUTED here from the case, never typed. Two limits of the answer types shape these families: no
 * type takes « x² », so a reduced form of degree 2 is asked through its numbers ($p$ and $q$); and `affine` reads the
 * letter $x$ only, so what is written with $n$ is asked through its numbers too ($a$ and $b$). The compiler does not
 * write a `choice` question: « is this claim always true? » is asked through the counter-example itself.
 * No program and no number of the lesson's yard.
 */
import { affineAnswer, lin, num, quad } from '../../../../../../../../../scripts/lib/lessonBuild.mjs';

const INT = 'Un nombre entier';
const REL = 'Un nombre entier, positif ou négatif';
const AFFINE = 'Une expression réduite, de la forme ax + b';
/** A number inside a product or under a square: « (−2) », « 3 ». */
const par = (v) => (v < 0 ? `(${num(v)})` : String(v));
const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));

/** L1 — the same two operations in both orders: where the parentheses go. */
const deuxOrdres = {
  title: 'Deux étapes, deux ordres',
  tags: ['programme de calcul', 'parenthèses'],
  point: 'P1',
  points: '03',
  minutes: 4,
  cases: [
    [5, 3, 2],
    [4, 6, 1],
    [7, 2, 3],
    [2, 9, 4],
    [6, 4, 5],
  ],
  build: ([a, k, v]) => ({
    statement: `Programme A : choisir un nombre ; lui ajouter ${a} ; multiplier le résultat par ${k}. Programme B : choisir un nombre ; le multiplier par ${k} ; ajouter ${a} au résultat.`,
    questions: [
      {
        ask: `Avec le programme A, quel résultat obtient-on en choisissant ${v} ?`,
        type: 'rational',
        answer: k * (v + a),
        format: INT,
        look: 'Suis les étapes dans l’ordre, une par une.',
        direction: `Calcule d’abord $${v} + ${a}$, puis multiplie ce résultat.`,
        right: `$(${v} + ${a}) \\times ${k} = ${k * (v + a)}$.`,
        wrong: 'Reprends les étapes dans l’ordre : l’addition d’abord, la multiplication ensuite.',
        lines: [`$${v} + ${a} = ${v + a}$.`, `$${v + a} \\times ${k} = ${k * (v + a)}$.`],
        seconds: 45,
      },
      {
        ask: 'On choisit $x$. Écris le résultat du programme A, développé et réduit.',
        type: 'affine',
        answer: affineAnswer(k, k * a),
        format: AFFINE,
        look: 'L’addition se fait d’abord : c’est tout son résultat qui est multiplié, il faut des parenthèses.',
        direction: `Écris $${k}(x + ${a})$, puis distribue ${k} sur chaque terme.`,
        right: `$${k}(x + ${a}) = ${lin(k, k * a)}$.`,
        wrong: 'Le multiplicateur agit sur tout le résultat précédent : place des parenthèses, puis développe.',
        lines: [
          `Les étapes : $x$, puis $x + ${a}$, puis $${k}(x + ${a})$.`,
          `$${k}(x + ${a}) = ${k} \\times x + ${k} \\times ${a} = ${lin(k, k * a)}$.`,
        ],
        result: lin(k, k * a),
        seconds: 75,
      },
      {
        ask: 'On choisit $x$. Écris le résultat du programme B, réduit.',
        type: 'affine',
        answer: affineAnswer(k, a),
        format: AFFINE,
        look: 'Ici la multiplication se fait d’abord : seul le nombre de départ est multiplié.',
        direction: `Écris $${k} \\times x$, puis ajoute ${a}.`,
        right: `Le programme B donne $${lin(k, a)}$ : les mêmes opérations dans un autre ordre, une autre expression.`,
        wrong: 'Dans le programme B, l’addition vient en dernier : elle n’est pas multipliée.',
        lines: [`Les étapes : $x$, puis $${k}x$, puis $${lin(k, a)}$.`],
        result: lin(k, a),
        seconds: 60,
      },
    ],
  }),
};

/** L1 — the next integer, the one before, and three in a row. */
const voisins = {
  title: 'Les entiers voisins',
  tags: ['entiers consécutifs', 'lettre'],
  point: 'P4',
  points: '03',
  minutes: 4,
  cases: [
    [6, 10],
    [9, 7],
    [12, 20],
    [4, 14],
    [15, 31],
  ],
  build: ([a, v]) => ({
    statement: 'Le nombre $n$ désigne un entier.',
    questions: [
      {
        ask: `L’entier qui suit $n + ${a}$ s’écrit $n + c$. Quel est le nombre $c$ ?`,
        type: 'rational',
        answer: a + 1,
        format: INT,
        look: 'Pour passer d’un entier au suivant, on ajoute 1.',
        direction: `Ajoute 1 à $n + ${a}$, puis réduis.`,
        right: `L’entier qui suit $n + ${a}$ est $n + ${a + 1}$.`,
        wrong: 'L’entier suivant n’est pas le double : on ajoute seulement 1.',
        lines: [`$n + ${a} + 1 = n + ${a + 1}$.`],
        seconds: 40,
      },
      {
        ask: `L’entier qui précède $n + ${a}$ s’écrit $n + d$. Quel est le nombre $d$ ?`,
        type: 'rational',
        answer: a - 1,
        format: INT,
        look: 'Pour passer d’un entier au précédent, on retire 1.',
        direction: `Retire 1 à $n + ${a}$, puis réduis.`,
        right: `L’entier qui précède $n + ${a}$ est $n + ${a - 1}$.`,
        wrong: 'L’entier précédent s’obtient en retirant 1, sans toucher à $n$.',
        lines: [`$n + ${a} − 1 = n + ${a - 1}$.`],
        seconds: 40,
      },
      {
        ask: `Pour $n = ${v}$, combien vaut la somme $n + (n + 1) + (n + 2)$ ?`,
        type: 'rational',
        answer: 3 * v + 3,
        format: INT,
        look: 'Ce sont trois entiers qui se suivent, en partant de $n$.',
        direction: `Additionne ${v}, ${v + 1} et ${v + 2}.`,
        right: `$${v} + ${v + 1} + ${v + 2} = ${3 * v + 3}$, soit $3 \\times ${v + 1}$.`,
        wrong: 'Écris les trois entiers avec leur valeur, puis additionne-les.',
        lines: [
          `$${v} + ${v + 1} + ${v + 2} = ${3 * v + 3}$.`,
          `Avec la lettre : $n + (n + 1) + (n + 2) = 3n + 3$, et $3 \\times ${v} + 3 = ${3 * v + 3}$.`,
        ],
        seconds: 60,
      },
    ],
  }),
};

/** L2 — one try on two programs, then the reduced form that settles it. */
const essaiPuisPreuve = {
  title: 'Un essai, puis une preuve',
  tags: ['programme de calcul', 'prouver', 'réduire'],
  point: 'P2',
  points: '03',
  minutes: 5,
  cases: [
    [2, 5, 13, 4],
    [3, 4, 19, 5],
    [1, 7, 9, 2],
    [4, 3, 20, 6],
    [2, 6, 17, 10],
  ],
  build: ([a, k, m, v]) => {
    const c = m - k * a;
    const r = k * (v - a) + m;
    return {
      statement: `Programme A : choisir un nombre ; lui soustraire ${a} ; multiplier le résultat par ${k} ; ajouter ${m}. Programme B : choisir un nombre ; le multiplier par ${k} ; ajouter ${c}.`,
      questions: [
        {
          ask: `Avec le programme A, quel résultat obtient-on en choisissant ${v} ?`,
          type: 'rational',
          answer: r,
          format: INT,
          look: 'Suis les trois étapes dans l’ordre.',
          direction: `Calcule $${v} − ${a}$, multiplie ce résultat, puis ajoute.`,
          right: `$(${v} − ${a}) \\times ${k} + ${m} = ${r}$.`,
          wrong: 'La soustraction se fait en premier : c’est son résultat qui est multiplié.',
          lines: [
            `$${v} − ${a} = ${v - a}$.`,
            `$${v - a} \\times ${k} = ${k * (v - a)}$.`,
            `$${k * (v - a)} + ${m} = ${r}$.`,
          ],
          points: ['P1'],
          seconds: 60,
        },
        {
          ask: `Avec le programme B, quel résultat obtient-on en choisissant ${v} ?`,
          type: 'rational',
          answer: r,
          format: INT,
          look: 'Dans le programme B, la multiplication se fait en premier.',
          direction: `Calcule $${v} \\times ${k}$, puis ajoute.`,
          right: `Le programme B donne aussi ${r}. Un essai qui marche : pas encore une preuve.`,
          wrong: 'Multiplie d’abord le nombre choisi, ajoute ensuite.',
          lines: [`$${v} \\times ${k} = ${k * v}$.`, `$${k * v} + ${c} = ${r}$.`],
          points: ['P1'],
          seconds: 45,
        },
        {
          ask: 'On choisit $x$. Écris le résultat du programme A, développé et réduit.',
          type: 'affine',
          answer: affineAnswer(k, c),
          format: AFFINE,
          look: 'La soustraction se fait d’abord : son résultat est multiplié en entier.',
          direction: `Écris $${k}(x − ${a}) + ${m}$, distribue ${k}, puis regroupe les deux nombres.`,
          right: `$${k}(x − ${a}) + ${m} = ${lin(k, c)}$ : c’est l’expression du programme B. Les deux programmes donnent le même résultat pour tout nombre.`,
          wrong: 'Distribue le multiplicateur sur les deux termes de la parenthèse, puis regroupe les deux nombres.',
          lines: [
            `Programme A : $${k}(x − ${a}) + ${m} = ${k}x − ${k * a} + ${m} = ${lin(k, c)}$.`,
            `Programme B : $${lin(k, c)}$.`,
            'La même forme réduite : les deux programmes donnent le même résultat pour tout nombre.',
          ],
          result: lin(k, c),
          seconds: 120,
        },
      ],
    };
  },
};

/** L2 — a claim checked with one number, refuted with another. */
const unEssaiTrompeur = {
  title: 'Un essai qui trompe',
  tags: ['contre-exemple', 'réfuter'],
  point: 'P3',
  points: '03',
  minutes: 4,
  cases: [
    [3, 8, 4, 1],
    [2, 7, 7, 3],
    [4, 6, 2, 5],
    [5, 12, 3, 0],
    [3, 10, 5, -1],
  ],
  build: ([k, c, t, w]) => ({
    statement: `Tom affirme : « Pour tout nombre $x$, les expressions $${k}x$ et $x + ${c}$ donnent le même résultat. » Il a essayé avec ${t}.`,
    questions: [
      {
        ask: `Pour $x = ${t}$, les deux expressions donnent le même nombre. Lequel ?`,
        type: 'rational',
        answer: k * t,
        format: INT,
        look: `Remplace $x$ par ${t} dans l’une des deux expressions.`,
        direction: `Calcule $${k} \\times ${t}$, puis contrôle avec $${t} + ${c}$.`,
        right: `$${k} \\times ${t} = ${k * t}$ et $${t} + ${c} = ${t + c}$ : l’essai de Tom marche.`,
        wrong: `Remplace $x$ par ${t} dans chaque expression : les deux calculs donnent le même nombre.`,
        lines: [`$${k} \\times ${t} = ${k * t}$.`, `$${t} + ${c} = ${t + c}$.`],
        seconds: 45,
      },
      {
        ask: `Calcule $${k}x$ pour $x = ${num(w)}$.`,
        type: 'rational',
        answer: k * w,
        format: REL,
        look: `Remplace $x$ par ${num(w)}.`,
        direction: `Calcule $${k} \\times ${par(w)}$.`,
        right: `$${k} \\times ${par(w)} = ${num(k * w)}$.`,
        wrong: `$${k}x$ est le produit de ${k} par le nombre choisi.`,
        lines: [`$${k} \\times ${par(w)} = ${num(k * w)}$.`],
        result: num(k * w),
        seconds: 40,
      },
      {
        ask: `Calcule $x + ${c}$ pour $x = ${num(w)}$.`,
        type: 'rational',
        answer: w + c,
        format: REL,
        look: `Remplace $x$ par ${num(w)}.`,
        direction: `Calcule $${num(w)} + ${c}$.`,
        right: `Pour $x = ${num(w)}$, on trouve ${num(k * w)} d’un côté et ${w + c} de l’autre : ${num(w)} est un contre-exemple, l’affirmation de Tom est réfutée.`,
        wrong: `Ajoute ${c} au nombre choisi.`,
        lines: [
          `$${num(w)} + ${c} = ${w + c}$.`,
          `Les deux résultats, ${num(k * w)} et ${w + c}, sont différents : ${num(w)} est un contre-exemple.`,
          'Un seul contre-exemple suffit : l’affirmation de Tom ne tient pas.',
        ],
        seconds: 40,
      },
    ],
  }),
};

/** L3 — a program with a square: one value, then the reduced form through its numbers. */
const avecUnCarre = {
  title: 'Un programme avec un carré',
  tags: ['programme de calcul', 'carré d’une somme'],
  point: 'P1',
  points: '03',
  minutes: 6,
  brevet: 2,
  heading: 'Exercice',
  cases: [
    [5, 9, 1],
    [4, 10, 3],
    [6, 25, 1],
    [7, 30, -2],
    [1, 6, 9],
  ],
  build: ([a, b, v]) => {
    const r = (v + a) ** 2 - b;
    const q = a * a - b;
    const solution = [
      `Le programme donne $(x + ${a})^2 − ${b}$.`,
      `$(x + ${a})^2 = ${quad(1, 2 * a, a * a)}$.`,
      `$(x + ${a})^2 − ${b} = ${quad(1, 2 * a, a * a)} − ${b} = ${quad(1, 2 * a, q)}$.`,
    ];
    return {
      statement: `Programme : choisir un nombre ; lui ajouter ${a} ; élever le résultat au carré ; soustraire ${b}.`,
      questions: [
        {
          ask: `Quel résultat obtient-on en choisissant ${num(v)} ?`,
          type: 'rational',
          answer: r,
          format: REL,
          look: 'Le carré porte sur tout le résultat de l’addition.',
          direction: `Calcule $(${num(v)} + ${a})^2$, puis retire ${b}.`,
          right: `$(${num(v)} + ${a})^2 − ${b} = ${num(r)}$.`,
          wrong: 'Fais l’addition, élève son résultat au carré, puis soustrais.',
          lines: [
            `$${num(v)} + ${a} = ${v + a}$.`,
            `$${v + a}^2 = ${(v + a) ** 2}$.`,
            `$${(v + a) ** 2} − ${b} = ${num(r)}$.`,
          ],
          result: num(r),
          seconds: 75,
        },
        {
          ask: 'On choisit $x$. Développé et réduit, le résultat s’écrit $x^2 + px + q$. Quel est le nombre $p$ ?',
          type: 'rational',
          answer: 2 * a,
          format: INT,
          look: `Le programme donne $(x + ${a})^2 − ${b}$ : développe le carré.`,
          direction: 'Le carré d’une somme porte un double produit : c’est lui qui donne le nombre de $x$.',
          right: `$p = ${2 * a}$ : c’est le double produit $2 \\times x \\times ${a}$.`,
          wrong: 'Écris $(x + a)^2$ comme un produit de deux parenthèses et fais les quatre produits.',
          lines: solution,
          result: String(2 * a),
          seconds: 120,
        },
        {
          ask: 'Quel est le nombre $q$ ?',
          type: 'rational',
          answer: q,
          format: REL,
          look: 'Le nombre seul vient du second carré, puis de la soustraction.',
          direction: `Calcule $${a}^2 − ${b}$.`,
          right: `$q = ${num(q)}$ : le programme s’écrit $${quad(1, 2 * a, q)}$.`,
          wrong: 'Regroupe les deux nombres seuls : le carré, puis ce que le programme soustrait.',
          lines: solution,
          result: num(q),
          seconds: 90,
        },
      ],
    };
  },
};

/** L3 — the sum of k consecutive integers: its reduced form, and the multiple it always is. */
const sommeDeSuite = {
  title: 'Une somme d’entiers qui se suivent',
  tags: ['entiers consécutifs', 'multiple', 'factoriser'],
  point: 'P4',
  points: '04',
  minutes: 7,
  brevet: 2,
  heading: 'Exercice',
  cases: [
    [5, 8],
    [4, 10],
    [7, 3],
    [6, 5],
    [9, 2],
  ],
  build: ([k, v]) => {
    const T = (k * (k - 1)) / 2;
    const d = gcd(k, T);
    const adds = Array.from({ length: k - 1 }, (_, i) => i + 1).join(' + ');
    const inside = lin(k / d, T / d, 'n');
    return {
      statement: `Le nombre $n$ désigne un entier. On additionne les ${k} entiers qui se suivent, de $n$ à $n + ${k - 1}$.`,
      questions: [
        {
          ask: `Pour $n = ${v}$, combien vaut cette somme ?`,
          type: 'rational',
          answer: k * v + T,
          format: INT,
          look: `Les entiers vont de ${v} à ${v + k - 1}.`,
          direction: 'Regroupe-les par deux : le premier avec le dernier, et ainsi de suite.',
          right: `La somme des entiers de ${v} à ${v + k - 1} vaut ${k * v + T}.`,
          wrong: `Écris les ${k} entiers, de ${v} à ${v + k - 1}, puis additionne-les.`,
          lines: [`$${Array.from({ length: k }, (_, i) => v + i).join(' + ')} = ${k * v + T}$.`],
          seconds: 90,
        },
        {
          ask: 'Avec la lettre, la somme réduite s’écrit $an + b$. Quel est le nombre $a$ ?',
          type: 'rational',
          answer: k,
          format: INT,
          look: 'Compte combien de fois $n$ apparaît dans la somme.',
          direction: 'Chaque entier de la liste contient un $n$.',
          right: `Il y a ${k} entiers, donc ${k} fois $n$ : $a = ${k}$.`,
          wrong: 'Écris la liste des entiers avec la lettre, puis compte les $n$.',
          lines: [`La somme contient ${k} fois $n$ : c’est $${k}n$.`],
          seconds: 60,
        },
        {
          ask: 'Quel est le nombre $b$ ?',
          type: 'rational',
          answer: T,
          format: INT,
          look: `$b$ est la somme des nombres ajoutés à $n$ : de 1 à ${k - 1}.`,
          direction: `Calcule $${adds}$.`,
          right: `$${adds} = ${T}$ : la somme s’écrit $${lin(k, T, 'n')}$.`,
          wrong: 'Additionne tout ce qui a été ajouté à $n$ dans la liste.',
          lines: [`$${adds} = ${T}$.`, `La somme réduite est $${lin(k, T, 'n')}$.`],
          seconds: 75,
        },
        {
          ask: 'La somme s’écrit aussi $k \\times (pn + q)$, où $p$ et $q$ sont des entiers. Quel est le plus grand entier $k$ possible ?',
          type: 'rational',
          answer: d,
          format: INT,
          look: 'Cherche un facteur commun aux deux termes de la somme réduite.',
          direction: `Le plus grand facteur commun est le plus grand diviseur commun de ${k} et de ${T}.`,
          right: `$${lin(k, T, 'n')} = ${d}(${inside})$ : la somme est toujours un multiple de ${d}${d === k ? '' : `, mais pas toujours un multiple de ${k}`}.`,
          wrong: 'Cherche le plus grand nombre qui divise à la fois le nombre de $n$ et le nombre seul.',
          lines: [
            `Le plus grand diviseur commun de ${k} et de ${T} est ${d}.`,
            `$${lin(k, T, 'n')} = ${d}(${inside})$, et $${inside}$ est un entier.`,
            `La somme de ${k} entiers qui se suivent est toujours un multiple de ${d}.`,
          ],
          demand: 'transfer',
          seconds: 120,
        },
      ],
    };
  },
};

/** L4 — two programs with a product of two sums: a try, then the same reduced form. */
const deuxProgrammes = {
  title: 'Deux programmes, un même résultat',
  tags: ['programme de calcul', 'double distributivité', 'prouver'],
  point: 'P2',
  points: '04',
  minutes: 9,
  calculator: true,
  cases: [
    [2, 7, 10, 3],
    [3, 5, 9, 2],
    [1, 8, 3, 4],
    [4, 6, 20, -1],
    [2, 9, 11, 5],
  ],
  build: ([a, b, c, v]) => {
    const [s, d] = [a + b, a * b - c];
    const r = (v + a) * (v + b) - c;
    const proof = [
      `Programme A : $(x + ${a})(x + ${b}) − ${c} = x^2 + ${b}x + ${lin(a, 0)} + ${a * b} − ${c} = ${quad(1, s, d)}$.`,
      `Programme B : $(x + ${s}) \\times x + ${d} = ${quad(1, s, d)}$.`,
      'La même forme réduite : les deux programmes donnent le même résultat pour tout nombre.',
    ];
    return {
      statement: `Programme A : choisir un nombre ; lui ajouter ${a} ; multiplier le résultat par la somme du nombre de départ et de ${b} ; soustraire ${c}. Programme B : choisir un nombre ; lui ajouter ${s} ; multiplier le résultat par le nombre de départ ; ajouter ${d}.`,
      questions: [
        {
          ask: `Avec le programme A, quel résultat obtient-on en choisissant ${num(v)} ?`,
          type: 'rational',
          answer: r,
          format: REL,
          look: 'Le programme A multiplie deux sommes, puis soustrait.',
          direction: `Calcule $(${num(v)} + ${a}) \\times (${num(v)} + ${b})$, puis retire ${c}.`,
          right: `$(${num(v)} + ${a}) \\times (${num(v)} + ${b}) − ${c} = ${num(r)}$.`,
          wrong: 'Calcule chacune des deux sommes, multiplie-les, puis soustrais.',
          lines: [`$${v + a} \\times ${v + b} = ${(v + a) * (v + b)}$.`, `$${(v + a) * (v + b)} − ${c} = ${num(r)}$.`],
          result: num(r),
          points: ['P1'],
          seconds: 90,
        },
        {
          ask: `Avec le programme B, quel résultat obtient-on en choisissant ${num(v)} ?`,
          type: 'rational',
          answer: r,
          format: REL,
          look: 'Le programme B multiplie une somme par le nombre de départ, puis ajoute.',
          direction: `Calcule $(${num(v)} + ${s}) \\times ${par(v)}$, puis ajoute ${d}.`,
          right: `Le programme B donne aussi ${num(r)}. Un essai ne prouve rien : il faut une lettre.`,
          wrong: 'Fais l’addition, multiplie par le nombre choisi, puis ajoute.',
          lines: [`$${v + s} \\times ${par(v)} = ${num((v + s) * v)}$.`, `$${num((v + s) * v)} + ${d} = ${num(r)}$.`],
          result: num(r),
          points: ['P1'],
          seconds: 75,
        },
        {
          ask: `On choisit $x$. Le programme A donne $(x + ${a})(x + ${b}) − ${c}$. Développé et réduit, il s’écrit $x^2 + px + q$. Quel est le nombre $p$ ?`,
          type: 'rational',
          answer: s,
          format: INT,
          look: 'Fais les quatre produits de la double distributivité.',
          direction: 'Deux des quatre produits contiennent $x$ : regroupe-les.',
          right: `$${b}x + ${lin(a, 0)} = ${s}x$ : $p = ${s}$.`,
          wrong: 'Chaque terme de la première parenthèse multiplie chaque terme de la seconde.',
          lines: proof.slice(0, 1),
          result: String(s),
          seconds: 150,
        },
        {
          ask: 'Quel est le nombre $q$ ?',
          type: 'rational',
          answer: d,
          format: INT,
          look: 'Le nombre seul vient du dernier produit, puis de la soustraction.',
          direction: `Calcule $${a} \\times ${b} − ${c}$.`,
          right: `Le programme A s’écrit $${quad(1, s, d)}$, comme le programme B : ils donnent le même résultat pour tout nombre.`,
          wrong:
            'Regroupe les deux nombres seuls : le dernier des quatre produits, puis ce que le programme soustrait.',
          lines: proof,
          result: String(d),
          seconds: 120,
        },
      ],
    };
  },
};

/** L4 — a claim that holds for two numbers: the student must find the one that breaks it. */
const affirmation = {
  title: 'Une affirmation à réfuter',
  tags: ['contre-exemple', 'réfuter', 'carré'],
  point: 'P3',
  points: '04',
  minutes: 8,
  calculator: true,
  demand: 'transfer',
  cases: [
    [1, 4, 2, 3],
    [2, 5, 0, 4],
    [3, 4, 1, 2],
    [1, 5, -1, 3],
    [2, 6, 10, 1],
  ],
  build: ([r1, r2, w, m]) => {
    const [c, s] = [r1 * r2, r1 + r2];
    const L = (x) => x * x + c;
    const R = (x) => s * x;
    const three = [r1, r2, m].sort((p, q) => p - q);
    return {
      statement: `Léa affirme : « Pour tout nombre $x$, les expressions $x^2 + ${c}$ et $${s}x$ donnent le même résultat. » Elle a essayé avec ${r1} et avec ${r2} : à chaque fois, les deux résultats étaient égaux.`,
      questions: [
        {
          ask: `Calcule $x^2 + ${c}$ pour $x = ${num(w)}$.`,
          type: 'rational',
          answer: L(w),
          format: INT,
          look: `Remplace $x$ par ${num(w)} ; le carré se calcule en premier.`,
          direction: `Calcule $${par(w)}^2$, puis ajoute ${c}.`,
          right: `$${par(w)}^2 + ${c} = ${L(w)}$.`,
          wrong: 'Élève d’abord le nombre choisi au carré, puis ajoute.',
          lines: [`$${par(w)}^2 + ${c} = ${w * w} + ${c} = ${L(w)}$.`],
          seconds: 60,
        },
        {
          ask: `Calcule $${s}x$ pour $x = ${num(w)}$.`,
          type: 'rational',
          answer: R(w),
          format: REL,
          look: `Remplace $x$ par ${num(w)}.`,
          direction: `Calcule $${s} \\times ${par(w)}$.`,
          right: `Pour $x = ${num(w)}$, on trouve ${L(w)} d’un côté et ${num(R(w))} de l’autre : ${num(w)} est un contre-exemple.`,
          wrong: `$${s}x$ est le produit de ${s} par le nombre choisi.`,
          lines: [
            `$${s} \\times ${par(w)} = ${num(R(w))}$.`,
            `Les deux résultats, ${L(w)} et ${num(R(w))}, sont différents : l’affirmation de Léa est réfutée.`,
          ],
          result: num(R(w)),
          seconds: 45,
        },
        {
          ask: `Parmi les nombres ${three[0]}, ${three[1]} et ${three[2]}, un seul est un contre-exemple. Lequel ?`,
          type: 'rational',
          answer: m,
          format: INT,
          look: 'Un contre-exemple est un nombre pour lequel les deux résultats sont différents.',
          direction: 'Teste chacun des trois nombres dans les deux expressions.',
          right: `Pour $x = ${m}$, on trouve ${L(m)} et ${R(m)} : deux résultats différents.`,
          wrong: 'Pour deux de ces nombres, les deux résultats sont égaux : cherche celui pour lequel ils diffèrent.',
          lines: three.map(
            (t) =>
              `Pour $x = ${t}$ : $${t}^2 + ${c} = ${L(t)}$ et $${s} \\times ${t} = ${R(t)}$, deux résultats ${L(t) === R(t) ? 'égaux' : 'différents'}.`,
          ),
          seconds: 180,
        },
      ],
    };
  },
};

/** L5 — a brevet-style program with two branches: values, the reduced form, then the way back. */
const typeBrevet = {
  title: 'Un programme de calcul, type brevet',
  tags: ['programme de calcul', 'double distributivité', 'brevet'],
  point: 'P2',
  points: '05',
  minutes: 10,
  calculator: true,
  demand: 'transfer',
  cases: [
    [3, 8, 2, -5, 4],
    [1, 6, 4, -3, 9],
    [2, 10, 3, -1, 5],
    [4, 5, 1, -6, 7],
    [2, 6, 5, -2, 10],
  ],
  build: ([a, b, v1, v2, x0]) => {
    const [s, p] = [a + b, a * b];
    const f = (x) => (x + a) * (x + b) - x * x;
    const target = s * x0 + p;
    const value = (v, seconds) => ({
      ask: `Quel résultat obtient-on en choisissant ${num(v)} ?`,
      type: 'rational',
      answer: f(v),
      format: REL,
      look: 'Calcule les deux résultats intermédiaires à partir du même nombre de départ.',
      direction: `Calcule $(${num(v)} + ${a}) \\times (${num(v)} + ${b})$, puis retire $${par(v)}^2$.`,
      right: `$(${num(v)} + ${a}) \\times (${num(v)} + ${b}) − ${par(v)}^2 = ${num(f(v))}$.`,
      wrong: 'Multiplie les deux résultats intermédiaires, puis soustrais le carré du nombre de départ.',
      lines: [
        `$${num(v)} + ${a} = ${num(v + a)}$ et $${num(v)} + ${b} = ${num(v + b)}$.`,
        `$${par(v + a)} \\times ${par(v + b)} = ${num((v + a) * (v + b))}$.`,
        `$${num((v + a) * (v + b))} − ${v * v} = ${num(f(v))}$.`,
      ],
      result: num(f(v)),
      points: ['P1'],
      seconds,
    });
    return {
      statement: `Programme : choisir un nombre ; lui ajouter ${a}, c’est le premier résultat ; ajouter ${b} au nombre de départ, c’est le second résultat ; multiplier les deux résultats ; soustraire le carré du nombre de départ.`,
      questions: [
        value(v1, 90),
        value(v2, 120),
        {
          ask: 'On choisit $x$. Développe et réduis le résultat du programme.',
          type: 'affine',
          answer: affineAnswer(s, p),
          format: AFFINE,
          look: `Le programme donne $(x + ${a})(x + ${b}) − x^2$.`,
          direction: 'Fais les quatre produits : les deux termes en $x^2$ s’annulent.',
          right: `$(x + ${a})(x + ${b}) − x^2 = ${lin(s, p)}$.`,
          wrong: 'Développe le produit des deux parenthèses, puis retire $x^2$.',
          lines: [
            `$(x + ${a})(x + ${b}) = x^2 + ${b}x + ${lin(a, 0)} + ${p} = ${quad(1, s, p)}$.`,
            `$${quad(1, s, p)} − x^2 = ${lin(s, p)}$.`,
          ],
          result: lin(s, p),
          seconds: 240,
        },
        {
          ask: `Quel nombre faut-il choisir au départ pour obtenir ${target} ?`,
          type: 'rational',
          answer: x0,
          format: INT,
          look: 'Utilise la forme réduite : elle doit valoir le résultat demandé.',
          direction: `Retire ${p} du résultat demandé, puis divise par ${s}.`,
          right: `$${s} \\times ${x0} + ${p} = ${target}$.`,
          wrong: 'Pars de la forme réduite et remonte les opérations, de la dernière à la première.',
          lines: [
            `$${lin(s, p)} = ${target}$.`,
            `$${s}x = ${target} − ${p} = ${target - p}$.`,
            `$x = ${target - p} \\div ${s} = ${x0}$.`,
          ],
          seconds: 180,
        },
      ],
    };
  },
};

/** L5 — a property of integers proved with n: the difference of two squares d apart. */
const ecartDeCarres = {
  title: 'Une propriété des entiers',
  tags: ['entiers', 'prouver', 'multiple', 'brevet'],
  point: 'P4',
  points: '05',
  minutes: 10,
  calculator: true,
  demand: 'transfer',
  cases: [
    [3, 10, 12],
    [4, 5, 9],
    [5, 2, 7],
    [6, 4, 5],
    [7, 3, 8],
  ],
  build: ([d, v, n0]) => {
    const [A, B] = [2 * d, d * d];
    const g = gcd(A, B);
    const inside = lin(A / g, B / g, 'n');
    const target = A * n0 + B;
    const proof = [
      `$(n + ${d})^2 = ${quad(1, A, B, 'n')}$.`,
      `$(n + ${d})^2 − n^2 = ${quad(1, A, B, 'n')} − n^2 = ${lin(A, B, 'n')}$.`,
    ];
    return {
      statement: `Le nombre $n$ désigne un entier. On calcule la différence entre le carré de $n + ${d}$ et le carré de $n$ : $(n + ${d})^2 − n^2$.`,
      questions: [
        {
          ask: `Calcule cette différence pour $n = ${v}$.`,
          type: 'rational',
          answer: A * v + B,
          format: INT,
          look: `Pour $n = ${v}$, l’autre entier est ${v + d}.`,
          direction: `Calcule $${v + d}^2 − ${v}^2$.`,
          right: `$${v + d}^2 − ${v}^2 = ${A * v + B}$.`,
          wrong: 'Calcule chaque carré, puis soustrais le plus petit du plus grand.',
          lines: [`$${v + d}^2 − ${v}^2 = ${(v + d) ** 2} − ${v * v} = ${A * v + B}$.`],
          seconds: 75,
        },
        {
          ask: 'Développée et réduite, la différence s’écrit $an + b$. Quel est le nombre $a$ ?',
          type: 'rational',
          answer: A,
          format: INT,
          look: 'Développe le carré de la somme ; les deux $n^2$ s’annulent.',
          direction: 'Le nombre de $n$ vient du double produit.',
          right: `$a = ${A}$ : c’est le double produit $2 \\times n \\times ${d}$.`,
          wrong: 'Le carré d’une somme a trois termes : écris-les tous avant de retirer $n^2$.',
          lines: proof,
          result: String(A),
          seconds: 150,
        },
        {
          ask: 'Quel est le nombre $b$ ?',
          type: 'rational',
          answer: B,
          format: INT,
          look: 'Le nombre seul est le second carré.',
          direction: `Calcule $${d} \\times ${d}$.`,
          right: `$b = ${B}$ : la différence s’écrit $${lin(A, B, 'n')}$.`,
          wrong: 'Le dernier terme du développement est le carré du nombre ajouté à $n$.',
          lines: proof,
          result: String(B),
          seconds: 60,
        },
        {
          ask: 'La différence s’écrit aussi $k \\times (pn + q)$, où $p$ et $q$ sont des entiers. Quel est le plus grand entier $k$ possible ?',
          type: 'rational',
          answer: g,
          format: INT,
          look: 'Cherche un facteur commun aux deux termes de la forme réduite.',
          direction: `Le plus grand facteur commun est le plus grand diviseur commun de ${A} et de ${B}.`,
          right: `$${lin(A, B, 'n')} = ${g}(${inside})$ : la différence est toujours un multiple de ${g}.`,
          wrong: 'Cherche le plus grand nombre qui divise à la fois le nombre de $n$ et le nombre seul.',
          lines: [
            `Le plus grand diviseur commun de ${A} et de ${B} est ${g}.`,
            `$${lin(A, B, 'n')} = ${g}(${inside})$, et $${inside}$ est un entier.`,
            `Pour tout entier $n$, la différence est un multiple de ${g}.`,
          ],
          seconds: 150,
        },
        {
          ask: `Pour quel entier $n$ la différence vaut-elle ${target} ?`,
          type: 'rational',
          answer: n0,
          format: INT,
          look: 'Utilise la forme réduite : elle doit valoir le nombre demandé.',
          direction: `Retire ${B} du nombre demandé, puis divise par ${A}.`,
          right: `$${A} \\times ${n0} + ${B} = ${target}$.`,
          wrong: 'Pars de la forme réduite et remonte les opérations, de la dernière à la première.',
          lines: [
            `$${lin(A, B, 'n')} = ${target}$.`,
            `$${A}n = ${target} − ${B} = ${target - B}$.`,
            `$n = ${target - B} \\div ${A} = ${n0}$.`,
          ],
          seconds: 150,
        },
      ],
    };
  },
};

export default {
  levels: {
    1: [deuxOrdres, voisins],
    2: [essaiPuisPreuve, unEssaiTrompeur],
    3: [avecUnCarre, sommeDeSuite],
    4: [deuxProgrammes, affirmation],
    5: [typeBrevet, ecartDeCarres],
  },
};
