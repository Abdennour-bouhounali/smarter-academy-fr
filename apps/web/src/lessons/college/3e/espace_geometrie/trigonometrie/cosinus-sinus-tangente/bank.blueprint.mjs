/**
 * THE EXERCISE FAMILIES of lesson `cosinus-sinus-tangente` — compiled into the 50 sheets of
 * `content/practice/3e/cosinus-sinus-tangente/` by `npm run lesson:build -- cosinus-sinus-tangente --only bank`.
 * Every answer is COMPUTED from the case: a length read on the triangle, a quotient written as a fraction, a length
 * found with a trigonometric line and rounded to the tenth (a case whose value sits too near a half-tenth is refused,
 * so no rounding is doubtful). Everyday situations — a ladder, a kite, a ramp, a roof, a river — none of the lesson's
 * game (the treetop park).
 */
const INT = 'Un nombre entier';
const FRAC = 'Une fraction, par exemple 2/7, ou un nombre décimal';
const DEC = 'Un nombre décimal, arrondi au dixième';
const CODE = 'Un nombre : 1, 2 ou 3';
const rad = (a) => (a * Math.PI) / 180;
const FN = { cos: Math.cos, sin: Math.sin, tan: Math.tan };
const WORD = { cos: 'le cosinus', sin: 'le sinus', tan: 'la tangente' };
const CODES = { cos: 1, sin: 2, tan: 3 };
/** The two roles a line divides: [top, bottom]. */
const PARTS = { cos: ['adj', 'hyp'], sin: ['opp', 'hyp'], tan: ['opp', 'adj'] };
const ROLE = { hyp: 'l’hypoténuse', adj: 'le côté adjacent', opp: 'le côté opposé' };
/** A decimal in a formula. */
const d = (v) => String(v).replace('.', '{,}');
/** A value rounded to the tenth — refused when the rounding would be doubtful. */
const tenth = (v) => {
  const s = v * 10;
  if (Math.abs(s - Math.floor(s) - 0.5) < 0.04) throw new Error(`bank: ${v} is too near a half-tenth`);
  return Math.round(s) / 10;
};
const q = (o) => ({ type: 'rational', format: INT, seconds: 60, ...o });
/** The line that holds two roles. */
const lineOf = (a, b) => Object.keys(PARTS).find((k) => PARTS[k].includes(a) && PARTS[k].includes(b));
/** A length found with a line: `want` from `known` (a role and its length) and the angle. → { value, line, times } */
const solve = (known, len, want, angle) => {
  const line = lineOf(known, want);
  const times = PARTS[line][0] === want;
  const f = FN[line](rad(angle));
  return { line, times, value: tenth(times ? len * f : len / f) };
};
/** The question « a length, rounded to the tenth ». `names`: { want, known } as the statement calls them. */
const lenQ = (ask, known, len, want, angle, unit, names, more = {}) => {
  const s = solve(known, len, want, angle);
  const quot = s.times
    ? `\\${s.line} ${angle}^\\circ = \\dfrac{${names.want}}{${d(len)}}`
    : `\\${s.line} ${angle}^\\circ = \\dfrac{${d(len)}}{${names.want}}`;
  const calc = `${names.want} = ${d(len)} ${s.times ? '\\times' : '\\div'} \\${s.line} ${angle}^\\circ \\approx ${d(s.value)}`;
  return q({
    ask,
    answer: s.value,
    result: `${d(s.value)} ${unit}`,
    format: DEC,
    look: `Pour l’angle de $${angle}^\\circ$, ${names.known} est ${ROLE[known]} et ${names.asked ?? `$${names.want}$`} est ${ROLE[want]}.`,
    direction: `Écris ${WORD[s.line]} de l’angle avec ces deux côtés : la longueur cherchée est ${s.times ? 'en haut' : 'en bas'} du quotient.`,
    right: `$${quot}$, donc $${calc}$ ${unit}.`,
    wrong: `Vérifie le quotient choisi, puis si la longueur cherchée est en haut ou en bas. La calculatrice doit être en degrés.`,
    lines: [`$${quot}$`, `$${calc}$ ${unit}`],
    seconds: 120,
    ...more,
  });
};
/** The question « which line »: 1 the cosine, 2 the sine, 3 the tangent. */
const codeQ = (ask, known, want, names) => {
  const line = lineOf(known, want);
  return q({
    ask: `${ask} Écris $1$ pour le cosinus, $2$ pour le sinus, $3$ pour la tangente.`,
    answer: CODES[line],
    result: `${CODES[line]} (${WORD[line]})`,
    format: CODE,
    look: `Nomme, pour l’angle connu, le côté connu et le côté cherché.`,
    direction: `${names.known} est ${ROLE[known]} ; ${names.asked} est ${ROLE[want]}. Quel quotient contient ces deux côtés ?`,
    right: `${ROLE[known]} et ${ROLE[want]} : c’est ${WORD[line]}.`.replace(/^l/, 'L'),
    wrong: 'Le quotient à choisir contient le côté connu et le côté cherché, et aucun autre.',
    lines: [`côté connu : ${ROLE[known]}`, `côté cherché : ${ROLE[want]}`, `le quotient : ${WORD[line]}`],
    seconds: 60,
  });
};

/** A right triangle named by its three vertices: R the right angle, X the angle looked at, Y the third one. */
const seg = (p, s) => [p, s].sort().join('');
const sides = (R, X, Y) => ({ hyp: seg(X, Y), adj: seg(X, R), opp: seg(R, Y) });
const angleName = (R, X, Y) => `\\widehat{${R}${X}${Y}}`;
const triName = (R, X, Y) => [R, X, Y].sort().join('');
const described = ([R, X, Y, adj, opp, hyp]) => {
  const S = sides(R, X, Y);
  return `Le triangle $${triName(R, X, Y)}$ est rectangle en $${R}$, avec $${S.adj} = ${adj}$ cm, $${S.opp} = ${opp}$ cm et $${S.hyp} = ${hyp}$ cm. On regarde l’angle $${angleName(R, X, Y)}$.`;
};

/** L1 — the three sides for an acute angle: the hypotenuse, then the opposite or the adjacent side. */
const noms = {
  title: 'Nommer les côtés',
  tags: ['triangle rectangle', 'vocabulaire'],
  point: 'P1',
  points: '02',
  minutes: 3,
  cases: [
    ['B', 'A', 'C', 8, 6, 10, 'opp'],
    ['F', 'G', 'E', 5, 12, 13, 'adj'],
    ['L', 'K', 'M', 15, 8, 17, 'opp'],
    ['S', 'T', 'R', 7, 24, 25, 'adj'],
    ['N', 'P', 'M', 12, 9, 15, 'opp'],
  ],
  build: ([R, X, Y, adj, opp, hyp, asked]) => {
    const S = sides(R, X, Y);
    const len = { adj, opp, hyp };
    const angle = angleName(R, X, Y);
    return {
      statement: described([R, X, Y, adj, opp, hyp]),
      questions: [
        q({
          ask: 'Quelle est la longueur de l’hypoténuse, en centimètres ?',
          answer: hyp,
          result: `${hyp} cm`,
          look: 'Repère d’abord l’angle droit : l’hypoténuse lui fait face.',
          direction: `L’angle droit est en $${R}$ : quel côté ne touche pas ce sommet ?`,
          right: `L’hypoténuse est $[${S.hyp}]$, en face de l’angle droit : $${hyp}$ cm.`,
          wrong: 'L’hypoténuse ne touche pas le sommet de l’angle droit ; c’est le plus long côté.',
          lines: [`angle droit en $${R}$`, `hypoténuse : $[${S.hyp}]$, soit $${hyp}$ cm`],
          seconds: 30,
        }),
        q({
          ask: `Quelle est la longueur du côté ${asked === 'opp' ? 'opposé' : 'adjacent'} à l’angle $${angle}$, en centimètres ?`,
          answer: len[asked],
          result: `${len[asked]} cm`,
          look:
            asked === 'opp'
              ? 'Le côté opposé à un angle est en face de lui : il ne touche pas son sommet.'
              : 'Le côté adjacent à un angle touche son sommet, et ce n’est pas l’hypoténuse.',
          direction: `Le sommet de l’angle est $${X}$ : cherche le côté de l’angle droit qui ${asked === 'opp' ? 'ne le touche pas' : 'le touche'}.`,
          right: `Le côté ${asked === 'opp' ? 'opposé' : 'adjacent'} à l’angle $${angle}$ est $[${S[asked]}]$ : $${len[asked]}$ cm.`,
          wrong: 'Adjacent : il touche le sommet de l’angle. Opposé : il est en face.',
          lines: [
            `sommet de l’angle : $${X}$`,
            `côté ${asked === 'opp' ? 'opposé' : 'adjacent'} : $[${S[asked]}]$, soit $${len[asked]}$ cm`,
          ],
          seconds: 45,
        }),
      ],
    };
  },
};

/** L1 — two lines of an angle, written as quotients of lengths. */
const quotients = {
  title: 'Écrire les quotients',
  tags: ['cosinus', 'sinus', 'tangente'],
  point: 'P2',
  points: '02',
  minutes: 4,
  cases: [
    ['B', 'A', 'C', 4, 3, 5, 'cos', 'sin'],
    ['E', 'D', 'F', 12, 5, 13, 'sin', 'tan'],
    ['I', 'H', 'G', 8, 15, 17, 'tan', 'cos'],
    ['K', 'J', 'L', 24, 7, 25, 'cos', 'tan'],
    ['O', 'M', 'N', 20, 21, 29, 'sin', 'cos'],
  ],
  build: ([R, X, Y, adj, opp, hyp, one, two]) => {
    const S = sides(R, X, Y);
    const len = { adj, opp, hyp };
    const angle = angleName(R, X, Y);
    const ask = (line) => {
      const [top, bottom] = PARTS[line];
      return q({
        ask: `Écris $\\${line} ${angle}$ sous forme de fraction.`,
        answer: `${len[top]}/${len[bottom]}`,
        result: `$\\dfrac{${len[top]}}{${len[bottom]}}$`,
        format: FRAC,
        look: `${WORD[line]} d’un angle aigu divise ${ROLE[top]} par ${ROLE[bottom]}.`.replace(/^l/, 'L'),
        direction: `Pour l’angle $${angle}$ : ${ROLE[top]} est $[${S[top]}]$, ${ROLE[bottom]} est $[${S[bottom]}]$.`,
        right: `$\\${line} ${angle} = \\dfrac{${S[top]}}{${S[bottom]}} = \\dfrac{${len[top]}}{${len[bottom]}}$.`,
        wrong: 'Nomme d’abord les trois côtés pour cet angle, puis choisis les deux que ce quotient compare.',
        lines: [
          `$\\${line} ${angle} = \\dfrac{${S[top]}}{${S[bottom]}}$`,
          `$\\${line} ${angle} = \\dfrac{${len[top]}}{${len[bottom]}}$`,
        ],
        seconds: 60,
      });
    };
    return { statement: described([R, X, Y, adj, opp, hyp]), questions: [ask(one), ask(two)] };
  },
};

/** L2 — which line links what is known and what is asked, then the length (the asked side is on top). */
const ligne = {
  title: 'Choisir le quotient',
  tags: ['cosinus', 'sinus', 'tangente', 'choisir'],
  point: 'P3',
  points: '03',
  minutes: 4,
  brevet: 2,
  calculator: true,
  cases: [
    ['B', 'A', 'C', 35, 'hyp', 12, 'opp'],
    ['E', 'D', 'F', 50, 'hyp', 9, 'adj'],
    ['H', 'G', 'I', 28, 'adj', 15, 'opp'],
    ['K', 'L', 'J', 62, 'hyp', 7, 'opp'],
    ['N', 'M', 'P', 41, 'hyp', 20, 'adj'],
  ],
  build: ([R, X, Y, angle, known, len, want]) => {
    const S = sides(R, X, Y);
    const names = { known: `$[${S[known]}]$`, asked: `$[${S[want]}]$`, want: S[want] };
    return {
      statement: `Dans le triangle $${triName(R, X, Y)}$ rectangle en $${R}$, l’angle $${angleName(R, X, Y)}$ mesure $${angle}^\\circ$ et $${S[known]} = ${len}$ cm. On cherche la longueur $${S[want]}$.`,
      questions: [
        codeQ('Quel quotient relie l’angle connu, la longueur connue et la longueur cherchée ?', known, want, names),
        lenQ(`Calcule $${S[want]}$, en centimètres. Arrondis au dixième.`, known, len, want, angle, 'cm', names, {
          points: ['P4'],
        }),
      ],
    };
  },
};

/** L2 — the hypotenuse and an angle: the height reached (sine), then the distance on the ground (cosine). */
const multiplier = {
  title: 'Deux longueurs à partir de l’hypoténuse',
  tags: ['sinus', 'cosinus', 'longueur'],
  point: 'P4',
  points: '03',
  minutes: 5,
  brevet: 2,
  calculator: true,
  cases: [
    [
      'Une échelle de $4$ m est appuyée contre un mur vertical',
      'l’échelle',
      4,
      68,
      'À quelle hauteur l’échelle touche-t-elle le mur',
      'À quelle distance du mur son pied est-il posé',
    ],
    [
      'Le fil d’un cerf-volant, bien tendu, mesure $30$ m',
      'le fil',
      30,
      52,
      'À quelle hauteur vole le cerf-volant, compté depuis la main qui tient le fil',
      'Quelle distance horizontale sépare le cerf-volant de cette main',
    ],
    [
      'Une rampe d’accès rectiligne mesure $6$ m de long',
      'la rampe',
      6,
      8,
      'De quelle hauteur la rampe permet-elle de monter',
      'Quelle longueur occupe-t-elle au sol',
    ],
    [
      'Un hauban de $18$ m retient un mât vertical ; il est fixé au sommet du mât et ancré dans le sol horizontal',
      'le hauban',
      18,
      57,
      'Quelle est la hauteur du mât',
      'À quelle distance du pied du mât le hauban est-il ancré',
    ],
    [
      'Une passerelle de $9$ m relie un quai horizontal à un bateau',
      'la passerelle',
      9,
      21,
      'De quelle hauteur la passerelle monte-t-elle',
      'Quelle longueur horizontale couvre-t-elle',
    ],
  ],
  build: ([text, thing, len, angle, up, along]) => ({
    statement: `${text}. Avec le sol horizontal, ${thing} fait un angle de $${angle}^\\circ$.`,
    questions: [
      lenQ(`${up} ? Réponds en mètres, arrondis au dixième.`, 'hyp', len, 'opp', angle, 'm', {
        known: thing,
        asked: 'la hauteur',
        want: 'h',
      }),
      lenQ(`${along} ? Réponds en mètres, arrondis au dixième.`, 'hyp', len, 'adj', angle, 'm', {
        known: thing,
        asked: 'la longueur au sol',
        want: 'd',
      }),
    ],
  }),
};

/** L3 — a distance on the ground and an angle: the height (tangent), then the slanted length (the cosine, divided). */
const tangente = {
  title: 'Une hauteur avec la tangente',
  tags: ['tangente', 'cosinus', 'longueur'],
  point: 'P4',
  points: '03',
  minutes: 5,
  brevet: 2,
  calculator: true,
  cases: [
    [
      'Depuis un point du sol situé à $25$ m du pied d’un phare, on vise son sommet',
      25,
      58,
      'la hauteur du phare',
      'la distance entre ce point et le sommet du phare',
    ],
    [
      'Un projecteur posé au sol, à $12$ m d’une façade verticale, éclaire le haut de la façade',
      12,
      37,
      'la hauteur de la façade',
      'la longueur du rayon lumineux',
    ],
    [
      'Un câble part du sol, à $40$ m du pied d’un pylône vertical, et rejoint son sommet',
      40,
      24,
      'la hauteur du pylône',
      'la longueur du câble',
    ],
    [
      'À $8$ m du pied d’un arbre, une corde tendue relie le sol à la cime',
      8,
      63,
      'la hauteur de l’arbre',
      'la longueur de la corde',
    ],
    [
      'Un toboggan rectiligne arrive au sol à $5$ m du pied de son échelle verticale',
      5,
      35,
      'la hauteur du départ du toboggan',
      'la longueur de la glissière',
    ],
  ],
  build: ([text, dist, angle, height, slant]) => ({
    statement: `${text}. La direction suivie fait un angle de $${angle}^\\circ$ avec le sol horizontal.`,
    questions: [
      lenQ(`Calcule ${height}, en mètres. Arrondis au dixième.`, 'adj', dist, 'opp', angle, 'm', {
        known: 'la distance au sol',
        asked: height,
        want: 'h',
      }),
      lenQ(`Calcule ${slant}, en mètres. Arrondis au dixième.`, 'adj', dist, 'hyp', angle, 'm', {
        known: 'la distance au sol',
        asked: slant,
        want: 'L',
      }),
    ],
  }),
};

/** L3 — a height and an angle: the slanted length (the sine, divided), then the ground (the tangent, divided). */
const diviser = {
  title: 'La longueur cherchée est en bas',
  tags: ['sinus', 'tangente', 'longueur'],
  point: 'P4',
  points: '03',
  minutes: 5,
  brevet: 2,
  calculator: true,
  cases: [
    [
      'Une rampe doit permettre de monter de $1{,}2$ m',
      1.2,
      10,
      'la longueur de la rampe',
      'la longueur qu’elle occupe au sol',
    ],
    [
      'Un escalator relie deux étages séparés de $4{,}5$ m de hauteur',
      4.5,
      30,
      'la longueur de l’escalator',
      'la longueur qu’il occupe au sol',
    ],
    [
      'Un fil tendu relie le sol au sommet d’un poteau vertical de $7$ m',
      7,
      48,
      'la longueur du fil',
      'la distance entre le pied du poteau et le point d’attache au sol',
    ],
    [
      'Un sentier rectiligne monte de $150$ m entre le parking et le refuge',
      150,
      14,
      'la longueur du sentier',
      'la distance horizontale parcourue',
    ],
    [
      'Une échelle doit atteindre une fenêtre située à $5{,}4$ m du sol',
      5.4,
      72,
      'la longueur de l’échelle',
      'la distance entre son pied et le mur',
    ],
  ],
  build: ([text, height, angle, slant, ground]) => ({
    statement: `${text}, avec un angle de $${angle}^\\circ$ par rapport au sol horizontal.`,
    questions: [
      lenQ(`Calcule ${slant}, en mètres. Arrondis au dixième.`, 'opp', height, 'hyp', angle, 'm', {
        known: 'la hauteur',
        asked: slant,
        want: 'L',
      }),
      lenQ(`Calcule ${ground}, en mètres. Arrondis au dixième.`, 'opp', height, 'adj', angle, 'm', {
        known: 'la hauteur',
        asked: ground,
        want: 'd',
      }),
    ],
  }),
};

/** L4 — a situation in words: the line, then the length (on top or below). */
const situation = {
  title: 'Choisir puis calculer',
  tags: ['choisir', 'longueur', 'problème'],
  point: 'P3',
  points: '04',
  minutes: 5,
  calculator: true,
  cases: [
    [
      'Un avion décolle en ligne droite en faisant un angle de $15^\\circ$ avec la piste horizontale. Il a parcouru $800$ m dans l’air.',
      15,
      'hyp',
      800,
      'opp',
      'la distance parcourue dans l’air',
      'l’altitude de l’avion',
      'Quelle altitude a-t-il atteinte',
    ],
    [
      'Un funiculaire monte sur une pente rectiligne qui fait un angle de $27^\\circ$ avec l’horizontale. Entre ses deux gares, il s’élève de $210$ m.',
      27,
      'opp',
      210,
      'hyp',
      'la hauteur gagnée',
      'la longueur de la voie',
      'Quelle est la longueur de la voie',
    ],
    [
      'Le soleil éclaire un poteau vertical ; ses rayons font un angle de $44^\\circ$ avec le sol horizontal. L’ombre du poteau mesure $6{,}5$ m.',
      44,
      'adj',
      6.5,
      'opp',
      'la longueur de l’ombre',
      'la hauteur du poteau',
      'Quelle est la hauteur du poteau',
    ],
    [
      'Une tyrolienne de jardin descend en ligne droite avec un angle de $12^\\circ$ par rapport à l’horizontale. Ses deux arbres sont distants de $18$ m au sol.',
      12,
      'adj',
      18,
      'hyp',
      'la distance entre les arbres',
      'la longueur du câble',
      'Quelle est la longueur du câble',
    ],
    [
      'Un plongeur descend en ligne droite en faisant un angle de $35^\\circ$ avec la surface de l’eau. Il a nagé $26$ m.',
      35,
      'hyp',
      26,
      'adj',
      'la distance nagée',
      'la distance horizontale parcourue',
      'Quelle distance horizontale a-t-il parcourue',
    ],
  ],
  build: ([text, angle, known, len, want, knownName, askedName, ask]) => {
    const names = { known: knownName, asked: askedName, want: 'x' };
    return {
      statement: text,
      questions: [
        codeQ(`Quel quotient relie l’angle, ${knownName} et ${askedName} ?`, known, want, names),
        lenQ(`${ask} ? Réponds en mètres, arrondis au dixième.`, known, len, want, angle, 'm', names, {
          points: ['P4'],
        }),
      ],
    };
  },
};

/** L4 — a sighting from the eye: the height above the eye (tangent), then the whole height. */
const viser = {
  title: 'Viser un sommet',
  tags: ['tangente', 'problème'],
  point: 'P4',
  points: '04',
  minutes: 6,
  calculator: true,
  cases: [
    ['Léna', 'un clocher', 30, 42, 1.6],
    ['Hugo', 'un immeuble', 45, 31, 1.7],
    ['Maya', 'un sapin', 14, 55, 1.5],
    ['Nolan', 'un château d’eau', 60, 26, 1.8],
    ['Sarah', 'une grue', 22, 63, 1.6],
  ],
  build: ([who, what, dist, angle, eye]) => {
    const above = solve('adj', dist, 'opp', angle).value;
    const total = tenth(dist * Math.tan(rad(angle)) + eye);
    return {
      statement: `${who} se tient à $${dist}$ m du pied d’${what}, sur un sol horizontal. Ses yeux sont à $${d(eye)}$ m du sol. Pour regarder le sommet, son regard fait un angle de $${angle}^\\circ$ avec l’horizontale.`,
      questions: [
        lenQ(
          `De combien le sommet dépasse-t-il la hauteur de ses yeux ? Réponds en mètres, arrondis au dixième.`,
          'adj',
          dist,
          'opp',
          angle,
          'm',
          { known: 'la distance au pied', asked: 'la hauteur au-dessus des yeux', want: 'h' },
        ),
        q({
          ask: `Quelle est la hauteur totale, en mètres ? Arrondis au dixième.`,
          answer: total,
          result: `${d(total)} m`,
          format: DEC,
          look: 'Le triangle rectangle commence à la hauteur des yeux, pas au sol.',
          direction: `Ajoute la hauteur des yeux à la hauteur calculée avec la tangente.`,
          right: `$${dist} \\times \\tan ${angle}^\\circ + ${d(eye)} \\approx ${d(total)}$ m.`,
          wrong: 'La hauteur trouvée avec la tangente se compte à partir des yeux : il reste à ajouter leur hauteur.',
          lines: [
            `$${dist} \\times \\tan ${angle}^\\circ \\approx ${d(above)}$ m`,
            `$${d(above)} + ${d(eye)} = ${d(total)}$ m`,
          ],
          seconds: 90,
        }),
      ],
    };
  },
};

/** L5 — a symmetric roof: half its width, the height of the ridge (tangent), a rafter (the cosine, divided). */
const toit = {
  title: 'La charpente',
  tags: ['tangente', 'cosinus', 'problème'],
  point: 'P4',
  points: '05',
  minutes: 7,
  brevet: 2,
  calculator: true,
  cases: [
    [9, 38],
    [12, 40],
    [7, 48],
    [10.4, 30],
    [8.6, 22],
  ],
  build: ([width, angle]) => {
    const half = width / 2;
    return {
      statement: `La charpente d’une maison a la forme d’un triangle isocèle : sa base horizontale mesure $${d(width)}$ m et ses deux pans font chacun un angle de $${angle}^\\circ$ avec la base. La hauteur issue du faîtage partage ce triangle en deux triangles rectangles identiques.`,
      questions: [
        q({
          ask: 'Quelle est, en mètres, la longueur du côté horizontal de chacun de ces triangles rectangles ?',
          answer: half,
          result: `${d(half)} m`,
          format: 'Un nombre décimal',
          look: 'La hauteur d’un triangle isocèle arrive au milieu de sa base.',
          direction: 'Partage la base en deux.',
          right: `$${d(width)} \\div 2 = ${d(half)}$ m.`,
          wrong: 'Chaque triangle rectangle ne garde que la moitié de la base.',
          lines: [`$${d(width)} \\div 2 = ${d(half)}$ m`],
          seconds: 45,
        }),
        lenQ('Calcule la hauteur du faîtage, en mètres. Arrondis au dixième.', 'adj', half, 'opp', angle, 'm', {
          known: 'la moitié de la base',
          asked: 'la hauteur',
          want: 'h',
        }),
        lenQ('Calcule la longueur d’un pan du toit, en mètres. Arrondis au dixième.', 'adj', half, 'hyp', angle, 'm', {
          known: 'la moitié de la base',
          asked: 'le pan',
          want: 'p',
        }),
      ],
    };
  },
};

/** L5 — the width of a river from one bank: the tangent, then the line of sight (the cosine, divided). */
const riviere = {
  title: 'La largeur de la rivière',
  tags: ['tangente', 'cosinus', 'problème'],
  point: 'P4',
  points: '05',
  minutes: 7,
  brevet: 2,
  calculator: true,
  cases: [
    ['un saule', 50, 36],
    ['un rocher', 35, 61],
    ['un ponton', 80, 23],
    ['un peuplier', 24, 70],
    ['une cabane', 65, 44],
  ],
  build: ([mark, walk, angle]) => ({
    statement: `Pour mesurer la largeur d’une rivière sans la traverser, Inès se place au point $B$, juste en face d’${mark} qui se trouve au point $A$ sur l’autre rive : la droite $(AB)$ est perpendiculaire à la rive. Elle marche ensuite $${walk}$ m le long de la rive jusqu’au point $C$, d’où elle mesure l’angle $\\widehat{BCA} = ${angle}^\\circ$.`,
    questions: [
      lenQ('Calcule la largeur $AB$ de la rivière, en mètres. Arrondis au dixième.', 'adj', walk, 'opp', angle, 'm', {
        known: '$[BC]$',
        asked: '$[AB]$',
        want: 'AB',
      }),
      lenQ('Calcule la distance $AC$, en mètres. Arrondis au dixième.', 'adj', walk, 'hyp', angle, 'm', {
        known: '$[BC]$',
        asked: '$[AC]$',
        want: 'AC',
      }),
    ],
  }),
};

export default {
  levels: {
    1: [noms, quotients],
    2: [ligne, multiplier],
    3: [tangente, diviser],
    4: [situation, viser],
    5: [toit, riviere],
  },
};
