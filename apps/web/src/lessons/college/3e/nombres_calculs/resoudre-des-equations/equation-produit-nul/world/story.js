/**
 * « La place aux jets d’eau » — the STORY of `equation-produit-nul` in its flat world `water-jets` (kit2d): everything
 * the engine plays, nothing it draws. Design: docs/reports/DESIGN_2D_EQUATION_PRODUIT_NUL.md.
 * The town's water square reopens for the summer; tonight, its first evening show « Les arches de lumière ». Zéro walks
 * on the wet paving in yellow boots, beside Mme Rocher, the fountain technician, and two volunteers of 3e, Inès and Tom;
 * Hugo's mistakes are discussed. A line of brass discs crosses the square, one every metre, numbered from the centre
 * plate 0 (−3 to the left, 3 to the right): « le point x » is a disc of that ruler. Mme Rocher's box draws each arch from
 * its PROGRAM: above the disc x, the water passes at h metres; its lamps module reads only products.
 * The opening question — the grand jet h = 9 − (x − 2)²: where does the water fall back, to the right of the centre?
 * (5 m) — is proved at the end as a brevet copy.
 * THREE places, three learning points:
 *   1 « Le tapis de jets »  (P1) rows of water × columns of switches: the counter is 0 when ONE of the two is 0;
 *   2 « Les arches »        (P2) the two feet of h = (ax + b)(cx + d): each factor equal to 0;
 *   3 « Le grand jet »      (P3) a program written developed: a common factor pulled out, a² − b², never ÷ x.
 * Every number is computed again by `story.test.js`. Rules: a wrong answer is told by HIS value, never followed by the
 * right one; no clock; choices dealt anew. French typography is set by `deep()` below.
 */
import { voiceOf } from './voice';

/** French punctuation outside the formulas (narrow no-break space before ? ! ;, no-break space in « » and before :). PURE. */
const frPunct = (s) =>
  s
    .split(/(\$[^$]*\$)/)
    .map((part, i) =>
      i % 2
        ? part
        : part
            .replace(/ ([?!;])/g, ' $1')
            .replace(/ :/g, ' :')
            .replace(/« /g, '« ')
            .replace(/ »/g, ' »'),
    )
    .join('');
const deep = (v) =>
  typeof v === 'string'
    ? frPunct(v)
    : typeof v === 'function'
      ? (...a) => deep(v(...a))
      : Array.isArray(v)
        ? v.map(deep)
        : v && typeof v === 'object'
          ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, deep(x)]))
          : v;

/** A number as the text writes it: « −3 », « 2,5 ». PURE. */
const num = (v) =>
  String(Math.round(v * 1000) / 1000)
    .replace('.', ',')
    .replace('-', '−');
/** A number in a formula: « -3 », « 2{,}5 ». PURE. */
const tn = (v) => String(Math.round(v * 1000) / 1000).replace('.', '{,}');
const r = (text) => ({ text, right: true });
const w = (text, why, family) => ({ text, why, ...(family ? { family } : {}) });

const BASE = '/courses/college';

/** A factor a·x + b, written number first (`'n'`) or x first (`'x'`): [a, b, lead]. */
const f = (a, b, lead = 'x') => [a, b, lead];
// « 0 jet », « 1 jet », « 2 jets »: in French, 0 and 1 take the singular
const jets = (n) => (Math.abs(n) < 2 ? 'jet' : 'jets');

// ── the numbers of the story, re-computed by `story.test.js` ──
// place 1: the carpet, 6 rows × 8 columns; the twelve jets; the lid's rows; Hugo's six jets
export const CARPET = { rows: 6, cols: 8, twelve: 12, lid: [5, 4], hugo: 6 };
// place 2: the arches (programs as products of two factors)
export const ARCH = {
  one: [f(1, 1), f(-1, 3, 'n')], // (x + 1)(3 − x): feet −1, 3; top 4
  two: [f(1, 4), f(-1, 2, 'n')], // (x + 4)(2 − x): feet −4, 2; top 9
  twoB: [f(1, -1), f(-1, 6, 'n')], // (x − 1)(6 − x): feet 1, 6; top 6,25
  three: [f(2, -2), f(-1, 4, 'n')], // (2x − 2)(4 − x): feet 1, 4; top 4,5
  more: [
    { f: [f(-2, 5, 'n'), f(1, 1)], ask: 'small' }, // (5 − 2x)(x + 1): −1, 2,5
    { f: [f(3, 6), f(-1, 1, 'n')], ask: 'great' }, // (3x + 6)(1 − x): −2, 1
    { f: [f(4, -8), f(-1, 5, 'n')], ask: 'both' }, // (4x − 8)(5 − x): 2, 5
  ],
  reverse: { feet: [-3, 2], right: [3, 2] }, // (x + 3)(2 − x)
  mate: { f: [f(1, 3), f(-1, 1, 'n')], hugo: [3, 1] }, // (x + 3)(1 − x): Hugo's 3 and 1
  trap: { level: 5, lamps: [4, -2] },
};
// place 3: the program cards — their terms as pieces: n a number, 'x' the letter, [a, b] a bracket a·x + b
export const CARDS = {
  five: {
    terms: [
      [1, [5, 'x']],
      [-1, ['x', 'x']],
    ],
  }, // 5x − x² = x(5 − x)
  six: {
    terms: [
      [1, [2, 3, 'x']],
      [-1, [2, 2, 'x', 'x']],
    ],
  }, // 6x − 4x² = 2x(3 − 2x) = x(6 − 4x)
  umb: {
    terms: [
      [1, [4]],
      [-1, ['x', 'x']],
    ],
    mould: true,
  }, // 4 − x² = (2 − x)(2 + x)
  umb3: {
    terms: [
      [1, [4]],
      [
        -1,
        [
          [1, 3],
          [1, 3],
        ],
      ],
    ],
    mould: true,
  }, // 4 − (x + 3)² = (−1 − x)(x + 5)
  ten: {
    terms: [
      [1, [2, 5, 'x']],
      [-1, [2, 2, 'x', 'x']],
    ],
  }, // 10x − 4x² = 2x(5 − 2x)
  hugo: {
    terms: [
      [1, ['x', 'x']],
      [1, [2, 'x'], 'R'],
    ],
    eq: true,
  }, // x² = 2x
  drop: {
    terms: [
      [1, [12, 't']],
      [-1, [5, 't', 't']],
    ],
    letter: 't',
  }, // 12t − 5t² = t(12 − 5t)
  nine: {
    terms: [
      [1, [9]],
      [-1, [4, 'x', 'x']],
    ],
    mould: true,
    frame: true,
  }, // 9 − 4x² = (3 − 2x)(3 + 2x)
};
// place 3: the feet of each card (the lamps), and the prediction's cases
export const FEET = {
  five: [0, 5],
  six: [0, 1.5],
  umb: [-2, 2],
  umb3: [-5, -1],
  ten: [0, 2.5],
  hugo: [0, 2],
  drop: [0, 2.4],
  nine: [-1.5, 1.5],
};
export const PREDICT3 = [
  { label: '1 - (x - 4)^2', f: [f(-1, 5, 'n'), f(1, -3)] }, // feet 3, 5; top 1
  { label: '2{,}25 - (x - 5)^2', f: [f(-1, 6.5, 'n'), f(1, -3.5)] }, // feet 3,5, 6,5; top 2,25
  { label: '6x - 4x^2', f: [f(1, 0), f(-4, 6, 'n')] }, // feet 0, 1,5
];
// the bracket of the second umbrella, removed: (□ − x)(x + □)
export const UMB3 = [-1, 5];

const STORY0 = {
  title: 'La place aux jets d’eau',
  subtitle: 'Le premier spectacle de l’été',
  lead: '⛲ La place aux jets d’eau',
  hello:
    'Ce soir, la place aux jets d’eau rouvre pour l’été, avec son premier spectacle : « Les arches de lumière ». J’aide Mme Rocher, la technicienne des fontaines. Je garde mes bottes : le sol est mouillé !',
  // ── l’accroche: ONE real problem, answered by instinct, proved at the end ──
  hook: {
    ask: 'Le grand jet de ce soir sort du sol un peu à gauche du centre. Au-dessus du point $x$ de la règle, l’eau passe à $h = 9 - (x - 2)^2$ mètres. Les petits posent un seau là où l’eau retombe, à droite du centre. À combien de mètres du centre ?',
    answers: [
      ['3', 'À 3 m'],
      ['5', 'À 5 m'],
      ['9', 'À 9 m'],
    ],
    after: 'Réponse notée. On la vérifiera ensemble à la fin. En route pour la place !',
    right: '5',
    key: 'factoriser',
    proved: '$9 - (x - 2)^2 = (5 - x)(x + 1)$',
    closeSay: 'Dernière étape : le grand jet du début, comme au brevet. Tu as maintenant tout pour placer le seau.',
    problem: {
      ask: 'Au-dessus du point $x$ de la règle, l’eau du grand jet passe à $h = 9 - (x - 2)^2$ mètres. 1) Montrer que $9 - (x - 2)^2 = (5 - x)(x + 1)$. 2) Résoudre $(5 - x)(x + 1) = 0$. 3) À combien de mètres du centre faut-il poser le seau, à droite ?',
      lines: [
        '$9 - (x - 2)^2$ est de la forme $a^2 - b^2$, avec $a =$ [[3]] et $b = x - 2$.',
        'Dans $a - b$, le signe « − » devant $(x - 2)$ [[change les signes|garde les signes]] : on obtient $5 - x$.',
        'Un produit est nul si et seulement si l’un au moins de ses facteurs est nul : $x =$ [[5]] ou $x =$ [[-1]].',
        'Le seau est à [[5]] m à droite du centre ; le jet part à [[1]] m à [[gauche|droite]] du centre.',
      ],
    },
  },
  // ── the check-up: what the lesson stands on, the easy questions first; never evidence ──
  check: {
    title: 'Le check-up',
    intro:
      'Avant d’entrer sur la place, on vérifie ce que tu sais déjà : une équation simple, un produit, factoriser. On commence doucement.',
    topics: {
      equation: {
        name: 'Mettre un problème en équation',
        path: `${BASE}/3e/nombres_calculs/resoudre-des-equations/mettre-un-probleme-en-equation`,
      },
      relatifs: { name: 'Calculer avec les nombres relatifs', path: `${BASE}/4e/nombres_calculs/nombres-relatifs-4e` },
      double: {
        name: 'Développer un produit de deux sommes',
        path: `${BASE}/3e/nombres_calculs/developper-et-factoriser/double-distributivite`,
      },
      carres: {
        name: 'Factoriser une différence de deux carrés',
        path: `${BASE}/3e/nombres_calculs/developper-et-factoriser/difference-de-deux-carres`,
      },
    },
    questions: [
      {
        topic: 'equation',
        q: 'Solution de $x + 5 = 0$',
        right: '$-5$',
        wrong: [
          ['$5$', 'Avec 5 : $5 + 5 = 10$, pas 0.'],
          ['$0$', 'Avec 0 : $0 + 5 = 5$, pas 0.'],
        ],
      },
      {
        topic: 'equation',
        q: 'Solution de $2x - 8 = 0$',
        right: '$4$',
        wrong: [
          ['$16$', 'Avec 16 : $2 \\times 16 - 8 = 24$, pas 0.'],
          ['$-4$', 'Avec $-4$ : $2 \\times (-4) - 8 = -16$, pas 0.'],
        ],
      },
      {
        topic: 'relatifs',
        q: '$(-3) \\times (-2) =$',
        right: '$6$',
        wrong: [
          ['$-6$', 'Deux nombres négatifs : leur produit est positif.'],
          ['$-5$', '$-5$, c’est $(-3) + (-2)$ : ici on multiplie.'],
        ],
      },
      {
        topic: 'double',
        q: '$4x + 12$ se factorise en…',
        right: '$4(x + 3)$',
        wrong: [
          ['$4(x + 12)$', 'Développé, $4(x + 12)$ donne $4x + 48$.'],
          ['$4x \\times 3$', 'C’est un produit de trois facteurs : il vaut $12x$.'],
        ],
      },
      {
        topic: 'carres',
        q: '$x^2 - 25 =$',
        right: '$(x - 5)(x + 5)$',
        wrong: [
          ['$(x - 5)^2$', 'Développé, $(x - 5)^2$ garde un terme en $x$ : $-10x$.'],
          ['$(x - 25)(x + 25)$', '25 est le carré de 5 : ce produit donne $x^2 - 625$.'],
        ],
      },
    ],
  },
  // ── the places, in order; `key`: the window each one opens; `module`: the pack's module it completes ──
  places: [
    {
      id: 'tapis',
      name: 'Le tapis de jets',
      icon: '⛲',
      key: 'produit-nul',
      module: 1,
      set: {
        carpet: CARPET,
        dire1: [
          r('Le nombre de rangées ouvertes est 0, ou le nombre de colonnes allumées est 0'),
          w(
            'Les deux nombres sont 0',
            'À la pause, tes 8 colonnes étaient allumées et il n’y avait aucun jet.',
            'deux-nuls',
          ),
          w('Le nombre de rangées est 0', '$6 \\times 0 = 0$ aussi : les colonnes peuvent suffire.', 'un-seul'),
        ],
        // the second answer is written with one of HIS two pairs (talk.tapis.dire2Three)
        dire2: [
          r('Non : plusieurs produits donnent 12'),
          w('Oui, 12 rangées', 'Le tapis n’a que 6 rangées.', 'pas-zero'),
        ],
        why: [
          r('5 n’est pas 0, donc c’est l’autre nombre qui vaut 0'),
          w('Parce que $5 \\times 0 = 5$', '$5 \\times 0 = 0$ : c’est pour ça que le compteur affiche 0.'),
          w('Parce qu’on ne voit pas les colonnes', 'Le compteur suffit : $5 \\times c = 0$.'),
        ],
        lidZero: [
          r('On ne peut pas savoir'),
          w('0 colonne', 'Aucune rangée n’est ouverte : $0 \\times c$ vaut 0 pour toutes les colonnes.', 'deux-nuls'),
          w('8 colonnes', 'Aucune rangée n’est ouverte : $0 \\times c$ vaut 0 pour toutes les colonnes.'),
        ],
        copy: {
          ask: 'Le compteur d’un tapis de jets affiche le produit $r \\times c$. 1) Ce soir, il affiche 0 et 5 rangées sont ouvertes. Combien de colonnes sont allumées ? Justifier. 2) Mme Rocher programme $A = (x - 7)(x + 1)$. Calculer $A$ pour $x = 7$, puis pour $x = -1$.',
          lines: [
            '$5 \\times c = 0$ et $5 \\neq 0$, donc $c =$ [[0]] : [[aucune|une|cinq]] colonne n’est allumée.',
            'Pour $x = 7$ : $A =$ [[0]] $\\times$ [[8]] $=$ [[0]].',
            'Pour $x = -1$ : $A =$ [[-8]] $\\times$ [[0]] $=$ [[0]].',
          ],
        },
      },
    },
    {
      id: 'arche',
      name: 'Les arches',
      icon: '🌈',
      key: 'resoudre',
      module: 2,
      set: {
        arch: ARCH,
        dire1: [
          r('Là, $x + 4 = 0$ : le produit vaut 0'),
          w('Parce que 4 est écrit dans le programme', 'Le programme porte $+ 4$ : en $x = 4$, $x + 4 = 8$.', 'signe'),
          w('Parce que $2 - x$ vaut 0 en $-4$', 'En $x = -4$, $2 - x = 6$.', 'signe'),
        ],
        dire2: [
          r('Deux fois : une par facteur'),
          w('Une fois, là où l’eau retombe', 'Elle sort aussi du sol : l’autre facteur y vaut 0.', 'un-seul'),
          w(
            'Trois fois : au départ, en haut et à l’arrivée',
            'En haut, l’eau de l’arche 2 passe à 9 m : là, le produit vaut 9, pas 0.',
          ),
        ],
        eye: [
          ['left', 'À gauche du centre'],
          ['right', 'À droite du centre'],
        ],
        why: [
          r('$2x - 2 = 0$ donne $2x = 2$, puis $x = 1$'),
          w('$2x - 2 = 0$ donne $x = 2$', 'En $x = 2$, $2x - 2 = 2$.', 'coef'),
          w('$2x - 2 = 0$ donne $x = -2$', 'En $x = -2$, $2x - 2 = -6$.', 'signe'),
        ],
        trap: [
          r('La règle ne marche que pour un produit égal à 0 : ici, l’eau ne monte jamais à 5 m'),
          w('Il a raison', 'En $x = 4$ : $5 \\times (-1) = -5$, pas 5.', 'pas-zero'),
          w('Il a juste oublié une lampe', 'Ses deux lampes sont posées, et aucune n’est sous l’eau.', 'pas-zero'),
        ],
        mate: [
          r('Il a recopié le signe de $+ 3$'),
          w('Il s’est trompé sur $1 - x$', 'En $x = 1$, $1 - x = 0$ : cette lampe-là est juste.'),
          w('Il a oublié une solution', 'Il en donne deux : une par facteur.', 'un-seul'),
        ],
        copy: {
          ask: 'Sur la place, au-dessus du point $x$ de la règle, l’eau d’une arche passe à $h = (3x + 3)(2 - x)$ mètres. 1) Résoudre l’équation $(3x + 3)(2 - x) = 0$. 2) En déduire la distance entre les deux pieds de l’arche.',
          lines: [
            'Un produit est nul si et seulement si [[l’un au moins de ses facteurs|chacun de ses facteurs|la somme de ses facteurs]] est nul.',
            '$3x + 3 = 0$ donne $x =$ [[-1]] ; $2 - x = 0$ donne $x =$ [[2]].',
            'Les pieds sont à [[3]] m l’un de l’autre.',
          ],
        },
      },
    },
    {
      id: 'grandjet',
      name: 'Le grand jet',
      icon: '💦',
      key: 'factoriser',
      module: 3,
      set: {
        cards: CARDS,
        feet: FEET,
        umb3: UMB3,
        predict: PREDICT3,
        dire1: [
          r('$x$ est un facteur de $x(5 - x)$ : en $x = 0$, le produit vaut 0'),
          w(
            'Il n’en faut pas : le jet ne sort pas du centre',
            'Il sort de la buse centrale : regarde le départ de l’eau.',
            'un-seul',
          ),
          w('Parce que $5 - 5 = 0$', 'Ça, c’est la lampe en $x = 5$.'),
        ],
        dire2: [
          r('un produit d’un côté et 0 de l’autre'),
          w(
            'développer le programme',
            '$5x - x^2$ est déjà développé : c’est justement ce que les lampes ne lisent pas.',
          ),
          w('diviser par $x$', 'La lampe du centre disparaîtrait : on le verra avec Hugo.', 'divise-x'),
        ],
        eye: [
          ['near', 'Plus près'],
          ['far', 'Plus loin'],
        ],
        why: [
          r('$5 - 2x = 0$ donne $x = 2{,}5$'),
          w('$10 - 4 = 6$', 'En $x = 6$, $10x - 4x^2 = 60 - 144$ : bien sous le sol.'),
          w('$5 - 2x = 0$ donne $x = 5$', 'En $x = 5$, $5 - 2x = -5$.', 'coef'),
        ],
        trap: [
          r('La solution 0 : il faut écrire $x^2 - 2x = 0$, puis $x(x - 2) = 0$'),
          w('Rien : 0 n’est pas une solution', '$0^2 = 0$ et $2 \\times 0 = 0$ : 0 vérifie l’égalité.', 'divise-x'),
          w('Il fallait diviser par 2', '$x^2$ divisé par 2 n’est pas $x$.', 'divise-x'),
        ],
        copy: {
          ask: 'Le dernier jet de la soirée part du centre de la place. Au-dessus du point $x$, l’eau passe à $h = 9x - 2x^2$ mètres. 1) Factoriser $9x - 2x^2$. 2) Résoudre $9x - 2x^2 = 0$. 3) À quelle distance du centre le jet retombe-t-il ?',
          lines: [
            '$9x - 2x^2 = x \\times ($ [[9]] $- 2x)$',
            'Un produit est nul si et seulement si l’un au moins de ses facteurs est nul : $x =$ [[0]] ou $x =$ [[4,5]].',
            'Le jet retombe à [[4,5]] m du centre de la place.',
          ],
        },
      },
    },
  ],
  // ── the windows: what he has just lived, stated (A7), in the order of the pack's coach ──
  windows: {
    'produit-nul': {
      icon: '🎛️',
      title: 'Quand un produit vaut zéro',
      idea: 'Un produit est nul si et seulement si l’un au moins de ses facteurs est nul. Si un facteur n’est pas nul, c’est l’autre qui l’est.',
      formula: 'A \\times B = 0 \\text{ si et seulement si } A = 0 \\text{ ou } B = 0',
      method: [
        'Je regarde chaque facteur.',
        'Un seul facteur nul suffit.',
        'Pour un produit qui ne vaut pas 0, la règle ne dit rien.',
      ],
      trap: '$A \\times B = 6$ ne donne ni $A = 6$, ni $B = 6$.',
      exam: {
        ask: '$A = (x - 7)(x + 1)$. Calculer $A$ pour $x = 7$.',
        answer: ['$A = (7 - 7)(7 + 1) = 0 \\times 8 = 0$.'],
      },
      short: 'un seul facteur nul suffit',
      lab: { kind: 'produit-nul' },
    },
    resoudre: {
      icon: '💡',
      title: 'Résoudre une équation produit nul',
      idea: 'Pour résoudre $(ax + b)(cx + d) = 0$, j’écris que chaque facteur vaut 0 : deux petites équations, deux solutions.',
      formula: '(x + 4)(2 - x) = 0 \\text{ : } x = -4 \\text{ ou } x = 2',
      method: [
        '$x + 4 = 0$ ou $2 - x = 0$.',
        '$x = -4$ ou $x = 2$.',
        'Je vérifie : chaque solution annule un facteur.',
      ],
      trap: 'Le signe recopié : $x + 4 = 0$ donne $-4$, pas 4.',
      exam: {
        ask: 'Résoudre $(2x - 2)(4 - x) = 0$.',
        answer: ['$2x - 2 = 0$ ou $4 - x = 0$.', '$x = 1$ ou $x = 4$.'],
      },
      short: 'chaque facteur égal à 0',
      lab: { kind: 'resoudre' },
    },
    factoriser: {
      icon: '🧩',
      title: 'Se ramener à un produit nul',
      idea: 'Si l’équation n’est pas un produit égal à 0 : tout d’un côté, 0 de l’autre, puis je factorise — par un facteur commun, ou par $a^2 - b^2$. Je ne divise jamais par $x$.',
      formula: '5x - x^2 = x(5 - x) \\text{ : } x = 0 \\text{ ou } x = 5',
      method: ['$x^2 = 5x$ devient $x^2 - 5x = 0$.', '$x(x - 5) = 0$.', '$x = 0$ ou $x = 5$.'],
      trap: 'Diviser par $x$ fait perdre la solution 0.',
      exam: {
        ask: 'Résoudre $x^2 - 49 = 0$.',
        answer: ['$(x - 7)(x + 7) = 0$.', '$x = 7$ ou $x = -7$.'],
      },
      short: 'un produit égal à 0 d’abord',
      lab: { kind: 'factoriser' },
    },
  },
  // ── the mistake families (A8) ──
  families: {
    signe: { name: 'Le signe recopié : $x + 4 = 0$ lu $x = 4$' },
    'un-seul': { name: 'Une seule solution donnée' },
    coef: { name: 'Le coefficient oublié : $2x - 2 = 0$ lu $x = 2$' },
    'pas-zero': { name: 'La règle utilisée pour un produit qui ne vaut pas 0' },
    'divise-x': { name: 'Diviser par $x$ : la solution 0 perdue' },
    carre: { name: '$a^2 - b^2$ écrit à l’envers, ou un carré mal coupé' },
    facteur: { name: 'Un facteur sorti qui n’est pas dans les deux termes' },
    'deux-nuls': { name: 'Croire que les deux facteurs doivent valoir 0' },
  },
  // ── the last round: on the road, the sort, the opening problem written ──
  rush: {
    title: 'La dernière épreuve',
    intro: 'Cinq questions sur la route, quatre cartes de programme à trier, puis le grand jet du début.',
    questions: [
      {
        key: 'resoudre',
        q: 'La plus petite solution de $(x - 7)(x + 3) = 0$',
        right: '$-3$',
        wrong: [
          ['$-7$', 'En $x = -7$ : $x - 7 = -14$ et $x + 3 = -4$, aucun facteur n’est nul.'],
          ['$3$', 'En $x = 3$ : $x + 3 = 6$, et $x - 7 = -4$.'],
        ],
      },
      {
        key: 'resoudre',
        q: 'La solution positive de $(2x - 9)(x + 4) = 0$',
        right: '$4{,}5$',
        wrong: [
          ['$9$', 'En $x = 9$ : $2x - 9 = 9$, pas 0.'],
          ['$-4$', '$-4$ est négatif, et il annule l’autre facteur.'],
        ],
      },
      {
        key: 'factoriser',
        q: 'Les solutions de $x^2 - 10x = 0$',
        right: '$0$ et $10$',
        wrong: [
          ['$10$ seulement', '$x^2 - 10x = x(x - 10)$ : le facteur $x$ s’annule aussi.'],
          ['$-10$ et $10$', 'En $x = -10$ : $100 + 100 = 200$, pas 0.'],
        ],
      },
      {
        key: 'factoriser',
        q: 'Les solutions de $x^2 - 36 = 0$',
        right: '$-6$ et $6$',
        wrong: [
          ['$6$ seulement', '$x^2 - 36 = (x - 6)(x + 6)$ : l’autre facteur s’annule aussi.'],
          ['$-36$ et $36$', '36 est le carré de 6 : avec 36, $x^2 - 36$ vaut 1 260.'],
        ],
      },
      {
        key: 'factoriser',
        q: 'Les solutions de $(x - 1)^2 - 16 = 0$',
        right: '$-3$ et $5$',
        wrong: [
          ['$-15$ et $17$', '16 est le carré de 4 : on ôte et on ajoute 4, pas 16.'],
          ['$-4$ et $4$', 'En $x = 4$ : $3^2 - 16 = -7$, pas 0.'],
        ],
      },
    ],
    // four program cards: ready for the rule, or to factorise first — each choice a reason
    sort: [
      {
        key: 'resoudre',
        text: '⛲ $(2x - 6)(x + 4) = 0$. Cette carte est…',
        choices: [
          r('prête pour la règle : un produit égal à 0'),
          w('à factoriser d’abord', 'C’est déjà un produit, et l’autre membre est 0.', 'facteur'),
        ],
      },
      {
        key: 'factoriser',
        text: '⛲ $x^2 = 13x$. Cette carte est…',
        choices: [
          r('à factoriser d’abord : tout d’un côté, puis $x(x - 13)$'),
          w('prête pour la règle', 'Ce n’est pas un produit égal à 0 : l’autre membre est $13x$.', 'divise-x'),
        ],
      },
      {
        key: 'resoudre',
        text: '⛲ $3x(x + 7) = 0$. Cette carte est…',
        choices: [
          r('prête pour la règle : un produit égal à 0'),
          w('à factoriser d’abord', '$3x$ et $x + 7$ sont déjà les facteurs, et l’autre membre est 0.', 'facteur'),
        ],
      },
      {
        key: 'factoriser',
        text: '⛲ $(x + 2)^2 - 36 = 0$. Cette carte est…',
        choices: [
          r('à factoriser d’abord : une différence de deux carrés'),
          w('prête pour la règle', 'C’est une différence, pas un produit.', 'carre'),
        ],
      },
    ],
  },
  // ── the places' fixed sentences (each one is a line of the voice) ──
  talk: {
    tapis: {
      hello:
        'Voici le coin des petits : un tapis de 6 rangées et 8 colonnes de buses dans le sol. L’eau arrive dans les rangées, par les vannes. L’électricité arrive dans les colonnes, par les boutons. Une buse jaillit si sa rangée a de l’eau et si sa colonne est allumée.',
      goalTwelve: 'Douze jets pour les petits',
      goalPause: 'La pause',
      goalLid: 'Le couvercle',
      twelve:
        'Mme Rocher : « Les petits arrivent : il me faut exactement 12 jets. » Ouvre des vannes, allume des boutons.',
      twelveQ: 'Fais exactement 12 jets, puis « C’est prêt ».',
      twelveHow: 'Touche une vanne à gauche ou un bouton devant.',
      readyBtn: 'C’est prêt ✓',
      tooMany: (rr, c, n) => `$${rr} \\times ${c} = ${n}$ ${jets(n)} : ${n - 12} de trop pour les petits.`,
      tooFew: (rr, c, n) => `$${rr} \\times ${c} = ${n}$ ${jets(n)} : il en manque ${12 - n}.`,
      twelveOk: 'Parfait ! Douze jets.',
      ines: 'Inès : « Et autrement ? Encore 12, mais pas avec les mêmes nombres. »',
      sameTwelve: (rr, c) => `${rr} rangées et ${c} colonnes : ce sont les mêmes nombres. Inès en veut d’autres.`,
      twelveTwice: 'Deux façons de faire 12 jets. Elles restent écrites sur le poste.',
      pause: 'Mme Rocher : « Pause goûter : plus un seul jet, en touchant le moins de commandes possible. »',
      pauseQ: 'Plus un seul jet, avec le moins de pressions possible.',
      pauseHow: 'Le compteur de pressions est sous le tapis.',
      pauseBtn: 'C’est la pause ✓',
      pauseLeft: (rr, c, n) => `$${rr} \\times ${c} = ${n}$ : il reste ${n} ${jets(n)}.`,
      pauseMany: (rr, c, p) =>
        `Plus un jet : $${rr} \\times ${c} = 0$, en ${p} pressions. On pouvait toucher moins de commandes : on rouvre tout.`,
      pauseOk:
        'Plus un jet, en 6 pressions. Tes 8 colonnes sont toujours allumées : $0 \\times 8 = 0$. Un seul des deux nombres à 0 suffit.',
      dire1: 'Le compteur affiche 0 jet. Que sait-on ?',
      dire1Q: 'Le compteur affiche 0 jet. Que sait-on ?',
      dire1Ok: 'Oui. Un produit qui vaut 0 a un facteur nul : ici, les rangées ou les colonnes.',
      dire2: 'Le compteur affiche 12 jets. Sait-on combien de rangées sont ouvertes ?',
      dire2Q: 'Le compteur affiche 12 jets. Sait-on combien de rangées sont ouvertes ?',
      dire2Three: (rr) => `Tout à l’heure, tu as fait 12 avec ${rr} rangées.`,
      dire2Ok:
        'Oui. $2 \\times 6$, $3 \\times 4$, $4 \\times 3$ et $6 \\times 2$ donnent tous 12. Seul 0 oblige un facteur.',
      lid: 'Mme Rocher pose un couvercle sur les boutons. Tu vois les vannes, plus les colonnes.',
      lidQ: (rr) => `Le compteur affiche 0. Tu vois ${rr} rangées ouvertes. Combien de colonnes sont allumées ?`,
      lidSmall: 'tape le nombre',
      lidNo: (rr, v) => `$${rr} \\times ${v} = ${rr * v}$ : le compteur afficherait ${rr * v}.`,
      lidUp: 'Le couvercle se lève : aucune colonne n’est allumée.',
      whyQ: 'Pourquoi forcément 0 ?',
      whyOk: 'Oui. Si un facteur n’est pas nul, c’est l’autre qui l’est.',
      lidZeroQ: 'Le compteur affiche 0, et aucune rangée n’est ouverte. Combien de colonnes sont allumées ?',
      lidZeroOk:
        'Le couvercle se lève : 3 colonnes allumées, et $0 \\times 3 = 0$. Les rangées font déjà 0 : les colonnes peuvent valoir n’importe quoi.',
      hugo: 'Hugo regarde le compteur : « Il affiche 6 jets, donc 6 rangées sont ouvertes. » Montre-lui qu’il se trompe.',
      hugoQ: 'Fais 6 jets avec un autre nombre de rangées, puis « Voilà, Hugo ».',
      hugoHow: 'Touche les vannes et les boutons.',
      hugoBtn: 'Voilà, Hugo ✓',
      hugoSix: 'Là, Hugo aurait raison : 6 rangées. Trouve un tapis où il a tort.',
      hugoNot: (n) => `${n} ${jets(n)} : Hugo parle de 6 jets.`,
      hugoOk: 'Hugo voit 6 jets, et pas 6 rangées. Seul un produit égal à 0 oblige un facteur à valoir 0.',
      tap: 'Mme Rocher montre le robinet général, à l’entrée du tuyau. Tout est ouvert : $6 \\times 8 \\times 1 = 48$ jets. Éteins tout d’un seul geste.',
      tapQ: 'Éteins tout d’un seul geste.',
      tapHow: 'Cherche la commande qui coupe toute l’eau.',
      tapNo: 'Ce geste ne coupe qu’une rangée ou une colonne. Cherche la commande qui coupe tout.',
      tapOk: 'Un seul geste : $6 \\times 8 \\times 0 = 0$. Avec trois facteurs aussi, un seul facteur nul suffit.',
      box: 'Le boîtier de Mme Rocher multiplie tous les nombres, même négatifs ou décimaux. Complète ses trois cartes.',
      boxSmall: 'tape le nombre',
      boxNo: (expr, v, value) => `Avec ${num(v)} : $${expr} = ${tn(value)}$, pas 0.`,
      boxNo0: (v) => `${num(v)} ? Le boîtier multiplie : regarde chacun des deux facteurs.`,
      boxOk: 'Le boîtier affiche 0 : un facteur nul annule tout le produit.',
      copy: 'Dernière étape du tapis : écrire, comme au brevet.',
    },
    arche: {
      hello:
        'Voici toute la place, vue de côté. La règle de disques va de −8 à 8, le centre est en 0. Le boîtier de Mme Rocher dessine chaque arche à partir de son programme : au-dessus du point x, l’eau passe à h mètres.',
      goalProbe: 'Chercher avec la sonde',
      goalBlind: 'Sans la sonde',
      probe:
        'Mme Rocher te donne la sonde. Là où tu te tiens, elle calcule les deux facteurs et leur produit : la hauteur où passera l’eau au-dessus de toi. Pose deux lampes là où l’eau touchera le sol.',
      probeQ: 'Déplace Zéro sur la règle et pose deux lampes, puis ouvre l’eau.',
      probeHow: 'Glisse Zéro, ou touche un disque. Une lampe posée se reprend d’un clic.',
      lampBtn: '⬇ Poser une lampe',
      openBtn: 'Ouvrir l’eau ▸',
      twoLamps: 'Deux lampes sont déjà posées : reprends-en une d’un clic.',
      dry: (x, h) =>
        h > 0
          ? `Ta lampe en $x = ${tn(x)}$ éclaire le sol sec : là, l’eau passe à ${num(h)} m.`
          : `Ta lampe en $x = ${tn(x)}$ éclaire le sol sec : là, le programme donne $${tn(h)}$, sous le sol.`,
      probeOk:
        'L’eau sort du sol dans la lumière de ta première lampe et retombe dans celle de la seconde. L’arche touche le sol là où un facteur vaut 0.',
      blind: 'Mme Rocher reprend la sonde : « Arche 2. Pose les lampes d’abord, j’ouvre l’eau ensuite. »',
      blindQ: 'Porte deux lampes du panier sur la règle, puis ouvre l’eau.',
      blindHow: 'Glisse une lampe du panier jusqu’à un disque.',
      blindNo: (x, p, q, h) =>
        `En $x = ${tn(x)}$ : les facteurs valent $${tn(p)}$ et $${tn(q)}$, le produit vaut $${tn(h)}$, pas 0.`,
      newArch: 'Mme Rocher envoie un autre programme. Pose tes lampes à nouveau.',
      blindOk: (a, b) => `Deux facteurs, deux petites équations : $${a} = 0$ et $${b} = 0$.`,
      dire1: 'Pourquoi l’arche 2 touche-t-elle le sol en $x = -4$ ?',
      dire1Q: 'Pourquoi l’arche 2 touche-t-elle le sol en $x = -4$ ?',
      dire1Ok: 'Oui : chaque pied annule un facteur.',
      dire2: 'Combien de fois une arche touche-t-elle le sol ?',
      dire2Q: 'Combien de fois une arche touche-t-elle le sol ?',
      dire2Ok: 'Oui : deux facteurs, deux pieds. Une équation produit nul a deux solutions, une par facteur.',
      predict: 'Arche 3 : $h = (2x - 2)(4 - x)$. Avant d’ouvrir l’eau, regarde bien le programme.',
      eyeQ: 'Le pied de gauche de l’arche 3 est-il à gauche ou à droite du centre ?',
      feetQ: (label) => `$h = ${label}$. Tape les pieds : tes lampes iront à tes valeurs.`,
      feetSmall: 'un nombre de −8 à 8',
      feetSmaller: (label) => `$h = ${label}$. Tape le pied de gauche : ta lampe ira à ta valeur.`,
      feetGreater: (label) => `$h = ${label}$. Tape le pied de droite : ta lampe ira à ta valeur.`,
      range: 'Il faut un nombre de −8 à 8 : la règle s’arrête là.',
      eyeSaid: (side) =>
        side === 'right'
          ? 'Tu l’avais vu : le pied de gauche est à droite du centre.'
          : 'Regarde : le pied de gauche est à droite du centre, en 1.',
      predOk: 'Bien vu : tes lampes sont aux pieds de l’arche.',
      predMiss: (x, h) =>
        `Ta lampe en $x = ${tn(x)}$ éclaire le sol sec : là, le produit vaut $${tn(h)}$. Un autre programme arrive.`,
      whyQ: 'Pourquoi le pied en 1 ?',
      whyOk: 'Oui : on divise par le coefficient de $x$.',
      reverse: 'Pour la fin du spectacle, l’arche doit sortir en $x = -3$ et retomber en $x = 2$. Écris son programme.',
      reverseQ: 'Complète $h = (x + \\square )(\\square  - x)$.',
      reverseBtn: 'Dessiner l’arche ▸',
      reverseNoA: (p) =>
        `Ton programme ne sort pas du sol en $-3$ : en $x = -3$, $x ${p < 0 ? '-' : '+'} ${tn(Math.abs(p))} = ${tn(-3 + p)}$.`,
      reverseNoB: (q) => `Ton programme ne retombe pas en 2 : en $x = 2$, $${tn(q)} - x = ${tn(q - 2)}$.`,
      reverseOk: 'Ton arche sort en $-3$ et retombe en 2 : $h = (x + 3)(2 - x)$.',
      trap: 'Hugo, sur l’arche 1 : « Pour que l’eau passe à 5 m au-dessus d’une lampe : $x + 1 = 5$ ou $3 - x = 5$, donc $x = 4$ ou $x = -2$. » Il pose ses deux lampes ; Mme Rocher ouvre l’eau.',
      trapQ: 'Qu’en dis-tu ?',
      trapOk: 'Oui. L’arche monte à 4 m au plus ; en 4 et en $-2$, le boîtier lit $-5$, sous le sol.',
      mate: 'Dans le carnet de Hugo : « $(x + 3)(1 - x) = 0$, donc $x = 3$ ou $x = 1$. »',
      mateQ: 'Qu’a-t-il fait ?',
      mateFix: 'Oui. Porte sa lampe du disque 3 sur le bon disque.',
      mateFixQ: 'Glisse la lampe de Hugo sur le bon disque.',
      mateNo: (x, p) => `En $x = ${tn(x)}$, $x + 3 = ${tn(p)}$ : ce n’est pas 0.`,
      mateOk: 'L’eau le confirme : l’arche sort en $-3$ et retombe en 1.',
      copy: 'Dernière étape des arches : résoudre, comme au brevet.',
    },
    grandjet: {
      hello:
        'Voici le centre de la place et sa grande buse, en 0. La mairie envoie les derniers programmes, écrits développés. Mme Rocher : « Mon module de lampes ne lit que les produits. »',
      goalCommon: 'Sortir le facteur commun',
      goalUmbrella: 'Le parapluie',
      goalLamps: 'Allumer les lampes',
      common: 'Programme : $h = 5x - x^2$. Mets-le sous forme de produit, sinon les lampes ne s’allument pas.',
      commonQ: 'Glisse une pièce devant la parenthèse.',
      commonHow: 'Une pièce présente dans les deux termes sort avec sa jumelle.',
      productBtn: 'C’est un produit ✓',
      notCommon: (p, t) => `${p} n’est pas un facteur de $${t}$.`,
      noPull: 'Rien n’est encore sorti : la carte est toujours une somme.',
      dev: (prod, prog) => `Le boîtier développe : $${prod} = ${prog}$. C’est le programme.`,
      lampsQ: (prod) => `$h = ${prod}$. Tape la position de chaque lampe.`,
      lampsNo: (x, h) => `En $x = ${tn(x)}$, le produit vaut $${tn(h)}$, pas 0.`,
      lampsSame: 'Tes deux lampes sont sur le même disque : il en faut une par facteur.',
      lampsOk: 'Les deux lampes s’allument : l’eau part de la première et retombe sur la seconde.',
      six: 'Deuxième carte : $h = 6x - 4x^2$, un jet bas pour les petits.',
      sixOk:
        'Le boîtier accepte ton produit : développé, il redonne le programme. D’autres produits étaient justes aussi.',
      umb: 'Un nouveau jet, le parapluie : l’eau monte de la plaque et retombe des deux côtés. Programme : $h = 4 - x^2$. Mme Rocher pose sur le boîtier le moule $a^2 - b^2 = (a - b)(a + b)$.',
      umbQ: 'Touche le 4 pour le couper en deux, puis glisse une pièce dans $a$ et une dans $b$.',
      umbHow: 'Un carré se coupe en deux pièces égales.',
      mouldBtn: 'Le boîtier développe ✓',
      mouldEmpty: 'Le moule attend une pièce dans $a$ et une dans $b$.',
      mouldBack: (dev) =>
        `Le boîtier développe : $${dev}$. C’est le programme à l’envers : l’eau passerait sous le sol.`,
      mouldNo: (dev) => `Le boîtier développe : $${dev}$. Ce n’est pas le programme.`,
      umb3: 'Deuxième parapluie : $h = 4 - (x + 3)^2$, centré sur le disque $-3$. La parenthèse est une seule pièce.',
      bracketQ: 'Enlève les parenthèses : $(\\square  - x)(x + \\square )$.',
      bracketNo: (p, q) => `$(${tn(p)} - x)(x + ${tn(q)})$ ne redonne pas le produit du moule.`,
      dire1: 'Pourquoi une lampe au centre, en $x = 0$, pour $5x - x^2$ ?',
      dire1Q: 'Pourquoi une lampe au centre, en $x = 0$, pour $5x - x^2$ ?',
      dire1Ok: 'Oui : le facteur sorti, $x$, vaut 0 au centre.',
      dire2: 'Avant d’utiliser la règle du produit nul, il faut…',
      dire2Q: 'Avant d’utiliser la règle du produit nul, il faut…',
      dire2Ok: 'Oui : on se ramène à un produit égal à 0, en factorisant.',
      predict: 'Programme : $h = 10x - 4x^2$.',
      eyeQ: 'Ce jet retombe-t-il plus près ou plus loin que celui de $5x - x^2$, qui retombait en 5 ?',
      tenQ: 'Factorise la carte, puis « C’est un produit ».',
      fallQ: (label) => `$h = ${label}$. Où retombe l’eau ? Tape le disque.`,
      eyeSaid: (pick) =>
        pick === 'near' ? 'Tu l’avais vu : il retombe plus près.' : 'Regarde : il retombe plus près que 5.',
      fallOk: 'Bien vu : ta lampe est là où l’eau retombe.',
      fallMiss: (x, h) =>
        `En $x = ${tn(x)}$, le programme vaut $${tn(h)}$ : l’eau ne retombe pas là. Un autre jet arrive.`,
      whyQ: 'Pourquoi 2,5 ?',
      whyOk: 'Oui : le second facteur s’annule en 2,5.',
      trap: 'Dans le carnet de Hugo : « $x^2 = 2x$, je divise par $x$, donc $x = 2$. » Il pose une seule lampe, en 2, et le petit jet $h = 2x - x^2$ part.',
      trapQ: 'Qu’a-t-il perdu ?',
      trapOk: 'Oui. Mets tout du même côté du signe égal.',
      moveQ: 'Glisse $2x$ de l’autre côté du signe =.',
      moveHow: 'En passant le signe =, un terme change de signe.',
      movedQ: 'Sors maintenant le facteur commun.',
      trapDone: 'La seconde lampe s’allume au centre : $x(x - 2) = 0$ donne 0 et 2.',
      drop: 'Au milieu de la plaque, un jet monte tout droit. Une goutte est à $h = 12t - 5t^2$ mètres au bout de $t$ secondes. Quand retombe-t-elle ?',
      dropQ: (prod) => `$h = ${prod}$. Au bout de combien de secondes retombe-t-elle ?`,
      dropStart: 'À $t = 0$, la goutte quitte la plaque : c’est le départ. On cherche quand elle y retombe.',
      dropNo: (t, h) => `Au bout de ${num(t)} s, la goutte est à $${tn(h)}$ m : elle n’est pas sur la plaque.`,
      dropOk:
        'La goutte monte à 7,2 m au bout de 1,2 s, puis retombe sur la plaque au bout de 2,4 s. Et $t = 0$, c’est le départ.',
      nine: 'Dernier parapluie : $h = 9 - 4x^2$, sans le moule. Le cadre est vide : à toi de tout poser.',
      nineQ: 'Coupe les carrés, puis remplis le cadre $(\\ \\ -\\ \\ )(\\ \\ +\\ \\ )$.',
      nineHow: 'Une case peut recevoir plusieurs pièces.',
      copy: 'Dernière étape du grand jet : factoriser et résoudre, comme au brevet.',
    },
  },
};

export const STORY = deep(STORY0);
STORY.voice = voiceOf(STORY);
