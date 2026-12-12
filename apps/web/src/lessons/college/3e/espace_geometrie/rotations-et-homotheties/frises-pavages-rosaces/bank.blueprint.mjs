/**
 * THE EXERCISE FAMILIES of lesson `frises-pavages-rosaces` — compiled into the 50 sheets of
 * `content/practice/3e/frises-pavages-rosaces/` by `npm run lesson:build -- frises-pavages-rosaces --only bank`.
 * Every answer is COMPUTED from the case: the step of a frieze times the number of steps, the image of a point by a
 * half-turn or by a reflection over a vertical line on a grid, the ratio of a nested square, the angle of a rosace and
 * its number of motifs, the rotation from motif 1 to motif k, the stamps that close a rosace, its axes.
 * Everyday situations — wallpaper, a stained-glass window, a hubcap, a garden path, a quilt — none of the lesson's game
 * (the tile workshop's wall, its rosace panel, its floor), and none of the story's numbers. No money.
 */
const INT = 'Un nombre entier';
const REL = 'Un nombre entier relatif';
const DEC = 'Un nombre décimal';
/** A number in a formula: a decimal comma, the minus sign. */
const t = (v) => {
  const s = String(Math.abs(v));
  const [whole, frac] = s.split('.');
  return `${v < 0 ? '-' : ''}${frac ? `${whole}{,}${frac}` : whole}`;
};
const q = (o) => ({ type: 'rational', format: INT, seconds: 60, ...o });
const exact = (v) => Math.round(v * 1e6) / 1e6;
const format = (v) => (Number.isInteger(v) ? (v < 0 ? REL : INT) : DEC);

// —— level 1 ——
/** L1 — a rosace of n identical motifs: the angle from one to the next. */
const angle = {
  title: 'L’angle d’une rosace',
  tags: ['rosace', 'rotation', 'angle'],
  point: 'P2',
  points: '02',
  minutes: 2,
  cases: [
    ['Un vitrail rond est une rosace de $10$ pétales identiques.', 10],
    ['Un enjoliveur de roue est une rosace de $15$ branches identiques.', 15],
    ['Un napperon brodé est une rosace de $24$ feuilles identiques.', 24],
    ['Une fleur de papier est une rosace de $36$ pétales identiques.', 36],
    ['Un logo est une rosace de $3$ flammes identiques.', 3],
  ],
  build: ([statement, n]) => ({
    statement: `${statement} Chaque motif est l’image du précédent par une rotation autour du centre $O$.`,
    questions: [
      q({
        ask: 'Quel est l’angle, en degrés, de la rotation qui amène un motif sur le suivant ?',
        answer: 360 / n,
        result: `$${360 / n}^\\circ$`,
        look: 'Les motifs se partagent un tour complet autour du centre.',
        direction: `Un tour complet mesure $360^\\circ$, partagé en $${n}$ parts égales.`,
        right: `$360 \\div ${n} = ${360 / n}^\\circ$.`,
        wrong: 'L’angle n’est pas le nombre de motifs : les motifs font ensemble un tour complet.',
        lines: [`$360 \\div ${n} = ${360 / n}^\\circ$`],
        seconds: 45,
      }),
    ],
  }),
};

/** L1 — the step of a frieze: from motif 1 to motif k, k − 1 steps. */
const frise = {
  title: 'Le pas d’une frise',
  tags: ['frise', 'translation', 'longueur'],
  point: 'P1',
  points: '02',
  minutes: 2,
  cases: [
    ['Un papier peint répète un motif tous les $25$ cm, le long d’une bande.', 25, 3],
    ['Une bordure de jardin répète une brique décorée tous les $15$ cm.', 15, 7],
    ['Un galon de couture répète un nœud tous les $4$ cm.', 4, 11],
    ['Une frise peinte sur un mur répète une vague tous les $35$ cm.', 35, 5],
    ['Une bande de carrelage répète un motif tous les $12$ cm.', 12, 9],
  ],
  build: ([statement, s, k]) => ({
    statement: `${statement} On numérote les motifs dans l’ordre : $1$, $2$, $3$, …`,
    questions: [
      q({
        ask: `Le motif $${k}$ est l’image du motif $1$ par une translation. De combien de centimètres ?`,
        answer: (k - 1) * s,
        result: `$${(k - 1) * s}$ cm`,
        look: 'D’un motif au suivant, la frise avance toujours du même pas.',
        direction: `Du motif $1$ au motif $${k}$, compte les pas : $${k} - 1$.`,
        right: `$${k - 1} \\times ${s} = ${(k - 1) * s}$ cm.`,
        wrong: `Du motif $1$ au motif $${k}$, il y a $${k} - 1$ pas, pas $${k}$.`,
        lines: [`$(${k} - 1) \\times ${s} = ${(k - 1) * s}$ cm`],
        seconds: 50,
      }),
    ],
  }),
};

// —— level 2 ——
/** L2 — the reverse: the angle of a rosace gives its number of motifs. */
const combien = {
  title: 'Combien de motifs',
  tags: ['rosace', 'angle', 'nombre de motifs'],
  point: 'P2',
  points: '02',
  minutes: 2,
  cases: [
    ['Une rosace retombe sur elle-même quand on la tourne de $36^\\circ$, et pas avant.', 36],
    ['Une rosace retombe sur elle-même quand on la tourne de $15^\\circ$, et pas avant.', 15],
    ['Une rosace retombe sur elle-même quand on la tourne de $120^\\circ$, et pas avant.', 120],
    ['Une rosace retombe sur elle-même quand on la tourne de $10^\\circ$, et pas avant.', 10],
    ['Une rosace retombe sur elle-même quand on la tourne de $24^\\circ$, et pas avant.', 24],
  ],
  build: ([statement, a]) => ({
    statement,
    questions: [
      q({
        ask: 'Combien a-t-elle de motifs identiques ?',
        answer: 360 / a,
        result: `$${360 / a}$`,
        look: 'D’un motif au suivant, elle tourne de cet angle ; tous ensemble, ils font un tour.',
        direction: `Cherche $n$ tel que $n \\times ${a} = 360$.`,
        right: `$360 \\div ${a} = ${360 / a}$ motifs.`,
        wrong: 'Les motifs, d’un angle chacun, font ensemble un tour complet.',
        lines: [`$360 \\div ${a} = ${360 / a}$`],
        seconds: 45,
      }),
    ],
  }),
};

/** L2 — a half-turn about a point of a grid: the image's two coordinates. */
const demiTour = {
  title: 'Un demi-tour sur un quadrillage',
  tags: ['symétrie centrale', 'quadrillage', 'coordonnées'],
  point: 'P1',
  points: '03',
  minutes: 3,
  cases: [
    [[1, 3], [2, 1], 'A'],
    [[-2, 5], [1, 2], 'B'],
    [[4, -1], [3, 3], 'C'],
    [[0, 6], [-1, 2], 'D'],
    [[-3, -2], [0, 1], 'E'],
  ],
  build: ([p, c, P]) => {
    const [x, y] = [2 * c[0] - p[0], 2 * c[1] - p[1]];
    return {
      statement: `Sur le quadrillage d’un pavage, un motif fait un demi-tour autour du point $O(${t(c[0])} ; ${t(c[1])})$. Son sommet $${P}(${t(p[0])} ; ${t(p[1])})$ arrive en $${P}'$.`,
      questions: [
        q({
          ask: `Quelle est l’abscisse de $${P}'$ ?`,
          answer: x,
          format: format(x),
          result: `$${t(x)}$`,
          look: `Un demi-tour autour de $O$ : $O$ est le milieu de $[${P}${P}']$.`,
          direction: `De $${P}$ à $O$, puis encore autant au-delà de $O$.`,
          right: `$2 \\times ${t(c[0])} - ${t(p[0])} = ${t(x)}$.`,
          wrong: `$O$ doit être le milieu de $[${P}${P}']$ : vérifie les deux écarts.`,
          lines: [`$x' = 2 \\times ${t(c[0])} - ${t(p[0])} = ${t(x)}$`],
          seconds: 60,
        }),
        q({
          ask: `Quelle est l’ordonnée de $${P}'$ ?`,
          answer: y,
          format: format(y),
          result: `$${t(y)}$`,
          look: `$O$ est aussi au milieu en hauteur.`,
          direction: `L’écart en hauteur de $${P}$ à $O$, reporté au-delà de $O$.`,
          right: `$2 \\times ${t(c[1])} - ${t(p[1])} = ${t(y)}$.`,
          wrong: 'Un demi-tour change aussi le côté en hauteur.',
          lines: [`$y' = 2 \\times ${t(c[1])} - ${t(p[1])} = ${t(y)}$`],
          seconds: 60,
        }),
      ],
    };
  },
};

// —— level 3 ——
/** L3 — a reflection over a vertical joint x = a: the image's abscissa, its ordinate kept. */
const reflet = {
  title: 'Le reflet d’un motif',
  tags: ['symétrie axiale', 'quadrillage', 'coordonnées'],
  point: 'P1',
  points: '03',
  minutes: 3,
  cases: [
    [[1, 4], 3, 'A'],
    [[-1, 2], 2, 'B'],
    [[5, -3], 4, 'C'],
    [[2, 7], -1, 'D'],
    [[-4, 1], 0, 'E'],
  ],
  build: ([p, a, P]) => {
    const x = 2 * a - p[0];
    return {
      statement: `Une frise est faite d’un motif et de son reflet par rapport à la droite verticale d’équation $x = ${t(a)}$. Le sommet $${P}(${t(p[0])} ; ${t(p[1])})$ a pour image $${P}'$.`,
      questions: [
        q({
          ask: `Quelle est l’abscisse de $${P}'$ ?`,
          answer: x,
          format: format(x),
          result: `$${t(x)}$`,
          look: `La droite $x = ${t(a)}$ est la médiatrice de $[${P}${P}']$.`,
          direction: `L’écart de $${P}$ à la droite, reporté de l’autre côté.`,
          right: `$2 \\times ${t(a)} - ${t(p[0])} = ${t(x)}$.`,
          wrong: 'Le reflet est de l’autre côté de la droite, à la même distance.',
          lines: [`$x' = 2 \\times ${t(a)} - ${t(p[0])} = ${t(x)}$`],
          seconds: 60,
        }),
        q({
          ask: `Quelle est l’ordonnée de $${P}'$ ?`,
          answer: p[1],
          format: format(p[1]),
          result: `$${t(p[1])}$`,
          look: 'Le reflet par une droite verticale ne monte ni ne descend.',
          direction: `Le segment $[${P}${P}']$ est horizontal.`,
          right: `L’ordonnée ne change pas : $${t(p[1])}$.`,
          wrong: 'Par une droite verticale, le point passe de l’autre côté à la même hauteur.',
          lines: [`$y' = ${t(p[1])}$`],
          seconds: 40,
        }),
      ],
    };
  },
};

/** L3 — rotations chained: from motif 1 to motif k of a rosace of n motifs. */
const chaine = {
  title: 'Du motif 1 au motif k',
  tags: ['rosace', 'rotation', 'enchaîner'],
  point: 'P3',
  points: '03',
  minutes: 3,
  cases: [
    [
      'Une rosace de $10$ pétales est tracée au compas ; ses pétales sont numérotés dans le sens inverse des aiguilles d’une montre.',
      10,
      4,
    ],
    [
      'Une rosace de $15$ branches orne un enjoliveur ; ses branches sont numérotées dans le sens inverse des aiguilles d’une montre.',
      15,
      6,
    ],
    [
      'Une rosace de $24$ feuilles décore un plafond ; ses feuilles sont numérotées dans le sens inverse des aiguilles d’une montre.',
      24,
      7,
    ],
    [
      'Une rosace de $36$ rayons orne une ombrelle ; ses rayons sont numérotés dans le sens inverse des aiguilles d’une montre.',
      36,
      11,
    ],
    [
      'Une rosace de $3$ flammes forme un logo ; ses flammes sont numérotées dans le sens inverse des aiguilles d’une montre.',
      3,
      3,
    ],
  ],
  build: ([statement, n, k]) => {
    const a = 360 / n;
    const total = (k - 1) * a;
    return {
      statement,
      questions: [
        q({
          ask: 'De quel angle, en degrés, tourne-t-on pour passer d’un motif au suivant ?',
          answer: a,
          result: `$${a}^\\circ$`,
          look: 'Les motifs se partagent un tour complet.',
          direction: `$360 \\div ${n}$.`,
          right: `$360 \\div ${n} = ${a}^\\circ$.`,
          wrong: 'L’angle se lit au centre : un tour partagé en parts égales.',
          lines: [`$360 \\div ${n} = ${a}^\\circ$`],
          seconds: 45,
        }),
        q({
          ask: `Quelle rotation de centre $O$ envoie le motif $1$ sur le motif $${k}$ ? Donne son angle en degrés.`,
          answer: total,
          result: `$${total}^\\circ$`,
          look: 'Deux rotations de même centre s’enchaînent : leurs angles s’ajoutent.',
          direction: `Du motif $1$ au motif $${k}$ : $${k} - 1$ rotations de $${a}^\\circ$.`,
          right: `$${k - 1} \\times ${a} = ${total}^\\circ$.`,
          wrong: `Du motif $1$ au motif $${k}$, il y a $${k} - 1$ pas, pas $${k}$.`,
          lines: [`$(${k} - 1) \\times ${a} = ${total}^\\circ$`],
          seconds: 60,
        }),
      ],
    };
  },
};

// —— level 4 ——
/** L4 — a nested square: the ratio of the homothety from the tile's centre. */
const gigogne = {
  title: 'Un carreau gigogne',
  tags: ['homothétie', 'rapport', 'pavage'],
  point: 'P1',
  points: '03',
  minutes: 3,
  cases: [
    ['Un carreau de faïence porte un carré de $2$ cm de côté et, du même centre, un carré de $6$ cm.', 2, 6],
    ['Un dessous-de-plat porte un carré de $7$ cm de côté et, du même centre, un carré de $14$ cm.', 7, 14],
    ['Une dalle de jardin porte un carré de $9$ cm de côté et, du même centre, un carré de $4{,}5$ cm.', 9, 4.5],
    ['Une plaque de verre porte un carré de $4$ cm de côté et, du même centre, un carré de $12$ cm.', 4, 12],
    ['Un sous-verre porte un carré de $2{,}5$ cm de côté et, du même centre, un carré de $5$ cm.', 2.5, 5],
  ],
  build: ([statement, a, b]) => {
    const k = exact(b / a);
    return {
      statement: `${statement} Les côtés des deux carrés sont parallèles : le second est l’image du premier par une homothétie de centre le centre commun.`,
      questions: [
        q({
          ask: 'Quel est le rapport de cette homothétie ?',
          answer: k,
          format: format(k),
          result: `$${t(k)}$`,
          look: 'Une homothétie de rapport $k$ multiplie les longueurs par $k$.',
          direction: `Divise le côté de l’image par le côté du premier carré.`,
          right: `$${t(b)} \\div ${t(a)} = ${t(k)}$.`,
          wrong: 'Le rapport multiplie le côté du premier carré pour donner celui de l’image.',
          lines: [`$k = ${t(b)} \\div ${t(a)} = ${t(k)}$`],
          seconds: 50,
        }),
      ],
    };
  },
};

/** L4 — a stamp turned by α each time: the stamps that close, the angle from the first to the last. */
const ferme = {
  title: 'Le tampon qui tourne',
  tags: ['rosace', 'construire', 'rotation'],
  point: 'P3',
  points: '04',
  minutes: 4,
  cases: [
    [
      'Sur un gâteau, on tamponne une fleur de sucre, puis on tourne le tampon de $15^\\circ$ autour du centre, et ainsi de suite.',
      15,
    ],
    [
      'Sur un tee-shirt, on imprime un motif, puis on tourne le cadre de $36^\\circ$ autour du centre, et ainsi de suite.',
      36,
    ],
    [
      'Sur une poterie, on presse un sceau, puis on tourne la poterie de $10^\\circ$ autour de son axe, et ainsi de suite.',
      10,
    ],
    [
      'Sur une affiche, on colle une étoile, puis on la tourne de $120^\\circ$ autour du centre, et ainsi de suite.',
      120,
    ],
    [
      'Sur un carreau, on peint un motif au pochoir, puis on tourne le pochoir de $24^\\circ$ autour du centre, et ainsi de suite.',
      24,
    ],
  ],
  build: ([statement, a]) => {
    const n = 360 / a;
    const last = (n - 1) * a;
    return {
      statement,
      questions: [
        q({
          ask: 'Combien de motifs aura la rosace quand le motif suivant retombera sur le premier ?',
          answer: n,
          result: `$${n}$`,
          look: 'La rosace se ferme quand les angles font un tour complet.',
          direction: `Cherche $n$ tel que $n \\times ${a} = 360$.`,
          right: `$360 \\div ${a} = ${n}$ motifs.`,
          wrong: `Les motifs, tournés de $${a}^\\circ$ chacun, doivent faire un tour.`,
          lines: [`$360 \\div ${a} = ${n}$`],
          seconds: 50,
        }),
        q({
          ask: 'De combien de degrés le dernier motif est-il tourné par rapport au premier ?',
          answer: last,
          result: `$${last}^\\circ$`,
          look: 'Le premier motif n’est pas tourné : on tourne une fois de moins qu’il n’y a de motifs.',
          direction: `$${n} - 1$ rotations de $${a}^\\circ$.`,
          right: `$${n - 1} \\times ${a} = ${last}^\\circ$.`,
          wrong: 'Le premier motif n’a pas tourné : compte les rotations, pas les motifs.',
          lines: [`$(${n} - 1) \\times ${a} = ${last}^\\circ$`],
          seconds: 60,
        }),
      ],
    };
  },
};

// —— level 5 ——
/** L5 — the angle and the axes of a rosace; a pinwheel has none. */
const axes = {
  title: 'L’angle et les axes',
  tags: ['rosace', 'axes de symétrie', 'angle'],
  point: 'P2',
  points: '04',
  minutes: 4,
  cases: [
    ['Une rosace a $10$ pétales identiques ; chaque pétale est symétrique.', 10, true],
    [
      'Un moulin à vent décoratif a $7$ ailes identiques ; aucune aile n’est symétrique, elles penchent toutes du même côté.',
      7,
      false,
    ],
    [
      'Une rosace a $15$ losanges identiques ; chaque losange est symétrique par rapport à la droite qui passe par le centre.',
      15,
      true,
    ],
    ['Une hélice a $3$ pales identiques ; aucune pale n’est symétrique, elles penchent toutes du même côté.', 3, false],
    ['Une rosace de vitrail a $24$ pétales identiques ; chaque pétale est symétrique.', 24, true],
  ],
  build: ([statement, n, sym]) => {
    const a = exact(360 / n);
    return {
      statement,
      questions: [
        q({
          ask: 'De quel angle, en degrés, faut-il la tourner pour qu’elle retombe sur elle-même la première fois ?',
          answer: a,
          format: format(a),
          result: `$${t(a)}^\\circ$`,
          look: 'Ses motifs identiques se partagent un tour complet.',
          direction: `$360 \\div ${n}$.`,
          right: `$360 \\div ${n} = ${t(a)}^\\circ$.`,
          wrong: 'L’angle se lit au centre : un tour partagé en parts égales.',
          lines: [`$360 \\div ${n} = ${t(a)}^\\circ$`],
          seconds: 45,
        }),
        q({
          ask: 'Combien a-t-elle d’axes de symétrie ?',
          answer: sym ? n : 0,
          result: `$${sym ? n : 0}$`,
          look: sym
            ? 'Chaque motif symétrique donne un axe qui passe par le centre.'
            : 'Plie-la le long d’une droite : ses motifs penchent tous du même côté.',
          direction: sym
            ? 'Un axe par motif, passant par le centre.'
            : 'Des motifs qui ne sont pas symétriques : aucun pli ne la fait retomber sur elle-même.',
          right: sym ? `$${n}$ axes, un par motif.` : 'Aucun axe : $0$.',
          wrong: sym
            ? 'Compte un axe pour chaque motif symétrique.'
            : 'Retomber sur elle-même en tournant ne donne pas d’axe : ses motifs ne sont pas symétriques.',
          lines: [sym ? `$${n}$ axes` : '$0$ axe'],
          seconds: 45,
        }),
      ],
    };
  },
};

/** L5 — a rosace to draw: its angle, the number of rotations, the rotation from motif 1 to motif k. */
const tracer = {
  title: 'Une rosace à tracer',
  tags: ['rosace', 'construire', 'problème'],
  point: 'P3',
  points: '05',
  minutes: 5,
  cases: [
    [
      'Pour un logo, on veut tracer une rosace de $10$ pétales identiques autour d’un point $O$, à partir d’un seul pétale.',
      10,
      6,
    ],
    [
      'Pour un vitrail, on veut tracer une rosace de $15$ losanges identiques autour d’un point $O$, à partir d’un seul losange.',
      15,
      4,
    ],
    [
      'Pour une broderie, on veut tracer une rosace de $24$ feuilles identiques autour d’un point $O$, à partir d’une seule feuille.',
      24,
      9,
    ],
    [
      'Pour une mosaïque, on veut tracer une rosace de $36$ rayons identiques autour d’un point $O$, à partir d’un seul rayon.',
      36,
      19,
    ],
    [
      'Pour une enseigne, on veut tracer une rosace de $3$ flammes identiques autour d’un point $O$, à partir d’une seule flamme.',
      3,
      3,
    ],
  ],
  build: ([statement, n, k]) => {
    const a = 360 / n;
    return {
      statement: `${statement} Les motifs sont numérotés dans le sens inverse des aiguilles d’une montre.`,
      questions: [
        q({
          ask: 'De quel angle, en degrés, faut-il tourner le motif à chaque fois ?',
          answer: a,
          result: `$${a}^\\circ$`,
          look: 'Les motifs se partagent un tour complet autour de $O$.',
          direction: `$360 \\div ${n}$.`,
          right: `$360 \\div ${n} = ${a}^\\circ$.`,
          wrong: 'L’angle n’est pas le nombre de motifs : un tour partagé en parts égales.',
          lines: [`$360 \\div ${n} = ${a}^\\circ$`],
          seconds: 45,
        }),
        q({
          ask: 'Combien de rotations faut-il faire, en partant du motif dessiné ?',
          answer: n - 1,
          result: `$${n - 1}$`,
          look: 'Le premier motif est déjà dessiné.',
          direction: `$${n}$ motifs, dont un déjà là.`,
          right: `$${n} - 1 = ${n - 1}$ rotations.`,
          wrong: 'Le motif de départ est déjà tracé : il ne compte pas dans les rotations.',
          lines: [`$${n} - 1 = ${n - 1}$`],
          seconds: 45,
        }),
        q({
          ask: `Quelle rotation de centre $O$ envoie le motif $1$ sur le motif $${k}$ ? Donne son angle en degrés.`,
          answer: (k - 1) * a,
          result: `$${(k - 1) * a}^\\circ$`,
          look: 'Des rotations de même centre s’enchaînent : leurs angles s’ajoutent.',
          direction: `$${k} - 1$ rotations de $${a}^\\circ$.`,
          right: `$${k - 1} \\times ${a} = ${(k - 1) * a}^\\circ$.`,
          wrong: `Du motif $1$ au motif $${k}$, il y a $${k} - 1$ pas.`,
          lines: [`$(${k} - 1) \\times ${a} = ${(k - 1) * a}^\\circ$`],
          seconds: 60,
        }),
      ],
    };
  },
};

export default {
  levels: {
    1: [angle, frise],
    2: [combien, demiTour],
    3: [reflet, chaine],
    4: [gigogne, ferme],
    5: [axes, tracer],
  },
};
