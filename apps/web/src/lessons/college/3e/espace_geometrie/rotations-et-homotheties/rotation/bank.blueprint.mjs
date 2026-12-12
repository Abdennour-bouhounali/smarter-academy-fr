/**
 * THE EXERCISE FAMILIES of lesson `rotation` — compiled into the 50 sheets of `content/practice/3e/rotation/` by
 * `npm run lesson:build -- rotation --only bank`.
 * Every answer is COMPUTED from the case: a distance to the centre kept, the angle of the other sens, the coordinates of
 * an image by a quarter turn about the origin, in each sens, the angle between a segment and its image, a length, an
 * angle or an area reported from the homologous element, the angle and the totals of identical pieces around a centre.
 * Everyday situations — a carousel, a clock, a windmill, a ventilator, a tiled floor, a cake cut in parts — none of the
 * lesson's game (the fun fair's wheel, its crane, its sun). No money.
 */
const INT = 'Un nombre entier';
const REL = 'Un nombre entier relatif';
const DEC = 'Un nombre décimal';
/** A number in a formula: a decimal comma, thousands set apart, the minus sign. */
const t = (v) => {
  const s = String(Math.abs(v));
  const [whole, frac] = s.split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');
  return `${v < 0 ? '-' : ''}${frac ? `${grouped}{,}${frac}` : grouped}`;
};
const q = (o) => ({ type: 'rational', format: INT, seconds: 60, ...o });
const exact = (v) => Math.round(v * 1e6) / 1e6;
const format = (v) => (Number.isInteger(v) ? (v < 0 ? REL : INT) : DEC);
const SENS = {
  cw: 'dans le sens des aiguilles d’une montre',
  ccw: 'dans le sens inverse des aiguilles d’une montre',
};
/** A quarter turn about the origin: ↺ (x ; y) → (−y ; x), ↻ (x ; y) → (y ; −x). Exact. */
const quarter = ([x, y], sens) => (sens === 'ccw' ? [-y, x] : [y, -x]);

// —— level 1 ——
/** L1 — the distance to the centre is kept. */
const distance = {
  title: 'La distance au centre',
  tags: ['rotation', 'image d’un point', 'distance'],
  point: 'P1',
  points: '02',
  minutes: 2,
  cases: [
    ['Le siège $S$ d’un carrousel est à $3{,}5$ m de l’axe $O$ du carrousel.', 'S', 3.5, 'm', 140],
    ['L’extrémité $A$ de l’aiguille d’une horloge est à $27$ cm du centre $O$ du cadran.', 'A', 27, 'cm', 30],
    ['Le bout $B$ d’une pale d’éolienne est à $44$ m du moyeu $O$.', 'B', 44, 'm', 120],
    ['Un point $P$ d’un disque vinyle est à $14{,}5$ cm du centre $O$ du disque.', 'P', 14.5, 'cm', 45],
    ['La poignée $H$ d’une porte tournante est à $1{,}2$ m de l’axe $O$ de la porte.', 'H', 1.2, 'm', 72],
  ],
  build: ([statement, P, d, u, a]) => ({
    statement: `${statement} Le point $${P}$ tourne de $${a}^\\circ$ autour de $O$ : il arrive en $${P}'$.`,
    questions: [
      q({
        ask: `Combien mesure $O${P}'$, en ${u} ?`,
        answer: d,
        format: format(d),
        result: `$${t(d)}$ ${u}`,
        look: 'Pendant la rotation, le point se déplace sur un cercle de centre $O$.',
        direction: `Tous les points du cercle sont à la même distance de $O$ que $${P}$.`,
        right: `Une rotation garde la distance au centre : $O${P}' = O${P} = ${t(d)}$ ${u}.`,
        wrong: 'La distance au centre ne change pas quand le point tourne.',
        lines: [`$O${P}' = O${P} = ${t(d)}$ ${u}`],
        seconds: 40,
      }),
      q({
        ask: `Combien mesure l’angle $\\widehat{${P}O${P}'}$, en degrés ?`,
        answer: a,
        result: `$${a}^\\circ$`,
        look: 'L’angle se lit au centre, entre la position de départ et celle d’arrivée.',
        direction: 'C’est l’angle dont le point a tourné.',
        right: `$\\widehat{${P}O${P}'} = ${a}^\\circ$ : l’angle de la rotation.`,
        wrong: 'L’angle se mesure au centre $O$, pas sur le chemin parcouru.',
        lines: [`$\\widehat{${P}O${P}'} = ${a}^\\circ$`],
        seconds: 40,
      }),
    ],
  }),
};

/** L1 — the same image, in the other sens: 360° − α. */
const autreSens = {
  title: 'Dans l’autre sens',
  tags: ['rotation', 'sens', 'angle'],
  point: 'P1',
  points: '02',
  minutes: 2,
  cases: [
    ['Un tourniquet tourne de $110^\\circ$ dans le sens des aiguilles d’une montre.', 110],
    ['Une girouette tourne de $45^\\circ$ dans le sens inverse des aiguilles d’une montre.', 45],
    ['Le plateau d’un four à micro-ondes tourne de $150^\\circ$ dans le sens des aiguilles d’une montre.', 150],
    ['Une manivelle tourne de $25^\\circ$ dans le sens inverse des aiguilles d’une montre.', 25],
    ['Une roue de vélo tourne de $200^\\circ$ dans le sens des aiguilles d’une montre.', 200],
  ],
  build: ([statement, a]) => ({
    statement,
    questions: [
      q({
        ask: 'De combien de degrés aurait-il fallu tourner dans l’autre sens pour arriver au même endroit ?',
        answer: 360 - a,
        result: `$${360 - a}^\\circ$`,
        look: 'Les deux rotations, l’une dans un sens et l’autre dans l’autre, font ensemble un tour complet.',
        direction: `Un tour complet mesure $360^\\circ$ : calcule $360 - ${a}$.`,
        right: `$360 - ${a} = ${360 - a}$ : $${360 - a}^\\circ$ dans l’autre sens.`,
        wrong: 'Tourner du même angle dans l’autre sens n’arrive pas au même endroit, sauf pour un demi-tour.',
        lines: [`$360 - ${a} = ${360 - a}^\\circ$`],
        seconds: 45,
      }),
    ],
  }),
};

// —— level 2 ——
/** L2 — a quarter turn about the origin on a grid: the image's two coordinates. */
const quart = {
  title: 'Un quart de tour sur un quadrillage',
  tags: ['rotation', 'quadrillage', 'coordonnées'],
  point: 'P1',
  points: '03',
  minutes: 3,
  cases: [
    [[3, 2], 'ccw', 'A'],
    [[4, -1], 'cw', 'B'],
    [[-2, 5], 'ccw', 'C'],
    [[6, 3], 'cw', 'D'],
    [[-4, -3], 'ccw', 'E'],
  ],
  build: ([p, sens, P]) => {
    const [x, y] = quarter(p, sens);
    return {
      statement: `Dans un repère d’origine $O$, le point $${P}$ a pour coordonnées $(${t(p[0])} ; ${t(p[1])})$. On le fait tourner d’un quart de tour autour de $O$, ${SENS[sens]}. Il arrive en $${P}'$.`,
      questions: [
        q({
          ask: `Quelle est l’abscisse de $${P}'$ ?`,
          answer: x,
          format: REL,
          result: `$${t(x)}$`,
          look:
            'Dessine le rectangle de sommets $O$ et $' +
            P +
            '$ sur le quadrillage, puis fais-le tourner d’un quart de tour.',
          direction:
            sens === 'ccw'
              ? 'Dans ce sens, le point $(x ; y)$ arrive en $(-y ; x)$.'
              : 'Dans ce sens, le point $(x ; y)$ arrive en $(y ; -x)$.',
          right: `$${P}'$ a pour abscisse $${t(x)}$.`,
          wrong: 'Vérifie le sens : un quart de tour dans l’autre sens donne le point opposé.',
          lines: [`$${P}(${t(p[0])} ; ${t(p[1])}) \\mapsto ${P}'(${t(x)} ; ${t(y)})$`],
          seconds: 60,
        }),
        q({
          ask: `Quelle est l’ordonnée de $${P}'$ ?`,
          answer: y,
          format: REL,
          result: `$${t(y)}$`,
          look: 'Les deux coordonnées échangent leur place, et l’une change de signe.',
          direction: 'Le rectangle tourné garde ses deux côtés : seule leur direction change.',
          right: `$${P}'(${t(x)} ; ${t(y)})$.`,
          wrong: 'Une rotation garde la distance à $O$ : les deux nombres restent les mêmes, au signe près.',
          lines: [`$${P}'(${t(x)} ; ${t(y)})$`],
          seconds: 45,
        }),
      ],
    };
  },
};

/** L2 — a quarter turn in each sens about the origin: the two images are not the same point. */
const deuxSens = {
  title: 'Un quart de tour dans chaque sens',
  tags: ['rotation', 'sens', 'coordonnées'],
  point: 'P1',
  points: '03',
  minutes: 3,
  cases: [
    [[5, 2], 'M'],
    [[-3, 4], 'N'],
    [[7, -6], 'R'],
    [[-1, -8], 'T'],
    [[2, 9], 'U'],
  ],
  build: ([p, P]) => {
    const [x1, y1] = quarter(p, 'ccw');
    const [x2, y2] = quarter(p, 'cw');
    return {
      statement: `Dans un repère d’origine $O$, le point $${P}$ a pour coordonnées $(${t(p[0])} ; ${t(p[1])})$. On le fait tourner d’un quart de tour autour de $O$ : $${P}_1$ est son image ${SENS.ccw}, $${P}_2$ son image ${SENS.cw}.`,
      questions: [
        q({
          ask: `Quelle est l’abscisse de $${P}_1$ ?`,
          answer: x1,
          format: REL,
          result: `$${t(x1)}$`,
          look: 'Dans le sens inverse des aiguilles d’une montre, un point à droite de $O$ monte au-dessus de $O$.',
          direction: 'Dans ce sens, $(x ; y)$ arrive en $(-y ; x)$.',
          right: `$${P}_1(${t(x1)} ; ${t(y1)})$.`,
          wrong: 'Vérifie le sens : l’autre sens donne un autre point.',
          lines: [`$${P}(${t(p[0])} ; ${t(p[1])}) \\mapsto ${P}_1(${t(x1)} ; ${t(y1)})$`],
          seconds: 60,
        }),
        q({
          ask: `Quelle est l’abscisse de $${P}_2$ ?`,
          answer: x2,
          format: REL,
          result: `$${t(x2)}$`,
          look: 'Dans le sens des aiguilles d’une montre, un point à droite de $O$ descend sous $O$.',
          direction: 'Dans ce sens, $(x ; y)$ arrive en $(y ; -x)$.',
          right: `$${P}_2(${t(x2)} ; ${t(y2)})$ : $${P}_1$ et $${P}_2$ sont de part et d’autre de $O$.`,
          wrong: 'Le sens fait partie de la rotation : les deux images ne sont pas le même point.',
          lines: [`$${P}(${t(p[0])} ; ${t(p[1])}) \\mapsto ${P}_2(${t(x2)} ; ${t(y2)})$`],
          seconds: 60,
        }),
      ],
    };
  },
};

// —— level 3 ——
/** L3 — a triangle turned: one image vertex by a quarter turn, and the angle between a side and its image. */
const sommets = {
  title: 'L’image d’un triangle',
  tags: ['rotation', 'image d’une figure', 'coordonnées'],
  point: 'P2',
  points: '03',
  minutes: 4,
  cases: [
    [
      [
        [1, 3],
        [4, 3],
        [4, 7],
      ],
      'cw',
    ],
    [
      [
        [2, 1],
        [6, 1],
        [2, 4],
      ],
      'ccw',
    ],
    [
      [
        [-1, 2],
        [3, 2],
        [3, 5],
      ],
      'cw',
    ],
    [
      [
        [0, 3],
        [5, 3],
        [5, 6],
      ],
      'ccw',
    ],
    [
      [
        [-3, 1],
        [-3, 6],
        [1, 6],
      ],
      'cw',
    ],
  ],
  build: ([[A, B, C], sens]) => {
    const [Bx, By] = quarter(B, sens);
    const [Cx, Cy] = quarter(C, sens);
    return {
      statement: `Dans un repère d’origine $O$, le triangle $ABC$ a pour sommets $A(${t(A[0])} ; ${t(A[1])})$, $B(${t(B[0])} ; ${t(B[1])})$ et $C(${t(C[0])} ; ${t(C[1])})$. On le fait tourner d’un quart de tour autour de $O$, ${SENS[sens]}. Son image est $A'B'C'$.`,
      questions: [
        q({
          ask: "Quelle est l’abscisse de $B'$ ?",
          answer: Bx,
          format: REL,
          result: `$${t(Bx)}$`,
          look: 'Pour construire l’image d’un triangle, on construit l’image de chacun de ses sommets.',
          direction:
            sens === 'ccw'
              ? 'Dans ce sens, $(x ; y)$ arrive en $(-y ; x)$.'
              : 'Dans ce sens, $(x ; y)$ arrive en $(y ; -x)$.',
          right: `$B'(${t(Bx)} ; ${t(By)})$.`,
          wrong: 'Chaque sommet tourne autour de $O$, pas autour d’un sommet du triangle.',
          lines: [`$B(${t(B[0])} ; ${t(B[1])}) \\mapsto B'(${t(Bx)} ; ${t(By)})$`],
          seconds: 60,
        }),
        q({
          ask: "Quelle est l’ordonnée de $C'$ ?",
          answer: Cy,
          format: REL,
          result: `$${t(Cy)}$`,
          look: 'Le sommet $C$ tourne comme $B$ : même centre, même angle, même sens.',
          direction: 'Applique la même règle aux coordonnées de $C$.',
          right: `$C'(${t(Cx)} ; ${t(Cy)})$.`,
          wrong: 'Le triangle ne glisse pas : chacun de ses sommets tourne.',
          lines: [`$C(${t(C[0])} ; ${t(C[1])}) \\mapsto C'(${t(Cx)} ; ${t(Cy)})$`],
          seconds: 60,
        }),
        q({
          ask: "Quel angle, en degrés, forment les droites $(AB)$ et $(A'B')$ ?",
          answer: 90,
          result: '$90^\\circ$',
          look: 'Chaque segment tourne avec la figure, du même angle qu’elle.',
          direction: 'Un segment et son image forment l’angle de la rotation.',
          right: "$(AB)$ et $(A'B')$ forment un angle de $90^\\circ$, l’angle de la rotation.",
          wrong: 'Le segment n’a pas glissé : il a tourné d’un quart de tour.',
          lines: ["$\\big((AB), (A'B')\\big) = 90^\\circ$"],
          seconds: 40,
        }),
      ],
    };
  },
};

/** L3 — a polygon turned by an angle α: the angle between a side and its image, a length of the image. */
const tournee = {
  title: 'Une figure tournée',
  tags: ['rotation', 'image d’une figure', 'angle'],
  point: 'P2',
  points: '03',
  minutes: 3,
  cases: [
    ['un logo en forme de losange', 'EFGH', 'EF', 3.6, 'cm', 40],
    ['un panneau rectangulaire', 'KLMN', 'KL', 72, 'cm', 15],
    ['une plaque triangulaire', 'PQR', 'PQ', 4.4, 'cm', 130],
    ['un carreau en forme de trapèze', 'STUV', 'ST', 25, 'cm', 60],
    ['un tapis rectangulaire', 'WXYZ', 'WX', 2.3, 'm', 35],
  ],
  build: ([what, name, side, len, u, a]) => {
    const [P, Q] = side.split('');
    return {
      statement: `Sur un plan, ${what} $${name}$ a un côté $[${side}]$ de $${t(len)}$ ${u}. Son image par la rotation de centre $O$ et d’angle $${a}^\\circ$ est $${name
        .split('')
        .map((c) => `${c}'`)
        .join('')}$.`,
      questions: [
        q({
          ask: `Combien mesure $${P}'${Q}'$, en ${u} ?`,
          answer: len,
          format: format(len),
          result: `$${t(len)}$ ${u}`,
          look: 'La figure image est la même figure, tournée.',
          direction: `$[${P}'${Q}']$ est l’image de $[${side}]$.`,
          right: `$${P}'${Q}' = ${side} = ${t(len)}$ ${u} : la figure n’a pas changé de taille.`,
          wrong: 'Une rotation ne change pas les longueurs.',
          lines: [`$${P}'${Q}' = ${side} = ${t(len)}$ ${u}`],
          seconds: 40,
        }),
        q({
          ask: `Quel angle, en degrés, forment les droites $(${side})$ et $(${P}'${Q}')$ ?`,
          answer: a,
          result: `$${a}^\\circ$`,
          look: 'Toute la figure tourne : chacun de ses côtés aussi.',
          direction: 'Un segment et son image forment l’angle de la rotation.',
          right: `Les droites forment un angle de $${a}^\\circ$, l’angle de la rotation.`,
          wrong: 'Un côté et son image ne sont pas parallèles : ils ont tourné.',
          lines: [`$\\big((${side}), (${P}'${Q}')\\big) = ${a}^\\circ$`],
          seconds: 45,
        }),
      ],
    };
  },
};

// —— level 4 ——
/** L4 — a right triangle turned: a length, an angle and the area of the image. */
const reporter = {
  title: 'Reporter les mesures',
  tags: ['rotation', 'conservation', 'aire'],
  point: 'P3',
  points: '04',
  minutes: 5,
  cases: [
    [3, 6.4, 50],
    [5, 4.2, 120],
    [7, 2.6, 70],
    [3.2, 8, 150],
    [6, 3.5, 100],
  ],
  build: ([ab, bc, a]) => {
    const area = exact((ab * bc) / 2);
    return {
      statement: `Le triangle $ABC$ est rectangle en $B$, avec $AB = ${t(ab)}$ cm et $BC = ${t(bc)}$ cm. Le triangle $A'B'C'$ est son image par la rotation de centre $O$ et d’angle $${a}^\\circ$.`,
      questions: [
        q({
          ask: "Combien mesure $A'B'$, en cm ?",
          answer: ab,
          format: format(ab),
          result: `$${t(ab)}$ cm`,
          look: "$[A'B']$ est l’image de $[AB]$.",
          direction: 'Une rotation conserve les longueurs.',
          right: `$A'B' = AB = ${t(ab)}$ cm.`,
          wrong: 'La longueur ne dépend pas de l’angle de la rotation.',
          lines: [`$A'B' = AB = ${t(ab)}$ cm`],
          seconds: 40,
        }),
        q({
          ask: "Combien mesure l’angle $\\widehat{A'B'C'}$, en degrés ?",
          answer: 90,
          result: '$90^\\circ$',
          look: "$\\widehat{A'B'C'}$ est l’image de l’angle droit $\\widehat{ABC}$.",
          direction: 'Une rotation conserve les angles : l’angle de la rotation ne s’y ajoute pas.',
          right: "$\\widehat{A'B'C'} = \\widehat{ABC} = 90^\\circ$.",
          wrong: `Le triangle a tourné de $${a}^\\circ$, mais ses angles n’ont pas changé.`,
          lines: ["$\\widehat{A'B'C'} = 90^\\circ$"],
          seconds: 40,
        }),
        q({
          ask: "Calcule l’aire de $A'B'C'$, en cm².",
          answer: area,
          format: format(area),
          result: `$${t(area)}$ cm²`,
          look: 'Calcule d’abord l’aire de $ABC$ : un triangle rectangle, la moitié d’un rectangle.',
          direction: `$${t(ab)} \\times ${t(bc)} \\div 2$, puis la rotation conserve les aires.`,
          right: `$${t(ab)} \\times ${t(bc)} \\div 2 = ${t(area)}$ cm² : l’image a la même aire.`,
          wrong: 'L’aire d’un triangle rectangle : le produit des deux côtés de l’angle droit, divisé par $2$.',
          lines: [
            `$\\mathcal{A} = ${t(ab)} \\times ${t(bc)} \\div 2 = ${t(area)}$ cm²`,
            `$\\mathcal{A}' = \\mathcal{A} = ${t(area)}$ cm²`,
          ],
          seconds: 90,
        }),
      ],
    };
  },
};

/** L4 — n identical pieces around a centre: the angle between two of them, and a total. */
const rosace = {
  title: 'Des pièces autour d’un centre',
  tags: ['rotation', 'rosace', 'angle', 'aire'],
  point: 'P3',
  points: '04',
  minutes: 4,
  cases: [
    ['Un ventilateur a $4$ pales identiques ; chacune a une aire de $1{,}5$ dm².', 4, 1.5, 'dm²'],
    ['Une rosace a $10$ pétales identiques ; chacun a une aire de $2{,}5$ cm².', 10, 2.5, 'cm²'],
    ['Un gâteau est coupé en $9$ parts identiques ; chacune a une aire de $42$ cm².', 9, 42, 'cm²'],
    ['Un moulin à vent a $3$ ailes identiques ; chacune a une aire de $7{,}4$ m².', 3, 7.4, 'm²'],
    ['Une hélice de bateau a $5$ pales identiques ; chacune a une aire de $3{,}6$ dm².', 5, 3.6, 'dm²'],
  ],
  build: ([statement, n, s, u]) => {
    const angle = 360 / n;
    const total = exact(n * s);
    return {
      statement: `${statement} Chaque pièce est l’image de la précédente par une rotation autour du centre.`,
      questions: [
        q({
          ask: 'Quel est l’angle, en degrés, de la rotation qui amène chaque pièce à la place de la suivante ?',
          answer: angle,
          result: `$${angle}^\\circ$`,
          look: 'Les pièces se partagent un tour complet.',
          direction: `Un tour mesure $360^\\circ$ : divise par $${n}$.`,
          right: `$360 \\div ${n} = ${angle}^\\circ$.`,
          wrong: 'L’angle se lit au centre : un tour complet partagé en parts égales.',
          lines: [`$360 \\div ${n} = ${angle}^\\circ$`],
          seconds: 45,
        }),
        q({
          ask: `Quelle est l’aire totale des ${n} pièces, en ${u} ?`,
          answer: total,
          format: format(total),
          result: `$${t(total)}$ ${u}`,
          look: 'Chaque pièce est l’image d’une autre par une rotation : elles ont toutes la même aire.',
          direction: `Multiplie l’aire d’une pièce par $${n}$.`,
          right: `$${n} \\times ${t(s)} = ${t(total)}$ ${u}.`,
          wrong: 'Une rotation conserve les aires : chaque pièce a l’aire de la première.',
          lines: [`$${n} \\times ${t(s)} = ${t(total)}$ ${u}`],
          seconds: 60,
        }),
      ],
    };
  },
};

// —— level 5 ——
/** L5 — two neighbours of n = 6 around a centre: an equilateral triangle; a perimeter. */
const equilateral = {
  title: 'Deux voisins et le centre',
  tags: ['rotation', 'triangle équilatéral', 'problème'],
  point: 'P3',
  points: '05',
  minutes: 6,
  cases: [
    ['Six lampes sont fixées régulièrement sur un lustre circulaire, à $45$ cm du centre $O$.', 45, 'cm'],
    ['Six bancs sont placés régulièrement autour d’un kiosque, à $7$ m de son centre $O$.', 7, 'm'],
    ['Six trous sont percés régulièrement sur une plaque ronde, à $3{,}5$ cm de son centre $O$.', 3.5, 'cm'],
    ['Six plots sont posés régulièrement autour d’un rond-point, à $16$ m de son centre $O$.', 16, 'm'],
    ['Six perles sont cousues régulièrement sur un médaillon, à $1{,}8$ cm de son centre $O$.', 1.8, 'cm'],
  ],
  build: ([statement, r, u]) => {
    const per = exact(6 * r);
    return {
      statement: `${statement} $P_2$ est l’image de sa voisine $P_1$ par la rotation de centre $O$ qui amène chacune à la place de la suivante.`,
      questions: [
        q({
          ask: 'Quel est l’angle de cette rotation, en degrés ?',
          answer: 60,
          result: '$60^\\circ$',
          look: 'Six positions se partagent un tour complet.',
          direction: '$360 \\div 6$.',
          right: '$360 \\div 6 = 60^\\circ$.',
          wrong: 'Un tour complet mesure $360^\\circ$, partagé en six.',
          lines: ['$360 \\div 6 = 60^\\circ$'],
          seconds: 40,
        }),
        q({
          ask: `Le triangle $OP_1P_2$ est équilatéral. Combien mesure $P_1P_2$, en ${u} ?`,
          answer: r,
          format: format(r),
          result: `$${t(r)}$ ${u}`,
          look: 'La rotation garde la distance au centre : $OP_2 = OP_1$.',
          direction: 'Un triangle isocèle dont l’angle principal mesure $60^\\circ$ est équilatéral.',
          right: `$P_1P_2 = OP_1 = ${t(r)}$ ${u}.`,
          wrong: 'Dans un triangle équilatéral, les trois côtés ont la même longueur.',
          lines: [`$OP_1 = OP_2 = ${t(r)}$ ${u}, $\\widehat{P_1OP_2} = 60^\\circ$`, `$P_1P_2 = ${t(r)}$ ${u}`],
          seconds: 90,
        }),
        q({
          ask: `On relie les six positions voisines par des segments. Quelle est la longueur totale, en ${u} ?`,
          answer: per,
          format: format(per),
          result: `$${t(per)}$ ${u}`,
          look: 'Les six segments sont tous des images les uns des autres.',
          direction: `Six segments de $${t(r)}$ ${u}.`,
          right: `$6 \\times ${t(r)} = ${t(per)}$ ${u}.`,
          wrong: 'Chaque segment mesure la même longueur que les autres.',
          lines: [`$6 \\times ${t(r)} = ${t(per)}$ ${u}`],
          seconds: 60,
        }),
      ],
    };
  },
};

/** L5 — the reverse: a total area and the number of pieces give one piece's area and the angle. */
const retour = {
  title: 'Retrouver une pièce',
  tags: ['rotation', 'rosace', 'aire', 'problème'],
  point: 'P3',
  points: '05',
  minutes: 5,
  cases: [
    [
      'Un vitrail circulaire est formé de $12$ secteurs identiques autour de son centre ; leur aire totale est $54$ dm².',
      12,
      54,
      'dm²',
    ],
    [
      'Une fleur en papier a $8$ pétales identiques autour de son centre ; leur aire totale est $36$ cm².',
      8,
      36,
      'cm²',
    ],
    [
      'Une étoile de fête a $5$ branches identiques autour de son centre ; leur aire totale est $12{,}5$ dm².',
      5,
      12.5,
      'dm²',
    ],
    ['Une roue à aubes a $20$ aubes identiques autour de son axe ; leur aire totale est $7$ m².', 20, 7, 'm²'],
    ['Un parasol a $10$ pans identiques autour de son mât ; leur aire totale est $4{,}2$ m².', 10, 4.2, 'm²'],
  ],
  build: ([statement, n, total, u]) => {
    const one = exact(total / n);
    const angle = 360 / n;
    return {
      statement: `${statement} Chaque pièce est l’image de la précédente par une rotation autour du centre.`,
      questions: [
        q({
          ask: `Quelle est l’aire d’une seule pièce, en ${u} ?`,
          answer: one,
          format: format(one),
          result: `$${t(one)}$ ${u}`,
          look: 'Une rotation conserve les aires : toutes les pièces ont la même aire.',
          direction: `Divise l’aire totale par $${n}$.`,
          right: `$${t(total)} \\div ${n} = ${t(one)}$ ${u}.`,
          wrong: 'Les pièces sont identiques : l’aire totale se partage en parts égales.',
          lines: [`$${t(total)} \\div ${n} = ${t(one)}$ ${u}`],
          seconds: 60,
        }),
        q({
          ask: 'Quel est l’angle, en degrés, entre deux pièces voisines ?',
          answer: angle,
          result: `$${angle}^\\circ$`,
          look: 'Les pièces se partagent un tour complet autour du centre.',
          direction: `$360 \\div ${n}$.`,
          right: `$360 \\div ${n} = ${angle}^\\circ$.`,
          wrong: 'L’angle se lit au centre : $360^\\circ$ partagés en parts égales.',
          lines: [`$360 \\div ${n} = ${angle}^\\circ$`],
          seconds: 45,
        }),
      ],
    };
  },
};

export default {
  levels: {
    1: [distance, autreSens],
    2: [quart, deuxSens],
    3: [sommets, tournee],
    4: [reporter, rosace],
    5: [equilateral, retour],
  },
};
