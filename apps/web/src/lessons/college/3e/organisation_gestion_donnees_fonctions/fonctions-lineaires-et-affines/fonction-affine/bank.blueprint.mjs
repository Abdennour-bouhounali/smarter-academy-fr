/**
 * THE EXERCISE FAMILIES of lesson `fonction-affine` — compiled into the 50 sheets of
 * `content/practice/3e/fonction-affine/` by `npm run lesson:build -- fonction-affine --only bank`.
 * Every answer is COMPUTED from the case. Everyday situations where something is already there and something is
 * added or taken away regularly (tanks, heights, stocks, candles); none of the lesson's game (the tower's lifts).
 */
const INT = 'Un nombre entier';
const REL = 'Un nombre entier, positif ou négatif';
/** A number as it is written in a sentence: a real minus sign. */
const num = (v) => String(v).replace('-', '−');
/** `ax + b` as KaTeX, whatever the signs. */
const lin = (a, b) => `${a === 1 ? '' : a === -1 ? '-' : a}x ${b < 0 ? '-' : '+'} ${Math.abs(b)}`;
/** A table of values as KaTeX (`?` for the value to find). */
const tableTex = (f, xs, ys) =>
  `$\\begin{array}{|c|${'c|'.repeat(xs.length)}}\\hline x & ${xs.join(' & ')} \\\\ \\hline ${f}(x) & ${ys.join(
    ' & ',
  )} \\\\ \\hline\\end{array}$`;
const q = (o) => ({ type: 'rational', format: INT, seconds: 60, ...o });

/** L1 — an affine function given by its expression: two images. */
const images = {
  title: 'Calculer une image',
  tags: ['fonction affine', 'image'],
  point: 'P1',
  points: '02',
  minutes: 3,
  cases: [
    ['f', 3, 7, 4, 9],
    ['g', 5, 2, 6, 10],
    ['h', 8, 15, 3, 7],
    ['k', 12, 30, 2, 5],
    ['m', 4, 25, 8, 11],
  ],
  build: ([f, a, b, n, m]) => ({
    statement: `La fonction affine $${f}$ est définie par $${f}(x) = ${a}x + ${b}$.`,
    questions: [n, m].map((x) =>
      q({
        ask: `Calcule $${f}(${x})$.`,
        answer: a * x + b,
        look: `$${a}x$ veut dire $${a} \\times x$ : la multiplication se fait avant l’addition.`,
        direction: `Remplace $x$ par $${x}$, multiplie, puis ajoute $${b}$.`,
        right: `$${f}(${x}) = ${a} \\times ${x} + ${b} = ${a * x + b}$.`,
        wrong: `Multiplie d’abord $${a}$ par le nombre, puis ajoute $${b}$.`,
        lines: [`$${f}(${x}) = ${a} \\times ${x} + ${b}$`, `$${f}(${x}) = ${a * x} + ${b} = ${a * x + b}$`],
        result: String(a * x + b),
        seconds: 45,
      }),
    ),
  }),
};

/** L1 — a situation in words: what is already there (b), what repeats (a), an image. */
const mots = {
  title: 'Des mots à la fonction',
  tags: ['fonction affine', 'modéliser', 'expression'],
  point: 'P1',
  points: '03',
  minutes: 4,
  cases: [
    [
      'Une citerne contient déjà $B$ litres d’eau. Une pompe y ajoute $A$ litres chaque minute.',
      'le volume, en litres, au bout de $x$ minutes',
      'minutes',
      'litres',
      12,
      150,
      8,
    ],
    [
      'Un télésiège part d’une gare située à $B$ mètres d’altitude. Il s’élève de $A$ mètres chaque minute.',
      'l’altitude, en mètres, au bout de $x$ minutes',
      'minutes',
      'mètres',
      45,
      900,
      6,
    ],
    [
      'Une bibliothèque possède $B$ livres. Elle en reçoit $A$ nouveaux chaque mois.',
      'le nombre de livres au bout de $x$ mois',
      'mois',
      'livres',
      25,
      480,
      7,
    ],
    [
      'Un bambou mesure $B$ cm. Il grandit de $A$ cm chaque jour.',
      'sa hauteur, en cm, au bout de $x$ jours',
      'jours',
      'cm',
      6,
      40,
      9,
    ],
    [
      'Un bac à compost contient $B$ kg de déchets. On y ajoute $A$ kg chaque semaine.',
      'sa masse, en kg, au bout de $x$ semaines',
      'semaines',
      'kg',
      35,
      600,
      4,
    ],
  ],
  build: ([text, what, unit, things, a, b, n]) => ({
    statement: `${text.replace('$A$', `$${a}$`).replace('$B$', `$${b}$`)} On note $f(x)$ ${what}, et on l’écrit $f(x) = ax + b$.`,
    questions: [
      q({
        ask: 'Combien vaut $b$ ?',
        answer: b,
        look: 'Cherche ce qui est déjà là au départ, quand $x$ vaut 0.',
        direction: 'Le nombre $b$ est l’image de 0.',
        right: `Au départ, il y a $${b}$ ${things} : $b = ${b}$.`,
        wrong: 'Le nombre $b$ ne se répète pas : il est là dès le départ.',
        lines: [`Pour $x = 0$ : $${b}$ ${things}.`, `$b = ${b}$`],
        seconds: 45,
      }),
      q({
        ask: 'Combien vaut $a$ ?',
        answer: a,
        look: `Cherche ce qui s’ajoute à chaque fois, pour une seule des ${unit}.`,
        direction: 'Le nombre $a$ est ce qui se répète.',
        right: `Chaque fois, $${a}$ ${things} de plus : $a = ${a}$, et $f(x) = ${a}x + ${b}$.`,
        wrong: 'Le nombre $a$ est la quantité ajoutée pour une unité.',
        lines: [`Pour 1 de plus : $${a}$ ${things}.`, `$f(x) = ${a}x + ${b}$`],
        seconds: 45,
      }),
      q({
        ask: `Calcule $f(${n})$.`,
        answer: a * n + b,
        look: `On remplace $x$ par $${n}$.`,
        direction: `Multiplie $${n}$ par $${a}$, puis ajoute $${b}$.`,
        right: `$f(${n}) = ${a} \\times ${n} + ${b} = ${a * n + b}$ : $${a * n + b}$ ${things} au bout de $${n}$ ${unit}.`,
        wrong: 'La multiplication se fait avant l’addition.',
        lines: [`$f(${n}) = ${a} \\times ${n} + ${b}$`, `$f(${n}) = ${a * n + b}$`],
        result: String(a * n + b),
      }),
    ],
  }),
};

/** L2 — two points of the line: the one on the axis of ordinates, another one. */
const point = {
  title: 'Deux points de la droite',
  tags: ['fonction affine', 'représentation graphique', 'point'],
  point: 'P2',
  points: '02',
  minutes: 4,
  cases: [
    ['f', 2, 3, 5],
    ['g', 4, 1, 6],
    ['h', 3, 8, 4],
    ['k', 5, 10, 7],
    ['m', 6, 4, 3],
  ],
  build: ([f, a, b, n]) => ({
    statement: `On trace, dans un repère, la droite qui représente la fonction affine $${f}(x) = ${a}x + ${b}$.`,
    questions: [
      q({
        ask: 'Quelle est l’ordonnée du point de cette droite d’abscisse 0 ?',
        answer: b,
        look: 'L’ordonnée d’un point de la droite est l’image de son abscisse.',
        direction: `Calcule $${f}(0)$.`,
        right: `$${f}(0) = ${b}$ : la droite coupe l’axe des ordonnées au point $(0\\,;${b})$.`,
        wrong: 'Remplace $x$ par 0 : il ne reste que le nombre ajouté.',
        lines: [`$${f}(0) = ${a} \\times 0 + ${b} = ${b}$`, `Le point $(0\\,;${b})$ est sur la droite.`],
        result: String(b),
        seconds: 45,
      }),
      q({
        ask: `Quelle est l’ordonnée du point de cette droite d’abscisse $${n}$ ?`,
        answer: a * n + b,
        look: 'L’ordonnée est l’image de l’abscisse.',
        direction: `Calcule $${f}(${n})$.`,
        right: `$${f}(${n}) = ${a} \\times ${n} + ${b} = ${a * n + b}$ : le point $(${n}\\,;${a * n + b})$.`,
        wrong: 'L’ordonnée est l’image de l’abscisse par la fonction.',
        lines: [
          `$${f}(${n}) = ${a} \\times ${n} + ${b} = ${a * n + b}$`,
          `Les points $(0\\,;${b})$ et $(${n}\\,;${a * n + b})$ suffisent pour tracer la droite.`,
        ],
        result: String(a * n + b),
      }),
    ],
  }),
};

/** L2 — an expression written the other way round: its two coefficients, with their signs. */
const sens = {
  title: 'Le coefficient directeur et son signe',
  tags: ['fonction affine', 'coefficient directeur', 'ordonnée à l’origine'],
  point: 'P3',
  points: '02',
  minutes: 4,
  cases: [
    ['f', 2, 18],
    ['g', 3, 30],
    ['h', 5, 60],
    ['k', 4, 26],
    ['m', 6, 50],
  ],
  build: ([f, a, b]) => ({
    statement: `La fonction affine $${f}$ est définie par $${f}(x) = ${b} - ${a}x$. On trace sa droite dans un repère.`,
    questions: [
      q({
        ask: 'Quel est son coefficient directeur ?',
        answer: -a,
        format: REL,
        look: 'Le coefficient directeur est le nombre qui multiplie $x$, avec son signe.',
        direction: `Écris l’expression dans l’ordre $ax + b$ : $-${a}x + ${b}$.`,
        right: `$${f}(x) = -${a}x + ${b}$ : le coefficient directeur est $-${a}$. Il est négatif : la droite descend.`,
        wrong: 'Le coefficient directeur est celui qui multiplie $x$ : garde son signe.',
        lines: [`$${f}(x) = ${b} - ${a}x = -${a}x + ${b}$`, `$a = -${a}$ : la droite descend.`],
        result: num(-a),
      }),
      q({
        ask: 'Quelle est son ordonnée à l’origine ?',
        answer: b,
        look: 'L’ordonnée à l’origine est l’image de 0.',
        direction: `Calcule $${f}(0)$.`,
        right: `$${f}(0) = ${b}$ : la droite coupe l’axe des ordonnées au-dessus de l’origine, au point $(0\\,;${b})$.`,
        wrong: 'L’ordonnée à l’origine est le nombre qui ne multiplie pas $x$.',
        lines: [`$${f}(0) = ${b} - ${a} \\times 0 = ${b}$`],
        result: String(b),
        seconds: 45,
      }),
    ],
  }),
};

/** L3 — the point of the line whose ordinate is given: an equation. */
const abscisse = {
  title: 'Un point d’ordonnée donnée',
  tags: ['fonction affine', 'représentation graphique', 'antécédent'],
  point: 'P2',
  points: '02',
  minutes: 4,
  cases: [
    ['f', 3, 4, 25],
    ['g', 2, 9, 31],
    ['h', 5, 6, 41],
    ['k', 4, 7, 47],
    ['m', 6, 5, 53],
  ],
  build: ([f, a, b, y]) => {
    const x = (y - b) / a;
    return {
      statement: `On trace la droite qui représente la fonction affine $${f}(x) = ${a}x + ${b}$.`,
      questions: [
        q({
          ask: 'Quelle est l’ordonnée à l’origine de cette droite ?',
          answer: b,
          look: 'C’est l’ordonnée du point d’abscisse 0.',
          direction: `Calcule $${f}(0)$.`,
          right: `$${f}(0) = ${b}$ : l’ordonnée à l’origine est $${b}$.`,
          wrong: 'L’ordonnée à l’origine est l’image de 0.',
          lines: [`$${f}(0) = ${b}$`],
          result: String(b),
          seconds: 45,
        }),
        q({
          ask: `Quelle est l’abscisse du point de cette droite d’ordonnée $${y}$ ?`,
          answer: x,
          look: `On cherche $x$ tel que $${f}(x) = ${y}$.`,
          direction: `Résous $${a}x + ${b} = ${y}$.`,
          right: `$${a}x = ${y - b}$ donne $x = ${x}$ : le point $(${x}\\,;${y})$.`,
          wrong: `Retire d’abord $${b}$, puis divise par $${a}$.`,
          lines: [`$${a}x + ${b} = ${y}$`, `$${a}x = ${y - b}$`, `$x = ${x}$`],
          result: String(x),
          seconds: 90,
        }),
      ],
    };
  },
};

/** L3 — a line given by the two points where it cuts the axes: b, then a, with their signs. */
const lecture = {
  title: 'Lire $a$ et $b$ sur la droite',
  tags: ['fonction affine', 'coefficient directeur', 'signe'],
  point: 'P3',
  points: '02',
  minutes: 5,
  cases: [
    [-6, 2],
    [12, 4],
    [-10, 5],
    [15, 3],
    [-8, 4],
  ],
  build: ([b, n]) => {
    const a = -b / n;
    const way = a > 0 ? 'monte' : 'descend';
    return {
      statement: `Dans un repère, une droite coupe l’axe des ordonnées au point $(0\\,;${b})$ et l’axe des abscisses au point $(${n}\\,;0)$. Elle représente une fonction affine $f(x) = ax + b$.`,
      questions: [
        q({
          ask: 'Combien vaut $b$ ?',
          answer: b,
          format: REL,
          look: 'Le nombre $b$ est l’ordonnée à l’origine.',
          direction: 'Lis l’ordonnée du point où la droite coupe l’axe des ordonnées.',
          right: `La droite coupe l’axe des ordonnées en $${b}$ : $b = ${b}$, il est ${b > 0 ? 'positif' : 'négatif'}.`,
          wrong: 'Le nombre $b$ est l’image de 0 : il se lit sur l’axe des ordonnées.',
          lines: [`$f(0) = ${b}$`, `$b = ${b}$`],
          result: num(b),
          seconds: 45,
        }),
        q({
          ask: 'Combien vaut $a$ ?',
          answer: a,
          format: REL,
          look: `De l’abscisse 0 à l’abscisse $${n}$, l’ordonnée passe de $${b}$ à 0 : la droite ${way}.`,
          direction: `Divise ce que l’ordonnée gagne ou perd par $${n}$.`,
          right: `L’ordonnée varie de $${-b}$ quand l’abscisse augmente de $${n}$ : $a = ${a}$. La droite ${way}.`,
          wrong: 'Regarde d’abord si la droite monte ou descend : cela donne le signe de $a$.',
          lines: [`$a = \\dfrac{0 - (${b})}{${n} - 0} = \\dfrac{${-b}}{${n}}$`, `$a = ${a}$ et $f(x) = ${lin(a, b)}$`],
          result: num(a),
          seconds: 90,
        }),
      ],
    };
  },
};

/** L4 — two numbers and their images: a, then b. */
const deuxImages = {
  title: 'Retrouver $a$ et $b$',
  tags: ['fonction affine', 'deux images', 'calcul'],
  point: 'P4',
  points: '02',
  minutes: 5,
  cases: [
    ['f', 1, 5, 3, 11],
    ['g', 2, 11, 6, 23],
    ['h', 1, 9, 4, 24],
    ['k', 3, 10, 5, 14],
    ['m', 2, 19, 7, 44],
  ],
  build: ([f, x1, y1, x2, y2]) => {
    const a = (y2 - y1) / (x2 - x1);
    const b = y1 - a * x1;
    return {
      statement: `$${f}$ est une fonction affine : $${f}(x) = ax + b$. On sait que $${f}(${x1}) = ${y1}$ et $${f}(${x2}) = ${y2}$.`,
      questions: [
        q({
          ask: 'Combien vaut $a$ ?',
          answer: a,
          look: `Quand $x$ passe de $${x1}$ à $${x2}$, l’image passe de $${y1}$ à $${y2}$.`,
          direction: 'Divise la différence des images par la différence des nombres.',
          right: `$a = \\dfrac{${y2} - ${y1}}{${x2} - ${x1}} = ${a}$.`,
          wrong: 'On ne divise pas une image par son nombre : la fonction n’est pas linéaire.',
          lines: [`$a = \\dfrac{${y2} - ${y1}}{${x2} - ${x1}} = \\dfrac{${y2 - y1}}{${x2 - x1}}$`, `$a = ${a}$`],
          result: String(a),
          seconds: 90,
        }),
        q({
          ask: 'Combien vaut $b$ ?',
          answer: b,
          look: `On sait que $${a} \\times ${x1} + b = ${y1}$.`,
          direction: `Retire $${a} \\times ${x1}$ de $${y1}$.`,
          right: `$b = ${y1} - ${a} \\times ${x1} = ${b}$, donc $${f}(x) = ${a}x + ${b}$.`,
          wrong: 'Utilise une des deux images et le coefficient que tu viens de trouver.',
          lines: [`$${a} \\times ${x1} + b = ${y1}$`, `$b = ${y1} - ${a * x1} = ${b}$`],
          result: String(b),
          seconds: 90,
        }),
      ],
    };
  },
};

/** L4 — a table of values with a hole: the coefficient, then the missing image. */
const tableau = {
  title: 'Compléter un tableau de valeurs',
  tags: ['fonction affine', 'tableau de valeurs', 'calcul'],
  point: 'P4',
  points: '02',
  minutes: 5,
  cases: [
    ['f', 2, 5, 8, 4, 3],
    ['g', 1, 4, 10, 6, 7],
    ['h', 3, 7, 9, 2, 15],
    ['k', 2, 6, 11, 5, 1],
    ['m', 4, 9, 12, 5, 16],
  ],
  build: ([f, x1, x2, x3, a, b]) => {
    const [y1, y2, y3] = [x1, x2, x3].map((x) => a * x + b);
    return {
      statement: `Voici un tableau de valeurs d’une fonction affine $${f}$. ${tableTex(f, [x1, x2, x3], [y1, y2, '?'])}`,
      questions: [
        q({
          ask: `Quel est le coefficient $a$ de $${f}$ ?`,
          answer: a,
          look: `Entre $${x1}$ et $${x2}$, l’image passe de $${y1}$ à $${y2}$.`,
          direction: 'Divise la différence des images par la différence des nombres.',
          right: `$a = \\dfrac{${y2} - ${y1}}{${x2} - ${x1}} = ${a}$.`,
          wrong: 'Compare les deux colonnes connues : de combien change l’image, pour combien de plus ?',
          lines: [`$a = \\dfrac{${y2 - y1}}{${x2 - x1}} = ${a}$`],
          result: String(a),
          seconds: 90,
        }),
        q({
          ask: 'Quel nombre manque dans le tableau ?',
          answer: y3,
          look: `De $${x2}$ à $${x3}$, le nombre augmente de $${x3 - x2}$.`,
          direction: `Ajoute $${x3 - x2}$ fois le coefficient à $${y2}$.`,
          right: `$${f}(${x3}) = ${y2} + ${x3 - x2} \\times ${a} = ${y3}$.`,
          wrong: 'Chaque fois que $x$ augmente de 1, l’image augmente du coefficient.',
          lines: [`$${f}(${x3}) = ${y2} + ${x3 - x2} \\times ${a}$`, `$${f}(${x3}) = ${y3}$`],
          result: String(y3),
          seconds: 90,
        }),
      ],
    };
  },
};

/** L5 — something that goes DOWN regularly: a negative coefficient, an image, the moment nothing is left. */
const situation = {
  title: 'Une quantité qui diminue',
  tags: ['fonction affine', 'modéliser', 'coefficient négatif'],
  point: 'P3',
  points: '03',
  minutes: 6,
  cases: [
    [
      'Une bougie mesure $B$ cm. Elle raccourcit de $A$ cm chaque heure.',
      'sa hauteur, en cm, au bout de $x$ heures',
      'heures',
      'elle est entièrement consumée',
      3,
      24,
      5,
    ],
    [
      'Un réservoir contient $B$ litres. Il se vide de $A$ litres chaque minute.',
      'le volume restant, en litres, au bout de $x$ minutes',
      'minutes',
      'il est vide',
      15,
      180,
      7,
    ],
    [
      'Un rouleau contient $B$ m de câble. Un électricien en coupe $A$ m pour chaque prise.',
      'la longueur restante, en mètres, après $x$ prises',
      'prises',
      'le rouleau est vide',
      4,
      60,
      8,
    ],
    [
      'Une cuve contient $B$ litres de fioul. La chaudière en brûle $A$ litres chaque jour.',
      'le volume restant, en litres, au bout de $x$ jours',
      'jours',
      'elle est vide',
      6,
      150,
      9,
    ],
    [
      'Un sac contient $B$ kg de croquettes. Un chien en mange $A$ kg chaque semaine.',
      'la masse restante, en kg, au bout de $x$ semaines',
      'semaines',
      'il est vide',
      2,
      26,
      6,
    ],
  ],
  build: ([text, what, unit, empty, a, b, n]) => ({
    statement: `${text.replace('$A$', `$${a}$`).replace('$B$', `$${b}$`)} On note $f(x)$ ${what}, et on l’écrit $f(x) = ax + b$.`,
    questions: [
      q({
        ask: 'Combien vaut $a$ ?',
        answer: -a,
        format: REL,
        look: 'La quantité diminue : son coefficient est négatif.',
        direction: 'Le nombre $a$ est ce qui change à chaque fois, avec son signe.',
        right: `Chaque fois, il y a $${a}$ de moins : $a = -${a}$ et $f(x) = -${a}x + ${b}$.`,
        wrong: 'Quand la quantité diminue, la droite descend : $a$ est négatif.',
        lines: [`$b = ${b}$ : ce qu’il y a au départ.`, `$a = -${a}$ : ce qui s’en va à chaque fois.`],
        result: num(-a),
        points: ['P3'],
      }),
      q({
        ask: `Calcule $f(${n})$.`,
        answer: b - a * n,
        look: `On remplace $x$ par $${n}$ dans $-${a}x + ${b}$.`,
        direction: `Calcule $${b} - ${a} \\times ${n}$.`,
        right: `$f(${n}) = -${a} \\times ${n} + ${b} = ${b - a * n}$.`,
        wrong: 'Le produit est négatif : on le retire de ce qu’il y avait au départ.',
        lines: [`$f(${n}) = -${a} \\times ${n} + ${b}$`, `$f(${n}) = -${a * n} + ${b} = ${b - a * n}$`],
        result: String(b - a * n),
        seconds: 90,
        points: ['P1'],
      }),
      q({
        ask: `Au bout de combien de ${unit} peut-on dire : « ${empty} » ?`,
        answer: b / a,
        look: 'On cherche $x$ tel que $f(x) = 0$.',
        direction: `Résous $-${a}x + ${b} = 0$.`,
        right: `$${a}x = ${b}$ donne $x = ${b / a}$ : la droite coupe l’axe des abscisses en $${b / a}$.`,
        wrong: 'Vérifie en recalculant $f$ avec ta réponse : on doit trouver 0.',
        lines: [`$-${a}x + ${b} = 0$`, `$${a}x = ${b}$`, `$x = ${b / a}$`],
        result: String(b / a),
        seconds: 120,
        points: ['P3'],
      }),
    ],
  }),
};

/** L5 — two readings of something that grows regularly: a, b, then the moment a value is reached. */
const probleme = {
  title: 'Un problème à deux mesures',
  tags: ['fonction affine', 'modéliser', 'problème'],
  point: 'P4',
  points: '04',
  minutes: 8,
  brevet: 2,
  cases: [
    [
      'Une cuve contient déjà de l’eau. Un robinet la remplit à débit régulier : elle contient $Y1$ litres au bout de $X1$ minutes et $Y2$ litres au bout de $X2$ minutes.',
      'le volume, en litres, au bout de $x$ minutes',
      'minutes',
      'litres',
      3,
      86,
      8,
      146,
      290,
    ],
    [
      'Un ballon-sonde, lâché d’un plateau, s’élève à vitesse constante : il est à $Y1$ m d’altitude au bout de $X1$ minutes et à $Y2$ m au bout de $X2$ minutes.',
      'son altitude, en mètres, au bout de $x$ minutes',
      'minutes',
      'mètres',
      2,
      520,
      6,
      960,
      1840,
    ],
    [
      'Un jeune arbre pousse régulièrement : il mesure $Y1$ cm au bout de $X1$ mois et $Y2$ cm au bout de $X2$ mois.',
      'sa hauteur, en cm, au bout de $x$ mois',
      'mois',
      'cm',
      4,
      77,
      9,
      112,
      196,
    ],
    [
      'Un bassin se remplit à débit régulier : le niveau de l’eau est de $Y1$ cm au bout de $X1$ heures et de $Y2$ cm au bout de $X2$ heures.',
      'le niveau de l’eau, en cm, au bout de $x$ heures',
      'heures',
      'cm',
      2,
      34,
      5,
      61,
      142,
    ],
    [
      'Une réserve de papier est livrée régulièrement : elle compte $Y1$ ramettes au bout de $X1$ semaines et $Y2$ ramettes au bout de $X2$ semaines.',
      'le nombre de ramettes au bout de $x$ semaines',
      'semaines',
      'ramettes',
      3,
      135,
      7,
      215,
      395,
    ],
  ],
  build: ([text, what, unit, things, x1, y1, x2, y2, total]) => {
    const a = (y2 - y1) / (x2 - x1);
    const b = y1 - a * x1;
    const said = text
      .replace('$Y1$', `$${y1}$`)
      .replace('$X1$', `$${x1}$`)
      .replace('$Y2$', `$${y2}$`)
      .replace('$X2$', `$${x2}$`);
    return {
      statement: `${said} On note $f(x)$ ${what}. La fonction $f$ est affine : $f(x) = ax + b$.`,
      questions: [
        q({
          ask: 'Combien vaut $a$ ?',
          answer: a,
          look: `L’énoncé donne $f(${x1}) = ${y1}$ et $f(${x2}) = ${y2}$.`,
          direction: 'Divise la différence des images par la différence des nombres.',
          right: `$a = \\dfrac{${y2} - ${y1}}{${x2} - ${x1}} = ${a}$.`,
          wrong: 'On ne divise pas une image par son nombre : il y avait déjà quelque chose au départ.',
          lines: [`$a = \\dfrac{${y2 - y1}}{${x2 - x1}} = ${a}$`],
          result: String(a),
          seconds: 90,
          points: ['P4'],
        }),
        q({
          ask: 'Combien vaut $b$ ?',
          answer: b,
          look: `On sait que $${a} \\times ${x1} + b = ${y1}$.`,
          direction: `Retire $${a} \\times ${x1}$ de $${y1}$.`,
          right: `$b = ${y1} - ${a * x1} = ${b}$ : au départ, il y avait $${b}$ ${things}. La droite de $f$ coupe l’axe des ordonnées en $(0\\,;${b})$.`,
          wrong: 'Utilise une des deux mesures et le coefficient trouvé à la première question.',
          lines: [`$b = ${y1} - ${a} \\times ${x1}$`, `$b = ${b}$, donc $f(x) = ${a}x + ${b}$`],
          result: String(b),
          seconds: 90,
          points: ['P2'],
        }),
        q({
          ask: `Au bout de combien de ${unit} atteint-on $${total}$ ${things} ?`,
          answer: (total - b) / a,
          look: `On résout $${a}x + ${b} = ${total}$.`,
          direction: `Retire $${b}$, puis divise par $${a}$.`,
          right: `$${a}x = ${total - b}$ donne $x = ${(total - b) / a}$ ${unit}.`,
          wrong: 'Vérifie en recalculant avec ta réponse.',
          lines: [`$${a}x + ${b} = ${total}$`, `$${a}x = ${total - b}$`, `$x = ${(total - b) / a}$`],
          result: String((total - b) / a),
          seconds: 120,
          points: ['P1'],
        }),
      ],
    };
  },
};

export default {
  levels: {
    1: [images, mots],
    2: [point, sens],
    3: [abscisse, lecture],
    4: [deuxImages, tableau],
    5: [situation, probleme],
  },
};
