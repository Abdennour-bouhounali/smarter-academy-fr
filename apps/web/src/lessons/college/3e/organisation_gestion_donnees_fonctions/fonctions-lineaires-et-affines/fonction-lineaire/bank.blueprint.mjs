/**
 * THE EXERCISE FAMILIES of lesson `fonction-lineaire` — compiled into the 50 sheets of
 * `content/practice/3e/fonction-lineaire/` by `npm run lesson:build -- fonction-lineaire --only bank`.
 * Every answer is COMPUTED from the case. Everyday situations of proportionality (flows, steady speeds, recipes,
 * machines); none of the lesson's game (the fountain, the trail, the hut's crêpes).
 */
const INT = 'Un nombre entier';
/** A table of proportionality as KaTeX (`?` for the value to find). */
const tableTex = (top, bottom, xs, ys) =>
  `$\\begin{array}{|l|${'c|'.repeat(xs.length)}}\\hline \\text{${top}} & ${xs.join(' & ')} \\\\ \\hline \\text{${bottom}} & ${ys.join(
    ' & ',
  )} \\\\ \\hline\\end{array}$`;
const q = (o) => ({ type: 'rational', format: INT, seconds: 60, ...o });

/** L1 — a linear function given by its expression: two images. */
const images = {
  title: 'Calculer une image',
  tags: ['fonction linéaire', 'image'],
  point: 'P1',
  points: '02',
  minutes: 3,
  cases: [
    ['f', 7, 6, 11],
    ['g', 12, 4, 9],
    ['h', 25, 3, 8],
    ['k', 9, 7, 20],
    ['m', 16, 5, 10],
  ],
  build: ([f, a, n, m]) => ({
    statement: `La fonction $${f}$ est définie par $${f}(x) = ${a}x$.`,
    questions: [n, m].map((x) =>
      q({
        ask: `Calcule $${f}(${x})$.`,
        answer: a * x,
        look: `$${a}x$ veut dire $${a} \\times x$.`,
        direction: `Remplace $x$ par $${x}$, puis multiplie.`,
        right: `$${f}(${x}) = ${a} \\times ${x} = ${a * x}$.`,
        wrong: `Entre $${a}$ et $x$, il y a une multiplication.`,
        lines: [`$${f}(${x}) = ${a} \\times ${x}$`, `$${f}(${x}) = ${a * x}$`],
        result: String(a * x),
        seconds: 45,
      }),
    ),
  }),
};

/** L1 — a steady thing in words: its coefficient, then an image. */
const debit = {
  title: 'Des mots à la fonction',
  tags: ['fonction linéaire', 'proportionnalité', 'coefficient'],
  point: 'P1',
  points: '02',
  minutes: 3,
  cases: [
    [
      'Une imprimante sort $A$ pages chaque minute.',
      'le nombre de pages sorties en $x$ minutes',
      'minutes',
      'pages',
      18,
      7,
    ],
    [
      'Une pompe verse $A$ litres chaque minute dans un bassin.',
      'le volume, en litres, versé en $x$ minutes',
      'minutes',
      'litres',
      35,
      6,
    ],
    [
      'Un métronome bat $A$ fois chaque minute.',
      'le nombre de battements en $x$ minutes',
      'minutes',
      'battements',
      90,
      4,
    ],
    [
      'Un ascenseur monte de $A$ mètres chaque seconde.',
      'la hauteur, en mètres, gagnée en $x$ secondes',
      'secondes',
      'mètres',
      3,
      14,
    ],
    [
      'Une machine remplit $A$ bouteilles chaque minute.',
      'le nombre de bouteilles remplies en $x$ minutes',
      'minutes',
      'bouteilles',
      24,
      5,
    ],
  ],
  build: ([text, what, unit, things, a, n]) => ({
    statement: `${text.replace('$A$', `$${a}$`)} On note $f(x)$ ${what}, et on l’écrit $f(x) = ax$.`,
    questions: [
      q({
        ask: 'Quel est le coefficient $a$ de cette fonction linéaire ?',
        answer: a,
        look: `Cherche ce qui correspond à une seule des ${unit}.`,
        direction: 'Le coefficient est ce qui s’ajoute à chaque unité.',
        right: `Pour 1, on compte $${a}$ ${things} : $f(x) = ${a}x$.`,
        wrong: 'Le coefficient est la quantité pour une unité.',
        lines: [`Pour 1 : $${a}$ ${things}.`, `$f(x) = ${a}x$`],
        seconds: 45,
      }),
      q({
        ask: `Calcule $f(${n})$.`,
        answer: a * n,
        look: `On remplace $x$ par $${n}$.`,
        direction: `Multiplie $${n}$ par $${a}$.`,
        right: `$f(${n}) = ${a} \\times ${n} = ${a * n}$ : $${a * n}$ ${things} en $${n}$ ${unit}.`,
        wrong: 'Dans $ax$, le coefficient multiplie $x$.',
        lines: [`$f(${n}) = ${a} \\times ${n} = ${a * n}$`],
        result: String(a * n),
      }),
    ],
  }),
};

/** L2 — a point of the line: its ordinate, then an abscissa. */
const point = {
  title: 'Un point de la droite',
  tags: ['fonction linéaire', 'représentation graphique', 'point'],
  point: 'P2',
  points: '02',
  minutes: 4,
  cases: [
    ['f', 4, 6, 44],
    ['g', 15, 3, 120],
    ['h', 8, 7, 96],
    ['k', 6, 9, 78],
    ['m', 20, 4, 260],
  ],
  build: ([f, a, n, y]) => ({
    statement: `On trace, dans un repère, la droite qui représente la fonction linéaire $${f}(x) = ${a}x$. Elle passe par l’origine.`,
    questions: [
      q({
        ask: `Quelle est l’ordonnée du point de cette droite d’abscisse $${n}$ ?`,
        answer: a * n,
        look: 'L’ordonnée d’un point de la droite est l’image de son abscisse.',
        direction: `Calcule $${f}(${n})$.`,
        right: `$${f}(${n}) = ${a} \\times ${n} = ${a * n}$ : le point $(${n}\\,;${a * n})$.`,
        wrong: 'L’ordonnée est l’image de l’abscisse par la fonction.',
        lines: [`$${f}(${n}) = ${a} \\times ${n} = ${a * n}$`, `Le point $(${n}\\,;${a * n})$ est sur la droite.`],
        result: String(a * n),
      }),
      q({
        ask: `Quelle est l’abscisse du point de cette droite d’ordonnée $${y}$ ?`,
        answer: y / a,
        look: `On cherche $x$ tel que $${a}x = ${y}$.`,
        direction: `Divise $${y}$ par $${a}$.`,
        right: `$x = ${y} \\div ${a} = ${y / a}$ : le point $(${y / a}\\,;${y})$.`,
        wrong: 'Vérifie en calculant l’image de ta réponse.',
        lines: [`$${a}x = ${y}$`, `$x = ${y / a}$`],
        result: String(y / a),
      }),
    ],
  }),
};

/** L2 — a number and its image: the coefficient, then another image. */
const coefficient = {
  title: 'Retrouver le coefficient',
  tags: ['fonction linéaire', 'coefficient'],
  point: 'P4',
  points: '02',
  minutes: 4,
  cases: [
    ['f', 4, 52, 9],
    ['g', 6, 84, 5],
    ['h', 3, 75, 8],
    ['k', 8, 136, 3],
    ['m', 5, 115, 7],
  ],
  build: ([f, n, y, k]) => {
    const a = y / n;
    return {
      statement: `$${f}$ est une fonction linéaire, et $${f}(${n}) = ${y}$.`,
      questions: [
        q({
          ask: `Quel est le coefficient de $${f}$ ?`,
          answer: a,
          look: `$${f}(x) = ax$, donc $a \\times ${n} = ${y}$.`,
          direction: `Divise l’image $${y}$ par le nombre $${n}$.`,
          right: `$a = ${y} \\div ${n} = ${a}$, donc $${f}(x) = ${a}x$.`,
          wrong: 'C’est l’image qu’on divise par le nombre, pas l’inverse.',
          lines: [`$a \\times ${n} = ${y}$`, `$a = ${y} \\div ${n} = ${a}$`],
          result: String(a),
        }),
        q({
          ask: `Calcule $${f}(${k})$.`,
          answer: a * k,
          look: `Maintenant $${f}(x) = ${a}x$.`,
          direction: `Multiplie $${k}$ par $${a}$.`,
          right: `$${f}(${k}) = ${a} \\times ${k} = ${a * k}$.`,
          wrong: 'Utilise le coefficient que tu viens de trouver.',
          lines: [`$${f}(${k}) = ${a} \\times ${k} = ${a * k}$`],
          result: String(a * k),
        }),
      ],
    };
  },
};

/** L3 — a proportional situation: the quantity that gives a value. */
const antecedent = {
  title: 'La bonne quantité',
  tags: ['fonction linéaire', 'proportionnalité', 'antécédent'],
  point: 'P3',
  points: '02',
  minutes: 4,
  cases: [
    [
      'Un carreleur pose $A$ carreaux par heure.',
      'le nombre de carreaux posés en $x$ heures',
      'heures',
      'carreaux',
      45,
      6,
      405,
    ],
    [
      'Un train roule à vitesse constante : $A$ km chaque minute.',
      'la distance, en km, parcourue en $x$ minutes',
      'minutes',
      'km',
      3,
      25,
      138,
    ],
    [
      'Une tireuse remplit $A$ gourdes par minute.',
      'le nombre de gourdes remplies en $x$ minutes',
      'minutes',
      'gourdes',
      14,
      8,
      182,
    ],
    [
      'Un cycliste roule à allure régulière : $A$ mètres chaque seconde.',
      'la distance, en mètres, parcourue en $x$ secondes',
      'secondes',
      'mètres',
      6,
      40,
      444,
    ],
    [
      'Un jardinier plante $A$ bulbes par rangée.',
      'le nombre de bulbes plantés dans $x$ rangées',
      'rangées',
      'bulbes',
      32,
      5,
      416,
    ],
  ],
  build: ([text, what, unit, things, a, n, total]) => ({
    statement: `${text.replace('$A$', `$${a}$`)} On note $f(x)$ ${what} : $f(x) = ${a}x$.`,
    questions: [
      q({
        ask: `Calcule $f(${n})$.`,
        answer: a * n,
        look: 'La situation est une situation de proportionnalité.',
        direction: `Multiplie $${n}$ par $${a}$.`,
        right: `$f(${n}) = ${a} \\times ${n} = ${a * n}$ ${things}.`,
        wrong: 'Dans $ax$, le coefficient multiplie $x$.',
        lines: [`$f(${n}) = ${a} \\times ${n} = ${a * n}$`],
        result: String(a * n),
        seconds: 45,
      }),
      q({
        ask: `Pour quel nombre de ${unit} obtient-on $${total}$ ${things} ?`,
        answer: total / a,
        look: `On cherche l’antécédent de $${total}$ : on résout $${a}x = ${total}$.`,
        direction: `Divise $${total}$ par $${a}$.`,
        right: `$x = ${total} \\div ${a} = ${total / a}$.`,
        wrong: 'Vérifie en recalculant avec ta réponse.',
        lines: [`$${a}x = ${total}$`, `$x = ${total / a}$`],
        result: String(total / a),
      }),
    ],
  }),
};

/** L3 — a line through the origin and one point: its coefficient, another point. */
const droite = {
  title: 'De la droite à la fonction',
  tags: ['fonction linéaire', 'représentation graphique', 'coefficient'],
  point: 'P2',
  points: '02',
  minutes: 4,
  cases: [
    ['f', 4, 28, 9],
    ['g', 5, 60, 8],
    ['h', 2, 34, 6],
    ['k', 6, 54, 11],
    ['m', 3, 48, 7],
  ],
  build: ([f, n, y, k]) => {
    const a = y / n;
    return {
      statement: `Dans un repère, une droite passe par l’origine et par le point $(${n}\\,;${y})$. Elle représente une fonction linéaire $${f}$.`,
      questions: [
        q({
          ask: `Quel est le coefficient de $${f}$ ?`,
          answer: a,
          look: `Le point $(${n}\\,;${y})$ dit que $${f}(${n}) = ${y}$.`,
          direction: `Divise l’ordonnée $${y}$ par l’abscisse $${n}$.`,
          right: `$a = ${y} \\div ${n} = ${a}$ : $${f}(x) = ${a}x$.`,
          wrong: 'L’ordonnée est l’image de l’abscisse : divise l’ordonnée par l’abscisse.',
          lines: [`$${f}(${n}) = ${y}$`, `$a = ${y} \\div ${n} = ${a}$`],
          result: String(a),
        }),
        q({
          ask: `Quelle est l’ordonnée du point de cette droite d’abscisse $${k}$ ?`,
          answer: a * k,
          look: `On calcule $${f}(${k})$ avec $${f}(x) = ${a}x$.`,
          direction: `Multiplie $${k}$ par $${a}$.`,
          right: `$${f}(${k}) = ${a} \\times ${k} = ${a * k}$ : le point $(${k}\\,;${a * k})$.`,
          wrong: 'Utilise le coefficient que tu viens de trouver.',
          lines: [`$${f}(${k}) = ${a} \\times ${k} = ${a * k}$`],
          result: String(a * k),
        }),
      ],
    };
  },
};

/** L4 — a table of proportionality: its coefficient, the missing value. */
const tableau = {
  title: 'Un tableau de proportionnalité',
  tags: ['fonction linéaire', 'proportionnalité', 'tableau'],
  point: 'P4',
  points: '02',
  minutes: 4,
  cases: [
    ['Nombre de tours', 'Distance (m)', 'la distance, en mètres, parcourue en $x$ tours de piste', 3, 5, 12, 400],
    ['Durée (min)', 'Volume (L)', 'le volume, en litres, versé en $x$ minutes', 2, 6, 15, 18],
    ['Nombre de cartons', 'Masse (kg)', 'la masse, en kg, de $x$ cartons', 4, 7, 20, 13],
    ['Durée (h)', 'Distance (km)', 'la distance, en km, parcourue en $x$ heures', 2, 5, 9, 85],
    ['Nombre de sachets', 'Graines', 'le nombre de graines dans $x$ sachets', 3, 8, 25, 36],
  ],
  build: ([top, bottom, what, x1, x2, x3, a]) => ({
    statement: `Ce tableau est un tableau de proportionnalité. ${tableTex(top, bottom, [x1, x2, x3], [a * x1, a * x2, '?'])} On note $f(x)$ ${what}.`,
    questions: [
      q({
        ask: 'Quel est le coefficient de la fonction linéaire $f$ ?',
        answer: a,
        look: 'On passe de la première ligne à la seconde en multipliant toujours par le même nombre.',
        direction: `Divise $${a * x1}$ par $${x1}$.`,
        right: `$${a * x1} \\div ${x1} = ${a}$, et aussi $${a * x2} \\div ${x2} = ${a}$ : $f(x) = ${a}x$.`,
        wrong: 'Divise un nombre de la seconde ligne par celui qui est au-dessus.',
        lines: [`$${a * x1} \\div ${x1} = ${a}$`, `$f(x) = ${a}x$`],
        result: String(a),
      }),
      q({
        ask: 'Quel nombre manque dans le tableau ?',
        answer: a * x3,
        look: `Le nombre manquant est l’image de $${x3}$.`,
        direction: `Calcule $f(${x3})$.`,
        right: `$f(${x3}) = ${a} \\times ${x3} = ${a * x3}$.`,
        wrong: 'Multiplie le nombre du dessus par le coefficient.',
        lines: [`$f(${x3}) = ${a} \\times ${x3} = ${a * x3}$`],
        result: String(a * x3),
      }),
    ],
  }),
};

/** L4 — a situation given by one pair: the function, an image, an antecedent. */
const situation = {
  title: 'Modéliser une situation',
  tags: ['fonction linéaire', 'modéliser', 'proportionnalité'],
  point: 'P3',
  points: '03',
  minutes: 5,
  cases: [
    [
      'Une scie découpe des planches à cadence régulière : $Y$ planches en $N$ minutes.',
      'le nombre de planches découpées en $x$ minutes',
      'minutes',
      'planches',
      4,
      68,
      9,
      221,
    ],
    [
      'Un robinet coule à débit régulier : $Y$ litres en $N$ minutes.',
      'le volume, en litres, écoulé en $x$ minutes',
      'minutes',
      'litres',
      3,
      42,
      8,
      196,
    ],
    [
      'Un tapis roulant avance à vitesse constante : $Y$ mètres en $N$ secondes.',
      'la distance, en mètres, parcourue en $x$ secondes',
      'secondes',
      'mètres',
      5,
      35,
      12,
      161,
    ],
    [
      'Une couturière coud à rythme régulier : $Y$ boutons en $N$ minutes.',
      'le nombre de boutons cousus en $x$ minutes',
      'minutes',
      'boutons',
      6,
      54,
      11,
      153,
    ],
    [
      'Une éolienne tourne régulièrement : $Y$ tours en $N$ minutes.',
      'le nombre de tours faits en $x$ minutes',
      'minutes',
      'tours',
      2,
      46,
      7,
      299,
    ],
  ],
  build: ([text, what, unit, things, n, y, k, total]) => {
    const a = y / n;
    return {
      statement: `${text.replace('$Y$', `$${y}$`).replace('$N$', `$${n}$`)} On note $f(x)$ ${what}.`,
      questions: [
        q({
          ask: 'La situation est une situation de proportionnalité : $f(x) = ax$. Combien vaut $a$ ?',
          answer: a,
          look: `On sait que $f(${n}) = ${y}$.`,
          direction: `Divise $${y}$ par $${n}$.`,
          right: `$a = ${y} \\div ${n} = ${a}$ : $f(x) = ${a}x$.`,
          wrong: 'Le coefficient est ce qui correspond à une seule unité.',
          lines: [`$a \\times ${n} = ${y}$`, `$a = ${a}$`, `$f(x) = ${a}x$`],
          result: String(a),
        }),
        q({
          ask: `Calcule $f(${k})$.`,
          answer: a * k,
          look: `On remplace $x$ par $${k}$.`,
          direction: `Multiplie $${k}$ par $${a}$.`,
          right: `$f(${k}) = ${a} \\times ${k} = ${a * k}$ ${things}.`,
          wrong: 'Utilise le coefficient trouvé.',
          lines: [`$f(${k}) = ${a} \\times ${k} = ${a * k}$`],
          result: String(a * k),
        }),
        q({
          ask: `Au bout de combien de ${unit} compte-t-on $${total}$ ${things} ?`,
          answer: total / a,
          look: `On résout $${a}x = ${total}$.`,
          direction: `Divise $${total}$ par $${a}$.`,
          right: `$x = ${total} \\div ${a} = ${total / a}$.`,
          wrong: 'Vérifie en recalculant avec ta réponse.',
          lines: [`$${a}x = ${total}$`, `$x = ${total / a}$`],
          result: String(total / a),
        }),
      ],
    };
  },
};

/** L5 — two steady things compared: each one's value, the gap, when the gap reaches a value. */
const deux = {
  title: 'Deux allures régulières',
  tags: ['fonction linéaire', 'comparer', 'problème'],
  point: 'P3',
  points: '03',
  minutes: 6,
  cases: [
    [
      'Deux robinets remplissent chacun une cuve.',
      'verse',
      'litres',
      'minutes',
      'Le premier',
      'le second',
      12,
      9,
      8,
      51,
    ],
    [
      'Deux coureuses partent ensemble à allure régulière.',
      'parcourt',
      'mètres',
      'secondes',
      'Inès',
      'Maud',
      5,
      4,
      30,
      47,
    ],
    ['Deux machines emballent des colis.', 'emballe', 'colis', 'minutes', 'La première', 'la seconde', 16, 11, 6, 85],
    [
      'Deux péniches avancent sur le canal.',
      'parcourt',
      'mètres',
      'minutes',
      'La première',
      'la seconde',
      90,
      75,
      4,
      195,
    ],
    [
      'Deux imprimantes sortent des affiches.',
      'sort',
      'affiches',
      'minutes',
      'La première',
      'la seconde',
      7,
      4,
      15,
      63,
    ],
  ],
  build: ([text, verb, things, unit, one, two, a1, a2, n, gap]) => ({
    statement: `${text} ${one} ${verb} $${a1}$ ${things} par unité de temps, ${two} $${a2}$. Au bout de $x$ ${unit} : $f(x) = ${a1}x$ et $g(x) = ${a2}x$.`,
    questions: [
      q({
        ask: `Calcule $f(${n})$.`,
        answer: a1 * n,
        look: `On remplace $x$ par $${n}$ dans $${a1}x$.`,
        direction: `Multiplie $${n}$ par $${a1}$.`,
        right: `$f(${n}) = ${a1} \\times ${n} = ${a1 * n}$.`,
        wrong: 'Dans $ax$, le coefficient multiplie $x$.',
        lines: [`$f(${n}) = ${a1} \\times ${n} = ${a1 * n}$`],
        result: String(a1 * n),
        seconds: 45,
      }),
      q({
        ask: `Au bout de $${n}$ ${unit}, quel est l’écart, en ${things}, entre les deux ?`,
        answer: (a1 - a2) * n,
        look: `On compare $f(${n})$ et $g(${n})$.`,
        direction: `Calcule $g(${n})$, puis la différence.`,
        right: `$g(${n}) = ${a2 * n}$, et $${a1 * n} - ${a2 * n} = ${(a1 - a2) * n}$.`,
        wrong: 'Calcule les deux images, puis soustrais.',
        lines: [`$g(${n}) = ${a2} \\times ${n} = ${a2 * n}$`, `$${a1 * n} - ${a2 * n} = ${(a1 - a2) * n}$`],
        result: String((a1 - a2) * n),
      }),
      q({
        ask: `L’écart vaut $${a1 - a2}x$. Au bout de combien de ${unit} atteint-il $${gap}$ ${things} ?`,
        answer: gap / (a1 - a2),
        look: `On résout $${a1 - a2}x = ${gap}$.`,
        direction: `Divise $${gap}$ par $${a1 - a2}$.`,
        right: `$x = ${gap} \\div ${a1 - a2} = ${gap / (a1 - a2)}$.`,
        wrong: 'L’écart est lui aussi proportionnel à la durée.',
        lines: [`$${a1 - a2}x = ${gap}$`, `$x = ${gap / (a1 - a2)}$`],
        result: String(gap / (a1 - a2)),
        seconds: 90,
      }),
    ],
  }),
};

/** L5 — a whole problem: the coefficient from a pair, a point of the line, a duration. */
const probleme = {
  title: 'Un problème de proportionnalité',
  tags: ['fonction linéaire', 'modéliser', 'problème'],
  point: 'P3',
  points: '04',
  minutes: 7,
  brevet: 2,
  cases: [
    [
      'Une pompe remplit un bassin à débit régulier : $Y$ litres en $N$ minutes.',
      'le volume, en litres, versé en $x$ minutes',
      'minutes',
      'litres',
      3,
      51,
      10,
      391,
    ],
    [
      'Un funiculaire monte à vitesse constante : $Y$ mètres en $N$ secondes.',
      'la distance, en mètres, parcourue en $x$ secondes',
      'secondes',
      'mètres',
      4,
      28,
      15,
      189,
    ],
    [
      'Une moissonneuse récolte à cadence régulière : $Y$ kg de blé en $N$ minutes.',
      'la masse, en kg, récoltée en $x$ minutes',
      'minutes',
      'kg',
      5,
      95,
      12,
      437,
    ],
    [
      'Un pétrin mélange à cadence régulière : $Y$ kg de pâte en $N$ minutes.',
      'la masse, en kg, mélangée en $x$ minutes',
      'minutes',
      'kg',
      2,
      26,
      9,
      221,
    ],
    [
      'Un photocopieur tire à cadence régulière : $Y$ feuilles en $N$ minutes.',
      'le nombre de feuilles tirées en $x$ minutes',
      'minutes',
      'feuilles',
      6,
      138,
      4,
      529,
    ],
  ],
  build: ([text, what, unit, things, n, y, k, total]) => {
    const a = y / n;
    return {
      statement: `${text.replace('$Y$', `$${y}$`).replace('$N$', `$${n}$`)} On note $f(x)$ ${what}.`,
      questions: [
        q({
          ask: 'La fonction $f$ est linéaire : $f(x) = ax$. Combien vaut $a$ ?',
          answer: a,
          look: `L’énoncé donne $f(${n}) = ${y}$.`,
          direction: `Divise $${y}$ par $${n}$.`,
          right: `$a = ${y} \\div ${n} = ${a}$, donc $f(x) = ${a}x$.`,
          wrong: 'C’est l’image qu’on divise par le nombre.',
          lines: [`$a \\times ${n} = ${y}$`, `$a = ${a}$`],
          result: String(a),
          seconds: 90,
          points: ['P4'],
        }),
        q({
          ask: `On trace la droite de $f$. Quelle est l’ordonnée de son point d’abscisse $${k}$ ?`,
          answer: a * k,
          look: 'L’ordonnée est l’image de l’abscisse.',
          direction: `Calcule $f(${k})$.`,
          right: `$f(${k}) = ${a} \\times ${k} = ${a * k}$ : la droite passe par l’origine et par $(${k}\\,;${a * k})$.`,
          wrong: 'Utilise le coefficient trouvé à la première question.',
          lines: [`$f(${k}) = ${a} \\times ${k} = ${a * k}$`],
          result: String(a * k),
          seconds: 90,
          points: ['P2'],
        }),
        q({
          ask: `Au bout de combien de ${unit} obtient-on $${total}$ ${things} ?`,
          answer: total / a,
          look: `On résout $${a}x = ${total}$.`,
          direction: `Divise $${total}$ par $${a}$.`,
          right: `$x = ${total} \\div ${a} = ${total / a}$ ${unit}.`,
          wrong: 'Vérifie en recalculant avec ta réponse.',
          lines: [`$${a}x = ${total}$`, `$x = ${total / a}$`],
          result: String(total / a),
          seconds: 120,
          points: ['P3'],
        }),
      ],
    };
  },
};

export default {
  levels: {
    1: [images, debit],
    2: [point, coefficient],
    3: [antecedent, droite],
    4: [tableau, situation],
    5: [deux, probleme],
  },
};
