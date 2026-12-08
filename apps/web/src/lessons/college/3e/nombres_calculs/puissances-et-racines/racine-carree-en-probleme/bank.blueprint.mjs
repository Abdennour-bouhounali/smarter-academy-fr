/**
 * THE EXERCISE FAMILIES of lesson `racine-carree-en-probleme` — compiled into the 50 sheets of
 * `content/practice/3e/racine-carree-en-probleme/` by `npm run lesson:build -- racine-carree-en-probleme --only bank`.
 * Every answer is COMPUTED from the case. An exact value « √n » cannot be typed as one answer: it is asked as the number
 * under the symbol; an approximate value is typed as a decimal, the calculator's display being given. No number of the
 * lesson's game.
 */
const INT = 'Un nombre entier';
const DEC = 'Un nombre décimal, avec une virgule si besoin';
const r = (v, p) => Math.round(v * 10 ** p) / 10 ** p;
const dec = (v) => String(v).replace('.', ',');
const tx = (v) => dec(v).replace(',', '{,}');
/** What the calculator shows of √n: four decimals. */
const shown = (n) => `\\sqrt{${n}} \\approx ${tx(r(Math.sqrt(n), 4)).replace(/(\{,\}\d{3})(\d)/, '$1\\,$2')}`;
const near = (n, p) => r(Math.sqrt(n), p);
const WORD = { 0: 'à l’unité près', 1: 'au dixième près', 2: 'au centième près' };
const DIGIT = { 0: 'des dixièmes', 1: 'des centièmes', 2: 'des millièmes' };

const whole = (ask, n, look, direction, lines, right) => ({
  ask,
  type: 'rational',
  answer: n,
  result: String(n),
  format: INT,
  look,
  direction,
  right: right ?? `C’est bien $${n}$.`,
  wrong: 'Reprends le calcul ligne par ligne.',
  lines,
  seconds: 60,
});
const approx = (ask, n, p, unit = '') => ({
  ask,
  type: 'rational',
  answer: dec(near(n, p)),
  result: tx(near(n, p)),
  format: p ? DEC : INT,
  look: `Pour arrondir ${WORD[p]}, on regarde le chiffre ${DIGIT[p]}.`,
  direction: 'À partir de 5, on arrondit au-dessus ; sinon on garde le chiffre.',
  right: `$\\sqrt{${n}} \\approx ${tx(near(n, p))}$${unit && ` ${unit}`} ${WORD[p]}.`,
  wrong: 'Regarde le chiffre qui suit celui que tu gardes.',
  lines: [
    `$${shown(n)}$.`,
    `${WORD[p][0].toUpperCase()}${WORD[p].slice(1)} : $${tx(near(n, p))}$${unit && ` ${unit}`}.`,
  ],
  seconds: 60,
});

/** L1 — between two whole numbers, then to the tenth. */
const encadrer = {
  title: 'Encadrer une racine carrée',
  tags: ['racine carrée', 'encadrement'],
  point: 'P1',
  points: '02',
  minutes: 3,
  cases: [14, 23, 33, 41, 90, 70, 72, 87, 95, 110],
  build: (n) => {
    const k = Math.floor(Math.sqrt(n));
    return {
      statement: `On cherche à encadrer $\\sqrt{${n}}$ entre deux entiers qui se suivent. La calculatrice affiche $${shown(n)}$.`,
      questions: [
        whole(
          `Quel est le plus grand entier dont le carré est plus petit que $${n}$ ?`,
          k,
          `Cherche les deux carrés parfaits qui entourent $${n}$.`,
          'Essaie les carrés des entiers, un par un.',
          [`$${k}^{2} = ${k * k}$ et $${k + 1}^{2} = ${(k + 1) ** 2}$.`, `$${k} < \\sqrt{${n}} < ${k + 1}$.`],
          `$${k}^{2} = ${k * k}$ et $${k + 1}^{2} = ${(k + 1) ** 2}$ entourent $${n}$.`,
        ),
        approx(`Donne la valeur approchée de $\\sqrt{${n}}$ au dixième près.`, n, 1),
      ],
    };
  },
};

/** L2 — the side of a square. */
const cotes = {
  title: 'Le côté d’un carré',
  tags: ['racine carrée', 'aire', 'carré'],
  point: 'P1',
  points: '02',
  minutes: 4,
  cases: [
    ['Une nappe carrée', 3, 'm'],
    ['Un carreau de faïence carré', 150, 'cm'],
    ['Une cour carrée', 85, 'm'],
    ['Un timbre carré', 7, 'cm'],
    ['Une terrasse carrée', 28, 'm'],
    ['Un écran carré', 500, 'cm'],
    ['Un bac à sable carré', 6, 'm'],
    ['Une affiche carrée', 2, 'm'],
    ['Un parking carré', 620, 'm'],
    ['Une étiquette carrée', 19, 'cm'],
  ],
  build: ([what, a, u]) => ({
    statement: `${what} a une aire de $${a}$ ${u}². La calculatrice affiche $${shown(a)}$.`,
    questions: [
      whole(
        `La valeur exacte de son côté s’écrit $\\sqrt{n}$ ${u}. Quel est le nombre $n$ ?`,
        a,
        'Le côté d’un carré est le nombre dont le carré est l’aire.',
        'On ne divise pas l’aire : on en prend la racine carrée.',
        [`Côté $\\times$ côté $= ${a}$.`, `Le côté mesure $\\sqrt{${a}}$ ${u}.`],
        `Le côté mesure $\\sqrt{${a}}$ ${u}.`,
      ),
      approx(`Donne la valeur approchée de ce côté au dixième près, en ${u}.`, a, 1, u),
    ],
  }),
};

/** L3 — a hypotenuse. */
const hypotenuses = {
  title: 'Calculer une hypoténuse',
  tags: ['Pythagore', 'racine carrée', 'hypoténuse'],
  point: 'P2',
  points: '03',
  minutes: 5,
  cases: [
    [5, 6],
    [2, 7],
    [4, 8],
    [1, 3],
    [5, 8],
    [2, 9],
    [6, 9],
    [3, 3],
    [4, 9],
    [8, 10],
  ],
  build: ([a, b]) => {
    const s = a * a + b * b;
    return {
      statement: `Un triangle rectangle a des côtés de l’angle droit de $${a}$ cm et $${b}$ cm. On note $x$ la longueur de son hypoténuse, en cm. La calculatrice affiche $${shown(s)}$.`,
      questions: [
        whole(
          'Combien vaut $x^{2}$ ?',
          s,
          'Dans ce triangle, $x^{2}$ s’obtient en ajoutant les carrés des deux côtés de l’angle droit.',
          `Calcule $${a}^{2}$ et $${b}^{2}$, puis ajoute.`,
          [`$x^{2} = ${a}^{2} + ${b}^{2}$.`, `$x^{2} = ${a * a} + ${b * b} = ${s}$.`],
          `$x^{2} = ${a * a} + ${b * b} = ${s}$.`,
        ),
        approx('Donne la valeur approchée de $x$ au dixième près.', s, 1, 'cm'),
      ],
    };
  },
};

/** L4 — a side of the right angle. */
const cotesDroits = {
  title: 'Calculer un côté de l’angle droit',
  tags: ['Pythagore', 'racine carrée', 'soustraction'],
  point: 'P2',
  points: '04',
  minutes: 6,
  cases: [
    [7, 4],
    [9, 4],
    [8, 5],
    [6, 5],
    [10, 7],
    [11, 5],
    [12, 9],
    [7, 5],
    [9, 7],
    [14, 6],
  ],
  build: ([c, a]) => {
    const s = c * c - a * a;
    return {
      statement: `Dans un triangle rectangle, l’hypoténuse mesure $${c}$ cm et un côté de l’angle droit $${a}$ cm. On note $x$ la longueur du troisième côté, en cm. La calculatrice affiche $${shown(s)}$.`,
      questions: [
        whole(
          'Combien vaut $x^{2}$ ?',
          s,
          'L’hypoténuse est le plus long côté : son carré est la somme des deux autres carrés.',
          `On cherche un côté de l’angle droit : pars de $${c}^{2}$ et enlève $${a}^{2}$.`,
          [`$${c}^{2} = x^{2} + ${a}^{2}$.`, `$x^{2} = ${c * c} - ${a * a} = ${s}$.`],
          `$x^{2} = ${c * c} - ${a * a} = ${s}$.`,
        ),
        approx('Donne la valeur approchée de $x$ au dixième près.', s, 1, 'cm'),
      ],
    };
  },
};

/** L5 — a situation, and the precision it asks for. */
const problemes = {
  title: 'La précision demandée',
  tags: ['problème', 'Pythagore', 'arrondi'],
  point: 'P3',
  points: '05',
  minutes: 8,
  brevet: 2,
  cases: [
    [
      'Une échelle est posée contre un mur : son pied est à $P$ m du mur et son sommet à $Q$ m du sol.',
      2,
      5,
      'l’échelle',
    ],
    [
      'Un mât est tenu par un câble, fixé au sol à $P$ m du pied du mât et sur le mât à $Q$ m de haut.',
      3,
      8,
      'ce câble',
    ],
    ['Une rampe d’accès avance de $P$ m au sol et monte de $Q$ m.', 7, 2, 'la rampe'],
    ['Un cerf-volant vole à $Q$ m de haut, au-dessus d’un point situé à $P$ m de Lina.', 9, 7, 'son fil tendu'],
    ['Un toit avance de $P$ m à l’horizontale et monte de $Q$ m.', 4, 6, 'la pente du toit'],
    ['Un chemin traverse en diagonale un terrain rectangulaire de $P$ m sur $Q$ m.', 8, 9, 'ce chemin'],
    ['Une poutre part du sol, à $P$ m d’un poteau, et rejoint le sommet du poteau, haut de $Q$ m.', 4, 9, 'la poutre'],
    ['Un escalator avance de $P$ m au sol et monte de $Q$ m.', 10, 4, 'l’escalator'],
    ['Un filet est tendu d’un piquet planté à $P$ m d’un arbre jusqu’à une branche à $Q$ m de haut.', 4, 7, 'ce filet'],
    ['Une passerelle franchit un fossé large de $P$ m en montant de $Q$ m.', 9, 2, 'la passerelle'],
  ],
  build: ([text, p, q, thing]) => {
    const s = p * p + q * q;
    return {
      statement: `${text.replace('$P$', `$${p}$`).replace('$Q$', `$${q}$`)} On cherche la longueur $x$ de ${thing}, en mètres. La calculatrice affiche $${shown(s)}$.`,
      questions: [
        whole(
          'Combien vaut $x^{2}$ ?',
          s,
          'L’horizontale et la verticale forment un angle droit : la longueur cherchée est l’hypoténuse.',
          `Calcule $${p}^{2}$ et $${q}^{2}$, puis ajoute.`,
          [`$x^{2} = ${p}^{2} + ${q}^{2}$.`, `$x^{2} = ${p * p} + ${q * q} = ${s}$.`],
          `$x^{2} = ${p * p} + ${q * q} = ${s}$.`,
        ),
        approx('Donne la valeur approchée de $x$ à l’unité près, en mètres.', s, 0, 'm'),
        {
          ...approx('', s, 2, 'm'),
          ask: 'On veut maintenant cette longueur au centimètre près. Donne-la en mètres.',
          look: 'Cent centimètres font un mètre : la précision demandée est le centième de mètre.',
        },
      ],
    };
  },
};

export default {
  levels: { 1: [encadrer], 2: [cotes], 3: [hypotenuses], 4: [cotesDroits], 5: [problemes] },
};
