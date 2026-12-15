/**
 * THE EXERCISE FAMILIES of lesson `effet-d-une-homothetie` — compiled into the 50 sheets of
 * `content/practice/3e/effet-d-une-homothetie/` by `npm run lesson:build -- effet-d-une-homothetie --only bank`.
 * Every answer is COMPUTED from the case: a length multiplied by |k|, an area by k², a volume by |k|³, the volume of a
 * pavé, a ratio found back from two areas, an angle kept. Everyday situations — a poster, a plan, a mosaic, a toy, a
 * model, a logo — none of the lesson's game (the soap workshop's labels, moulds and sign). No money.
 * Its oracle: scripts/practice-oracle/effet-d-une-homothetie.mjs.
 */
const DEC = 'Un nombre décimal, avec une virgule si besoin';
/** A number in a formula: a decimal comma, thousands set apart, the minus sign. */
const t = (v) => {
  const [whole, frac] = String(Math.abs(v)).split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');
  return `${v < 0 ? '-' : ''}${frac ? `${grouped}{,}${frac}` : grouped}`;
};
const q = (o) => ({ type: 'rational', format: DEC, seconds: 60, ...o });
/** A product or a quotient of the case's numbers, freed from the float's dust. */
const exact = (v) => Math.round(v * 1e9) / 1e9;
const abs = Math.abs;
/** k in a product: « (-2) » when negative. */
/** The first letter in lower case. */
const low = (s) => s[0].toLowerCase() + s.slice(1);
const par = (k) => (k < 0 ? `(${t(k)})` : t(k));

// —— level 1: a length, an area ——
/** L1 — two lengths of a figure, multiplied by |k|. */
const longueurs = {
  title: 'Des longueurs multipliées',
  tags: ['homothétie', 'longueurs', 'agrandissement', 'réduction'],
  point: 'P1',
  points: '02',
  minutes: 3,
  cases: [
    ['Sur une affiche, un vélo est agrandi depuis un point $O$.', 3, 2.7, 1.9],
    ['Sur un plan, une cour est réduite depuis un point $O$.', 0.4, 12.5, 7.5],
    ['Une mosaïque est agrandie de l’autre côté d’un point $O$.', -2, 3.65, 2.15],
    ['Le dessin d’une fenêtre est agrandi depuis un point $O$.', 1.5, 5.8, 2.8],
    ['Le patron d’un sac est réduit de l’autre côté d’un point $O$.', -0.5, 9.4, 6.2],
  ],
  build: ([context, k, a, b]) => {
    const [a2, b2] = [exact(abs(k) * a), exact(abs(k) * b)];
    return {
      statement: `${context} C’est une homothétie de rapport $${t(k)}$. Sur la figure, un côté $[AB]$ mesure $${t(a)}$ cm et un côté $[BC]$ mesure $${t(b)}$ cm.`,
      questions: [
        q({
          ask: "Calcule $A'B'$, en cm.",
          answer: a2,
          result: `$A'B' = ${t(a2)}$ cm`,
          look: 'Toutes les longueurs de l’image sont celles de la figure multipliées par le rapport sans son signe.',
          direction: `Multiplie $${t(a)}$ par $${t(abs(k))}$.`,
          right: `$A'B' = ${t(abs(k))} \\times ${t(a)} = ${t(a2)}$ cm.`,
          wrong: 'Une longueur est multipliée par $|k|$ : elle n’est jamais négative, et on n’ajoute rien.',
          lines: [`$A'B' = ${t(abs(k))} \\times ${t(a)} = ${t(a2)}$ cm`],
        }),
        q({
          ask: "Calcule $B'C'$, en cm.",
          answer: b2,
          result: `$B'C' = ${t(b2)}$ cm`,
          look: 'Le même nombre multiplie toutes les longueurs.',
          direction: `Multiplie $${t(b)}$ par $${t(abs(k))}$.`,
          right: `$B'C' = ${t(abs(k))} \\times ${t(b)} = ${t(b2)}$ cm.`,
          wrong: 'Multiplie la longueur par la valeur du rapport sans son signe.',
          lines: [`$B'C' = ${t(abs(k))} \\times ${t(b)} = ${t(b2)}$ cm`],
        }),
      ],
    };
  },
};

/** L1 — an area multiplied by k². */
const aire = {
  title: 'Une aire multipliée par le carré du rapport',
  tags: ['homothétie', 'aire', 'carré du rapport'],
  point: 'P2',
  points: '02',
  minutes: 3,
  cases: [
    ['Un carreau de faïence', 2, 9.5],
    ['Une fenêtre dessinée sur un plan', 0.5, 26],
    ['Le logo d’un club', -3, 1.9],
    ['La voile d’un bateau de modélisme', 1.5, 8],
    ['Un panneau de signalisation', -0.4, 35],
  ],
  build: ([what, k, A]) => {
    const k2 = exact(k * k);
    const A2 = exact(k2 * A);
    return {
      statement: `Une homothétie de rapport $${t(k)}$ transforme ${low(what)} d’aire $${t(A)}$ cm².`,
      questions: [
        q({
          ask: 'Par quel nombre son aire est-elle multipliée ?',
          answer: k2,
          result: `$${t(k2)}$`,
          look: 'Une figure agrandie ou réduite l’est dans les deux sens.',
          direction: 'Calcule le carré du rapport.',
          right: `$${par(k)}^2 = ${t(k2)}$.`,
          wrong: 'Une aire n’est pas multipliée par le rapport, mais par son carré, qui est positif.',
          lines: [`$k^2 = ${par(k)}^2 = ${t(k2)}$`],
          seconds: 45,
        }),
        q({
          ask: 'Calcule l’aire de son image, en cm².',
          answer: A2,
          result: `$${t(A2)}$ cm²`,
          look: 'L’aire de l’image est l’aire de départ multipliée par le carré du rapport.',
          direction: `Multiplie $${t(A)}$ par $${t(k2)}$.`,
          right: `$${t(k2)} \\times ${t(A)} = ${t(A2)}$ cm².`,
          wrong: 'Multiplie l’aire par $k^2$, pas par $k$.',
          lines: [`$${t(k2)} \\times ${t(A)} = ${t(A2)}$ cm²`],
        }),
      ],
    };
  },
};

// —— level 2: a rectangle, a volume ——
/** L2 — a rectangle enlarged: one side, then the area of the image. */
const rectangle = {
  title: 'Un rectangle transformé',
  tags: ['homothétie', 'rectangle', 'longueur', 'aire'],
  point: 'P2',
  points: '03',
  minutes: 4,
  cases: [
    ['Une photo', 9, 6, 1.5],
    ['Un tapis dessiné sur un plan', 2.5, 1.6, 4],
    ['Une affiche', 12, 8, 0.5],
    ['Une étagère sur un schéma', 8.5, 2, -2],
    ['Une carte postale', 15, 10, 0.6],
  ],
  build: ([what, a, b, k]) => {
    const a2 = exact(abs(k) * a);
    const k2 = exact(k * k);
    const area = exact(a * b);
    const area2 = exact(k2 * area);
    return {
      statement: `${what} est un rectangle de $${t(a)}$ cm sur $${t(b)}$ cm. On transforme ce rectangle par une homothétie de rapport $${t(k)}$.`,
      questions: [
        q({
          ask: `Combien mesure, sur l’image, le côté de $${t(a)}$ cm ?`,
          answer: a2,
          result: `$${t(a2)}$ cm`,
          look: 'Les longueurs sont multipliées par le rapport sans son signe.',
          direction: `Multiplie $${t(a)}$ par $${t(abs(k))}$.`,
          right: `$${t(abs(k))} \\times ${t(a)} = ${t(a2)}$ cm.`,
          wrong: 'Une longueur est multipliée par $|k|$.',
          lines: [`$${t(abs(k))} \\times ${t(a)} = ${t(a2)}$ cm`],
          points: ['P1'],
        }),
        q({
          ask: 'Calcule l’aire de l’image, en cm².',
          answer: area2,
          result: `$${t(area2)}$ cm²`,
          look: 'Calcule l’aire du rectangle de départ, puis multiplie-la par le carré du rapport.',
          direction: `$${t(a)} \\times ${t(b)} = ${t(area)}$, puis multiplie par $${t(k2)}$.`,
          right: `$${t(a)} \\times ${t(b)} = ${t(area)}$ cm², et $${t(k2)} \\times ${t(area)} = ${t(area2)}$ cm².`,
          wrong: 'L’aire est multipliée par le carré du rapport.',
          lines: [`$${t(a)} \\times ${t(b)} = ${t(area)}$`, `$${t(k2)} \\times ${t(area)} = ${t(area2)}$ cm²`],
          points: ['P2'],
          seconds: 80,
        }),
      ],
    };
  },
};

/** L2 — a volume multiplied by |k|³. */
const volume = {
  title: 'Un volume multiplié par le cube du rapport',
  tags: ['homothétie', 'volume', 'cube du rapport'],
  point: 'P3',
  points: '02',
  minutes: 3,
  cases: [
    ['Un flacon', 35, 2],
    ['Une boîte à bijoux', 120, 0.5],
    ['Une statuette', 4, 3],
    ['Un vase', 500, -0.4],
    ['Une lampe de chevet', 16, 1.5],
  ],
  build: ([what, V, k]) => {
    const k3 = exact(abs(k) ** 3);
    const V2 = exact(k3 * V);
    return {
      statement: `Une homothétie de rapport $${t(k)}$ transforme ${low(what)} de volume $${t(V)}$ cm³.`,
      questions: [
        q({
          ask: 'Par quel nombre son volume est-il multiplié ?',
          answer: k3,
          result: `$${t(k3)}$`,
          look: 'Un solide est agrandi ou réduit dans les trois sens.',
          direction: 'Calcule le cube du rapport sans son signe.',
          right: `$${t(abs(k))}^3 = ${t(k3)}$.`,
          wrong: 'Un volume est multiplié par le cube de $|k|$, pas par son carré.',
          lines: [`$|k|^3 = ${t(abs(k))}^3 = ${t(k3)}$`],
          seconds: 45,
        }),
        q({
          ask: 'Calcule le volume de son image, en cm³.',
          answer: V2,
          result: `$${t(V2)}$ cm³`,
          look: 'Le volume de l’image est le volume de départ multiplié par le cube du rapport.',
          direction: `Multiplie $${t(V)}$ par $${t(k3)}$.`,
          right: `$${t(k3)} \\times ${t(V)} = ${t(V2)}$ cm³.`,
          wrong: 'Multiplie le volume par $|k|^3$.',
          lines: [`$${t(k3)} \\times ${t(V)} = ${t(V2)}$ cm³`],
        }),
      ],
    };
  },
};

// —— level 3: a pavé, a reduction ——
/** L3 — a pavé: its volume, then the volume of its image. */
const pave = {
  title: 'Un pavé agrandi ou réduit',
  tags: ['homothétie', 'pavé droit', 'volume'],
  point: 'P3',
  points: '03',
  minutes: 4,
  cases: [
    ['Une boîte de rangement', 6, 4, 3, 2],
    ['Une brique de lait', 9.5, 6, 2, 0.5],
    ['Un aquarium', 40, 20, 25, 0.1],
    ['Une valise', 5, 3, 1.2, 3],
    ['Un coffret', 8, 5, 2.5, -2],
  ],
  build: ([what, a, b, c, k]) => {
    const V = exact(a * b * c);
    const k3 = exact(abs(k) ** 3);
    const V2 = exact(k3 * V);
    return {
      statement: `${what} a la forme d’un pavé droit de $${t(a)}$ cm sur $${t(b)}$ cm sur $${t(c)}$ cm. On en fait une image par une homothétie de rapport $${t(k)}$.`,
      questions: [
        q({
          ask: 'Calcule le volume du pavé de départ, en cm³.',
          answer: V,
          result: `$${t(V)}$ cm³`,
          look: 'Le volume d’un pavé droit est le produit de ses trois dimensions.',
          direction: `Multiplie $${t(a)}$, $${t(b)}$ et $${t(c)}$.`,
          right: `$${t(a)} \\times ${t(b)} \\times ${t(c)} = ${t(V)}$ cm³.`,
          wrong: 'Multiplie les trois dimensions : longueur, largeur, hauteur.',
          lines: [`$V = ${t(a)} \\times ${t(b)} \\times ${t(c)} = ${t(V)}$ cm³`],
        }),
        q({
          ask: 'Calcule le volume de l’image, en cm³.',
          answer: V2,
          result: `$${t(V2)}$ cm³`,
          look: 'Chacune des trois dimensions est multipliée par $|k|$.',
          direction: `Multiplie $${t(V)}$ par $${t(abs(k))}^3 = ${t(k3)}$.`,
          right: `$${t(k3)} \\times ${t(V)} = ${t(V2)}$ cm³.`,
          wrong: 'Le volume est multiplié par le cube du rapport sans son signe.',
          lines: [`$${t(k3)} \\times ${t(V)} = ${t(V2)}$ cm³`],
          seconds: 70,
        }),
      ],
    };
  },
};

/** L3 — a reduction: the area of a face, then the volume. */
const reduction = {
  title: 'Une réduction',
  tags: ['homothétie', 'réduction', 'aire', 'volume'],
  point: 'P3',
  points: '03',
  minutes: 4,
  cases: [
    ['Un fabricant de jouets réduit une voiture', 0.5, 36, 480],
    ['Un architecte réduit une maison en maquette', 0.2, 150, 3000],
    ['Une boutique réduit une statue en figurine', 0.4, 75, 625],
    ['Un club réduit un bateau en modèle', 0.25, 48, 1280],
    ['Un atelier réduit une boîte en miniature', -0.5, 22, 96],
  ],
  build: ([who, k, A, V]) => {
    const k2 = exact(k * k);
    const k3 = exact(abs(k) ** 3);
    const [A2, V2] = [exact(k2 * A), exact(k3 * V)];
    return {
      statement: `${who} par une homothétie de rapport $${t(k)}$. L’objet de départ a une face d’aire $${t(A)}$ cm² et un volume de $${t(V)}$ cm³.`,
      questions: [
        q({
          ask: 'Quelle est l’aire de cette face sur la réduction, en cm² ?',
          answer: A2,
          result: `$${t(A2)}$ cm²`,
          look: 'Une aire est multipliée par le carré du rapport.',
          direction: `Multiplie $${t(A)}$ par $${par(k)}^2 = ${t(k2)}$.`,
          right: `$${t(k2)} \\times ${t(A)} = ${t(A2)}$ cm².`,
          wrong: 'Pour une aire, multiplie par $k^2$.',
          lines: [`$${t(k2)} \\times ${t(A)} = ${t(A2)}$ cm²`],
          points: ['P2'],
        }),
        q({
          ask: 'Quel est le volume de la réduction, en cm³ ?',
          answer: V2,
          result: `$${t(V2)}$ cm³`,
          look: 'Un volume est multiplié par le cube du rapport sans son signe.',
          direction: `Multiplie $${t(V)}$ par $${t(abs(k))}^3 = ${t(k3)}$.`,
          right: `$${t(k3)} \\times ${t(V)} = ${t(V2)}$ cm³.`,
          wrong: 'Pour un volume, multiplie par $|k|^3$, pas par $k^2$.',
          lines: [`$${t(k3)} \\times ${t(V)} = ${t(V2)}$ cm³`],
          points: ['P3'],
          seconds: 70,
        }),
      ],
    };
  },
};

// —— level 4: the ratio found back, the nature of the image ——
/** L4 — the ratio from two areas, then a length of the image. */
const rapport = {
  title: 'Retrouver le rapport par les aires',
  tags: ['homothétie', 'aire', 'rapport', 'racine carrée'],
  point: 'P2',
  points: '03',
  minutes: 4,
  cases: [
    [5, 45, 2.2],
    [12, 27, 4],
    [8, 50, 3.4],
    [20, 5, 9],
    [6, 96, 1.7],
  ],
  build: ([A, A2, l]) => {
    const k = exact(Math.sqrt(A2 / A));
    const l2 = exact(k * l);
    return {
      statement: `Par une homothétie de rapport positif, une figure d’aire $${t(A)}$ cm² a pour image une figure d’aire $${t(A2)}$ cm².`,
      questions: [
        q({
          ask: 'Quel est le rapport de cette homothétie ?',
          answer: k,
          result: `$k = ${t(k)}$`,
          look: 'Le quotient des deux aires est le carré du rapport.',
          direction: `Calcule $${t(A2)} \\div ${t(A)}$, puis cherche le nombre positif dont c’est le carré.`,
          right: `$${t(A2)} \\div ${t(A)} = ${t(exact(A2 / A))} = ${t(k)}^2$, donc $k = ${t(k)}$.`,
          wrong: 'Le quotient des aires n’est pas le rapport : c’est son carré.',
          lines: [`$k^2 = ${t(A2)} \\div ${t(A)} = ${t(exact(A2 / A))}$`, `$k = ${t(k)}$`],
          points: ['P2'],
          seconds: 80,
        }),
        q({
          ask: `Un côté de la figure de départ mesure $${t(l)}$ cm. Combien mesure son image, en cm ?`,
          answer: l2,
          result: `$${t(l2)}$ cm`,
          look: 'Les longueurs sont multipliées par le rapport.',
          direction: `Multiplie $${t(l)}$ par $${t(k)}$.`,
          right: `$${t(k)} \\times ${t(l)} = ${t(l2)}$ cm.`,
          wrong: 'Une longueur est multipliée par $k$, pas par $k^2$.',
          lines: [`$${t(k)} \\times ${t(l)} = ${t(l2)}$ cm`],
          points: ['P1'],
        }),
      ],
    };
  },
};

/** L4 — the nature of the image: an angle kept, a side multiplied by |k|. */
const nature = {
  title: 'La nature de l’image',
  tags: ['homothétie', 'angles conservés', 'nature de la figure'],
  point: 'P4',
  points: '03',
  minutes: 3,
  cases: [
    ['Un losange', 'un losange', 72, 3.5, -2],
    ['Un parallélogramme', 'un parallélogramme', 110, 4.6, 1.5],
    ['Un triangle isocèle', 'un triangle isocèle', 46, 5, 0.6],
    ['Un trapèze', 'un trapèze', 125, 2.7, -3],
    ['Un cerf-volant', 'un cerf-volant', 98, 6.2, 0.5],
  ],
  build: ([shape, image, angle, a, k]) => {
    const a2 = exact(abs(k) * a);
    return {
      statement: `${shape} a un angle de $${angle}^\\circ$ et un côté de $${t(a)}$ cm. On le transforme par une homothétie de rapport $${t(k)}$ : son image est encore ${image}.`,
      questions: [
        q({
          ask: 'Combien mesure, sur l’image, l’angle qui correspond, en degrés ?',
          answer: angle,
          result: `$${angle}^\\circ$`,
          look: 'Une homothétie ne déforme pas la figure.',
          direction: 'Une homothétie conserve les angles.',
          right: `Une homothétie conserve les angles : $${angle}^\\circ$.`,
          wrong: 'Un angle n’est jamais multiplié par le rapport : il est conservé.',
          lines: [`Les angles sont conservés : $${angle}^\\circ$`],
          seconds: 40,
        }),
        q({
          ask: 'Combien mesure, sur l’image, le côté qui correspond, en cm ?',
          answer: a2,
          result: `$${t(a2)}$ cm`,
          look: 'Les longueurs sont multipliées par le rapport sans son signe.',
          direction: `Multiplie $${t(a)}$ par $${t(abs(k))}$.`,
          right: `$${t(abs(k))} \\times ${t(a)} = ${t(a2)}$ cm.`,
          wrong: 'Une longueur est multipliée par $|k|$.',
          lines: [`$${t(abs(k))} \\times ${t(a)} = ${t(a2)}$ cm`],
          points: ['P1'],
        }),
      ],
    };
  },
};

// —— level 5: problems ——
/** L5 — a model: a height, an area, a volume. */
const maquette = {
  title: 'Une maquette',
  tags: ['homothétie', 'maquette', 'longueur', 'aire', 'volume', 'problème'],
  point: 'P3',
  points: '05',
  minutes: 7,
  brevet: 2,
  cases: [
    ['une boîte', 1.5, 8, 24, 192],
    ['un seau', 0.5, 22, 60, 2000],
    ['une niche', 0.2, 90, 2500, 400000],
    ['un pot de fleurs', 2, 6.5, 12, 90],
    ['un coffre', 3, 4, 5.5, 40],
  ],
  build: ([what, k, h, A, V]) => {
    const h2 = exact(k * h);
    const A2 = exact(k * k * A);
    const k3 = exact(k ** 3);
    const V2 = exact(k3 * V);
    return {
      statement: `Un artisan fabrique ${k > 1 ? 'un agrandissement' : 'une réduction'} d’${what} par une homothétie de rapport $${t(k)}$. L’objet de départ a une hauteur de $${t(h)}$ cm, un fond d’aire $${t(A)}$ cm² et un volume de $${t(V)}$ cm³.`,
      questions: [
        q({
          ask: 'Quelle est la hauteur du nouvel objet, en cm ?',
          answer: h2,
          result: `$${t(h2)}$ cm`,
          look: 'Une longueur est multipliée par le rapport.',
          direction: `Multiplie $${t(h)}$ par $${t(k)}$.`,
          right: `$${t(k)} \\times ${t(h)} = ${t(h2)}$ cm.`,
          wrong: 'La hauteur est une longueur : multiplie-la par $k$.',
          lines: [`$${t(k)} \\times ${t(h)} = ${t(h2)}$ cm`],
          points: ['P1'],
          seconds: 50,
        }),
        q({
          ask: 'Quelle est l’aire de son fond, en cm² ?',
          answer: A2,
          result: `$${t(A2)}$ cm²`,
          look: 'Une aire est multipliée par le carré du rapport.',
          direction: `Multiplie $${t(A)}$ par $${t(k)}^2 = ${t(exact(k * k))}$.`,
          right: `$${t(exact(k * k))} \\times ${t(A)} = ${t(A2)}$ cm².`,
          wrong: 'Pour une aire, multiplie par $k^2$.',
          lines: [`$${t(exact(k * k))} \\times ${t(A)} = ${t(A2)}$ cm²`],
          points: ['P2'],
          seconds: 70,
        }),
        q({
          ask: 'Quel est son volume, en cm³ ?',
          answer: V2,
          result: `$${t(V2)}$ cm³`,
          look: 'Un volume est multiplié par le cube du rapport.',
          direction: `Multiplie $${t(V)}$ par $${t(k)}^3 = ${t(k3)}$.`,
          right: `$${t(k3)} \\times ${t(V)} = ${t(V2)}$ cm³.`,
          wrong: 'Pour un volume, multiplie par $k^3$.',
          lines: [`$${t(k3)} \\times ${t(V)} = ${t(V2)}$ cm³`],
          points: ['P3'],
          seconds: 80,
        }),
      ],
    };
  },
};

/** L5 — a logo: the angle kept, the area of its image, then the ratio of another logo from its areas. */
const logo = {
  title: 'Le logo agrandi',
  tags: ['homothétie', 'angles conservés', 'aire', 'rapport', 'problème'],
  point: 'P4',
  points: '05',
  minutes: 7,
  brevet: 2,
  cases: [
    ['un losange', 2.5, 4, 70, 3, 12],
    ['un trapèze', -1.5, 10, 115, 2, 18],
    ['un triangle isocèle', 3, 2.6, 52, 11, 99],
    ['un parallélogramme', 0.5, 36, 65, 40, 10],
    ['un rectangle', -2, 7.5, 90, 4, 100],
  ],
  build: ([shape, k, A, angle, B, B2]) => {
    const A2 = exact(k * k * A);
    const k2 = exact(Math.sqrt(B2 / B));
    return {
      statement: `Un graphiste transforme un logo en forme de ${shape.replace(/^un /, '')} par une homothétie de rapport $${t(k)}$. Le logo a une aire de $${t(A)}$ cm² et un angle de $${angle}^\\circ$.`,
      questions: [
        q({
          ask: 'Combien mesure, sur l’image, l’angle qui correspond, en degrés ?',
          answer: angle,
          result: `$${angle}^\\circ$`,
          look: 'Une homothétie ne déforme pas la figure.',
          direction: 'Une homothétie conserve les angles.',
          right: `Les angles sont conservés : $${angle}^\\circ$, et l’image est encore ${shape}.`,
          wrong: 'Un angle n’est pas multiplié par le rapport.',
          lines: [`Les angles sont conservés : $${angle}^\\circ$`],
          points: ['P4'],
          seconds: 40,
        }),
        q({
          ask: 'Quelle est l’aire de l’image, en cm² ?',
          answer: A2,
          result: `$${t(A2)}$ cm²`,
          look: 'Une aire est multipliée par le carré du rapport.',
          direction: `Multiplie $${t(A)}$ par $${par(k)}^2 = ${t(exact(k * k))}$.`,
          right: `$${t(exact(k * k))} \\times ${t(A)} = ${t(A2)}$ cm².`,
          wrong: 'Pour une aire, multiplie par $k^2$, qui est positif.',
          lines: [`$${t(exact(k * k))} \\times ${t(A)} = ${t(A2)}$ cm²`],
          points: ['P2'],
          seconds: 70,
        }),
        q({
          ask: `Un autre logo, d’aire $${t(B)}$ cm², est agrandi par une homothétie de rapport positif : l’image a une aire de $${t(B2)}$ cm². Quel est ce rapport ?`,
          answer: k2,
          result: `$k = ${t(k2)}$`,
          look: 'Le quotient des aires est le carré du rapport.',
          direction: `Calcule $${t(B2)} \\div ${t(B)}$, puis le nombre positif dont c’est le carré.`,
          right: `$${t(B2)} \\div ${t(B)} = ${t(exact(B2 / B))}$, donc $k = ${t(k2)}$.`,
          wrong: 'Le quotient des aires est $k^2$, pas $k$.',
          lines: [`$k^2 = ${t(B2)} \\div ${t(B)} = ${t(exact(B2 / B))}$`, `$k = ${t(k2)}$`],
          points: ['P2'],
          seconds: 80,
        }),
      ],
    };
  },
};

export default {
  levels: {
    1: [longueurs, aire],
    2: [rectangle, volume],
    3: [pave, reduction],
    4: [rapport, nature],
    5: [maquette, logo],
  },
};
