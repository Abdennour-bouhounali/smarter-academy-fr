/**
 * THE EXERCISE FAMILIES of lesson `lire-une-fonction` — compiled into the 50 sheets of
 * `content/practice/3e/lire-une-fonction/` by `npm run lesson:build -- lire-une-fonction --only bank`.
 * Every answer is COMPUTED from the case. The compiler carries `statement.content` only: a table of values is written
 * there as a KaTeX array, and a curve is DESCRIBED by the points it passes through (no drawn curve in a bank sheet).
 * No number of the lesson's game (the battery 5x(8 − x), the walk x(10 − x), the water rocket x(12 − x)).
 */
const INT = 'Un nombre entier';
const SET = 'Les nombres, séparés par des virgules';

/** A table of values as KaTeX, between `$…$`. */
const table = (name, xs, ys) =>
  `$\\begin{array}{|c|${'c|'.repeat(xs.length)}}\\hline x & ${xs.join(' & ')} \\\\ \\hline ${name}(x) & ${ys.join(
    ' & ',
  )} \\\\ \\hline\\end{array}$`;
const list = (xs) =>
  xs
    .map((x) => `$${x}$`)
    .join(xs.length > 2 ? ', ' : ' et ')
    .replace(/, ([^,]*)$/, ' et $1');

const whole = (ask, n, look, direction, lines, right, points) => ({
  ask,
  type: 'rational',
  answer: n,
  result: String(n),
  format: INT,
  look,
  direction,
  right,
  wrong: 'Reprends ta lecture ou ton calcul pas à pas.',
  lines,
  seconds: 90,
  ...(points ? { points } : {}),
});
const set = (ask, xs, look, direction, lines, right, points) => ({
  ask,
  type: 'integerSet',
  answer: xs.join(','),
  result: xs.join(' ; '),
  format: SET,
  look,
  direction,
  right,
  wrong: 'Vérifie chaque nombre de ta liste, et cherche s’il en manque.',
  lines,
  seconds: 90,
  ...(points ? { points } : {}),
});

/** L1 — two images computed from the expression: a value of the table, a point of the curve. */
const tableaux = {
  title: 'Calculer pour remplir un tableau',
  tags: ['fonction', 'tableau de valeurs', 'image'],
  point: 'P1',
  points: '02',
  minutes: 3,
  cases: [
    ['f', '3x(6 - x)', (x) => 3 * x * (6 - x), (x) => `3 \\times ${x} \\times (6 - ${x})`, 2, 5],
    ['g', '2x(9 - x)', (x) => 2 * x * (9 - x), (x) => `2 \\times ${x} \\times (9 - ${x})`, 3, 7],
    ['h', 'x^{2} + 4', (x) => x * x + 4, (x) => `${x}^{2} + 4`, 3, 5],
    ['k', '4x(5 - x)', (x) => 4 * x * (5 - x), (x) => `4 \\times ${x} \\times (5 - ${x})`, 1, 3],
    ['f', 'x(12 - x)', (x) => x * (12 - x), (x) => `${x} \\times (12 - ${x})`, 4, 9],
    ['g', '2x^{2} - 3', (x) => 2 * x * x - 3, (x) => `2 \\times ${x}^{2} - 3`, 2, 4],
    ['h', '6x - x^{2}', (x) => 6 * x - x * x, (x) => `6 \\times ${x} - ${x}^{2}`, 2, 5],
    ['k', '3x^{2} + 1', (x) => 3 * x * x + 1, (x) => `3 \\times ${x}^{2} + 1`, 2, 3],
    ['f', '5x(7 - x)', (x) => 5 * x * (7 - x), (x) => `5 \\times ${x} \\times (7 - ${x})`, 2, 6],
    ['g', '(x + 1)(x + 3)', (x) => (x + 1) * (x + 3), (x) => `(${x} + 1) \\times (${x} + 3)`, 2, 4],
  ],
  build: ([n, tex, f, show, a, b]) => ({
    statement: `On considère la fonction $${n}$ définie par $${n}(x) = ${tex}$. On remplit son tableau de valeurs pour placer des points de sa courbe.`,
    questions: [
      whole(
        `Calcule $${n}(${a})$.`,
        f(a),
        `Remplace $x$ par $${a}$ dans l’expression.`,
        'Calcule d’abord ce qui est entre parenthèses, puis les produits.',
        [`$${n}(${a}) = ${show(a)}$.`, `$${n}(${a}) = ${f(a)}$.`],
        `$${n}(${a}) = ${f(a)}$ : sous $${a}$, le tableau porte $${f(a)}$.`,
      ),
      whole(
        `Le point de la courbe de $${n}$ d’abscisse $${b}$ a pour ordonnée un nombre. Lequel ?`,
        f(b),
        'L’ordonnée d’un point de la courbe est l’image de son abscisse.',
        `Calcule $${n}(${b})$.`,
        [`L’ordonnée est $${n}(${b})$.`, `$${n}(${b}) = ${f(b)}$ : on place le point $(${b}\\,;\\,${f(b)})$.`],
        `Le point $(${b}\\,;\\,${f(b)})$ est sur la courbe de $${n}$.`,
      ),
    ],
  }),
};

/** L2 — an image read in a table. */
const imagesTableau = {
  title: 'Lire une image dans un tableau',
  tags: ['fonction', 'tableau de valeurs', 'image', 'lecture'],
  point: 'P2',
  points: '02',
  minutes: 3,
  cases: [
    [
      'la température $t(x)$, en °C, de l’eau de la piscine $x$ heures après l’ouverture',
      't',
      [0, 1, 2, 3, 4, 5],
      (x) => 20 + x * (5 - x),
      1,
      3,
    ],
    [
      'le nombre $v(x)$ de personnes au stand de crêpes, $x$ heures après midi',
      'v',
      [0, 1, 2, 3, 4, 5],
      (x) => 4 * x * (6 - x),
      2,
      5,
    ],
    [
      'la hauteur $h(x)$, en cm, d’un plant de tomates au bout de $x$ semaines',
      'h',
      [0, 1, 2, 3, 4, 5],
      (x) => 3 * x + 5,
      4,
      1,
    ],
    [
      'le prix $p(x)$, en euros, de $x$ places de cinéma avec la carte du club',
      'p',
      [1, 2, 3, 4, 5],
      (x) => 6 * x + 4,
      3,
      5,
    ],
    ['la distance $d(x)$, en km, parcourue par Hugo à vélo en $x$ heures', 'd', [0, 1, 2, 3, 4], (x) => 15 * x, 3, 1],
  ],
  build: ([what, n, xs, f, a, b]) => ({
    statement: `Le tableau donne ${what}. ${table(n, xs, xs.map(f))}`,
    questions: [
      whole(
        `Lis $${n}(${a})$ dans le tableau.`,
        f(a),
        `Cherche $${a}$ dans la ligne des $x$.`,
        'L’image se lit juste en dessous du nombre.',
        [`Dans la ligne des $x$, on repère $${a}$.`, `En dessous : $${n}(${a}) = ${f(a)}$.`],
        `$${n}(${a}) = ${f(a)}$.`,
      ),
      whole(
        `Quelle est l’image de $${b}$ par $${n}$ ?`,
        f(b),
        'L’image d’un nombre est dans la seconde ligne.',
        `Pars de $${b}$ dans la première ligne.`,
        [`Sous $${b}$, on lit $${f(b)}$.`, `L’image de $${b}$ par $${n}$ est $${f(b)}$.`],
        `L’image de $${b}$ est $${f(b)}$.`,
      ),
    ],
  }),
};

/** L2 — an image read on a curve described by its points (one of them a trap: the swapped pair). */
const imagesCourbe = {
  title: 'Lire une image sur une courbe',
  tags: ['fonction', 'courbe', 'image', 'lecture'],
  point: 'P2',
  points: '02',
  minutes: 3,
  cases: [
    [
      [
        ['A', 1, 7],
        ['B', 2, 10],
        ['C', 4, 6],
        ['D', 6, 1],
      ],
      4,
      1,
    ],
    [
      [
        ['E', 0, 3],
        ['F', 3, 8],
        ['G', 5, 0],
        ['H', 8, 5],
      ],
      3,
      5,
    ],
    [
      [
        ['K', 2, 12],
        ['L', 4, 2],
        ['M', 6, 9],
        ['N', 12, 4],
      ],
      6,
      4,
    ],
    [
      [
        ['P', 1, 5],
        ['Q', 5, 3],
        ['R', 3, 1],
        ['S', 7, 7],
      ],
      3,
      5,
    ],
    [
      [
        ['U', 0, 9],
        ['V', 2, 4],
        ['W', 4, 1],
        ['Z', 9, 0],
      ],
      9,
      2,
    ],
  ],
  build: ([pts, a, b]) => {
    const y = (x) => pts.find((p) => p[1] === x)[2];
    const named = (x) => pts.find((p) => p[1] === x)[0];
    return {
      statement: `La courbe de la fonction $g$ passe par les points ${list(
        pts.map(([p, px, py]) => `${p}(${px}\\,;\\,${py})`),
      )}.`,
      questions: [
        whole(
          `Combien vaut $g(${a})$ ?`,
          y(a),
          `Cherche le point de la courbe dont l’abscisse est $${a}$.`,
          'L’abscisse est la première coordonnée ; l’image est la seconde.',
          [`Le point d’abscisse $${a}$ est $${named(a)}$.`, `Son ordonnée : $g(${a}) = ${y(a)}$.`],
          `$g(${a}) = ${y(a)}$.`,
        ),
        whole(
          `Quelle est l’image de $${b}$ par $g$ ?`,
          y(b),
          `Pars de $${b}$ sur l’axe des abscisses.`,
          'Un point dont la seconde coordonnée est ce nombre donne un antécédent, pas une image.',
          [`Le point d’abscisse $${b}$ est $${named(b)}$.`, `L’image de $${b}$ par $g$ est $${y(b)}$.`],
          `L’image de $${b}$ par $g$ est $${y(b)}$.`,
        ),
      ],
    };
  },
};

/** L3 — every antecedent of a number in a table, then how many another has. */
const antecedentsTableau = {
  title: 'Tous les antécédents dans un tableau',
  tags: ['fonction', 'tableau de valeurs', 'antécédent'],
  point: 'P3',
  points: '02',
  minutes: 4,
  cases: [
    ['f', [0, 1, 2, 3, 4, 5, 6], (x) => x * (6 - x), 5, 9],
    ['h', [0, 1, 2, 3, 4, 5, 6, 7], (x) => 2 * x * (7 - x), 20, 0],
    ['m', [0, 1, 2, 3, 4, 5], (x) => 4 * x * (5 - x), 16, 24],
    ['r', [0, 1, 2, 3, 4, 5, 6], (x) => 30 - 5 * x, 15, 20],
    ['s', [1, 2, 3, 4, 5, 6, 7], (x) => (x - 4) ** 2 + 3, 7, 3],
  ],
  build: ([n, xs, f, y1, y2]) => {
    const ys = xs.map(f);
    const ants = (y) => xs.filter((x) => f(x) === y);
    const k = ants(y2).length;
    return {
      statement: `Voici un tableau de valeurs de la fonction $${n}$. ${table(n, xs, ys)}`,
      questions: [
        set(
          `Donne tous les antécédents de $${y1}$ par $${n}$ qu’on lit dans ce tableau.`,
          ants(y1),
          `Cherche $${y1}$ dans la seconde ligne, sur toute sa longueur.`,
          'Chaque case où il apparaît donne un antécédent : le nombre au-dessus.',
          [
            `$${y1}$ apparaît sous ${list(ants(y1))}.`,
            `Les antécédents de $${y1}$ lus dans le tableau : ${list(ants(y1))}.`,
          ],
          `${list(ants(y1))} : ${ants(y1).length > 1 ? 'tous les antécédents' : 'le seul antécédent'} de $${y1}$ dans ce tableau.`,
        ),
        whole(
          `Combien d’antécédents de $${y2}$ lit-on dans ce tableau ?`,
          k,
          `Compte les cases de la seconde ligne qui contiennent $${y2}$.`,
          'Parcours la ligne jusqu’au bout.',
          [
            `$${y2}$ apparaît sous ${list(ants(y2))}.`,
            `On lit ${k === 1 ? 'un seul antécédent' : `$${k}$ antécédents`}.`,
          ],
          `$${y2}$ a ${k === 1 ? 'un seul antécédent' : `$${k}$ antécédents`} dans ce tableau.`,
        ),
      ],
    };
  },
};

/** L3 — the antecedents in a table of a situation. */
const antecedentsSituation = {
  title: 'Les antécédents dans une situation',
  tags: ['fonction', 'tableau de valeurs', 'antécédent', 'situation'],
  point: 'P3',
  points: '02',
  minutes: 4,
  cases: [
    [
      'le nombre $n(x)$ d’élèves au CDI à $x$ heures',
      'n',
      [8, 9, 10, 11, 12, 13],
      [5, 12, 20, 12, 3, 9],
      12,
      'À quelles heures y a-t-il $12$ élèves au CDI ?',
      20,
    ],
    [
      'la température $t(x)$, en °C, dans le jardin à $x$ heures',
      't',
      [6, 8, 10, 12, 14, 16, 18],
      [9, 12, 17, 21, 23, 21, 15],
      21,
      'À quelles heures fait-il $21$ °C dans le jardin ?',
      9,
    ],
    [
      'la vitesse $v(x)$, en km/h, de Malik en roller, $x$ minutes après son départ',
      'v',
      [0, 1, 2, 3, 4, 5, 6],
      [0, 12, 15, 12, 15, 9, 0],
      15,
      'Au bout de combien de minutes Malik roule-t-il à $15$ km/h ?',
      0,
    ],
    [
      'la hauteur $e(x)$, en cm, de l’eau du bassin du jardin au bout de $x$ jours',
      'e',
      [0, 1, 2, 3, 4, 5],
      [30, 26, 24, 26, 30, 30],
      30,
      'Au bout de combien de jours l’eau est-elle à $30$ cm ?',
      24,
    ],
    [
      'la note $n(x)$ de Léo au contrôle numéro $x$',
      'n',
      [1, 2, 3, 4, 5, 6],
      [12, 15, 9, 15, 17, 15],
      15,
      'À quels contrôles Léo a-t-il eu $15$ ?',
      9,
    ],
  ],
  build: ([what, n, xs, ys, y1, ask, y2]) => {
    const ants = (y) => xs.filter((_, i) => ys[i] === y);
    const k = ants(y2).length;
    return {
      statement: `Le tableau donne ${what}. ${table(n, xs, ys)}`,
      questions: [
        set(
          `${ask} Donne tous les nombres $x$ qui conviennent.`,
          ants(y1),
          `On cherche les antécédents de $${y1}$ par $${n}$.`,
          `Cherche $${y1}$ partout dans la seconde ligne.`,
          [`$${y1}$ apparaît sous ${list(ants(y1))}.`, `Les antécédents de $${y1}$ sont ${list(ants(y1))}.`],
          `Les antécédents de $${y1}$ sont ${list(ants(y1))}.`,
        ),
        whole(
          `Combien d’antécédents le nombre $${y2}$ a-t-il dans ce tableau ?`,
          k,
          `Compte les cases de la seconde ligne qui contiennent $${y2}$.`,
          'Parcours la ligne jusqu’au bout.',
          [
            `$${y2}$ apparaît sous ${list(ants(y2))}.`,
            `On lit ${k === 1 ? 'un seul antécédent' : `$${k}$ antécédents`}.`,
          ],
          `$${y2}$ a ${k === 1 ? 'un seul antécédent' : `$${k}$ antécédents`} ici.`,
        ),
      ],
    };
  },
};

/** L4 — a situation: readings asked in its own words, answered with its units. */
const situations = {
  title: 'Lire et interpréter dans la situation',
  tags: ['fonction', 'lecture', 'interprétation', 'unités'],
  point: 'P4',
  points: '04',
  minutes: 6,
  cases: [
    {
      what: 'le volume $v(x)$, en cL, d’eau dans la gourde de Yanis, $x$ minutes après le début de l’entraînement',
      n: 'v',
      xs: [0, 10, 20, 30, 40, 50],
      ys: [75, 65, 55, 45, 35, 25],
      q1: [20, 'Combien de cL d’eau reste-t-il dans la gourde au bout de $20$ min ?', 'cL'],
      q2: [35, 'Au bout de combien de minutes reste-t-il $35$ cL ?', 'min'],
      q3: [
        'Combien de cL Yanis a-t-il bus pendant les $30$ premières minutes ?',
        (y) => y[0] - y[3],
        'v(0) - v(30)',
        'cL',
      ],
    },
    {
      what: 'la température $t(x)$, en °C, d’un gâteau, $x$ minutes après sa sortie du four',
      n: 't',
      xs: [0, 5, 10, 15, 20, 25],
      ys: [180, 120, 80, 55, 40, 30],
      q1: [10, 'Quelle est la température du gâteau $10$ min après sa sortie ?', '°C'],
      q2: [40, 'Au bout de combien de minutes le gâteau est-il à $40$ °C ?', 'min'],
      q3: [
        'De combien de degrés le gâteau refroidit-il pendant les $5$ premières minutes ?',
        (y) => y[0] - y[1],
        't(0) - t(5)',
        '°C',
      ],
    },
    {
      what: 'l’altitude $a(x)$, en m, d’un parapente, $x$ minutes après son décollage',
      n: 'a',
      xs: [0, 1, 2, 3, 4, 5, 6],
      ys: [900, 850, 820, 760, 700, 640, 500],
      q1: [3, 'À quelle altitude le parapente vole-t-il au bout de $3$ min ?', 'm'],
      q2: [700, 'Au bout de combien de minutes est-il à $700$ m ?', 'min'],
      q3: ['De combien de mètres est-il descendu pendant ces $6$ minutes ?', (y) => y[0] - y[6], 'a(0) - a(6)', 'm'],
    },
    {
      what: 'le nombre $n(x)$ de personnes dans la file du self, $x$ minutes après midi',
      n: 'n',
      xs: [0, 5, 10, 15, 20, 25],
      ys: [8, 30, 42, 35, 20, 6],
      q1: [10, 'Combien de personnes attendent à midi dix ?', 'personnes'],
      q2: [30, 'Combien de minutes après midi y a-t-il $30$ personnes dans la file ?', 'min'],
      q3: [
        'Combien de personnes de plus qu’à midi y a-t-il à midi et quart ?',
        (y) => y[3] - y[0],
        'n(15) - n(0)',
        'personnes',
      ],
    },
    {
      what: 'la distance $d(x)$, en km, entre le car de la classe et Marseille, $x$ heures après le départ',
      n: 'd',
      xs: [0, 1, 2, 3, 4, 5],
      ys: [300, 240, 180, 150, 90, 30],
      q1: [2, 'À quelle distance de Marseille est le car au bout de $2$ h ?', 'km'],
      q2: [90, 'Au bout de combien d’heures le car est-il à $90$ km de Marseille ?', 'h'],
      q3: [
        'Combien de kilomètres le car parcourt-il pendant la première heure ?',
        (y) => y[0] - y[1],
        'd(0) - d(1)',
        'km',
      ],
    },
    {
      what: 'le nombre $s(x)$ d’abonnés de la chaîne vidéo du club de théâtre au bout de $x$ mois',
      n: 's',
      xs: [0, 1, 2, 3, 4, 5],
      ys: [40, 65, 95, 130, 170, 215],
      q1: [3, 'Combien d’abonnés la chaîne a-t-elle au bout de $3$ mois ?', 'abonnés'],
      q2: [170, 'Au bout de combien de mois a-t-elle $170$ abonnés ?', 'mois'],
      q3: [
        'Combien d’abonnés a-t-elle gagnés entre le mois $1$ et le mois $2$ ?',
        (y) => y[2] - y[1],
        's(2) - s(1)',
        'abonnés',
      ],
    },
    {
      what: 'la hauteur $h(x)$, en cm, de l’eau dans une piscine gonflable, $x$ minutes après l’ouverture du robinet',
      n: 'h',
      xs: [0, 10, 20, 30, 40, 50],
      ys: [0, 8, 16, 24, 32, 40],
      q1: [30, 'Quelle est la hauteur de l’eau au bout de $30$ min ?', 'cm'],
      q2: [32, 'Au bout de combien de minutes l’eau atteint-elle $32$ cm ?', 'min'],
      q3: ['De combien de centimètres l’eau monte-t-elle en $10$ minutes ?', (y) => y[1] - y[0], 'h(10) - h(0)', 'cm'],
    },
    {
      what: 'le rythme cardiaque $r(x)$, en battements par minute, de Camille, $x$ minutes après le début de sa course',
      n: 'r',
      xs: [0, 1, 2, 3, 4, 5],
      ys: [70, 110, 140, 150, 150, 150],
      q1: [1, 'Quel est le rythme cardiaque de Camille au bout de $1$ min ?', 'battements par minute'],
      q2: [140, 'Au bout de combien de minutes son cœur bat-il $140$ fois par minute ?', 'min'],
      q3: [
        'De combien de battements par minute son rythme augmente-t-il pendant la première minute ?',
        (y) => y[1] - y[0],
        'r(1) - r(0)',
        'battements par minute',
      ],
    },
    {
      what: 'le prix $p(x)$, en euros, de la location d’un kayak pendant $x$ heures',
      n: 'p',
      xs: [1, 2, 3, 4, 5, 6],
      ys: [12, 20, 26, 30, 34, 38],
      q1: [2, 'Combien coûtent $2$ heures de location ?', '€'],
      q2: [30, 'Combien d’heures de location peut-on avoir pour $30$ € ?', 'h'],
      q3: ['Combien coûte la sixième heure, en plus des cinq premières ?', (y) => y[5] - y[4], 'p(6) - p(5)', '€'],
    },
    {
      what: 'la quantité $q(x)$, en Mo, de données utilisées par le téléphone de Nathan après $x$ minutes de vidéo',
      n: 'q',
      xs: [0, 5, 10, 15, 20],
      ys: [0, 40, 80, 120, 160],
      q1: [10, 'Combien de Mo sont utilisés après $10$ minutes de vidéo ?', 'Mo'],
      q2: [120, 'Après combien de minutes de vidéo $120$ Mo sont-ils utilisés ?', 'min'],
      q3: ['Combien de Mo la vidéo utilise-t-elle en $5$ minutes ?', (y) => y[1] - y[0], 'q(5) - q(0)', 'Mo'],
    },
  ],
  build: (c) => {
    const at = (x) => c.ys[c.xs.indexOf(x)];
    const ant = c.xs.filter((_, i) => c.ys[i] === c.q2[0]);
    const [ask3, calc, how, u3] = c.q3;
    const v3 = calc(c.ys);
    const unit = (v, u) => `$${v}$ ${u}`;
    return {
      statement: `Le tableau donne ${c.what}. ${table(c.n, c.xs, c.ys)}`,
      questions: [
        whole(
          c.q1[1],
          at(c.q1[0]),
          `On cherche l’image de $${c.q1[0]}$ par $${c.n}$.`,
          `Cherche $${c.q1[0]}$ dans la ligne des $x$, puis lis en dessous.`,
          [`$${c.n}(${c.q1[0]}) = ${at(c.q1[0])}$.`, `Réponse : ${unit(at(c.q1[0]), c.q1[2])}.`],
          `$${c.n}(${c.q1[0]}) = ${at(c.q1[0])}$ : ${unit(at(c.q1[0]), c.q1[2])}.`,
          ['P4', 'P2'],
        ),
        whole(
          c.q2[1],
          ant[0],
          `On cherche un antécédent de $${c.q2[0]}$ par $${c.n}$.`,
          `Cherche $${c.q2[0]}$ dans la seconde ligne, puis lis au-dessus.`,
          [`$${c.n}(${ant[0]}) = ${c.q2[0]}$.`, `Réponse : ${unit(ant[0], c.q2[2])}.`],
          `$${c.n}(${ant[0]}) = ${c.q2[0]}$ : ${unit(ant[0], c.q2[2])}.`,
          ['P4', 'P3'],
        ),
        whole(
          ask3,
          v3,
          'Traduis la question en deux lectures du tableau.',
          'Lis les deux valeurs utiles, puis calcule leur écart.',
          [`On calcule $${how}$.`, `$${how} = ${v3}$ : ${unit(v3, u3)}.`],
          `${unit(v3, u3)}.`,
        ),
      ],
    };
  },
};

/** L5 — a brevet-style problem: compute, read, every antecedent, the moment that answers the question. */
const problemes = {
  title: 'Une fonction dans un problème',
  tags: ['problème', 'fonction', 'tableau de valeurs', 'antécédent', 'interprétation'],
  point: 'P4',
  points: '06',
  minutes: 10,
  cases: [
    [
      'le nombre $v(x)$ de visiteurs par heure à la fête du collège, $x$ heures après l’ouverture',
      'v',
      10,
      8,
      0,
      3,
      'heures',
      'h',
      'visiteurs par heure',
      'Au bout de combien d’heures le nombre de visiteurs par heure est-il le plus grand ?',
    ],
    [
      'la hauteur $h(x)$, en m, d’une balle de golf, $x$ secondes après la frappe',
      'h',
      1,
      8,
      0,
      1,
      'secondes',
      's',
      'm',
      'Au bout de combien de secondes la balle est-elle au plus haut ?',
    ],
    [
      'le nombre $c(x)$ de clients par heure à la boulangerie, $x$ heures après l’ouverture',
      'c',
      3,
      12,
      0,
      5,
      'heures',
      'h',
      'clients par heure',
      'Au bout de combien d’heures y a-t-il le plus de clients par heure ?',
    ],
    [
      'la vitesse $w(x)$, en km/h, d’un wagon de grand huit, $x$ secondes après le départ',
      'w',
      2,
      12,
      0,
      3,
      'secondes',
      's',
      'km/h',
      'Au bout de combien de secondes le wagon va-t-il le plus vite ?',
    ],
    [
      'le nombre $m(x)$ de messages postés par heure sur le groupe de la classe, $x$ heures après $16$ h',
      'm',
      2,
      8,
      0,
      1,
      'heures',
      'h',
      'messages par heure',
      'Au bout de combien d’heures postent-ils le plus de messages par heure ?',
    ],
    [
      'la température $t(x)$, en °C, dans la serre du collège, $x$ heures après $8$ h',
      't',
      1,
      8,
      10,
      3,
      'heures',
      'h',
      '°C',
      'Au bout de combien d’heures fait-il le plus chaud dans la serre ?',
    ],
    [
      'le nombre $p(x)$ de nageurs dans la piscine municipale, $x$ heures après l’ouverture',
      'p',
      5,
      12,
      20,
      1,
      'heures',
      'h',
      'nageurs',
      'Au bout de combien d’heures y a-t-il le plus de nageurs ?',
    ],
    [
      'l’altitude $a(x)$, en m, du drone du club, $x$ minutes après son décollage',
      'a',
      4,
      8,
      0,
      3,
      'minutes',
      'min',
      'm',
      'Au bout de combien de minutes le drone est-il au plus haut ?',
    ],
    [
      'le nombre $b(x)$ de billets vendus par jour pour le spectacle de fin d’année, $x$ jours après l’ouverture de la billetterie',
      'b',
      1,
      12,
      4,
      5,
      'jours',
      'jours',
      'billets par jour',
      'Au bout de combien de jours vend-on le plus de billets par jour ?',
    ],
    [
      'la distance $d(x)$, en m, entre Lucas sur son paddle et le ponton, $x$ minutes après son départ',
      'd',
      15,
      8,
      0,
      1,
      'minutes',
      'min',
      'm',
      'Au bout de combien de minutes Lucas est-il le plus loin du ponton ?',
    ],
  ],
  build: ([what, n, a, b, c, x1, , xu, yu, askMax]) => {
    const f = (x) => a * x * (b - x) + c;
    const xs = Array.from({ length: b / 2 + 1 }, (_, i) => 2 * i);
    const ys = xs.map(f);
    const tex = `${c ? `${c} + ` : ''}${a === 1 ? '' : a}x(${b} - x)`;
    const x2 = 2;
    const y2 = f(x2);
    const ants = xs.filter((x) => f(x) === y2);
    const top = b / 2;
    const unitY = (v) => `$${v}$ ${yu}`;
    return {
      statement: `On note ${what}. On a $${n}(x) = ${tex}$, et voici une partie de son tableau de valeurs. ${table(n, xs, ys)}`,
      questions: [
        whole(
          `Calcule $${n}(${x1})$.`,
          f(x1),
          `Remplace $x$ par $${x1}$ dans l’expression de $${n}$.`,
          'La parenthèse d’abord, puis les produits, puis la somme.',
          [
            `$${n}(${x1}) = ${c ? `${c} + ` : ''}${a === 1 ? '' : `${a} \\times `}${x1} \\times (${b} - ${x1})$.`,
            `$${n}(${x1}) = ${f(x1)}$.`,
          ],
          `$${n}(${x1}) = ${f(x1)}$.`,
          ['P1'],
        ),
        whole(
          `Lis dans le tableau l’image de $${x2}$ par $${n}$.`,
          y2,
          `Cherche $${x2}$ dans la ligne des $x$.`,
          'L’image est juste en dessous.',
          [`$${n}(${x2}) = ${y2}$.`, `Au bout de $${x2}$ ${xu}, on lit ${unitY(y2)}.`],
          `$${n}(${x2}) = ${y2}$.`,
          ['P2'],
        ),
        set(
          `Donne tous les antécédents de $${y2}$ par $${n}$ qu’on lit dans le tableau.`,
          ants,
          `Cherche $${y2}$ dans toute la seconde ligne.`,
          'Le nombre peut apparaître plus d’une fois.',
          [`$${y2}$ apparaît sous ${list(ants)}.`, `Les antécédents de $${y2}$ sont ${list(ants)}.`],
          `Les antécédents de $${y2}$ sont ${list(ants)}.`,
          ['P3'],
        ),
        whole(
          askMax,
          top,
          'Cherche la plus grande valeur de la seconde ligne.',
          'La réponse est le nombre $x$ au-dessus de cette valeur.',
          [`La plus grande valeur du tableau est $${n}(${top}) = ${f(top)}$.`, `La réponse est donc $${top}$ ${xu}.`],
          `Au bout de $${top}$ ${xu}, on lit ${unitY(f(top))} : c’est le plus haut du tableau.`,
          ['P4', 'P2'],
        ),
      ],
    };
  },
};

/** A unit after a number keeps to its number: « $40$ °C » gets U+00A0. */
const UNIT =
  /\$ (?=°C|cm\b|cL\b|km\b|km\/h|min\b|m\b|h\b|s\b|Mo\b|€|jours|mois|abonnés|personnes|battements|visiteurs|clients|messages|nageurs|billets)/g;
const nb = (v) =>
  typeof v === 'string'
    ? v.replace(UNIT, '$ ')
    : Array.isArray(v)
      ? v.map(nb)
      : v && typeof v === 'object'
        ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, nb(x)]))
        : v;
const fam = (f) => ({ ...f, build: (c) => nb(f.build(c)) });

export default {
  levels: {
    1: [fam(tableaux)],
    2: [fam(imagesTableau), fam(imagesCourbe)],
    3: [fam(antecedentsTableau), fam(antecedentsSituation)],
    4: [fam(situations)],
    5: [fam(problemes)],
  },
};
