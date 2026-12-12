/**
 * THE EXERCISE FAMILIES of lesson `representations-des-solides` — compiled into the 50 sheets of
 * `content/practice/3e/representations-des-solides/` by `npm run lesson:build -- representations-des-solides --only bank`.
 * Every answer is COMPUTED from the case: the views of a stack of cubes (the cases of the top view, the squares of the
 * front view, the fewest and the most cubes two views allow), the faces of a prism's net, the angle of a cone's sector,
 * the area of a box's net, a receding edge in cavalier perspective and the true depth it stands for, a pyramid's
 * apothem. Everyday things — shelves, a gift box, a lampshade, a tent, a silo, a planter — none of the lesson's game
 * (the park's model, its blocks, its abri, its rope pyramid, its tipi). Its oracle: scripts/practice-oracle/representations-des-solides.mjs.
 */
const INT = 'Un nombre entier';
const DEC = 'Un nombre décimal';
/** A number in a formula: a decimal comma. */
const t = (v) => String(v).replace('.', '{,}');
/** A question; a decimal result written as a formula (« $8{,}5$ »). */
const q = (o) => ({
  type: 'rational',
  format: INT,
  seconds: 60,
  result: Number.isInteger(o.answer) ? String(o.answer) : `$${t(o.answer)}$`,
  ...o,
});
const exact = (v) => Math.round(v * 1e6) / 1e6;
const whole = (v) => {
  const w = exact(v);
  if (!Number.isInteger(w)) throw new Error(`bank: ${v} is not a whole number`);
  return w;
};
/** « un bac » → « d’un bac », « une niche » → « d’une niche ». */
const de = (x) => x.replace(/^(une?) /, 'd’$1 ');
const list = (a) =>
  a
    .map((x) => `$${x}$`)
    .join(', ')
    .replace(/, ([^,]*)$/, ' et $1');

// —— level 1 ——
/** L1 — a stack of cubes: two rows (front, back) of column heights. The top view's cases, the front view's squares. */
const empilement = {
  title: 'Les vues d’un empilement',
  tags: ['vue de face', 'vue de dessus', 'cubes'],
  point: 'P1',
  minutes: 3,
  cases: [
    [
      [2, 1, 3],
      [1, 0, 1],
    ],
    [
      [1, 1, 2],
      [3, 1, 0],
    ],
    [
      [3, 2, 1],
      [1, 1, 1],
    ],
    [
      [1, 0, 2],
      [2, 2, 1],
    ],
    [
      [2, 2, 1],
      [0, 3, 1],
    ],
  ],
  build: ([front, back]) => {
    const cells = [...front, ...back].filter((h) => h > 0).length;
    const face = front.map((h, i) => Math.max(h, back[i]));
    const squares = face.reduce((s, h) => s + h, 0);
    return {
      statement: `Une étagère de jeux est un empilement de cubes sur deux rangées de trois cases. De gauche à droite, la rangée de devant a des colonnes de ${list(front)} cubes, la rangée du fond de ${list(back)} cubes ($0$ : une case vide).`,
      questions: [
        q({
          ask: 'Combien de carrés compte la vue de dessus de l’étagère ?',
          answer: cells,
          look: 'De dessus, une colonne se voit comme un seul carré, quelle que soit sa hauteur.',
          direction: 'Compte les cases où il y a au moins un cube.',
          right: `$${cells}$ cases occupées : $${cells}$ carrés.`,
          wrong: 'La vue de dessus ne montre aucune hauteur : chaque case occupée donne un carré, une case vide aucun.',
          lines: [`$${cells}$ carrés`],
          seconds: 45,
        }),
        q({
          ask: 'Combien de carrés compte la vue de face de l’étagère ?',
          answer: squares,
          look: 'De face, dans chaque file de deux cases, on voit la plus haute des deux colonnes.',
          direction: 'Pour chaque file, garde la plus haute colonne, puis additionne.',
          right: `De face : ${list(face)}, soit $${squares}$ carrés.`,
          wrong:
            'De face, la colonne du fond n’ajoute rien si celle de devant est plus haute : garde le maximum de chaque file.',
          lines: [`$${face.join(' + ')} = ${squares}$`],
        }),
      ],
    };
  },
};

/** L1 — a right prism whose base has n sides: the faces of its net, the rectangles among them. */
const prisme = {
  title: 'Le patron d’un prisme droit',
  tags: ['patron', 'prisme droit', 'faces'],
  point: 'P2',
  minutes: 3,
  cases: [
    [3, 'un triangle', 'une tente canadienne'],
    [5, 'un pentagone', 'une boîte à bonbons'],
    [6, 'un hexagone', 'un crayon géant'],
    [8, 'un octogone', 'une boîte à chapeau'],
    [4, 'un losange', 'une boîte cadeau'],
  ],
  build: ([n, base, thing]) => ({
    statement: `Pour un spectacle, on fabrique ${thing} en carton : c’est un prisme droit dont la base est ${base}.`,
    questions: [
      q({
        ask: 'Combien de faces compte son patron ?',
        answer: n + 2,
        look: 'Un prisme droit a deux bases, et une face latérale par côté de la base.',
        direction: `La base a $${n}$ côtés.`,
        right: `$2$ bases et $${n}$ faces latérales : $${n + 2}$ faces.`,
        wrong: 'Compte les deux bases, puis une face rectangulaire pour chaque côté de la base.',
        lines: [`$2 + ${n} = ${n + 2}$`],
        seconds: 45,
      }),
      q({
        ask: 'Combien de ces faces sont des rectangles ?',
        answer: n,
        look: 'Les faces latérales d’un prisme droit sont des rectangles.',
        direction: 'Une face latérale par côté de la base.',
        right: `$${n}$ rectangles, un par côté de la base.`,
        wrong: 'Les deux bases ne sont pas des rectangles : seules les faces latérales le sont.',
        lines: [`$${n}$ rectangles`],
        seconds: 45,
      }),
    ],
  }),
};

// —— level 2 ——
/** L2 — a box drawn in cavalier perspective (45°, 0,5): the front edge, the receding edge. */
const fuyante = {
  title: 'Une boîte en perspective cavalière',
  tags: ['perspective cavalière', 'fuyante', 'coefficient'],
  point: 'P3',
  minutes: 3,
  cases: [
    [18, 7, 6, 'une boîte de jeu'],
    [24, 9, 14, 'une caisse à outils'],
    [30, 5, 17, 'un plumier'],
    [9, 9, 9, 'un dé géant'],
    [22, 8, 19, 'une boîte à pain'],
  ],
  build: ([w, h, d, thing]) => {
    const r = exact(d * 0.5);
    return {
      statement: `On dessine ${thing} en perspective cavalière (angle $45^\\circ$, coefficient $0{,}5$). C’est un pavé droit de $${w}$ cm de large, $${h}$ cm de haut et $${d}$ cm de profondeur, la face de $${w}$ cm sur $${h}$ cm dessinée devant.`,
      questions: [
        q({
          ask: 'Quelle est, sur le dessin, la longueur de l’arête horizontale de devant, en cm ?',
          answer: w,
          look: 'La face de devant est dessinée en vraie grandeur.',
          direction: 'Elle garde ses longueurs : lis la largeur de la boîte.',
          right: `En vraie grandeur : $${w}$ cm.`,
          wrong: 'Seules les fuyantes sont réduites : la face de devant garde ses vraies longueurs.',
          lines: [`$${w}$ cm`],
          seconds: 45,
        }),
        q({
          ask: 'Quelle est, sur le dessin, la longueur d’une fuyante, en cm ?',
          answer: r,
          format: Number.isInteger(r) ? INT : DEC,
          look: 'Une fuyante représente la profondeur, multipliée par le coefficient de réduction.',
          direction: `Multiplie $${d}$ par $0{,}5$.`,
          right: `$${d} \\times 0{,}5 = ${t(r)}$ cm.`,
          wrong:
            'La fuyante n’est ni la vraie profondeur ni une autre arête : c’est la profondeur multipliée par $0{,}5$.',
          lines: [`$${d} \\times 0{,}5 = ${t(r)}$`],
        }),
      ],
    };
  },
};

/** L2 — a box (length, width, height): the area of its net, the strip of its four side faces. */
const patronPave = {
  title: 'Le patron d’une boîte',
  tags: ['patron', 'pavé droit', 'aire'],
  point: 'P2',
  minutes: 4,
  cases: [
    [8, 5, 3, 'une boîte à thé'],
    [9, 4, 3, 'un étui à lunettes'],
    [7, 6, 5, 'une boîte à gâteaux'],
    [14, 3, 2, 'une boîte à crayons'],
    [6, 4, 4, 'une boîte à savon'],
  ],
  build: ([L, l, h, thing]) => {
    const area = 2 * (L * l + L * h + l * h);
    const strip = 2 * (l + h);
    return {
      statement: `On découpe le patron d’${thing} : un pavé droit de longueur $${L}$ cm, de largeur $${l}$ cm et de hauteur $${h}$ cm. Quatre faces de longueur $${L}$ cm forment une bande ; les deux autres faces la ferment.`,
      questions: [
        q({
          ask: 'Quelle est l’aire du patron, en cm² ?',
          answer: area,
          look: 'Le patron a six faces rectangulaires, deux de chaque sorte.',
          direction: `Additionne deux fois $${L} \\times ${l}$, deux fois $${L} \\times ${h}$ et deux fois $${l} \\times ${h}$.`,
          right: `$2 \\times (${L * l} + ${L * h} + ${l * h}) = ${area}$ cm².`,
          wrong: 'Vérifie que tu as bien six faces : deux de chaque sorte de rectangle.',
          lines: [`$2 \\times (${L} \\times ${l} + ${L} \\times ${h} + ${l} \\times ${h}) = ${area}$`],
          seconds: 90,
        }),
        q({
          ask: 'Quelle est la longueur de la bande des quatre faces, en cm (le côté qui fait le tour de la boîte) ?',
          answer: strip,
          look: 'La bande fait le tour de la boîte : deux largeurs et deux hauteurs.',
          direction: `Additionne $${l}$, $${h}$, $${l}$ et $${h}$.`,
          right: `$2 \\times (${l} + ${h}) = ${strip}$ cm.`,
          wrong: 'La bande fait le tour d’une face de bout : compte chacun de ses quatre côtés.',
          lines: [`$2 \\times (${l} + ${h}) = ${strip}$`],
        }),
      ],
    };
  },
};

// —— level 3 ——
/** L3 — the front view (three columns) and a top view of two full rows: the fewest and the most cubes. */
const auMoins = {
  title: 'Au moins, au plus',
  tags: ['vue de face', 'vue de dessus', 'plusieurs solides'],
  point: 'P1',
  minutes: 4,
  cases: [
    [2, 4, 1],
    [3, 1, 2],
    [1, 2, 4],
    [4, 3, 1],
    [2, 1, 3],
  ],
  build: (face) => {
    const min = face.reduce((s, h) => s + h + 1, 0);
    const max = face.reduce((s, h) => s + 2 * h, 0);
    return {
      statement: `Un artiste empile des cubes sur une table quadrillée. Sa vue de face montre, de gauche à droite, des colonnes de ${list(face)} carrés ; sa vue de dessus, deux rangées pleines de $3$ cases.`,
      questions: [
        q({
          ask: 'Combien de cubes y a-t-il au moins ?',
          answer: min,
          look: 'Chaque file a deux cases occupées ; de face, on voit la plus haute des deux colonnes.',
          direction: 'Dans chaque file, une colonne a la hauteur vue de face, l’autre au moins un cube.',
          right: `$${face.map((h) => `${h} + 1`).join(' + ')} = ${min}$ cubes au moins.`,
          wrong:
            'Chaque case vue de dessus porte au moins un cube, et chaque file a une colonne de la hauteur vue de face.',
          lines: [`$${face.map((h) => `(${h} + 1)`).join(' + ')} = ${min}$`],
          seconds: 90,
        }),
        q({
          ask: 'Combien de cubes y a-t-il au plus ?',
          answer: max,
          look: 'Une colonne cachée derrière une autre peut être aussi haute qu’elle, pas plus.',
          direction: 'Dans chaque file, les deux colonnes peuvent avoir la hauteur vue de face.',
          right: `$${face.map((h) => `2 \\times ${h}`).join(' + ')} = ${max}$ cubes au plus.`,
          wrong:
            'Une colonne plus haute que la vue de face se verrait de face : chaque colonne est au plus aussi haute.',
          lines: [`$${face.map((h) => `2 \\times ${h}`).join(' + ')} = ${max}$`],
          seconds: 90,
        }),
      ],
    };
  },
};

/** L3 — a cone (base radius, slant height): the angle of its sector; another cone of the same slant height. */
const cone = {
  title: 'Le patron d’un cône',
  tags: ['patron', 'cône', 'secteur'],
  point: 'P2',
  minutes: 4,
  cases: [
    [1, 4, 180, 'un chapeau pointu'],
    [3, 5, 72, 'un abat-jour'],
    [2, 9, 120, 'un cornet de glace'],
    [5, 6, 240, 'un entonnoir'],
    [4, 20, 54, 'un toit de manège'],
  ],
  build: ([r, g, a2, thing]) => {
    const a = whole((r / g) * 360);
    const r2 = exact((a2 / 360) * g);
    return {
      statement: `On fabrique ${thing} en carton : un cône de révolution dont la base a un rayon de $${r}$ cm et dont la génératrice mesure $${g}$ cm.`,
      questions: [
        q({
          ask: 'Quel est, en degrés, l’angle du secteur de disque de son patron ?',
          answer: a,
          look: 'L’arc du secteur doit faire exactement le tour du disque de base.',
          direction: `Le secteur est la fraction $\\dfrac{${r}}{${g}}$ du disque de rayon $${g}$ cm : multiplie-la par $360^\\circ$.`,
          right: `$\\dfrac{${r}}{${g}} \\times 360 = ${a}^\\circ$.`,
          wrong: 'Le secteur a pour rayon la génératrice ; son arc a la longueur du périmètre de la base.',
          lines: [`$\\dfrac{${r}}{${g}} \\times 360 = ${a}$`],
          seconds: 90,
        }),
        q({
          ask: `Un autre cône a la même génératrice, $${g}$ cm, et un secteur de $${a2}^\\circ$. Quel est le rayon de sa base, en cm ?`,
          answer: r2,
          format: Number.isInteger(r2) ? INT : DEC,
          look: 'Le rapport de l’angle à $360^\\circ$ est le rapport du rayon de base à la génératrice.',
          direction: `Multiplie $${g}$ par $\\dfrac{${a2}}{360}$.`,
          right: `$\\dfrac{${a2}}{360} \\times ${g} = ${t(r2)}$ cm.`,
          wrong: 'Le rayon de base est une fraction de la génératrice : la même que l’angle du secteur dans un tour.',
          lines: [`$\\dfrac{${a2}}{360} \\times ${g} = ${t(r2)}$`],
          seconds: 90,
        }),
      ],
    };
  },
};

// —— level 4 ——
/** L4 — two boxes in cavalier perspective (45°, 0,5): a receding edge drawn; a true depth read back from a drawing. */
const dessiner = {
  title: 'Dessiner et relire une perspective',
  tags: ['perspective cavalière', 'fuyante', 'vraie grandeur'],
  point: 'P3',
  minutes: 4,
  cases: [
    [26, 4.5, 'une jardinière', 'un bac à sable'],
    [34, 8.5, 'un banc de jardin', 'une table basse'],
    [46, 6, 'un aquarium', 'une vitrine'],
    [38, 9.5, 'un coffre à jouets', 'une malle'],
    [54, 7, 'une niche', 'un clapier'],
  ],
  build: ([d1, drawn, a, b]) => {
    const r = exact(d1 * 0.5);
    const real = exact(drawn / 0.5);
    return {
      statement: `Pour une affiche, on dessine des meubles en perspective cavalière (angle $45^\\circ$, coefficient de réduction $0{,}5$), leur face de devant en vraie grandeur, à l’échelle $\\dfrac{1}{10}$. À l’échelle, ${a} a une profondeur de $${d1}$ cm. Sur le dessin, les fuyantes ${de(b)} mesurent $${t(drawn)}$ cm.`,
      questions: [
        q({
          ask: `Quelle longueur, en cm, pour les fuyantes ${de(a)} ?`,
          answer: r,
          format: Number.isInteger(r) ? INT : DEC,
          look: 'Une fuyante : la profondeur multipliée par le coefficient de réduction.',
          direction: `Multiplie $${d1}$ par $0{,}5$.`,
          right: `$${d1} \\times 0{,}5 = ${t(r)}$ cm.`,
          wrong: 'Sur le dessin, la profondeur est réduite de moitié : elle n’est pas gardée entière.',
          lines: [`$${d1} \\times 0{,}5 = ${t(r)}$`],
        }),
        q({
          ask: `Quelle profondeur, en cm à l’échelle, représentent les fuyantes ${de(b)} ?`,
          answer: real,
          format: Number.isInteger(real) ? INT : DEC,
          look: 'La fuyante est la moitié de la profondeur : on fait le chemin inverse.',
          direction: `Divise $${t(drawn)}$ par $0{,}5$, c’est-à-dire multiplie par $2$.`,
          right: `$${t(drawn)} \\div 0{,}5 = ${t(real)}$ cm.`,
          wrong: 'Une fuyante est plus courte que la profondeur : pour la retrouver, on divise par le coefficient.',
          lines: [`$${t(drawn)} \\div 0{,}5 = ${t(real)}$`],
        }),
      ],
    };
  },
};

/** L4 — a right prism whose base is a right triangle (a, b, c) and its length: the side rectangles, the whole net. */
const prismeAire = {
  title: 'Le patron d’un prisme à base triangulaire',
  tags: ['patron', 'prisme droit', 'aire'],
  point: 'P2',
  minutes: 5,
  cases: [
    [3, 4, 5, 20, 'un présentoir de magasin'],
    [6, 8, 10, 25, 'un serre-livres'],
    [7, 24, 25, 30, 'une rampe de skate miniature'],
    [9, 12, 15, 40, 'un pupitre'],
    [8, 15, 17, 35, 'un plan incliné de cour'],
  ],
  build: ([a, b, c, L, thing]) => {
    const side = (a + b + c) * L;
    const all = side + a * b;
    return {
      statement: `On fabrique ${thing} : un prisme droit de longueur $${L}$ cm dont la base est un triangle rectangle de côtés $${a}$ cm, $${b}$ cm et $${c}$ cm (l’angle droit entre les côtés de $${a}$ cm et $${b}$ cm).`,
      questions: [
        q({
          ask: 'Quelle est l’aire totale des trois rectangles de son patron, en cm² ?',
          answer: side,
          look: 'Chaque rectangle a pour côtés la longueur du prisme et un côté du triangle.',
          direction: `Additionne $${L} \\times ${a}$, $${L} \\times ${b}$ et $${L} \\times ${c}$.`,
          right: `$${L} \\times (${a} + ${b} + ${c}) = ${side}$ cm².`,
          wrong: 'Chaque rectangle se recolle à un côté du triangle : il a sa longueur, et celle du prisme.',
          lines: [`$${L} \\times (${a} + ${b} + ${c}) = ${side}$`],
          seconds: 90,
        }),
        q({
          ask: 'Quelle est l’aire totale de son patron, en cm² ?',
          answer: all,
          look: 'Aux trois rectangles s’ajoutent les deux triangles rectangles.',
          direction: `Deux triangles d’aire $\\dfrac{${a} \\times ${b}}{2}$ chacun.`,
          right: `$${side} + 2 \\times \\dfrac{${a} \\times ${b}}{2} = ${all}$ cm².`,
          wrong: 'N’oublie pas les deux bases triangulaires, chacune moitié d’un rectangle.',
          lines: [`$${side} + ${a} \\times ${b} = ${all}$`],
          seconds: 90,
        }),
      ],
    };
  },
};

// —— level 5 ——
/** L5 — a regular pyramid with a square base (side c, height h): its apothem by Pythagoras, then the area of its net. */
const pyramide = {
  title: 'Le patron d’une pyramide',
  tags: ['patron', 'pyramide', 'Pythagore'],
  point: 'P2',
  minutes: 6,
  brevet: 2,
  cases: [
    [6, 4, 'une lampe de chevet'],
    [16, 6, 'un toit de cabane à oiseaux'],
    [18, 12, 'une boîte à bijoux'],
    [14, 24, 'un trophée'],
    [30, 8, 'une tente de jardin'],
  ],
  build: ([c, h, thing]) => {
    const a = whole(Math.sqrt((c / 2) ** 2 + h ** 2));
    const area = c * c + 2 * c * a;
    return {
      statement: `On fabrique ${thing} en forme de pyramide régulière à base carrée de côté $${c}$ cm et de hauteur $${h}$ cm. Le pied de la hauteur est le centre du carré.`,
      questions: [
        q({
          ask: 'Quelle est la hauteur de chaque triangle du patron (l’apothème), en cm ?',
          answer: a,
          look: 'La hauteur de la pyramide, la moitié du côté et l’apothème forment un triangle rectangle.',
          direction: `Calcule $\\sqrt{${c / 2}^2 + ${h}^2}$.`,
          right: `$\\sqrt{${c / 2}^2 + ${h}^2} = \\sqrt{${a * a}} = ${a}$ cm.`,
          wrong: 'L’apothème est l’hypoténuse du triangle rectangle formé par la hauteur et la moitié du côté.',
          lines: [`$\\sqrt{${(c / 2) ** 2} + ${h * h}} = ${a}$`],
          seconds: 120,
        }),
        q({
          ask: 'Quelle est l’aire de son patron, en cm² ?',
          answer: area,
          look: 'Le patron : un carré et quatre triangles de base $c$ et de hauteur l’apothème.',
          direction: `Additionne $${c}^2$ et $4 \\times \\dfrac{${c} \\times ${a}}{2}$.`,
          right: `$${c * c} + 4 \\times ${(c * a) / 2} = ${area}$ cm².`,
          wrong:
            'Chaque triangle a pour base un côté du carré et pour hauteur l’apothème, pas la hauteur de la pyramide.',
          lines: [`$${c}^2 + 4 \\times \\dfrac{${c} \\times ${a}}{2} = ${area}$`],
          seconds: 120,
        }),
      ],
    };
  },
};

/** L5 — a silo: a cylinder (radius, height) topped by a cone (height): its front view's width and height. */
const silo = {
  title: 'La vue de face d’un silo',
  tags: ['vue de face', 'cylindre', 'cône'],
  point: 'P1',
  minutes: 4,
  brevet: 2,
  cases: [
    [3, 8, 2, 'Un silo à grain'],
    [4, 14, 3, 'Une tour de château de sable'],
    [2, 9, 4, 'Un phare miniature'],
    [6, 17, 5, 'Un château d’eau'],
    [5, 7, 6, 'Une fusée de manège'],
  ],
  build: ([r, h, k, thing]) => ({
    statement: `${thing} est formé d’un cylindre de rayon $${r}$ m et de hauteur $${h}$ m, surmonté d’un cône de même base et de hauteur $${k}$ m. On dessine sa vue de face.`,
    questions: [
      q({
        ask: 'Quelle est, en m, la largeur de sa vue de face ?',
        answer: 2 * r,
        look: 'De face, le cylindre se voit comme un rectangle aussi large que son diamètre.',
        direction: `Le diamètre : deux fois le rayon $${r}$ m.`,
        right: `$2 \\times ${r} = ${2 * r}$ m.`,
        wrong: 'La largeur vue de face est le diamètre du disque de base, pas son rayon.',
        lines: [`$2 \\times ${r} = ${2 * r}$`],
        seconds: 45,
      }),
      q({
        ask: 'Quelle est, en m, la hauteur de sa vue de face ?',
        answer: h + k,
        look: 'De face : un rectangle, puis un triangle posé dessus.',
        direction: `Additionne la hauteur du cylindre et celle du cône.`,
        right: `$${h} + ${k} = ${h + k}$ m.`,
        wrong: 'La vue de face montre le cylindre et le cône l’un sur l’autre : leurs hauteurs s’ajoutent.',
        lines: [`$${h} + ${k} = ${h + k}$`],
        seconds: 45,
      }),
    ],
  }),
};

export default {
  levels: {
    1: [empilement, prisme],
    2: [fuyante, patronPave],
    3: [auMoins, cone],
    4: [dessiner, prismeAire],
    5: [pyramide, silo],
  },
};
