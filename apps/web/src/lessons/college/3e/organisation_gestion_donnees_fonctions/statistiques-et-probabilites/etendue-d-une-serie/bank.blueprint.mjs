/**
 * THE EXERCISE FAMILIES of lesson `etendue-d-une-serie` — compiled into the 50 sheets of
 * `content/practice/3e/etendue-d-une-serie/` by `npm run lesson:build -- etendue-d-une-serie --only bank`.
 * Every answer is COMPUTED from the case. Everyday situations with no money: temperatures, pages read, journeys,
 * plants, a table of marks — none of the lesson's game (the basket stand of the school fair).
 */
const INT = 'Un nombre entier';
const DEC = 'Un nombre décimal, avec une virgule si besoin';
/** A number written in a formula: a decimal comma. */
const d = (v) => String(v).replace('.', '{,}');
/** A decimal answer as the student types it: a decimal comma. */
const typed = (v) => String(v).replace('.', ',');
const sum = (s) => s.reduce((t, v) => t + v, 0);
const lo = (s) => Math.min(...s);
const hi = (s) => Math.max(...s);
const span = (s) => hi(s) - lo(s);
const mean = (s) => sum(s) / s.length;
const sorted = (s) => [...s].sort((a, b) => a - b);
const median = (s) => {
  const o = sorted(s);
  const h = o.length / 2;
  return o.length % 2 ? o[(o.length - 1) / 2] : (o[h - 1] + o[h]) / 2;
};
/** A series as it is written in a sentence. */
const list = (s) => s.map((v) => `$${v}$`).join(' ; ');
const plus = (s) => s.join(' + ');
const q = (o) => ({
  type: 'rational',
  format: INT,
  seconds: 60,
  ...o,
  answer: o.format === DEC ? typed(o.answer) : o.answer,
});
const rangeLines = (s) => [
  `plus grande valeur : $${hi(s)}$`,
  `plus petite valeur : $${lo(s)}$`,
  `$${hi(s)} - ${lo(s)} = ${span(s)}$`,
];
const meanLines = (s) => [`$${plus(s)} = ${sum(s)}$`, `$${sum(s)} \\div ${s.length} = ${d(mean(s))}$`];
const medianRight = (s) => {
  const o = sorted(s);
  const h = o.length / 2;
  return o.length % 2
    ? `Série rangée : ${list(o)}. La valeur du milieu est la ${(o.length + 1) / 2}ᵉ : $${median(s)}$.`
    : `Série rangée : ${list(o)}. Les deux valeurs du milieu sont $${o[h - 1]}$ et $${o[h]}$ : la médiane est $${d(median(s))}$.`;
};
const medianLines = (s) => {
  const o = sorted(s);
  const h = o.length / 2;
  return o.length % 2
    ? [`série rangée : ${list(o)}`, `valeur du milieu : $${median(s)}$`]
    : [`série rangée : ${list(o)}`, `$\\dfrac{${o[h - 1]} + ${o[h]}}{2} = ${d(median(s))}$`];
};

/** L1 — a bare series: its greatest value, its range. */
const etendue = {
  title: 'L’étendue d’une série',
  tags: ['étendue', 'série statistique'],
  point: 'P1',
  points: '02',
  minutes: 3,
  cases: [
    [12, 7, 15, 9, 20],
    [34, 28, 41, 30, 25, 37],
    [3, 18, 6, 11, 9],
    [31, 22, 37, 29, 41, 34],
    [105, 98, 120, 112, 101],
  ],
  build: (s) => ({
    statement: `On donne la série : ${list(s)}.`,
    questions: [
      q({
        ask: 'Quelle est la plus grande valeur de la série ?',
        answer: hi(s),
        look: 'Parcours toute la série : la plus grande valeur n’est pas toujours la dernière.',
        direction: 'Compare les valeurs une à une.',
        right: `La plus grande valeur est $${hi(s)}$.`,
        wrong: 'Relis chaque valeur : une autre est plus grande.',
        lines: [`plus grande valeur : $${hi(s)}$`],
        result: String(hi(s)),
        seconds: 30,
      }),
      q({
        ask: 'Quelle est l’étendue de la série ?',
        answer: span(s),
        look: 'L’étendue est l’écart entre les deux valeurs extrêmes.',
        direction: `Retire la plus petite valeur, $${lo(s)}$, à la plus grande.`,
        right: `$${hi(s)} - ${lo(s)} = ${span(s)}$ : l’étendue est $${span(s)}$.`,
        wrong: 'L’étendue est une différence : la plus grande valeur moins la plus petite.',
        lines: rangeLines(s),
        result: String(span(s)),
      }),
    ],
  }),
};

/** L1 — a bare series: its sum, its mean. */
const moyenne = {
  title: 'La moyenne d’une série',
  tags: ['moyenne', 'série statistique'],
  point: 'P2',
  points: '02',
  minutes: 3,
  cases: [
    [8, 12, 10, 14, 6],
    [15, 9, 12, 16],
    [7, 11, 4, 9, 10, 7],
    [20, 25, 18, 17],
    [3, 6, 2, 8, 5, 6],
  ],
  build: (s) => ({
    statement: `On donne la série : ${list(s)}.`,
    questions: [
      q({
        ask: 'Quelle est la somme des valeurs ?',
        answer: sum(s),
        look: 'La moyenne commence par une addition.',
        direction: `Calcule $${plus(s)}$.`,
        right: `$${plus(s)} = ${sum(s)}$.`,
        wrong: 'Additionne toutes les valeurs, sans en oublier.',
        lines: [`$${plus(s)} = ${sum(s)}$`],
        result: String(sum(s)),
      }),
      q({
        ask: 'Quelle est la moyenne de la série ?',
        answer: mean(s),
        look: `La série compte $${s.length}$ valeurs.`,
        direction: `Divise la somme par $${s.length}$.`,
        right: `$${sum(s)} \\div ${s.length} = ${mean(s)}$ : la moyenne est $${mean(s)}$.`,
        wrong: 'On divise la somme par le nombre de valeurs.',
        lines: meanLines(s),
        result: String(mean(s)),
      }),
    ],
  }),
};

/** L2 — an odd number of values, in words: the median, then the range. */
const milieu = {
  title: 'La médiane, un effectif impair',
  tags: ['médiane', 'étendue', 'problème'],
  point: 'P2',
  points: '02',
  minutes: 4,
  cases: [
    ['Les températures relevées à midi pendant cinq jours, en °C', [14, 9, 17, 12, 11]],
    ['Le nombre de pages lues par Inès sept soirs de suite', [22, 15, 30, 18, 25, 12, 20]],
    ['Les durées de cinq trajets en bus, en minutes', [18, 25, 16, 31, 22]],
    ['Les tailles de sept plants de tomate, en cm', [42, 35, 51, 38, 47, 33, 40]],
    ['Le nombre de longueurs nagées par Samir lors de cinq entraînements', [24, 30, 18, 36, 28]],
  ],
  build: ([text, s]) => ({
    statement: `${text} : ${list(s)}.`,
    questions: [
      q({
        ask: 'Quelle est la médiane de cette série ?',
        answer: median(s),
        look: 'La série n’est pas rangée : commence par la ranger dans l’ordre croissant.',
        direction: `Range les $${s.length}$ valeurs, puis prends celle du milieu.`,
        right: medianRight(s),
        wrong: 'La valeur écrite au milieu de la liste n’est pas la médiane : range d’abord la série.',
        lines: medianLines(s),
        result: String(median(s)),
        seconds: 90,
      }),
      q({
        ask: 'Quelle est l’étendue de cette série ?',
        answer: span(s),
        look: 'La série rangée montre ses deux valeurs extrêmes.',
        direction: `Calcule $${hi(s)} - ${lo(s)}$.`,
        right: `$${hi(s)} - ${lo(s)} = ${span(s)}$.`,
        wrong: 'L’étendue est la plus grande valeur moins la plus petite.',
        lines: rangeLines(s),
        result: String(span(s)),
        points: ['P1'],
      }),
    ],
  }),
};

/** L2 — a situation in words: the mean, then the range. */
const partage = {
  title: 'Une moyenne et une étendue',
  tags: ['moyenne', 'étendue', 'problème'],
  point: 'P2',
  points: '02',
  minutes: 4,
  cases: [
    ['Les distances courues par Léa lors de quatre séances, en km', [5, 8, 6, 9]],
    ['Le nombre de livres lus dans l’année par cinq élèves', [12, 7, 15, 9, 17]],
    ['La pluie tombée six jours de suite, en mm', [0, 12, 5, 3, 8, 2]],
    ['Les durées de cinq appels, en minutes', [4, 11, 6, 3, 16]],
    ['Le nombre de visiteurs d’une exposition pendant quatre jours', [120, 95, 140, 105]],
  ],
  build: ([text, s]) => ({
    statement: `${text} : ${list(s)}.`,
    questions: [
      q({
        ask: 'Quelle est la moyenne de cette série ?',
        answer: mean(s),
        look: 'La moyenne est la part de chacun dans un partage égal.',
        direction: `Additionne les $${s.length}$ valeurs, puis divise par $${s.length}$.`,
        right: `$${sum(s)} \\div ${s.length} = ${mean(s)}$.`,
        wrong: 'Additionne toutes les valeurs, puis divise par leur nombre.',
        lines: meanLines(s),
        result: String(mean(s)),
        seconds: 90,
      }),
      q({
        ask: 'Quelle est l’étendue de cette série ?',
        answer: span(s),
        look: 'Cherche la plus grande et la plus petite valeur.',
        direction: `Calcule $${hi(s)} - ${lo(s)}$.`,
        right: `$${hi(s)} - ${lo(s)} = ${span(s)}$.`,
        wrong: 'L’étendue est la plus grande valeur moins la plus petite.',
        lines: rangeLines(s),
        result: String(span(s)),
        points: ['P1'],
      }),
    ],
  }),
};

/** L3 — an even number of values: the median between the two middle values, then the mean. */
const pair = {
  title: 'La médiane, un effectif pair',
  tags: ['médiane', 'moyenne', 'effectif pair'],
  point: 'P2',
  points: '02',
  minutes: 5,
  cases: [
    [5, 12, 7, 9, 15, 6],
    [10, 4, 13, 8],
    [21, 16, 30, 19, 24, 22],
    [3, 9, 4, 8, 10, 5, 7, 2],
    [14, 20, 11, 19],
  ],
  build: (s) => ({
    statement: `On donne la série : ${list(s)}.`,
    questions: [
      q({
        ask: 'Quelle est la médiane de cette série ?',
        answer: median(s),
        format: DEC,
        look: `La série compte $${s.length}$ valeurs : il y a deux valeurs du milieu.`,
        direction: 'Range la série, puis prends le nombre à égale distance des deux valeurs du milieu.',
        right: medianRight(s),
        wrong: 'Avec un effectif pair, la médiane est entre les deux valeurs du milieu de la série rangée.',
        lines: medianLines(s),
        result: d(median(s)),
        seconds: 90,
      }),
      q({
        ask: 'Quelle est la moyenne de cette série ?',
        answer: mean(s),
        format: DEC,
        look: 'La moyenne et la médiane ne se calculent pas de la même façon.',
        direction: `Additionne les valeurs, puis divise par $${s.length}$.`,
        right: `$${sum(s)} \\div ${s.length} = ${d(mean(s))}$.`,
        wrong: 'Additionne toutes les valeurs, puis divise par leur nombre.',
        lines: meanLines(s),
        result: d(mean(s)),
        seconds: 90,
      }),
    ],
  }),
};

/** L3 — the range and one end: the other end, then a value added to the series. */
const borne = {
  title: 'L’étendue et ses bornes',
  tags: ['étendue', 'valeurs extrêmes'],
  point: 'P1',
  points: '02',
  minutes: 4,
  cases: [
    [6, 10, 20],
    [12, 15, 5],
    [3, 8, 7],
    [25, 30, 60],
    [40, 12, 31],
  ],
  build: ([low, e, v]) => {
    const top = low + e;
    const next = Math.max(top, v) - Math.min(low, v);
    return {
      statement: `La plus petite valeur d’une série est $${low}$ et son étendue est $${e}$.`,
      questions: [
        q({
          ask: 'Quelle est la plus grande valeur de la série ?',
          answer: top,
          look: 'L’étendue est l’écart entre la plus petite et la plus grande valeur.',
          direction: `Ajoute l’étendue à la plus petite valeur.`,
          right: `$${low} + ${e} = ${top}$ : la plus grande valeur est $${top}$.`,
          wrong: 'L’étendue n’est pas la plus grande valeur : elle s’ajoute à la plus petite.',
          lines: [`$\\text{plus grande valeur} - ${low} = ${e}$`, `$${low} + ${e} = ${top}$`],
          result: String(top),
        }),
        q({
          ask: `On ajoute la valeur $${v}$ à la série. Quelle est sa nouvelle étendue ?`,
          answer: next,
          look: `Compare $${v}$ aux deux valeurs extrêmes, $${low}$ et $${top}$.`,
          direction:
            v > top
              ? `$${v}$ devient la plus grande valeur.`
              : v < low
                ? `$${v}$ devient la plus petite valeur.`
                : `$${v}$ est entre les deux valeurs extrêmes.`,
          right:
            v > top
              ? `$${v}$ est la nouvelle plus grande valeur : $${v} - ${low} = ${next}$.`
              : v < low
                ? `$${v}$ est la nouvelle plus petite valeur : $${top} - ${v} = ${next}$.`
                : `$${v}$ est entre $${low}$ et $${top}$ : les valeurs extrêmes ne changent pas, l’étendue reste $${next}$.`,
          wrong: 'L’étendue ne change que si la nouvelle valeur dépasse l’une des deux valeurs extrêmes.',
          lines: [
            `valeurs extrêmes : $${Math.min(low, v)}$ et $${Math.max(top, v)}$`,
            `$${Math.max(top, v)} - ${Math.min(low, v)} = ${next}$`,
          ],
          result: String(next),
          seconds: 90,
        }),
      ],
    };
  },
};

/** L4 — a table of values and counts: the total count, the range (read on the values), the mean. */
const tableau = {
  title: 'Une série dans un tableau',
  tags: ['tableau d’effectifs', 'étendue', 'moyenne'],
  point: 'P2',
  points: '02',
  minutes: 6,
  cases: [
    ['Le nombre de livres lus par les élèves d’une classe', 'livres', [1, 2, 3, 6], [4, 9, 5, 2]],
    ['Le nombre de frères et sœurs des élèves d’une classe', 'frères et sœurs', [0, 1, 2, 3, 5], [5, 10, 6, 3, 1]],
    ['Les notes d’une classe à un contrôle', 'points', [8, 10, 12, 15, 18], [2, 6, 7, 4, 1]],
    ['Le nombre de buts marqués par une équipe à chaque match', 'buts', [0, 1, 2, 3, 4], [3, 8, 5, 3, 1]],
    ['La pointure des élèves d’un groupe', 'de pointure', [36, 37, 38, 40], [2, 3, 4, 1]],
  ],
  build: ([text, unit, values, counts]) => {
    const total = sum(counts);
    const products = values.map((v, i) => v * counts[i]);
    const all = sum(products);
    const row = (cells) => cells.join(' & ');
    const table = `$\\begin{array}{|l|${values.map(() => 'c').join('|')}|}\\hline \\text{Valeur} & ${row(values)} \\\\ \\hline \\text{Effectif} & ${row(counts)} \\\\ \\hline \\end{array}$`;
    return {
      statement: `${text} : ${table}`,
      questions: [
        q({
          ask: 'Quel est l’effectif total ?',
          answer: total,
          look: 'L’effectif total est le nombre de valeurs de la série.',
          direction: 'Additionne les effectifs.',
          right: `$${plus(counts)} = ${total}$.`,
          wrong: 'Ce sont les effectifs qu’on additionne, pas les valeurs.',
          lines: [`$${plus(counts)} = ${total}$`],
          result: String(total),
        }),
        q({
          ask: 'Quelle est l’étendue de cette série ?',
          answer: span(values),
          look: 'L’étendue se lit sur la ligne des valeurs.',
          direction: `Calcule $${hi(values)} - ${lo(values)}$.`,
          right: `Les valeurs vont de $${lo(values)}$ à $${hi(values)}$ : l’étendue est $${hi(values)} - ${lo(values)} = ${span(values)}$ ${unit}.`,
          wrong: 'Les effectifs disent combien de fois chaque valeur apparaît : l’étendue se calcule avec les valeurs.',
          lines: rangeLines(values),
          result: String(span(values)),
          points: ['P1'],
        }),
        q({
          ask: 'Quelle est la moyenne de cette série ?',
          answer: all / total,
          format: DEC,
          look: 'Chaque valeur compte autant de fois que son effectif.',
          direction: 'Multiplie chaque valeur par son effectif, additionne, puis divise par l’effectif total.',
          right: `$${values.map((v, i) => `${v} \\times ${counts[i]}`).join(' + ')} = ${all}$ et $${all} \\div ${total} = ${d(all / total)}$.`,
          wrong: 'On divise par l’effectif total, pas par le nombre de colonnes du tableau.',
          lines: [`$${plus(products)} = ${all}$`, `$${all} \\div ${total} = ${d(all / total)}$`],
          result: d(all / total),
          seconds: 150,
        }),
      ],
    };
  },
};

/** L4 — a mean and all values but one: the total, then the missing value. */
const manquante = {
  title: 'La valeur manquante',
  tags: ['moyenne', 'somme', 'problème'],
  point: 'P2',
  points: '02',
  minutes: 5,
  cases: [
    ['notes', 12, [10, 14, 9, 16]],
    ['relevés de température', 15, [12, 18, 13]],
    ['temps de trajet', 8, [5, 9, 7, 10, 6]],
    ['mesures', 20, [17, 26, 19, 23]],
    ['scores', 7, [3, 9, 6]],
  ],
  build: ([things, m, known]) => {
    const n = known.length + 1;
    return {
      statement: `La moyenne d’une série de $${n}$ ${things} est $${m}$. On connaît $${known.length}$ de ses valeurs : ${list(known)}.`,
      questions: [
        q({
          ask: `Quelle est la somme des $${n}$ valeurs ?`,
          answer: n * m,
          look: 'La moyenne est la somme divisée par le nombre de valeurs.',
          direction: `Multiplie la moyenne par $${n}$.`,
          right: `$${n} \\times ${m} = ${n * m}$.`,
          wrong: 'La somme de toutes les valeurs est la moyenne multipliée par leur nombre.',
          lines: [`$\\dfrac{\\text{somme}}{${n}} = ${m}$`, `$${n} \\times ${m} = ${n * m}$`],
          result: String(n * m),
        }),
        q({
          ask: 'Quelle est la valeur manquante ?',
          answer: n * m - sum(known),
          look: 'La somme totale est connue, celle des valeurs données aussi.',
          direction: `Retire à $${n * m}$ la somme des valeurs connues.`,
          right: `$${plus(known)} = ${sum(known)}$ et $${n * m} - ${sum(known)} = ${n * m - sum(known)}$.`,
          wrong: 'La valeur manquante n’est pas la moyenne : elle complète la somme.',
          lines: [`$${plus(known)} = ${sum(known)}$`, `$${n * m} - ${sum(known)} = ${n * m - sum(known)}$`],
          result: String(n * m - sum(known)),
          seconds: 90,
        }),
      ],
    };
  },
};

/** L5 — two series with the same mean: the mean, both ranges, the more regular one. */
const comparer = {
  title: 'Comparer deux séries',
  tags: ['comparaison', 'moyenne', 'étendue'],
  point: 'P3',
  points: '02',
  minutes: 7,
  cases: [
    ['Les durées, en minutes, de cinq trajets à vélo', 'Jade', [12, 15, 13, 14, 16], 'Noé', [8, 20, 10, 18, 14]],
    [
      'Le nombre de visiteurs d’une bibliothèque, heure par heure',
      'le lundi',
      [30, 34, 32, 36],
      'le samedi',
      [18, 46, 24, 44],
    ],
    ['Le nombre de livres empruntés chaque mois', 'Maya', [7, 8, 6, 7, 7], 'Rayan', [3, 11, 5, 10, 6]],
    [
      'Les températures, en °C, relevées cinq jours de suite',
      'le capteur du nord',
      [18, 19, 21, 20, 22],
      'le capteur du sud',
      [12, 26, 15, 25, 22],
    ],
    ['Les durées, en minutes, de quatre soirées de devoirs', 'Sacha', [31, 34, 32, 35], 'Elio', [22, 43, 26, 41]],
  ],
  build: ([text, a, A, b, B]) => {
    const calm = span(A) < span(B) ? a : b;
    return {
      statement: `${text}. Pour ${a} : ${list(A)}. Pour ${b} : ${list(B)}.`,
      questions: [
        q({
          ask: `Quelle est la moyenne de la série de ${a} ?`,
          answer: mean(A),
          look: 'Une comparaison commence par un indicateur de position.',
          direction: `Additionne les $${A.length}$ valeurs, puis divise par $${A.length}$.`,
          right: `$${sum(A)} \\div ${A.length} = ${mean(A)}$. Pour ${b} : $${sum(B)} \\div ${B.length} = ${mean(B)}$. Les deux moyennes sont égales.`,
          wrong: 'Additionne toutes les valeurs, puis divise par leur nombre.',
          lines: meanLines(A),
          result: String(mean(A)),
          seconds: 90,
          points: ['P2'],
        }),
        q({
          ask: `Quelle est l’étendue de la série de ${a} ?`,
          answer: span(A),
          look: 'La moyenne ne dit pas si les valeurs sont resserrées.',
          direction: `Calcule $${hi(A)} - ${lo(A)}$.`,
          right: `$${hi(A)} - ${lo(A)} = ${span(A)}$.`,
          wrong: 'L’étendue est la plus grande valeur moins la plus petite.',
          lines: rangeLines(A),
          result: String(span(A)),
          points: ['P1'],
        }),
        q({
          ask: `Quelle est l’étendue de la série de ${b} ?`,
          answer: span(B),
          look: 'Le même calcul, sur l’autre série.',
          direction: `Calcule $${hi(B)} - ${lo(B)}$.`,
          right: `$${hi(B)} - ${lo(B)} = ${span(B)}$.`,
          wrong: 'L’étendue est la plus grande valeur moins la plus petite.',
          lines: rangeLines(B),
          result: String(span(B)),
          points: ['P1'],
        }),
        q({
          ask: 'Quelle est l’étendue de la série la plus régulière ?',
          answer: Math.min(span(A), span(B)),
          look: 'La série la plus régulière a les valeurs les plus resserrées.',
          direction: 'Compare les deux étendues.',
          right: `Même moyenne, $${mean(A)}$, mais des étendues de $${span(A)}$ et de $${span(B)}$ : la série de ${calm} est la plus régulière.`,
          wrong: 'Une série régulière a une petite étendue.',
          lines: [`$${Math.min(span(A), span(B))} < ${Math.max(span(A), span(B))}$`, `la plus régulière : ${calm}`],
          result: String(Math.min(span(A), span(B))),
          points: ['P3'],
        }),
      ],
    };
  },
};

/** L5 — a full study: the range, the median, the mean, then a value that joins the series. */
const etude = {
  title: 'L’étude d’une série',
  tags: ['étendue', 'médiane', 'moyenne', 'problème'],
  point: 'P2',
  points: '02',
  minutes: 8,
  cases: [
    ['Le nombre de séances suivies en un mois par les neuf membres d’un club', [4, 8, 6, 10, 7, 3, 9, 5, 11], 12],
    ['Les tailles, en cm, de neuf plants de haricot', [12, 15, 9, 20, 14, 11, 16, 13, 7], 5],
    ['Le nombre de messages envoyés par Zoé sept jours de suite', [2, 6, 3, 9, 5, 4, 6], 10],
    ['Les durées, en minutes, de cinq répétitions de théâtre', [30, 24, 36, 28, 32], 22],
    ['Le nombre de kilomètres parcourus à vélo lors de sept sorties', [18, 10, 14, 22, 16, 12, 20], 26],
  ],
  build: ([text, s, v]) => {
    const more = [...s, v];
    return {
      statement: `${text} : ${list(s)}.`,
      questions: [
        q({
          ask: 'Quelle est l’étendue de cette série ?',
          answer: span(s),
          look: 'Cherche les deux valeurs extrêmes.',
          direction: `Calcule $${hi(s)} - ${lo(s)}$.`,
          right: `$${hi(s)} - ${lo(s)} = ${span(s)}$.`,
          wrong: 'L’étendue est la plus grande valeur moins la plus petite.',
          lines: rangeLines(s),
          result: String(span(s)),
          points: ['P1'],
        }),
        q({
          ask: 'Quelle est sa médiane ?',
          answer: median(s),
          look: 'Range la série dans l’ordre croissant.',
          direction: `Prends la valeur du milieu des $${s.length}$ valeurs rangées.`,
          right: medianRight(s),
          wrong: 'La médiane se lit sur la série rangée.',
          lines: medianLines(s),
          result: String(median(s)),
          seconds: 90,
          points: ['P2'],
        }),
        q({
          ask: 'Quelle est sa moyenne ?',
          answer: mean(s),
          look: 'La moyenne partage la somme également.',
          direction: `Additionne les valeurs, puis divise par $${s.length}$.`,
          right: `$${sum(s)} \\div ${s.length} = ${mean(s)}$.`,
          wrong: 'Additionne toutes les valeurs, puis divise par leur nombre.',
          lines: meanLines(s),
          result: String(mean(s)),
          seconds: 90,
          points: ['P2'],
        }),
        q({
          ask: `On ajoute la valeur $${v}$ à la série. Quelle est la nouvelle médiane ?`,
          answer: median(more),
          format: DEC,
          look: `La série compte maintenant $${more.length}$ valeurs : un effectif pair.`,
          direction: 'Range la nouvelle série, puis prends le nombre à égale distance des deux valeurs du milieu.',
          right: medianRight(more),
          wrong: 'Avec un effectif pair, la médiane est entre les deux valeurs du milieu.',
          lines: medianLines(more),
          result: d(median(more)),
          seconds: 120,
          points: ['P2'],
        }),
      ],
    };
  },
};

export default {
  levels: {
    1: [etendue, moyenne],
    2: [milieu, partage],
    3: [pair, borne],
    4: [tableau, manquante],
    5: [comparer, etude],
  },
};
