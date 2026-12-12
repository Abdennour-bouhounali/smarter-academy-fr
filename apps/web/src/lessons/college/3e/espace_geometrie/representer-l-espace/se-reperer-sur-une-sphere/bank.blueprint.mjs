/**
 * THE EXERCISE FAMILIES of lesson `se-reperer-sur-une-sphere` — compiled into the 50 sheets of
 * `content/practice/3e/se-reperer-sur-une-sphere/` by `npm run lesson:build -- se-reperer-sur-une-sphere --only bank`.
 * Every answer is COMPUTED from the case: a great circle or a small one, a latitude and a longitude read with their
 * letters, the shortest of two flights, a point found at the crossing of a parallel and a meridian, the gap between two
 * longitudes or two latitudes, the point diametrically opposite, an arc of the equator or of a meridian. Own
 * situations — a ball, a globe, planes, buoys, a tunnel through the Earth — none of the lesson's game (the pen pals,
 * their towns, the hoops, the brass meridian). Coordinates of no real town. Typed answers are whole numbers or codes.
 */
const INT = 'Un nombre entier';
const CODE2 = 'Un nombre : 1 ou 2';
const CODE4 = 'Un nombre : 1, 2, 3 ou 4';
const q = (o) => ({ type: 'rational', format: INT, seconds: 60, ...o });
/** A number in a formula, thousands set apart. */
const t = (v) => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');
const deg = (v) => `$${v}^\\circ$`;
/** A coordinate written in a formula: « $21^\circ\,\text{S}$ ». */
const co = (v, letter) => `$${v}^\\circ\\,\\text{${letter}}$`;
/** A pair of coordinates, LaTeX without its dollars: « (21^\circ\,\text{S} ; 55^\circ\,\text{E}) ». */
const pair = (la, ns, lo, eo) => `(${la}^\\circ\\,\\text{${ns}} ; ${lo}^\\circ\\,\\text{${eo}})`;

/** A question answered by a code: `words[0]` is the right one, `order` says where each word stands. */
const codeQ = ({ ask, words, order = [0, 1], ...more }) => {
  const code = order.indexOf(0) + 1;
  return q({
    ask: `${ask} Écris ${order.map((k, i) => `$${i + 1}$ pour « ${words[k]} »`).join(', ')}.`,
    answer: code,
    result: `${code} (${words[0]})`,
    format: order.length === 2 ? CODE2 : CODE4,
    seconds: 45,
    ...more,
  });
};
const SWAP = [
  [0, 1],
  [1, 0],
];

// —— level 1 ——
/** L1 — a circle drawn on a ball: great or small; the radius of a great circle. */
const cercle = {
  title: 'Grand cercle ou petit cercle',
  tags: ['sphère', 'grand cercle', 'parallèle', 'méridien'],
  point: 'P1',
  points: '02',
  minutes: 3,
  cases: [
    [25, 'l’équateur', true, 0],
    [38, 'le parallèle de latitude $42^\\circ$ N', false, 1],
    [14, 'un cercle de centre $O$', true, 1],
    [63, 'un méridien prolongé en un cercle qui passe par les deux pôles', true, 0],
    [27, 'un cercle dont le centre est à $11$ cm de $O$', false, 1],
  ],
  build: ([R, what, great, o]) => ({
    statement: `Une sphère de centre $O$ a un rayon de $${R}$ cm. On trace sur elle ${what}.`,
    questions: [
      codeQ({
        ask: 'Ce cercle est-il un grand cercle de la sphère ?',
        words: great ? ['oui', 'non'] : ['non', 'oui'],
        order: SWAP[great ? o : 1 - o],
        look: 'Un grand cercle a le même centre que la sphère.',
        direction: 'Cherche où est le centre du cercle tracé : au centre $O$, ou ailleurs ?',
        right: great
          ? 'Son centre est $O$ : c’est un grand cercle, aussi grand que la sphère.'
          : 'Son centre n’est pas $O$ : c’est un petit cercle, plus petit que la sphère.',
        wrong: 'Un cercle est un grand cercle seulement si son centre est le centre de la sphère.',
        lines: [
          great ? 'Le centre du cercle est $O$ : grand cercle.' : 'Le centre du cercle n’est pas $O$ : petit cercle.',
        ],
      }),
      q({
        ask: 'Quel est le rayon d’un grand cercle de cette sphère, en cm ?',
        answer: R,
        result: `$${R}$ cm`,
        look: 'Un grand cercle a le même centre et le même rayon que la sphère.',
        direction: 'Relis le rayon de la sphère.',
        right: `Un grand cercle a le rayon de la sphère : $${R}$ cm.`,
        wrong: 'Le rayon d’un grand cercle est celui de la sphère, ni plus, ni moins.',
        lines: [`Rayon d’un grand cercle : $${R}$ cm.`],
        seconds: 40,
      }),
    ],
  }),
};

/** A point described by its parallel and its meridian, in words. */
const described = ([la, ns, lo, eo]) =>
  `Sur un globe, le point $M$ est à ${deg(la)} au ${ns === 'N' ? 'nord' : 'sud'} de l’équateur, le long de son méridien. Ce méridien coupe l’équateur à ${deg(lo)} à l’${eo === 'E' ? 'est' : 'ouest'} du méridien de Greenwich.`;

/** L1 — a point described: its latitude, then N or S. */
const latitude = {
  title: 'La latitude d’un point',
  tags: ['latitude', 'coordonnées géographiques'],
  point: 'P2',
  points: '02',
  minutes: 3,
  cases: [
    [25, 'N', 38, 'E', 0],
    [42, 'S', 105, 'O', 1],
    [63, 'N', 74, 'O', 1],
    [8, 'S', 130, 'E', 0],
    [52, 'N', 145, 'E', 1],
  ],
  build: ([la, ns, lo, eo, o]) => ({
    statement: described([la, ns, lo, eo]),
    questions: [
      q({
        ask: 'Quelle est la latitude de $M$, en degrés ?',
        answer: la,
        result: co(la, ns),
        look: 'La latitude se compte depuis l’équateur, le long du méridien du point.',
        direction: 'Cherche de combien de degrés $M$ est au nord ou au sud de l’équateur.',
        right: `$M$ est à ${deg(la)} de l’équateur : sa latitude est ${co(la, ns)}.`,
        wrong: 'La latitude part de l’équateur, pas du méridien de Greenwich ni du pôle.',
        lines: [`Latitude : ${co(la, ns)}.`],
      }),
      codeQ({
        ask: 'Quelle lettre accompagne cette latitude ?',
        words: ns === 'N' ? ['N', 'S'] : ['S', 'N'],
        order: SWAP[o],
        look: 'N pour un point au nord de l’équateur, S pour un point au sud.',
        direction: 'Relis de quel côté de l’équateur est $M$.',
        right: `$M$ est au ${ns === 'N' ? 'nord' : 'sud'} de l’équateur : ${ns}.`,
        wrong: 'La lettre dit de quel côté de l’équateur est le point.',
        lines: [`$M$ est au ${ns === 'N' ? 'nord' : 'sud'} : ${ns}.`],
      }),
    ],
  }),
};

// —— level 2 ——
/** L2 — a point described: its longitude, then E or O. */
const longitude = {
  title: 'La longitude d’un point',
  tags: ['longitude', 'coordonnées géographiques', 'méridien de Greenwich'],
  point: 'P2',
  points: '02',
  minutes: 3,
  cases: [
    [33, 'S', 24, 'E', 1],
    [71, 'N', 95, 'O', 0],
    [46, 'S', 112, 'E', 0],
    [27, 'N', 86, 'O', 1],
    [58, 'S', 9, 'E', 1],
  ],
  build: ([la, ns, lo, eo, o]) => ({
    statement: described([la, ns, lo, eo]),
    questions: [
      q({
        ask: 'Quelle est la longitude de $M$, en degrés ?',
        answer: lo,
        result: co(lo, eo),
        look: 'La longitude se lit sur l’équateur, depuis le méridien de Greenwich.',
        direction: 'Cherche où le méridien de $M$ coupe l’équateur.',
        right: `Le méridien de $M$ coupe l’équateur à ${deg(lo)} de Greenwich : sa longitude est ${co(lo, eo)}.`,
        wrong: 'La longitude se compte le long de l’équateur, pas le long du méridien du point.',
        lines: [`Longitude : ${co(lo, eo)}.`],
      }),
      codeQ({
        ask: 'Quelle lettre accompagne cette longitude ?',
        words: eo === 'E' ? ['E', 'O'] : ['O', 'E'],
        order: SWAP[o],
        look: 'E pour un point à l’est du méridien de Greenwich, O pour un point à l’ouest.',
        direction: 'Relis de quel côté du méridien de Greenwich est le méridien de $M$.',
        right: `Le méridien de $M$ est à l’${eo === 'E' ? 'est' : 'ouest'} de Greenwich : ${eo}.`,
        wrong: 'La lettre dit de quel côté du méridien de Greenwich est le point.',
        lines: [`À l’${eo === 'E' ? 'est' : 'ouest'} de Greenwich : ${eo}.`],
      }),
    ],
  }),
};

/** The Earth's radius the flights are computed on (km). */
const EARTH = 6370;
const rad = (d) => (d * Math.PI) / 180;
const ten = (v) => Math.round(v / 10) * 10;
/** Along the parallel of latitude c, over a gap of g degrees of longitude (km, to ten). */
const alongParallel = (c, g) => ten(2 * Math.PI * EARTH * Math.cos(rad(c)) * (g / 360));
/** Along the great circle through the same two points (km, to ten). */
const alongGreat = (c, g) => {
  const cos = Math.sin(rad(c)) ** 2 + Math.cos(rad(c)) ** 2 * Math.cos(rad(g));
  return ten(EARTH * Math.acos(cos));
};
/** L2 — two towns on one parallel: two flights, the shortest. */
const chemin = {
  title: 'Le plus court chemin',
  tags: ['grand cercle', 'plus court chemin', 'parallèle'],
  point: 'P1',
  points: '02',
  minutes: 4,
  cases: [
    [50, 70, 0],
    [40, 100, 1],
    [60, 90, 1],
    [35, 120, 0],
    [45, 80, 1],
  ],
  build: ([c, g, o]) => {
    const p = alongParallel(c, g);
    const r = alongGreat(c, g);
    return {
      statement: `Deux aéroports $A$ et $B$ sont sur le parallèle de latitude $${c}^\\circ$ N, à $${g}^\\circ$ de longitude l’un de l’autre. Un avion peut suivre ce parallèle : environ $${t(p)}$ km. Il peut aussi suivre l’arc du grand cercle qui passe par $A$ et $B$ : environ $${t(r)}$ km.`,
      questions: [
        codeQ({
          ask: 'Quel trajet est le plus court ?',
          words: ['l’arc de grand cercle', 'le parallèle'],
          order: SWAP[o],
          look: 'Sur une sphère, le plus court chemin entre deux points suit un grand cercle.',
          direction: 'Compare les deux longueurs.',
          right: `$${t(r)}$ km contre $${t(p)}$ km : l’arc de grand cercle est le plus court.`,
          wrong: 'Un parallèle, sauf l’équateur, est un petit cercle : il ne donne pas le plus court chemin.',
          lines: [`$${t(r)} < ${t(p)}$ : l’arc de grand cercle.`],
        }),
        q({
          ask: 'De combien de kilomètres ce trajet est-il plus court ?',
          answer: p - r,
          result: `$${t(p - r)}$ km`,
          look: 'Un écart se trouve par une soustraction.',
          direction: 'Retranche la longueur la plus courte de la plus longue.',
          right: `$${t(p)} - ${t(r)} = ${t(p - r)}$ km de moins.`,
          wrong: 'Retranche la plus petite longueur de la plus grande.',
          lines: [`$${t(p)} - ${t(r)} = ${t(p - r)}$ km`],
        }),
      ],
    };
  },
};

// —— level 3 ——
/** Four points of a globe, at crossings; the two asked are given by their coordinates. */
const placer = {
  title: 'Placer un point',
  tags: ['latitude', 'longitude', 'parallèle', 'méridien', 'placer un point'],
  point: 'P3',
  points: '02',
  minutes: 4,
  // [latitude, N/S, longitude, E/O] of the target, then the order the four crossings are written in, then a 2nd asked
  cases: [
    [[34, 'N', 76, 'E'], [0, 1, 2, 3], 2],
    [[48, 'S', 29, 'O'], [2, 0, 3, 1], 1],
    [[16, 'S', 103, 'E'], [1, 3, 0, 2], 3],
    [[57, 'N', 41, 'O'], [3, 2, 1, 0], 1],
    [[23, 'N', 138, 'O'], [1, 0, 2, 3], 2],
  ],
  build: ([[la, ns, lo, eo], order, second]) => {
    const other = { N: 'S', S: 'N', E: 'O', O: 'E' };
    // the four crossings: the target, N/S swapped, E/O swapped, both swapped
    const all = [
      [la, ns, lo, eo],
      [la, other[ns], lo, eo],
      [la, ns, lo, other[eo]],
      [la, other[ns], lo, other[eo]],
    ];
    const pts = order.map((k) => all[k]);
    const names = ['A', 'B', 'C', 'D'];
    const what = (p) => `du parallèle ${co(p[0], p[1])} et du méridien ${co(p[2], p[3])}`;
    const ask = (p) =>
      `Quel point a pour latitude ${co(p[0], p[1])} et pour longitude ${co(p[2], p[3])} ? Écris $1$ pour $A$, $2$ pour $B$, $3$ pour $C$, $4$ pour $D$.`;
    const target = all[0];
    const asked2 = all[second];
    const codeOf = (p) => pts.indexOf(p) + 1;
    const one = (p) => {
      const n = codeOf(p);
      return q({
        ask: ask(p),
        answer: n,
        result: `${n} (le point $${names[n - 1]}$)`,
        format: CODE4,
        look: 'Le point est au croisement du parallèle de sa latitude et du méridien de sa longitude.',
        direction:
          'Cherche le parallèle de la latitude, puis, sur lui, le méridien de la longitude, avec leurs lettres.',
        right: `Le parallèle ${co(p[0], p[1])} et le méridien ${co(p[2], p[3])} se croisent en $${names[n - 1]}$.`,
        wrong:
          'Vérifie les deux nombres ET les deux lettres : la latitude va avec le parallèle, la longitude avec le méridien.',
        lines: [`Le parallèle ${co(p[0], p[1])} et le méridien ${co(p[2], p[3])} se croisent en $${names[n - 1]}$.`],
        seconds: 60,
      });
    };
    return {
      statement: `Sur un globe, on a planté quatre punaises. ${pts.map((p, i) => `$${names[i]}$ est au croisement ${what(p)}.`).join(' ')}`,
      questions: [one(target), one(asked2)],
    };
  },
};

/** The gap between two longitudes, the short way round (degrees). */
const lonGap = (a, ea, b, eb) => {
  const x = ea === 'E' ? a : -a;
  const y = eb === 'E' ? b : -b;
  const d = Math.abs(x - y);
  return Math.min(d, 360 - d);
};
/** L3 — two points of one parallel: same parallel, the gap between their longitudes. */
const ecartLon = {
  title: 'Deux points d’un même parallèle',
  tags: ['longitude', 'parallèle', 'méridien 180°'],
  point: 'P3',
  points: '02',
  minutes: 4,
  cases: [
    [36, 'N', 25, 'E', 98, 'E', 0],
    [44, 'S', 37, 'E', 52, 'O', 1],
    [18, 'N', 174, 'E', 159, 'O', 1],
    [61, 'S', 83, 'O', 26, 'O', 0],
    [29, 'N', 147, 'O', 141, 'E', 1],
  ],
  build: ([la, ns, a, ea, b, eb, o]) => {
    const g = lonGap(a, ea, b, eb);
    const same = ea === eb;
    const across = !same && a + b > 180;
    return {
      statement: `Un bateau part du point $P\\,${pair(la, ns, a, ea)}$ et suit un parallèle jusqu’au point $Q\\,${pair(la, ns, b, eb)}$, par le chemin le plus court le long de ce parallèle.`,
      questions: [
        codeQ({
          ask: 'Les points $P$ et $Q$ sont sur…',
          words: ['le même parallèle', 'le même méridien'],
          order: SWAP[o],
          look: 'Un parallèle réunit les points de même latitude, un méridien ceux de même longitude.',
          direction: 'Compare les latitudes, puis les longitudes.',
          right: `Même latitude, ${co(la, ns)} : le même parallèle.`,
          wrong: 'Deux longitudes différentes : ce ne peut pas être le même méridien.',
          lines: [`Même latitude ${co(la, ns)} : le même parallèle.`],
        }),
        q({
          ask: 'De combien de degrés de longitude le bateau tourne-t-il autour de l’axe de la Terre ?',
          answer: g,
          result: deg(g),
          look: same
            ? 'Les deux longitudes sont du même côté de Greenwich.'
            : 'Une longitude est E, l’autre O : elles sont de part et d’autre d’un méridien.',
          direction: same
            ? 'Retranche la plus petite longitude de la plus grande.'
            : across
              ? 'Le chemin le plus court passe par le méridien $180^\\circ$ : compte jusqu’à $180^\\circ$ de chaque côté.'
              : 'Le chemin le plus court passe par le méridien de Greenwich : ajoute les deux longitudes.',
          right: same
            ? `$${Math.max(a, b)} - ${Math.min(a, b)} = ${g}$ : ${deg(g)}.`
            : across
              ? `$(180 - ${a}) + (180 - ${b}) = ${g}$ : ${deg(g)}, en passant par $180^\\circ$.`
              : `$${a} + ${b} = ${g}$ : ${deg(g)}, en passant par Greenwich.`,
          wrong: 'Regarde les lettres E et O avant de calculer, et prends le chemin le plus court.',
          lines: [
            same
              ? `$${Math.max(a, b)} - ${Math.min(a, b)} = ${g}$`
              : across
                ? `$(180 - ${a}) + (180 - ${b}) = ${g}$`
                : `$${a} + ${b} = ${g}$`,
          ],
        }),
      ],
    };
  },
};

// —— level 4 ——
/** L4 — two points of one meridian: same meridian, the gap between their latitudes. */
const ecartLat = {
  title: 'Deux points d’un même méridien',
  tags: ['latitude', 'méridien', 'équateur'],
  point: 'P2',
  points: '03',
  minutes: 4,
  cases: [
    [53, 'N', 19, 'N', 67, 'E', 1],
    [24, 'N', 39, 'S', 118, 'O', 0],
    [72, 'S', 14, 'S', 43, 'E', 0],
    [37, 'S', 46, 'N', 152, 'E', 1],
    [65, 'N', 28, 'S', 91, 'O', 1],
  ],
  build: ([a, na, b, nb, lo, eo, o]) => {
    const g = na === nb ? Math.abs(a - b) : a + b;
    return {
      statement: `Une bouée dérive le long d’un méridien, du point $R\\,${pair(a, na, lo, eo)}$ au point $S\\,${pair(b, nb, lo, eo)}$.`,
      questions: [
        codeQ({
          ask: 'Les points $R$ et $S$ sont sur…',
          words: ['le même méridien', 'le même parallèle'],
          order: SWAP[o],
          look: 'Un méridien réunit les points de même longitude.',
          direction: 'Compare les longitudes, puis les latitudes.',
          right: `Même longitude, ${co(lo, eo)} : le même méridien.`,
          wrong: 'Deux latitudes différentes : ce ne peut pas être le même parallèle.',
          lines: [`Même longitude ${co(lo, eo)} : le même méridien.`],
        }),
        q({
          ask: 'De combien de degrés de latitude la bouée a-t-elle dérivé ?',
          answer: g,
          result: deg(g),
          look:
            na === nb
              ? 'Les deux points sont du même côté de l’équateur.'
              : 'Un point est au nord, l’autre au sud : la bouée traverse l’équateur.',
          direction:
            na === nb
              ? 'Retranche la plus petite latitude de la plus grande.'
              : 'Ajoute les degrés de chaque côté de l’équateur.',
          right:
            na === nb
              ? `$${Math.max(a, b)} - ${Math.min(a, b)} = ${g}$ : ${deg(g)}.`
              : `$${a} + ${b} = ${g}$ : ${deg(g)}.`,
          wrong: 'Regarde les lettres N et S : traverse-t-elle l’équateur ?',
          lines: [na === nb ? `$${Math.max(a, b)} - ${Math.min(a, b)} = ${g}$` : `$${a} + ${b} = ${g}$`],
        }),
      ],
    };
  },
};

/** L4 — a tunnel through the centre: the point diametrically opposite, its four parts. */
const antipode = {
  title: 'Le point diamétralement opposé',
  tags: ['latitude', 'longitude', 'centre de la sphère', 'antipode'],
  point: 'P3',
  points: '03',
  minutes: 5,
  cases: [
    [32, 'N', 64, 'E', 0],
    [49, 'S', 117, 'O', 1],
    [13, 'N', 151, 'O', 1],
    [68, 'S', 23, 'E', 0],
    [41, 'N', 96, 'E', 1],
  ],
  build: ([la, ns, lo, eo, o]) => {
    const other = { N: 'S', S: 'N', E: 'O', O: 'E' };
    const lo2 = 180 - lo;
    return {
      statement: `On imagine un tunnel tout droit qui traverse la Terre en passant par son centre. Il part du point $M\\,${pair(la, ns, lo, eo)}$ et ressort au point $M'$, diamétralement opposé. $M'$ est aussi loin de l’équateur que $M$, de l’autre côté ; son méridien et celui de $M$ forment un grand cercle.`,
      questions: [
        q({
          ask: "Quelle est la latitude de $M'$, en degrés ?",
          answer: la,
          result: co(la, other[ns]),
          look: "$M'$ est aussi loin de l’équateur que $M$.",
          direction: 'Le nombre de degrés reste le même ; seule la lettre change.',
          right: `$M'$ est à ${deg(la)} de l’équateur : sa latitude est ${co(la, other[ns])}.`,
          wrong: "Le tunnel passe par le centre : $M'$ est à la même distance de l’équateur que $M$.",
          lines: [`Latitude de $M'$ : ${co(la, other[ns])}.`],
        }),
        codeQ({
          ask: "Quelle lettre accompagne la latitude de $M'$ ?",
          words: [other[ns], ns],
          order: SWAP[o],
          look: 'Le centre de la Terre est sur le plan de l’équateur : le tunnel le traverse.',
          direction: `$M$ est au ${ns === 'N' ? 'nord' : 'sud'} : $M'$ est de l’autre côté.`,
          right: `$M'$ est au ${ns === 'N' ? 'sud' : 'nord'} de l’équateur : ${other[ns]}.`,
          wrong: 'Le tunnel traverse l’équateur : la lettre change.',
          lines: [`$M'$ est au ${ns === 'N' ? 'sud' : 'nord'} : ${other[ns]}.`],
        }),
        q({
          ask: "Quelle est la longitude de $M'$, en degrés ?",
          answer: lo2,
          result: co(lo2, other[eo]),
          look: "Le méridien de $M$ et celui de $M'$ forment un demi-tour : $180^\\circ$ en tout.",
          direction: `Il manque à ${deg(lo)} pour faire $180^\\circ$ : calcule $180 - ${lo}$.`,
          right: `$180 - ${lo} = ${lo2}$ : la longitude de $M'$ est ${co(lo2, other[eo])}.`,
          wrong:
            'Les deux méridiens forment un grand cercle : leurs longitudes, de part et d’autre, font $180^\\circ$ ensemble.',
          lines: [`$180 - ${lo} = ${lo2}$ : ${co(lo2, other[eo])}.`],
        }),
        codeQ({
          ask: "Quelle lettre accompagne la longitude de $M'$ ?",
          words: [other[eo], eo],
          order: SWAP[1 - o],
          look: 'Le grand cercle des deux méridiens passe d’un côté de Greenwich à l’autre.',
          direction: `$M$ est à l’${eo === 'E' ? 'est' : 'ouest'} : $M'$ est de l’autre côté.`,
          right: `$M'$ est à l’${eo === 'E' ? 'ouest' : 'est'} de Greenwich : ${other[eo]}.`,
          wrong: 'Le méridien opposé est de l’autre côté de Greenwich : la lettre change.',
          lines: [`$M'$ est à l’${eo === 'E' ? 'ouest' : 'est'} : ${other[eo]}.`],
        }),
      ],
    };
  },
};

// —— level 5 ——
/** The length of the equator, a great circle of the Earth (km), and of a meridian from pole to pole. */
const EQUATOR = 40000;
const HALF = 20000;
/** L5 — two buoys on the equator: the gap of their longitudes, the length of the arc. */
const arcEquateur = {
  title: 'Un arc de l’équateur',
  tags: ['équateur', 'grand cercle', 'longitude', 'proportionnalité'],
  point: 'P2',
  points: '04',
  minutes: 6,
  heading: 'Exercice',
  cases: [
    [17, 'E', 28, 'O'],
    [36, 'O', 45, 'O'],
    [12, 'E', 111, 'E'],
    [168, 'E', 165, 'O'],
    [74, 'E', 88, 'O'],
  ],
  build: ([a, ea, b, eb]) => {
    const g = lonGap(a, ea, b, eb);
    const km = (g * EQUATOR) / 360;
    if (!Number.isInteger(km)) throw new Error(`bank: arc of ${g}° is not whole`);
    return {
      statement: `On assimile la Terre à une sphère. L’équateur, un grand cercle, mesure $${t(EQUATOR)}$ km. Deux bouées sont sur l’équateur : $A$ à la longitude ${co(a, ea)}, $B$ à la longitude ${co(b, eb)}.`,
      questions: [
        q({
          ask: 'Quel est l’écart de longitude entre $A$ et $B$, par le chemin le plus court, en degrés ?',
          answer: g,
          result: deg(g),
          look: 'Regarde les lettres : du même côté de Greenwich, ou de part et d’autre ?',
          direction:
            'Même lettre : retranche. Lettres différentes : ajoute, puis vérifie qu’on ne dépasse pas $180^\\circ$.',
          right: `L’écart de longitude est de ${deg(g)}.`,
          wrong: 'Une longitude E et une longitude O sont de part et d’autre d’un méridien : on ajoute.',
          lines: [`Écart : ${deg(g)}.`],
          seconds: 60,
        }),
        q({
          ask: 'Quelle est la longueur de l’arc d’équateur entre $A$ et $B$, en km ?',
          answer: km,
          result: `$${t(km)}$ km`,
          look: 'La longueur de l’arc est proportionnelle à son angle : $360^\\circ$ pour tout l’équateur.',
          direction: `Calcule $\\dfrac{${g}}{360} \\times ${t(EQUATOR)}$.`,
          right: `$\\dfrac{${g}}{360} \\times ${t(EQUATOR)} = ${t(km)}$ km.`,
          wrong: 'Un tour complet, $360^\\circ$, mesure toute la longueur de l’équateur : l’arc en est une part.',
          lines: [`$\\dfrac{${g}}{360} \\times ${t(EQUATOR)} = ${t(km)}$ km`],
          seconds: 120,
        }),
      ],
    };
  },
};

/** L5 — a point and its meridian: the arc to the equator, the arc to the pole of its hemisphere. */
const arcMeridien = {
  title: 'Un arc de méridien',
  tags: ['méridien', 'latitude', 'grand cercle', 'proportionnalité'],
  point: 'P2',
  points: '04',
  minutes: 6,
  heading: 'Exercice',
  cases: [
    [27, 'N', 58, 'E'],
    [45, 'S', 132, 'O'],
    [63, 'N', 7, 'O'],
    [36, 'S', 81, 'E'],
    [54, 'N', 119, 'O'],
  ],
  build: ([la, ns, lo, eo]) => {
    const toEq = (la * HALF) / 180;
    const toPole = ((90 - la) * HALF) / 180;
    if (!Number.isInteger(toEq) || !Number.isInteger(toPole)) throw new Error(`bank: arc of ${la}° is not whole`);
    const pole = ns === 'N' ? 'Nord' : 'Sud';
    return {
      statement: `On assimile la Terre à une sphère. Un méridien mesure $${t(HALF)}$ km du pôle Nord au pôle Sud, soit $180^\\circ$. Un randonneur est au point $M\\,${pair(la, ns, lo, eo)}$.`,
      questions: [
        q({
          ask: 'Quelle distance sépare $M$ de l’équateur, le long de son méridien, en km ?',
          answer: toEq,
          result: `$${t(toEq)}$ km`,
          look: 'La latitude est l’angle de l’arc entre l’équateur et $M$ : l’arc lui est proportionnel.',
          direction: `Calcule $\\dfrac{${la}}{180} \\times ${t(HALF)}$.`,
          right: `$\\dfrac{${la}}{180} \\times ${t(HALF)} = ${t(toEq)}$ km.`,
          wrong: '$180^\\circ$ de méridien mesurent toute la longueur donnée : la latitude en prend une part.',
          lines: [`$\\dfrac{${la}}{180} \\times ${t(HALF)} = ${t(toEq)}$ km`],
          seconds: 120,
        }),
        q({
          ask: `Quelle distance sépare $M$ du pôle ${pole}, le long de son méridien, en km ?`,
          answer: toPole,
          result: `$${t(toPole)}$ km`,
          look: `De l’équateur au pôle ${pole}, il y a $90^\\circ$.`,
          direction: `L’arc de $M$ au pôle mesure $90 - ${la}$ degrés.`,
          right: `$90 - ${la} = ${90 - la}$ ; $\\dfrac{${90 - la}}{180} \\times ${t(HALF)} = ${t(toPole)}$ km.`,
          wrong: 'Du pôle à l’équateur il y a $90^\\circ$ : retire d’abord la latitude de $M$.',
          lines: [`$\\dfrac{${90 - la}}{180} \\times ${t(HALF)} = ${t(toPole)}$ km`],
          seconds: 120,
        }),
      ],
    };
  },
};

export default {
  levels: {
    1: [cercle, latitude],
    2: [longitude, chemin],
    3: [placer, ecartLon],
    4: [ecartLat, antipode],
    5: [arcEquateur, arcMeridien],
  },
};
