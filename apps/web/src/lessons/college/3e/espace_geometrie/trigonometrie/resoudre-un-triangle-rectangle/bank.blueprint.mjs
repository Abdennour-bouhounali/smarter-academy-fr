/**
 * THE EXERCISE FAMILIES of lesson `resoudre-un-triangle-rectangle` — compiled into the 50 sheets of
 * `content/practice/3e/resoudre-un-triangle-rectangle/` by
 * `npm run lesson:build -- resoudre-un-triangle-rectangle --only bank`.
 * Every answer is COMPUTED from the case: the tool two data and a question call for, a third side by Pythagoras, a
 * length by a line, an angle by its arc, the other acute angle by 90° −, a common side carried from one right triangle
 * to the next (a case whose value sits too near a half is refused, and a two-step case whose rounded first result
 * would change the second is refused too). Everyday situations — a ladder, a kite, a pole and its cables, a
 * lighthouse, an antenna, a field — none of the lesson's game (the treetop park and its mast).
 */
const INT = 'Un nombre entier';
const DEC1 = 'Un nombre décimal, arrondi au dixième';
const DEG = 'Un nombre entier de degrés';
const MET = 'Un nombre entier de mètres';
const CODE = 'Un nombre : 1, 2, 3 ou 4';
const deg = (r) => (r * 180) / Math.PI;
const rad = (a) => (a * Math.PI) / 180;
const FN = { cos: Math.cos, sin: Math.sin, tan: Math.tan };
const ARC = { cos: Math.acos, sin: Math.asin, tan: Math.atan };
const WORD = { cos: 'le cosinus', sin: 'le sinus', tan: 'la tangente' };
const CODES = { cos: 1, sin: 2, tan: 3 };
const PICK = 'Écris $1$ pour le cosinus, $2$ pour le sinus, $3$ pour la tangente, $4$ pour le théorème de Pythagore.';
/** The two roles a line divides: [top, bottom]. */
const PARTS = { cos: ['adj', 'hyp'], sin: ['opp', 'hyp'], tan: ['opp', 'adj'] };
const ROLE = { hyp: 'l’hypoténuse', adj: 'le côté adjacent', opp: 'le côté opposé' };
/** A decimal in a formula. */
const d = (v) => String(v).replace('.', '{,}');
/** A value rounded to `n` decimals — refused when the rounding would be doubtful. */
const rounded = (v, n) => {
  const s = v * 10 ** n;
  if (Math.abs(s - Math.floor(s) - 0.5) < 0.04) throw new Error(`bank: ${v} is too near a half (${n} decimal)`);
  return Math.round(s) / 10 ** n;
};
/** A second result that must not depend on whether the first one was rounded. */
const steady = (exact, fromRounded, n) => {
  const value = rounded(exact, n);
  if (Math.round(fromRounded * 10 ** n) / 10 ** n !== value)
    throw new Error(`bank: ${exact} changes when the first result is rounded (${fromRounded})`);
  return value;
};
const q = (o) => ({ type: 'rational', format: INT, seconds: 60, ...o });
/** The line that holds two roles. */
const lineOf = (a, b) => Object.keys(PARTS).find((k) => PARTS[k].includes(a) && PARTS[k].includes(b));

/** A right triangle named by its three vertices: R the right angle, X the angle in play, Y the third one. */
const seg = (p, s) => [p, s].sort().join('');
const sides = (R, X, Y) => ({ hyp: seg(X, Y), adj: seg(X, R), opp: seg(R, Y) });
const angleName = (R, X, Y) => `\\widehat{${R}${X}${Y}}`;
const triName = (R, X, Y) => [R, X, Y].sort().join('');
const OTHER = { hyp: ['adj', 'opp'], adj: ['opp', 'hyp'], opp: ['adj', 'hyp'] };

/** The question « which tool »: 1 the cosine, 2 the sine, 3 the tangent, 4 Pythagoras. */
const toolQ = (ask, code, said) =>
  q({
    ask: `${ask} ${PICK}`,
    answer: code,
    result: `${code} (${code === 4 ? 'le théorème de Pythagore' : WORD[Object.keys(CODES)[code - 1]]})`,
    format: CODE,
    seconds: 60,
    ...said,
  });
/** What a tool question says when its answer is Pythagoras. */
const PYTHAGORE = {
  look: 'Fais la liste de ce qui est connu et de ce qui est cherché : y a-t-il un angle dans cette liste ?',
  direction: 'Trois longueurs sont en jeu, et aucun angle aigu : un seul outil relie trois longueurs.',
  right: 'Deux longueurs connues, la troisième cherchée : c’est le théorème de Pythagore.',
  wrong: 'Un quotient a besoin d’un angle aigu, connu ou cherché. Ici, il n’y en a aucun en jeu.',
  lines: ['connues : deux longueurs', 'cherchée : la troisième longueur', 'outil : le théorème de Pythagore'],
};
/** What a tool question says when its answer is a line: the two roles in play, named for the angle. */
const lineSaid = (a, b, names) => {
  const line = lineOf(a, b);
  return {
    look: 'Un angle aigu est en jeu : donne un rôle, pour cet angle, aux deux côtés en jeu.',
    direction: `${names[a]} est ${ROLE[a]} ; ${names[b]} est ${ROLE[b]}. Un seul des trois quotients compare ces deux côtés.`,
    right: `Sont en jeu ${ROLE[a]} et ${ROLE[b]} : ce sont les deux côtés ${line === 'tan' ? 'de la tangente' : line === 'cos' ? 'du cosinus' : 'du sinus'}.`,
    wrong: 'Le bon quotient contient les deux côtés en jeu : celui qui est connu et celui qui est cherché ou connu.',
    lines: [`${names[a]} : ${ROLE[a]}`, `${names[b]} : ${ROLE[b]}`, `outil : ${WORD[line]}`],
  };
};

/** A length by Pythagoras: `legs` [a, b] gives the hypotenuse, `hyp` and `leg` give the other leg. */
const pythQ = (ask, name, { legs, hyp, leg }, digits, unit, more = {}) => {
  const exact = legs ? Math.hypot(...legs) : Math.sqrt(hyp * hyp - leg * leg);
  const value = rounded(exact, digits);
  const square = legs ? `${d(legs[0])}^2 + ${d(legs[1])}^2` : `${d(hyp)}^2 - ${d(leg)}^2`;
  const sum = legs ? legs[0] ** 2 + legs[1] ** 2 : hyp ** 2 - leg ** 2;
  const sign = Number.isInteger(exact) ? '=' : '\\approx';
  return q({
    ask,
    answer: value,
    result: `${d(value)} ${unit}`,
    format: digits ? DEC1 : INT,
    look: legs
      ? 'On cherche l’hypoténuse : son carré est la somme des carrés des deux autres côtés.'
      : 'On cherche un côté de l’angle droit : son carré est une différence de carrés.',
    direction: legs
      ? 'Ajoute les carrés des deux côtés de l’angle droit, puis prends la racine carrée.'
      : 'Retire du carré de l’hypoténuse le carré du côté connu, puis prends la racine carrée.',
    right: `$${name}^2 = ${square} = ${d(sum)}$, donc $${name} = \\sqrt{${d(sum)}} ${sign} ${d(value)}$ ${unit}.`,
    wrong: legs
      ? 'On ajoute les carrés, pas les longueurs ; et l’on n’oublie pas la racine carrée à la fin.'
      : 'Pour un côté de l’angle droit, on soustrait : l’hypoténuse reste le plus long côté.',
    lines: [`$${name}^2 = ${square} = ${d(sum)}$`, `$${name} ${sign} ${d(value)}$ ${unit}`],
    seconds: 90,
    ...more,
  });
};

/**
 * A length by a line: the side `want` from the side `have` (length `len`) and the angle `a` (degrees).
 * `names`: { hyp, adj, opp } as the statement calls them, `name` the side asked in a formula, `angle` in a formula.
 */
const lengthQ = (ask, { want, have, len, a }, digits, unit, names, more = {}) => {
  const line = lineOf(want, have);
  const [top] = PARTS[line];
  const times = want === top;
  const exact = times ? len * FN[line](rad(a)) : len / FN[line](rad(a));
  const value = more.value ?? rounded(exact, digits);
  const calc = `${d(len)} ${times ? '\\times' : '\\div'} \\${line} ${a}^\\circ`;
  const { lenTex, ...rest } = more;
  delete rest.value;
  const shown = lenTex ? `${lenTex} ${times ? '\\times' : '\\div'} \\${line} ${a}^\\circ` : calc;
  return q({
    ask,
    answer: value,
    result: `${d(value)} ${unit}`,
    format: digits ? DEC1 : MET,
    look: `Pour l’angle de $${a}^\\circ$, ${names[want]} est ${ROLE[want]} et ${names[have]} est ${ROLE[have]}.`,
    direction: `Écris ${WORD[line]} de l’angle avec ces deux côtés, puis isole la longueur cherchée : ${times ? 'elle est en haut du quotient, on multiplie' : 'elle est en bas du quotient, on divise'}.`,
    right: `$\\${line} ${a}^\\circ = \\dfrac{${names.tex[PARTS[line][0]]}}{${names.tex[PARTS[line][1]]}}$, donc $${names.tex[want]} = ${shown} \\approx ${d(value)}$ ${unit}.`,
    wrong:
      'Vérifie le quotient choisi, puis l’opération : on multiplie quand la longueur cherchée est en haut du quotient, on divise quand elle est en bas. La calculatrice doit être en degrés.',
    lines: [
      `$\\${line} ${a}^\\circ = \\dfrac{${names.tex[PARTS[line][0]]}}{${names.tex[PARTS[line][1]]}}$`,
      `$${names.tex[want]} = ${shown} \\approx ${d(value)}$ ${unit}`,
    ],
    seconds: 120,
    ...rest,
  });
};

/** An angle by its arc, to the degree: the two known sides { role: length }. */
const angleQ = (ask, known, names, more = {}) => {
  const [a, b] = Object.keys(known);
  const line = lineOf(a, b);
  const [top, bottom] = PARTS[line];
  const value = rounded(deg(ARC[line](known[top] / known[bottom])), 0);
  const quot = `\\${line} ${names.angle} = \\dfrac{${d(known[top])}}{${d(known[bottom])}}`;
  const calc = `${names.angle} = \\arc${line}\\left(\\dfrac{${d(known[top])}}{${d(known[bottom])}}\\right) \\approx ${value}^\\circ`;
  return q({
    ask,
    answer: value,
    result: `$${value}^\\circ$`,
    format: DEG,
    look: `Pour cet angle, ${names[top]} est ${ROLE[top]} et ${names[bottom]} est ${ROLE[bottom]}.`,
    direction: `Écris ${WORD[line]} de l’angle avec les deux longueurs de l’énoncé, puis remonte à l’angle avec la touche arc${line}.`,
    right: `$${quot}$, donc $${calc}$.`,
    wrong:
      'Vérifie les deux côtés du quotient, puis la touche : celle qui part d’un quotient. La calculatrice doit être en degrés.',
    lines: [`$${quot}$`, `$${calc}$`],
    seconds: 120,
    ...more,
  });
};

/** The names of a lettered triangle's sides, in words and in formulas. */
const lettered = (R, X, Y) => {
  const S = sides(R, X, Y);
  return {
    hyp: `$[${S.hyp}]$`,
    adj: `$[${S.adj}]$`,
    opp: `$[${S.opp}]$`,
    tex: S,
    angle: angleName(R, X, Y),
  };
};

/** L1 — no calculator: two data and a question, twice — which tool? */
const outil = {
  title: 'Quel outil pour quelle mesure',
  tags: ['Pythagore', 'cosinus', 'sinus', 'tangente', 'choisir'],
  point: 'P1',
  points: '02',
  minutes: 3,
  cases: [
    ['B', 'A', 'C', { adj: 6, opp: 8 }, 'hyp', 'angle'],
    ['E', 'D', 'F', { angle: 35, hyp: 12 }, 'opp', 'adj'],
    ['H', 'G', 'I', { hyp: 17, adj: 8 }, 'opp', 'angle'],
    ['K', 'L', 'J', { angle: 50, adj: 7 }, 'opp', 'hyp'],
    ['N', 'M', 'P', { opp: 9, hyp: 15 }, 'angle', 'adj'],
  ],
  build: ([R, X, Y, known, ask1, ask2]) => {
    const names = lettered(R, X, Y);
    const S = names.tex;
    const roles = Object.keys(known).filter((k) => k !== 'angle');
    const data = [
      ...(known.angle ? [`$${names.angle} = ${known.angle}^\\circ$`] : []),
      ...roles.map((r) => `$${S[r]} = ${known[r]}$ cm`),
    ];
    const one = (ask, again) => {
      const what = ask === 'angle' ? `la mesure de l’angle $${names.angle}$` : `la longueur $${S[ask]}$`;
      const text = `On cherche ${again ? 'maintenant ' : ''}${what}. Quel outil utilise-t-on ?`;
      if (roles.length === 2 && ask !== 'angle') return toolQ(text, 4, PYTHAGORE);
      const [a, b] = roles.length === 2 ? roles : [roles[0], ask];
      return toolQ(text, CODES[lineOf(a, b)], lineSaid(a, b, names));
    };
    return {
      statement: `Le triangle $${triName(R, X, Y)}$ est rectangle en $${R}$. On connaît ${data.join(' et ')}.`,
      questions: [one(ask1, false), one(ask2, true)],
    };
  },
};

/** L1 — no calculator: a third side by Pythagoras (whole numbers), then the other acute angle. */
const troisieme = {
  title: 'Le troisième côté et l’autre angle',
  tags: ['Pythagore', 'angles aigus', 'résoudre'],
  point: 'P2',
  points: '02',
  minutes: 4,
  cases: [
    ['B', 'A', 'C', 'adj', 6, 'opp', 8],
    ['E', 'D', 'F', 'hyp', 13, 'adj', 5],
    ['H', 'G', 'I', 'opp', 8, 'adj', 15],
    ['K', 'L', 'J', 'hyp', 25, 'opp', 7],
    ['N', 'M', 'P', 'adj', 20, 'opp', 21],
  ],
  build: ([R, X, Y, r1, l1, r2, l2]) => {
    const S = sides(R, X, Y);
    const known = { [r1]: l1, [r2]: l2 };
    const line = lineOf(r1, r2);
    const angle = rounded(deg(ARC[line](known[PARTS[line][0]] / known[PARTS[line][1]])), 0);
    const want = ['hyp', 'adj', 'opp'].find((r) => !(r in known));
    const other = angleName(R, Y, X);
    return {
      statement: `Le triangle $${triName(R, X, Y)}$ est rectangle en $${R}$, avec $${S[r1]} = ${l1}$ cm et $${S[r2]} = ${l2}$ cm. L’angle $${angleName(R, X, Y)}$ mesure environ $${angle}^\\circ$.`,
      questions: [
        pythQ(
          `Calcule la longueur $${S[want]}$, en centimètres.`,
          S[want],
          want === 'hyp' ? { legs: [l1, l2] } : { hyp: known.hyp, leg: known.adj ?? known.opp },
          0,
          'cm',
          { points: ['P1'], seconds: 75 },
        ),
        q({
          ask: `Combien mesure environ l’angle $${other}$, en degrés ?`,
          answer: 90 - angle,
          result: `$${90 - angle}^\\circ$`,
          format: DEG,
          look: 'Dans un triangle rectangle, les deux angles aigus font $90^\\circ$ à eux deux.',
          direction: 'Retire de $90^\\circ$ la mesure de l’angle aigu donné dans l’énoncé.',
          right: `$${other} \\approx 90^\\circ - ${angle}^\\circ = ${90 - angle}^\\circ$.`,
          wrong:
            'Aucune calculatrice ici : l’angle droit prend $90^\\circ$, les deux angles aigus se partagent le reste.',
          lines: [`$${other} \\approx 90^\\circ - ${angle}^\\circ$`, `$${other} \\approx ${90 - angle}^\\circ$`],
          seconds: 45,
        }),
      ],
    };
  },
};

/** L2 — the hypotenuse and an acute angle: the opposite side, then the adjacent side. */
const hypangle = {
  title: 'À partir de l’hypoténuse et d’un angle',
  tags: ['sinus', 'cosinus', 'résoudre', 'calculatrice'],
  point: 'P2',
  points: '03',
  minutes: 5,
  brevet: 2,
  calculator: true,
  cases: [
    ['B', 'A', 'C', 11, 53],
    ['E', 'D', 'F', 14, 36],
    ['H', 'G', 'I', 25, 71],
    ['K', 'L', 'J', 18, 24],
    ['N', 'M', 'P', 16, 33],
  ],
  build: ([R, X, Y, len, a]) => {
    const names = lettered(R, X, Y);
    const S = names.tex;
    return {
      statement: `Le triangle $${triName(R, X, Y)}$ est rectangle en $${R}$, avec $${S.hyp} = ${len}$ cm et $${names.angle} = ${a}^\\circ$.`,
      questions: [
        lengthQ(
          `Calcule la longueur $${S.opp}$, arrondie au dixième de centimètre.`,
          { want: 'opp', have: 'hyp', len, a },
          1,
          'cm',
          names,
        ),
        lengthQ(
          `Calcule la longueur $${S.adj}$, arrondie au dixième de centimètre.`,
          { want: 'adj', have: 'hyp', len, a },
          1,
          'cm',
          names,
        ),
      ],
    };
  },
};

/** L2 — two lengths: the third one to the tenth, then an acute angle to the degree. */
const deuxcotes = {
  title: 'À partir de deux longueurs',
  tags: ['Pythagore', 'angle', 'résoudre', 'calculatrice'],
  point: 'P2',
  points: '03',
  minutes: 6,
  brevet: 2,
  calculator: true,
  cases: [
    ['B', 'A', 'C', 'adj', 7, 'opp', 4],
    ['E', 'D', 'F', 'adj', 5, 'opp', 9],
    ['H', 'G', 'I', 'hyp', 10, 'adj', 4],
    ['K', 'L', 'J', 'adj', 10, 'opp', 3],
    ['N', 'M', 'P', 'hyp', 15, 'adj', 11],
  ],
  build: ([R, X, Y, r1, l1, r2, l2]) => {
    const names = lettered(R, X, Y);
    const S = names.tex;
    const known = { [r1]: l1, [r2]: l2 };
    const want = ['hyp', 'adj', 'opp'].find((r) => !(r in known));
    return {
      statement: `Le triangle $${triName(R, X, Y)}$ est rectangle en $${R}$, avec $${S[r1]} = ${l1}$ cm et $${S[r2]} = ${l2}$ cm.`,
      questions: [
        pythQ(
          `Calcule la longueur $${S[want]}$, arrondie au dixième de centimètre.`,
          S[want],
          want === 'hyp' ? { legs: [l1, l2] } : { hyp: known.hyp, leg: known.adj ?? known.opp },
          1,
          'cm',
          { points: ['P1'] },
        ),
        angleQ(`Calcule la mesure de l’angle $${names.angle}$, arrondie au degré.`, known, names),
      ],
    };
  },
};

/** L3 — a situation in words: the tool, then the measure. */
const situation = {
  title: 'Le bon outil dans une situation',
  tags: ['choisir', 'problème', 'calculatrice'],
  point: 'P1',
  points: '03',
  minutes: 5,
  brevet: 2,
  calculator: true,
  cases: [
    [
      'Une échelle de $6$ m est appuyée contre un mur vertical ; son pied est posé à $2$ m du mur, sur un sol horizontal.',
      'la hauteur atteinte par le haut de l’échelle',
      { pyth: { hyp: 6, leg: 2 }, name: 'h' },
    ],
    [
      'Le fil d’un cerf-volant, bien tendu, mesure $30$ m ; il fait un angle de $55^\\circ$ avec l’horizontale.',
      'la hauteur du cerf-volant au-dessus de la main qui tient le fil',
      { want: 'opp', have: 'hyp', len: 30, a: 55 },
      { opp: 'la hauteur du cerf-volant', hyp: 'le fil', tex: { opp: 'h', hyp: '30', adj: 'd' } },
    ],
    [
      'Une rampe d’accès rectiligne permet de monter de $1{,}2$ m ; elle fait un angle de $8^\\circ$ avec le sol horizontal.',
      'la longueur que la rampe occupe au sol',
      { want: 'adj', have: 'opp', len: 1.2, a: 8 },
      { adj: 'la longueur au sol', opp: 'la hauteur montée', tex: { adj: 'd', opp: '1{,}2', hyp: 'r' } },
    ],
    [
      'Un piquet vertical de $2$ m tient une toile ; une corde bien tendue relie son sommet à un point du sol horizontal situé à $1{,}5$ m de son pied.',
      'la longueur de la corde',
      { pyth: { legs: [2, 1.5] }, name: 'c' },
    ],
    [
      'Un escalier mécanique rectiligne mesure $14$ m ; il fait un angle de $30^\\circ$ avec le sol horizontal.',
      'la longueur que cet escalier occupe au sol',
      { want: 'adj', have: 'hyp', len: 14, a: 30 },
      { adj: 'la longueur au sol', hyp: 'l’escalier', tex: { adj: 'd', hyp: '14', opp: 'h' } },
    ],
  ],
  build: ([text, what, how, names]) => {
    const ask = `On cherche ${what}. Quel outil utilise-t-on ?`;
    const then = `Calcule ${what}, arrondie au dixième de mètre.`;
    return {
      statement: text,
      questions: how.pyth
        ? [toolQ(ask, 4, PYTHAGORE), pythQ(then, how.name, how.pyth, 1, 'm', { points: ['P2'] })]
        : [
            toolQ(ask, CODES[lineOf(how.want, how.have)], lineSaid(how.want, how.have, names)),
            lengthQ(then, how, 1, 'm', names, { points: ['P2'] }),
          ],
    };
  },
};

/** L3 — a side of the right angle and an acute angle: the other side of the right angle, then the hypotenuse. */
const coteangle = {
  title: 'À partir d’un côté et d’un angle',
  tags: ['tangente', 'cosinus', 'sinus', 'résoudre', 'calculatrice'],
  point: 'P2',
  points: '03',
  minutes: 6,
  brevet: 2,
  calculator: true,
  cases: [
    ['B', 'A', 'C', 'adj', 5, 32],
    ['E', 'D', 'F', 'opp', 6, 48],
    ['H', 'G', 'I', 'adj', 9, 61],
    ['K', 'L', 'J', 'opp', 4, 25],
    ['N', 'M', 'P', 'adj', 12, 38],
  ],
  build: ([R, X, Y, have, len, a]) => {
    const names = lettered(R, X, Y);
    const S = names.tex;
    const [leg] = OTHER[have];
    return {
      statement: `Le triangle $${triName(R, X, Y)}$ est rectangle en $${R}$, avec $${S[have]} = ${len}$ cm et $${names.angle} = ${a}^\\circ$.`,
      questions: [
        lengthQ(
          `Calcule la longueur $${S[leg]}$, arrondie au dixième de centimètre.`,
          { want: leg, have, len, a },
          1,
          'cm',
          names,
        ),
        lengthQ(
          `Calcule la longueur $${S.hyp}$, arrondie au dixième de centimètre. Pars des données de l’énoncé.`,
          { want: 'hyp', have, len, a },
          1,
          'cm',
          names,
        ),
      ],
    };
  },
};

/** L4 — a pole and two cables: the pole's height in one triangle, then the second cable in the other. */
const poteau = {
  title: 'Un poteau et deux câbles',
  tags: ['triangles accolés', 'tangente', 'sinus', 'problème'],
  point: 'P3',
  points: '04',
  minutes: 7,
  calculator: true,
  cases: [
    [4, 62, 35],
    [7, 44, 52],
    [8, 39, 47],
    [9, 35, 60],
    [5, 55, 50],
  ],
  build: ([foot, a, b]) => {
    const height = foot * Math.tan(rad(a));
    const h = rounded(height, 1);
    const cable = steady(height / Math.sin(rad(b)), h / Math.sin(rad(b)), 1);
    const first = { adj: '$[AB]$', opp: '$[BC]$', hyp: '$[AC]$', tex: { adj: 'AB', opp: 'BC', hyp: 'AC' } };
    const second = { adj: '$[BD]$', opp: '$[BC]$', hyp: '$[CD]$', tex: { adj: 'BD', opp: 'BC', hyp: 'CD' } };
    return {
      statement: `Un poteau vertical $[BC]$ est planté en $B$ sur un sol horizontal. Un câble $[AC]$ est ancré au sol en $A$, à $${foot}$ m du pied du poteau, et fait avec le sol un angle $\\widehat{BAC} = ${a}^\\circ$. De l’autre côté, un second câble $[DC]$ fait avec le sol un angle $\\widehat{BDC} = ${b}^\\circ$.`,
      questions: [
        lengthQ(
          'Dans le triangle $ABC$, calcule la hauteur $BC$ du poteau, arrondie au dixième de mètre.',
          { want: 'opp', have: 'adj', len: foot, a },
          1,
          'm',
          first,
          { points: ['P2'] },
        ),
        lengthQ(
          'Dans le triangle $BCD$, calcule la longueur $CD$ du second câble, arrondie au dixième de mètre.',
          { want: 'hyp', have: 'opp', len: h, a: b },
          1,
          'm',
          second,
          {
            value: cable,
            lenTex: 'BC',
            look: `Le poteau $[BC]$ appartient aux deux triangles : dans $BCD$, il est le côté opposé à l’angle de $${b}^\\circ$, et $[CD]$ est l’hypoténuse.`,
          },
        ),
      ],
    };
  },
};

/** L4 — a lighthouse and two boats in line: the nearer boat's distance, then the gap between the boats. */
const phare = {
  title: 'Le phare et les deux bateaux',
  tags: ['triangles accolés', 'tangente', 'problème'],
  point: 'P3',
  points: '04',
  minutes: 8,
  calculator: true,
  cases: [
    [30, 27, 13],
    [42, 35, 18],
    [24, 40, 15],
    [36, 28, 20],
    [50, 34, 23],
  ],
  build: ([high, a, b]) => {
    const near = high / Math.tan(rad(a));
    const far = high / Math.tan(rad(b));
    const n = rounded(near, 0);
    const f = rounded(far, 0);
    const gap = steady(far - near, f - n, 0);
    const names = {
      opp: 'le phare',
      adj: 'la distance du bateau au pied du phare',
      tex: { opp: String(high), adj: 'd_1', hyp: 'r' },
    };
    return {
      statement: `Le sommet d’un phare est à $${high}$ m au-dessus de la mer. Deux bateaux sont alignés avec le pied du phare, du même côté. Depuis le premier bateau, on voit le sommet du phare sous un angle de $${a}^\\circ$ avec l’horizontale ; depuis le second, plus éloigné, sous un angle de $${b}^\\circ$.`,
      questions: [
        lengthQ(
          'À quelle distance du pied du phare se trouve le premier bateau ? Arrondis au mètre.',
          { want: 'adj', have: 'opp', len: high, a },
          0,
          'm',
          names,
          { points: ['P2'] },
        ),
        q({
          ask: 'Quelle distance sépare les deux bateaux ? Arrondis au mètre.',
          answer: gap,
          result: `${gap} m`,
          format: MET,
          look: 'Le phare est le côté commun de deux triangles rectangles : un par bateau.',
          direction:
            'Calcule de la même façon la distance du second bateau au pied du phare, puis retire-lui celle du premier.',
          right: `Second bateau : $d_2 = ${high} \\div \\tan ${b}^\\circ \\approx ${f}$ m. Écart : $d_2 - d_1 \\approx ${f} - ${n} = ${gap}$ m.`,
          wrong:
            'Chaque bateau a son triangle rectangle et son angle : calcule les deux distances au pied du phare avant de soustraire.',
          lines: [
            `$d_2 = ${high} \\div \\tan ${b}^\\circ \\approx ${f}$ m`,
            `$d_2 - d_1 \\approx ${f} - ${n} = ${gap}$ m`,
          ],
          seconds: 150,
        }),
      ],
    };
  },
};

/** L5 — an antenna on a roof, seen from one point: the roof's height, then the antenna's. */
const antenne = {
  title: 'L’antenne sur le toit',
  tags: ['triangles accolés', 'tangente', 'problème'],
  point: 'P3',
  points: '05',
  minutes: 8,
  brevet: 2,
  calculator: true,
  cases: [
    [30, 40, 47],
    [25, 52, 58],
    [35, 44, 50],
    [20, 38, 45],
    [20, 29, 37],
  ],
  build: ([away, a, b]) => {
    const roof = away * Math.tan(rad(a));
    const top = away * Math.tan(rad(b));
    const r1 = rounded(roof, 1);
    const t1 = rounded(top, 1);
    const mast = steady(top - roof, t1 - r1, 1);
    const names = {
      opp: 'la hauteur du toit',
      adj: 'la distance au pied de l’immeuble',
      tex: { opp: 'h_1', adj: String(away), hyp: 'r' },
    };
    return {
      statement: `Une antenne verticale est fixée au bord du toit d’un immeuble. Jade se place sur le sol horizontal, à $${away}$ m du pied de l’immeuble. De là, elle voit le bord du toit sous un angle de $${a}^\\circ$ avec le sol, et le sommet de l’antenne sous un angle de $${b}^\\circ$. On néglige la taille de Jade.`,
      questions: [
        lengthQ(
          'Calcule la hauteur du toit, arrondie au dixième de mètre.',
          { want: 'opp', have: 'adj', len: away, a },
          1,
          'm',
          names,
          { points: ['P2'] },
        ),
        q({
          ask: 'Calcule la hauteur de l’antenne, arrondie au dixième de mètre.',
          answer: mast,
          result: `${d(mast)} m`,
          format: DEC1,
          look: 'Le sol est le côté commun de deux triangles rectangles : l’un monte au toit, l’autre au sommet de l’antenne.',
          direction:
            'Calcule de la même façon la hauteur du sommet de l’antenne au-dessus du sol, puis retire-lui la hauteur du toit.',
          right: `Sommet de l’antenne : $h_2 = ${away} \\times \\tan ${b}^\\circ \\approx ${d(t1)}$ m. Antenne : $h_2 - h_1 \\approx ${d(t1)} - ${d(r1)} = ${d(mast)}$ m.`,
          wrong:
            'L’antenne n’a pas de triangle rectangle à elle : sa hauteur est l’écart entre deux hauteurs calculées depuis le sol.',
          lines: [
            `$h_2 = ${away} \\times \\tan ${b}^\\circ \\approx ${d(t1)}$ m`,
            `$h_2 - h_1 \\approx ${d(t1)} - ${d(r1)} = ${d(mast)}$ m`,
          ],
          seconds: 150,
        }),
      ],
    };
  },
};

/** L5 — a field cut by a diagonal in two right triangles: the diagonal by Pythagoras, then a side by the tangent. */
const terrain = {
  title: 'Le terrain en deux parcelles',
  tags: ['triangles accolés', 'Pythagore', 'tangente', 'problème'],
  point: 'P3',
  points: '05',
  minutes: 8,
  brevet: 2,
  calculator: true,
  cases: [
    [60, 80, 35],
    [50, 120, 32],
    [90, 120, 40],
    [80, 150, 22],
    [70, 240, 18],
  ],
  build: ([ab, bc, a]) => {
    const diag = Math.hypot(ab, bc);
    const names = { opp: '$[CD]$', adj: '$[AC]$', hyp: '$[AD]$', tex: { opp: 'CD', adj: 'AC', hyp: 'AD' } };
    return {
      statement: `Un terrain $ABCD$ est partagé en deux parcelles par une clôture rectiligne $[AC]$. La parcelle $ABC$ est un triangle rectangle en $B$, avec $AB = ${ab}$ m et $BC = ${bc}$ m. La parcelle $ACD$ est un triangle rectangle en $C$, avec $\\widehat{CAD} = ${a}^\\circ$.`,
      questions: [
        pythQ('Calcule la longueur $AC$ de la clôture, en mètres.', 'AC', { legs: [ab, bc] }, 0, 'm', {
          points: ['P1'],
        }),
        lengthQ(
          'Dans la parcelle $ACD$, calcule la longueur $CD$, arrondie au dixième de mètre.',
          { want: 'opp', have: 'adj', len: diag, a },
          1,
          'm',
          names,
          {
            look: `La clôture $[AC]$ appartient aux deux parcelles : dans $ACD$, elle est le côté adjacent à l’angle de $${a}^\\circ$, et $[CD]$ est le côté opposé.`,
          },
        ),
      ],
    };
  },
};

export default {
  levels: {
    1: [outil, troisieme],
    2: [hypangle, deuxcotes],
    3: [situation, coteangle],
    4: [poteau, phare],
    5: [antenne, terrain],
  },
};
