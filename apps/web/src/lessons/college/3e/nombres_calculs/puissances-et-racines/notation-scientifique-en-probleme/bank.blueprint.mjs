/**
 * THE EXERCISE FAMILIES of lesson `notation-scientifique-en-probleme` — compiled into the 50 sheets of
 * `content/practice/3e/notation-scientifique-en-probleme/` by `npm run lesson:build -- notation-scientifique-en-probleme
 * --only bank`. Every answer is COMPUTED from the case. A notation « a × 10ⁿ » cannot be typed as one answer: it is asked
 * as its number in front, then its exponent. No number of the lesson's game.
 */
const REL = 'Un nombre entier, positif ou négatif';
const DEC = 'Un nombre décimal, avec une virgule si besoin';
const r = (v) => Math.round(v * 1e9) / 1e9;
const dec = (v) => String(r(v)).replace('.', ',');
const plain = (v) => {
  const s = r(Math.abs(v)).toFixed(10).replace(/0+$/, '').replace(/\.$/, '');
  const [a, b] = s.split('.');
  return a.replace(/\B(?=(\d{3})+$)/g, '\\,') + (b ? `{,}${b.replace(/(\d{3})(?=\d)/g, '$1\\,')}` : '');
};
const tx = (v) => dec(v).replace(',', '{,}');
const sg = (k) => (k < 0 ? `−${-k}` : String(k));
const sci = (a, e) => `${tx(a)} \\times 10^{${e}}`;
/** The scientific form of c × 10ᵏ. */
const norm = (c, k) => (c >= 10 ? [r(c / 10), k + 1] : c < 1 ? [r(c * 10), k - 1] : [c, k]);

const front = (ask, c, look, direction) => ({
  ask,
  type: 'rational',
  answer: dec(c),
  result: tx(c),
  format: DEC,
  look,
  direction,
  right: `Le nombre placé devant est $${tx(c)}$.`,
  wrong: 'Un seul chiffre non nul avant la virgule.',
  lines: [`Le nombre placé devant : $${tx(c)}$.`],
  seconds: 45,
});
const expo = (ask, e, look, direction, lines) => ({
  ask,
  type: 'rational',
  answer: e,
  result: sg(e),
  format: REL,
  look,
  direction,
  right: `L’exposant est $${e}$.`,
  wrong: 'Compte les rangs un par un ; un nombre plus petit que 1 a un exposant négatif.',
  lines,
  seconds: 60,
});

/** L1 — a large number. */
const grands = {
  title: 'Un grand nombre',
  tags: ['notation scientifique', 'grand nombre'],
  point: 'P1',
  points: '02',
  minutes: 3,
  cases: [
    [4.2, 3],
    [6, 5],
    [1.8, 4],
    [9.5, 6],
    [3.1, 2],
    [7, 7],
    [2.6, 5],
    [5.4, 3],
    [8.9, 4],
    [1.2, 6],
  ],
  build: ([a, e]) => ({
    statement: `On veut écrire $${plain(a * 10 ** e)}$ en notation scientifique, sous la forme $a \\times 10^{n}$.`,
    questions: [
      front(
        'Quel est le nombre $a$ placé devant ?',
        a,
        'La virgule se place après le premier chiffre non nul.',
        `Le premier chiffre est ${String(a)[0]}.`,
      ),
      expo(
        'Quel est l’exposant $n$ ?',
        e,
        'L’exposant compte de combien de rangs la virgule a bougé.',
        `De $${plain(a * 10 ** e)}$ à $${tx(a)}$ : compte les rangs.`,
        [`$${plain(a * 10 ** e)} = ${sci(a, e)}$.`],
      ),
    ],
  }),
};

/** L2 — a small number. */
const petits = {
  title: 'Un petit nombre',
  tags: ['notation scientifique', 'petit nombre'],
  point: 'P1',
  points: '02',
  minutes: 3,
  cases: [
    [5, -3],
    [2.4, -2],
    [7.1, -4],
    [3, -5],
    [9.6, -1],
    [1.5, -6],
    [4.8, -3],
    [6, -4],
    [8.2, -2],
    [2, -7],
  ],
  build: ([a, e]) => ({
    statement: `On veut écrire $${plain(a * 10 ** e)}$ en notation scientifique, sous la forme $a \\times 10^{n}$.`,
    questions: [
      front(
        'Quel est le nombre $a$ placé devant ?',
        a,
        'La virgule se place après le premier chiffre non nul.',
        `Le premier chiffre non nul est ${String(a)[0]}.`,
      ),
      expo(
        'Quel est l’exposant $n$ ?',
        e,
        'Le nombre est plus petit que 1 : l’exposant est négatif.',
        'Compte les rangs dont la virgule avance vers la droite.',
        [`$${plain(a * 10 ** e)} = ${sci(a, e)}$.`],
      ),
    ],
  }),
};

/** L3 — a product. */
const produits = {
  title: 'Un produit',
  tags: ['produit', 'notation scientifique'],
  point: 'P2',
  points: '03',
  minutes: 5,
  cases: [
    [2, 3, 4, 5],
    [5, 4, 3, 2],
    [1.5, 6, 4, -2],
    [6, -3, 5, 7],
    [2.5, 2, 2, 4],
    [8, 5, 5, -8],
    [3, -4, 3, -2],
    [4, 6, 2.5, 3],
    [7, 2, 2, 9],
    [1.2, -5, 5, 8],
  ],
  build: ([a, m, b, n]) => {
    const [c, e] = norm(r(a * b), m + n);
    return {
      statement: `On calcule $A = (${sci(a, m)}) \\times (${sci(b, n)})$ et on donne le résultat en notation scientifique $a \\times 10^{n}$.`,
      questions: [
        front(
          'Quel est le nombre $a$ placé devant ?',
          c,
          `Les nombres : calcule $${tx(a)} \\times ${tx(b)}$.`,
          r(a * b) >= 10
            ? 'Ce produit a deux chiffres avant la virgule : déplace la virgule d’un rang.'
            : 'Ce produit est déjà entre 1 et 10.',
        ),
        expo(
          'Quel est l’exposant $n$ ?',
          e,
          `Les puissances : $10^{${m}} \\times 10^{${n}} = 10^{${m + n}}$.`,
          r(a * b) >= 10 ? 'La virgule a reculé d’un rang : l’exposant gagne 1.' : 'On ajoute les deux exposants.',
          [`$A = ${tx(r(a * b))} \\times 10^{${m + n}}$.`, `$A = ${sci(c, e)}$.`],
        ),
      ],
    };
  },
};

/** L4 — a quotient. */
const quotients = {
  title: 'Un quotient',
  tags: ['quotient', 'notation scientifique'],
  point: 'P2',
  points: '04',
  minutes: 6,
  cases: [
    [8, 7, 2, 3],
    [9, 5, 3, -2],
    [6, -2, 4, 3],
    [1.2, 8, 4, 5],
    [7.5, 4, 2.5, -3],
    [2, 6, 8, 2],
    [4.5, -3, 9, -7],
    [3.6, 9, 6, 4],
    [5, 3, 2, 6],
    [1.8, -4, 3, 2],
  ],
  build: ([a, m, b, n]) => {
    const [c, e] = norm(r(a / b), m - n);
    return {
      statement: `On calcule $B = \\dfrac{${sci(a, m)}}{${sci(b, n)}}$ et on donne le résultat en notation scientifique $a \\times 10^{n}$.`,
      questions: [
        front(
          'Quel est le nombre $a$ placé devant ?',
          c,
          `Les nombres : calcule $${tx(a)} \\div ${tx(b)}$.`,
          r(a / b) < 1
            ? 'Ce quotient est plus petit que 1 : déplace la virgule d’un rang.'
            : 'Ce quotient est déjà entre 1 et 10.',
        ),
        expo(
          'Quel est l’exposant $n$ ?',
          e,
          `Les puissances : $10^{${m}} \\div 10^{${n}} = 10^{${m - n}}$.`,
          r(a / b) < 1 ? 'La virgule a avancé d’un rang : l’exposant perd 1.' : 'On soustrait les deux exposants.',
          [`$B = ${tx(r(a / b))} \\times 10^{${m - n}}$.`, `$B = ${sci(c, e)}$.`],
        ),
      ],
    };
  },
};

/** L5 — a situation: how many times? */
const situations = {
  title: 'Combien de fois\u202f?',
  tags: ['problème', 'ordre de grandeur'],
  point: 'P3',
  points: '05',
  minutes: 8,
  brevet: 2,
  cases: [
    ['Une route mesure', 6, 5, 'm', 'une voiture', 4, 0],
    ['Un lac contient', 9, 9, 'L', 'une citerne', 3, 4],
    ['Une ficelle mesure', 8, 2, 'm', 'une fourmi', 5, -3],
    ['Une plage contient', 6, 12, 'grains de sable', 'un seau', 2, 7],
    ['Un fleuve débite', 7.2, 8, 'L par heure', 'une piscine', 2.4, 6],
    ['Une forêt compte', 4.5, 7, 'arbres', 'un hectare', 9, 2],
    ['Une bibliothèque contient', 3, 9, 'lettres', 'un livre', 6, 5],
    ['Un champ produit', 1.6, 6, 'épis', 'un sac', 8, 2],
    ['Une ruche fabrique', 2.4, 4, 'g de miel', 'un pot', 4.8, 2],
    ['Un nuage contient', 5, 11, 'gouttes', 'un verre', 2.5, 3],
  ],
  build: ([what, a, m, unit, thing, b, n]) => {
    const [c, e] = norm(r(a / b), m - n);
    return {
      statement: `${what} $${sci(a, m)}$ ${unit}. Pour ${thing}, il en faut $${sci(b, n)}$.`,
      questions: [
        {
          ...front(
            '',
            c,
            '« Combien de fois » : on divise la grande quantité par la petite.',
            `Calcule $${tx(a)} \\div ${tx(b)}$, puis remets en forme si besoin.`,
          ),
          ask: `Combien de fois faut-il ${thing} ? Écris le résultat en notation scientifique et donne le nombre placé devant.`,
        },
        expo(
          'Quel est l’exposant de dix de ce résultat ?',
          e,
          `Les puissances : $10^{${m}} \\div 10^{${n}}$.`,
          r(a / b) < 1
            ? 'Le quotient des nombres est plus petit que 1 : l’exposant perd 1.'
            : 'On soustrait les exposants.',
          [
            `$\\dfrac{${sci(a, m)}}{${sci(b, n)}} = ${tx(r(a / b))} \\times 10^{${m - n}}$.`,
            `Soit $${sci(c, e)}$ : environ $10^{${c >= 5 ? e + 1 : e}}$ fois.`,
          ],
        ),
      ],
    };
  },
};
export default {
  levels: { 1: [grands], 2: [petits], 3: [produits], 4: [quotients], 5: [situations] },
};
