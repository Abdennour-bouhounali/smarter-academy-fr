/**
 * THE EXERCISE FAMILIES of lesson `histogramme` — compiled into the 50 sheets of `content/practice/3e/histogramme/`
 * by `npm run lesson:build -- histogramme --only bank`. Every answer is COMPUTED from the case. An histogram is given
 * by the table of its bars (one column per class). Everyday situations with no money: journeys, sizes, a cross,
 * hours of sleep — none of the lesson's game (the stands of the school fair).
 */
const INT = 'Un nombre entier';
/** A number written in a formula: a decimal comma. */
const d = (v) => String(v).replace('.', '{,}');
const sum = (s) => s.reduce((t, v) => t + v, 0);
const plus = (s) => s.join(' + ');
const list = (s) => s.map((v) => `$${d(v)}$`).join(' ; ');
/** A class as it is written: [10 ; 15[. */
const cls = (a, b) => `$[${a}\\,;${b}[$`;
const boundsOf = (start, step, n) => Array.from({ length: n + 1 }, (_, i) => start + i * step);
const classOf = (start, step, v) => Math.floor((v - start) / step);
const countsOf = (start, step, n, values) => {
  const c = Array(n).fill(0);
  for (const v of values) c[classOf(start, step, v)] += 1;
  return c;
};
/** The table of an histogram: one column per bar. `hole`: the bar whose height is hidden. */
const table = (start, step, counts, hole = -1) => {
  const b = boundsOf(start, step, counts.length);
  const heads = counts.map((_, i) => `[${b[i]}\\,;${b[i + 1]}[`).join(' & ');
  const cells = counts.map((c, i) => (i === hole ? '?' : c)).join(' & ');
  return `$\\begin{array}{|l|${counts.map(() => 'c').join('|')}|}\\hline \\text{Classe} & ${heads} \\\\ \\hline \\text{Effectif} & ${cells} \\\\ \\hline \\end{array}$`;
};
const given = (text, unit, start, step, counts, hole) =>
  `${text} sont représentées par un histogramme. Ses classes, en ${unit}, et les hauteurs de ses barres : ${table(start, step, counts, hole)}`;
const q = (o) => ({ type: 'rational', format: INT, seconds: 60, ...o });
const totalQ = (counts, more = {}) =>
  q({
    ask: 'Quel est l’effectif total de la série ?',
    answer: sum(counts),
    look: 'Chaque valeur est comptée dans une barre, et une seule.',
    direction: 'Additionne les hauteurs de toutes les barres.',
    right: `$${plus(counts)} = ${sum(counts)}$.`,
    wrong: 'Ce sont les effectifs qu’on additionne, pas les bornes des classes.',
    lines: [`$${plus(counts)} = ${sum(counts)}$`],
    result: String(sum(counts)),
    ...more,
  });
const percentQ = (have, total, what, more = {}) =>
  q({
    ask: `Quelle est la fréquence, en pourcentage, ${what} ?`,
    answer: (100 * have) / total,
    look: 'Une fréquence compare l’effectif du groupe à l’effectif total.',
    direction: `Calcule $${have} \\div ${total}$, puis écris le résultat en pourcentage.`,
    right: `$\\dfrac{${have}}{${total}} = ${d(have / total)}$, soit $${(100 * have) / total}\\,\\%$.`,
    wrong: 'L’effectif du groupe n’est pas sa fréquence : il faut le diviser par l’effectif total.',
    lines: [`$\\dfrac{${have}}{${total}} = ${d(have / total)}$`, `fréquence : $${(100 * have) / total}\\,\\%$`],
    result: `${(100 * have) / total}\\,\\%`,
    seconds: 90,
    ...more,
  });

/** L1 — a value, classes: the class that holds it; then a value that is a bound. */
const classe = {
  title: 'La classe d’une valeur',
  tags: ['classe', 'histogramme'],
  point: 'P1',
  points: '02',
  minutes: 3,
  cases: [
    ['Des longueurs de saut, en cm', 300, 20, 352, 380],
    ['Des durées de trajet, en min', 0, 10, 34, 20],
    ['Des tailles, en cm', 140, 5, 152, 165],
    ['Des masses de colis, en kg', 0, 2, 7, 4],
    ['Des températures, en °C', 10, 5, 23, 30],
  ],
  build: ([text, start, step, v, bound]) => {
    const left = start + classOf(start, step, v) * step;
    return {
      statement: `${text}, sont regroupées en classes d’amplitude $${step}$ à partir de $${start}$ : ${cls(start, start + step)}, ${cls(start + step, start + 2 * step)}, et ainsi de suite.`,
      questions: [
        q({
          ask: `Quelle est la borne de gauche de la classe qui contient la valeur $${v}$ ?`,
          answer: left,
          look: 'Les bornes des classes avancent de la même amplitude.',
          direction: `Cherche les deux bornes qui se suivent et qui encadrent $${v}$.`,
          right: `$${left} \\leqslant ${v} < ${left + step}$ : la valeur est dans la classe ${cls(left, left + step)}.`,
          wrong: 'La valeur doit être au moins égale à la borne de gauche et plus petite que la borne de droite.',
          lines: [`$${left} \\leqslant ${v} < ${left + step}$`, `classe ${cls(left, left + step)}`],
          result: String(left),
        }),
        q({
          ask: `Et la borne de gauche de la classe qui contient la valeur $${bound}$ ?`,
          answer: bound,
          look: 'Cette valeur est une borne : elle n’appartient qu’à une seule classe.',
          direction: 'La borne de gauche est dans la classe ; la borne de droite n’y est pas.',
          right: `$${bound}$ ouvre la classe ${cls(bound, bound + step)} : c’est là qu’on la range.`,
          wrong: 'Le crochet tourné vers l’extérieur, à droite, exclut la borne de droite.',
          lines: [`$${bound} \\leqslant ${bound} < ${bound + step}$`, `classe ${cls(bound, bound + step)}`],
          result: String(bound),
        }),
      ],
    };
  },
};

/** L1 — the bars of an histogram: the count of a class, the total count. */
const barre = {
  title: 'Lire les barres',
  tags: ['histogramme', 'effectif'],
  point: 'P1',
  points: '02',
  minutes: 3,
  cases: [
    ['Les longueurs des lancers d’une matinée', 'm', 0, 5, [2, 5, 7, 4, 2], 2],
    ['Les durées des trajets des élèves d’une classe', 'min', 0, 10, [6, 9, 7, 3], 1],
    ['Les tailles des membres d’un club', 'cm', 140, 10, [3, 8, 9, 4], 2],
    ['Les masses des sacs de sport d’un club', 'kg', 2, 2, [4, 11, 8, 2], 1],
    ['Les durées d’un cross', 'min', 10, 2, [4, 10, 14, 8, 4], 3],
  ],
  build: ([text, unit, start, step, counts, k]) => {
    const b = boundsOf(start, step, counts.length);
    return {
      statement: given(text, unit, start, step, counts),
      questions: [
        q({
          ask: `Quel est l’effectif de la classe ${cls(b[k], b[k + 1])} ?`,
          answer: counts[k],
          look: 'L’effectif d’une classe se lit à la hauteur de sa barre.',
          direction: 'Repère la colonne de cette classe.',
          right: `La barre de la classe ${cls(b[k], b[k + 1])} a pour hauteur $${counts[k]}$.`,
          wrong: 'Vérifie les bornes de la classe : tu as lu une autre barre.',
          lines: [`classe ${cls(b[k], b[k + 1])} : effectif $${counts[k]}$`],
          result: String(counts[k]),
          seconds: 30,
        }),
        totalQ(counts),
      ],
    };
  },
};

/** L2 — the tallest bar: its count, its class. */
const sommet = {
  title: 'La plus haute barre',
  tags: ['histogramme', 'interpréter'],
  point: 'P1',
  points: '02',
  minutes: 4,
  cases: [
    ['Les notes d’un contrôle', 'points', 0, 5, [2, 6, 12, 5]],
    ['Les âges des membres d’un club de randonnée', 'années', 10, 10, [5, 8, 3, 9, 4]],
    ['Les distances entre le domicile et le collège', 'km', 0, 2, [9, 7, 5, 3]],
    ['Les durées de sommeil d’un groupe d’élèves', 'h', 5, 1, [1, 4, 8, 10, 2]],
    ['Les longueurs des sauts d’un concours', 'cm', 300, 20, [3, 7, 6, 4]],
  ],
  build: ([text, unit, start, step, counts]) => {
    const b = boundsOf(start, step, counts.length);
    const top = Math.max(...counts);
    const k = counts.indexOf(top);
    return {
      statement: given(text, unit, start, step, counts),
      questions: [
        q({
          ask: 'Quel est le plus grand effectif ?',
          answer: top,
          look: 'Le plus grand effectif est la hauteur de la plus haute barre.',
          direction: 'Compare les hauteurs des barres.',
          right: `La plus haute barre a pour hauteur $${top}$.`,
          wrong: 'Tu as peut-être lu une borne : l’effectif est sur la ligne du bas.',
          lines: [`plus grand effectif : $${top}$`],
          result: String(top),
          seconds: 30,
        }),
        q({
          ask: 'Quelle est la borne de gauche de la classe qui a cet effectif ?',
          answer: b[k],
          look: 'La classe se lit au-dessus de l’effectif, dans la même colonne.',
          direction: `Cherche la colonne dont l’effectif est $${top}$.`,
          right: `C’est la classe ${cls(b[k], b[k + 1])} : les valeurs y sont les plus nombreuses.`,
          wrong: 'Reste dans la colonne du plus grand effectif.',
          lines: [`classe ${cls(b[k], b[k + 1])}`],
          result: String(b[k]),
        }),
      ],
    };
  },
};

/** L2 — eight values: the counts of the first two classes. */
const ranger = {
  title: 'Ranger des valeurs en classes',
  tags: ['classe', 'effectif'],
  point: 'P2',
  points: '02',
  minutes: 4,
  cases: [
    ['Les durées, en s, de huit tours de piste', 10, 5, [12, 17, 15, 21, 11, 19, 24, 16]],
    ['Les longueurs, en m, de huit sauts en longueur', 0, 5, [7, 3, 10, 12, 5, 8, 4, 14]],
    ['Les tailles, en cm, de huit plants', 0, 10, [8, 21, 14, 20, 5, 17, 29, 10]],
    ['Les durées, en min, de huit appels', 0, 2, [1, 4, 3, 2, 5, 1, 6, 3]],
    ['Les masses, en kg, de huit colis', 0, 5, [6, 2, 11, 5, 9, 13, 4, 10]],
  ],
  build: ([text, start, step, values]) => {
    const b = boundsOf(start, step, 2);
    const inside = (k) => values.filter((v) => classOf(start, step, v) === k);
    const ask = (k) =>
      q({
        ask: `Quel est l’effectif de la classe ${cls(b[k], b[k + 1])} ?`,
        answer: inside(k).length,
        look: `Une valeur est dans cette classe si elle est au moins égale à $${b[k]}$ et plus petite que $${b[k + 1]}$.`,
        direction: 'Parcours la liste et coche les valeurs de la classe.',
        right: `Les valeurs de la classe : ${list(inside(k))}. Son effectif est $${inside(k).length}$.`,
        wrong: `Attention aux bornes : $${b[k]}$ est dans la classe, $${b[k + 1]}$ n’y est pas.`,
        lines: [`valeurs : ${list(inside(k))}`, `effectif : $${inside(k).length}$`],
        result: String(inside(k).length),
        seconds: 90,
      });
    return {
      statement: `${text} : ${list(values)}. On les regroupe en classes d’amplitude $${step}$ à partir de $${start}$.`,
      questions: [ask(0), ask(1)],
    };
  },
};

/** L3 — ten values, three classes: the heights of the three bars. */
const hauteurs = {
  title: 'Les hauteurs des barres',
  tags: ['histogramme', 'tracer'],
  point: 'P2',
  points: '03',
  minutes: 6,
  cases: [
    ['Les durées, en min, de dix trajets', 0, 10, [12, 25, 8, 20, 17, 10, 29, 4, 22, 26]],
    ['Les tailles, en cm, de dix semis', 0, 5, [3, 7, 12, 5, 9, 14, 2, 10, 6, 8]],
    ['Les notes, sur $30$, de dix copies', 0, 10, [14, 9, 22, 10, 18, 27, 20, 6, 15, 11]],
    ['Les âges, en années, de dix visiteurs', 10, 10, [12, 34, 20, 18, 27, 30, 15, 22, 39, 25]],
    ['Les masses, en g, de dix lettres', 20, 20, [35, 60, 44, 22, 75, 40, 52, 66, 31, 79]],
  ],
  build: ([text, start, step, values]) => {
    const b = boundsOf(start, step, 3);
    const counts = countsOf(start, step, 3, values);
    const inside = (k) => values.filter((v) => classOf(start, step, v) === k);
    const ask = (k) =>
      q({
        ask: `Quelle est la hauteur de la barre de la classe ${cls(b[k], b[k + 1])} ?`,
        answer: counts[k],
        look: 'La hauteur d’une barre est le nombre de valeurs de sa classe.',
        direction: `Compte les valeurs au moins égales à $${b[k]}$ et plus petites que $${b[k + 1]}$.`,
        right: `Les valeurs de la classe : ${list(inside(k))}. La barre a pour hauteur $${counts[k]}$.`,
        wrong: `Une valeur égale à une borne appartient à la classe qu’elle ouvre.`,
        lines: [`valeurs : ${list(inside(k))}`, `hauteur : $${counts[k]}$`],
        result: String(counts[k]),
        seconds: 90,
      });
    return {
      statement: `${text} : ${list(values)}. On trace leur histogramme avec trois classes d’amplitude $${step}$ : ${cls(b[0], b[1])}, ${cls(b[1], b[2])} et ${cls(b[2], b[3])}.`,
      questions: [ask(0), ask(1), ask(2)],
    };
  },
};

/** L3 — « at least », « less than »: two groups that share the series. */
const aumoins = {
  title: 'Au moins, moins de',
  tags: ['histogramme', 'effectif d’un groupe'],
  point: 'P3',
  points: '02',
  minutes: 5,
  cases: [
    ['Les longueurs des lancers d’un tournoi', 'm', 0, 5, [3, 6, 8, 5, 3], 2],
    ['Les durées des trajets des élèves d’une classe', 'min', 0, 10, [4, 9, 8, 3, 1], 2],
    ['Les tailles des joueurs d’un club', 'cm', 150, 10, [2, 7, 9, 6], 2],
    ['Les durées d’une course d’orientation', 'min', 20, 10, [5, 12, 9, 4], 1],
    ['Les masses des courges d’un potager', 'kg', 0, 2, [3, 8, 6, 3], 3],
  ],
  build: ([text, unit, start, step, counts, i]) => {
    const cut = start + i * step;
    const high = counts.slice(i);
    const low = counts.slice(0, i);
    return {
      statement: given(text, unit, start, step, counts),
      questions: [
        q({
          ask: `Combien de valeurs sont d’au moins $${cut}$ ${unit} ?`,
          answer: sum(high),
          look: `« Au moins $${cut}$ » : la valeur $${cut}$ compte aussi.`,
          direction: `Additionne les effectifs des classes à partir de celle qui commence à $${cut}$.`,
          right: `$${high.length > 1 ? `${plus(high)} = ` : ''}${sum(high)}$ valeurs sont d’au moins $${cut}$ ${unit}.`,
          wrong: `La classe qui commence à $${cut}$ fait partie du groupe.`,
          lines: [`$${high.length > 1 ? `${plus(high)} = ` : ''}${sum(high)}$`],
          result: String(sum(high)),
        }),
        q({
          ask: `Combien de valeurs sont de moins de $${cut}$ ${unit} ?`,
          answer: sum(low),
          look: 'Ce sont toutes les autres valeurs de la série.',
          direction: `Additionne les effectifs des classes qui s’arrêtent avant $${cut}$.`,
          right: `$${low.length > 1 ? `${plus(low)} = ` : ''}${sum(low)}$ valeurs sont de moins de $${cut}$ ${unit}.`,
          wrong: `La classe qui commence à $${cut}$ ne fait pas partie de ce groupe.`,
          lines: [`$${low.length > 1 ? `${plus(low)} = ` : ''}${sum(low)}$`],
          result: String(sum(low)),
        }),
      ],
    };
  },
};

/** L4 — between two values: the total, the count of the group, its frequency. */
const entre = {
  title: 'Entre deux valeurs',
  tags: ['histogramme', 'fréquence'],
  point: 'P3',
  points: '03',
  minutes: 6,
  cases: [
    ['Les longueurs des lancers d’une matinée', 'm', 0, 5, [2, 5, 7, 4, 2], 1, 2],
    ['Les durées des trajets des élèves d’une classe', 'min', 0, 10, [4, 9, 8, 3, 1], 1, 2],
    ['Les tailles des élèves d’une classe', 'cm', 140, 10, [2, 9, 7, 5, 2], 1, 2],
    ['Les durées d’un cross', 'min', 10, 2, [4, 10, 14, 8, 4], 2, 3],
    ['Les durées de sommeil d’un groupe d’élèves', 'h', 5, 1, [1, 4, 8, 5, 2], 2, 3],
  ],
  build: ([text, unit, start, step, counts, lo, hi]) => {
    const b = boundsOf(start, step, counts.length);
    const part = counts.slice(lo, hi + 1);
    const what = `d’au moins $${b[lo]}$ ${unit} et de moins de $${b[hi + 1]}$ ${unit}`;
    return {
      statement: given(text, unit, start, step, counts),
      questions: [
        totalQ(counts, { points: ['P1'] }),
        q({
          ask: `Combien de valeurs sont ${what} ?`,
          answer: sum(part),
          look: 'Le groupe réunit des classes qui se suivent.',
          direction: `Additionne les effectifs des classes de $${b[lo]}$ à $${b[hi + 1]}$.`,
          right: `$${plus(part)} = ${sum(part)}$.`,
          wrong: `La classe qui commence à $${b[hi + 1]}$ ne fait pas partie du groupe.`,
          lines: [`$${plus(part)} = ${sum(part)}$`],
          result: String(sum(part)),
        }),
        percentQ(sum(part), sum(counts), 'de ce groupe de valeurs'),
      ],
    };
  },
};

/** L4 — three values join the series: the new heights, the new total. */
const ajout = {
  title: 'De nouvelles valeurs',
  tags: ['histogramme', 'tracer'],
  point: 'P2',
  points: '03',
  minutes: 6,
  cases: [
    ['Les durées d’un cross', 'min', 10, 2, [4, 10, 14, 8, 4], [13.5, 16, 17.2]],
    ['Les longueurs des lancers d’une matinée', 'm', 0, 5, [2, 5, 7, 4, 2], [10, 9.5, 21]],
    ['Les tailles des membres d’un club', 'cm', 140, 10, [3, 8, 9, 4], [150, 149, 163]],
    ['Les durées des trajets des élèves d’une classe', 'min', 0, 10, [6, 9, 7, 3], [20, 19, 35]],
    ['Les masses des sacs de sport d’un club', 'kg', 2, 2, [4, 11, 8, 2], [6, 5.5, 3]],
  ],
  build: ([text, unit, start, step, counts, news]) => {
    const b = boundsOf(start, step, counts.length);
    const next = [...counts];
    for (const v of news) next[classOf(start, step, v)] += 1;
    const touched = [...new Set(news.map((v) => classOf(start, step, v)))].slice(0, 2);
    const ask = (k) => {
      const mine = news.filter((v) => classOf(start, step, v) === k);
      return q({
        ask: `Quelle est la nouvelle hauteur de la barre de la classe ${cls(b[k], b[k + 1])} ?`,
        answer: next[k],
        look: 'Chaque nouvelle valeur ajoute $1$ à la barre de sa classe.',
        direction: `Cherche les nouvelles valeurs au moins égales à $${b[k]}$ et plus petites que $${b[k + 1]}$.`,
        right: `${mine.length > 1 ? 'Les valeurs' : 'La valeur'} ${list(mine)} ${mine.length > 1 ? 'entrent' : 'entre'} dans cette classe : $${counts[k]} + ${mine.length} = ${next[k]}$.`,
        wrong: 'Une valeur égale à une borne appartient à la classe qu’elle ouvre.',
        lines: [`nouvelles valeurs de la classe : ${list(mine)}`, `$${counts[k]} + ${mine.length} = ${next[k]}$`],
        result: String(next[k]),
        seconds: 90,
      });
    };
    return {
      statement: `${given(text, unit, start, step, counts)} On ajoute trois valeurs à la série : ${list(news)}.`,
      questions: [
        ask(touched[0]),
        ask(touched[1]),
        q({
          ask: 'Quel est le nouvel effectif total ?',
          answer: sum(next),
          look: 'La série compte trois valeurs de plus.',
          direction: `L’effectif total était $${sum(counts)}$.`,
          right: `$${sum(counts)} + 3 = ${sum(next)}$.`,
          wrong: 'Chaque nouvelle valeur est comptée une seule fois.',
          lines: [`$${plus(counts)} = ${sum(counts)}$`, `$${sum(counts)} + 3 = ${sum(next)}$`],
          result: String(sum(next)),
          points: ['P1'],
        }),
      ],
    };
  },
};

/** L5 — « less than »: the total, the count of the group, its frequency. */
const frequence = {
  title: 'La fréquence d’un groupe',
  tags: ['histogramme', 'fréquence'],
  point: 'P3',
  points: '03',
  minutes: 7,
  cases: [
    ['Les longueurs des lancers d’un tournoi', 'm', 0, 5, [3, 6, 8, 5, 3], 2],
    ['Les durées de sommeil d’un groupe d’élèves', 'h', 5, 1, [1, 4, 8, 5, 2], 2],
    ['Les durées d’une randonnée chronométrée', 'min', 30, 10, [6, 12, 9, 10, 3], 1],
    ['Les tailles des élèves de deux classes', 'cm', 140, 10, [6, 14, 16, 10, 4], 2],
    ['Les masses des courges d’un potager', 'kg', 0, 2, [2, 3, 4, 1], 2],
  ],
  build: ([text, unit, start, step, counts, i]) => {
    const cut = start + i * step;
    const low = counts.slice(0, i);
    return {
      statement: given(text, unit, start, step, counts),
      questions: [
        totalQ(counts, { points: ['P1'] }),
        q({
          ask: `Combien de valeurs sont de moins de $${cut}$ ${unit} ?`,
          answer: sum(low),
          look: `« Moins de $${cut}$ » : la valeur $${cut}$ ne compte pas.`,
          direction: `Additionne les effectifs des classes qui s’arrêtent avant $${cut}$.`,
          right: `$${low.length > 1 ? `${plus(low)} = ` : ''}${sum(low)}$ valeurs sont de moins de $${cut}$ ${unit}.`,
          wrong: `La classe qui commence à $${cut}$ ne fait pas partie du groupe.`,
          lines: [`$${low.length > 1 ? `${plus(low)} = ` : ''}${sum(low)}$`],
          result: String(sum(low)),
        }),
        percentQ(sum(low), sum(counts), `des valeurs de moins de $${cut}$ ${unit}`),
      ],
    };
  },
};

/** L5 — a hidden bar and the total: the missing count, a group, its frequency. */
const etude = {
  title: 'Une barre cachée',
  tags: ['histogramme', 'effectif total', 'fréquence'],
  point: 'P3',
  points: '04',
  minutes: 8,
  cases: [
    ['Les durées d’un cross', 'min', 10, 2, [4, 10, 14, 8, 4], 2, 3],
    ['Les longueurs des lancers d’une matinée', 'm', 0, 5, [2, 5, 7, 4, 2], 1, 2],
    ['Les durées des trajets des élèves d’une classe', 'min', 0, 10, [3, 8, 9, 4, 1], 3, 3],
    ['Les tailles des élèves de deux classes', 'cm', 140, 10, [8, 14, 16, 8, 4], 0, 3],
    ['Les masses des courges d’un potager', 'kg', 0, 2, [1, 3, 4, 2], 2, 1],
  ],
  build: ([text, unit, start, step, counts, hole, i]) => {
    const b = boundsOf(start, step, counts.length);
    const total = sum(counts);
    const others = counts.filter((_, k) => k !== hole);
    const cut = b[i];
    const high = counts.slice(i);
    return {
      statement: `${given(text, unit, start, step, counts, hole)} Une hauteur est cachée. La série compte $${total}$ valeurs.`,
      questions: [
        q({
          ask: `Quel est l’effectif de la classe ${cls(b[hole], b[hole + 1])} ?`,
          answer: counts[hole],
          look: 'La somme des hauteurs de toutes les barres est l’effectif total.',
          direction: 'Additionne les hauteurs connues, puis retire cette somme à l’effectif total.',
          right: `$${plus(others)} = ${sum(others)}$ et $${total} - ${sum(others)} = ${counts[hole]}$.`,
          wrong: 'La barre cachée complète les autres jusqu’à l’effectif total.',
          lines: [`$${plus(others)} = ${sum(others)}$`, `$${total} - ${sum(others)} = ${counts[hole]}$`],
          result: String(counts[hole]),
          seconds: 90,
          points: ['P1'],
        }),
        q({
          ask: `Combien de valeurs sont d’au moins $${cut}$ ${unit} ?`,
          answer: sum(high),
          look: `« Au moins $${cut}$ » : la valeur $${cut}$ compte aussi.`,
          direction: `Additionne les effectifs des classes à partir de celle qui commence à $${cut}$.`,
          right: `$${high.length > 1 ? `${plus(high)} = ` : ''}${sum(high)}$ valeurs sont d’au moins $${cut}$ ${unit}.`,
          wrong: `La classe qui commence à $${cut}$ fait partie du groupe.`,
          lines: [`$${high.length > 1 ? `${plus(high)} = ` : ''}${sum(high)}$`],
          result: String(sum(high)),
        }),
        percentQ(sum(high), total, `des valeurs d’au moins $${cut}$ ${unit}`),
      ],
    };
  },
};

export default {
  levels: {
    1: [classe, barre],
    2: [sommet, ranger],
    3: [hauteurs, aumoins],
    4: [entre, ajout],
    5: [frequence, etude],
  },
};
