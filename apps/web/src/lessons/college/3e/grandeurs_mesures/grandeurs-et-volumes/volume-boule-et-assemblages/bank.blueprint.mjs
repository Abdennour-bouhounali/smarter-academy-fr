/**
 * THE EXERCISE FAMILIES of lesson `volume-boule-et-assemblages` — compiled into the 50 sheets of
 * `content/practice/3e/volume-boule-et-assemblages/` by
 * `npm run lesson:build -- volume-boule-et-assemblages --only bank`.
 * Every answer is COMPUTED from the case: a radius from a diameter, the number in front of π of a ball, of half a
 * ball, of a cylinder, of a cone, a display rounded (a case whose value sits too near a half is refused), the name of
 * a part read from its faces, a sum of full parts, a difference when a part is a hollow. Everyday situations — a
 * fruit, a bowl, an ice-cream cone, a toy house, a grain silo, a pierced cube, balls in their tube — none of the
 * lesson's game (the pool and its equipment).
 */
const INT = 'Un nombre entier';
const DEC = 'Un nombre décimal';
const DEC1 = 'Un nombre décimal, arrondi au dixième';
const CODE6 = 'Un nombre : 1, 2, 3, 4, 5 ou 6';
const CODE2 = 'Un nombre : 1 ou 2';
const PI = Math.PI;
/** A number in a formula: a decimal comma, thousands set apart. */
const t = (v) => {
  const [whole, frac] = String(v).split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, '\\,');
  return frac ? `${grouped}{,}${frac}` : grouped;
};
/** A value rounded to `n` decimals — refused when the rounding would be doubtful. */
const rounded = (v, n) => {
  const s = v * 10 ** n;
  if (Math.abs(s - Math.floor(s) - 0.5) < 0.04) throw new Error(`bank: ${v} is too near a half (${n} decimal)`);
  return Math.round(s) / 10 ** n;
};
/** What a calculator shows: three decimals, cut. */
const shown = (v) => `${t((Math.floor(v * 1000) / 1000).toFixed(3))}\\ldots`;
const q = (o) => ({ type: 'rational', format: INT, seconds: 60, ...o });
const whole = (v) => {
  if (!Number.isInteger(v)) throw new Error(`bank: ${v} is not a whole number`);
  return v;
};
/** The numbers in front of π. */
const kBall = (r) => whole((4 * r ** 3) / 3);
const kHalf = (r) => whole((2 * r ** 3) / 3);
const kCyl = (r, h) => r * r * h;
const kCone = (r, h) => whole((r * r * h) / 3);

/** The question « the display rounded »: the volume k × π, to `digits` decimals. */
const roundQ = (ask, k, digits, unit, more = {}) => {
  const value = rounded(k * PI, digits);
  return q({
    ask,
    answer: value,
    result: `$${t(value)}$ ${unit}`,
    format: digits ? DEC1 : INT,
    look: 'Pars de la valeur exacte : la touche $\\pi$ de la calculatrice donne la valeur approchée.',
    direction: `Garde ${digits ? 'un chiffre après la virgule' : 'la partie entière'}, puis regarde le chiffre qui suit : à partir de $5$, on arrondit au-dessus.`,
    right: `La calculatrice affiche $${t(k)}\\pi = ${shown(k * PI)}$, soit $${t(value)}$ ${unit} ${digits ? 'au dixième' : 'à l’unité'}.`,
    wrong:
      'Un arrondi n’est pas une coupure : le chiffre qui suit celui que tu gardes décide. Vérifie aussi que tu as bien utilisé la touche $\\pi$.',
    lines: [`$${t(k)}\\pi = ${shown(k * PI)}$`, `$V \\approx ${t(value)}$ ${unit}`],
    seconds: 75,
    ...more,
  });
};

/** L1 — no calculator: a diameter is given — the radius, then its cube. */
const rayon = {
  title: 'Le rayon, puis son cube',
  tags: ['boule', 'rayon', 'diamètre', 'cube'],
  point: 'P1',
  points: '02',
  minutes: 3,
  cases: [
    ['Une balle de jonglage', 6],
    ['Une orange', 8],
    ['Une boule de Noël', 10],
    ['Un pamplemousse', 12],
    ['Un globe de bureau', 20],
  ],
  build: ([thing, diam]) => {
    const r = diam / 2;
    return {
      statement: `${thing} a la forme d’une boule de diamètre $${diam}$ cm. On prépare le calcul de son volume avec la formule $V = \\dfrac{4}{3} \\times \\pi \\times r^3$.`,
      questions: [
        q({
          ask: 'Quel est le rayon $r$ de cette boule, en centimètres ?',
          answer: r,
          result: `$${r}$ cm`,
          look: 'L’énoncé donne le diamètre : la formule, elle, demande le rayon.',
          direction: 'Le diamètre traverse la boule de part en part : le rayon en est la moitié.',
          right: `$r = ${diam} \\div 2 = ${r}$ cm.`,
          wrong: 'Le rayon va du centre à la surface : c’est la moitié du diamètre, pas son double.',
          lines: [`$r = ${diam} \\div 2$`, `$r = ${r}$ cm`],
          seconds: 40,
        }),
        q({
          ask: 'Calcule $r^3$, le nombre que la formule multiplie par $\\dfrac{4}{3} \\times \\pi$.',
          answer: r ** 3,
          result: `$${t(r ** 3)}$`,
          look: 'Le cube d’un nombre est le produit de trois facteurs égaux à ce nombre.',
          direction: 'Multiplie le rayon par lui-même, puis encore une fois par le rayon.',
          right: `$r^3 = ${r} \\times ${r} \\times ${r} = ${t(r ** 3)}$.`,
          wrong: 'Le cube n’est ni le triple ni le carré : le rayon est trois fois facteur.',
          lines: [`$r^3 = ${r} \\times ${r} \\times ${r}$`, `$r^3 = ${t(r ** 3)}$`],
          seconds: 60,
        }),
      ],
    };
  },
};

/** L1 — an everyday object made of two known solids: the name of each part, read from its faces. */
const PICK =
  'Écris $1$ pour une boule, $2$ pour une demi-boule, $3$ pour un cylindre, $4$ pour un cône, $5$ pour un pavé droit, $6$ pour une pyramide.';
const SOLID = [
  null,
  ['une boule', 'Cette partie n’a aucune face plane : elle est ronde de tous les côtés.', 'Aucune face plane'],
  ['une demi-boule', 'Cette partie a une seule face plane, un disque, sous un dôme.', 'Un disque sous un dôme'],
  [
    'un cylindre',
    'Cette partie a deux faces planes : deux disques face à face, de même rayon.',
    'Deux disques de même rayon, l’un en face de l’autre',
  ],
  [
    'un cône',
    'Cette partie a une seule face plane, un disque, et se termine par une pointe.',
    'Un disque et une pointe',
  ],
  ['un pavé droit', 'Cette partie a six faces planes, toutes rectangulaires.', 'Six faces rectangulaires'],
  [
    'une pyramide',
    'Cette partie a une base aux côtés droits et des faces triangulaires qui se rejoignent en une pointe.',
    'Des faces triangulaires qui se rejoignent en une pointe',
  ],
];
const nameQ = (part, code) =>
  q({
    ask: `Quel solide reconnaît-on dans ${part} ? ${PICK}`,
    answer: code,
    result: `${code} (${SOLID[code][0]})`,
    format: CODE6,
    look: 'Cherche les faces planes de cette partie : combien y en a-t-il, et quelle est leur forme ?',
    direction: SOLID[code][1],
    right: `${SOLID[code][2]} : c’est ${SOLID[code][0]}.`,
    wrong:
      'Compte les faces planes et regarde leur forme : deux disques, un seul disque, des rectangles, des triangles, ou aucune face plane.',
    lines: [`${part} : ${SOLID[code][0]}`],
    seconds: 45,
  });
const nommer = {
  title: 'Les solides d’un objet',
  tags: ['décomposer', 'solides', 'assemblage'],
  point: 'P3',
  points: '02',
  minutes: 3,
  cases: [
    [
      'Un cornet de glace : un cornet pointu, fermé en haut par un disque, sur lequel est posée une glace en forme de dôme.',
      'le cornet',
      4,
      'la glace',
      2,
    ],
    [
      'Une maison de poupée : des murs qui forment une boîte à six faces rectangulaires, sous un toit à quatre faces triangulaires qui se rejoignent en une pointe.',
      'les murs',
      5,
      'le toit',
      6,
    ],
    [
      'Une sucette : un bonbon tout rond, sans aucune face plane, piqué sur un bâton droit dont les deux bouts sont des disques.',
      'le bonbon',
      1,
      'le bâton',
      3,
    ],
    [
      'Une tour de château en jouet : un fût dont les deux bases sont des disques, coiffé d’un toit pointu dont la base est un disque.',
      'le fût',
      3,
      'le toit',
      4,
    ],
    [
      'Un champignon en bois : un pied dont les deux bouts sont des disques, sous un chapeau en forme de dôme posé sur sa face plane.',
      'le pied',
      3,
      'le chapeau',
      2,
    ],
  ],
  build: ([statement, part1, code1, part2, code2]) => ({
    statement,
    questions: [nameQ(part1, code1), nameQ(part2, code2)],
  }),
};

/** L2 — no calculator: a bowl is half a ball — the whole ball's exact volume, then the bowl's. */
const bol = {
  title: 'La demi-boule et la boule',
  tags: ['boule', 'demi-boule', 'valeur exacte'],
  point: 'P1',
  points: '03',
  minutes: 5,
  cases: [
    ['Une coupelle', 'de la coupelle', 3],
    ['Une coupe à fruits', 'de la coupe', 6],
    ['Un moule à gâteau', 'du moule', 9],
    ['Un saladier', 'du saladier', 12],
    ['Une bassine', 'de la bassine', 15],
  ],
  build: ([thing, ofThing, r]) => {
    const k = kBall(r);
    const half = kHalf(r);
    return {
      statement: `${thing} a la forme d’une demi-boule de rayon $${r}$ cm.`,
      questions: [
        q({
          ask: 'Le volume d’une boule entière de même rayon s’écrit $k \\times \\pi$ cm³. Calcule le nombre $k$.',
          answer: k,
          result: `$${t(k)}$ (la boule : $${t(k)}\\pi$ cm³)`,
          look: 'Le volume d’une boule de rayon $r$ : $\\dfrac{4}{3} \\times \\pi \\times r^3$. On garde $\\pi$ et l’on calcule le reste.',
          direction: 'Calcule le cube du rayon, puis prends-en les quatre tiers : divise par $3$, multiplie par $4$.',
          right: `$\\dfrac{4}{3} \\times ${r}^3 = \\dfrac{4}{3} \\times ${t(r ** 3)} = ${t(k)}$ : la boule a pour volume $${t(k)}\\pi$ cm³.`,
          wrong: 'Vérifie la puissance : un volume demande le cube du rayon. Puis les quatre tiers de ce cube.',
          lines: [`$r^3 = ${t(r ** 3)}$`, `$\\dfrac{4}{3} \\times ${t(r ** 3)} = ${t(k)}$`, `$V = ${t(k)}\\pi$ cm³`],
          seconds: 90,
        }),
        q({
          ask: `Le volume ${ofThing} s’écrit $m \\times \\pi$ cm³. Calcule le nombre $m$.`,
          answer: half,
          result: `$${t(half)}$ (${thing.toLowerCase()} : $${t(half)}\\pi$ cm³)`,
          look: 'Une demi-boule est la moitié d’une boule de même rayon.',
          direction: 'Prends la moitié du volume de la boule entière : $\\pi$ reste en facteur.',
          right: `$${t(k)}\\pi \\div 2 = ${t(half)}\\pi$ cm³.`,
          wrong: 'La demi-boule contient deux fois moins que la boule entière : on divise son volume par $2$.',
          lines: [`$${t(k)}\\pi \\div 2 = ${t(half)}\\pi$`, `$V = ${t(half)}\\pi$ cm³`],
          seconds: 45,
        }),
      ],
    };
  },
};

/** L2 — an exact value in π is given: the display rounded to the unit, then to the tenth. */
const arrondir = {
  title: 'De la valeur exacte à l’arrondi',
  tags: ['valeur exacte', 'valeur approchée', 'arrondi', 'calculatrice'],
  point: 'P2',
  points: '03',
  minutes: 4,
  brevet: 2,
  calculator: true,
  cases: [
    ['Un dé à coudre', 9],
    ['Une balle rebondissante', 12],
    ['Un verre', 40],
    ['Une boîte de conserve', 100],
    ['Une bouteille', 320],
  ],
  build: ([thing, k]) => ({
    statement: `${thing} a pour volume exact $${k}\\pi$ cm³.`,
    questions: [
      roundQ('Donne ce volume arrondi au cm³.', k, 0, 'cm³'),
      roundQ('Donne ce volume arrondi au dixième de cm³.', k, 1, 'cm³'),
    ],
  }),
};

/** L3 — a ball whose diameter is given: its radius, then its volume to the unit, on the calculator. */
const calculette = {
  title: 'Le volume d’une boule à la calculatrice',
  tags: ['boule', 'diamètre', 'valeur approchée', 'calculatrice'],
  point: 'P2',
  points: '03',
  minutes: 5,
  brevet: 2,
  calculator: true,
  cases: [
    ['Une bille', 3],
    ['Une pomme', 8],
    ['Un melon', 14],
    ['Une pastèque', 22],
    ['Un ballon de plage', 24],
  ],
  build: ([thing, diam]) => {
    const r = diam / 2;
    const value = rounded((4 / 3) * PI * r ** 3, 0);
    return {
      statement: `${thing} a la forme d’une boule de diamètre $${diam}$ cm.`,
      questions: [
        q({
          ask: 'Quel est le rayon de cette boule, en centimètres ?',
          answer: r,
          result: `$${t(r)}$ cm`,
          format: Number.isInteger(r) ? INT : DEC,
          look: 'La formule du volume d’une boule demande le rayon, pas le diamètre.',
          direction: 'Le rayon est la moitié du diamètre.',
          right: `$r = ${diam} \\div 2 = ${t(r)}$ cm.`,
          wrong: 'Le rayon va du centre à la surface : c’est la moitié du diamètre.',
          lines: [`$r = ${diam} \\div 2 = ${t(r)}$ cm`],
          points: ['P1'],
          seconds: 40,
        }),
        q({
          ask: 'Calcule le volume de cette boule, arrondi au cm³.',
          answer: value,
          result: `$${t(value)}$ cm³`,
          look: 'Le volume d’une boule de rayon $r$ : $\\dfrac{4}{3} \\times \\pi \\times r^3$, avec le rayon trouvé.',
          direction:
            'Tape le calcul en une seule fois, avec la touche $\\pi$ et le cube du rayon, puis arrondis l’affichage à l’unité.',
          right: `$V = \\dfrac{4}{3} \\times \\pi \\times ${t(r)}^3 = ${shown((4 / 3) * PI * r ** 3)}$, soit $${t(value)}$ cm³ à l’unité.`,
          wrong:
            'Vérifie trois choses : le rayon et non le diamètre, la puissance $3$ et non $2$, puis le chiffre qui suit l’unité pour arrondir.',
          lines: [`$V = \\dfrac{4}{3} \\times \\pi \\times ${t(r)}^3$`, `$V \\approx ${t(value)}$ cm³`],
          seconds: 100,
        }),
      ],
    };
  },
};

/** L3 — no calculator: two volumes are given — added when both parts are full, taken away when one is a hollow. */
const operation = {
  title: 'Ajouter ou retrancher',
  tags: ['assemblage', 'solide évidé', 'somme', 'différence'],
  point: 'P4',
  points: '03',
  minutes: 4,
  cases: [
    [
      'Une tour en bois est faite d’un pavé droit de volume $A$ cm³ surmonté d’une pyramide de volume $B$ cm³.',
      240,
      80,
      true,
      'cm³',
    ],
    [
      'Un bloc de pierre de volume $A$ dm³ est creusé d’une vasque en forme de demi-boule, de volume $B$ dm³.',
      125,
      18,
      false,
      'dm³',
    ],
    [
      'Une pièce de métal est un cylindre de volume $A$ cm³, percé de part en part d’un trou de volume $B$ cm³.',
      310,
      45,
      false,
      'cm³',
    ],
    ['Un flacon est fait d’un cylindre de volume $A$ cm³ surmonté d’un cône de volume $B$ cm³.', 180, 35, true, 'cm³'],
    [
      'Un cube de mousse de volume $A$ cm³ est creusé d’un logement en forme de pavé droit, de volume $B$ cm³.',
      512,
      96,
      false,
      'cm³',
    ],
  ],
  build: ([text, a, b, plus, unit]) => {
    const value = plus ? a + b : a - b;
    return {
      statement: text.replace('$A$', `$${a}$`).replace('$B$', `$${b}$`),
      questions: [
        q({
          ask: 'Pour obtenir le volume de matière de cet objet, que fait-on des deux volumes ? Écris $1$ pour « on les ajoute », $2$ pour « on retranche le second du premier ».',
          answer: plus ? 1 : 2,
          result: plus ? '1 (on les ajoute)' : '2 (on retranche le second du premier)',
          format: CODE2,
          look: 'Demande-toi si la seconde partie est pleine de matière, ou si c’est un vide.',
          direction: plus
            ? 'Les deux parties sont pleines et posées l’une sur l’autre : chacune apporte sa matière.'
            : 'La seconde partie est un creux : à cet endroit, il n’y a pas de matière.',
          right: plus
            ? 'Deux parties pleines : leurs volumes s’ajoutent.'
            : 'Un creux enlève de la matière : son volume se retranche.',
          wrong: 'Une partie pleine ajoute son volume ; un creux, un trou ou un logement retranche le sien.',
          lines: [plus ? 'deux parties pleines : une somme' : 'un creux : une différence'],
          points: ['P3'],
          seconds: 40,
        }),
        q({
          ask: `Calcule le volume de matière de cet objet, en ${unit}.`,
          answer: value,
          result: `$${value}$ ${unit}`,
          look: 'Les deux volumes sont dans la même unité : il reste une seule opération à faire.',
          direction: plus
            ? 'Ajoute les deux volumes de l’énoncé.'
            : 'Retire le volume du creux du volume du solide plein.',
          right: `$${a} ${plus ? '+' : '-'} ${b} = ${value}$ ${unit}.`,
          wrong: 'Vérifie l’opération choisie, puis le calcul posé.',
          lines: [`$${a} ${plus ? '+' : '-'} ${b} = ${value}$ ${unit}`],
          seconds: 50,
        }),
      ],
    };
  },
};

/** L4 — a grain silo: a cylinder under half a ball — the exact volume, then the cubic metre. */
const silo = {
  title: 'Le silo à grains',
  tags: ['assemblage', 'cylindre', 'demi-boule', 'valeur exacte', 'calculatrice'],
  point: 'P4',
  points: '04',
  minutes: 7,
  calculator: true,
  cases: [
    [3, 10],
    [6, 5],
    [3, 8],
    [6, 10],
    [9, 4],
  ],
  build: ([r, h]) => {
    const cyl = kCyl(r, h);
    const dome = kHalf(r);
    const k = cyl + dome;
    return {
      statement: `Un silo à grains est formé d’un cylindre de rayon $${r}$ m et de hauteur $${h}$ m, surmonté d’un toit en forme de demi-boule de même rayon.`,
      questions: [
        q({
          ask: 'Le volume exact du silo s’écrit $k \\times \\pi$ m³. Calcule le nombre $k$.',
          answer: k,
          result: `$${t(k)}$ (le silo : $${t(k)}\\pi$ m³)`,
          look: 'Le silo a deux parties pleines : calcule le volume exact de chacune, en gardant $\\pi$.',
          direction:
            'Cylindre : $\\pi \\times r^2 \\times h$. Demi-boule : la moitié de $\\dfrac{4}{3} \\times \\pi \\times r^3$. Ajoute ensuite les deux nombres placés devant $\\pi$.',
          right: `Cylindre : $\\pi \\times ${r}^2 \\times ${h} = ${t(cyl)}\\pi$. Demi-boule : $\\dfrac{2}{3} \\times \\pi \\times ${r}^3 = ${t(dome)}\\pi$. Silo : $${t(cyl)}\\pi + ${t(dome)}\\pi = ${t(k)}\\pi$ m³.`,
          wrong:
            'Vérifie chaque partie : le rayon au carré pour le cylindre, au cube pour la demi-boule, qui est la moitié d’une boule. Les deux parties sont pleines : on ajoute.',
          lines: [
            `cylindre : $\\pi \\times ${r}^2 \\times ${h} = ${t(cyl)}\\pi$`,
            `demi-boule : $\\dfrac{2}{3} \\times \\pi \\times ${r}^3 = ${t(dome)}\\pi$`,
            `silo : $${t(cyl)}\\pi + ${t(dome)}\\pi = ${t(k)}\\pi$ m³`,
          ],
          seconds: 150,
        }),
        roundQ('Calcule le volume du silo, arrondi au m³.', k, 0, 'm³', { points: ['P2'] }),
      ],
    };
  },
};

/** L4 — an ice-cream cone: a cone full to the brim under half a ball — the cone alone, then the whole to the tenth. */
const cornet = {
  title: 'Le cornet de glace',
  tags: ['assemblage', 'cône', 'demi-boule', 'valeur approchée', 'calculatrice'],
  point: 'P4',
  points: '04',
  minutes: 7,
  calculator: true,
  cases: [
    [3, 10],
    [3, 11],
    [3, 14],
    [3, 13],
    [6, 10],
  ],
  build: ([r, h]) => {
    const cone = kCone(r, h);
    const dome = kHalf(r);
    const k = cone + dome;
    return {
      statement: `Une glace est formée d’un cornet en forme de cône, de rayon $${r}$ cm et de hauteur $${h}$ cm, rempli à ras bord et surmonté d’une demi-boule de glace de même rayon.`,
      questions: [
        q({
          ask: 'Le volume exact de la glace contenue dans le cornet s’écrit $k \\times \\pi$ cm³. Calcule le nombre $k$.',
          answer: cone,
          result: `$${t(cone)}$ (le cornet : $${t(cone)}\\pi$ cm³)`,
          look: 'Le cornet est un cône : son volume est le tiers de celui du cylindre de même base et de même hauteur.',
          direction: 'Calcule $r^2 \\times h$, puis prends-en le tiers : $\\pi$ reste en facteur.',
          right: `$\\dfrac{1}{3} \\times \\pi \\times ${r}^2 \\times ${h} = ${t(cone)}\\pi$ cm³.`,
          wrong:
            'Le rayon est au carré, et il ne faut pas oublier le tiers : sans lui, on obtient le volume d’un cylindre.',
          lines: [`$\\dfrac{1}{3} \\times \\pi \\times ${r}^2 \\times ${h} = ${t(cone)}\\pi$ cm³`],
          points: ['P2'],
          seconds: 90,
        }),
        roundQ('Calcule le volume de toute la glace, arrondi au dixième de cm³.', k, 1, 'cm³', {
          look: 'Ajoute au cornet la demi-boule posée dessus : garde $\\pi$ jusqu’à la somme, et arrondis une seule fois.',
          direction:
            'Demi-boule : la moitié de $\\dfrac{4}{3} \\times \\pi \\times r^3$. Ajoute les deux valeurs exactes, puis utilise la touche $\\pi$.',
          right: `Demi-boule : $\\dfrac{2}{3} \\times \\pi \\times ${r}^3 = ${t(dome)}\\pi$. Glace : $${t(cone)}\\pi + ${t(dome)}\\pi = ${t(k)}\\pi = ${shown(k * PI)}$, soit $${t(rounded(k * PI, 1))}$ cm³ au dixième.`,
          lines: [
            `demi-boule : $\\dfrac{2}{3} \\times \\pi \\times ${r}^3 = ${t(dome)}\\pi$`,
            `glace : $${t(cone)}\\pi + ${t(dome)}\\pi = ${t(k)}\\pi$`,
            `$V \\approx ${t(rounded(k * PI, 1))}$ cm³`,
          ],
          seconds: 150,
        }),
      ],
    };
  },
};

/** L5 — a cube pierced through by a cylinder: the full cube, then the matter left, to the unit. */
const perce = {
  title: 'Le cube percé',
  tags: ['solide évidé', 'cube', 'cylindre', 'différence', 'calculatrice'],
  point: 'P4',
  points: '05',
  minutes: 8,
  brevet: 2,
  calculator: true,
  cases: [
    [10, 3],
    [8, 3],
    [6, 2],
    [14, 4],
    [20, 5],
  ],
  build: ([a, r]) => {
    const cube = a ** 3;
    const hole = kCyl(r, a);
    const value = rounded(cube - hole * PI, 0);
    return {
      statement: `Un cube en bois d’arête $${a}$ cm est percé de part en part, d’une face à la face opposée, par un trou en forme de cylindre de rayon $${r}$ cm.`,
      questions: [
        q({
          ask: 'Calcule le volume du cube avant le perçage, en cm³.',
          answer: cube,
          result: `$${t(cube)}$ cm³`,
          look: 'Le volume d’un cube est le cube de son arête.',
          direction: 'Multiplie l’arête par elle-même, puis encore une fois par l’arête.',
          right: `$${a}^3 = ${a} \\times ${a} \\times ${a} = ${t(cube)}$ cm³.`,
          wrong: 'Le volume d’un cube n’est pas le triple de l’arête : l’arête est trois fois facteur.',
          lines: [`$${a}^3 = ${t(cube)}$ cm³`],
          points: ['P3'],
          seconds: 50,
        }),
        q({
          ask: 'Calcule le volume de bois qui reste, arrondi au cm³.',
          answer: value,
          result: `$${t(value)}$ cm³`,
          look: 'Le trou traverse tout le cube : c’est un cylindre dont la hauteur est l’arête du cube.',
          direction:
            'Calcule le volume exact du trou, $\\pi \\times r^2 \\times h$, puis retire-le du volume du cube. Arrondis une seule fois, à la fin.',
          right: `Trou : $\\pi \\times ${r}^2 \\times ${a} = ${t(hole)}\\pi$ cm³. Bois : $${t(cube)} - ${t(hole)}\\pi = ${shown(cube - hole * PI)}$, soit $${t(value)}$ cm³ à l’unité.`,
          wrong:
            'Le trou est un vide : son volume se retranche. Sa hauteur est l’arête du cube, et son rayon est au carré.',
          lines: [
            `trou : $\\pi \\times ${r}^2 \\times ${a} = ${t(hole)}\\pi$ cm³`,
            `bois : $${t(cube)} - ${t(hole)}\\pi \\approx ${t(value)}$ cm³`,
          ],
          seconds: 180,
        }),
      ],
    };
  },
};

/** L5 — three balls in their tube: the three balls' exact volume, then the empty space, to the unit. */
const tube = {
  title: 'Trois balles dans un tube',
  tags: ['boule', 'cylindre', 'différence', 'valeur exacte', 'calculatrice'],
  point: 'P4',
  points: '05',
  minutes: 8,
  brevet: 2,
  calculator: true,
  cases: [[2], [3], [4], [5], [6]],
  build: ([r]) => {
    const balls = 3 * ((4 * r ** 3) / 3);
    const cyl = kCyl(r, 6 * r);
    const empty = cyl - balls;
    const value = rounded(empty * PI, 0);
    return {
      statement: `Trois balles identiques, de rayon $${r}$ cm, sont rangées dans un tube en forme de cylindre. Le tube a le même rayon que les balles, et sa hauteur est celle des trois balles empilées.`,
      questions: [
        q({
          ask: 'Le volume exact des trois balles réunies s’écrit $k \\times \\pi$ cm³. Calcule le nombre $k$.',
          answer: balls,
          result: `$${t(balls)}$ (les trois balles : $${t(balls)}\\pi$ cm³)`,
          look: 'Chaque balle est une boule de rayon connu : écris son volume exact, puis celui de trois balles.',
          direction:
            'Une balle : $\\dfrac{4}{3} \\times \\pi \\times r^3$. Trois balles : trois fois ce volume, et les tiers se simplifient.',
          right: `$3 \\times \\dfrac{4}{3} \\times \\pi \\times ${r}^3 = 4 \\times \\pi \\times ${t(r ** 3)} = ${t(balls)}\\pi$ cm³.`,
          wrong:
            'Vérifie le cube du rayon, puis multiplie par $3$ le volume d’une balle : $3 \\times \\dfrac{4}{3} = 4$.',
          lines: [
            `une balle : $\\dfrac{4}{3} \\times \\pi \\times ${r}^3$`,
            `trois balles : $4 \\times \\pi \\times ${t(r ** 3)} = ${t(balls)}\\pi$ cm³`,
          ],
          points: ['P1'],
          seconds: 120,
        }),
        q({
          ask: 'Calcule le volume de l’espace vide qui reste dans le tube, arrondi au cm³.',
          answer: value,
          result: `$${t(value)}$ cm³`,
          look: 'L’espace vide est ce qui reste du tube une fois les balles retirées : une différence de volumes.',
          direction:
            'La hauteur du tube est celle de trois balles, donc de trois diamètres. Calcule le volume exact du tube, retire celui des trois balles, puis arrondis.',
          right: `Hauteur du tube : $3 \\times ${2 * r} = ${6 * r}$ cm. Tube : $\\pi \\times ${r}^2 \\times ${6 * r} = ${t(cyl)}\\pi$. Vide : $${t(cyl)}\\pi - ${t(balls)}\\pi = ${t(empty)}\\pi = ${shown(empty * PI)}$, soit $${t(value)}$ cm³ à l’unité.`,
          wrong:
            'Une balle occupe un diamètre de hauteur, pas un rayon. Garde $\\pi$ dans les deux volumes, retranche, et arrondis à la fin.',
          lines: [
            `tube : $\\pi \\times ${r}^2 \\times ${6 * r} = ${t(cyl)}\\pi$`,
            `vide : $${t(cyl)}\\pi - ${t(balls)}\\pi = ${t(empty)}\\pi$`,
            `$V \\approx ${t(value)}$ cm³`,
          ],
          seconds: 180,
        }),
      ],
    };
  },
};

export default {
  levels: {
    1: [rayon, nommer],
    2: [bol, arrondir],
    3: [calculette, operation],
    4: [silo, cornet],
    5: [perce, tube],
  },
};
