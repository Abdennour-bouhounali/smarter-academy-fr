/**
 * THE EXERCISE FAMILIES of lesson `sections-planes` — compiled into the 50 sheets of
 * `content/practice/3e/sections-planes/` by `npm run lesson:build -- sections-planes --only bank`.
 * Every answer is COMPUTED from the case: the nature of a section (a code), its dimensions or its area, the radius of a
 * sphere's circle by Pythagoras in OHM, the coefficient of a pyramid's or a cone's reduction and what it gives, a length
 * on a receding edge drawn in cavalier perspective. Everyday objects — a brick, a pipe, a melon, a lampshade, a glass
 * paperweight, a crate — none of the lesson's game (the totem, its paint, the glaze). No money.
 */
const INT = 'Un nombre entier';
const DEC = 'Un nombre décimal';
const CODE3 = 'Un nombre : 1, 2 ou 3';
/** A number in a formula: a decimal comma. */
const t = (v) => {
  const [whole, frac] = String(v).split('.');
  return frac ? `${whole}{,}${frac}` : whole;
};
/** A product or a quotient of the case's numbers, freed from the float's dust. */
const exact = (v) => Math.round(v * 1e6) / 1e6;
const root = (v) => {
  const r = Math.sqrt(v);
  if (!Number.isInteger(exact(r))) throw new Error(`bank: √${v} is not whole`);
  return exact(r);
};
const format = (v) => (Number.isInteger(v) ? INT : DEC);
const q = (o) => ({ type: 'rational', format: format(o.answer), seconds: 60, ...o });
const codes = '$1$ pour « un rectangle », $2$ pour « un disque », $3$ pour « un triangle »';

// —— level 1 ——
/** L1 — a pavé or a cylinder cut parallel to a face, to the axis or across it: the nature, then a measure. */
const forme = {
  title: 'La nature d’une section',
  tags: ['section', 'pavé droit', 'cylindre', 'nature'],
  point: 'P1',
  points: '02',
  minutes: 3,
  cases: [
    ['brique', 22, 10, 6],
    ['tube', 3, 20],
    ['boîte', 16, 9, 5],
    ['rondin', 7, 40],
    ['tuyau', 4, 30],
  ],
  build: ([kind, a, b, c]) => {
    if (kind === 'brique' || kind === 'boîte') {
      const area = a * b;
      return {
        statement: `Une ${kind} en forme de pavé droit mesure $${a}$ cm × $${b}$ cm × $${c}$ cm. On la coupe par un plan parallèle à sa face de $${a}$ cm × $${b}$ cm.`,
        questions: [
          q({
            ask: `Quelle est la nature de la section ? Écris ${codes}.`,
            answer: 1,
            format: CODE3,
            result: '1 (un rectangle)',
            look: 'Regarde à quoi le plan est parallèle.',
            direction: 'Un plan parallèle à une face coupe le pavé selon une figure égale à cette face.',
            right: 'Le plan est parallèle à une face rectangulaire : la section est un rectangle.',
            wrong: 'La section a la forme de la face à laquelle le plan est parallèle.',
            lines: ['Plan parallèle à une face : un rectangle'],
            seconds: 40,
          }),
          q({
            ask: 'Quelle est l’aire de la section, en cm² ?',
            answer: area,
            result: `$${area}$ cm²`,
            look: 'La section a les dimensions de la face.',
            direction: `Multiplie $${a}$ par $${b}$.`,
            right: `$${a} \\times ${b} = ${area}$ : $${area}$ cm².`,
            wrong: `La section est égale à la face de $${a}$ cm × $${b}$ cm : l’épaisseur de $${c}$ cm n’y est pas.`,
            lines: [`$${a} \\times ${b} = ${area}$ cm²`],
            seconds: 45,
          }),
        ],
      };
    }
    // a cylinder of radius a and length b
    const across = kind === 'tube' || kind === 'tuyau';
    const name = { tube: 'Un tube', tuyau: 'Un tuyau', rondin: 'Un rondin' }[kind];
    const plane = across
      ? 'On le coupe par un plan perpendiculaire à son axe.'
      : 'On le coupe par un plan qui contient son axe.';
    const measure = across ? 2 * a : 2 * a * b;
    return {
      statement: `${name} a la forme d’un cylindre de rayon $${a}$ cm et de longueur $${b}$ cm. ${plane}`,
      questions: [
        q({
          ask: `Quelle est la nature de la section ? Écris ${codes}.`,
          answer: across ? 2 : 1,
          format: CODE3,
          result: across ? '2 (un disque)' : '1 (un rectangle)',
          look: 'Regarde la position du plan par rapport à l’axe.',
          direction: across
            ? 'Perpendiculaire à l’axe, le plan est parallèle aux bases.'
            : 'Un plan qui contient l’axe lui est parallèle.',
          right: across
            ? 'Le plan est parallèle aux bases : la section est un disque.'
            : 'Le plan contient l’axe : la section est un rectangle.',
          wrong: 'Un cylindre coupé parallèlement à son axe donne un rectangle, perpendiculairement un disque.',
          lines: [across ? 'Perpendiculaire à l’axe : un disque' : 'Parallèle à l’axe : un rectangle'],
          seconds: 40,
        }),
        across
          ? q({
              ask: 'Quel est le diamètre de la section, en cm ?',
              answer: measure,
              result: `$${measure}$ cm`,
              look: 'Le disque est égal à une base.',
              direction: `Le diamètre est le double du rayon $${a}$ cm.`,
              right: `$2 \\times ${a} = ${measure}$ : $${measure}$ cm.`,
              wrong: 'Le disque a le rayon du cylindre : son diamètre en est le double.',
              lines: [`$2 \\times ${a} = ${measure}$ cm`],
              seconds: 40,
            })
          : q({
              ask: 'Quelle est l’aire de la section, en cm² ?',
              answer: measure,
              result: `$${measure}$ cm²`,
              look: 'Le rectangle a pour côtés la longueur du cylindre et un diamètre.',
              direction: `Multiplie $${b}$ par le diamètre $2 \\times ${a}$.`,
              right: `$${b} \\times ${2 * a} = ${measure}$ : $${measure}$ cm².`,
              wrong: 'Le plan passe par l’axe : la largeur du rectangle est le diamètre, pas le rayon.',
              lines: [`$${b} \\times ${2 * a} = ${measure}$ cm²`],
              seconds: 60,
            }),
      ],
    };
  },
};

/** L1 — a sphere cut at a distance OH from its centre: R² − OH², then the circle's radius. */
const rayon = {
  title: 'Le rayon du cercle de section',
  tags: ['section', 'sphère', 'Pythagore'],
  point: 'P2',
  points: '02',
  minutes: 3,
  cases: [
    ['Une boule de pétanque idéale', 13, 5],
    ['Un globe lumineux', 25, 7],
    ['Une bouée sphérique', 41, 9],
    ['Une boule de neige géante', 37, 12],
    ['Un ballon', 15, 9],
  ],
  build: ([what, R, oh]) => {
    const sq = R * R - oh * oh;
    const r = root(sq);
    return {
      statement: `${what} est une sphère de centre O et de rayon $${R}$ cm. On la coupe par un plan situé à $${oh}$ cm de O.`,
      questions: [
        q({
          ask: 'Calcule $R^2 - OH^2$.',
          answer: sq,
          result: `$${sq}$`,
          look: 'Dans OHM, rectangle en H, l’hypoténuse est le rayon de la sphère.',
          direction: `Calcule $${R}^2 - ${oh}^2$.`,
          right: `$${R * R} - ${oh * oh} = ${sq}$.`,
          wrong: 'Élève chaque nombre au carré avant de soustraire.',
          lines: [`$${R}^2 - ${oh}^2 = ${sq}$`],
          seconds: 50,
        }),
        q({
          ask: 'Quel est le rayon du cercle de section, en cm ?',
          answer: r,
          result: `$${r}$ cm`,
          look: '$r^2 = R^2 - OH^2$.',
          direction: `Cherche le nombre dont le carré vaut $${sq}$.`,
          right: `$r = \\sqrt{${sq}} = ${r}$ : $${r}$ cm.`,
          wrong: 'Le rayon est la racine carrée du nombre trouvé.',
          lines: [`$r = \\sqrt{${sq}} = ${r}$ cm`],
          seconds: 50,
        }),
      ],
    };
  },
};

// —— level 2 ——
/** L2 — a pyramid cut parallel to its base: k, then the side of the section. */
const pyramide = {
  title: 'Une pyramide coupée',
  tags: ['section', 'pyramide', 'réduction'],
  point: 'P3',
  points: '03',
  minutes: 4,
  cases: [
    ['Un presse-papier en verre', 20, 50, 10],
    ['Une tente', 14, 20, 5],
    ['Un toit de kiosque', 16, 40, 8],
    ['Une bougie', 30, 24, 18],
    ['Un chocolat', 6, 8, 2],
  ],
  build: ([what, a, h, d]) => {
    const k = exact(d / h);
    const side = exact(a * k);
    return {
      statement: `${what} a la forme d’une pyramide de sommet S, de base carrée de $${a}$ cm de côté et de hauteur $${h}$ cm. On la coupe par un plan parallèle à la base, à $${d}$ cm de S.`,
      questions: [
        q({
          ask: 'Quel est le coefficient de réduction ?',
          answer: k,
          result: `$${t(k)}$`,
          look: 'Le coefficient compare la distance au sommet à la hauteur.',
          direction: `Divise $${d}$ par $${h}$.`,
          right: `$k = \\dfrac{${d}}{${h}} = ${t(k)}$.`,
          wrong: 'Mesure depuis le sommet : la distance de S au plan divisée par la hauteur.',
          lines: [`$k = \\dfrac{${d}}{${h}} = ${t(k)}$`],
          seconds: 50,
        }),
        q({
          ask: 'Quel est le côté de la section, en cm ?',
          answer: side,
          result: `$${t(side)}$ cm`,
          look: 'La section est un carré, réduction de la base.',
          direction: `Multiplie $${a}$ par $${t(k)}$.`,
          right: `$${a} \\times ${t(k)} = ${t(side)}$ : $${t(side)}$ cm.`,
          wrong: 'Une réduction multiplie les longueurs par $k$ : on ne soustrait pas.',
          lines: [`$${a} \\times ${t(k)} = ${t(side)}$ cm`],
          seconds: 50,
        }),
      ],
    };
  },
};

/** L2 — a cone cut parallel to its base: k, then the radius of the section. */
const cone = {
  title: 'Un cône coupé',
  tags: ['section', 'cône', 'réduction'],
  point: 'P3',
  points: '03',
  minutes: 4,
  cases: [
    ['Un abat-jour', 12, 30, 6],
    ['Un cornet', 6, 15, 12],
    ['Un entonnoir', 8, 20, 15],
    ['Un plot de chantier', 14, 28, 7],
    ['Un chapeau pointu', 5, 20, 8],
  ],
  build: ([what, r, h, d]) => {
    const k = exact(d / h);
    const rr = exact(r * k);
    return {
      statement: `${what} a la forme d’un cône de sommet S, de rayon de base $${r}$ cm et de hauteur $${h}$ cm. On le coupe par un plan parallèle à la base, à $${d}$ cm de S.`,
      questions: [
        q({
          ask: 'Quel est le coefficient de réduction ?',
          answer: k,
          result: `$${t(k)}$`,
          look: 'Le coefficient compare la distance au sommet à la hauteur.',
          direction: `Divise $${d}$ par $${h}$.`,
          right: `$k = \\dfrac{${d}}{${h}} = ${t(k)}$.`,
          wrong: 'Mesure depuis le sommet : la distance de S au plan divisée par la hauteur.',
          lines: [`$k = \\dfrac{${d}}{${h}} = ${t(k)}$`],
          seconds: 50,
        }),
        q({
          ask: 'Quel est le rayon de la section, en cm ?',
          answer: rr,
          result: `$${t(rr)}$ cm`,
          look: 'La section est un disque, réduction de la base.',
          direction: `Multiplie $${r}$ par $${t(k)}$.`,
          right: `$${r} \\times ${t(k)} = ${t(rr)}$ : $${t(rr)}$ cm.`,
          wrong: 'Une réduction multiplie les longueurs par $k$ : on ne soustrait pas.',
          lines: [`$${r} \\times ${t(k)} = ${t(rr)}$ cm`],
          seconds: 50,
        }),
      ],
    };
  },
};

// —— level 3 ——
/** L3 — a ball cut at a DEPTH from its top: OH = R − depth, then the radius. */
const profondeur = {
  title: 'Une profondeur, pas une distance au centre',
  tags: ['section', 'boule', 'Pythagore'],
  point: 'P2',
  points: '03',
  minutes: 5,
  cases: [
    ['un melon', 15, 6],
    ['une boule de glace', 50, 20],
    ['une citrouille', 13, 1],
    ['une boule de bowling', 61, 50],
    ['un pamplemousse', 25, 18],
  ],
  build: ([what, R, p]) => {
    const oh = R - p;
    const r = root(R * R - oh * oh);
    return {
      statement: `On coupe ${what}, assimilé à une boule de centre O et de rayon $${R}$ cm, par un plan horizontal situé à $${p}$ cm sous son point le plus haut.`,
      questions: [
        q({
          ask: 'Quelle est la distance OH du centre au plan, en cm ?',
          answer: oh,
          result: `$${oh}$ cm`,
          look: 'Le point le plus haut est à $R$ du centre.',
          direction: `Soustrais $${p}$ de $${R}$.`,
          right: `$OH = ${R} - ${p} = ${oh}$ cm.`,
          wrong: 'La profondeur se compte depuis le haut, OH depuis le centre.',
          lines: [`$OH = ${R} - ${p} = ${oh}$ cm`],
          seconds: 45,
        }),
        q({
          ask: 'Quel est le rayon du disque de section, en cm ?',
          answer: r,
          result: `$${r}$ cm`,
          look: 'OHM est rectangle en H, et $OM = R$.',
          direction: `Calcule $\\sqrt{${R}^2 - ${oh}^2}$.`,
          right: `$r^2 = ${R * R} - ${oh * oh} = ${r * r}$, donc $r = ${r}$ cm.`,
          wrong: `Utilise $OH = ${oh}$, pas la profondeur.`,
          lines: [`$r^2 = ${R}^2 - ${oh}^2 = ${r * r}$, $r = ${r}$ cm`],
          seconds: 75,
        }),
      ],
    };
  },
};

/** L3 — a pyramid cut parallel to its base: the side, then the AREA of the section (k²). */
const aire = {
  title: 'L’aire d’une section réduite',
  tags: ['section', 'pyramide', 'réduction', 'aire'],
  point: 'P3',
  points: '03',
  minutes: 5,
  cases: [
    ['Une lanterne', 12, 20, 5],
    ['Un pot de fleurs renversé', 20, 30, 12],
    ['Un bloc de bois', 8, 10, 5],
    ['Une pyramide de cristal', 18, 24, 8],
    ['Un phare miniature', 15, 20, 12],
  ],
  build: ([what, a, h, d]) => {
    const side = exact((a * d) / h);
    const area = exact(side * side);
    return {
      statement: `${what} a la forme d’une pyramide de base carrée de $${a}$ cm de côté et de hauteur $${h}$ cm. On la coupe parallèlement à la base, à $${d}$ cm du sommet.`,
      questions: [
        q({
          ask: 'Quel est le côté de la section, en cm ?',
          answer: side,
          result: `$${t(side)}$ cm`,
          look: 'Le coefficient de réduction est la distance au sommet divisée par la hauteur.',
          direction: `Calcule $${a} \\times \\dfrac{${d}}{${h}}$.`,
          right: `$${a} \\times \\dfrac{${d}}{${h}} = ${t(side)}$ cm.`,
          wrong: 'Une réduction multiplie les longueurs par $k$ : on ne soustrait pas.',
          lines: [`$${a} \\times \\dfrac{${d}}{${h}} = ${t(side)}$ cm`],
          seconds: 60,
        }),
        q({
          ask: 'Quelle est l’aire de la section, en cm² ?',
          answer: area,
          result: `$${t(area)}$ cm²`,
          look: 'La section est un carré.',
          direction: `Élève $${t(side)}$ au carré.`,
          right: `$${t(side)}^2 = ${t(area)}$ cm².`,
          wrong: 'L’aire d’un carré est son côté multiplié par lui-même.',
          lines: [`$${t(side)}^2 = ${t(area)}$ cm²`],
          seconds: 50,
        }),
      ],
    };
  },
};

// —— level 4 ——
/** L4 — a pavé ABCDEFGH cut through M on [AD] and N on [AE], parallel to (AB): MN, then the area. */
const caisse = {
  title: 'La section d’un pavé dans l’espace',
  tags: ['section', 'pavé droit', 'Pythagore', 'perspective'],
  point: 'P4',
  points: '04',
  minutes: 6,
  cases: [
    ['Une caisse', 20, 13, 15, 5, 12],
    ['Un aquarium', 22, 15, 14, 9, 12],
    ['Un coffre', 25, 13, 9, 12, 5],
    ['Une malle', 30, 24, 22, 21, 20],
    ['Un carton', 18, 25, 20, 24, 7],
  ],
  build: ([what, ab, ad, ae, am, an]) => {
    const mn = root(am * am + an * an);
    const area = ab * mn;
    return {
      statement: `${what} est un pavé droit ABCDEFGH avec $AB = ${ab}$ cm, $AD = ${ad}$ cm et $AE = ${ae}$ cm. M est sur [AD] avec $AM = ${am}$ cm, N sur [AE] avec $AN = ${an}$ cm. On le coupe par le plan passant par M et N, parallèle à (AB).`,
      questions: [
        q({
          ask: 'Calcule MN, en cm.',
          answer: mn,
          result: `$${mn}$ cm`,
          look: 'Le triangle AMN est rectangle en A, dans la face ADHE.',
          direction: `Calcule $\\sqrt{${am}^2 + ${an}^2}$.`,
          right: `$MN^2 = ${am * am} + ${an * an} = ${mn * mn}$, $MN = ${mn}$ cm.`,
          wrong: 'MN est l’hypoténuse du triangle AMN : Pythagore, pas une somme.',
          lines: [`$MN^2 = ${am}^2 + ${an}^2 = ${mn * mn}$, $MN = ${mn}$ cm`],
          seconds: 75,
        }),
        q({
          ask: 'La section est un rectangle. Quelle est son aire, en cm² ?',
          answer: area,
          result: `$${area}$ cm²`,
          look: 'Le plan est parallèle à [AB] : un côté de la section mesure AB.',
          direction: `Multiplie $${ab}$ par MN.`,
          right: `$${ab} \\times ${mn} = ${area}$ cm².`,
          wrong: 'Les côtés de la section sont AB et MN.',
          lines: [`$${ab} \\times ${mn} = ${area}$ cm²`],
          seconds: 50,
        }),
      ],
    };
  },
};

/** L4 — a receding edge in cavalier perspective: its drawn length, then a true length read from a drawn one. */
const fuyante = {
  title: 'Sur une arête fuyante',
  tags: ['perspective cavalière', 'fuyante', 'section'],
  point: 'P4',
  points: '04',
  minutes: 5,
  cases: [
    [0.5, 14, 3],
    [0.5, 9, 2.5],
    [0.6, 10, 3],
    [0.4, 15, 2],
    [0.5, 22, 4],
  ],
  build: ([k, edge, drawnM]) => {
    const drawn = exact(edge * k);
    const real = exact(drawnM / k);
    return {
      statement: `Un pavé droit est dessiné en perspective cavalière avec un coefficient de réduction de $${t(k)}$ sur les fuyantes. Son arête fuyante [AD] mesure $${edge}$ cm en vrai.`,
      questions: [
        q({
          ask: 'Quelle longueur mesure [AD] sur le dessin, en cm ?',
          answer: drawn,
          result: `$${t(drawn)}$ cm`,
          look: 'Sur une fuyante, la longueur dessinée est la longueur vraie multipliée par le coefficient.',
          direction: `Multiplie $${edge}$ par $${t(k)}$.`,
          right: `$${edge} \\times ${t(k)} = ${t(drawn)}$ cm.`,
          wrong: 'Une fuyante se dessine plus courte : multiplie par le coefficient.',
          lines: [`$${edge} \\times ${t(k)} = ${t(drawn)}$ cm`],
          seconds: 45,
        }),
        q({
          ask: `Sur le dessin, un point M de [AD] est à $${t(drawnM)}$ cm de A. Quelle est la longueur AM en vrai, en cm ?`,
          answer: real,
          result: `$${t(real)}$ cm`,
          look: 'De la longueur dessinée à la longueur vraie, on fait le chemin inverse.',
          direction: `Divise $${t(drawnM)}$ par $${t(k)}$.`,
          right: `$${t(drawnM)} \\div ${t(k)} = ${t(real)}$ cm.`,
          wrong: 'En vrai, la longueur est plus grande que sur le dessin : divise par le coefficient.',
          lines: [`$${t(drawnM)} \\div ${t(k)} = ${t(real)}$ cm`],
          seconds: 60,
        }),
      ],
    };
  },
};

// —— level 5 ——
/** L5 — a ball and a circle of a given radius: OH, then the two depths that give it. */
const deux = {
  title: 'Deux profondeurs pour un même cercle',
  tags: ['section', 'boule', 'Pythagore'],
  point: 'P2',
  points: '05',
  minutes: 7,
  cases: [
    ['une bille de verre géante', 13, 12],
    ['une boule décorative', 25, 24],
    ['un ballon de baudruche', 15, 12],
    ['une sphère de jardin', 41, 40],
    ['une boule de mousse', 37, 35],
  ],
  build: ([what, R, r]) => {
    const oh = root(R * R - r * r);
    return {
      statement: `On veut couper ${what}, une boule de centre O et de rayon $${R}$ cm, par un plan horizontal, pour obtenir un disque de rayon $${r}$ cm.`,
      questions: [
        q({
          ask: 'À quelle distance de O doit passer le plan, en cm ?',
          answer: oh,
          result: `$${oh}$ cm`,
          look: 'OHM est rectangle en H : $OH^2 = R^2 - r^2$.',
          direction: `Calcule $\\sqrt{${R}^2 - ${r}^2}$.`,
          right: `$OH^2 = ${R * R} - ${r * r} = ${oh * oh}$, $OH = ${oh}$ cm.`,
          wrong: 'Le rayon de la boule est l’hypoténuse du triangle OHM.',
          lines: [`$OH^2 = ${R}^2 - ${r}^2 = ${oh * oh}$, $OH = ${oh}$ cm`],
          seconds: 75,
        }),
        q({
          ask: 'Le plan passe au-dessus de O. À quelle profondeur sous le point le plus haut, en cm ?',
          answer: R - oh,
          result: `$${R - oh}$ cm`,
          look: 'Le point le plus haut est à $R$ au-dessus de O.',
          direction: `Calcule $${R} - ${oh}$.`,
          right: `$${R} - ${oh} = ${R - oh}$ cm.`,
          wrong: 'Au-dessus du centre, la profondeur est plus petite que le rayon.',
          lines: [`$${R} - ${oh} = ${R - oh}$ cm`],
          seconds: 45,
        }),
        q({
          ask: 'Et s’il passe sous O, à quelle profondeur, en cm ?',
          answer: R + oh,
          result: `$${R + oh}$ cm`,
          look: 'Sous le centre, on descend encore de OH.',
          direction: `Calcule $${R} + ${oh}$.`,
          right: `$${R} + ${oh} = ${R + oh}$ cm.`,
          wrong: 'Sous le centre, la profondeur dépasse le rayon.',
          lines: [`$${R} + ${oh} = ${R + oh}$ cm`],
          seconds: 45,
        }),
      ],
    };
  },
};

/** L5 — a pyramid and the side of its section: k, the distance from the apex, the area. */
const brevet = {
  title: 'Retrouver le plan de coupe',
  tags: ['section', 'pyramide', 'réduction', 'brevet'],
  point: 'P3',
  points: '05',
  minutes: 8,
  cases: [
    ['Un trophée', 10, 12, 4],
    ['Une pyramide de jardin', 12, 20, 3],
    ['Un pendentif', 15, 11, 6],
    ['Un clocher', 20, 30, 5],
    ['Une sculpture', 24, 40, 18],
  ],
  build: ([what, a, h, s]) => {
    const k = exact(s / a);
    const d = exact(k * h);
    const area = exact(s * s);
    return {
      statement: `${what} a la forme d’une pyramide de sommet S, de base carrée de $${a}$ cm de côté et de hauteur $${h}$ cm. Un plan parallèle à la base la coupe selon un carré de $${s}$ cm de côté.`,
      questions: [
        q({
          ask: 'Quel est le coefficient de réduction ?',
          answer: k,
          result: `$${t(k)}$`,
          look: 'La section est une réduction de la base.',
          direction: `Divise $${s}$ par $${a}$.`,
          right: `$k = \\dfrac{${s}}{${a}} = ${t(k)}$.`,
          wrong: 'Le coefficient est le côté de la section divisé par celui de la base.',
          lines: [`$k = \\dfrac{${s}}{${a}} = ${t(k)}$`],
          seconds: 50,
        }),
        q({
          ask: 'À quelle distance de S passe le plan, en cm ?',
          answer: d,
          result: `$${t(d)}$ cm`,
          look: 'La distance au sommet est la hauteur multipliée par $k$.',
          direction: `Multiplie $${h}$ par $${t(k)}$.`,
          right: `$${h} \\times ${t(k)} = ${t(d)}$ cm.`,
          wrong: 'Le même coefficient réduit la hauteur.',
          lines: [`$${h} \\times ${t(k)} = ${t(d)}$ cm`],
          seconds: 60,
        }),
        q({
          ask: 'Quelle est l’aire de la section, en cm² ?',
          answer: area,
          result: `$${t(area)}$ cm²`,
          look: 'La section est un carré.',
          direction: `Calcule $${s}^2$.`,
          right: `$${s}^2 = ${t(area)}$ cm².`,
          wrong: 'L’aire d’un carré est son côté multiplié par lui-même.',
          lines: [`$${s}^2 = ${t(area)}$ cm²`],
          seconds: 40,
        }),
      ],
    };
  },
};

export default {
  levels: {
    1: [forme, rayon],
    2: [pyramide, cone],
    3: [profondeur, aire],
    4: [caisse, fuyante],
    5: [deux, brevet],
  },
};
