/**
 * THE EXERCISE FAMILIES of lesson `antecedent-par-le-calcul` — compiled into the 50 sheets of
 * `content/practice/3e/antecedent-par-le-calcul/` by `npm run lesson:build -- antecedent-par-le-calcul --only bank`.
 * Every answer is COMPUTED from the case. The two antecedents of 0 by a product are asked one by one (« le plus petit »,
 * « le plus grand »): no answer type takes a pair of signed numbers. No function of the lesson's game.
 */
import { lin, num } from '../../../../../../../../../scripts/lib/lessonBuild.mjs';

const INT = 'Un nombre entier';
const REL = 'Un nombre entier, positif ou négatif';
const DEC = 'Un nombre décimal, avec une virgule si besoin';
const E = ' €';
const r2 = (v) => Math.round(v * 100) / 100;
/** A number as typed (« 2,5 », « −3 ») and as TeX (« 2{,}5 »). */
const dec = (v) => num(r2(v)).replace('.', ',');
const tx = (v) => dec(v).replace(',', '{,}');
const isInt = (v) => Number.isInteger(r2(v));
const par = (v) => (v < 0 ? `(${tx(v)})` : tx(v));
const RULE = 'Le produit vaut $0$ dès qu’un des deux facteurs vaut $0$.';

/** « Quel est l’antécédent … ? » of ax ± b = c, in two answers: the value of ax, then x. */
const twoSteps = (a, b, c, name = 'f') => {
  const ax = c - b;
  const x = ax / a;
  const undo = b >= 0 ? `On enlève $${b}$` : `On ajoute $${-b}$`;
  return [
    {
      ask: `On cherche l’antécédent de $${c}$ par $${name}$ : on résout $${lin(a, b)} = ${c}$. Combien vaut $${a}x$ ?`,
      type: 'rational',
      answer: ax,
      format: REL,
      look: `La machine multiplie par $${a}$, puis ${b >= 0 ? `ajoute $${b}$` : `soustrait $${-b}$`} : c’est cette dernière étape qu’on défait d’abord.`,
      direction: `${undo} aux deux membres.`,
      right: `$${a}x = ${c} ${b >= 0 ? '-' : '+'} ${Math.abs(b)} = ${num(ax)}$.`,
      wrong: 'Défais la dernière étape de la machine, et elle seule.',
      lines: [`$${lin(a, b)} = ${c}$`, `$${a}x = ${num(ax)}$`],
      result: num(ax),
      seconds: 60,
    },
    {
      ask: `Quel est l’antécédent de $${c}$ par $${name}$ ?`,
      type: 'rational',
      answer: dec(x),
      format: isInt(x) ? INT : DEC,
      look: `Il reste à défaire la multiplication par $${a}$.`,
      direction: `Divise $${num(ax)}$ par $${a}$.`,
      right: `$x = ${num(ax)} \\div ${a} = ${tx(x)}$, et $${name}(${tx(x)}) = ${c}$.`,
      wrong: 'Vérifie en calculant l’image de ta réponse : elle doit redonner le nombre de départ.',
      lines: [
        `$${a}x = ${num(ax)}$`,
        `$x = ${tx(x)}$`,
        `Vérification : $${a} \\times ${par(x)} ${b >= 0 ? '+' : '-'} ${Math.abs(b)} = ${c}$.`,
      ],
      result: tx(x),
      seconds: 60,
    },
  ];
};

/** The two antecedents of 0 of a product whose zeros are r and s (integers), asked smaller first. */
const twoZeros = (expr, r, s, how, h = 'h') => {
  const [lo, hi] = [Math.min(r, s), Math.max(r, s)];
  return [
    {
      ask: `On cherche les antécédents de $0$ par $${h} : x \\mapsto ${expr}$. Quel est le plus petit ?`,
      type: 'rational',
      answer: num(lo),
      format: REL,
      look: RULE,
      direction: how,
      right: `Les antécédents de $0$ sont $${num(lo)}$ et $${num(hi)}$ : le plus petit est $${num(lo)}$.`,
      wrong: 'Écris chaque facteur égal à $0$ et résous chacune des deux petites équations.',
      lines: [RULE, how, `Les antécédents de $0$ par $${h}$ sont $${num(lo)}$ et $${num(hi)}$.`],
      result: num(lo),
      seconds: 90,
    },
    {
      ask: 'Quel est le plus grand ?',
      type: 'rational',
      answer: num(hi),
      format: REL,
      look: 'C’est l’antécédent que donne l’autre facteur.',
      direction: 'Compare les deux antécédents trouvés.',
      right: `Le plus grand antécédent de $0$ est $${num(hi)}$.`,
      wrong: `Le nombre $0$ a deux antécédents par $${h}$ : un par facteur.`,
      lines: [`Les antécédents de $0$ par $${h}$ sont $${num(lo)}$ et $${num(hi)}$.`],
      result: num(hi),
      seconds: 45,
    },
  ];
};

/** The image of a number read on a graph, written in full. */
const image = (a, b, n) => a * n + b;
const imageLine = (a, b, n) =>
  `$f(${tx(n)}) = ${a} \\times ${par(n)} ${b >= 0 ? '+' : '-'} ${Math.abs(b)} = ${tx(image(a, b, n))}$`;

/** L1 — a function x ↦ ax: one step to undo. */
const lineaire = {
  title: 'Une étape à défaire',
  tags: ['fonction', 'antécédent', 'équation'],
  point: 'P1',
  points: '02',
  minutes: 3,
  cases: [
    [6, 7, 15],
    [5, 9, 12],
    [8, 6, 20],
    [4, 11, 18],
    [2, 13, 7],
  ],
  build: ([a, k, c]) => ({
    statement: `On considère la fonction $f : x \\mapsto ${a}x$.`,
    questions: [
      {
        ask: `Quel est l’antécédent de $${a * k}$ par $f$ ?`,
        type: 'rational',
        answer: k,
        format: INT,
        look: `On cherche le nombre $x$ tel que $${a}x = ${a * k}$.`,
        direction: `La machine multiplie par $${a}$ : on défait en divisant par $${a}$.`,
        right: `$${a * k} \\div ${a} = ${k}$, et $f(${k}) = ${a * k}$.`,
        wrong: 'Vérifie en calculant l’image de ta réponse.',
        lines: [`$${a}x = ${a * k}$`, `$x = ${a * k} \\div ${a} = ${k}$`],
        seconds: 45,
      },
      {
        ask: `Quel est l’antécédent de $${c}$ par $f$ ?`,
        type: 'rational',
        answer: dec(c / a),
        format: DEC,
        look: `On résout $${a}x = ${c}$.`,
        direction: `Divise $${c}$ par $${a}$ : le résultat n’est pas entier.`,
        right: `$${c} \\div ${a} = ${tx(c / a)}$.`,
        wrong: 'Un antécédent n’est pas toujours un nombre entier : fais la division jusqu’au bout.',
        lines: [`$${a}x = ${c}$`, `$x = ${c} \\div ${a} = ${tx(c / a)}$`],
        result: tx(c / a),
        seconds: 60,
      },
    ],
  }),
};

/** L1 — the image of the number read: does it give back the target? */
const ecart = {
  title: 'L’image du nombre lu',
  tags: ['fonction', 'image', 'lecture graphique'],
  point: 'P3',
  points: '02',
  minutes: 3,
  cases: [
    [3, 5, 5, 20],
    [2, 7, 6, 20],
    [5, 1, 4, 21],
    [4, 9, 3, 22],
    [6, 5, 4, 28],
  ],
  build: ([a, b, n, m]) => ({
    statement: `Sur la courbe de la fonction $f : x \\mapsto ${lin(a, b)}$, Léna lit qu’un antécédent de $${m}$ est $${n}$.`,
    questions: [
      {
        ask: `Calcule $f(${n})$.`,
        type: 'rational',
        answer: image(a, b, n),
        format: INT,
        look: `Remplace $x$ par $${n}$ dans $${lin(a, b)}$.`,
        direction: `Multiplie d’abord par $${a}$, puis ${b >= 0 ? 'ajoute' : 'soustrais'}.`,
        right: `${imageLine(a, b, n)}.`,
        wrong: 'Fais les deux étapes de la machine dans l’ordre.',
        lines: [imageLine(a, b, n)],
        seconds: 45,
      },
      {
        ask: `Calcule $${m} - f(${n})$. Si la lecture de Léna est exacte, tu trouves $0$.`,
        type: 'rational',
        answer: m - image(a, b, n),
        format: REL,
        look: `Compare $f(${n})$ avec $${m}$.`,
        direction: 'Fais la soustraction ; le résultat peut être négatif.',
        right:
          m === image(a, b, n)
            ? `$f(${n}) = ${m}$ : la lecture est exacte.`
            : `$${m} - ${image(a, b, n)} = ${num(m - image(a, b, n))}$ : $f(${n})$ n’est pas $${m}$, la lecture n’est qu’approchée.`,
        wrong: 'Reprends l’image que tu as calculée et retranche-la du nombre visé.',
        lines: [
          `$${m} - ${image(a, b, n)} = ${num(m - image(a, b, n))}$`,
          m === image(a, b, n) ? 'La lecture est exacte.' : 'La lecture est approchée.',
        ],
        result: num(m - image(a, b, n)),
        seconds: 45,
      },
    ],
  }),
};

/** L2 — x ↦ ax + b. */
const affinePlus = {
  title: 'Remonter une fonction affine',
  tags: ['fonction affine', 'antécédent', 'équation du premier degré'],
  point: 'P1',
  points: '03',
  minutes: 4,
  cases: [
    [3, 8, 29],
    [5, 6, 51],
    [7, 4, 60],
    [2, 11, 35],
    [9, 5, 68],
  ],
  build: ([a, b, c]) => ({
    statement: `On considère la fonction $f : x \\mapsto ${lin(a, b)}$.`,
    questions: twoSteps(a, b, c),
  }),
};

/** L2 — x ↦ ax − b. */
const affineMoins = {
  title: 'Une machine qui soustrait',
  tags: ['fonction affine', 'antécédent', 'équation du premier degré'],
  point: 'P1',
  points: '03',
  minutes: 4,
  cases: [
    [4, -7, 25],
    [6, -5, 43],
    [3, -10, 17],
    [8, -3, 61],
    [5, -12, 23],
  ],
  build: ([a, b, c]) => ({
    statement: `On considère la fonction $f : x \\mapsto ${lin(a, b)}$.`,
    questions: twoSteps(a, b, c),
  }),
};

/** L3 — (x − r)(x + s). */
const produitSimple = {
  title: 'Les antécédents de 0',
  tags: ['produit nul', 'antécédent', 'fonction'],
  point: 'P2',
  points: '03',
  minutes: 4,
  cases: [
    [4, 6],
    [7, 2],
    [1, 9],
    [5, 3],
    [8, 5],
  ],
  build: ([r, s]) => {
    const expr = `(${lin(1, -r)})(${lin(1, s)})`;
    return {
      statement: `On considère la fonction $h : x \\mapsto ${expr}$.`,
      questions: twoZeros(expr, r, -s, `$x - ${r} = 0$ donne $x = ${r}$ ; $x + ${s} = 0$ donne $x = ${num(-s)}$.`),
    };
  },
};

/** L3 — (ax − b)(cx + d), integer zeros. */
const produitCoeffs = {
  title: 'Deux facteurs à annuler',
  tags: ['produit nul', 'antécédent', 'équation du premier degré'],
  point: 'P2',
  points: '03',
  minutes: 5,
  cases: [
    [2, 10, 3, 12],
    [3, 6, 1, 7],
    [5, 20, 2, 6],
    [4, 4, 3, 15],
    [2, 14, 4, 8],
  ],
  build: ([a, b, c, d]) => {
    const expr = `(${lin(a, -b)})(${lin(c, d)})`;
    const [u, v] = [b / a, -d / c];
    return {
      statement: `On considère la fonction $h : x \\mapsto ${expr}$.`,
      questions: twoZeros(
        expr,
        u,
        v,
        `$${lin(a, -b)} = 0$ donne $${a === 1 ? 'x' : `${a}x`} = ${b}$, soit $x = ${num(u)}$ ; $${lin(c, d)} = 0$ donne $${c === 1 ? 'x' : `${c}x`} = ${num(-d)}$, soit $x = ${num(v)}$.`,
      ),
    };
  },
};

/** L4 — a reading checked, then the exact antecedent. */
const lecture = {
  title: 'Vérifier une lecture graphique',
  tags: ['lecture graphique', 'antécédent', 'vérification'],
  point: 'P3',
  points: '04',
  minutes: 6,
  cases: [
    [4, 1, 23, 5],
    [5, 2, 24, 4],
    [2, 9, 16, 3],
    [6, 2, 29, 4.5],
    [3, 7, 22, 5],
  ],
  build: ([a, b, m, n]) => {
    const fn = image(a, b, n);
    const x = (m - b) / a;
    const exact = fn === m;
    return {
      statement: `On a tracé la courbe de la fonction $f : x \\mapsto ${lin(a, b)}$. On y lit qu’un antécédent de $${m}$ est environ $${tx(n)}$.`,
      questions: [
        {
          ask: `Calcule $f(${tx(n)})$.`,
          type: 'rational',
          answer: dec(fn),
          format: DEC,
          look: `Remplace $x$ par $${tx(n)}$.`,
          direction: `Multiplie par $${a}$, puis ajoute $${b}$.`,
          right: `${imageLine(a, b, n)} : ${exact ? 'la lecture est exacte' : `ce n’est pas $${m}$, la lecture n’est qu’approchée`}.`,
          wrong: 'Fais les deux étapes de la machine dans l’ordre.',
          lines: [
            imageLine(a, b, n),
            exact ? 'La lecture est exacte.' : `$${tx(fn)} \\neq ${m}$ : la lecture est approchée.`,
          ],
          result: tx(fn),
          seconds: 60,
          points: ['P3'],
        },
        {
          ask: `Calcule l’antécédent exact de $${m}$ par $f$.`,
          type: 'rational',
          answer: dec(x),
          format: DEC,
          look: `On résout $${lin(a, b)} = ${m}$.`,
          direction: `Enlève $${b}$, puis divise par $${a}$.`,
          right: `$${a}x = ${m - b}$, donc $x = ${tx(x)}$.`,
          wrong: 'Défais la dernière étape d’abord, puis vérifie avec l’image.',
          lines: [`$${lin(a, b)} = ${m}$`, `$${a}x = ${m - b}$`, `$x = ${tx(x)}$`],
          result: tx(x),
          seconds: 90,
          points: ['P1', 'P3'],
        },
      ],
    };
  },
};

/** L4 — a price to go back up: how many? */
const tarifs = {
  title: 'Combien de séances ?',
  tags: ['fonction affine', 'antécédent', 'problème'],
  point: 'P1',
  points: '04',
  minutes: 6,
  cases: [
    ['À la piscine', 'la carte', 'chaque entrée', 'entrées', 3, 12, 39],
    ['Au club de théâtre', 'l’inscription', 'chaque séance', 'séances', 5, 15, 60],
    ['À la salle d’escalade', 'la location du baudrier', 'chaque heure', 'heures', 6, 8, 47],
    ['Au karting', 'le casque', 'chaque tour', 'tours', 2, 9, 33],
    ['À la patinoire', 'la location des patins', 'chaque heure', 'heures', 4, 6, 24],
  ],
  build: ([place, fixed, each, unit, a, b, c]) => {
    const x = (c - b) / a;
    return {
      statement: `${place}, ${fixed} coûte $${b}$${E} et ${each} $${a}$${E}. Pour $x$ ${unit}, on paie $f(x) = ${lin(a, b)}$ euros. Sami a payé $${c}$${E}.`,
      questions: [
        {
          ask: `Combien Sami a-t-il payé pour les ${unit} seules, sans ${fixed} ?`,
          type: 'rational',
          answer: c - b,
          format: INT,
          look: `On cherche l’antécédent de $${c}$ par $f$ : on résout $${lin(a, b)} = ${c}$.`,
          direction: 'Ce prix fixe est ajouté en dernier : enlève-le du total.',
          right: `$${c} - ${b} = ${c - b}$ : $${a}x = ${c - b}$.`,
          wrong: 'Enlève le prix fixe du total.',
          lines: [`$${lin(a, b)} = ${c}$`, `$${a}x = ${c - b}$`],
          seconds: 60,
        },
        {
          ask: `Combien de ${unit} ?`,
          type: 'rational',
          answer: dec(x),
          format: DEC,
          look: `Il reste à défaire la multiplication par $${a}$.`,
          direction: `Divise $${c - b}$ par $${a}$.`,
          right: `$x = ${c - b} \\div ${a} = ${tx(x)}$ ${unit}.`,
          wrong: 'Vérifie en calculant $f$ de ta réponse : il doit redonner le total payé.',
          lines: [
            `$x = ${c - b} \\div ${a} = ${tx(x)}$`,
            `Vérification : $f(${tx(x)}) = ${a} \\times ${tx(x)} + ${b} = ${c}$.`,
          ],
          result: tx(x),
          seconds: 60,
        },
      ],
    };
  },
};

/** L5 — a situation in three chained questions: a reading checked, the exact antecedent, a second total. */
const situations = {
  title: 'Un tarif, une courbe',
  tags: ['problème', 'fonction affine', 'lecture graphique', 'antécédent'],
  point: 'P1',
  points: '05',
  minutes: 8,
  brevet: 2,
  cases: [
    ['Un loueur de kayaks demande $B$ pour le gilet, puis $A$ par heure.', 'heures', 3, 5, 5, 20, 26],
    ['Un parking demande $B$ à l’entrée, puis $A$ par heure.', 'heures', 4, 2, 4, 20, 32],
    ['Une salle de réalité virtuelle demande $B$ d’entrée, puis $A$ par heure de jeu.', 'heures', 6, 4, 3, 19, 37],
    ['Une laverie demande $B$ pour la lessive, puis $A$ par heure de machine.', 'heures', 2, 3, 6, 16, 12],
    ['Un loueur de vélos demande $B$ pour le casque, puis $A$ par heure.', 'heures', 5, 2, 3, 18, 29],
  ],
  build: ([text, unit, a, b, n, m, c]) => {
    const fn = image(a, b, n);
    const xm = (m - b) / a;
    const xc = (c - b) / a;
    return {
      statement: `${text.replace('$B$', `$${b}$${E}`).replace('$A$', `$${a}$${E}`)} On note $f(x)$ le prix payé, en euros, pour $x$ ${unit} : $f(x) = ${lin(a, b)}$. Sur la courbe de $f$, Noé lit qu’avec $${m}$${E} on a environ $${n}$ ${unit}.`,
      questions: [
        {
          ask: `Calcule $f(${n})$.`,
          type: 'rational',
          answer: fn,
          format: INT,
          look: `Remplace $x$ par $${n}$.`,
          direction: `Multiplie par $${a}$, puis ajoute $${b}$.`,
          right: `$f(${n}) = ${a} \\times ${n} + ${b} = ${fn}$.`,
          wrong: 'Fais les deux étapes de la machine dans l’ordre.',
          lines: [
            imageLine(a, b, n),
            fn === m ? 'La lecture de Noé est exacte.' : `$${fn} \\neq ${m}$ : la lecture de Noé est approchée.`,
          ],
          seconds: 60,
          points: ['P3'],
        },
        {
          ask: `Combien d’${unit} a-t-on exactement avec $${m}$${E} ?`,
          type: 'rational',
          answer: dec(xm),
          format: DEC,
          look: `On cherche l’antécédent de $${m}$ par $f$.`,
          direction: `Résous $${lin(a, b)} = ${m}$ : enlève $${b}$, puis divise par $${a}$.`,
          right: `$${a}x = ${m - b}$, donc $x = ${tx(xm)}$.`,
          wrong: 'Défais la dernière étape d’abord.',
          lines: [`$${lin(a, b)} = ${m}$`, `$${a}x = ${m - b}$`, `$x = ${tx(xm)}$`],
          result: tx(xm),
          seconds: 90,
          points: ['P1', 'P3'],
        },
        {
          ask: `Une amie de Noé a payé $${c}$${E}. Combien d’${unit} ?`,
          type: 'rational',
          answer: dec(xc),
          format: DEC,
          look: `On cherche l’antécédent de $${c}$ par $f$.`,
          direction: `Résous $${lin(a, b)} = ${c}$.`,
          right: `$${a}x = ${c - b}$, donc $x = ${tx(xc)}$ ${unit}.`,
          wrong: 'Vérifie en calculant $f$ de ta réponse.',
          lines: [`$${lin(a, b)} = ${c}$`, `$${a}x = ${c - b}$`, `$x = ${tx(xc)}$`],
          result: tx(xc),
          seconds: 90,
        },
      ],
    };
  },
};

/** L5 — a calculation programme as a product: its zeros, then the first two steps run backwards. */
const programmes = {
  title: 'Un programme de calcul',
  tags: ['programme de calcul', 'produit nul', 'antécédent'],
  point: 'P2',
  points: '05',
  minutes: 8,
  brevet: 2,
  cases: [
    ['Inès', 'elle', 3, 6, 5, 39],
    ['Yanis', 'il', 2, 8, 3, 30],
    ['Chloé', 'elle', 5, 10, 7, 45],
    ['Adam', 'il', 4, 12, 1, 36],
    ['Manon', 'elle', 2, 6, 4, 18],
  ],
  build: ([who, she, a, b, d, m]) => {
    const expr = `(${lin(a, -b)})(${lin(1, d)})`;
    const u = b / a;
    const x = (m + b) / a;
    return {
      statement: `${who} a écrit un programme de calcul : « Choisir un nombre. Le multiplier par $${a}$. Soustraire $${b}$. Multiplier le résultat par le nombre de départ augmenté de $${d}$. » Pour un nombre de départ $x$, le programme donne $P(x) = ${expr}$.`,
      questions: [
        ...twoZeros(
          expr,
          u,
          -d,
          `$${lin(a, -b)} = 0$ donne $x = ${num(u)}$ ; $x + ${d} = 0$ donne $x = ${num(-d)}$.`,
          'P',
        ).map((q, i) =>
          i === 0 ? { ...q, ask: 'Quels nombres de départ donnent $0$ ? Donne d’abord le plus petit.' } : q,
        ),
        {
          ask: `${who} arrête son programme après « Soustraire $${b}$ » et obtient $${m}$. Quel nombre a-t-${she} choisi au départ ?`,
          type: 'rational',
          answer: dec(x),
          format: DEC,
          look: `Le programme raccourci est la fonction $x \\mapsto ${lin(a, -b)}$ : on cherche l’antécédent de $${m}$.`,
          direction: `Ajoute $${b}$, puis divise par $${a}$.`,
          right: `$${a}x = ${m + b}$, donc $x = ${tx(x)}$.`,
          wrong: 'Remonte le programme en défaisant la dernière étape d’abord.',
          lines: [`$${lin(a, -b)} = ${m}$`, `$${a}x = ${m + b}$`, `$x = ${tx(x)}$`],
          result: tx(x),
          seconds: 90,
          points: ['P1'],
        },
      ],
    };
  },
};

export default {
  levels: {
    1: [lineaire, ecart],
    2: [affinePlus, affineMoins],
    3: [produitSimple, produitCoeffs],
    4: [lecture, tarifs],
    5: [situations, programmes],
  },
};
