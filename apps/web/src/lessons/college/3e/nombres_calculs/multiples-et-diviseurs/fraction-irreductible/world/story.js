/**
 * « La fresque du préau » — the STORY of `fraction-irreductible` in its flat world `mural-wall` (kit2d): everything the
 * engine plays, nothing it draws. Design: docs/reports/DESIGN_2D_FRACTION_IRREDUCTIBLE.md. The collège paints a mural on
 * the long wall of its covered playground, a frieze of equal tiles (« carreaux »); some are painted. The share painted is
 * « painted tiles over the wall's tiles ». A STENCIL (« pochoir ») of p tiles regroups them p by p: the wall is redrawn
 * with bigger tiles, the paint does not move, the two numbers get smaller. Zéro walks along the wall through four places,
 * always forward (one per key, `keys.js › K`):
 *   1 « Le pochoir »       (P2, K.strike) a stencil carried onto the wall; prime cards struck in pairs, top and bottom;
 *   2 « Le mur qui tient » (P1, K.stays)  every stencil tried, small walls sorted: can it still be regrouped, and why;
 *   3 « Le grand pochoir » (P4, K.pgcd)   the size of the ONE stencil that finishes in one go; Euclid's sheet;
 *   4 « Les deux équipes » (P3, K.result) two teams' fractions of a wall whose size he chooses; a rain; a product.
 * The opening question — 132 painted of 198 or 154 of 231, the bigger share? — is proved at the end as a brevet copy
 * (both are 2/3). Every number is computed again by `story.test.js` with its own oracle. Rules: a wrong answer is told by
 * HIS value, never followed by the right one; no clock; choices dealt anew. « Simplifier » is used from place 1 (a 4e
 * word); « irréductible » is born at the end of place 2, stated by its window. French typography is set by `deep()` below.
 */
import { K } from './keys';
import { voiceOf } from './voice';

/** French punctuation outside the formulas (narrow no-break space before ? ! ;, no-break space in « », before :). PURE. */
const frPunct = (s) =>
  s
    .split(/(\$[^$]*\$)/)
    .map((part, i) =>
      i % 2
        ? part
        : part
            .replace(/ ([?!;])/g, ' $1')
            .replace(/ :/g, ' :')
            .replace(/« /g, '« ')
            .replace(/ »/g, ' »'),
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

const r = (text) => ({ text, right: true });
const w = (text, why, family) => ({ text, why, ...(family ? { family } : {}) });
const s = (k) => (k > 1 ? 's' : '');
const F = (a, b) => `\\dfrac{${a}}{${b}}`;

/** The numbers of the story, re-computed by `story.test.js`. */
// the opening question: the two classes' walls [painted, tiles]
export const CLASS_A = [132, 198];
export const CLASS_B = [154, 231];
// place 1: the wall regrouped by hand, the wall whose prime cards are struck, the predictions, the cards alone, Tim's walls
export const FREE_WALL = [24, 42];
export const CARDS_WALL = [72, 120];
export const STRIKE_PREDICT = [
  [40, 56],
  [27, 63],
  [50, 75],
  [36, 90],
];
export const CARDS_ONLY = [132, 220];
export const TIM_DIGIT = [13, 39];
export const TIM_MINUS = { his: [20, 38], true: [24, 42] };
// place 2: the wall that resists, the easels, the predictions, the neighbours
export const STAYS_WALL = [9, 16];
export const EASELS = [
  [20, 33],
  [28, 35],
  [25, 36],
  [22, 33],
  [51, 85],
];
export const STAYS_PREDICT = [
  [33, 56],
  [26, 91],
  [49, 64],
  [22, 55],
];
export const NEIGHBOURS = [14, 15];
// place 3: the one stencil, Euclid's wall, the predictions, the second Euclid, the wall of PGCD 1
export const ONE_WALL = [40, 72];
export const EUCLID_WALL = [221, 323];
export const ONE_PREDICT = [
  [48, 88],
  [45, 81],
  [60, 96],
  [75, 125],
];
export const EUCLID2 = [187, 253];
export const PGCD1 = [64, 81];
// place 4: the two teams' fractions, the product, the predictions, the rain, the cards' product, Tim's sum
export const TEAMS = { a: [1, 4], b: [5, 12] };
export const PREPARED = { of: [3, 8], wall: [2, 3], n: 24 };
export const RESULT_PREDICT = [
  { op: '+', x: [1, 6], y: [1, 3] },
  { op: '+', x: [1, 12], y: [2, 3] },
  { op: '+', x: [3, 20], y: [1, 4] },
  { op: '×', x: [5, 14], y: [7, 10] },
];
export const RAIN = { painted: [5, 6], washed: [1, 2], n: 6 };
export const CARDS_PRODUCT = { x: [9, 10], y: [5, 12] };
export const TIM_SUM = [6, 16];

const STORY0 = {
  title: 'La fresque du préau',
  // a typed number that counts no tiles (an empty box has the kit's own sentence): said, no try counted
  whole: {
    comma: 'Tape un nombre entier : la virgule ne sert pas ici.',
    zero: 'Tape un nombre entier plus grand que 0.',
  },
  subtitle: 'Un mur de carreaux peint par le collège',
  lead: '🎨 La fresque du préau',
  hello:
    'Aujourd’hui, le collège peint une fresque sur le grand mur du préau : un mur de carreaux, dont certains sont peints.',
  // ── l’accroche: ONE real problem, answered by instinct, proved at the end ──
  hook: {
    ask: `La 3eA a peint ${CLASS_A[0]} carreaux sur ${CLASS_A[1]}, la 3eB ${CLASS_B[0]} sur ${CLASS_B[1]}. Quelle classe a peint la plus grande part de son mur ?`,
    answers: [
      ['a', 'La 3eA'],
      ['b', 'La 3eB'],
      ['meme', 'La même part'],
    ],
    after: 'Réponse notée. La preuve viendra à la fin, devant les deux murs. En route pour le préau !',
    right: 'meme',
    key: K.pgcd,
    // the end card: what he proved, beside his first answer (kit2d/world2d.js › hookPair, `hook.proved`)
    proved: 'La même part : 2 sur 3',
    // what the question's picture draws (the world's `art.hook`): the two walls' numbers, nothing of the answer
    walls: [
      { name: 'La 3eA', painted: CLASS_A[0], tiles: CLASS_A[1] },
      { name: 'La 3eB', painted: CLASS_B[0], tiles: CLASS_B[1] },
    ],
    closeSay: 'Dernière étape : les murs de la 3eA et de la 3eB, comme au brevet. Tu as tout pour conclure.',
    problem: {
      ask: `La 3eA a peint ${CLASS_A[0]} carreaux sur ${CLASS_A[1]}, la 3eB ${CLASS_B[0]} sur ${CLASS_B[1]}. 1) Rends chaque fraction irréductible. 2) Quelle classe a peint la plus grande part de son mur ? Justifie.`,
      lines: [
        `$\\text{PGCD}(${CLASS_A[1]} ; ${CLASS_A[0]}) =$ [[66]] : $${F(...CLASS_A)}$, c’est [[2]] sur [[3]].`,
        `$\\text{PGCD}(${CLASS_B[1]} ; ${CLASS_B[0]}) =$ [[77]] : $${F(...CLASS_B)}$, c’est [[2]] sur [[3]].`,
        'Les deux classes ont peint [[la même part|des parts différentes]] de leur mur.',
      ],
    },
  },
  // ── the check-up: what the lesson stands on, the easy questions first; never evidence ──
  check: {
    title: 'Le check-up',
    intro: 'Avant de peindre, on vérifie ce que tu sais déjà : fractions égales, décomposition, PGCD.',
    topics: {
      egales: { name: 'Fractions égales' },
      premiers: {
        name: 'Décomposer en facteurs premiers',
        path: '/courses/college/3e/nombres_calculs/decomposer-en-facteurs-premiers',
      },
      pgcd: { name: 'Trouver le PGCD', path: '/courses/college/3e/nombres_calculs/trouver-le-pgcd' },
    },
    questions: [
      {
        topic: 'egales',
        q: '$\\dfrac{3}{4}$ et $\\dfrac{6}{8}$ sont-elles égales ?',
        right: 'Oui',
        wrong: [
          ['Non : 6 et 8 sont plus grands', 'De plus grands nombres ne disent pas toujours une plus grande part.'],
          ['On ne peut pas savoir', 'On peut : coupe chaque quart en deux, puis compte les parts.'],
        ],
      },
      {
        topic: 'egales',
        q: 'Par quel nombre a-t-on divisé pour passer de $\\dfrac{20}{35}$ à $\\dfrac{4}{7}$ ?',
        right: '5',
        wrong: [
          ['2', '20 divisé par 2 donne 10, pas 4.'],
          ['3', '20 ne se divise pas par 3.'],
        ],
      },
      {
        topic: 'egales',
        q: '$\\dfrac{2}{7} + \\dfrac{3}{7}$ vaut…',
        right: '$\\dfrac{5}{7}$',
        wrong: [
          [
            '$\\dfrac{5}{14}$',
            'Les septièmes restent des septièmes : on n’ajoute pas les dénominateurs.',
            'haut-plus-bas',
          ],
          ['$\\dfrac{6}{7}$', '2 et 3 ne font pas 6.'],
        ],
      },
      {
        topic: 'premiers',
        q: 'La décomposition de 60 en facteurs premiers est…',
        right: '$2^2 \\times 3 \\times 5$',
        wrong: [
          ['$6 \\times 10$', '6 et 10 ne sont pas premiers.'],
          ['$2 \\times 3 \\times 5$', 'Ce produit donne 30.'],
        ],
      },
      {
        topic: 'pgcd',
        q: '$\\text{PGCD}(8 ; 12)$ vaut…',
        right: '4',
        wrong: [
          ['2', '2 divise 8 et 12, mais un diviseur commun plus grand existe.'],
          ['24', '24 est un multiple de 8 et 12, pas un diviseur.'],
        ],
      },
    ],
  },
  // ── the places, in order; `key`: the window each one opens; `module`: the pack's module it completes ──
  places: [
    {
      id: 'pochoir',
      name: 'Le pochoir',
      icon: '🖌️',
      key: K.strike,
      module: 1,
      set: {
        free: FREE_WALL,
        cards: CARDS_WALL,
        predict: STRIKE_PREDICT,
        alone: CARDS_ONLY,
        timDigit: TIM_DIGIT,
        timMinus: TIM_MINUS,
        regroup: [
          r('ne change pas : seuls les carreaux grandissent'),
          w('est divisée par 3', 'Les pointillés gardent le contour d’avant : compare-le avec la peinture.'),
          w('triple', 'Compare la peinture avec les pointillés : ils gardent son contour d’avant.'),
        ],
        which: [
          r('Un facteur premier présent en haut et en bas'),
          w(
            'N’importe quel facteur du bas',
            '5 divise 120 mais pas 72 : les carreaux peints ne se regroupent pas par 5.',
            'un-seul-cote',
          ),
          w(
            'Le même nombre retiré en haut et en bas',
            '$72 - 2$ sur $120 - 2$ : la part peinte changerait.',
            'soustrait',
          ),
        ],
        digit: [
          r('Il a barré un chiffre, pas un facteur'),
          w('Il a barré le bon facteur', '13 n’a pas de facteur 3 : 13 est premier.', 'chiffre'),
          w(
            'Rien : 13 sur 39 vaut bien 1 sur 9',
            'Un neuvième de 39 carreaux ne tombe pas juste : ce n’est pas cette part.',
            'chiffre',
          ),
        ],
        copy: {
          ask: 'La fresque du gymnase compte 336 carreaux ; 280 sont peints. 1) Décompose 280 et 336 en produits de facteurs premiers, du plus petit au plus grand. 2) Quelle fraction du mur est peinte ? Simplifie-la au maximum.',
          lines: [
            '$280 = 2 \\times 2 \\times 2 \\times$ [[5]] $\\times$ [[7]] et $336 = 2 \\times 2 \\times 2 \\times 2 \\times 3 \\times$ [[7]]',
            'On barre $2 \\times 2 \\times 2 \\times$ [[7]] en haut et en bas.',
            'La fraction peinte est $\\dfrac{280}{336}$, c’est [[5]] sur [[6]].',
          ],
        },
      },
    },
    {
      id: 'tient',
      name: 'Le mur qui tient',
      icon: '🧱',
      key: K.stays,
      module: 2,
      set: {
        wall: STAYS_WALL,
        easels: EASELS,
        predict: STAYS_PREDICT,
        neighbours: NEIGHBOURS,
        when: [
          r('le haut et le bas n’ont aucun facteur premier commun'),
          w('le haut est un nombre premier', '7 sur 14 : 7 est premier, et le mur se regroupe par 7.', 'premier-seul'),
          w('les deux nombres sont impairs', '25 sur 35 : deux impairs, et le mur se regroupe par 5.'),
        ],
        why: [
          r('$20 = 2 \\times 2 \\times 5$ et $33 = 3 \\times 11$ : aucun facteur commun'),
          w('Parce que 20 est pair et 33 impair', '6 sur 15 : un pair, un impair, et le mur se regroupe par 3.'),
          w('Parce que 20 est plus petit que 33', '18 sur 36 : 18 est plus petit, et le mur se regroupe par 2.'),
        ],
        timWall: [27, 64],
        tim: [
          r('27 n’a que des facteurs 3 et 64 n’a que des facteurs 2 : aucun facteur commun'),
          w('Il a raison : on divise par 3', '$64 = 3 \\times 21 + 1$ : 3 ne divise pas 64.', 'un-seul-cote'),
          w(
            'Il a raison : on divise par 2',
            '27 n’est pas un nombre pair : il ne se divise pas par 2.',
            'un-seul-cote',
          ),
        ],
        copy: {
          ask: 'On donne trois fractions de murs : 27 sur 50, 44 sur 77 et 16 sur 45. 1) Décompose leurs numérateurs et leurs dénominateurs, du plus petit facteur au plus grand. 2) Laquelle n’est pas irréductible ? Simplifie-la.',
          lines: [
            '$27 =$ [[3]] $\\times$ [[3]] $\\times$ [[3]] et $50 =$ [[2]] $\\times$ [[5]] $\\times$ [[5]].',
            '$44 =$ [[2]] $\\times$ [[2]] $\\times$ [[11]] et $77 =$ [[7]] $\\times$ [[11]].',
            '$16 =$ [[2]] $\\times$ [[2]] $\\times$ [[2]] $\\times$ [[2]] et $45 =$ [[3]] $\\times$ [[3]] $\\times$ [[5]].',
            'Seule $\\dfrac{44}{77}$ [[n’est pas|est]] irréductible : divisée par [[11]], c’est [[4]] sur [[7]].',
          ],
        },
      },
    },
    {
      id: 'grand',
      name: 'Le grand pochoir',
      icon: '🎯',
      key: K.pgcd,
      module: 3,
      set: {
        wall: ONE_WALL,
        euclid: EUCLID_WALL,
        predict: ONE_PREDICT,
        euclid2: EUCLID2,
        one: PGCD1,
        timBy: { of: [48, 108], his: [12, 27] },
        gives: [
          r('la fraction irréductible, en une étape'),
          w(
            'une fraction qu’il faut encore simplifier',
            'Regarde le mur après le pochoir de 8 : quel pochoir marcherait encore ?',
          ),
          w('une autre part du mur', 'Regrouper ne déplace pas la peinture.'),
        ],
        four: [
          r('4 est un diviseur commun, mais pas le plus grand'),
          w('4 ne divise pas 72', '$72 = 4 \\times 18$ : 4 divise 72.'),
          w('Il fallait un pochoir de 2', 'Un pochoir de 2 laisse 20 sur 36 : plus de carreaux encore.', 'pas-fini'),
        ],
        tim: [
          r('Il a divisé par 4, pas par le PGCD : 12 et 27 se divisent encore'),
          w('Il s’est trompé de division', '$48 \\div 4 = 12$ et $108 \\div 4 = 27$ : le calcul est bon.'),
          w('Rien : c’est irréductible', '12 et 27 sont tous les deux dans la table de 3.', 'pas-fini'),
        ],
        copy: {
          ask: 'La fresque de la cour compte 570 carreaux, dont 342 sont peints. 1) Calcule $\\text{PGCD}(570 ; 342)$ avec l’algorithme d’Euclide. 2) Donne la fraction peinte sous forme irréductible.',
          lines: [
            '$570 = 1 \\times 342 +$ [[228]] ; $342 = 1 \\times$ [[228]] $+$ [[114]]',
            '[[228]] $= 2 \\times$ [[114]] $+ 0$ : le PGCD est [[114]].',
            '$\\dfrac{342}{570}$, c’est [[3]] sur [[5]].',
          ],
        },
      },
    },
    {
      id: 'equipes',
      name: 'Les deux équipes',
      icon: '🧑‍🎨',
      key: K.result,
      module: 4,
      set: {
        teams: TEAMS,
        prepared: PREPARED,
        predict: RESULT_PREDICT,
        rain: RAIN,
        cards: CARDS_PRODUCT,
        tim: TIM_SUM,
        form: [
          r('sous forme irréductible'),
          w(
            'avec le plus grand dénominateur possible',
            'On trouve toujours un dénominateur plus grand : on ne s’arrêterait jamais.',
            'non-simplifie',
          ),
          w('toujours sur 100', '2 sur 3 ne s’écrit pas avec un nombre entier sur 100.'),
        ],
        before: [
          r('Avant de multiplier : les nombres restent petits'),
          w('Jamais : un produit est déjà simple', '6 sur 24 se regroupe encore.', 'non-simplifie'),
          w('Seulement si les dénominateurs sont égaux', 'C’est la règle d’une somme, pas d’un produit.'),
        ],
        timWhy: [
          r('Il a ajouté les hauts et les bas'),
          w(
            'Il a oublié de simplifier',
            '6 sur 16 simplifié donne 3 sur 8 : toujours pas la part peinte.',
            'haut-plus-bas',
          ),
          w('Rien', 'Sur les deux murs, la peinture ne s’arrête pas au même endroit.', 'haut-plus-bas'),
        ],
        copy: {
          ask: 'Calcule $B = \\dfrac{3}{4} - \\dfrac{5}{8} \\times \\dfrac{2}{5}$ et donne le résultat sous forme irréductible. Détaille les étapes.',
          lines: [
            'D’abord le produit, simplifié : [[1]] sur [[4]].',
            'Puis la soustraction, avant de simplifier : $B$, c’est [[2]] sur [[4]].',
            'Sous forme irréductible, $B$ vaut [[1]] sur [[2]].',
          ],
        },
      },
    },
  ],
  // ── the windows: what he has just lived, stated (A7), in the order of the keys ──
  windows: {
    [K.strike]: {
      icon: '🪜',
      title: 'Simplifier avec les facteurs premiers',
      idea: 'Regrouper les carreaux ne change pas la part peinte : on décompose le haut et le bas, puis on barre chaque facteur premier commun.',
      formula: '\\dfrac{72}{120} = \\dfrac{2^3 \\times 3^2}{2^3 \\times 3 \\times 5} = \\dfrac{3}{5}',
      method: [
        'Je décompose le numérateur et le dénominateur en facteurs premiers.',
        'Je barre un facteur en haut et le même en bas, autant de fois qu’il est dans les deux.',
        'Je multiplie ce qui reste.',
      ],
      trap: 'Barrer un chiffre, ou retirer le même nombre en haut et en bas : la part changerait.',
      exam: {
        ask: 'Simplifie $\\dfrac{84}{126}$ avec les facteurs premiers.',
        answer: [
          '$84 = 2 \\times 2 \\times 3 \\times 7$ et $126 = 2 \\times 3 \\times 3 \\times 7$.',
          'On barre 2, 3 et 7 : $\\dfrac{84}{126} = \\dfrac{2}{3}$.',
        ],
      },
      short: 'barrer les facteurs premiers communs',
      lab: { kind: 'strike', first: [72, 120] },
    },
    [K.stays]: {
      icon: '🔒',
      title: 'La fraction irréductible',
      idea: 'Une fraction est irréductible quand son numérateur et son dénominateur n’ont aucun facteur premier commun : leur PGCD est 1.',
      formula: '\\mathrm{PGCD}(20 ; 33) = 1',
      method: [
        'Je décompose le numérateur et le dénominateur.',
        'Je cherche un facteur premier commun aux deux.',
        'Aucun ? La fraction est irréductible.',
      ],
      trap: '« Irréductible » ne demande pas des nombres premiers : 20 et 33 ne le sont pas.',
      exam: {
        ask: '$\\dfrac{25}{42}$ est-elle irréductible ? Justifie.',
        answer: [
          '$25 = 5 \\times 5$ et $42 = 2 \\times 3 \\times 7$.',
          'Aucun facteur commun : elle est irréductible.',
        ],
      },
      short: 'aucun facteur premier commun',
      lab: { kind: 'stays', first: [20, 33] },
    },
    [K.pgcd]: {
      icon: '🎯',
      title: 'Diviser par le PGCD',
      idea: 'En divisant le numérateur et le dénominateur par leur PGCD, on obtient la fraction irréductible en une seule étape.',
      formula: '\\dfrac{40}{72} = \\dfrac{40 \\div 8}{72 \\div 8} = \\dfrac{5}{9}',
      method: [
        'Je calcule le PGCD, par exemple avec l’algorithme d’Euclide.',
        'Je divise le numérateur et le dénominateur par ce PGCD.',
        'La fraction obtenue est irréductible.',
      ],
      trap: 'Un diviseur commun qui n’est pas le plus grand ne finit pas : il faut recommencer.',
      exam: {
        ask: 'Rends $\\dfrac{108}{156}$ irréductible en une étape.',
        answer: [
          '$\\text{PGCD}(156 ; 108)$ : $156 = 1 \\times 108 + 48$, $108 = 2 \\times 48 + 12$, $48 = 4 \\times 12 + 0$.',
          'Le PGCD est 12 : $\\dfrac{108}{156} = \\dfrac{9}{13}$.',
        ],
      },
      short: 'diviser par le PGCD, en une étape',
      lab: { kind: 'pgcd', first: [40, 72] },
    },
    [K.result]: {
      icon: '🧾',
      title: 'Le résultat d’un calcul',
      idea: 'Le résultat d’un calcul avec des fractions se donne sous forme irréductible ; dans un produit, on simplifie avant de multiplier.',
      formula: '\\dfrac{1}{4} + \\dfrac{5}{12} = \\dfrac{8}{12} = \\dfrac{2}{3}',
      method: [
        'Somme : même dénominateur, puis j’ajoute les numérateurs.',
        'Produit : je barre un facteur en haut et le même en bas avant de multiplier.',
        'Je cherche un facteur commun au résultat, et je simplifie.',
      ],
      trap: 'Ajouter les hauts et les bas, ou laisser $\\dfrac{8}{12}$ sans simplifier.',
      exam: {
        ask: 'Calcule $\\dfrac{3}{10} + \\dfrac{1}{2}$.',
        answer: [
          '$\\dfrac{1}{2} = \\dfrac{5}{10}$, donc $\\dfrac{3}{10} + \\dfrac{5}{10} = \\dfrac{8}{10}$.',
          'On simplifie par 2 : $\\dfrac{4}{5}$.',
        ],
      },
      short: 'un résultat toujours irréductible',
      lab: { kind: 'result', first: [8, 12] },
    },
  },
  // ── the mistake families (A8) ──
  families: {
    chiffre: { name: 'Un chiffre barré au lieu d’un facteur : $\\dfrac{13}{39}$ lu $\\dfrac{1}{9}$' },
    soustrait: { name: 'Le même nombre retiré en haut et en bas' },
    'un-seul-cote': { name: 'Un facteur présent d’un seul côté pris pour un facteur commun' },
    'pas-fini': { name: 'Une simplification arrêtée avant le PGCD' },
    'premier-seul': { name: 'Croire qu’une fraction irréductible demande des nombres premiers' },
    'haut-plus-bas': { name: 'Les numérateurs et les dénominateurs ajoutés' },
    'non-simplifie': { name: 'Un résultat laissé sans être simplifié' },
  },
  // ── the last round: on the road, the sort, the opening problem written ──
  rush: {
    title: 'La dernière épreuve',
    intro: 'Cinq questions sur la route, quatre carnets à trier, puis les murs de la 3eA et de la 3eB.',
    questions: [
      {
        key: K.strike,
        q: 'Simplifie la fraction $\\dfrac{36}{45}$.',
        right: '$\\dfrac{4}{5}$',
        wrong: [
          ['$\\dfrac{9}{5}$', '36 divisé par 9 ne donne pas 9.'],
          ['$\\dfrac{4}{45}$', 'Le haut a été divisé, mais pas le bas.'],
        ],
      },
      {
        key: K.stays,
        q: '$\\dfrac{9}{20}$ est-elle irréductible ?',
        right: 'Oui',
        wrong: [
          ['Non : on divise par 3', '3 divise 9, mais pas 20.'],
          ['Non : on divise par 2', '2 divise 20, mais pas 9.'],
        ],
      },
      {
        key: K.pgcd,
        q: 'Pour rendre $\\dfrac{24}{54}$ irréductible en une étape, on divise par…',
        right: '6',
        wrong: [
          ['2', 'Après 2, il reste 12 sur 27 : pas fini.'],
          ['3', 'Après 3, il reste 8 sur 18 : pas fini.'],
        ],
      },
      {
        key: K.result,
        q: '$\\dfrac{1}{2} + \\dfrac{1}{6}$ vaut…',
        right: '$\\dfrac{2}{3}$',
        wrong: [
          [
            '$\\dfrac{2}{8}$',
            'Les demis et les sixièmes ne sont pas des huitièmes : on n’ajoute pas les dénominateurs.',
          ],
          ['$\\dfrac{4}{6}$', '4 et 6 sont pairs : ce n’est pas fini.'],
        ],
      },
      {
        key: K.strike,
        q: '$\\dfrac{2^2 \\times 5}{2 \\times 5 \\times 7}$ vaut…',
        right: '$\\dfrac{2}{7}$',
        wrong: [
          ['$\\dfrac{4}{7}$', 'Un 2 a disparu en bas, mais pas en haut.'],
          ['$\\dfrac{2}{35}$', 'Un 5 a disparu en haut, mais pas en bas.'],
        ],
      },
    ],
    // four notebooks: a simplification, its verdict — each choice a reason (never a bare verdict)
    sort: [
      {
        key: K.stays,
        text: '📓 $\\dfrac{54}{99} = \\dfrac{6}{11}$. Cette simplification est…',
        choices: [
          r('irréductible'),
          w('encore simplifiable', 'Par quel nombre ? 2 et 3 divisent 6, mais pas 11.', 'pas-fini'),
          w('pas la même part', '54 et 99 divisés par 9 donnent bien 6 et 11.'),
        ],
      },
      {
        key: K.pgcd,
        text: '📓 $\\dfrac{60}{80} = \\dfrac{6}{8}$. Cette simplification est…',
        choices: [
          r('encore simplifiable'),
          w('irréductible', '6 et 8 sont pairs tous les deux.', 'pas-fini'),
          w('pas la même part', '60 et 80 divisés par 10 donnent bien 6 et 8.'),
        ],
      },
      {
        key: K.strike,
        text: '📓 $\\dfrac{63}{84} = \\dfrac{2}{3}$. Cette simplification est…',
        choices: [
          r('pas la même part'),
          w('irréductible', 'Divise 63 et 84 par 21 : que trouves-tu ?'),
          w('encore simplifiable', 'Par quel nombre ? 2 et 3 sont premiers et différents.'),
        ],
      },
      {
        key: K.strike,
        text: '📓 $\\dfrac{45}{63} = \\dfrac{5}{7}$. Cette simplification est…',
        choices: [
          r('irréductible'),
          w('encore simplifiable', 'Par quel nombre ? 5 et 7 sont premiers et différents.', 'pas-fini'),
          w('pas la même part', '45 et 63 divisés par 9 donnent bien 5 et 7.'),
        ],
      },
    ],
  },
  // ── the places' fixed sentences (each one is a line of the voice; a function is built on HIS numbers: text only) ──
  talk: {
    pochoir: {
      hello: 'Voici le mur du préau. Mme Roche : « Un pochoir regroupe les carreaux du mur. »',
      goalRegroup: 'Regrouper les carreaux',
      goalStrike: 'Barrer les facteurs',
      rule: 'Les pochoirs',
      first: 'Pose un pochoir sur le mur : il regroupe les carreaux, et la peinture ne bouge pas.',
      regroupQ: 'Regroupe les carreaux tant qu’un pochoir marche.',
      regroupHow: 'Glisse un pochoir sur le mur, ou clique dessus.',
      badPainted: (k, p) => `Les ${k} carreaux peints ne se regroupent pas par ${p}.`,
      badWall: (n, p) => `Les ${n} carreaux du mur ne se regroupent pas par ${p}.`,
      works: (k, n) =>
        `Les carreaux sont regroupés : le mur a maintenant ${n} grand${s(n)} carreau${n > 1 ? 'x' : ''}, dont ${k} peint${s(k)}.`,
      end: 'Plus aucun pochoir ne marche : 4 grands carreaux peints sur 7. La part peinte n’a pas bougé.',
      cards: 'Sur ce mur de 120 carreaux, les cartes montrent les facteurs premiers de 72 et de 120.',
      strikeQ: 'Barre un facteur du haut et le même facteur du bas.',
      strikeHow: 'Clique sur une carte, puis sur la même dans l’autre ligne.',
      pairNo: (a, b) => `Un ${a} en haut et un ${b} en bas : ce n’est pas le même facteur.`,
      pairOk: (p) => `Le facteur ${p} est barré en haut et en bas : le mur se regroupe par ${p}.`,
      struck: 'Plus aucun facteur commun : il reste 3 en haut et 5 en bas, 3 sur 5.',
      dire: 'Le premier mur, sa peinture entourée de pointillés. Le pochoir de 3 arrive.',
      dire1Q: 'Quand on regroupe les carreaux par 3, la part peinte…',
      named1: 'Oui. Regrouper change les nombres, jamais la part peinte.',
      dire2Q: 'Sur ces cartes, quel facteur peut-on barrer ?',
      named2: 'Oui. Un facteur premier commun, une fois en haut et une fois en bas : cela s’appelle simplifier.',
      predict: 'D’autres murs arrivent. Annonce la fraction simplifiée AVANT de barrer.',
      predictQ: (f) => `${f} : que reste-t-il quand tout est barré ?`,
      predictSmall: 'tape le haut, puis le bas',
      predMore: (a, b) => `${a} sur ${b} se regroupe encore. Regarde les cartes, puis un autre mur arrive.`,
      predNo: (a, b) => `${a} sur ${b}, ce n’est pas la part peinte. Regarde les cartes, puis un autre mur arrive.`,
      predOk: 'Les cartes barrées donnent ta fraction : bien vu !',
      alone: 'Plus de mur cette fois : seulement les cartes de 132 et de 220.',
      aloneOk: 'Il reste 3 en haut et 5 en bas : 3 sur 5.',
      tim1: 'Tim écrit : « $\\dfrac{13}{39} = \\dfrac{1}{9}$, je barre les 3. »',
      tim1Q: 'Qu’a fait Tim ?',
      tim1Ok: 'Oui. On barre un facteur, jamais un chiffre : 13 sur 39, c’est 1 sur 3.',
      tim2: 'Tim encore : « 24 sur 42, j’enlève 4 en haut et en bas : 20 sur 38. »',
      tim2Q: 'Sur le mur de Tim, glisse le repère là où finissent 20 carreaux peints.',
      tim2How: 'Glisse le repère rouge, ou clique sur un joint.',
      tim2No: (j) => `Le repère est au joint ${j} : compte les carreaux de Tim avant ce joint.`,
      tim2Ok: 'Sur le mur de Tim, la peinture s’arrête avant : retirer le même nombre change la part.',
      copy: 'Dernière étape : la fresque du gymnase, comme au brevet.',
    },
    tient: {
      hello: 'Ce mur a 16 carreaux, dont 9 sont peints. Essaie tous les pochoirs.',
      goalTry: 'Essayer tous les pochoirs',
      goalSort: 'Trier les murs',
      rule: 'Les pochoirs',
      tryQ: 'Pose chaque pochoir sur le mur.',
      tryHow: 'Glisse un pochoir sur le mur, ou clique dessus.',
      topOnly: (p) => `Le pochoir de ${p} regroupe les carreaux peints, mais pas tout le mur.`,
      wallOnly: (p) => `Le pochoir de ${p} regroupe tout le mur, mais pas les carreaux peints.`,
      neither: (p) => `Le pochoir de ${p} ne regroupe ni les carreaux peints, ni tout le mur.`,
      none: 'Aucun pochoir ne marche des deux côtés : ce mur ne se regroupe plus.',
      sort: 'Cinq murs sur des chevalets. Un pochoir de plus arrive : celui de 17.',
      sortQ: 'Pose chaque mur sur le rail qui convient.',
      sortHow: 'Glisse un mur vers un rail.',
      sortBack: (a, b) => `Aucun pochoir ne regroupe ${a} sur ${b} des deux côtés : ce mur ne va pas sur ce rail.`,
      sortRegroup: (p, a, b) => `Le pochoir de ${p} regroupe ${a} sur ${b} : ce mur ne va pas sur ce rail.`,
      sorted: 'Deux murs tiennent : 20 sur 33 et 25 sur 36. Les trois autres se regroupent encore.',
      dire: 'Regarde les murs qui tiennent : leurs nombres ne sont pas premiers.',
      dire1Q: 'Un mur ne se regroupe plus quand…',
      named1: 'Oui. Sans facteur premier commun, aucun pochoir ne marche des deux côtés.',
      dire2Q: '20 et 33 ne sont pas premiers. Pourquoi 20 sur 33 ne se regroupe-t-il plus ?',
      named2: 'Oui. Ce sont les facteurs communs qui comptent, pas les nombres eux-mêmes.',
      predict: 'D’autres murs. Annonce s’ils tiennent AVANT d’essayer les pochoirs.',
      predictQ: (f) => `${f} : ce mur se regroupe-t-il encore ?`,
      encoreBtn: 'Il se regroupe encore',
      plusBtn: 'Il ne se regroupe plus',
      predHeld: (p, a, b) => `Le pochoir de ${p} regroupe ${a} sur ${b}. Un autre mur arrive.`,
      predGone: (a, b) => `Aucun pochoir ne regroupe ${a} sur ${b} des deux côtés. Un autre mur arrive.`,
      predOk: 'Les pochoirs confirment ton annonce : bien vu !',
      next: 'Deux nombres qui se suivent : 14 carreaux peints sur 15.',
      nextQ: 'Quel est le PGCD de 14 et 15 ?',
      nextNo: (v) => `${v} ne divise pas 14 et 15 en même temps.`,
      nextOk: '14, c’est 2 fois 7 ; 15, c’est 3 fois 5 : le PGCD est 1, ce mur tient.',
      tim: 'Tim, devant $\\dfrac{27}{64}$ : « Les nombres sont grands, ça se simplifie sûrement. »',
      timQ: 'Que réponds-tu à Tim ?',
      timOk: 'Oui. De grands nombres peuvent n’avoir aucun facteur commun.',
      word: 'Une fraction qui ne se simplifie plus est irréductible. Son haut et son bas ont pour PGCD 1.',
      copy: 'Dernière étape : trois murs à vérifier, comme au brevet.',
    },
    grand: {
      hello: 'Ce mur a 72 carreaux, dont 40 sont peints. Mme Roche n’a le temps que pour UNE pose.',
      goalOne: 'Finir en une pose',
      goalEuclid: 'Quand on ne voit rien',
      rule: 'Les pochoirs',
      sizeQ: 'Règle le pochoir pour finir en une seule pose.',
      sizeSmall: 'tape la taille du pochoir',
      sizeOne: 'Un pochoir de 1 carreau ne regroupe rien.',
      sizeBig: (v, k) => `Un pochoir de ${v} carreaux, c’est trop : il n’y a que ${k} carreaux peints.`,
      badPainted: (k, v) => `Les ${k} carreaux peints ne se regroupent pas par ${v}.`,
      badWall: (n, v) => `Les ${n} carreaux du mur ne se regroupent pas par ${v}.`,
      notDone: (a, b) => `${a} sur ${b} se regroupe encore. À la prochaine pose, on repart du mur entier.`,
      done8: '5 sur 9, et plus aucun pochoir ne marche : 8 est le PGCD de 40 et 72.',
      second: 'Ce mur a 323 carreaux, dont 221 sont peints. Essaie les pochoirs du présentoir.',
      rackQ: 'Pose les pochoirs du présentoir sur le mur.',
      rackHow: 'Glisse un pochoir sur le mur, ou clique dessus.',
      sheet: 'Aucun autre pochoir ne marche. Mme Roche déplie la feuille des divisions d’Euclide.',
      restQ: (a, q, b) => `$${a} = ${q} \\times ${b} +$ … Quel est le reste ?`,
      restSmall: 'tape le reste',
      restNo: (v) => `Avec le reste ${v}, l’égalité ne tombe pas juste.`,
      restBig: (v, b) => `Un reste est toujours plus petit que ${b} : ${v} est trop grand.`,
      euclidQ: 'Quelle taille de pochoir finit en une pose ?',
      euclidDone: '13 sur 19 : le dernier reste non nul donnait la bonne taille.',
      dire: 'Regarde le mur : avec le pochoir de 8, une seule pose a suffi.',
      dire1Q: 'Diviser le haut et le bas par leur PGCD donne…',
      named1: 'Oui. Le PGCD finit le travail en une étape.',
      dire2Q: 'Avec un pochoir de 4 sur $\\dfrac{40}{72}$, on obtient $\\dfrac{10}{18}$. Pourquoi n’est-ce pas fini ?',
      named2: 'Oui. Un diviseur commun plus petit que le PGCD laisse un facteur commun.',
      predict: 'D’autres murs. Annonce la taille du pochoir AVANT de le poser.',
      predictQ: (f) => `${f} : quelle taille de pochoir finit en une pose ?`,
      predMore: (v, a, b) => `Avec ${v}, il reste ${a} sur ${b} : un pochoir marche encore. Un autre mur arrive.`,
      predNo: (v) => `${v} ne divise pas les deux nombres. Regarde, puis un autre mur arrive.`,
      predOk: 'Un seul passage a fini le mur : bien vu !',
      euclid2: 'Pour 187 sur 253, la feuille est déjà remplie.',
      euclid2Q: 'Quel est le PGCD de 187 et 253 ?',
      euclid2Small: 'lis la feuille, tape le nombre',
      euclid2No: (v) => `${v} n’est pas le dernier reste non nul de la feuille.`,
      euclid2Ok: 'PGCD 11 : 187 sur 253, c’est 17 sur 23.',
      one: 'Et 64 sur 81 ? Décompose-les dans ta tête.',
      oneQ: 'Quel est le PGCD de 64 et 81 ?',
      oneNo: (v) => `${v} ne divise pas 64 et 81 en même temps.`,
      oneOk: 'Le seul pochoir est celui de 1 carreau : cette fraction est déjà irréductible.',
      tim: 'Tim écrit : « $\\dfrac{48}{108} = \\dfrac{12}{27}$, terminé. »',
      timQ: 'Qu’a fait Tim ?',
      timOk: 'Oui. 4 divise 48 et 108, mais le PGCD est 12.',
      copy: 'Dernière étape : la fresque de la cour, comme au brevet.',
    },
    equipes: {
      hello: 'Un mur nu pour deux équipes. Rayan peint un quart du mur, Clara cinq douzièmes.',
      goalSum: 'Une somme de deux parts',
      goalProduct: 'Une part d’une part',
      rule: 'Les pochoirs',
      sizeQ: 'Combien de carreaux pour ce mur ? Chaque équipe peint des carreaux entiers.',
      sizeSmall: 'tape le nombre de carreaux, 60 au plus',
      sizeRange: 'Ce mur-ci a 60 carreaux au plus.',
      notQuarter: (n) => `Un quart de ${n} carreau${n > 1 ? 'x' : ''} ne tombe pas juste.`,
      notTwelfths: (n, q) =>
        `Un quart, c’est ${q} carreau${q > 1 ? 'x' : ''}. Mais cinq douzièmes de ${n} carreaux ne tombent pas juste.`,
      painted: (a, b, n) => `Rayan peint ${a} carreau${a > 1 ? 'x' : ''}, Clara ${b} : ${a + b} sur ${n} en tout.`,
      badPainted: (k, p) => `Les ${k} carreaux peints ne se regroupent pas par ${p}.`,
      badWall: (n, p) => `Les ${n} carreaux du mur ne se regroupent pas par ${p}.`,
      simpleQ: 'Écris la part peinte le plus simplement : regroupe les carreaux.',
      simpleHow: 'Glisse un pochoir sur le mur, ou clique dessus.',
      sumOk: 'La part des deux équipes ensemble : 2 sur 3.',
      second: 'Les deux tiers de ce mur sont préparés. L’équipe en peint les trois huitièmes.',
      paintQ: 'Sur chaque rangée de 8 carreaux préparés, peins-en 3.',
      paintHow: 'Clique sur les carreaux préparés.',
      notReady: 'Ce carreau n’est pas préparé : on ne peint que sur les deux tiers préparés.',
      rowFull: 'Cette rangée a déjà ses 3 carreaux peints sur 8.',
      product: '6 carreaux peints sur 24 : trois huitièmes des deux tiers.',
      productQ: '6 sur 24 : écris cette part le plus simplement.',
      notSame: (a, b) => `${a} sur ${b}, ce n’est pas la part peinte.`,
      notSimple: (a, b) => `${a} sur ${b} dit la bonne part, mais elle se simplifie encore.`,
      productOk: 'Un quart du mur est peint.',
      shortcut: 'Plus court : barre les facteurs communs AVANT de multiplier.',
      strikeQ: 'Barre un facteur du haut et le même facteur du bas.',
      strikeHow: 'Clique sur une carte, puis sur la même dans l’autre ligne.',
      pairNo: (a, b) => `Un ${a} en haut et un ${b} en bas : ce n’est pas le même facteur.`,
      shortcutOk: 'Même résultat, avec de petits nombres : 1 sur 4.',
      dire: 'Regarde la somme des deux équipes : 8 sur 12, c’est aussi 2 sur 3.',
      dire1Q: 'Un résultat en fraction se donne…',
      named1: 'Oui. Un résultat irréductible se compare et se lit mieux.',
      dire2Q: 'Dans un produit comme celui-ci, quand simplifie-t-on ?',
      named2: 'Oui. Barrer avant de multiplier évite de grands nombres.',
      predict: 'D’autres calculs. Annonce la part, la plus simple possible.',
      predictQ: (f) => `${f} : quelle part du mur, écrite le plus simplement ?`,
      predictSmall: 'tape le haut, puis le bas',
      predSimple: (a, b) =>
        `${a} sur ${b} dit la bonne part, mais se simplifie encore. Regarde, puis un autre calcul arrive.`,
      predAdded: (a, b) => `${a} sur ${b}, ce n’est pas la part peinte. Regarde, puis un autre calcul arrive.`,
      predOk: 'Le mur confirme ta fraction : bien vu !',
      predOkCards: 'Les cartes barrées donnent ta fraction : bien vu !',
      rain: 'Cinq sixièmes du mur sont peints. La pluie va abîmer la moitié du mur.',
      rainQ: 'Fais tomber la pluie : clique sur le nuage.',
      rainFell: 'La pluie a lavé 3 carreaux : leur peinture a coulé dans le caniveau.',
      rainAskQ: 'Quelle part du mur reste peinte, écrite le plus simplement ?',
      rainOk: 'Il reste 2 carreaux peints sur 6 : un tiers du mur.',
      cards: 'Un produit plus gros, avec les cartes seulement.',
      cardsOk: 'Il reste 3 en haut et 8 en bas : 3 sur 8.',
      tim: 'Tim écrit : « un quart plus cinq douzièmes, c’est 6 sur 16. »',
      timQ: 'Qu’a fait Tim ?',
      timOk: 'Oui. Sur le vrai mur de 12 carreaux, 8 sont peints, pas 6 sur 16.',
      copy: 'Dernière étape : un calcul complet, comme au brevet.',
    },
  },
};

export const STORY = deep(STORY0);
STORY.voice = voiceOf(STORY);
