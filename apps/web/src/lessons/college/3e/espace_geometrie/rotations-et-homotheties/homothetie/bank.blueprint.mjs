/**
 * THE EXERCISE FAMILIES of lesson `homothetie` — compiled into the 50 sheets of `content/practice/3e/homothetie/` by
 * `npm run lesson:build -- homothetie --only bank`.
 * Every answer is COMPUTED from the case: a distance to the centre or a length multiplied by the ratio, the nature of
 * a homothety (an enlargement or a reduction), the side of an image, the ratio read from two distances to the centre or
 * two lengths that correspond (nested triangles, the papillon), the coordinates of an image in a grid. Everyday
 * situations — a poster, a stained-glass window, a map, a sewing pattern, a fresco, a banner — none of the lesson's game
 * (the light table, the enlarger, the shadow theatre). No money.
 */
const DEC = 'Un nombre décimal, avec une virgule si besoin';
const REL = 'Un nombre décimal, avec le signe − s’il est négatif';
const CODE2 = 'Un nombre : 1 ou 2';
/** A number in a formula: a decimal comma, thousands set apart, the minus sign. */
const t = (v) => {
  const [whole, frac] = String(Math.abs(v)).split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');
  return `${v < 0 ? '-' : ''}${frac ? `${grouped}{,}${frac}` : grouped}`;
};
const q = (o) => ({ type: 'rational', format: DEC, seconds: 60, ...o });
/** A product or a quotient of the case's numbers, freed from the float's dust. */
const exact = (v) => Math.round(v * 1e6) / 1e6;
const abs = Math.abs;

// —— level 1: a positive ratio ——
/** L1 — the image of a point and of a segment: OA′ and A′B′. */
const image = {
  title: 'Une image par un rapport positif',
  tags: ['homothétie', 'rapport positif', 'image d’un point'],
  point: 'P1',
  points: '02',
  minutes: 3,
  cases: [
    ['Sur une affiche, un logo est agrandi depuis un point $O$.', 2.5, 4.2, 3],
    ['Un graphiste agrandit une flèche depuis un point $O$.', 3, 3.5, 2.4],
    ['Pour un vitrail, un motif est agrandi depuis un point $O$.', 1.5, 8, 6.2],
    ['Pour une carte postale, un dessin de voilier est réduit depuis un point $O$.', 0.5, 12.4, 9],
    ['Sur un écran, une icône est agrandie depuis un point $O$.', 4, 2.3, 1.8],
  ],
  build: ([context, k, oa, ab]) => {
    const oa2 = exact(k * oa);
    const ab2 = exact(k * ab);
    return {
      statement: `${context} L’homothétie de centre $O$ et de rapport $${t(k)}$ envoie le point $A$ sur $A'$ et le point $B$ sur $B'$. On a $OA = ${t(oa)}$ cm et $AB = ${t(ab)}$ cm.`,
      questions: [
        q({
          ask: "Calcule $OA'$, en cm.",
          answer: oa2,
          result: `$OA' = ${t(oa2)}$ cm`,
          look: "L’image $A'$ est sur la demi-droite $[OA)$ : sa distance au centre est celle de $A$ multipliée par le rapport.",
          direction: `Multiplie $OA$ par $${t(k)}$.`,
          right: `$OA' = ${t(k)} \\times ${t(oa)} = ${t(oa2)}$ cm.`,
          wrong: 'Une homothétie multiplie la distance au centre par le rapport : elle n’ajoute rien.',
          lines: [`$OA' = ${t(k)} \\times ${t(oa)} = ${t(oa2)}$ cm`],
        }),
        q({
          ask: "Calcule $A'B'$, en cm.",
          answer: ab2,
          result: `$A'B' = ${t(ab2)}$ cm`,
          look: 'Toutes les longueurs de la figure sont multipliées par le même nombre.',
          direction: `Multiplie $AB$ par $${t(k)}$.`,
          right: `$A'B' = ${t(k)} \\times ${t(ab)} = ${t(ab2)}$ cm.`,
          wrong: 'L’image d’un segment est un segment dont la longueur est multipliée par le rapport.',
          lines: [`$A'B' = ${t(k)} \\times ${t(ab)} = ${t(ab2)}$ cm`],
        }),
      ],
    };
  },
};

/** L1 — the nature of a homothety of positive ratio, then the image of a side. */
const nature = {
  title: 'Agrandissement ou réduction',
  tags: ['homothétie', 'agrandissement', 'réduction'],
  point: 'P1',
  points: '02',
  minutes: 3,
  cases: [
    ['Un plan de maison est transformé', 'Un mur', 1.2, 7.5],
    ['Une carte de randonnée est transformée', 'Un sentier droit', 0.8, 12.5],
    ['Un patron de couture est transformé', 'Une couture', 2.4, 3.5],
    ['Le schéma d’un vélo est transformé', 'Le cadre', 0.3, 21],
    ['Le dessin d’un jardin est transformé', 'Une allée', 1.25, 6.4],
  ],
  build: ([what, side, k, c]) => {
    const code = k > 1 ? 1 : 2;
    const img = exact(k * c);
    return {
      statement: `${what} par l’homothétie de centre $O$ et de rapport $${t(k)}$. ${side} y mesure $${t(c)}$ cm.`,
      questions: [
        q({
          ask: 'Cette homothétie est-elle un agrandissement ou une réduction ? Écris $1$ pour un agrandissement, $2$ pour une réduction.',
          answer: code,
          result: code === 1 ? '1 (un agrandissement)' : '2 (une réduction)',
          format: CODE2,
          look: 'Compare le rapport à $1$.',
          direction: `Le rapport est $${t(k)}$ : est-il plus grand ou plus petit que $1$ ?`,
          right:
            code === 1
              ? `$${t(k)} > 1$ : les longueurs augmentent, c’est un agrandissement.`
              : `$0 < ${t(k)} < 1$ : les longueurs diminuent, c’est une réduction.`,
          wrong: 'Un rapport plus grand que $1$ agrandit ; un rapport entre $0$ et $1$ réduit.',
          lines: [code === 1 ? `$${t(k)} > 1$ : un agrandissement` : `$0 < ${t(k)} < 1$ : une réduction`],
          seconds: 40,
        }),
        q({
          ask: 'Calcule la longueur de son image, en cm.',
          answer: img,
          result: `$${t(img)}$ cm`,
          look: 'Les longueurs de l’image sont celles de la figure multipliées par le rapport.',
          direction: `Multiplie $${t(c)}$ par $${t(k)}$.`,
          right: `$${t(k)} \\times ${t(c)} = ${t(img)}$ cm.`,
          wrong:
            'Multiplie la longueur par le rapport : même une réduction multiplie, par un nombre plus petit que $1$.',
          lines: [`$${t(k)} \\times ${t(c)} = ${t(img)}$ cm`],
        }),
      ],
    };
  },
};

// —— level 2: a negative ratio ——
/** L2 — on which side of the centre, and how far. */
const cote = {
  title: 'Le côté de l’image',
  tags: ['homothétie', 'rapport négatif', 'côté du centre'],
  point: 'P2',
  points: '02',
  minutes: 3,
  cases: [
    [-3, 2.6],
    [2.5, 3.2],
    [-0.5, 9.4],
    [-4, 1.9],
    [-1.5, 5.6],
  ],
  build: ([k, om]) => {
    const code = k > 0 ? 1 : 2;
    const om2 = exact(abs(k) * om);
    return {
      statement: `On considère l’homothétie de centre $O$ et de rapport $${t(k)}$. Un point $M$ est tel que $OM = ${t(om)}$ cm ; son image est $M'$.`,
      questions: [
        q({
          ask: "Le point $M'$ est-il du même côté que $M$ par rapport à $O$ ? Écris $1$ pour oui, $2$ pour non.",
          answer: code,
          result: code === 1 ? '1 (du même côté)' : '2 (de l’autre côté de $O$)',
          format: CODE2,
          look: 'Regarde le signe du rapport.',
          direction: k > 0 ? 'Le rapport est positif.' : 'Le rapport est négatif.',
          right:
            code === 1
              ? "Rapport positif : $M'$ est sur la demi-droite $[OM)$, du même côté."
              : "Rapport négatif : $M'$ est sur la droite $(OM)$, de l’autre côté de $O$.",
          wrong: 'Un rapport positif garde le côté ; un rapport négatif fait passer l’image de l’autre côté du centre.',
          lines: [code === 1 ? 'rapport positif : du même côté' : 'rapport négatif : de l’autre côté de $O$'],
          seconds: 40,
        }),
        q({
          ask: "Calcule $OM'$, en cm.",
          answer: om2,
          result: `$OM' = ${t(om2)}$ cm`,
          look: 'Une distance est positive : on multiplie par le rapport pris sans son signe.',
          direction: `Multiplie $${t(om)}$ par $${t(abs(k))}$.`,
          right: `$OM' = ${t(abs(k))} \\times ${t(om)} = ${t(om2)}$ cm.`,
          wrong:
            'La distance au centre est multipliée par le rapport sans son signe : une distance n’est jamais négative.',
          lines: [`$OM' = ${t(abs(k))} \\times ${t(om)} = ${t(om2)}$ cm`],
        }),
      ],
    };
  },
};

/** L2 — a triangle turned through the centre: the images of two sides. */
const triangle = {
  title: 'L’image d’un triangle',
  tags: ['homothétie', 'rapport négatif', 'longueurs'],
  point: 'P2',
  points: '02',
  minutes: 3,
  cases: [
    [-2, 3.4, 4.5],
    [-1.5, 6, 7.2],
    [-0.5, 8.6, 11],
    [-3, 2.2, 3.1],
    [-1, 4.8, 6.3],
  ],
  build: ([k, ab, bc]) => {
    const [a2, b2] = [exact(abs(k) * ab), exact(abs(k) * bc)];
    return {
      statement: `L’homothétie de centre $O$ et de rapport $${t(k)}$ transforme le triangle $ABC$ en $A'B'C'$. On a $AB = ${t(ab)}$ cm et $BC = ${t(bc)}$ cm.`,
      questions: [
        q({
          ask: "Calcule $A'B'$, en cm.",
          answer: a2,
          result: `$A'B' = ${t(a2)}$ cm`,
          look: 'Le triangle image est retourné, mais ses longueurs sont multipliées par le rapport sans son signe.',
          direction: `Multiplie $AB$ par $${t(abs(k))}$.`,
          right: `$A'B' = ${t(abs(k))} \\times ${t(ab)} = ${t(a2)}$ cm.`,
          wrong: 'Une longueur est positive : multiplie par la valeur du rapport sans son signe.',
          lines: [`$A'B' = ${t(abs(k))} \\times ${t(ab)} = ${t(a2)}$ cm`],
        }),
        q({
          ask: "Calcule $B'C'$, en cm.",
          answer: b2,
          result: `$B'C' = ${t(b2)}$ cm`,
          look: 'Toutes les longueurs sont multipliées par le même nombre.',
          direction: `Multiplie $BC$ par $${t(abs(k))}$.`,
          right: `$B'C' = ${t(abs(k))} \\times ${t(bc)} = ${t(b2)}$ cm.`,
          wrong: 'Le même nombre multiplie chaque longueur du triangle.',
          lines: [`$B'C' = ${t(abs(k))} \\times ${t(bc)} = ${t(b2)}$ cm`],
        }),
      ],
    };
  },
};

// —— level 3: the ratio found ——
const SIDE = { same: 'du même côté que $A$ par rapport à $O$', other: 'de l’autre côté de $O$' };
/** L3 — two distances to the centre and the side: the ratio, then a length. */
const distances = {
  title: 'Le rapport par deux distances',
  tags: ['homothétie', 'rapport', 'distances au centre'],
  point: 'P3',
  points: '03',
  minutes: 4,
  cases: [
    [2, 7, 'same', 3],
    [4, 10, 'other', 2.4],
    [5, 3, 'same', 8],
    [2.5, 7.5, 'other', 1.2],
    [8, 12, 'same', 5],
  ],
  build: ([oa, oa2, side, ab]) => {
    const k = exact(((side === 'same' ? 1 : -1) * oa2) / oa);
    const ab2 = exact(abs(k) * ab);
    return {
      statement: `Le point $A'$ est l’image du point $A$ par une homothétie de centre $O$. On a $OA = ${t(oa)}$ cm, $OA' = ${t(oa2)}$ cm, et $A'$ est ${SIDE[side]}.`,
      questions: [
        q({
          ask: 'Quel est le rapport de cette homothétie ?',
          answer: k,
          result: `$k = ${t(k)}$`,
          format: REL,
          look: 'La valeur du rapport : la distance de l’image au centre divisée par celle du point. Son signe : le côté.',
          direction: `Divise $${t(oa2)}$ par $${t(oa)}$, puis regarde de quel côté est $A'$.`,
          right: `$${t(oa2)} \\div ${t(oa)} = ${t(abs(k))}$ ; ${side === 'same' ? 'du même côté : le rapport est positif' : 'de l’autre côté : le rapport est négatif'}, $k = ${t(k)}$.`,
          wrong:
            'Divise la distance de l’image au centre par la distance du point au centre, puis donne le signe selon le côté.',
          lines: [`$${t(oa2)} \\div ${t(oa)} = ${t(abs(k))}$`, `$k = ${t(k)}$`],
          seconds: 70,
        }),
        q({
          ask: `Le segment $[AB]$ mesure $${t(ab)}$ cm. Calcule la longueur de son image $[A'B']$, en cm.`,
          answer: ab2,
          result: `$A'B' = ${t(ab2)}$ cm`,
          look: 'Les longueurs sont multipliées par le rapport pris sans son signe.',
          direction: `Multiplie $${t(ab)}$ par $${t(abs(k))}$.`,
          right: `$A'B' = ${t(abs(k))} \\times ${t(ab)} = ${t(ab2)}$ cm.`,
          wrong: 'Une longueur se multiplie par la valeur du rapport sans son signe.',
          lines: [`$A'B' = ${t(abs(k))} \\times ${t(ab)} = ${t(ab2)}$ cm`],
        }),
      ],
    };
  },
};

/** L3 — a segment and its image on the same side: the ratio, then a distance to the centre. */
const longueurs = {
  title: 'Le rapport par deux longueurs',
  tags: ['homothétie', 'rapport', 'longueurs correspondantes'],
  point: 'P3',
  points: '03',
  minutes: 4,
  cases: [
    [4, 9, 6],
    [6, 15, 2.4],
    [10, 4, 7.5],
    [5, 17.5, 3],
    [12, 9, 8],
  ],
  build: ([ab, ab2, oa]) => {
    const k = exact(ab2 / ab);
    const oa2 = exact(k * oa);
    return {
      statement: `Par une homothétie de centre $O$ et de rapport positif, le segment $[AB]$ de longueur $${t(ab)}$ cm a pour image le segment $[A'B']$ de longueur $${t(ab2)}$ cm.`,
      questions: [
        q({
          ask: 'Quel est le rapport de cette homothétie ?',
          answer: k,
          result: `$k = ${t(k)}$`,
          look: 'Le rapport : une longueur de l’image divisée par la longueur qui lui correspond.',
          direction: `Divise $${t(ab2)}$ par $${t(ab)}$.`,
          right: `$k = ${t(ab2)} \\div ${t(ab)} = ${t(k)}$.`,
          wrong: 'Divise la longueur de l’image par celle de la figure de départ, pas l’inverse.',
          lines: [`$k = ${t(ab2)} \\div ${t(ab)} = ${t(k)}$`],
          seconds: 70,
        }),
        q({
          ask: `On a $OA = ${t(oa)}$ cm. Calcule $OA'$, en cm.`,
          answer: oa2,
          result: `$OA' = ${t(oa2)}$ cm`,
          look: 'La distance au centre est multipliée par le même rapport que les longueurs.',
          direction: `Multiplie $${t(oa)}$ par le rapport.`,
          right: `$OA' = ${t(k)} \\times ${t(oa)} = ${t(oa2)}$ cm.`,
          wrong: 'La distance de l’image au centre est la distance du point multipliée par le rapport.',
          lines: [`$OA' = ${t(k)} \\times ${t(oa)} = ${t(oa2)}$ cm`],
        }),
      ],
    };
  },
};

// —— level 4: Thalès ——
/** L4 — nested triangles: the ratio of the homothety of centre O, then the parallel side. */
const emboites = {
  title: 'Des triangles emboîtés',
  tags: ['homothétie', 'Thalès', 'triangles emboîtés'],
  point: 'P3',
  points: '04',
  minutes: 5,
  cases: [
    [3, 7.5, 4],
    [5, 8, 6.5],
    [6, 4.5, 8],
    [2.4, 6, 3.2],
    [4, 11, 6],
  ],
  build: ([oa, oa2, ab]) => {
    const k = exact(oa2 / oa);
    const ab2 = exact(k * ab);
    return {
      statement: `Les points $O$, $A$, $A'$ sont alignés, ainsi que les points $O$, $B$, $B'$ ; $A$ et $A'$ sont du même côté de $O$, et les droites $(AB)$ et $(A'B')$ sont parallèles. Le triangle $OA'B'$ est l’image du triangle $OAB$ par une homothétie de centre $O$. On a $OA = ${t(oa)}$ cm, $OA' = ${t(oa2)}$ cm et $AB = ${t(ab)}$ cm.`,
      questions: [
        q({
          ask: 'Quel est le rapport de cette homothétie ?',
          answer: k,
          result: `$k = ${t(k)}$`,
          look: "Les deux distances au centre se correspondent : $A$ et son image $A'$.",
          direction: `Calcule $\\dfrac{OA'}{OA}$.`,
          right: `$k = \\dfrac{${t(oa2)}}{${t(oa)}} = ${t(k)}$, positif : $A'$ est du même côté que $A$.`,
          wrong: 'Le rapport est la distance de l’image au centre divisée par la distance du point au centre.',
          lines: [`$k = \\dfrac{OA'}{OA} = \\dfrac{${t(oa2)}}{${t(oa)}} = ${t(k)}$`],
          seconds: 80,
        }),
        q({
          ask: "Calcule $A'B'$, en cm.",
          answer: ab2,
          result: `$A'B' = ${t(ab2)}$ cm`,
          look: "C’est la configuration de Thalès : $\\dfrac{A'B'}{AB}$ est égal au même rapport.",
          direction: `Multiplie $AB$ par $${t(k)}$.`,
          right: `$A'B' = ${t(k)} \\times ${t(ab)} = ${t(ab2)}$ cm.`,
          wrong: 'Les côtés du grand triangle et ceux du petit sont proportionnels : même rapport partout.',
          lines: [`$A'B' = ${t(k)} \\times ${t(ab)} = ${t(ab2)}$ cm`],
          seconds: 80,
        }),
      ],
    };
  },
};

/** L4 — the papillon: a negative ratio, then the side of the first triangle. */
const papillon = {
  title: 'Le papillon',
  tags: ['homothétie', 'Thalès', 'configuration papillon', 'rapport négatif'],
  point: 'P3',
  points: '04',
  minutes: 5,
  cases: [
    [2, 5, 7],
    [3, 4.5, 6],
    [4, 2, 3.5],
    [2.5, 7.5, 9],
    [6, 9, 7.2],
  ],
  build: ([oa, oa2, ab2]) => {
    const k = exact(-oa2 / oa);
    const ab = exact((ab2 * oa) / oa2);
    return {
      statement: `Les droites $(AA')$ et $(BB')$ se coupent en $O$ ; $A$ et $A'$ sont de part et d’autre de $O$, et les droites $(AB)$ et $(A'B')$ sont parallèles. Le triangle $OA'B'$ est l’image du triangle $OAB$ par une homothétie de centre $O$. On a $OA = ${t(oa)}$ cm, $OA' = ${t(oa2)}$ cm et $A'B' = ${t(ab2)}$ cm.`,
      questions: [
        q({
          ask: 'Quel est le rapport de cette homothétie ?',
          answer: k,
          result: `$k = ${t(k)}$`,
          format: REL,
          look: 'Une configuration papillon : l’image est de l’autre côté du centre.',
          direction: `Calcule $\\dfrac{OA'}{OA}$, puis donne le signe.`,
          right: `$\\dfrac{${t(oa2)}}{${t(oa)}} = ${t(-k)}$, et $A'$ est de l’autre côté de $O$ : $k = ${t(k)}$.`,
          wrong: 'Dans un papillon, l’image passe de l’autre côté du centre : le rapport est négatif.',
          lines: [`$\\dfrac{OA'}{OA} = \\dfrac{${t(oa2)}}{${t(oa)}} = ${t(-k)}$`, `$k = ${t(k)}$`],
          seconds: 80,
        }),
        q({
          ask: 'Calcule $AB$, en cm.',
          answer: ab,
          result: `$AB = ${t(ab)}$ cm`,
          look: "$A'B'$ est $AB$ multiplié par la valeur du rapport : on revient en divisant.",
          direction: `Divise $${t(ab2)}$ par $${t(-k)}$.`,
          right: `$AB = ${t(ab2)} \\div ${t(-k)} = ${t(ab)}$ cm.`,
          wrong:
            'On connaît la longueur de l’image : la longueur de départ s’obtient en divisant par la valeur du rapport.',
          lines: [`$AB = ${t(ab2)} \\div ${t(-k)} = ${t(ab)}$ cm`],
          seconds: 80,
        }),
      ],
    };
  },
};

// —— level 5: problems ——
/** L5 — a drawing enlarged for a wall: the ratio from one length, two lengths with it. */
const fresque = {
  title: 'Le dessin agrandi',
  tags: ['homothétie', 'rapport', 'problème'],
  point: 'P3',
  points: '05',
  minutes: 7,
  brevet: 2,
  cases: [
    ['Pour une fresque, Inès agrandit un dessin', 'une fenêtre', 4, 14, 'la porte', 6, 9],
    ['Pour une banderole, Malik agrandit un croquis', 'une lettre', 2.5, 10, 'une étoile', 3.5, 12],
    ['Pour la maquette d’un jardin, Jade agrandit un plan', 'un bassin', 6, 9, 'une allée', 8, 14],
    ['Pour un panneau, Noé agrandit un schéma', 'une flèche', 5, 12, 'un trait', 6.5, 20],
    ['Pour une affiche de concert, Sacha agrandit un dessin', 'une guitare', 8, 20, 'un micro', 3.2, 6.4],
  ],
  build: ([who, thing, a, b, other, c, d]) => {
    const k = exact(b / a);
    const [c2, d2] = [exact(k * c), exact(k * d)];
    return {
      statement: `${who} par une homothétie de centre $O$ et de rapport positif. Sur le dessin, ${thing} mesure $${t(a)}$ cm ; sur l’agrandissement, cette longueur devient $${t(b)}$ cm.`,
      questions: [
        q({
          ask: 'Quel est le rapport de cette homothétie ?',
          answer: k,
          result: `$k = ${t(k)}$`,
          look: 'Une longueur de l’image divisée par la longueur qui lui correspond.',
          direction: `Divise $${t(b)}$ par $${t(a)}$.`,
          right: `$k = ${t(b)} \\div ${t(a)} = ${t(k)}$.`,
          wrong: 'Le rapport est la longueur de l’agrandissement divisée par la longueur du dessin.',
          lines: [`$k = ${t(b)} \\div ${t(a)} = ${t(k)}$`],
          points: ['P3'],
          seconds: 80,
        }),
        q({
          ask: `Sur le dessin, ${other} mesure $${t(c)}$ cm. Quelle est sa longueur sur l’agrandissement, en cm ?`,
          answer: c2,
          result: `$${t(c2)}$ cm`,
          look: 'Toutes les longueurs sont multipliées par le même rapport.',
          direction: `Multiplie $${t(c)}$ par $${t(k)}$.`,
          right: `$${t(k)} \\times ${t(c)} = ${t(c2)}$ cm.`,
          wrong: 'Multiplie la longueur du dessin par le rapport : n’ajoute pas la différence des deux premières.',
          lines: [`$${t(k)} \\times ${t(c)} = ${t(c2)}$ cm`],
          points: ['P1'],
          seconds: 80,
        }),
        q({
          ask: `Un point $M$ du dessin est à $${t(d)}$ cm de $O$. À quelle distance de $O$ est son image, en cm ?`,
          answer: d2,
          result: `$OM' = ${t(d2)}$ cm`,
          look: 'L’image est sur la demi-droite $[OM)$ : sa distance au centre est multipliée par le rapport.',
          direction: `Multiplie $${t(d)}$ par $${t(k)}$.`,
          right: `$OM' = ${t(k)} \\times ${t(d)} = ${t(d2)}$ cm.`,
          wrong: 'Le rapport multiplie aussi les distances au centre.',
          lines: [`$OM' = ${t(k)} \\times ${t(d)} = ${t(d2)}$ cm`],
          points: ['P1'],
          seconds: 80,
        }),
      ],
    };
  },
};

/** L5 — in a grid of origin O: the image's coordinates, then the ratio of another homothety. */
const repere = {
  title: 'Dans un repère',
  tags: ['homothétie', 'repère', 'coordonnées', 'problème'],
  point: 'P2',
  points: '05',
  minutes: 7,
  brevet: 2,
  cases: [
    [[2, 3], 3, [4, -2], -1.5],
    [[-1, 4], 2.5, [6, 2], 0.5],
    [[5, -2], -2, [3, 3], -1],
    [[-4, -6], 0.5, [1, -2], 4],
    [[3, 1], -3, [-2, 4], -2.5],
  ],
  build: ([[x, y], k, [u, v], k2]) => {
    const [x2, y2] = [exact(k * x), exact(k * y)];
    const [u2, v2] = [exact(k2 * u), exact(k2 * v)];
    const pt = (a, b) => `(${t(a)} \\,;\\, ${t(b)})`;
    return {
      statement: `Dans un repère d’origine $O$, on considère le point $A${pt(x, y)}$ et l’homothétie de centre $O$ et de rapport $${t(k)}$, qui envoie $A$ sur $A'$.`,
      questions: [
        q({
          ask: "Quelle est l’abscisse de $A'$ ?",
          answer: x2,
          result: `$${t(x2)}$`,
          format: REL,
          look: 'Le centre est l’origine : chaque coordonnée de $A$ est multipliée par le rapport.',
          direction: `Multiplie l’abscisse $${t(x)}$ par $${t(k)}$.`,
          right: `$${t(k)} \\times ${x < 0 ? `(${t(x)})` : t(x)} = ${t(x2)}$.`,
          wrong: 'Multiplie l’abscisse de $A$ par le rapport, avec son signe.',
          lines: [`$x_{A'} = ${t(k)} \\times ${x < 0 ? `(${t(x)})` : t(x)} = ${t(x2)}$`],
          points: ['P2'],
          seconds: 70,
        }),
        q({
          ask: "Quelle est l’ordonnée de $A'$ ?",
          answer: y2,
          result: `$${t(y2)}$`,
          format: REL,
          look: 'Comme pour l’abscisse : l’ordonnée est multipliée par le rapport.',
          direction: `Multiplie l’ordonnée $${t(y)}$ par $${t(k)}$.`,
          right: `$${t(k)} \\times ${y < 0 ? `(${t(y)})` : t(y)} = ${t(y2)}$.`,
          wrong: 'Multiplie l’ordonnée de $A$ par le rapport, avec son signe.',
          lines: [`$y_{A'} = ${t(k)} \\times ${y < 0 ? `(${t(y)})` : t(y)} = ${t(y2)}$`],
          points: ['P2'],
          seconds: 70,
        }),
        q({
          ask: `Une autre homothétie de centre $O$ envoie le point $B${pt(u, v)}$ sur le point $B'${pt(u2, v2)}$. Quel est son rapport ?`,
          answer: k2,
          result: `$k = ${t(k2)}$`,
          format: REL,
          look: "Chaque coordonnée de $B'$ est celle de $B$ multipliée par le rapport.",
          direction: `Divise l’abscisse de $B'$ par celle de $B$.`,
          right: `$${t(u2)} \\div ${u < 0 ? `(${t(u)})` : t(u)} = ${t(k2)}$, et de même pour les ordonnées.`,
          wrong:
            'Le rapport est le quotient d’une coordonnée de l’image par la coordonnée correspondante, avec son signe.',
          lines: [`$k = ${t(u2)} \\div ${u < 0 ? `(${t(u)})` : t(u)} = ${t(k2)}$`],
          points: ['P3'],
          seconds: 80,
        }),
      ],
    };
  },
};

export default {
  levels: {
    1: [image, nature],
    2: [cote, triangle],
    3: [distances, longueurs],
    4: [emboites, papillon],
    5: [fresque, repere],
  },
};
