/**
 * THE EXERCISE FAMILIES of lesson `puissances-d-exposant-negatif` — compiled into the 50 sheets of
 * `content/practice/3e/puissances-d-exposant-negatif/` by `npm run lesson:build -- puissances-d-exposant-negatif --only
 * bank`. Every answer is COMPUTED from the case. A power cannot be typed as an answer: it is asked through its exponent,
 * its fraction (a/b) or its decimal writing. No number of the lesson's game. Levels 1–3: automatisms, no calculator.
 */
const INT = 'Un nombre entier';
const REL = 'Un nombre entier, positif ou négatif';
const FRAC = 'Une fraction irréductible, écrite a/b, ou un nombre entier';
const DEC = 'Un nombre décimal, avec une virgule si besoin';
const times = (a, k) => Array(k).fill(a).join(' \\times ');
const dec = (n) => String(n).replace('.', ',');
const s = (n) => (n > 1 ? 's' : '');
/** aᵉ as the bank's answer: a whole number, or « 1/b ». */
const value = (a, e) => (e >= 0 ? String(a ** e) : `1/${a ** -e}`);
const valueTex = (a, e) => (e >= 0 ? String(a ** e) : `\\dfrac{1}{${a ** -e}}`);

/** L1 — how many factors remain, and where. */
const paires = {
  title: 'Simplifier par paires',
  tags: ['quotient', 'facteurs'],
  point: 'P1',
  points: '02',
  minutes: 3,
  cases: [
    [3, 2, 5],
    [7, 4, 1],
    [2, 1, 4],
    [5, 5, 2],
    [10, 2, 6],
  ],
  build: ([a, m, n]) => {
    const left = Math.abs(m - n);
    const up = m > n;
    return {
      statement: `On considère le quotient $\\dfrac{${times(a, m)}}{${times(a, n)}}$.`,
      questions: [
        {
          ask: `Après simplification, combien de facteurs $${a}$ reste-t-il ${up ? 'au numérateur' : 'au dénominateur'} ?`,
          type: 'rational',
          answer: left,
          format: INT,
          look: 'Un facteur du haut se simplifie avec un facteur du bas.',
          direction: `Il y a ${m} facteur${s(m)} en haut et ${n} en bas : compte ceux qui n’ont pas de partenaire.`,
          right: `${Math.min(m, n)} paire${s(Math.min(m, n))} se simplifie${Math.min(m, n) > 1 ? 'nt' : ''} : il reste ${left} facteur${s(left)}.`,
          wrong: 'Barre les facteurs deux par deux, un en haut et un en bas, puis compte ce qui reste.',
          lines: [
            `${Math.min(m, n)} paire${s(Math.min(m, n))} : chacune vaut $1$.`,
            `Il reste ${left} facteur${s(left)} $${a}$ ${up ? 'en haut' : 'en bas'}.`,
          ],
          seconds: 45,
        },
        {
          ask: 'Donne la valeur de ce quotient.',
          type: 'rational',
          answer: value(a, m - n),
          format: FRAC,
          look: up
            ? 'Ce qui reste est au numérateur : c’est un nombre entier.'
            : 'Ce qui reste est au dénominateur : le numérateur vaut $1$.',
          direction: `Calcule $${times(a, left)}$${up ? '' : ', et écris 1 sur ce nombre'}.`,
          right: `Le quotient vaut $${valueTex(a, m - n)}$.`,
          wrong: up
            ? 'Multiplie les facteurs qui restent en haut.'
            : 'Quand tout se simplifie en haut, il reste $1$, pas $0$.',
          lines: [
            `$\\dfrac{${times(a, m)}}{${times(a, n)}} = ${up ? times(a, left) : `\\dfrac{1}{${times(a, left)}}`}$.`,
            `$= ${valueTex(a, m - n)}$.`,
          ],
          result: value(a, m - n),
          seconds: 60,
        },
      ],
    };
  },
};

/** L1 — a⁻ⁿ as a fraction. */
const inverses = {
  title: 'L’inverse d’une puissance',
  tags: ['exposant négatif', 'inverse'],
  point: 'P2',
  points: '02',
  minutes: 3,
  cases: [
    [3, 2],
    [2, 4],
    [6, 2],
    [4, 3],
    [9, 1],
  ],
  build: ([a, n]) => ({
    statement: 'Un exposant négatif désigne un inverse.',
    questions: [
      {
        ask: `Écris $${a}^{-${n}}$ sous la forme d’une fraction.`,
        type: 'rational',
        answer: value(a, -n),
        format: FRAC,
        look: `$${a}^{-${n}}$ est l’inverse de $${a}^{${n}}$.`,
        direction: `Calcule $${a}^{${n}}$, puis écris 1 sur ce nombre.`,
        right: `$${a}^{-${n}} = \\dfrac{1}{${a ** n}}$.`,
        wrong: 'Ce n’est pas un nombre négatif : c’est l’inverse d’une puissance.',
        lines: [
          `$${a}^{-${n}} = \\dfrac{1}{${a}^{${n}}}$.`,
          `$${a}^{${n}} = ${a ** n}$, donc $${a}^{-${n}} = \\dfrac{1}{${a ** n}}$.`,
        ],
        result: value(a, -n),
        seconds: 45,
      },
    ],
  }),
};

/** L2 — 10⁻ⁿ in decimal writing, and back. */
const decimales = {
  title: 'Les puissances de dix sous 1',
  tags: ['puissance de 10', 'écriture décimale'],
  point: 'P2',
  points: '02',
  minutes: 3,
  cases: [[1], [3], [2], [4], [5]],
  build: ([n]) => ({
    statement: 'On passe d’une puissance de $10$ à son écriture décimale.',
    questions: [
      {
        ask: `Donne l’écriture décimale de $10^{-${n}}$.`,
        type: 'rational',
        answer: dec((1 / 10 ** n).toFixed(n)),
        result: dec((1 / 10 ** n).toFixed(n)).replace(',', '{,}'),
        format: DEC,
        look: `On part de $1$ et on divise ${n} fois par $10$.`,
        direction: `Le chiffre 1 arrive au ${n === 1 ? '1er' : `${n}e`} rang après la virgule.`,
        right: `$10^{-${n}} = ${dec((1 / 10 ** n).toFixed(n)).replace(',', '{,}')}$.`,
        wrong: 'Compte les rangs après la virgule : il y en a autant que l’exposant sans son signe.',
        lines: [`$10^{-${n}} = \\dfrac{1}{10^{${n}}}$.`, `$= ${dec((1 / 10 ** n).toFixed(n)).replace(',', '{,}')}$.`],
        seconds: 45,
      },
      {
        ask: `Complète : $${dec((1 / 10 ** (n + 1)).toFixed(n + 1)).replace(',', '{,}')} = 10^{n}$. Que vaut $n$ ?`,
        type: 'rational',
        answer: -(n + 1),
        format: REL,
        look: 'Le nombre est plus petit que $1$ : l’exposant est négatif.',
        direction: 'Compte les rangs après la virgule jusqu’au chiffre 1.',
        right: `$n = -${n + 1}$.`,
        wrong: 'Autant de rangs après la virgule que de divisions par $10$.',
        lines: [`Le chiffre 1 est au ${n + 1}e rang après la virgule.`, `$n = -${n + 1}$.`],
        result: `−${n + 1}`,
        seconds: 45,
      },
    ],
  }),
};

/** L2 — a quotient of powers, as an exponent. */
const quotients = {
  title: 'Un quotient de puissances',
  tags: ['quotient', 'une seule puissance'],
  point: 'P3',
  points: '02',
  minutes: 3,
  cases: [
    [10, 2, 5],
    [3, 6, 2],
    [7, 1, 4],
    [2, 3, 8],
    [5, 7, 3],
  ],
  build: ([a, m, n]) => ({
    statement: `On veut écrire $\\dfrac{${a}^{${m}}}{${a}^{${n}}}$ sous la forme $${a}^{k}$.`,
    questions: [
      {
        ask: 'Que vaut l’exposant $k$ ?',
        type: 'rational',
        answer: m - n,
        format: REL,
        look: `Il y a ${m} facteur${s(m)} en haut et ${n} en bas.`,
        direction: `Simplifie par paires : il reste ${Math.abs(m - n)} facteur${s(Math.abs(m - n))} ${m > n ? 'en haut' : 'en bas'}.`,
        right: `$k = ${m - n < 0 ? `-${n - m}` : m - n}$.`,
        wrong: 'Écris les facteurs si tu hésites, puis compte ceux qui restent et leur place.',
        lines: [
          `${Math.min(m, n)} paires se simplifient.`,
          `Il reste ${Math.abs(m - n)} facteur${s(Math.abs(m - n))} ${m > n ? 'au numérateur' : 'au dénominateur'} : $k = ${m - n < 0 ? `-${n - m}` : m - n}$.`,
        ],
        result: m - n < 0 ? `−${n - m}` : String(m - n),
        seconds: 60,
      },
    ],
  }),
};

/** L3 — a product with a negative exponent, as an exponent then a value. */
const produits = {
  title: 'Un produit de puissances',
  tags: ['produit', 'une seule puissance'],
  point: 'P3',
  points: '03',
  minutes: 4,
  cases: [
    [2, 3, 5],
    [10, 4, 6],
    [3, 5, 2],
    [5, 1, 3],
    [2, 6, 2],
  ],
  build: ([a, m, n]) => ({
    statement: `On considère $A = ${a}^{${m}} \\times ${a}^{-${n}}$.`,
    questions: [
      {
        ask: `Écris $A$ sous la forme $${a}^{k}$ : que vaut $k$ ?`,
        type: 'rational',
        answer: m - n,
        format: REL,
        look: `$${a}^{-${n}}$ met ${n} facteur${s(n)} au dénominateur.`,
        direction: `${m} facteur${s(m)} en haut, ${n} en bas : simplifie.`,
        right: `$A = ${a}^{${m - n}}$.`,
        wrong: 'On ne multiplie pas les exposants : on compte les facteurs.',
        lines: [`$A = \\dfrac{${times(a, m)}}{${times(a, n)}}$.`, `$A = ${a}^{${m - n}}$.`],
        result: m - n < 0 ? `−${n - m}` : String(m - n),
        seconds: 60,
      },
      {
        ask: 'Donne la valeur de $A$.',
        type: 'rational',
        answer: value(a, m - n),
        format: FRAC,
        look: m > n ? 'L’exposant est positif : c’est un nombre entier.' : 'L’exposant est négatif : c’est un inverse.',
        direction: `Calcule $${a}^{${Math.abs(m - n)}}$${m > n ? '' : ', puis écris 1 sur ce nombre'}.`,
        right: `$A = ${valueTex(a, m - n)}$.`,
        wrong: 'Un exposant négatif donne une fraction de numérateur $1$.',
        lines: [`$${a}^{${Math.abs(m - n)}} = ${a ** Math.abs(m - n)}$.`, `$A = ${valueTex(a, m - n)}$.`],
        result: value(a, m - n),
        seconds: 60,
      },
    ],
  }),
};

/** L3 — which is larger, read on the exponents. */
const rangs = {
  title: 'Un cran de plus, un cran de moins',
  tags: ['puissance de 10', 'ordre de grandeur'],
  point: 'P2',
  points: '03',
  minutes: 4,
  cases: [
    [-2, 3],
    [-4, 2],
    [-1, 5],
    [-3, 4],
    [-5, 2],
  ],
  build: ([e, k]) => ({
    statement: `On part de $10^{${e}}$ et on multiplie ${k} fois de suite par $10$.`,
    questions: [
      {
        ask: 'Le résultat s’écrit $10^{n}$. Que vaut $n$ ?',
        type: 'rational',
        answer: e + k,
        format: REL,
        look: 'Chaque multiplication par $10$ fait monter l’exposant d’un cran.',
        direction: `Pars de $${e}$ et monte de ${k} crans.`,
        right: `$n = ${e + k < 0 ? `-${-(e + k)}` : e + k}$.`,
        wrong: 'Avance cran par cran sur la règle des puissances de dix, en passant par $10^{0} = 1$.',
        lines: [`$${e} + ${k} = ${e + k < 0 ? `-${-(e + k)}` : e + k}$.`, `Le résultat est $10^{${e + k}}$.`],
        result: e + k < 0 ? `−${-(e + k)}` : String(e + k),
        seconds: 60,
      },
      {
        ask: 'Donne ce résultat en écriture décimale.',
        type: 'rational',
        answer: e + k >= 0 ? 10 ** (e + k) : dec((10 ** (e + k)).toFixed(-(e + k))),
        result: e + k >= 0 ? String(10 ** (e + k)) : dec((10 ** (e + k)).toFixed(-(e + k))).replace(',', '{,}'),
        format: DEC,
        look:
          e + k >= 0
            ? 'L’exposant n’est plus négatif : le nombre est au moins égal à $1$.'
            : 'L’exposant est encore négatif : le nombre reste sous $1$.',
        direction:
          e + k >= 0
            ? `Écris 1 suivi de ${e + k} zéro${s(e + k)}.`
            : `Le chiffre 1 est au ${-(e + k)}e rang après la virgule.`,
        right: `$10^{${e + k}} = ${e + k >= 0 ? 10 ** (e + k) : dec((10 ** (e + k)).toFixed(-(e + k))).replace(',', '{,}')}$.`,
        wrong: 'Relis l’exposant trouvé : positif, des zéros ; négatif, des rangs après la virgule.',
        lines: [
          `$10^{${e + k}} = ${e + k >= 0 ? 10 ** (e + k) : dec((10 ** (e + k)).toFixed(-(e + k))).replace(',', '{,}')}$.`,
        ],
        seconds: 60,
      },
    ],
  }),
};

/** L4 — a chain: a product, then a quotient. */
const chaines = {
  title: 'Un calcul en deux temps',
  tags: ['produit', 'quotient', 'une seule puissance'],
  point: 'P3',
  points: '04',
  minutes: 6,
  cases: [
    [10, 3, 5, 4],
    [2, 4, 6, 3],
    [10, 2, 7, 2],
    [3, 5, 3, 4],
    [5, 2, 4, 1],
  ],
  build: ([a, m, n, d]) => {
    const e1 = m - n;
    const e2 = e1 + d;
    const sg = (k) => (k < 0 ? `-${-k}` : String(k));
    return {
      statement: `On considère $B = \\dfrac{${a}^{${m}} \\times ${a}^{-${n}}}{${a}^{-${d}}}$.`,
      questions: [
        {
          ask: `Le numérateur s’écrit $${a}^{k}$. Que vaut $k$ ?`,
          type: 'rational',
          answer: e1,
          format: REL,
          look: `Au numérateur : ${m} facteur${s(m)} en haut, ${n} en bas.`,
          direction: 'Simplifie par paires et compte ce qui reste.',
          right: `Le numérateur vaut $${a}^{${sg(e1)}}$.`,
          wrong: 'Déplie les deux puissances en facteurs avant de compter.',
          lines: [`$${a}^{${m}} \\times ${a}^{-${n}} = ${a}^{${sg(e1)}}$.`],
          result: e1 < 0 ? `−${-e1}` : String(e1),
          seconds: 75,
        },
        {
          ask: `Diviser par $${a}^{-${d}}$, c’est multiplier par $${a}^{${d}}$. Écris $B$ sous la forme $${a}^{k}$ : que vaut $k$ ?`,
          type: 'rational',
          answer: e2,
          format: REL,
          look: `Multiplier par $${a}^{${d}}$ ajoute ${d} facteur${s(d)} en haut.`,
          direction: `Pars de l’exposant $${sg(e1)}$ et monte de ${d} cran${s(d)}.`,
          right: `$B = ${a}^{${sg(e2)}}$.`,
          wrong: 'Diviser par un inverse, c’est multiplier : l’exposant monte.',
          lines: [`$B = ${a}^{${sg(e1)}} \\times ${a}^{${d}}$.`, `$B = ${a}^{${sg(e2)}}$.`],
          result: e2 < 0 ? `−${-e2}` : String(e2),
          seconds: 120,
        },
      ],
    };
  },
};

/** L4 — the rules, on exponents too large to unfold. */
const compteur = {
  title: 'Compter les exposants',
  tags: ['règles de calcul', 'au-delà du programme'],
  point: 'P4',
  points: '04',
  minutes: 5,
  cases: [
    [10, 14, -9, 3, 4],
    [2, 20, -17, 5, 2],
    [3, 11, -15, 2, 6],
    [10, 8, -13, 4, 3],
    [5, 30, -28, 3, 3],
  ],
  build: ([a, m, n, p, q]) => {
    const sg = (k) => (k < 0 ? `-${-k}` : String(k));
    return {
      statement: 'Les facteurs sont trop nombreux pour être écrits : on compte les exposants.',
      questions: [
        {
          ask: `$${a}^{${m}} \\times ${a}^{${n}} = ${a}^{k}$. Que vaut $k$ ?`,
          type: 'rational',
          answer: m + n,
          format: REL,
          look: 'Dans un produit de puissances d’un même nombre, on ajoute les exposants.',
          direction: `Calcule $${m} + (${n})$.`,
          right: `$k = ${sg(m + n)}$.`,
          wrong: 'Un produit : les exposants s’ajoutent, ils ne se multiplient pas.',
          lines: [`$${m} + (${n}) = ${sg(m + n)}$.`, `$${a}^{${m}} \\times ${a}^{${n}} = ${a}^{${sg(m + n)}}$.`],
          result: m + n < 0 ? `−${-(m + n)}` : String(m + n),
          seconds: 60,
        },
        {
          ask: `$(${a}^{${p}})^{${q}} = ${a}^{k}$. Que vaut $k$ ?`,
          type: 'rational',
          answer: p * q,
          format: INT,
          look: `Ce sont ${q} paquets de ${p} facteurs.`,
          direction: `Calcule $${p} \\times ${q}$.`,
          right: `$k = ${p * q}$.`,
          wrong: 'Une puissance de puissance : on multiplie les exposants.',
          lines: [
            `${q} paquets de ${p} facteurs : $${p} \\times ${q} = ${p * q}$ facteurs.`,
            `$(${a}^{${p}})^{${q}} = ${a}^{${p * q}}$.`,
          ],
          seconds: 60,
        },
      ],
    };
  },
};

/** L5 — a situation: a zoom that enlarges and reduces. */
const zoom = {
  title: 'Un zoom en plusieurs lentilles',
  tags: ['problème', 'puissance de 10'],
  point: 'P3',
  points: '05',
  minutes: 8,
  brevet: 2,
  cases: [
    [2, 5, 4],
    [3, 4, 2],
    [1, 4, 5],
    [4, 6, 3],
    [2, 3, 6],
  ],
  build: ([up, down, mm]) => {
    const e = up - down;
    return {
      statement: `Un appareil a ${up} lentille${s(up)} qui agrandi${up > 1 ? 'ssent' : 't'} $10$ fois et ${down} lentilles qui réduisent $10$ fois. On regarde à travers lui un objet de ${mm} mm.`,
      questions: [
        {
          ask: 'Par quelle puissance de $10$ la longueur est-elle multipliée ? Donne son exposant.',
          type: 'rational',
          answer: e,
          format: REL,
          look: 'Agrandir $10$ fois : un cran de plus ; réduire $10$ fois : un cran de moins.',
          direction: `${up} cran${s(up)} vers le haut, ${down} vers le bas.`,
          right: `La longueur est multipliée par $10^{-${-e}}$.`,
          wrong: 'Compte les crans montés et les crans descendus.',
          lines: [`$\\dfrac{${times(10, up)}}{${times(10, down)}} = 10^{-${-e}}$.`],
          result: `−${-e}`,
          seconds: 90,
        },
        {
          ask: 'Quelle longueur voit-on, en millimètres ?',
          type: 'rational',
          answer: dec((mm * 10 ** e).toFixed(-e)),
          result: dec((mm * 10 ** e).toFixed(-e)).replace(',', '{,}'),
          format: 'Un nombre décimal, avec une virgule si besoin, en mm',
          look: `Multiplier par $10^{-${-e}}$, c’est diviser ${-e} fois par $10$.`,
          direction: `Décale la virgule de ${mm} de ${-e} rang${s(-e)} vers la gauche.`,
          right: `On voit ${dec((mm * 10 ** e).toFixed(-e))} mm.`,
          wrong: 'La longueur diminue : le résultat est plus petit que la longueur de départ.',
          lines: [
            `$${mm} \\times 10^{-${-e}} = ${dec((mm * 10 ** e).toFixed(-e)).replace(',', '{,}')}$.`,
            `On voit ${dec((mm * 10 ** e).toFixed(-e))} mm.`,
          ],
          seconds: 120,
        },
      ],
    };
  },
};

/** L5 — halving again and again. */
const moities = {
  title: 'Moitié après moitié',
  tags: ['problème', 'puissance de 2'],
  point: 'P2',
  points: '05',
  minutes: 8,
  brevet: 2,
  cases: [
    [3, 40],
    [2, 36],
    [4, 48],
    [5, 64],
    [3, 56],
  ],
  build: ([n, g]) => ({
    statement: `Un médicament s’élimine : toutes les heures, la quantité présente dans le sang est divisée par $2$. On en a pris ${g} mg.`,
    questions: [
      {
        ask: `Après ${n} heures, la quantité est multipliée par $2^{k}$. Que vaut $k$ ?`,
        type: 'rational',
        answer: -n,
        format: REL,
        look: 'Chaque heure, on divise par $2$ : un cran de moins.',
        direction: `${n} divisions par $2$ en partant de $1$.`,
        right: `La quantité est multipliée par $2^{-${n}}$.`,
        wrong: 'Diviser plusieurs fois par $2$ s’écrit avec un exposant négatif.',
        lines: [`${n} divisions par $2$ : $\\dfrac{1}{${times(2, n)}} = 2^{-${n}}$.`],
        result: `−${n}`,
        seconds: 90,
      },
      {
        ask: 'Quelle fraction de la quantité de départ reste-t-il ?',
        type: 'rational',
        answer: `1/${2 ** n}`,
        format: 'Une fraction irréductible, écrite a/b',
        look: `$2^{-${n}}$ est l’inverse de $2^{${n}}$.`,
        direction: `Calcule $2^{${n}}$.`,
        right: `Il reste $\\dfrac{1}{${2 ** n}}$ de la quantité de départ.`,
        wrong: 'Ce n’est pas un nombre négatif : c’est une fraction de numérateur $1$.',
        lines: [`$2^{-${n}} = \\dfrac{1}{2^{${n}}} = \\dfrac{1}{${2 ** n}}$.`],
        seconds: 90,
      },
      {
        ask: 'Combien de milligrammes reste-t-il ?',
        type: 'rational',
        answer: dec(g / 2 ** n),
        result: dec(g / 2 ** n).replace(',', '{,}'),
        format: 'Un nombre décimal, avec une virgule si besoin, en mg',
        look: `On prend $\\dfrac{1}{${2 ** n}}$ de ${g} mg.`,
        direction: `Calcule $${g} \\div ${2 ** n}$.`,
        right: `Il reste ${dec(g / 2 ** n)} mg.`,
        wrong: 'Divise la quantité de départ par le dénominateur trouvé.',
        lines: [`$${g} \\div ${2 ** n} = ${dec(g / 2 ** n).replace(',', '{,}')}$.`, `Il reste ${dec(g / 2 ** n)} mg.`],
        seconds: 90,
      },
    ],
  }),
};

export default {
  levels: {
    1: [paires, inverses],
    2: [decimales, quotients],
    3: [produits, rangs],
    4: [chaines, compteur],
    5: [zoom, moities],
  },
};
