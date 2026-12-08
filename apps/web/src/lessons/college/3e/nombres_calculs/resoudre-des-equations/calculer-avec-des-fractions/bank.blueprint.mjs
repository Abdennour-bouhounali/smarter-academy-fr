/**
 * THE EXERCISE FAMILIES of lesson `calculer-avec-des-fractions` — compiled into the 50 sheets of
 * `content/practice/3e/calculer-avec-des-fractions/` by `npm run lesson:build -- calculer-avec-des-fractions --only
 * bank`. Every answer is COMPUTED exactly from the case, with the vault's fractions (`vault/math.js`), and written
 * irreducible (« 5/6 »; the answer type `rational` reads a fraction typed « a/b »). No number of the lesson's game.
 */
import { F, add, sub, mul, div, fracT } from '../../../../../common/gameworld/vault/math.js';

const INT = 'Un nombre entier';
const FRAC = 'Une fraction irréductible, écrite a/b, ou un nombre entier';
const ans = ([n, d]) => (d === 1 ? String(n) : `${n}/${d}`);
const T = (f) => `$${fracT(f)}$`;
const show = (f) => fracT(f);
const IRR = { requiredForm: 'irreducible' };

/** L1 — a fraction of a quantity. */
const fractionDe = {
  title: 'Une fraction d’une quantité',
  tags: ['fraction', 'quantité'],
  point: 'P1',
  points: '03',
  minutes: 4,
  cases: [
    [3, 4, 28, 2, 5, 35],
    [2, 3, 24, 5, 8, 40],
    [5, 6, 42, 3, 7, 63],
    [3, 8, 56, 4, 9, 45],
    [7, 10, 90, 2, 11, 66],
  ],
  build: ([a, b, Q, c, d, R]) => {
    const one = (n, m, q, unit) => ({
      ask: `Calcule les ${T(F(n, m))} de ${q} ${unit}.`,
      type: 'rational',
      answer: (q / m) * n,
      format: 'Un nombre entier, sans unité',
      look: '« Les … DE » : on multiplie la fraction par la quantité.',
      direction: `Partage ${q} en ${m} parts égales, puis prends-en ${n}.`,
      right: `$${q} \\div ${m} = ${q / m}$, puis $${n} \\times ${q / m} = ${(q / m) * n}$ ${unit}.`,
      wrong: 'Divise par le dénominateur, puis multiplie par le numérateur.',
      lines: [`$${show(F(n, m))} \\times ${q} = ${n} \\times ${q / m} = ${(q / m) * n}$.`],
      seconds: 45,
    });
    return {
      statement: 'Prendre une fraction d’une quantité, c’est multiplier cette quantité par la fraction.',
      questions: [one(a, b, Q, '€'), one(c, d, R, 'km')],
    };
  },
};

/** L1 — what is left. */
const leReste = {
  title: 'Ce qui reste',
  tags: ['fraction', 'reste'],
  point: 'P2',
  points: '03',
  minutes: 4,
  cases: [
    [3, 7, 21],
    [2, 9, 54],
    [5, 8, 48],
    [4, 11, 33],
    [7, 12, 60],
  ],
  build: ([a, b, Q]) => {
    const left = sub(F(1), F(a, b));
    return {
      statement: `On a vendu les ${T(F(a, b))} d’un stock de ${Q} cahiers.`,
      questions: [
        {
          ask: 'Quelle fraction du stock reste-t-il ?',
          type: 'rational',
          answer: ans(left),
          format: FRAC,
          policy: IRR,
          look: `Le stock entier vaut $\\dfrac{${b}}{${b}}$.`,
          direction: `Retire ${a} parts aux ${b} parts du tout.`,
          right: `$1 - ${show(F(a, b))} = ${show(left)}$.`,
          wrong: 'Le reste est le tout moins la part vendue.',
          lines: [`$\\dfrac{${b}}{${b}} - ${show(F(a, b))} = ${show(left)}$.`],
          seconds: 45,
        },
        {
          ask: 'Combien de cahiers reste-t-il ?',
          type: 'rational',
          answer: (Q * left[0]) / left[1],
          format: INT,
          look: 'Prends la fraction restante du stock.',
          direction: `Calcule les ${T(left)} de ${Q}.`,
          right: `$${show(left)} \\times ${Q} = ${(Q * left[0]) / left[1]}$ cahiers.`,
          wrong: 'Multiplie le stock par la fraction qui reste.',
          lines: [
            `$${Q} \\div ${left[1]} = ${Q / left[1]}$, puis $${left[0]} \\times ${Q / left[1]} = ${(Q * left[0]) / left[1]}$.`,
          ],
          seconds: 60,
        },
      ],
    };
  },
};

/** L2 — two statements, two operations. */
const quelCalcul = {
  title: 'Somme ou produit',
  tags: ['choisir l’opération', 'fraction'],
  point: 'P1',
  points: '03',
  minutes: 5,
  cases: [
    [F(1, 2), F(1, 3), F(3, 4), F(2, 9)],
    [F(2, 5), F(1, 4), F(5, 6), F(3, 10)],
    [F(1, 6), F(3, 4), F(2, 3), F(9, 14)],
    [F(3, 8), F(1, 2), F(4, 5), F(5, 12)],
    [F(2, 7), F(1, 3), F(7, 8), F(4, 21)],
  ],
  build: ([a, b, c, d]) => ({
    statement: 'Deux situations, deux opérations différentes : lis bien les mots.',
    questions: [
      {
        ask: `Lina boit ${T(a)} de litre d’eau le matin et ${T(b)} de litre l’après-midi. Combien de litres boit-elle en tout ?`,
        type: 'rational',
        answer: ans(add(a, b)),
        format: FRAC,
        policy: IRR,
        look: '« En tout » : on réunit les deux quantités.',
        direction: 'Mets les deux fractions au même dénominateur, puis ajoute.',
        right: `$${show(a)} + ${show(b)} = ${show(add(a, b))}$ de litre.`,
        wrong: 'C’est une somme : les deux quantités sont bues l’une après l’autre.',
        lines: [
          `$${show(a)} + ${show(b)} = \\dfrac{${a[0] * b[1]}}{${a[1] * b[1]}} + \\dfrac{${b[0] * a[1]}}{${a[1] * b[1]}} = ${show(add(a, b))}$.`,
        ],
        seconds: 90,
      },
      {
        ask: `Un pot contient ${T(c)} de kg de miel. On en utilise les ${T(d)}. Quelle masse de miel utilise-t-on, en kg ?`,
        type: 'rational',
        answer: ans(mul(c, d)),
        format: FRAC,
        policy: IRR,
        look: '« Les … DE » : on prend une partie du pot.',
        direction: 'Multiplie les deux fractions, puis simplifie.',
        right: `$${show(d)} \\times ${show(c)} = ${show(mul(c, d))}$ de kg.`,
        wrong: 'C’est un produit : la masse utilisée est plus petite que celle du pot.',
        lines: [`$${show(d)} \\times ${show(c)} = \\dfrac{${d[0] * c[0]}}{${d[1] * c[1]}} = ${show(mul(c, d))}$.`],
        seconds: 90,
      },
    ],
  }),
};

/** L2 — a fraction, then a fraction of what is left. */
const puisDuReste = {
  title: 'Puis une fraction du reste',
  tags: ['fraction', 'reste'],
  point: 'P2',
  points: '03',
  minutes: 5,
  cases: [
    [F(1, 4), F(2, 3)],
    [F(2, 5), F(1, 6)],
    [F(1, 3), F(3, 8)],
    [F(3, 7), F(1, 2)],
    [F(1, 6), F(2, 5)],
  ],
  build: ([a, c]) => {
    const rest = sub(F(1), a),
      second = mul(c, rest);
    return {
      statement: `On lit ${T(a)} d’un livre le premier jour, puis ${T(c)} de ce qui reste le deuxième jour.`,
      questions: [
        {
          ask: 'Quelle fraction du livre reste-t-il à lire après le premier jour ?',
          type: 'rational',
          answer: ans(rest),
          format: FRAC,
          policy: IRR,
          look: 'Le livre entier vaut 1.',
          direction: `Calcule $1 - ${show(a)}$.`,
          right: `Il reste ${T(rest)} du livre.`,
          wrong: 'Le reste est le tout moins ce qui est lu.',
          lines: [`$1 - ${show(a)} = ${show(rest)}$.`],
          seconds: 45,
        },
        {
          ask: 'Quelle fraction du livre ENTIER lit-on le deuxième jour ?',
          type: 'rational',
          answer: ans(second),
          format: FRAC,
          policy: IRR,
          look: 'La seconde fraction porte sur ce qui reste, pas sur le livre entier.',
          direction: `Calcule ${T(c)} de ${T(rest)} : un produit.`,
          right: `$${show(c)} \\times ${show(rest)} = ${show(second)}$ du livre.`,
          wrong: '« De ce qui reste » : multiplie la fraction par le reste.',
          lines: [
            `$${show(c)} \\times ${show(rest)} = \\dfrac{${c[0] * rest[0]}}{${c[1] * rest[1]}} = ${show(second)}$.`,
          ],
          seconds: 90,
        },
      ],
    };
  },
};

/** L3 — two expenses in euros. */
const deuxDepenses = {
  title: 'Deux dépenses',
  tags: ['problème', 'fraction', 'reste'],
  point: 'P2',
  points: '04',
  minutes: 7,
  brevet: 2,
  heading: 'Exercice',
  demand: 'transfer',
  cases: [
    ['Hugo', 120, F(1, 4), F(2, 5)],
    ['Inaya', 96, F(3, 8), F(1, 3)],
    ['Élio', 210, F(2, 7), F(3, 5)],
    ['Maël', 144, F(1, 6), F(3, 4)],
    ['Nina', 135, F(4, 9), F(1, 5)],
  ],
  build: ([who, Q, a, c]) => {
    const e1 = (Q * a[0]) / a[1];
    const left1 = Q - e1;
    const e2 = (left1 * c[0]) / c[1];
    return {
      statement: `${who} a économisé ${Q} €. Avec ${T(a)} de cette somme, on achète un jeu ; puis, avec ${T(c)} de ce qui reste, un casque.`,
      questions: [
        {
          ask: 'Quel est le prix du jeu, en euros ?',
          type: 'rational',
          answer: e1,
          format: 'Un nombre entier, sans unité',
          look: 'Le jeu coûte une fraction de la somme de départ.',
          direction: `Calcule les ${T(a)} de ${Q}.`,
          right: `$${show(a)} \\times ${Q} = ${e1}$ €.`,
          wrong: 'Divise la somme par le dénominateur, puis multiplie par le numérateur.',
          lines: [`$${Q} \\div ${a[1]} = ${Q / a[1]}$, puis $${a[0]} \\times ${Q / a[1]} = ${e1}$.`],
          points: ['P1'],
          seconds: 60,
        },
        {
          ask: 'Quel est le prix du casque, en euros ?',
          type: 'rational',
          answer: e2,
          format: 'Un nombre entier, sans unité',
          look: 'Le casque coûte une fraction de CE QUI RESTE après le jeu.',
          direction: `Calcule d’abord ce qui reste, puis prends-en les ${T(c)}.`,
          right: `Il restait ${left1} € : $${show(c)} \\times ${left1} = ${e2}$ €.`,
          wrong: 'La seconde fraction ne porte pas sur la somme de départ.',
          lines: [`Reste après le jeu : $${Q} - ${e1} = ${left1}$ €.`, `$${show(c)} \\times ${left1} = ${e2}$ €.`],
          seconds: 120,
        },
        {
          ask: 'Combien d’euros reste-t-il après les deux achats ?',
          type: 'rational',
          answer: left1 - e2,
          format: 'Un nombre entier, sans unité',
          look: 'Retire les deux achats de la somme de départ.',
          direction: 'Pars de ce qui restait après le jeu, et retire le prix du casque.',
          right: `$${left1} - ${e2} = ${left1 - e2}$ €.`,
          wrong: 'Calcule ce qui reste après chaque achat, l’un après l’autre.',
          lines: [`$${left1} - ${e2} = ${left1 - e2}$.`],
          seconds: 60,
        },
      ],
    };
  },
};

/** L3 — a product before a sum. */
const priorite = {
  title: 'Le produit d’abord',
  tags: ['priorités', 'fraction'],
  point: 'P3',
  points: '03',
  minutes: 6,
  brevet: 2,
  heading: 'Exercice',
  cases: [
    [F(1, 6), F(2, 3), F(5, 4)],
    [F(3, 10), F(1, 2), F(3, 5)],
    [F(5, 12), F(3, 4), F(1, 9)],
    [F(1, 8), F(5, 6), F(3, 4)],
    [F(2, 15), F(4, 5), F(1, 6)],
  ],
  build: ([a, c, e]) => {
    const p = mul(c, e),
      A = add(a, p);
    return {
      statement: `On considère $A = ${show(a)} + ${show(c)} \\times ${show(e)}$.`,
      questions: [
        {
          ask: 'Quelle est la valeur du produit que l’on calcule en premier ? Donne-la sous forme irréductible.',
          type: 'rational',
          answer: ans(p),
          format: FRAC,
          policy: IRR,
          look: 'La multiplication est prioritaire sur l’addition.',
          direction: `Calcule $${show(c)} \\times ${show(e)}$, puis simplifie.`,
          right: `$${show(c)} \\times ${show(e)} = ${show(p)}$.`,
          wrong: 'On ne commence pas par l’addition : le produit passe d’abord.',
          lines: [`$${show(c)} \\times ${show(e)} = \\dfrac{${c[0] * e[0]}}{${c[1] * e[1]}} = ${show(p)}$.`],
          seconds: 90,
        },
        {
          ask: 'Calcule $A$. Donne le résultat sous forme irréductible.',
          type: 'rational',
          answer: ans(A),
          format: FRAC,
          policy: IRR,
          look: 'Il reste une addition de deux fractions.',
          direction: `Mets ${T(a)} et ${T(p)} au même dénominateur.`,
          right: `$A = ${show(a)} + ${show(p)} = ${show(A)}$.`,
          wrong: 'Même dénominateur d’abord, puis on ajoute les numérateurs et on simplifie.',
          lines: [`$A = ${show(a)} + ${show(p)}$.`, `$A = ${show(A)}$.`],
          seconds: 120,
        },
      ],
    };
  },
};

/** L4 — the same numbers, with and without brackets. */
const parentheses = {
  title: 'Avec ou sans parenthèses',
  tags: ['priorités', 'parenthèses', 'fraction'],
  point: 'P3',
  points: '04',
  minutes: 8,
  calculator: true,
  cases: [
    [F(5, 6), F(1, 3), F(3, 4)],
    [F(3, 4), F(1, 2), F(2, 5)],
    [F(7, 10), F(1, 5), F(5, 3)],
    [F(2, 3), F(1, 6), F(4, 5)],
    [F(1, 2), F(3, 8), F(4, 9)],
  ],
  build: ([a, c, e]) => {
    const B = mul(sub(a, c), e),
      Cc = sub(a, mul(c, e));
    return {
      statement: `On considère $B = \\left(${show(a)} - ${show(c)}\\right) \\times ${show(e)}$ et $C = ${show(a)} - ${show(c)} \\times ${show(e)}$.`,
      questions: [
        {
          ask: 'Calcule $B$. Donne le résultat sous forme irréductible.',
          type: 'rational',
          answer: ans(B),
          format: FRAC,
          policy: IRR,
          look: 'La parenthèse se calcule en premier.',
          direction: `Calcule $${show(a)} - ${show(c)}$, puis multiplie par ${T(e)}.`,
          right: `$B = ${show(sub(a, c))} \\times ${show(e)} = ${show(B)}$.`,
          wrong: 'Commence par la parenthèse : une différence de deux fractions.',
          lines: [
            `$${show(a)} - ${show(c)} = ${show(sub(a, c))}$.`,
            `$B = ${show(sub(a, c))} \\times ${show(e)} = ${show(B)}$.`,
          ],
          seconds: 150,
        },
        {
          ask: 'Calcule $C$. Donne le résultat sous forme irréductible.',
          type: 'rational',
          answer: ans(Cc),
          format: FRAC,
          policy: IRR,
          look: 'Sans parenthèses, la multiplication passe avant la soustraction.',
          direction: `Calcule $${show(c)} \\times ${show(e)}$, puis retire le résultat à ${T(a)}.`,
          right: `$C = ${show(a)} - ${show(mul(c, e))} = ${show(Cc)}$ : les parenthèses changent le résultat.`,
          wrong: 'Le produit d’abord, la soustraction ensuite.',
          lines: [
            `$${show(c)} \\times ${show(e)} = ${show(mul(c, e))}$.`,
            `$C = ${show(a)} - ${show(mul(c, e))} = ${show(Cc)}$.`,
          ],
          seconds: 150,
        },
      ],
    };
  },
};

/** L4 — how many glasses: a quotient. */
const verres = {
  title: 'Combien de fois',
  tags: ['quotient', 'problème', 'fraction'],
  point: 'P1',
  points: '04',
  minutes: 7,
  calculator: true,
  demand: 'transfer',
  cases: [
    ['une bouteille', 'verres', F(3, 2), F(1, 4), 4],
    ['un bidon', 'gourdes', F(9, 2), F(3, 4), 5],
    ['une carafe', 'tasses', F(5, 4), F(1, 8), 7],
    ['un seau', 'arrosoirs', F(15, 2), F(3, 2), 3],
    ['une cuve', 'bocaux', F(21, 4), F(3, 8), 10],
  ],
  build: ([what, cups, V, c, k]) => {
    const nb = div(V, c);
    const left = sub(V, mul(F(k), c));
    return {
      statement: `Avec ${what} de ${T(V)} de litre, on remplit des ${cups} de ${T(c)} de litre.`,
      questions: [
        {
          ask: `Combien de ${cups} peut-on remplir ?`,
          type: 'rational',
          answer: ans(nb),
          format: INT,
          look: `On cherche combien de fois ${T(c)} tient dans ${T(V)}.`,
          direction: `Calcule $${show(V)} \\div ${show(c)}$ : diviser, c’est multiplier par l’inverse.`,
          right: `$${show(V)} \\div ${show(c)} = ${show(nb)}$ ${cups}.`,
          wrong: '« Combien de fois » : c’est un quotient, pas un produit.',
          lines: [`$${show(V)} \\div ${show(c)} = ${show(V)} \\times ${show(F(c[1], c[0]))} = ${show(nb)}$.`],
          seconds: 120,
        },
        {
          ask: `On n’en remplit que ${k}. Combien de litres reste-t-il ?`,
          type: 'rational',
          answer: ans(left),
          format: FRAC,
          policy: IRR,
          look: `Calcule d’abord le volume versé dans ${k} ${cups}.`,
          direction: `Retire $${k} \\times ${show(c)}$ au volume de départ.`,
          right: `$${show(V)} - ${show(mul(F(k), c))} = ${show(left)}$ de litre.`,
          wrong: 'Un produit pour le volume versé, puis une différence.',
          lines: [
            `Versé : $${k} \\times ${show(c)} = ${show(mul(F(k), c))}$.`,
            `Reste : $${show(V)} - ${show(mul(F(k), c))} = ${show(left)}$.`,
          ],
          points: ['P3'],
          seconds: 150,
        },
      ],
    };
  },
};

/** L5 — a sum shared in three parts: back to the whole. */
const heritage = {
  title: 'Un partage en trois',
  tags: ['problème', 'fraction', 'brevet'],
  point: 'P2',
  points: '05',
  minutes: 10,
  calculator: true,
  demand: 'transfer',
  cases: [
    [F(1, 3), F(1, 4), 450],
    [F(2, 5), F(1, 3), 320],
    [F(1, 4), F(2, 3), 210],
    [F(3, 8), F(2, 5), 270],
    [F(1, 6), F(3, 5), 250],
  ],
  build: ([a, c, X]) => {
    const rest = sub(F(1), a),
      second = mul(c, rest),
      third = sub(rest, second);
    const total = (X * third[1]) / third[0];
    return {
      statement: `Une somme est partagée entre trois associations. La première reçoit ${T(a)} de la somme, la deuxième ${T(c)} de ce qui reste, et la troisième reçoit le reste : ${X} €.`,
      questions: [
        {
          ask: 'Quelle fraction de la somme la deuxième association reçoit-elle ?',
          type: 'rational',
          answer: ans(second),
          format: FRAC,
          policy: IRR,
          look: 'Sa part porte sur ce qui reste après la première.',
          direction: `Calcule ${T(c)} de $1 - ${show(a)}$.`,
          right: `$${show(c)} \\times ${show(rest)} = ${show(second)}$ de la somme.`,
          wrong: '« De ce qui reste » : multiplie par le reste, pas par 1.',
          lines: [
            `Reste après la première : $1 - ${show(a)} = ${show(rest)}$.`,
            `$${show(c)} \\times ${show(rest)} = ${show(second)}$.`,
          ],
          seconds: 150,
        },
        {
          ask: 'Quelle fraction de la somme la troisième association reçoit-elle ?',
          type: 'rational',
          answer: ans(third),
          format: FRAC,
          policy: IRR,
          look: 'Elle reçoit ce que les deux premières n’ont pas pris.',
          direction: `Calcule $1 - ${show(a)} - ${show(second)}$.`,
          right: `$1 - ${show(a)} - ${show(second)} = ${show(third)}$ de la somme.`,
          wrong: 'Retire au tout les deux premières parts, écrites en fractions de la somme.',
          lines: [`$1 - ${show(a)} - ${show(second)} = ${show(third)}$.`],
          points: ['P3'],
          seconds: 150,
        },
        {
          ask: 'Quel est le montant de la somme partagée, en euros ?',
          type: 'rational',
          answer: total,
          format: 'Un nombre entier, sans unité',
          look: `Les ${T(third)} de la somme valent ${X} €.`,
          direction: `Divise ${X} par ${T(third)} : multiplie par son inverse.`,
          right: `$${X} \\div ${show(third)} = ${total}$ €.`,
          wrong: 'On connaît une fraction de la somme : on remonte au tout par une division.',
          lines: [
            `$${show(third)} \\times S = ${X}$.`,
            `$S = ${X} \\times ${show(F(third[1], third[0]))} = ${total}$.`,
          ],
          points: ['P1'],
          seconds: 180,
        },
      ],
    };
  },
};

/** L5 — negatives and a division. */
const relatifs = {
  title: 'Un calcul avec des nombres relatifs',
  tags: ['priorités', 'nombres relatifs', 'brevet'],
  point: 'P3',
  points: '05',
  minutes: 10,
  demand: 'transfer',
  cases: [
    [F(-1, 2), F(2, 3), F(4, 9), F(3, 4)],
    [F(-3, 4), F(5, 6), F(5, 3), F(2, 5)],
    [F(-2, 3), F(3, 8), F(9, 4), F(6, 7)],
    [F(-5, 6), F(7, 4), F(7, 2), F(3, 2)],
    [F(-1, 4), F(9, 10), F(3, 5), F(8, 5)],
  ],
  build: ([a, c, e, g]) => {
    const q = div(c, e),
      D = add(a, q),
      E = mul(sub(a, F(1)), g);
    return {
      statement: `On considère $D = ${show(a)} + ${show(c)} \\div ${show(e)}$ et $E = \\left(${show(a)} - 1\\right) \\times ${show(g)}$.`,
      questions: [
        {
          ask: 'Calcule $D$. Donne le résultat sous forme irréductible.',
          type: 'rational',
          answer: ans(D),
          format: FRAC,
          policy: IRR,
          look: 'La division est prioritaire sur l’addition.',
          direction: `Calcule $${show(c)} \\div ${show(e)}$ en multipliant par l’inverse, puis ajoute.`,
          right: `$D = ${show(a)} + ${show(q)} = ${show(D)}$.`,
          wrong: 'Diviser par une fraction, c’est multiplier par son inverse : fais-le avant l’addition.',
          lines: [
            `$${show(c)} \\div ${show(e)} = ${show(c)} \\times ${show(F(e[1], e[0]))} = ${show(q)}$.`,
            `$D = ${show(a)} + ${show(q)} = ${show(D)}$.`,
          ],
          seconds: 210,
        },
        {
          ask: 'Calcule $E$. Donne le résultat sous forme irréductible.',
          type: 'rational',
          answer: ans(E),
          format: FRAC,
          policy: IRR,
          look: 'La parenthèse d’abord : son résultat est négatif.',
          direction: `Calcule $${show(a)} - 1$, puis multiplie par ${T(g)}.`,
          right: `$E = ${show(sub(a, F(1)))} \\times ${show(g)} = ${show(E)}$.`,
          wrong: 'Un nombre négatif multiplié par un nombre positif donne un résultat négatif.',
          lines: [
            `$${show(a)} - 1 = ${show(sub(a, F(1)))}$.`,
            `$E = ${show(sub(a, F(1)))} \\times ${show(g)} = ${show(E)}$.`,
          ],
          seconds: 180,
        },
      ],
    };
  },
};

export default {
  levels: {
    1: [fractionDe, leReste],
    2: [quelCalcul, puisDuReste],
    3: [deuxDepenses, priorite],
    4: [parentheses, verres],
    5: [heritage, relatifs],
  },
};
