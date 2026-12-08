/**
 * THE EXERCISE FAMILIES of lesson `calculer-un-angle` — compiled into the 50 sheets of
 * `content/practice/3e/calculer-un-angle/` by `npm run lesson:build -- calculer-un-angle --only bank`.
 * Every answer is COMPUTED from the case: an angle read in a table of values, the quotient two known lengths give,
 * an angle found with the arc key and rounded to the degree or to the tenth of a degree (a case whose value sits too
 * near a half is refused, so no rounding is doubtful). Everyday situations — a ladder, a ramp, a road, a roof, two
 * posts — none of the lesson's game (the treetop park).
 */
const INT = 'Un nombre entier';
const FRAC = 'Une fraction, par exemple 2/7, ou un nombre décimal';
const DEC = 'Un nombre décimal';
const DEG = 'Un nombre entier de degrés';
const DEG1 = 'Un nombre décimal de degrés, arrondi au dixième';
const CODE = 'Un nombre : 1, 2 ou 3';
const YES = 'Un nombre : 1 ou 2';
const deg = (r) => (r * 180) / Math.PI;
const ARC = { cos: Math.acos, sin: Math.asin, tan: Math.atan };
const WORD = { cos: 'le cosinus', sin: 'le sinus', tan: 'la tangente' };
const CODES = { cos: 1, sin: 2, tan: 3 };
const OF = { cos: 'du cosinus', sin: 'du sinus', tan: 'de la tangente' };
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
const q = (o) => ({ type: 'rational', format: INT, seconds: 60, ...o });
/** The line that holds two roles. */
const lineOf = (a, b) => Object.keys(PARTS).find((k) => PARTS[k].includes(a) && PARTS[k].includes(b));
/** The angle whose line is top / bottom, in degrees. */
const angleOf = (line, top, bottom) => deg(ARC[line](top / bottom));

/**
 * The question « an angle, rounded ». `known`: { role: length } — the two lengths known; `names`: what the statement
 * calls the angle (`angle`, in a formula) and the two sides by role.
 */
const angleQ = (ask, known, digits, names, more = {}) => {
  const [a, b] = Object.keys(known);
  const line = lineOf(a, b);
  const [top, bottom] = PARTS[line];
  const value = rounded(angleOf(line, known[top], known[bottom]), digits);
  const quot = `\\${line} ${names.angle} = \\dfrac{${d(known[top])}}{${d(known[bottom])}}`;
  const calc = `${names.angle} = \\arc${line}\\left(\\dfrac{${d(known[top])}}{${d(known[bottom])}}\\right) \\approx ${d(value)}^\\circ`;
  return q({
    ask,
    answer: value,
    result: `$${d(value)}^\\circ$`,
    format: digits ? DEG1 : DEG,
    look: `Pour cet angle, ${names[top]} est ${ROLE[top]} et ${names[bottom]} est ${ROLE[bottom]}.`,
    direction: `Écris ${WORD[line]} de l’angle avec ces deux longueurs, puis remonte à l’angle avec la touche arc${line}.`,
    right: `$${quot}$, donc $${calc}$.`,
    wrong:
      'Vérifie les deux côtés du quotient, puis la touche : celle qui part d’un quotient. La calculatrice doit être en degrés.',
    lines: [`$${quot}$`, `$${calc}$`],
    seconds: 120,
    ...more,
  });
};
/** The question « which line gives the angle »: 1 the cosine, 2 the sine, 3 the tangent. */
const codeQ = (ask, known, names) => {
  const [a, b] = Object.keys(known);
  const line = lineOf(a, b);
  return q({
    ask: `${ask} Écris $1$ pour le cosinus, $2$ pour le sinus, $3$ pour la tangente.`,
    answer: CODES[line],
    result: `${CODES[line]} (${WORD[line]})`,
    format: CODE,
    look: 'Donne un rôle, pour l’angle cherché, à chacune des deux longueurs connues.',
    direction: `${names[a]} est ${ROLE[a]} ; ${names[b]} est ${ROLE[b]}. Un seul des trois quotients compare ces deux côtés.`,
    right: `On connaît ${ROLE[a]} et ${ROLE[b]} : ce sont les deux côtés ${OF[line]}.`,
    wrong: 'Un quotient qui contient un côté de longueur inconnue ne donne pas l’angle.',
    lines: [`${names[a]} : ${ROLE[a]}`, `${names[b]} : ${ROLE[b]}`, `le quotient : ${WORD[line]}`],
    seconds: 60,
  });
};

/** A right triangle named by its three vertices: R the right angle, X the angle looked for, Y the third one. */
const seg = (p, s) => [p, s].sort().join('');
const sides = (R, X, Y) => ({ hyp: seg(X, Y), adj: seg(X, R), opp: seg(R, Y) });
const angleName = (R, X, Y) => `\\widehat{${R}${X}${Y}}`;
const triName = (R, X, Y) => [R, X, Y].sort().join('');
/** « Le triangle ABC est rectangle en B, avec AB = 5 cm et AC = 13 cm. On cherche l’angle … » */
const described = ([R, X, Y, r1, l1, r2, l2]) => {
  const S = sides(R, X, Y);
  return `Le triangle $${triName(R, X, Y)}$ est rectangle en $${R}$, avec $${S[r1]} = ${l1}$ cm et $${S[r2]} = ${l2}$ cm. On cherche la mesure de l’angle $${angleName(R, X, Y)}$.`;
};
const sideNames = (R, X, Y) => {
  const S = sides(R, X, Y);
  return { hyp: `$[${S.hyp}]$`, adj: `$[${S.adj}]$`, opp: `$[${S.opp}]$`, angle: angleName(R, X, Y) };
};

/** L1 — no calculator: a table of values is read backwards, from the quotient to the angle. */
const tableau = {
  title: 'Lire un tableau à l’envers',
  tags: ['cosinus', 'sinus', 'tangente', 'angle'],
  point: 'P1',
  points: '02',
  minutes: 3,
  cases: [
    [
      'cos',
      [
        [37, 0.8],
        [53, 0.6],
        [66, 0.4],
      ],
      1,
      4,
      10,
    ],
    [
      'sin',
      [
        [24, 0.4],
        [37, 0.6],
        [53, 0.8],
      ],
      2,
      3,
      5,
    ],
    [
      'tan',
      [
        [27, 0.5],
        [35, 0.7],
        [42, 0.9],
      ],
      1,
      9,
      10,
    ],
    [
      'cos',
      [
        [26, 0.9],
        [46, 0.7],
        [73, 0.3],
      ],
      2,
      7,
      10,
    ],
    [
      'sin',
      [
        [17, 0.3],
        [44, 0.7],
        [64, 0.9],
      ],
      2,
      6,
      20,
    ],
  ],
  build: ([line, table, asked, top, bottom]) => {
    const [t, b] = PARTS[line];
    const [angle1, value1] = table[asked];
    const found = table.find(([, v]) => Math.abs(v - top / bottom) < 1e-9);
    if (!found || found === table[asked]) throw new Error('bank: the second quotient is another value of the table');
    const given = table.map(([a, v]) => `$\\${line} ${a}^\\circ \\approx ${d(v)}$`).join(' ; ');
    return {
      statement: `On donne ces valeurs approchées : ${given}. Elles permettent de trouver un angle aigu sans calculatrice.`,
      questions: [
        q({
          ask: `Un angle aigu a pour ${WORD[line].replace(/^l[ea] /, '')} $${d(value1)}$. Combien mesure-t-il environ, en degrés ?`,
          answer: angle1,
          result: `$${angle1}^\\circ$`,
          format: DEG,
          look: 'Le tableau se lit dans les deux sens : de l’angle vers le quotient, ou du quotient vers l’angle.',
          direction: `Cherche, parmi les trois valeurs données, celle qui vaut $${d(value1)}$.`,
          right: `$\\${line} ${angle1}^\\circ \\approx ${d(value1)}$ : l’angle mesure environ $${angle1}^\\circ$.`,
          wrong: 'Pars de la valeur du quotient et remonte à l’angle écrit devant elle.',
          lines: [`$\\${line} ${angle1}^\\circ \\approx ${d(value1)}$`, `l’angle mesure environ $${angle1}^\\circ$`],
          seconds: 45,
        }),
        q({
          ask: `Dans un triangle rectangle, pour un angle aigu, ${ROLE[t]} mesure $${top}$ cm et ${ROLE[b]} mesure $${bottom}$ cm. Combien mesure cet angle environ, en degrés ?`,
          answer: found[0],
          result: `$${found[0]}^\\circ$`,
          format: DEG,
          look: `Ces deux côtés sont ceux que compare ${WORD[line]} de l’angle.`,
          direction: `Calcule le quotient $${top} \\div ${bottom}$, puis cherche-le parmi les valeurs données.`,
          right: `$\\dfrac{${top}}{${bottom}} = ${d(top / bottom)}$ et $\\${line} ${found[0]}^\\circ \\approx ${d(top / bottom)}$ : l’angle mesure environ $${found[0]}^\\circ$.`,
          wrong:
            'Calcule d’abord le quotient des deux longueurs : c’est lui qu’il faut retrouver dans les valeurs données.',
          lines: [
            `$\\${line} = \\dfrac{${top}}{${bottom}} = ${d(top / bottom)}$`,
            `$\\${line} ${found[0]}^\\circ \\approx ${d(top / bottom)}$, donc environ $${found[0]}^\\circ$`,
          ],
          seconds: 75,
        }),
      ],
    };
  },
};

/** L1 — no calculator: two lengths known, the line they give, written as a fraction. */
const quotient = {
  title: 'Le quotient qui donne l’angle',
  tags: ['cosinus', 'sinus', 'tangente', 'choisir'],
  point: 'P2',
  points: '02',
  minutes: 4,
  cases: [
    ['B', 'A', 'C', 'adj', 5, 'hyp', 13],
    ['E', 'D', 'F', 'opp', 7, 'hyp', 25],
    ['H', 'G', 'I', 'opp', 8, 'adj', 15],
    ['K', 'L', 'J', 'adj', 9, 'hyp', 41],
    ['N', 'M', 'P', 'opp', 20, 'adj', 21],
  ],
  build: ([R, X, Y, r1, l1, r2, l2]) => {
    const names = sideNames(R, X, Y);
    const known = { [r1]: l1, [r2]: l2 };
    const line = lineOf(r1, r2);
    const [top, bottom] = PARTS[line];
    const S = sides(R, X, Y);
    return {
      statement: described([R, X, Y, r1, l1, r2, l2]),
      questions: [
        codeQ('Quel quotient les deux longueurs connues permettent-elles d’écrire ?', known, names),
        q({
          ask: `Écris ce quotient sous forme de fraction.`,
          answer: `${known[top]}/${known[bottom]}`,
          result: `$\\dfrac{${known[top]}}{${known[bottom]}}$`,
          format: FRAC,
          look: `${WORD[line]} divise ${ROLE[top]} par ${ROLE[bottom]}.`.replace(/^l/, 'L'),
          direction: `Pour l’angle $${names.angle}$ : ${ROLE[top]} est $[${S[top]}]$, ${ROLE[bottom]} est $[${S[bottom]}]$.`,
          right: `$\\${line} ${names.angle} = \\dfrac{${S[top]}}{${S[bottom]}} = \\dfrac{${known[top]}}{${known[bottom]}}$.`,
          wrong: 'Regarde quel côté est en haut du quotient et lequel est en bas : les échanger change la valeur.',
          lines: [
            `$\\${line} ${names.angle} = \\dfrac{${S[top]}}{${S[bottom]}}$`,
            `$\\${line} ${names.angle} = \\dfrac{${known[top]}}{${known[bottom]}}$`,
          ],
          seconds: 60,
        }),
      ],
    };
  },
};

/** L2 — the value of a line is given: the angle to the degree, then to the tenth of a degree. */
const touche = {
  title: 'De la valeur à l’angle',
  tags: ['arccos', 'arcsin', 'arctan', 'calculatrice'],
  point: 'P1',
  points: '03',
  minutes: 4,
  brevet: 2,
  calculator: true,
  cases: [
    ['cos', 'A', 0.64],
    ['sin', 'B', 0.45],
    ['tan', 'C', 1.3],
    ['cos', 'D', 0.26],
    ['sin', 'E', 0.83],
  ],
  build: ([line, letter, value]) => {
    const exact = deg(ARC[line](value));
    const whole = rounded(exact, 0);
    const tenth = rounded(exact, 1);
    const shown = d(Math.floor(exact * 1000) / 1000);
    const angle = `\\widehat{${letter}}`;
    return {
      statement: `Pour un angle aigu $${angle}$, on sait que $\\${line} ${angle} = ${d(value)}$.`,
      questions: [
        q({
          ask: `Calcule la mesure de l’angle $${angle}$, arrondie au degré.`,
          answer: whole,
          result: `$${whole}^\\circ$`,
          format: DEG,
          look: `On connaît ${WORD[line]} de l’angle, on cherche l’angle : c’est le chemin inverse.`,
          direction: `Utilise la touche arc${line} (souvent notée $\\${line}^{-1}$), calculatrice en degrés.`,
          right: `$\\arc${line}(${d(value)}) = ${shown}\\ldots$, soit environ $${whole}^\\circ$.`,
          wrong: `La touche $\\${line}$ part d’un angle. Ici, $${d(value)}$ est un quotient : il faut la touche qui remonte à l’angle.`,
          lines: [`$${angle} = \\arc${line}(${d(value)})$`, `$${angle} \\approx ${whole}^\\circ$`],
          seconds: 75,
        }),
        q({
          ask: `Donne maintenant cette mesure arrondie au dixième de degré.`,
          answer: tenth,
          result: `$${d(tenth)}^\\circ$`,
          format: DEG1,
          points: ['P3'],
          look: 'Pour arrondir au dixième, c’est le chiffre des centièmes qui décide.',
          direction:
            'Relis l’affichage de la calculatrice : le deuxième chiffre après la virgule dit s’il faut passer au dixième suivant.',
          right: `$${shown}\\ldots \\approx ${d(tenth)}$ : l’angle mesure environ $${d(tenth)}^\\circ$.`,
          wrong: 'Arrondir n’est pas couper : le chiffre qui suit celui que tu gardes dit s’il faut passer au suivant.',
          lines: [`affichage : $${shown}\\ldots$`, `$${angle} \\approx ${d(tenth)}^\\circ$`],
          seconds: 60,
        }),
      ],
    };
  },
};

/** L2 — two lengths of a triangle named by its letters: the line, then the angle to the degree. */
const longueurs = {
  title: 'Un angle à partir de deux longueurs',
  tags: ['choisir', 'angle', 'calculatrice'],
  point: 'P2',
  points: '03',
  minutes: 5,
  brevet: 2,
  calculator: true,
  cases: [
    ['B', 'A', 'C', 'adj', 6, 'hyp', 11],
    ['E', 'D', 'F', 'opp', 4, 'hyp', 9],
    ['H', 'G', 'I', 'opp', 9, 'adj', 5],
    ['K', 'L', 'J', 'opp', 8, 'hyp', 15],
    ['N', 'M', 'P', 'adj', 12, 'hyp', 19],
  ],
  build: ([R, X, Y, r1, l1, r2, l2]) => {
    const names = sideNames(R, X, Y);
    const known = { [r1]: l1, [r2]: l2 };
    return {
      statement: described([R, X, Y, r1, l1, r2, l2]),
      questions: [
        codeQ('Quel quotient permet de calculer cet angle ?', known, names),
        angleQ(`Calcule la mesure de l’angle $${names.angle}$, arrondie au degré.`, known, 0, names, {
          points: ['P1'],
        }),
      ],
    };
  },
};

/** L3 — no calculator: a display, rounded to the degree then to the tenth of a degree. */
const affichage = {
  title: 'Arrondir un affichage',
  tags: ['arrondir', 'valeur approchée'],
  point: 'P3',
  points: '03',
  minutes: 3,
  cases: [
    ['Léo', 'tan', 0.8],
    ['Inaya', 'sin', 0.7],
    ['Tom', 'cos', 0.15],
    ['Jeanne', 'tan', 2.5],
    ['Sacha', 'sin', 0.36],
  ],
  build: ([who, line, value]) => {
    const exact = deg(ARC[line](value));
    const shown = (Math.floor(exact * 1e6) / 1e6).toFixed(6).replace('.', '{,}');
    const whole = rounded(exact, 0);
    const tenth = rounded(exact, 1);
    const digits = shown.split('{,}')[1];
    return {
      statement: `Pour trouver la mesure d’un angle, ${who} tape $\\arc${line}(${d(value)})$ sur sa calculatrice réglée en degrés. Elle affiche $${shown}\\ldots$`,
      questions: [
        q({
          ask: 'Quelle est la mesure de l’angle, arrondie au degré ?',
          answer: whole,
          result: `$${whole}^\\circ$`,
          format: DEG,
          look: 'Pour arrondir au degré, c’est le chiffre des dixièmes qui décide.',
          direction: `Le chiffre des dixièmes est $${digits[0]}$ : de $0$ à $4$ on garde le nombre de degrés, de $5$ à $9$ on passe au suivant.`,
          right: `Le chiffre des dixièmes est $${digits[0]}$ : $${shown}\\ldots \\approx ${whole}$, donc environ $${whole}^\\circ$.`,
          wrong: 'Compare l’affichage aux deux nombres entiers qui l’encadrent : lequel est le plus proche ?',
          lines: [`chiffre des dixièmes : $${digits[0]}$`, `mesure : environ $${whole}^\\circ$`],
          seconds: 45,
        }),
        q({
          ask: 'Et arrondie au dixième de degré ?',
          answer: tenth,
          result: `$${d(tenth)}^\\circ$`,
          format: DEG1,
          look: 'Cette fois, on garde un chiffre après la virgule : celui d’après décide.',
          direction: `Le chiffre des centièmes est $${digits[1]}$.`,
          right: `Le chiffre des centièmes est $${digits[1]}$ : $${shown}\\ldots \\approx ${d(tenth)}$, donc environ $${d(tenth)}^\\circ$.`,
          wrong: 'Compare l’affichage aux deux nombres à un chiffre après la virgule qui l’encadrent.',
          lines: [`chiffre des centièmes : $${digits[1]}$`, `mesure : environ $${d(tenth)}^\\circ$`],
          seconds: 45,
        }),
      ],
    };
  },
};

/** L3 — a situation in words: the line, then the angle to the degree. */
const situation = {
  title: 'Un angle dans une situation',
  tags: ['choisir', 'angle', 'problème'],
  point: 'P1',
  points: '03',
  minutes: 5,
  brevet: 2,
  calculator: true,
  cases: [
    [
      'Une échelle de $5$ m est appuyée contre un mur vertical ; son pied est posé à $1{,}8$ m du mur, sur un sol horizontal.',
      'l’angle que l’échelle fait avec le sol',
      { adj: 1.8, hyp: 5 },
      { adj: 'la distance entre le pied et le mur', hyp: 'l’échelle' },
    ],
    [
      'La glissière rectiligne d’un toboggan mesure $4$ m ; son départ est à $1{,}9$ m au-dessus du sol horizontal.',
      'l’angle que la glissière fait avec le sol',
      { opp: 1.9, hyp: 4 },
      { opp: 'la hauteur du départ', hyp: 'la glissière' },
    ],
    [
      'Une rampe d’accès rectiligne permet de monter de $0{,}6$ m ; elle occupe $5$ m de longueur au sol.',
      'l’angle que la rampe fait avec le sol',
      { opp: 0.6, adj: 5 },
      { opp: 'la hauteur montée', adj: 'la longueur au sol' },
    ],
    [
      'Le fil d’un cerf-volant, bien tendu, mesure $40$ m ; le cerf-volant vole $31$ m plus haut que la main qui tient le fil.',
      'l’angle que le fil fait avec l’horizontale',
      { opp: 31, hyp: 40 },
      { opp: 'la hauteur du cerf-volant au-dessus de la main', hyp: 'le fil' },
    ],
    [
      'Un poteau vertical de $3$ m projette sur le sol horizontal une ombre de $4{,}6$ m.',
      'l’angle que les rayons du soleil font avec le sol',
      { opp: 3, adj: 4.6 },
      { opp: 'le poteau', adj: 'l’ombre' },
    ],
  ],
  build: ([text, what, known, names]) => ({
    statement: `${text} On cherche ${what}.`,
    questions: [
      codeQ('Quel quotient de cet angle les deux longueurs connues donnent-elles ?', known, names),
      angleQ(`Calcule ${what}, arrondi au degré.`, known, 0, { ...names, angle: '\\alpha' }, { points: ['P1'] }),
    ],
  }),
};

/** L4 — a slope: its tangent as a decimal, then the angle to the tenth of a degree. */
const pente = {
  title: 'La pente d’un chemin',
  tags: ['tangente', 'angle', 'problème'],
  point: 'P1',
  points: '04',
  minutes: 5,
  calculator: true,
  cases: [
    ['Une route', 12, 150],
    ['Une piste cyclable', 9, 60],
    ['Une voie ferrée', 27, 300],
    ['Un sentier', 33, 150],
    ['Une digue', 7, 140],
  ],
  build: ([what, up, along]) => {
    const t = up / along;
    const tenth = rounded(deg(Math.atan(t)), 1);
    return {
      statement: `${what} rectiligne monte de $${up}$ m pendant qu’on avance de $${along}$ m à l’horizontale.`,
      questions: [
        q({
          ask: 'Calcule la tangente de l’angle que fait ce chemin avec l’horizontale. Donne sa valeur décimale exacte.',
          answer: t,
          result: `$${d(t)}$`,
          format: DEC,
          look: 'La montée est en face de l’angle ; la distance horizontale le touche.',
          direction: `Divise la montée par la distance horizontale : $${up} \\div ${along}$.`,
          right: `$\\tan \\alpha = \\dfrac{${up}}{${along}} = ${d(t)}$.`,
          wrong:
            'La tangente divise le côté en face de l’angle par le côté qui le touche — ici, la montée par l’avancée.',
          lines: [`$\\tan \\alpha = \\dfrac{${up}}{${along}}$`, `$\\tan \\alpha = ${d(t)}$`],
          seconds: 75,
        }),
        q({
          ask: 'Calcule cet angle, arrondi au dixième de degré.',
          answer: tenth,
          result: `$${d(tenth)}^\\circ$`,
          format: DEG1,
          points: ['P3'],
          look: 'On connaît la tangente, on cherche l’angle.',
          direction: `Tape $\\arctan(${d(t)})$, puis regarde le chiffre des centièmes pour arrondir.`,
          right: `$\\alpha = \\arctan(${d(t)}) \\approx ${d(tenth)}^\\circ$.`,
          wrong: 'Vérifie la touche utilisée, le réglage en degrés, puis l’arrondi au dixième.',
          lines: [`$\\alpha = \\arctan(${d(t)})$`, `$\\alpha \\approx ${d(tenth)}^\\circ$`],
          seconds: 90,
        }),
      ],
    };
  },
};

/** L4 — a ladder and its safety rule: the angle with the ground, then whether the rule is kept (1 yes, 2 no). */
const regle = {
  title: 'La règle de sécurité',
  tags: ['cosinus', 'angle', 'problème'],
  point: 'P1',
  points: '04',
  minutes: 6,
  calculator: true,
  cases: [
    [5, 1.6],
    [6, 3.3],
    [3.5, 0.6],
    [5, 2],
    [4, 1.1],
  ],
  build: ([length, foot]) => {
    const names = { adj: 'la distance entre le pied et le mur', hyp: 'l’échelle', angle: '\\alpha' };
    const angle = rounded(angleOf('cos', foot, length), 0);
    const kept = angle >= 65 && angle <= 75;
    return {
      statement: `Une notice de sécurité demande qu’une échelle fasse avec le sol un angle compris entre $65^\\circ$ et $75^\\circ$. Une échelle de $${d(length)}$ m est appuyée contre un mur vertical ; son pied est à $${d(foot)}$ m du mur, sur un sol horizontal.`,
      questions: [
        angleQ(
          'Calcule l’angle que cette échelle fait avec le sol, arrondi au degré.',
          { adj: foot, hyp: length },
          0,
          names,
        ),
        q({
          ask: 'L’échelle respecte-t-elle la notice ? Écris $1$ pour oui, $2$ pour non.',
          answer: kept ? 1 : 2,
          result: kept ? '1 (oui)' : '2 (non)',
          format: YES,
          points: ['P3'],
          look: 'Compare l’angle trouvé aux deux bornes de la notice.',
          direction: `L’angle mesure environ $${angle}^\\circ$ : est-il entre $65^\\circ$ et $75^\\circ$ ?`,
          right: kept
            ? `$65 \\leqslant ${angle} \\leqslant 75$ : la notice est respectée.`
            : angle < 65
              ? `$${angle} < 65$ : l’échelle est trop couchée, la notice n’est pas respectée.`
              : `$${angle} > 75$ : l’échelle est trop dressée, la notice n’est pas respectée.`,
          wrong: 'Place l’angle trouvé par rapport à $65^\\circ$ et à $75^\\circ$.',
          lines: [
            `angle : environ $${angle}^\\circ$`,
            kept ? 'entre les deux bornes : oui' : 'hors des deux bornes : non',
          ],
          seconds: 45,
        }),
      ],
    };
  },
};

/** L5 — a gable cut in two right triangles: half its base, then the angle of a slope to the tenth of a degree. */
const pignon = {
  title: 'Le pignon de la cabane',
  tags: ['tangente', 'angle', 'problème'],
  point: 'P1',
  points: '05',
  minutes: 7,
  brevet: 2,
  calculator: true,
  cases: [
    [9, 3],
    [12, 5],
    [7, 2.8],
    [10.4, 2.6],
    [8.6, 3.5],
  ],
  build: ([width, height]) => {
    const half = width / 2;
    return {
      statement: `Le pignon d’une cabane a la forme d’un triangle isocèle : sa base horizontale mesure $${d(width)}$ m et son sommet est à $${d(height)}$ m au-dessus de la base. La hauteur issue du sommet le partage en deux triangles rectangles identiques.`,
      questions: [
        q({
          ask: 'Quelle est, en mètres, la longueur du côté horizontal de chacun de ces deux triangles rectangles ?',
          answer: half,
          result: `${d(half)} m`,
          format: DEC,
          look: 'Dans un triangle isocèle, la hauteur issue du sommet arrive au milieu de la base.',
          direction: 'Prends la moitié de la base.',
          right: `$${d(width)} \\div 2 = ${d(half)}$ m.`,
          wrong: 'Un seul des deux triangles rectangles ne garde qu’une moitié de la base.',
          lines: [`$${d(width)} \\div 2 = ${d(half)}$ m`],
          seconds: 45,
        }),
        angleQ(
          'Calcule l’angle qu’un pan du toit fait avec la base, arrondi au dixième de degré.',
          { opp: height, adj: half },
          1,
          { opp: 'la hauteur du pignon', adj: 'la moitié de la base', angle: '\\alpha' },
          { points: ['P3'] },
        ),
      ],
    };
  },
};

/** L5 — a line between two tops: the difference of the heights, then its angle with the horizontal. */
const sommets = {
  title: 'Entre deux sommets',
  tags: ['tangente', 'angle', 'problème'],
  point: 'P2',
  points: '05',
  minutes: 7,
  brevet: 2,
  calculator: true,
  cases: [
    ['Un câble relie le sommet d’un poteau', 'celui d’un poteau', 9, 4, 12, 'le câble'],
    ['Une passerelle rectiligne relie le toit d’un immeuble', 'celui d’un immeuble', 15, 6, 20, 'la passerelle'],
    ['Une corde tendue relie la cime d’un arbre', 'celle d’un arbre', 7, 2, 8, 'la corde'],
    ['Une ligne électrique relie le haut d’un pylône', 'celui d’un pylône', 22, 10, 30, 'la ligne'],
    ['Un filin relie le haut d’un mât', 'celui d’un mât', 12.5, 5, 6, 'le filin'],
  ],
  build: ([start, end, high, low, apart, thing]) => {
    const diff = high - low;
    return {
      statement: `${start} de $${d(high)}$ m de haut à ${end} de $${d(low)}$ m de haut. Les deux pieds sont distants de $${d(apart)}$ m, sur un sol horizontal.`,
      questions: [
        q({
          ask: 'De combien de mètres le point le plus haut dépasse-t-il le point le plus bas ?',
          answer: diff,
          result: `${d(diff)} m`,
          format: DEC,
          look: 'Le triangle rectangle commence à la hauteur du point le plus bas, pas au sol.',
          direction: `Soustrais les deux hauteurs : $${d(high)} - ${d(low)}$.`,
          right: `$${d(high)} - ${d(low)} = ${d(diff)}$ m.`,
          wrong:
            'Le côté vertical du triangle rectangle n’est pas la plus grande hauteur : c’est l’écart entre les deux.',
          lines: [`$${d(high)} - ${d(low)} = ${d(diff)}$ m`],
          seconds: 45,
        }),
        angleQ(
          `Calcule l’angle que ${thing} fait avec l’horizontale, arrondi au degré.`,
          { opp: diff, adj: apart },
          0,
          { opp: 'l’écart entre les deux hauteurs', adj: 'la distance entre les deux pieds', angle: '\\alpha' },
          { points: ['P1'] },
        ),
      ],
    };
  },
};

export default {
  levels: {
    1: [tableau, quotient],
    2: [touche, longueurs],
    3: [affichage, situation],
    4: [pente, regle],
    5: [pignon, sommets],
  },
};
